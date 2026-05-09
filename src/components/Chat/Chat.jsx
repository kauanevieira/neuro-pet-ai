import { useState, useRef, useEffect } from 'react'
import Message from './Message.jsx'
import ChatInput from './ChatInput.jsx'
import { exportToJSON } from '../../utils/exportData.js'

const DEMO_RESPONSES = [
  'Entendo sua preocupação! Gatos que miam muito à noite geralmente buscam atenção, têm fome ou estão em cio. Tente estabelecer uma rotina de brincadeiras antes de dormir para cansar seu pet e dar uma pequeña porção de ração antes de você dormir.',
  'Cachorros que ficam sozinhos precisam de enriquecimento ambiental. Deixe brinquedos interativos, Kong recheado, e considere música calma ou TV ligada. Treinamento de independência gradual também ajuda muito.',
  'Comportamento destrutivo geralmente indica tédio, ansiedade ou excesso de energia. Aumente os exercícios diários, ofereça brinquedos de mastigação adequados e tente ensinar comandos básicos por reforço positivo.',
]

let demoIndex = 0

export default function Chat({ session, streaming: streamingHook, onPromptSent, aiAvailable }) {
  const [messages, setMessages] = useState([
    {
      id: 0,
      role: 'assistant',
      content: 'Olá! 🐾 Sou o NeuroPet AI, seu assistente especializado em comportamento e bem-estar de pets. Como posso ajudar você e seu companheiro hoje?',
    },
  ])
  const [streamingMsg, setStreamingMsg] = useState(null)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, streamingMsg])

  const handleSend = async (text) => {
    const userMsg = { id: Date.now(), role: 'user', content: text }
    setMessages(prev => [...prev, userMsg])
    if (onPromptSent) onPromptSent(text)

    const assistantId = Date.now() + 1
    setStreamingMsg({ id: assistantId, role: 'assistant', content: '' })

    if (aiAvailable && session && streamingHook) {
      await streamingHook.sendMessage(text, {
        onToken: (_, full) => {
          setStreamingMsg({ id: assistantId, role: 'assistant', content: full })
        },
        onDone: (full) => {
          setStreamingMsg(null)
          setMessages(prev => [...prev, { id: assistantId, role: 'assistant', content: full }])
        },
        onError: () => {
          setStreamingMsg(null)
          setMessages(prev => [...prev, {
            id: assistantId,
            role: 'assistant',
            content: 'Desculpe, houve um erro ao processar sua pergunta. Tente novamente.',
          }])
        },
      })
    } else {
      // Modo demonstração: simula streaming com resposta pré-definida
      const response = DEMO_RESPONSES[demoIndex % DEMO_RESPONSES.length]
      demoIndex++
      let current = ''

      for (const char of response) {
        await new Promise(r => setTimeout(r, 18))
        current += char
        setStreamingMsg({ id: assistantId, role: 'assistant', content: current })
      }

      setStreamingMsg(null)
      setMessages(prev => [...prev, { id: assistantId, role: 'assistant', content: response }])
    }
  }

  const handleClear = () => {
    setMessages([{
      id: 0,
      role: 'assistant',
      content: 'Conversa reiniciada. Como posso ajudar? 🐾',
    }])
    setStreamingMsg(null)
  }

  const handleExport = () => {
    exportToJSON({ messages, population: [], generation: 1, history: [] })
  }

  const isStreaming = streamingHook?.streaming || streamingMsg !== null

  return (
    <div className="glass-card flex flex-col h-full overflow-hidden">
      {/* Header do chat */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
        <div className="flex items-center gap-2">
          <span className="text-base">💬</span>
          <span className="text-sm font-semibold text-white/80">Chat com IA</span>
          {isStreaming && (
            <span className="text-xxs px-2 py-0.5 rounded-full animate-pulse"
              style={{ background: 'rgba(0,255,204,0.1)', color: 'var(--neon-cyan)' }}>
              Gerando tokens...
            </span>
          )}
        </div>
        <div className="flex gap-2">
          <button onClick={handleExport} className="text-xxs text-white/30 hover:text-white/60 transition-colors" title="Exportar JSON">
            📥
          </button>
          <button onClick={handleClear} className="text-xxs text-white/30 hover:text-white/60 transition-colors" title="Limpar chat">
            🗑️
          </button>
        </div>
      </div>

      {/* Mensagens */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {messages.map(msg => (
          <Message key={msg.id} role={msg.role} content={msg.content} />
        ))}
        {streamingMsg && (
          <Message
            key={streamingMsg.id}
            role={streamingMsg.role}
            content={streamingMsg.content}
            streaming={!streamingMsg.content}
          />
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-4 pb-4 pt-2 border-t border-white/5">
        <ChatInput onSend={handleSend} disabled={isStreaming} />
      </div>
    </div>
  )
}
