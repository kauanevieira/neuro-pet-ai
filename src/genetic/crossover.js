/**
 * CONCEITO — CROSSOVER (CRUZAMENTO)
 *
 * O crossover combina o material genético de dois pais para gerar filhos.
 * É a principal fonte de novidade: permite combinar boas características de
 * diferentes soluções sem destruí-las completamente.
 *
 * CROSSOVER DE UM PONTO: escolhe um ponto de corte aleatório no cromossomo.
 * O filho recebe os genes do pai-A até o corte e os genes do pai-B do corte em diante.
 *
 * pai-A: [0, 1, 0, 0.8, 0.9]
 * pai-B: [2, 0, 1, 0.3, 0.7]
 * corte em 2:
 * filho: [0, 1, 1, 0.3, 0.7]
 */

import { createIndividual } from './population.js'

/**
 * Crossover de um ponto nos genes numéricos.
 * O texto do filho combina partes dos textos dos pais.
 *
 * @param {object} parentA - Pai A
 * @param {object} parentB - Pai B
 * @param {number} generation - Geração atual (para tracking)
 * @returns {object} - Filho gerado
 */
export function onePointCrossover(parentA, parentB, generation = 1) {
  const geneLength = parentA.genes.length
  const cutPoint = 1 + Math.floor(Math.random() * (geneLength - 1))

  const childGenes = [
    ...parentA.genes.slice(0, cutPoint),
    ...parentB.genes.slice(cutPoint),
  ]

  // Combina textos: primeira parte do pai A + segunda parte do pai B
  const wordsA = parentA.text.split(' ')
  const wordsB = parentB.text.split(' ')
  const textCut = Math.floor(Math.random() * Math.min(wordsA.length, wordsB.length))
  const childText = [
    ...wordsA.slice(0, textCut),
    ...wordsB.slice(textCut),
  ].join(' ')

  const child = createIndividual(childText || parentA.text, childGenes)
  child.generation = generation
  return child
}

/**
 * Crossover uniforme: para cada gene, escolhe aleatoriamente de qual pai herdar.
 * Mais disruptivo que crossover de um ponto, gera maior diversidade.
 */
export function uniformCrossover(parentA, parentB, generation = 1) {
  const childGenes = parentA.genes.map((geneA, i) =>
    Math.random() < 0.5 ? geneA : parentB.genes[i]
  )

  const child = createIndividual(
    Math.random() < 0.5 ? parentA.text : parentB.text,
    childGenes
  )
  child.generation = generation
  return child
}
