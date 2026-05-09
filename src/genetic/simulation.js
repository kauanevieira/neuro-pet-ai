/**
 * CONCEITO — SIMULAÇÃO EVOLUTIVA COM AGENTES
 *
 * Simulamos uma população de agentes virtuais (pets) que evoluem ao longo
 * de gerações. Cada agente possui um DNA que codifica seus atributos:
 *
 * - speed: velocidade de movimento (0.5 - 4.0)
 * - vision: raio de percepção (30 - 200px)
 * - turnRate: quão rápido muda de direção (0.05 - 0.3)
 *
 * FITNESS do agente: quantidade de comida coletada no tempo de vida.
 * Agentes com fitness maior têm mais chance de se reproduzir (torneio).
 *
 * A cada N frames, a geração "morre" e uma nova é criada via crossover + mutação
 * dos melhores indivíduos, demonstrando APRENDIZADO evolutivo sem gradiente.
 */

const CANVAS_W = 700
const CANVAS_H = 380
const AGENT_COUNT = 20
const FOOD_COUNT = 15
const GENERATION_FRAMES = 400

/**
 * Cria um agente com DNA aleatório.
 */
export function createAgent(x, y, dna = null) {
  const d = dna ?? {
    speed: 0.5 + Math.random() * 2.5,
    vision: 40 + Math.random() * 100,
    turnRate: 0.05 + Math.random() * 0.2,
    r: Math.floor(Math.random() * 100),
    g: Math.floor(100 + Math.random() * 155),
    b: Math.floor(Math.random() * 100),
  }

  return {
    x: x ?? Math.random() * CANVAS_W,
    y: y ?? Math.random() * CANVAS_H,
    angle: Math.random() * Math.PI * 2,
    dna: { ...d },
    fitness: 0,
    alive: true,
  }
}

/**
 * Cria um item de comida em posição aleatória.
 */
export function createFood() {
  return {
    x: 20 + Math.random() * (CANVAS_W - 40),
    y: 20 + Math.random() * (CANVAS_H - 40),
    eaten: false,
  }
}

/**
 * Cria o estado inicial da simulação.
 */
export function createSimulationState() {
  return {
    agents: Array.from({ length: AGENT_COUNT }, () => createAgent()),
    food: Array.from({ length: FOOD_COUNT }, createFood),
    generation: 1,
    frame: 0,
    bestFitness: 0,
    avgFitness: 0,
    history: [],
  }
}

/**
 * Atualiza um único agente: detecta comida próxima, move-se em direção a ela.
 */
function updateAgent(agent, food) {
  if (!agent.alive) return agent

  // Detecta a comida mais próxima dentro do raio de visão
  let target = null
  let minDist = agent.dna.vision

  for (const f of food) {
    if (f.eaten) continue
    const dx = f.x - agent.x
    const dy = f.y - agent.y
    const dist = Math.sqrt(dx * dx + dy * dy)

    if (dist < minDist) {
      minDist = dist
      target = { x: f.x, y: f.y, dist }
    }
  }

  let angle = agent.angle

  if (target) {
    // Vira em direção à comida
    const targetAngle = Math.atan2(target.y - agent.y, target.x - agent.x)
    const diff = targetAngle - angle
    const normalized = Math.atan2(Math.sin(diff), Math.cos(diff))
    angle += normalized * agent.dna.turnRate
  } else {
    // Passeio aleatório quando sem comida visível
    angle += (Math.random() - 0.5) * agent.dna.turnRate * 2
  }

  const speed = agent.dna.speed
  let x = agent.x + Math.cos(angle) * speed
  let y = agent.y + Math.sin(angle) * speed

  // Bounce nas bordas
  if (x < 0 || x > CANVAS_W) { angle = Math.PI - angle; x = Math.max(0, Math.min(CANVAS_W, x)) }
  if (y < 0 || y > CANVAS_H) { angle = -angle; y = Math.max(0, Math.min(CANVAS_H, y)) }

  return { ...agent, x, y, angle }
}

/**
 * Processa colisões entre agentes e comida.
 * Retorna { updatedAgents, updatedFood }
 */
function processCollisions(agents, food) {
  const EAT_RADIUS = 10
  const updatedFood = food.map(f => ({ ...f }))
  const updatedAgents = agents.map(a => ({ ...a }))

  for (let i = 0; i < updatedAgents.length; i++) {
    const agent = updatedAgents[i]
    if (!agent.alive) continue

    for (let j = 0; j < updatedFood.length; j++) {
      if (updatedFood[j].eaten) continue
      const dx = updatedFood[j].x - agent.x
      const dy = updatedFood[j].y - agent.y

      if (dx * dx + dy * dy < EAT_RADIUS * EAT_RADIUS) {
        updatedFood[j].eaten = true
        updatedAgents[i] = { ...agent, fitness: agent.fitness + 1 }
      }
    }
  }

  return { updatedAgents, updatedFood }
}

