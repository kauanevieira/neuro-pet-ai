import { useState, useCallback } from 'react'
import { createInitialPopulation } from '../genetic/population.js'
import { applyFeedback, averageFitness, calculateFitness } from '../genetic/fitness.js'
import { selectParents, selectElites } from '../genetic/selection.js'
import { onePointCrossover } from '../genetic/crossover.js'
import { mutate } from '../genetic/mutation.js'

/**
 * Hook que gerencia o ciclo evolutivo das recomendações de pets.
 *
 * @param {number} mutationRate - Taxa de mutação (0-1)
 * @returns {{ population, generation, avgFitness, history, feedback, evolve, reset }}
 */
export function useGeneticAlgorithm(mutationRate = 0.15) {
  const [population, setPopulation] = useState(() => createInitialPopulation())
  const [generation, setGeneration] = useState(1)
  const [history, setHistory] = useState([])

  const currentAvg = averageFitness(population)

  /**
   * Registra feedback do usuário em uma recomendação e atualiza fitness.
   */
  const feedback = useCallback((id, vote) => {
    setPopulation(prev =>
      prev.map(ind => ind.id === id ? applyFeedback(ind, vote) : ind)
    )
  }, [])

  /**
   * Executa um ciclo evolutivo completo:
   * 1. Seleciona elites (elitismo)
   * 2. Seleciona pais por torneio
   * 3. Crossover e mutação para gerar nova geração
   * 4. Atualiza estado
   */
  const evolve = useCallback(() => {
    setPopulation(prev => {
      const avg = averageFitness(prev)
      const best = Math.max(...prev.map(calculateFitness))

      setHistory(h => [...h, { generation, avg, best }])
      setGeneration(g => g + 1)

      const elites = selectElites(prev, 2)
      const parents = selectParents(prev, prev.length - elites.length)

      const offspring = []
      for (let i = 0; i < parents.length; i += 2) {
        const parentA = parents[i]
        const parentB = parents[(i + 1) % parents.length]
        const child = onePointCrossover(parentA, parentB, generation + 1)
        offspring.push(mutate(child, mutationRate))
      }

      return [...elites, ...offspring].slice(0, prev.length)
    })
  }, [generation, mutationRate])

  /**
   * Reinicia a população para o estado inicial.
   */
  const reset = useCallback(() => {
    setPopulation(createInitialPopulation())
    setGeneration(1)
    setHistory([])
  }, [])

  return {
    population,
    generation,
    avgFitness: currentAvg,
    history,
    feedback,
    evolve,
    reset,
  }
}
