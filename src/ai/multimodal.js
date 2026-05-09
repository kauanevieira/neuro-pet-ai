/**
 * CONCEITO — IA MULTIMODAL
 *
 * Modelos multimodais processam múltiplos tipos de entrada: texto, imagens, áudio.
 * Para imagens, utilizam Vision Transformers (ViT) ou arquiteturas híbridas que
 * convertem a imagem em patches e criam embeddings visuais que são então
 * combinados com embeddings de texto via cross-attention.
 *
 * O modelo aprende a "ver" relacionando representações visuais com conceitos textuais
 * durante o pré-treinamento em bilhões de pares imagem-texto.
 *
 * Na Web AI API, podemos enviar imagens como parte do prompt usando o formato
 * expectedInputs: [{ type: "image" }] na criação da sessão.
 */

import { isLanguageModelAvailable, createLanguageSession } from './languageModel.js'

async function fileToImageBitmap(file) {
  return createImageBitmap(file)
}

/**
 * Extrai metadados visuais da imagem via Canvas API (cores, brilho, orientação).
 * Usado como fallback quando o suporte multimodal não está disponível.
 */
async function extractCanvasMetadata(file) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const size = 64
      const canvas = document.createElement('canvas')
      canvas.width = size
      canvas.height = size
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0, size, size)
      const data = ctx.getImageData(0, 0, size, size).data

      let r = 0, g = 0, b = 0
      const n = data.length / 4
      for (let i = 0; i < data.length; i += 4) {
        r += data[i]; g += data[i + 1]; b += data[i + 2]
      }
      r = Math.round(r / n); g = Math.round(g / n); b = Math.round(b / n)

      const brightness = Math.round((r + g + b) / 3)
      const aspect = img.width / img.height
      const orientation = aspect > 1.2 ? 'paisagem' : aspect < 0.8 ? 'retrato' : 'quadrada'
      const warm = r > b
      const colorDesc = r > 150 && g > 100 && b < 100
        ? 'tons quentes (marrom, bege, laranja — típicos de pelo de cachorro/gato)'
        : g > r && g > b
        ? 'tons verdes (ambiente externo, grama ou natureza)'
        : b > r && b > g
        ? 'tons frios (ambiente interno, fundo claro ou azulado)'
        : 'tons neutros e mistos'

      URL.revokeObjectURL(url)
      resolve({
        width: img.width,
        height: img.height,
        orientation,
        brightness,
        warm,
        colorDesc,
        r, g, b,
      })
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Erro ao carregar imagem')) }
    img.src = url
  })
}

/**
 * Analisa uma imagem de pet usando IA multimodal.
 * Cria uma nova sessão com suporte a imagens e retorna análise em streaming.
 */
