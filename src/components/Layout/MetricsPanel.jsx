import { formatTokens, formatInferenceTime } from '../../utils/tokenCounter.js'

export default function MetricsPanel({ metrics, promptHistory }) {
  const { tokens = 0, inferenceMs = 0, fps = 0, generation = 1 } = metrics

  return (
    <aside className="glass-card p-4 flex flex-col gap-4 w-52 flex-shrink-0 overflow-y-auto hide-scrollbar">
      <div>
        <p className="section-title">Métricas IA</p>
        <div className="flex flex-col gap-2">
          <Metric label="Tokens" value={formatTokens(tokens)} color="var(--neon-cyan)" />
          <Metric label="Inferência" value={formatInferenceTime(inferenceMs)} color="var(--neon-blue)" />
          <Metric label="FPS Canvas" value={`${fps} fps`} color="var(--neon-green)" />
          <Metric label="Geração" value={`#${generation}`} color="var(--neon-magenta)" />
        </div>
      </div>

      <div className="divider-neon" />

      <div>
        <p className="section-title">Histórico de Prompts</p>
        {promptHistory.length === 0 ? (
          <p className="text-xxs text-white/30 italic">Nenhum prompt ainda</p>
        ) : (
          <div className="flex flex-col gap-1.5">
            {promptHistory.slice(-5).reverse().map((p, i) => (
              <div
                key={i}
                className="text-xxs p-2 rounded-md truncate"
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  color: 'rgba(255,255,255,0.5)',
                }}
                title={p}
              >
                {p}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="divider-neon" />

      <div>
        <p className="section-title">Web AI</p>
        <div className="flex flex-col gap-1">
          {AI_CONCEPTS.map(({ label, desc }) => (
            <div key={label} className="text-xxs" title={desc}>
              <span style={{ color: 'var(--neon-cyan)' }}>▸ </span>
              <span className="text-white/50">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </aside>
  )
}

function Metric({ label, value, color }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-xxs text-white/50">{label}</span>
      <span className="text-xs font-mono font-semibold" style={{ color }}>{value}</span>
    </div>
  )
}

const AI_CONCEPTS = [
  { label: 'LanguageModel', desc: 'API nativa do Chrome para LLM local' },
  { label: 'Gemini Nano', desc: 'Modelo executado localmente no dispositivo' },
  { label: 'Streaming', desc: 'Tokens gerados progressivamente' },
  { label: 'Multimodal', desc: 'Texto + imagem como entrada' },
  { label: 'Embedding', desc: 'Vetor semântico de texto' },
  { label: 'Genetic Algo', desc: 'Evolução de recomendações por fitness' },
]
