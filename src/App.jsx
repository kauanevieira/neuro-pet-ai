import { useState, useCallback } from 'react'
import Header from './components/Layout/Header.jsx'
import Sidebar from './components/Layout/Sidebar.jsx'
import MetricsPanel from './components/Layout/MetricsPanel.jsx'
import HomePage from './pages/HomePage.jsx'
import { useLanguageModel } from './hooks/useLanguageModel.js'
import { useStreaming } from './hooks/useStreaming.js'
import { useGeneticAlgorithm } from './hooks/useGeneticAlgorithm.js'
import { useSimulation } from './hooks/useSimulation.js'
import { getBrowserWarning } from './utils/browserCheck.js'

export default function App() {
  const [darkMode, setDarkMode] = useState(true)
  const [config, setConfig] = useState({ temperature: 0.8, topK: 10, mutationRate: 0.15 })
  const [metrics, setMetrics] = useState({ tokens: 0, inferenceMs: 0 })
  const [promptHistory, setPromptHistory] = useState([])

  const warning = getBrowserWarning()

  const { session, available: aiAvailable } = useLanguageModel({
    temperature: config.temperature,
    topK: config.topK,
  })

  const onMetrics = useCallback((m) => {
    setMetrics(prev => ({ ...prev, ...m }))
  }, [])

  const streamingHook = useStreaming(session, onMetrics)

  const { population, generation, avgFitness, history, feedback, evolve, reset: resetGenetic } =
    useGeneticAlgorithm(config.mutationRate)

  const { simState, fps, running: simRunning, start: simStart, stop: simStop, reset: simReset } =
    useSimulation(config.mutationRate)

  const handlePromptSent = useCallback((prompt) => {
    setPromptHistory(prev => [...prev, prompt])
  }, [])

  const toggleDark = () => {
    setDarkMode(v => {
      document.documentElement.classList.toggle('dark', !v)
      return !v
    })
  }

  return (
    <div className="h-screen flex flex-col p-4 overflow-hidden">

      {warning && (
        <div className="mb-3 px-4 py-2.5 rounded-xl flex items-start gap-3 flex-shrink-0"
          style={{ background: 'rgba(255,220,0,0.06)', border: '1px solid rgba(255,220,0,0.15)' }}>
          <span className="text-base flex-shrink-0">⚠️</span>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold" style={{ color: '#ffdd00' }}>{warning.title}</p>
            <p className="text-xxs text-white/50 mt-0.5 leading-relaxed whitespace-pre-line">{warning.message}</p>
          </div>
          <span className="badge-offline flex-shrink-0 text-xxs">Demo Mode</span>
        </div>
      )}

      <Header
        darkMode={darkMode}
        onToggleDark={toggleDark}
        aiAvailable={aiAvailable}
      />

      <div className="flex gap-4 flex-1 min-h-0 overflow-hidden">
        <Sidebar config={config} onConfigChange={setConfig} />

        <div className="flex flex-col flex-1 min-w-0 min-h-0 overflow-hidden">
          <HomePage
            session={session}
            streamingHook={streamingHook}
            aiAvailable={aiAvailable}
            population={population}
            generation={generation}
            avgFitness={avgFitness}
            history={history}
            onFeedback={feedback}
            onEvolve={evolve}
            onResetGenetic={resetGenetic}
            simState={simState}
            fps={fps}
            simRunning={simRunning}
            onSimStart={simStart}
            onSimStop={simStop}
            onSimReset={simReset}
            onPromptSent={handlePromptSent}
          />
        </div>

        <MetricsPanel
          metrics={{ ...metrics, fps, generation }}
          promptHistory={promptHistory}
        />
      </div>
    </div>
  )
}