export async function analyzeImage(imageFile, options = {}) {
  const { onToken, onDone, onError, temperature = 0.7, topK = 10 } = options

  if (!isLanguageModelAvailable()) {
    throw new Error('LanguageModel API não disponível para análise de imagem.')
  }

  let imageBitmap
  try {
    imageBitmap = await fileToImageBitmap(imageFile)
  } catch (err) {
    throw new Error('Não foi possível carregar a imagem: ' + err.message)
  }

  // availability() pode retornar 'available' mesmo sem suporte real a imagens (bug do Chrome)
  // por isso também capturamos a falha no create()
  try {
    const avImage = await LanguageModel.availability({ expectedInputs: [{ type: 'image' }] })
    if (avImage === 'no') {
      const err = new Error('Multimodal não disponível neste dispositivo.')
      err.multimodalUnavailable = true
      throw err
    }
  } catch (err) {
    if (err.multimodalUnavailable) throw err
    const unavailErr = new Error('Multimodal não disponível neste dispositivo.')
    unavailErr.multimodalUnavailable = true
    throw unavailErr
  }

  let session
  try {
    session = await LanguageModel.create({
      temperature,
      topK,
      expectedInputs: [{ type: 'image' }],
      systemPrompt: `Você é um especialista em comportamento e bem-estar animal.
Analise a imagem do pet com atenção e forneça uma descrição detalhada em português.`,
    })
  } catch (err) {
    // Chrome reporta availability='available' mas falha no create() — bug conhecido
    console.warn('[NeuroPet] Multimodal create() falhou:', err.message)
    const unavailErr = new Error('Multimodal não disponível neste dispositivo.')
    unavailErr.multimodalUnavailable = true
    throw unavailErr
  }

  const prompt = [
    {
      role: 'user',
      content: [
        { type: 'image', value: imageBitmap },
        {
          type: 'text',
          value: `Analise este pet na imagem e descreva:
1. Espécie e aparência (raça provável, cor, tamanho)
2. Postura e linguagem corporal
3. Estado emocional aparente (feliz, ansioso, relaxado, etc.)
4. Contexto do ambiente visível
5. Recomendações de bem-estar com base no que você observa

Seja específico e empático na análise.`,
        },
      ],
    },
  ]

  let fullText = ''
  let lastFlush = 0
  const THROTTLE_MS = 50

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
    if (onToken) onToken('', fullText)
    if (onDone) onDone(fullText)
    session.destroy()
    return fullText
  } catch (err) {
    session.destroy()
    if (onError) onError(err)
    throw err
  }
}

/**
 * Fallback com Canvas + LLM de texto: extrai metadados visuais via Canvas API
 * e usa o modelo de linguagem (texto) para gerar uma análise contextual.
 * Ativado quando o suporte multimodal não está disponível no dispositivo.
 */
export async function analyzeImageWithTextFallback(imageFile, options = {}) {
  const { onToken, onDone, onError } = options

  let meta
  try {
    meta = await extractCanvasMetadata(imageFile)
  } catch {
    meta = { width: '?', height: '?', orientation: 'desconhecida', brightness: 128, colorDesc: 'tons variados' }
  }

  const lighting = meta.brightness > 170
    ? 'bem iluminado, ambiente claro'
    : meta.brightness < 80
    ? 'pouco iluminado, ambiente escuro'
    : 'com iluminação moderada'

  const prompt = `Analise uma foto de pet com as seguintes características visuais extraídas via Canvas API:
- Resolução: ${meta.width}x${meta.height}px (orientação ${meta.orientation})
- Paleta predominante: ${meta.colorDesc}
- Iluminação: ${lighting}
- Arquivo: ${imageFile.name} (${Math.round(imageFile.size / 1024)}KB)

[Nota: análise baseada em metadados visuais extraídos por Canvas API — o suporte multimodal real não está disponível nesta versão do Chrome/Gemini Nano]

Com base nessas informações, elabore uma análise empática e detalhada do pet:
1. Aparência provável (espécie, cor de pelo baseada na paleta dominante)
2. Ambiente e contexto da foto
3. Estado emocional estimado
4. Recomendações de bem-estar`

  try {
    const { session, destroy } = await createLanguageSession({
      temperature: 0.8,
      topK: 10,
      systemPrompt: 'Você é um especialista em comportamento e bem-estar animal. Responda sempre em português brasileiro de forma empática.',
    })

    let fullText = ''
    let lastFlush = 0
    const THROTTLE_MS = 50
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
    if (onToken) onToken('', fullText)
    if (onDone) onDone(fullText)
    destroy()
    return fullText
  } catch (err) {
    if (onError) onError(err)
    throw err
  }
}

/**
 * Fallback simples: apenas metadados do arquivo, sem LLM.
 */
export function generateFallbackDescription(file) {
  const sizeKB = Math.round(file.size / 1024)
  return `[Modo demonstração — LanguageModel API não disponível]
Imagem recebida: ${file.name} (${sizeKB}KB, ${file.type})

Para análise real, habilite a flag "Prompt API for Gemini Nano" em chrome://flags.`
}
