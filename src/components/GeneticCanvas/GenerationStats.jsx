import { GENERATION_FRAMES } from '../../genetic/simulation.js'

export default function GenerationStats({ simState, fps }) {
  const progress = Math.round((simState.frame / GENERATION_FRAMES) * 100)

  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <div className="flex gap-4">
        <Stat label="Geração" value={`#${simState.generation}`} color="var(--neon-magenta)" />
        <Stat label="Melhor Fitness" value={simState.bestFitness} color="var(--neon-green)" />
        <Stat label="Média" value={simState.avgFitness} color="var(--neon-cyan)" />
        <Stat label="FPS" value={`${fps}`} color="var(--neon-blue)" />
      </div>

      <div className="flex-1 max-w-32">
        <div className="text-xxs text-white/40 mb-1 flex justify-between">
          <span>Ciclo de vida</span>
          <span>{progress}%</span>
        </div>
        <div className="h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
          <div
            className="h-full rounded-full transition-all duration-100"
            style={{
              width: `${progress}%`,
              background: 'linear-gradient(90deg, var(--neon-cyan), var(--neon-magenta))',
            }}
          />
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value, color }) {
  return (
    <div className="text-center">
      <div className="text-xxs text-white/40">{label}</div>
      <div className="text-xs font-mono font-bold" style={{ color }}>{value}</div>
    </div>
  )
}
