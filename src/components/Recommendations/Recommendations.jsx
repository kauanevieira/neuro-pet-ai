import RecommendationCard from './RecommendationCard.jsx'
import { calculateFitness } from '../../genetic/fitness.js'

export default function Recommendations({ population, generation, avgFitness, history, onFeedback, onEvolve, onReset }) {
  const sorted = [...population].sort((a, b) => calculateFitness(b) - calculateFitness(a))

  return (
    <div className="glass-card flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-white/5 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-base">🧬</span>
          <span className="text-sm font-semibold text-white/80">Recomendações Evolutivas</span>
          <span className="text-xxs px-2 py-0.5 rounded-full"
            style={{ background: 'rgba(255,0,255,0.1)', border: '1px solid rgba(255,0,255,0.2)', color: 'var(--neon-magenta)' }}>
            Geração #{generation}
          </span>
        </div>
        <div className="flex gap-2">
          <button onClick={onReset} className="text-xxs text-white/30 hover:text-white/60 transition-colors" title="Reiniciar">
            ↺
          </button>
          <button onClick={onEvolve} className="btn-neon-magenta px-3 py-1 text-xs">
            Evoluir →
          </button>
        </div>
      </div>

      {/* Métricas da geração */}
      <div className="px-4 py-2 border-b border-white/5 flex gap-4 text-xxs flex-shrink-0">
        <span className="text-white/40">
          Fitness médio: <span className="font-mono" style={{ color: 'var(--neon-cyan)' }}>{avgFitness}</span>
        </span>
        <span className="text-white/40">
          Indivíduos: <span className="font-mono" style={{ color: 'var(--neon-blue)' }}>{population.length}</span>
        </span>
        {history.length > 0 && (
          <span className="text-white/40">
            Gerações: <span className="font-mono" style={{ color: 'var(--neon-magenta)' }}>{history.length}</span>
          </span>
        )}
      </div>

      {/* Gráfico de evolução */}
      {history.length > 1 && (
        <div className="px-4 py-2 flex-shrink-0">
          <FitnessChart history={history} />
        </div>
      )}

      {/* Cards de recomendações */}
      <div className="flex-1 overflow-y-auto p-4 grid gap-3">
        {sorted.map(individual => (
          <RecommendationCard
            key={individual.id}
            individual={individual}
            onFeedback={onFeedback}
          />
        ))}
      </div>
    </div>
  )
}

function FitnessChart({ history }) {
  const maxVal = Math.max(...history.map(h => h.best), 1)
  const minVal = Math.min(...history.map(h => h.avg), 0)
  const range = maxVal - minVal || 1
  const w = 100 / Math.max(history.length - 1, 1)

  const normalize = v => 100 - ((v - minVal) / range) * 90

  const bestPts = history.map((h, i) => `${i * w},${normalize(h.best)}`).join(' ')
  const avgPts = history.map((h, i) => `${i * w},${normalize(h.avg)}`).join(' ')

  return (
    <div title="Evolução do fitness por geração" style={{ height: '40px' }}
      className="rounded-lg overflow-hidden" >
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
        <polyline points={bestPts} fill="none" stroke="var(--neon-green)" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        <polyline points={avgPts} fill="none" stroke="var(--neon-cyan)" strokeWidth="1.5" strokeDasharray="3,2" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  )
}
