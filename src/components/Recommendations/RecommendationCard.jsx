import { calculateFitness } from '../../genetic/fitness.js'

const TIPO_LABELS = ['🧠 Comportamental', '🍽️ Alimentar', '🏠 Ambiental', '❤️ Social']
const FREQ_LABELS = ['Diário', 'Semanal', 'Mensal']

export default function RecommendationCard({ individual, onFeedback }) {
  const fitness = calculateFitness(individual)
  const tipo = TIPO_LABELS[individual.genes[0]] ?? '🐾 Geral'
  const freq = FREQ_LABELS[individual.genes[2]] ?? 'Diário'
  const impact = Math.round((individual.genes[4] ?? 0.5) * 100)

  // Normaliza fitness para barra visual (assume -30 a +50 como range típico)
  const fitnessNorm = Math.max(0, Math.min(100, ((fitness + 30) / 80) * 100))

  return (
    <div
      className="glass-card p-4 flex flex-col gap-3 animate-fade-in transition-all duration-200 hover:border-white/15"
    >
      {/* Tags */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xxs px-2 py-0.5 rounded-full"
          style={{ background: 'rgba(0,153,255,0.1)', border: '1px solid rgba(0,153,255,0.2)', color: 'var(--neon-blue)' }}>
          {tipo}
        </span>
        <span className="text-xxs px-2 py-0.5 rounded-full"
          style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.4)' }}>
          {freq}
        </span>
        <span className="ml-auto text-xxs text-white/30">Gen #{individual.generation}</span>
      </div>

      {/* Texto da recomendação */}
      <p className="text-sm text-white/80 leading-relaxed">{individual.text}</p>

      {/* Barra de fitness */}
      <div>
        <div className="flex justify-between text-xxs mb-1">
          <span className="text-white/40">Fitness</span>
          <span className="font-mono" style={{ color: fitness >= 0 ? 'var(--neon-green)' : '#ff4d4d' }}>
            {fitness > 0 ? '+' : ''}{fitness}
          </span>
        </div>
        <div className="h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${fitnessNorm}%`,
              background: `linear-gradient(90deg, var(--neon-cyan), var(--neon-green))`,
            }}
          />
        </div>
      </div>

      {/* Impacto esperado */}
      <div className="flex items-center gap-2">
        <span className="text-xxs text-white/30">Impacto esperado:</span>
        <div className="flex gap-0.5">
          {[1,2,3,4,5].map(i => (
            <div
              key={i}
              className="w-2 h-2 rounded-sm"
              style={{ background: i <= Math.ceil(impact / 20) ? 'var(--neon-magenta)' : 'rgba(255,255,255,0.1)' }}
            />
          ))}
        </div>
        <span className="text-xxs text-white/30">{impact}%</span>
      </div>

      {/* Feedback */}
      <div className="flex items-center justify-between">
        <div className="flex gap-2 text-xxs text-white/30">
          <span>👍 {individual.feedbacks?.up ?? 0}</span>
          <span>👎 {individual.feedbacks?.down ?? 0}</span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onFeedback(individual.id, 'up')}
            className="px-3 py-1.5 rounded-lg text-sm transition-all duration-150 hover:bg-green-500/10"
            title="Útil"
          >
            👍
          </button>
          <button
            onClick={() => onFeedback(individual.id, 'down')}
            className="px-3 py-1.5 rounded-lg text-sm transition-all duration-150 hover:bg-red-500/10"
            title="Não útil"
          >
            👎
          </button>
        </div>
      </div>
    </div>
  )
}
