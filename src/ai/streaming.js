/**
 * CONCEITO — STREAMING & TOKENIZAÇÃO
 *
 * Language Models geram texto de forma autoregressiva: um token por vez.
 * Cada token é um pedaço de texto (pode ser uma palavra, parte de palavra ou
 * pontuação). O modelo calcula a distribuição de probabilidade sobre o vocabulário
 * (normalmente 32k–100k tokens) e faz SAMPLING para escolher o próximo token.
 *
 * STREAMING: em vez de esperar toda a resposta ser gerada, transmitimos cada
 * chunk conforme é produzido. Isso melhora a experiência do usuário pois ele
 * vê o texto aparecer progressivamente, assim como a geração ocorre.
 *
 * O promptStreaming() da LanguageModel API retorna um ReadableStream que emite
 * o texto acumulado a cada novo chunk (não apenas o delta).
 */

/**
 * Transmite resposta do modelo token por token via callbacks.
 *
 * @param {object} session - Sessão LanguageModel ativa
 * @param {string} prompt - Texto do usuário
 * @param {Function} onToken - Chamado a cada chunk com texto parcial
 * @param {Function} onDone - Chamado com o texto completo ao finalizar
 * @param {Function} onError - Chamado em caso de erro
 * @returns {Promise<string>} - Texto completo gerado
 */
export async function streamResponse(session, prompt, { onToken, onDone, onError } = {}) {
  let fullText = ''
  let lastFlush = 0
  const THROTTLE_MS = 50 // limita re-renders a ~20x/s em vez de 1 por caractere

  try {
    const stream = session.promptStreaming(prompt)

    for await (const chunk of stream) {
      fullText += chunk
      const delta = chunk

      if (delta && onToken) {
        const now = Date.now()
        if (now - lastFlush >= THROTTLE_MS) {
          lastFlush = now
          onToken(delta, fullText)
        }
      }
    }

    // Garante que o texto final completo é sempre exibido
    if (onToken) onToken('', fullText)
    if (onDone) onDone(fullText)
    return fullText
  } catch (err) {
    if (onError) onError(err)
    throw err
  }
}

/**
 * Versão simples (sem streaming) para compatibilidade.
 * Usa prompt() ao invés de promptStreaming().
 */
export async function promptOnce(session, prompt) {
  return session.prompt(prompt)
}
