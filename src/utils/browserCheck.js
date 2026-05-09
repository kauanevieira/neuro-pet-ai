/**
 * Verifica suporte às APIs Web AI experimentais do Chrome.
 * Requer Chrome 127+ com flags habilitadas.
 */

export function checkWebAISupport() {
  const support = {
    languageModel: typeof LanguageModel !== 'undefined',
    translator: typeof Translator !== 'undefined',
    languageDetector: typeof LanguageDetector !== 'undefined',
    overall: false,
  }

  support.overall = support.languageModel

  return support
}

export function getBrowserWarning() {
  const support = checkWebAISupport()
  if (support.overall) return null

  return {
    title: 'Web AI não disponível',
    message:
      'Este projeto usa APIs experimentais do Chrome (Gemini Nano no navegador). ' +
      'Para funcionalidade completa, use o Google Chrome e habilite as flags:\n' +
      '• chrome://flags/#optimization-guide-on-device-model\n' +
      '• chrome://flags/#prompt-api-for-gemini-nano\n\n' +
      'No modo demonstração, as funcionalidades de IA simulam respostas.',
    docUrl: 'https://developer.chrome.com/docs/ai/built-in',
  }
}
