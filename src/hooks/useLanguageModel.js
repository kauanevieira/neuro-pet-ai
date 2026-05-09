import { useState, useEffect, useRef, useCallback } from 'react'
import { createPetAssistantSession, isLanguageModelAvailable } from '../ai/languageModel.js'

/**
 * Hook que gerencia o ciclo de vida de uma sessão LanguageModel.
 * Reinicializa automaticamente quando temperature ou topK mudam.
 *
 * @param {{ temperature: number, topK: number }} config
 * @returns {{ session, loading, error, available, reinitialize }}
 */
export function useLanguageModel(config) {
  const { temperature = 0.8, topK = 10 } = config ?? {}

  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [available, setAvailable] = useState(isLanguageModelAvailable())

  const sessionRef = useRef(null)
  const prevConfig = useRef({ temperature, topK })

  const initialize = useCallback(async () => {
    if (!isLanguageModelAvailable()) {
      setAvailable(false)
      return
    }

    // Destrói sessão anterior
    if (sessionRef.current) {
      try { sessionRef.current.destroy() } catch {}
      sessionRef.current = null
    }

    setLoading(true)
    setError(null)

    try {
      const { session: s } = await createPetAssistantSession({ temperature, topK })
      sessionRef.current = s
      setSession(s)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [temperature, topK])

  useEffect(() => {
    const configChanged =
      prevConfig.current.temperature !== temperature ||
      prevConfig.current.topK !== topK

    if (configChanged || !sessionRef.current) {
      prevConfig.current = { temperature, topK }
      initialize()
    }
  }, [temperature, topK, initialize])

  useEffect(() => {
    return () => {
      if (sessionRef.current) {
        try { sessionRef.current.destroy() } catch {}
      }
    }
  }, [])

  return { session, loading, error, available, reinitialize: initialize }
}
