/**
 * Exporta dados da sessão como arquivo JSON para download.
 */

/**
 * @param {object} data - { messages, population, generation, history }
 */
export function exportToJSON(data) {
  const exportPayload = {
    exportedAt: new Date().toISOString(),
    version: '1.0',
    neuropet: {
      chat: {
        messages: data.messages ?? [],
        totalMessages: (data.messages ?? []).length,
      },
      evolution: {
        generation: data.generation ?? 1,
        history: data.history ?? [],
        population: (data.population ?? []).map(ind => ({
          id: ind.id,
          text: ind.text,
          fitness: ind.fitness,
          feedbacks: ind.feedbacks,
          generation: ind.generation,
          genes: ind.genes,
        })),
      },
    },
  }

  const json = JSON.stringify(exportPayload, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)

  const a = document.createElement('a')
  a.href = url
  a.download = `neuropet-session-${Date.now()}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
