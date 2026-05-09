/**
 * CONCEITO — EMBEDDINGS & SIMILARIDADE SEMÂNTICA
 *
 * Embeddings são representações vetoriais de texto em espaço de alta dimensão.
 * Palavras/frases semanticamente similares ficam "próximas" nesse espaço.
 *
 * Em modelos reais (Word2Vec, GloVe, BERT), embeddings são aprendidos por redes
 * neurais. Aqui implementamos uma aproximação usando n-gramas de caracteres:
 * cada texto é convertido em vetor de frequências de bigramas, capturando
 * similaridade morfológica e, indiretamente, semântica para palavras do mesmo campo.
 *
 * SIMILARIDADE COSENO: mede o ângulo entre dois vetores. Valor 1 = idênticos,
 * 0 = ortogonais (sem relação), -1 = opostos. Para embeddings de texto,
 * valores > 0.7 geralmente indicam alta similaridade semântica.
 *
 * dot_product(A, B) / (||A|| * ||B||)
 */

const PET_WORDS = [
  'gato', 'felino', 'miau', 'bigode', 'pata', 'ronronar',
  'cachorro', 'cão', 'latir', 'focinho', 'rabo', 'patinha',
  'animal', 'pet', 'bichinho', 'pelagem', 'veterinário',
  'ração', 'brinquedo', 'arranhador', 'coleira', 'pulga',
  'sofá', 'casa', 'jardim', 'quintal', 'cama', 'caixinha',
  'carinho', 'afeição', 'amor', 'cuidado', 'saúde', 'feliz',
  'triste', 'ansioso', 'bravo', 'relaxado', 'curioso', 'assustado',
]

/**
 * Converte texto em vetor de n-gramas de caracteres + bag-of-words de pet.
 * Dimensão fixa: 256 (bigramas ASCII) + tamanho do vocabulário pet.
 *
 * @param {string} text - Texto a vetorizar
 * @param {number} vocabSize - Tamanho do espaço de bigramas (default 256)
 * @returns {Float32Array}
 */
export function textToVector(text, vocabSize = 256) {
  const normalized = text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  const dim = vocabSize + PET_WORDS.length
  const vec = new Float32Array(dim)

  // Bigramas de caracteres
  for (let i = 0; i < normalized.length - 1; i++) {
    const a = normalized.charCodeAt(i) % vocabSize
    const b = normalized.charCodeAt(i + 1) % vocabSize
    vec[(a + b * 16) % vocabSize] += 1
  }

  // Bag-of-words do vocabulário pet
  const words = normalized.split(/\s+/)
  for (const word of words) {
    const idx = PET_WORDS.indexOf(word)
    if (idx !== -1) {
      vec[vocabSize + idx] += 2 // peso extra para palavras do domínio
    }
  }

  return vec
}

/**
 * Normaliza um vetor para comprimento unitário (L2 norm).
 * @param {Float32Array} vec
 * @returns {Float32Array}
 */
function normalizeVector(vec) {
  let norm = 0
  for (const v of vec) norm += v * v
  norm = Math.sqrt(norm)
  if (norm === 0) return vec
  return vec.map(v => v / norm)
}

/**
 * Calcula similaridade coseno entre dois textos.
 * Retorna valor entre -1 e 1 (na prática 0 a 1 para textos).
 *
 * @param {string} textA
 * @param {string} textB
 * @returns {number} - Similaridade entre 0 e 1
 */
export function cosineSimilarity(textA, textB) {
  const vecA = normalizeVector(textToVector(textA))
  const vecB = normalizeVector(textToVector(textB))

  let dot = 0
  for (let i = 0; i < vecA.length; i++) {
    dot += vecA[i] * vecB[i]
  }

  return Math.max(0, Math.min(1, dot))
}

/**
 * Calcula similaridade coseno entre dois vetores já normalizados.
 * @param {Float32Array} vecA
 * @param {Float32Array} vecB
 */
export function cosineSimilarityVectors(vecA, vecB) {
  let dot = 0
  for (let i = 0; i < vecA.length; i++) dot += vecA[i] * vecB[i]
  return Math.max(0, Math.min(1, dot))
}

/**
 * Pares de palavras pré-definidos para demonstração de similaridade.
 */
export const DEMO_PAIRS = [
  { a: 'gato', b: 'felino', label: 'gato × felino' },
  { a: 'cachorro', b: 'cão', label: 'cachorro × cão' },
  { a: 'veterinário', b: 'saúde', label: 'veterinário × saúde' },
  { a: 'brinquedo', b: 'arranhador', label: 'brinquedo × arranhador' },
  { a: 'gato', b: 'cachorro', label: 'gato × cachorro' },
  { a: 'sofá', b: 'casa', label: 'sofá × casa' },
  { a: 'feliz', b: 'triste', label: 'feliz × triste' },
  { a: 'amor', b: 'carinho', label: 'amor × carinho' },
  { a: 'gato', b: 'jardim', label: 'gato × jardim' },
  { a: 'ração', b: 'cuidado', label: 'ração × cuidado' },
]

/**
 * Retorna os primeiros N valores do vetor (para exibição visual).
 */
export function getVectorPreview(text, n = 12) {
  const vec = textToVector(text)
  const preview = []
  for (let i = 0; i < n; i++) preview.push(Number(vec[i].toFixed(3)))
  return preview
}
