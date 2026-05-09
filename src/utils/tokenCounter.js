/**
 * CONCEITO — TOKENIZAÇÃO
 *
 * Modelos de linguagem não processam caracteres ou palavras diretamente, mas sim
 * "tokens" — unidades subpalabra definidas por algoritmos como BPE (Byte Pair Encoding)
 * ou SentencePiece. Em média, 1 token ≈ 0.75 palavras em inglês (ou ~0.6 em português).
 *
 * Esta função fornece uma estimativa rápida sem acesso ao tokenizador real.
 */

/**
 * Estima o número de tokens de um texto.
 * Fator 1.35 para português (idiomas com mais sílabas que inglês).
 *
 * @param {string} text
 * @returns {number}
 */
export function estimateTokens(text) {
  if (!text) return 0
  const words = text.trim().split(/\s+/).filter(Boolean).length
  return Math.ceil(words * 1.35)
}

/**
 * Formata o contador de tokens para exibição.
 * @param {number} tokens
 * @returns {string}
 */
export function formatTokens(tokens) {
  if (tokens < 1000) return `${tokens} tokens`
  return `${(tokens / 1000).toFixed(1)}k tokens`
}

/**
 * Formata tempo de inferência.
 * @param {number} ms
 * @returns {string}
 */
export function formatInferenceTime(ms) {
  if (ms < 1000) return `${ms}ms`
  return `${(ms / 1000).toFixed(1)}s`
}