/**
 * Evolui para a próxima geração via seleção por torneio + crossover + mutação.
 */
function evolveGeneration(agents, generation, mutationRate = 0.15) {
  const sorted = [...agents].sort((a, b) => b.fitness - a.fitness)
  const avg = Math.round(agents.reduce((s, a) => s + a.fitness, 0) / agents.length)
  const best = sorted[0]?.fitness ?? 0

  const newAgents = []

  // Elitismo: os 2 melhores passam direto
  for (let i = 0; i < Math.min(2, sorted.length); i++) {
    newAgents.push(createAgent(null, null, { ...sorted[i].dna }))
  }

  // Preenche o resto via crossover + mutação
  while (newAgents.length < AGENT_COUNT) {
    const k = 3
    const pick = () => {
      let best = agents[Math.floor(Math.random() * agents.length)]
      for (let i = 1; i < k; i++) {
        const c = agents[Math.floor(Math.random() * agents.length)]
        if (c.fitness > best.fitness) best = c
      }
      return best
    }

    const parentA = pick()
    const parentB = pick()

    // Crossover: metade do DNA de cada pai
    const childDna = {}
    for (const key of Object.keys(parentA.dna)) {
      childDna[key] = Math.random() < 0.5 ? parentA.dna[key] : parentB.dna[key]
    }

    // Mutação
    if (Math.random() < mutationRate) {
      const keys = ['speed', 'vision', 'turnRate']
      const k = keys[Math.floor(Math.random() * keys.length)]
      const noise = (Math.random() - 0.5) * 0.3
      if (k === 'speed') childDna.speed = Math.max(0.5, Math.min(4.0, childDna.speed + noise))
      if (k === 'vision') childDna.vision = Math.max(30, Math.min(200, childDna.vision + noise * 50))
      if (k === 'turnRate') childDna.turnRate = Math.max(0.05, Math.min(0.3, childDna.turnRate + noise * 0.1))

      childDna.r = Math.max(0, Math.min(255, childDna.r + Math.floor((Math.random() - 0.5) * 40)))
      childDna.g = Math.max(0, Math.min(255, childDna.g + Math.floor((Math.random() - 0.5) * 40)))
      childDna.b = Math.max(0, Math.min(255, childDna.b + Math.floor((Math.random() - 0.5) * 40)))
    }

    newAgents.push(createAgent(null, null, childDna))
  }

  return {
    agents: newAgents,
    food: Array.from({ length: FOOD_COUNT }, createFood),
    generation: generation + 1,
    frame: 0,
    bestFitness: best,
    avgFitness: avg,
  }
}

/**
 * Avança a simulação por um frame.
 * @param {object} state - Estado atual da simulação
 * @param {number} mutationRate - Taxa de mutação (0-1)
 * @returns {object} - Novo estado
 */
export function tickSimulation(state, mutationRate = 0.15) {
  const newFrame = state.frame + 1

  // Move agentes
  let agents = state.agents.map(a => updateAgent(a, state.food))

  // Processa colisões
  const { updatedAgents, updatedFood } = processCollisions(agents, state.food)
  agents = updatedAgents
  const food = updatedFood

  // Repõe comida comida
  const activeFood = food.filter(f => !f.eaten)
  const eaten = FOOD_COUNT - activeFood.length
  const newFood = eaten > 0
    ? [...activeFood, ...Array.from({ length: eaten }, createFood)]
    : food

  // Evolui geração ao fim do tempo
  if (newFrame >= GENERATION_FRAMES) {
    const evolved = evolveGeneration(agents, state.generation, mutationRate)
    return {
      ...state,
      ...evolved,
      history: [
        ...state.history,
        { generation: state.generation, best: state.bestFitness, avg: state.avgFitness },
      ],
    }
  }

  const avgFitness = Math.round(agents.reduce((s, a) => s + a.fitness, 0) / agents.length)
  const bestFitness = Math.max(...agents.map(a => a.fitness))

  return {
    ...state,
    agents,
    food: newFood,
    frame: newFrame,
    avgFitness,
    bestFitness,
  }
}

export { CANVAS_W, CANVAS_H, GENERATION_FRAMES }
