import { useState, useRef, useCallback, useEffect } from 'react'
import { createSimulationState, tickSimulation } from '../genetic/simulation.js'

/**
 * Hook que gerencia o loop de animação da simulação evolutiva no canvas.
 *
 * @param {number} mutationRate - Taxa de mutação dos agentes
 * @returns {{ simState, fps, running, start, stop, reset }}
 */
export function useSimulation(mutationRate = 0.15) {
  const [simState, setSimState] = useState(() => createSimulationState())
  const [fps, setFps] = useState(0)
  const [running, setRunning] = useState(false)

  const rafRef = useRef(null)
  const stateRef = useRef(simState)
  const lastFrameTime = useRef(performance.now())
  const frameCount = useRef(0)

  // Mantém stateRef sincronizado para uso no rAF sem closure stale
  useEffect(() => { stateRef.current = simState }, [simState])

  const loop = useCallback(() => {
    const now = performance.now()
    const elapsed = now - lastFrameTime.current
    frameCount.current++

    // Atualiza FPS a cada 30 frames
    if (frameCount.current % 30 === 0) {
      setFps(Math.round(1000 / elapsed))
    }
    lastFrameTime.current = now

    const newState = tickSimulation(stateRef.current, mutationRate)
    stateRef.current = newState
    setSimState(newState)

    rafRef.current = requestAnimationFrame(loop)
  }, [mutationRate])

  const start = useCallback(() => {
    if (running) return
    setRunning(true)
    lastFrameTime.current = performance.now()
    rafRef.current = requestAnimationFrame(loop)
  }, [running, loop])

  const stop = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    setRunning(false)
  }, [])

  const reset = useCallback(() => {
    stop()
    const initial = createSimulationState()
    stateRef.current = initial
    setSimState(initial)
    setFps(0)
  }, [stop])

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  return { simState, fps, running, start, stop, reset }
}
