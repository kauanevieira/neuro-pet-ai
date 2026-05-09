export default function SimilarityBar({ value }) {
  const pct = Math.round(value * 100)

  const getColor = (v) => {
    if (v > 0.7) return 'var(--neon-green)'
    if (v > 0.4) return 'var(--neon-cyan)'
    if (v > 0.2) return 'var(--neon-blue)'
    return 'rgba(255,255,255,0.3)'
  }

  const color = getColor(value)

  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: color, boxShadow: `0 0 6px ${color}` }}
        />
      </div>
      <span className="text-xxs font-mono w-8 text-right" style={{ color }}>{pct}%</span>
    </div>
  )
}
