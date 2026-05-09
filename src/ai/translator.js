/**
 * CONCEITO — TRADUÇÃO COM IA
 *
 * A Translator API do Chrome usa modelos de tradução neurais locais.
 * Esses modelos são baseados em arquiteturas encoder-decoder (similar ao T5/NLLB)
 * onde o encoder processa a língua fonte e o decoder gera a tradução.
 *
 * Útil aqui para: traduzir perguntas do português para inglês antes de enviar
 * ao modelo (caso o modelo tenha melhor desempenho em inglês), e traduzir
 * a resposta de volta.
 */

/**
 * Verifica disponibilidade da API de tradução.
 */
export async function isTranslatorAvailable(from = 'pt', to = 'en') {
  if (typeof Translator === 'undefined') return false
  const availability = await Translator.availability({ sourceLanguage: from, targetLanguage: to })
  return availability !== 'no'
}

/**
 * Traduz texto entre dois idiomas usando a API nativa do Chrome.
 *
 * @param {string} text - Texto a traduzir
 * @param {string} from - Idioma de origem ('pt', 'en', etc.)
 * @param {string} to - Idioma de destino
 * @returns {Promise<string>} - Texto traduzido
 */
export async function translateText(text, from = 'pt', to = 'en') {
  if (!text.trim()) return text

  if (typeof Translator === 'undefined') {
    return text // fallback sem tradução
  }

  try {
    const availability = await Translator.availability({ sourceLanguage: from, targetLanguage: to })

    if (availability === 'no') {
      return text // par de idiomas não suportado
    }

    const translator = await Translator.create({ sourceLanguage: from, targetLanguage: to })
    const result = await translator.translate(text)
    translator.destroy()
    return result
  } catch {
    return text // em caso de erro, retorna original
  }
}

/**
 * Detecta o idioma de um texto usando LanguageDetector.
 * @param {string} text
 * @returns {Promise<string>} - Código do idioma (ex: 'pt', 'en')
 */
export async function detectLanguage(text) {
  if (typeof LanguageDetector === 'undefined') return 'pt'

  try {
    const detector = await LanguageDetector.create()
    const results = await detector.detect(text)
    detector.destroy()
    return results[0]?.detectedLanguage ?? 'pt'
  } catch {
    return 'pt'
  }
}
