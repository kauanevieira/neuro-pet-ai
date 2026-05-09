export default function Sidebar({ config, onConfigChange }) {
  const { temperature, topK, mutationRate } = config

  const handleChange = (key, value) => {
    onConfigChange({ ...config, [key]: value })
  }

  return (
    <aside className="glass-card p-4 flex flex-col gap-5 w-56 flex-shrink-0 overflow-y-auto hide-scrollbar">
      <div>
        <p className="section-title">Modelo IA</p>

        <div className="flex flex-col gap-3">
          <SliderControl
            label="Temperature"
            value={temperature}
            min={0.1}
            max={2.0}
            step={0.05}
            onChange={v => handleChange('temperature', v)}
            tooltip="Controla criatividade: alto = mais variado, baixo = mais determinístico"
            color="neon-cyan"
          />

          <SliderControl
            label="Top-K"
            value={topK}
            min={1}
            max={40}
            step={1}
            onChange={v => handleChange('topK', Math.round(v))}
            tooltip="Limita sampling aos K tokens mais prováveis"
            color="neon-blue"
            format={v => Math.round(v)}
          />
        </div>
      </div>

      <div className="divider-neon" />

      <div>
        <p className="section-title">Algoritmo Genético</p>

        <SliderControl
          label="Mutation Rate"
          value={mutationRate * 100}
          min={0}
          max={50}
          step={1}
          onChange={v => handleChange('mutationRate', v / 100)}
          tooltip="Probabilidade de mutação por gene em cada geração"
          color="neon-magenta"
          format={v => `${Math.round(v)}%`}
        />
      </div>

      <div className="divider-neon" />

      <div>
        <p className="section-title">Conceitos</p>
        <div className="flex flex-col gap-1.5">
          {CONCEPTS.map(c => (
            <div key={c} className="text-xxs px-2 py-1 rounded-md" style={{
              background: 'rgba(0,255,204,0.05)',
              border: '1px solid rgba(0,255,204,0.1)',
              color: 'rgba(255,255,255,0.5)',
            }}>
              {c}
            </div>
          ))}
        </div>
      </div>
    </aside>
  )
}

function SliderControl({ label, value, min, max, step, onChange, tooltip, color, format }) {
  const displayValue = format ? format(value) : Number(value).toFixed(2)

  const colorMap = {
    'neon-cyan': 'var(--neon-cyan)',
    'neon-blue': 'var(--neon-blue)',
    'neon-magenta': 'var(--neon-magenta)',
  }
  const c = colorMap[color] || 'var(--neon-cyan)'

  return (
    <div title={tooltip}>
      <div className="flex justify-between items-center mb-1">
        <span className="text-xxs text-white/60">{label}</span>
        <span className="text-xxs font-mono font-medium" style={{ color: c }}>{displayValue}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        className="slider-neon w-full"
        style={{ accentColor: c }}
      />
    </div>
  )
}

const CONCEPTS = [
  'Transformers', 'Attention', 'Embeddings', 'Sampling',
  'Temperature', 'Top-K', 'Streaming', 'Algoritmos Genéticos',
  'Mutação', 'Crossover', 'Fitness', 'Seleção Natural',
]
