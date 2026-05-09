import { useState, useRef } from 'react'

const SUGGESTIONS = [
  'Meu gato mia muito à noite, o que fazer?',
  'Como estimular meu cachorro que fica sozinho?',
  'Meu pet está destruindo objetos, como tratar?',
  'O que significa quando o gato bate o rabo?',
]

export default function ChatInput({ onSend, disabled }) {
  const [text, setText] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(false)
  const textareaRef = useRef(null)

  const handleSubmit = () => {
    const trimmed = text.trim()
    if (!trimmed || disabled) return
    onSend(trimmed)
    setText('')
    setShowSuggestions(false)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const handleSuggestion = (s) => {
    setText(s)
    setShowSuggestions(false)
    textareaRef.current?.focus()
  }

  return (
    <div className="flex-shrink-0">
      {showSuggestions && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {SUGGESTIONS.map(s => (
            <button
              key={s}
              onClick={() => handleSuggestion(s)}
              className="text-xxs px-3 py-1.5 rounded-full transition-all duration-150"
              style={{
                background: 'rgba(0,255,204,0.06)',
                border: '1px solid rgba(0,255,204,0.2)',
                color: 'rgba(255,255,255,0.7)',
              }}
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <div className="flex gap-2 items-end">
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            rows={2}
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setShowSuggestions(true)}
            placeholder="Pergunte sobre o comportamento do seu pet... (Enter para enviar)"
            disabled={disabled}
            className="input-glass w-full resize-none pr-2 py-3"
            style={{ minHeight: '68px', maxHeight: '120px' }}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <button
            onClick={handleSubmit}
            disabled={!text.trim() || disabled}
            className="btn-neon px-4 py-3 flex items-center justify-center"
          >
            {disabled ? (
              <span className="animate-pulse">⏳</span>
            ) : (
              '➤'
            )}
          </button>
          <button
            onClick={() => setShowSuggestions(v => !v)}
            className="px-2 py-1 text-xxs rounded-lg transition-all duration-150 text-white/40 hover:text-white/70"
            title="Sugestões"
          >
            💡
          </button>
        </div>
      </div>
    </div>
  )
}
