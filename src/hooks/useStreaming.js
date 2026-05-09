import { useState, useRef, useCallback } from 'react'
import { streamResponse } from '../ai/streaming.js'
import { estimateTokens } from '../utils/tokenCounter.js'

/**
 * Hook para envio de mensagens com streaming token-a-token.
 *
 * @param {object} session - Sessão LanguageModel ativa
 * @param {Function} onMetrics - Callback com { tokens, inferenceMs }
 * @returns {{ sendMessage, streaming, currentTokens }}
 */
export function useStreaming(session, onMetrics) {
  const [streaming, setStreaming] = useState(false)
  const [currentTokens, setCurrentTokens] = useState(0)
  const abortRef = useRef(false)

  const sendMessage = useCallback(async (prompt, { onToken, onDone, onError } = {}) => {
    if (!session || streaming) return

    setStreaming(true)
    setCurrentTokens(0)
    abortRef.current = false
    const startTime = Date.now()

    try {
      await streamResponse(session, prompt, {
        onToken: (delta, full) => {
          if (abortRef.current) return
          const tokens = estimateTokens(full)
          setCurrentTokens(tokens)
          if (onToken) onToken(delta, full)
        },
        onDone: (full) => {
          const inferenceMs = Date.now() - startTime
          const tokens = estimateTokens(full)
          setCurrentTokens(tokens)
          if (onMetrics) onMetrics({ tokens, inferenceMs })
          if (onDone) onDone(full)
        },
        onError,
      })
    } catch (err) {
      if (onError) onError(err)
    } finally {
      setStreaming(false)
    }
  }, [session, streaming, onMetrics])

  const abort = useCallback(() => {
    abortRef.current = true
    setStreaming(false)
  }, [])

  return { sendMessage, streaming, currentTokens, abort }
}
