/**
 * CONCEITO — TRANSFORMER & LANGUAGE MODEL
 *
 * Um Language Model é uma rede neural (geralmente Transformer) treinada para
 * prever o próximo token dado um contexto. A arquitetura Transformer usa
 * mecanismo de Attention para ponderar a importância de cada token na sequência,
 * permitindo capturar dependências de longo alcance.
 *
 * TEMPERATURE: controla a "criatividade" do modelo. Valores altos (>1.0) tornam
 * a distribuição de probabilidade mais uniforme (respostas mais variadas/criativas).
 * Valores baixos (<0.5) a tornam mais "peaked" (respostas mais determinísticas).
 *
 * TOP-K: limita o sampling aos K tokens mais prováveis. Reduz o risco de gerar
 * tokens incoerentes, mantendo diversidade controlada.
 */

/**
 * Verifica se a API LanguageModel está disponível no navegador.
 * Requer Chrome com flag Prompt API habilitada.
 */
export function isLanguageModelAvailable() {
  return typeof LanguageModel !== 'undefined'
}

/**
 * Cria uma sessão de LanguageModel com configurações de sampling.
 * @param {object} config - { temperature, topK, systemPrompt }
 * @returns {Promise<{session: object, destroy: Function}>}
 */
export async function createLanguageSession(config = {}) {
  const { temperature = 0.8, topK = 10, systemPrompt = '' } = config

  if (!isLanguageModelAvailable()) {
    throw new Error('LanguageModel API não disponível. Use Chrome com a flag habilitada.')
  }

  const availability = await LanguageModel.availability()

  if (availability === 'no') {
    throw new Error('Modelo de linguagem não disponível neste dispositivo.')
  }

  if (availability === 'after-download') {
    console.log('NeuroPet: Baixando modelo local... aguarde.')
  }

  const sessionConfig = {
    temperature,
    topK,
  }

  if (systemPrompt) {
    sessionConfig.systemPrompt = systemPrompt
  }

  const session = await LanguageModel.create(sessionConfig)

  return {
    session,
    destroy: () => session.destroy(),
  }
}

/**
 * Cria uma sessão especializada em pets com system prompt contextual.
 * @param {object} config - { temperature, topK }
 */
export async function createPetAssistantSession(config = {}) {
  const systemPrompt = `Você é o NeuroPet AI, um assistente especializado em comportamento,
saúde e bem-estar de gatos e cachorros. Responda sempre em português brasileiro,
de forma clara, empática e baseada em evidências científicas sobre comportamento animal.
Quando não tiver certeza, recomende consulta a um veterinário.`

  return createLanguageSession({ ...config, systemPrompt })
}
