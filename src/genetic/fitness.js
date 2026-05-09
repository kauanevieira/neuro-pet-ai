/**
 * CONCEITO — FUNÇÃO DE FITNESS
 *
 * A função de fitness (aptidão) avalia a qualidade de cada indivíduo da população.
 * É a "pressão seletiva" do ambiente: indivíduos com fitness maior têm maior
 * probabilidade de sobreviver e se reproduzir.
 *
 * Em nosso sistema, o fitness é calculado com base no feedback explícito do usuário
 * (thumbs up/down) e em sinais implícitos de engajamento (tempo de visualização, cliques).
 * Isso simula como sistemas de recomendação reais aprendem preferências.
 */

const WEIGHTS = {
  thumbsUp: 10,
  thumbsDown: -6,
  timeBonus: 0.5,   // por segundo de visualização
  clickBonus: 2,
  geneImpact: 8,    // gene[4] = impacto esperado
}

/**
 * Calcula o fitness de um indivíduo baseado em interações acumuladas.
 *
 * @param {object} individual - Indivíduo da população
 * @returns {number} - Score de fitness (pode ser negativo)
 */
export function calculateFitness(individual) {
  const { feedbacks, timeViewed, genes } = individual
  const up = feedbacks?.up ?? 0
  const down = feedbacks?.down ?? 0
  const time = timeViewed ?? 0

  const baseScore =
    up * WEIGHTS.thumbsUp +
    down * WEIGHTS.thumbsDown +
    time * WEIGHTS.timeBonus

  // Bonus intrínseco baseado no gene de impacto esperado
  const geneBonus = (genes[4] ?? 0.5) * WEIGHTS.geneImpact

  return Math.round(baseScore + geneBonus)
}

/**
 * Aplica feedback do usuário e recalcula fitness.
 *
 * @param {object} individual - Indivíduo a atualizar
 * @param {'up' | 'down'} vote - Tipo de feedback
 * @returns {object} - Indivíduo com fitness atualizado
 */
export function applyFeedback(individual, vote) {
  const updated = {
    ...individual,
    feedbacks: { ...individual.feedbacks },
  }

  if (vote === 'up') updated.feedbacks.up += 1
  else if (vote === 'down') updated.feedbacks.down += 1

  updated.fitness = calculateFitness(updated)
  return updated
}

/**
 * Normaliza o fitness de toda a população para range [0, 1].
 * Usado para probabilidades de seleção.
 *
 * @param {object[]} population
 * @returns {number[]} - Fitness normalizado por indivíduo
 */
export function normalizeFitness(population) {
  const scores = population.map(ind => calculateFitness(ind))
  const min = Math.min(...scores)
  const max = Math.max(...scores)
  const range = max - min || 1

  return scores.map(s => (s - min) / range)
}

/**
 * Calcula o fitness médio da população.
 */
export function averageFitness(population) {
  if (population.length === 0) return 0
  const total = population.reduce((sum, ind) => sum + calculateFitness(ind), 0)
  return Math.round(total / population.length)
}
