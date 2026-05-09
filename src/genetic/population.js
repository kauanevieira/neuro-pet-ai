/**
 * CONCEITO — POPULAÇÃO & ALGORITMOS GENÉTICOS
 *
 * Em algoritmos genéticos, a "população" é um conjunto de "indivíduos" (soluções candidatas).
 * Cada indivíduo tem um "cromossomo" (genes) que codifica sua solução.
 *
 * Aqui, cada indivíduo é uma recomendação de enriquecimento ambiental para o pet.
 * Os genes codificam características da recomendação:
 * - gene[0]: tipo (0=comportamental, 1=alimentar, 2=ambiental, 3=social)
 * - gene[1]: custo (0=baixo, 1=médio, 2=alto)
 * - gene[2]: frequência (0=diário, 1=semanal, 2=mensal)
 * - gene[3]: dificuldade (0-1 normalizado)
 * - gene[4]: impacto esperado (0-1 normalizado)
 */

let nextId = 1

/**
 * Cria um indivíduo da população.
 * @param {string} text - Texto da recomendação
 * @param {number[]} genes - Vetor de genes [tipo, custo, frequência, dificuldade, impacto]
 */
export function createIndividual(text, genes) {
  return {
    id: nextId++,
    text,
    genes: [...genes],
    fitness: 0,
    feedbacks: { up: 0, down: 0 },
    timeViewed: 0,
    generation: 1,
  }
}

/**
 * População inicial com recomendações reais de enriquecimento ambiental.
 * Baseadas em etologia e medicina veterinária comportamental.
 *
 * genes: [tipo, custo, frequência, dificuldade, impacto]
 */
export function createInitialPopulation() {
  const recommendations = [
    { text: 'Ofereça sessões de 15 minutos de brincadeira com varinha interativa antes de dormir', genes: [0, 0, 0, 0.2, 0.9] },
    { text: 'Instale prateleiras verticais para seu gato explorar diferentes alturas', genes: [2, 1, 2, 0.5, 0.8] },
    { text: 'Use brinquedos de caça escondidos para estimular o instinto de forrageamento', genes: [0, 0, 0, 0.3, 0.85] },
    { text: 'Disponibilize um arranhador de sisal próximo ao local de dormir', genes: [2, 1, 2, 0.2, 0.75] },
    { text: 'Divida a ração diária em 5 pequenas porções ao longo do dia', genes: [1, 0, 0, 0.4, 0.7] },
    { text: 'Crie um jardim de ervas (catnip, valerian) em vasos na janela', genes: [2, 1, 2, 0.6, 0.8] },
    { text: 'Coloque a comedoura longe da caixa de areia (distância mínima 2 metros)', genes: [2, 0, 2, 0.1, 0.65] },
    { text: 'Institua 10 minutos de socialização gentil antes do horário de alimentação', genes: [3, 0, 0, 0.3, 0.85] },
    { text: 'Introduza novos odores (ervas, especiarias seguras) semanalmente', genes: [0, 0, 1, 0.2, 0.6] },
    { text: 'Use alimentadores puzzle para tornar a refeição um desafio cognitivo', genes: [1, 1, 0, 0.5, 0.9] },
    { text: 'Ofereça sessões de treino por reforço positivo com petisco saudável', genes: [0, 0, 0, 0.6, 0.95] },
    { text: 'Estabeleça uma rotina de escovação diária para criar ritual de vínculo', genes: [3, 0, 0, 0.3, 0.7] },
  ]

  return recommendations.map(({ text, genes }) => createIndividual(text, genes))
}
