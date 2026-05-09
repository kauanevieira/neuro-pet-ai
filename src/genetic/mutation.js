/**
 * CONCEITO — MUTAÇÃO
 *
 * A mutação introduz variação aleatória nos genes, prevenindo convergência prematura
 * (todos os indivíduos ficarem iguais) e permitindo explorar regiões do espaço
 * de busca que o crossover sozinho não alcançaria.
 *
 * TAXA DE MUTAÇÃO: probabilidade de cada gene sofrer mutação.
 * Muito baixa (< 1%): algoritmo converge lento, pouca exploração.
 * Muito alta (> 50%): comportamento aleatório, perde boas soluções.
 * Ideal: 1-20% dependendo do problema.
 *
 * Analogia biológica: erros na replicação do DNA que, raramente,
 * produzem características vantajosas.
 */

const TIPO_TEXTS = {
  0: ['comportamental', 'interativo', 'cognitivo', 'estimulante'],
  1: ['alimentar', 'nutricional', 'forageamento', 'refeição'],
  2: ['ambiental', 'espacial', 'territorial', 'sensorial'],
  3: ['social', 'vínculo', 'afetivo', 'relacional'],
}

/**
 * Aplica mutação gaussiana em um gene numérico.
 * @param {number} value - Valor atual
 * @param {number} std - Desvio padrão da mutação
 * @param {number} min - Limite inferior
 * @param {number} max - Limite superior
 */
function gaussianMutation(value, std = 0.1, min = 0, max = 1) {
  const noise = (Math.random() + Math.random() - 1) * std
  return Math.max(min, Math.min(max, value + noise))
}

/**
 * Aplica mutação a um indivíduo com base na taxa configurada.
 *
 * @param {object} individual - Indivíduo a mutar
 * @param {number} mutationRate - Taxa de mutação (0-1)
 * @returns {object} - Indivíduo (possivelmente mutado)
 */
export function mutate(individual, mutationRate = 0.15) {
  if (Math.random() > mutationRate) return individual

  const mutated = {
    ...individual,
    genes: [...individual.genes],
    feedbacks: { up: 0, down: 0 }, // filho começa sem histórico
    fitness: 0,
  }

  // Mutação nos genes
  const mutationTarget = Math.floor(Math.random() * mutated.genes.length)

  if (mutationTarget === 0) {
    // Gene de tipo: inteiro 0-3
    mutated.genes[0] = Math.floor(Math.random() * 4)
  } else if (mutationTarget === 1) {
    // Gene de custo: inteiro 0-2
    mutated.genes[1] = Math.floor(Math.random() * 3)
  } else if (mutationTarget === 2) {
    // Gene de frequência: inteiro 0-2
    mutated.genes[2] = Math.floor(Math.random() * 3)
  } else {
    // Genes contínuos: mutação gaussiana
    mutated.genes[mutationTarget] = gaussianMutation(
      mutated.genes[mutationTarget]
    )
  }

  // Mutação textual: substitui uma palavra-chave com base no tipo
  if (Math.random() < 0.3) {
    const tipo = mutated.genes[0]
    const synonyms = TIPO_TEXTS[tipo]
    const randomSynonym = synonyms[Math.floor(Math.random() * synonyms.length)]
    const words = mutated.text.split(' ')
    // Substitui a segunda palavra (geralmente um verbo/adjetivo descritivo)
    if (words.length > 2) {
      words[1] = randomSynonym
      mutated.text = words.join(' ')
    }
  }

  return mutated
}

/**
 * Aplica mutação a uma população inteira.
 */
export function mutatePopulation(population, mutationRate = 0.15) {
  return population.map(ind => mutate(ind, mutationRate))
}
