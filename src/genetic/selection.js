/**
 * CONCEITO — SELEÇÃO
 *
 * A seleção escolhe quais indivíduos irão se reproduzir para a próxima geração.
 * Implementamos seleção por TORNEIO: k indivíduos são escolhidos aleatoriamente
 * e o com maior fitness "vence" e é selecionado para reprodução.
 *
 * Vantagem sobre seleção proporcional (roleta): mais robusto a outliers de fitness,
 * mantém pressão seletiva controlada e funciona bem com fitness negativos.
 */

import { calculateFitness } from './fitness.js'

/**
 * Seleção por torneio: escolhe k candidatos e retorna o melhor.
 *
 * @param {object[]} population - População completa
 * @param {number} k - Tamanho do torneio (default 3)
 * @returns {object} - Indivíduo vencedor
 */
export function tournamentSelection(population, k = 3) {
  const candidates = []
  for (let i = 0; i < k; i++) {
    const idx = Math.floor(Math.random() * population.length)
    candidates.push(population[idx])
  }

  return candidates.reduce((best, curr) =>
    calculateFitness(curr) > calculateFitness(best) ? curr : best
  )
}

/**
 * Seleciona N pais para a nova geração via torneio.
 *
 * @param {object[]} population
 * @param {number} n - Número de pais a selecionar
 * @param {number} k - Tamanho do torneio
 * @returns {object[]} - Array de pais selecionados
 */
export function selectParents(population, n, k = 3) {
  const parents = []
  for (let i = 0; i < n; i++) {
    parents.push(tournamentSelection(population, k))
  }
  return parents
}

/**
 * Elitismo: mantém os N melhores indivíduos intactos para a próxima geração.
 * Garante que boas soluções não sejam perdidas por crossover/mutação.
 *
 * @param {object[]} population
 * @param {number} n - Quantos elite preservar (default 2)
 * @returns {object[]} - Top N indivíduos
 */
export function selectElites(population, n = 2) {
  return [...population]
    .sort((a, b) => calculateFitness(b) - calculateFitness(a))
    .slice(0, n)
}
