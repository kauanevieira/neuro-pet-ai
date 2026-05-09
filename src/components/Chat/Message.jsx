export default function Message({ role, content, streaming }) {
  const isUser = role === 'user'

  return (
    <div className={`flex gap-3 animate-slide-in ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-sm"
        style={{
          background: isUser
            ? 'linear-gradient(135deg, rgba(0,153,255,0.3), rgba(0,255,204,0.2))'
            : 'linear-gradient(135deg, rgba(255,0,255,0.3), rgba(0,153,255,0.2))',
          border: `1px solid ${isUser ? 'rgba(0,153,255,0.4)' : 'rgba(255,0,255,0.4)'}`,
        }}
      >
        {isUser ? '👤' : '🤖'}
      </div>

      <div
        className={`max-w-[75%] px-4 py-3 rounded-xl text-sm leading-relaxed ${streaming ? 'streaming-cursor' : ''}`}
        style={{
          background: isUser
            ? 'linear-gradient(135deg, rgba(0,153,255,0.15), rgba(0,255,204,0.08))'
            : 'rgba(255,255,255,0.05)',
          border: `1px solid ${isUser ? 'rgba(0,153,255,0.2)' : 'rgba(255,255,255,0.08)'}`,
          color: 'rgba(255,255,255,0.9)',
        }}
      >
        {content || (streaming && <span className="text-white/30 italic">Gerando resposta...</span>)}
      </div>
    </div>
  )
}
