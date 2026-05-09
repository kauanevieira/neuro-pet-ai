export default function ImageAnalysis({ text, streaming }) {
  return (
    <div
      className={`rounded-xl p-4 text-sm leading-relaxed ${streaming ? 'streaming-cursor' : ''}`}
      style={{
        background: 'rgba(0,255,204,0.04)',
        border: '1px solid rgba(0,255,204,0.12)',
        color: 'rgba(255,255,255,0.85)',
        whiteSpace: 'pre-wrap',
      }}
    >
      {streaming && !text && (
        <div className="flex items-center gap-2 text-white/40">
          <span className="animate-pulse">🔍</span>
          <span className="text-xxs">Identificando contexto da imagem...</span>
        </div>
      )}
      {text}
    </div>
  )
}
