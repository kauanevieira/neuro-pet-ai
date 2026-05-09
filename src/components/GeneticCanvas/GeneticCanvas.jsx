import { useEffect, useRef } from 'react'
import GenerationStats from './GenerationStats.jsx'
import { CANVAS_W, CANVAS_H } from '../../genetic/simulation.js'

export default function GeneticCanvas({ simState, fps, running, onStart, onStop, onReset }) {
  const canvasRef = useRef(null)

  // Renderiza o canvas a cada mudança de estado da simulação
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    // Fundo escuro semi-transparente (efeito trail)
    ctx.fillStyle = 'rgba(10, 10, 26, 0.85)'
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H)

    // Grade sutil
    ctx.strokeStyle = 'rgba(255,255,255,0.02)'
    ctx.lineWidth = 1
    for (let x = 0; x < CANVAS_W; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, CANVAS_H); ctx.stroke()
    }
    for (let y = 0; y < CANVAS_H; y += 40) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(CANVAS_W, y); ctx.stroke()
    }

    // Comida (pontos verdes)
    for (const food of simState.food) {
      if (food.eaten) continue
      ctx.beginPath()
      ctx.arc(food.x, food.y, 5, 0, Math.PI * 2)
      ctx.fillStyle = '#00ff88'
      ctx.shadowColor = '#00ff88'
      ctx.shadowBlur = 8
      ctx.fill()
      ctx.shadowBlur = 0
    }

    // Agentes (pets)
    for (const agent of simState.agents) {
      drawAgent(ctx, agent)
    }

  }, [simState])

  return (
    <div className="glass-card p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-base">🧬</span>
          <span className="text-sm font-semibold text-white/80">Simulação Evolutiva</span>
        </div>
        <div className="flex gap-2">
          <button onClick={onReset} className="text-xxs text-white/30 hover:text-white/60 transition-colors" title="Reiniciar">
            ↺
          </button>
          <button
            onClick={running ? onStop : onStart}
            className={running ? 'btn-neon-magenta px-3 py-1' : 'btn-neon px-3 py-1'}
          >
            <span className="text-sm">{running ? '⏸' : '▶'}</span>
          </button>
        </div>
      </div>

      <GenerationStats simState={simState} fps={fps} />

      <div className="relative rounded-xl overflow-hidden" style={{ lineHeight: 0 }}>
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          className="w-full"
          style={{ display: 'block' }}
        />
        {!running && (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 cursor-pointer"
            style={{ background: 'rgba(10,10,26,0.7)' }}
            onClick={onStart}
          >
            <span className="text-4xl">▶</span>
            <p className="text-sm text-white/60">Clique para iniciar a simulação</p>
            <p className="text-xxs text-white/30">Pets evoluem para coletar mais comida</p>
          </div>
        )}
      </div>

      {/* Legenda */}
      <div className="flex gap-4 text-xxs text-white/40">
        <span>🟢 Comida</span>
        <span>● Agente (cor = DNA)</span>
        <span className="ml-auto">Branco = visão</span>
      </div>

      {/* Histórico de gerações */}
      {simState.history.length > 0 && (
        <div>
          <p className="section-title">Histórico de Gerações</p>
          <EvolutionChart history={simState.history} />
        </div>
      )}
    </div>
  )
}

function drawAgent(ctx, agent) {
  const { x, y, angle, dna, fitness } = agent

  // Raio de visão (círculo translúcido)
  ctx.beginPath()
  ctx.arc(x, y, dna.vision, 0, Math.PI * 2)
  ctx.strokeStyle = `rgba(255,255,255,0.04)`
  ctx.lineWidth = 1
  ctx.stroke()

  // Corpo do agente (círculo colorido pelo DNA)
  const r = Math.min(255, dna.r + Math.floor(fitness * 5))
  const g = Math.min(255, dna.g)
  const b = Math.min(255, dna.b)
  const radius = 5 + dna.speed

  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.fillStyle = `rgb(${r},${g},${b})`
  ctx.shadowColor = `rgba(${r},${g},${b},0.8)`
  ctx.shadowBlur = 6
  ctx.fill()
  ctx.shadowBlur = 0

  // Direção (linha indicando ângulo)
  const tipX = x + Math.cos(angle) * (radius + 6)
  const tipY = y + Math.sin(angle) * (radius + 6)
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(tipX, tipY)
  ctx.strokeStyle = `rgba(255,255,255,0.4)`
  ctx.lineWidth = 1.5
  ctx.stroke()
}

function EvolutionChart({ history }) {
  const max = Math.max(...history.map(h => h.best), 1)
  const w = 100 / Math.max(history.length - 1, 1)

  const bestPoints = history.map((h, i) => `${i * w},${100 - (h.best / max) * 100}`).join(' ')
  const avgPoints = history.map((h, i) => `${i * w},${100 - (h.avg / max) * 100}`).join(' ')

  return (
    <div className="rounded-lg overflow-hidden" style={{ background: 'rgba(255,255,255,0.02)', height: '60px' }}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
        <polyline
          points={bestPoints}
          fill="none"
          stroke="var(--neon-green)"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
        <polyline
          points={avgPoints}
          fill="none"
          stroke="var(--neon-cyan)"
          strokeWidth="1.5"
          strokeDasharray="3,2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  )
}
