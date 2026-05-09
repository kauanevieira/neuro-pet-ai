import Chat from '../components/Chat/Chat.jsx'
import Upload from '../components/Upload/Upload.jsx'
import GeneticCanvas from '../components/GeneticCanvas/GeneticCanvas.jsx'
import Recommendations from '../components/Recommendations/Recommendations.jsx'
import Embeddings from '../components/Embeddings/Embeddings.jsx'

export default function HomePage({
  // AI
  session, streamingHook, aiAvailable,
  // Genetic algorithm
  population, generation, avgFitness, history,
  onFeedback, onEvolve, onResetGenetic,
  // Simulation
  simState, fps, simRunning, onSimStart, onSimStop, onSimReset,
  // Callbacks
  onPromptSent,
}) {
  return (
    <div className="flex gap-4 flex-1 min-h-0 overflow-hidden">
      {/* Coluna 1: Chat + Upload */}
      <div className="flex flex-col gap-4 flex-1 min-w-0 min-h-0 overflow-hidden">
        {/* Chat ocupa 55% da altura */}
        <div style={{ flex: '0 0 55%', minHeight: 0, display: 'flex', flexDirection: 'column' }}>
          <Chat
            session={session}
            streaming={streamingHook}
            aiAvailable={aiAvailable}
            onPromptSent={onPromptSent}
          />
        </div>

        {/* Upload ocupa o restante */}
        <div style={{ flex: '1 1 0', minHeight: 0, overflow: 'hidden' }}>
          <Upload aiAvailable={aiAvailable} />
        </div>
      </div>

      {/* Coluna 2: Simulação Genética + Embeddings */}
      <div className="flex flex-col gap-4 flex-1 min-w-0 min-h-0 overflow-y-auto hide-scrollbar">
        <GeneticCanvas
          simState={simState}
          fps={fps}
          running={simRunning}
          onStart={onSimStart}
          onStop={onSimStop}
          onReset={onSimReset}
        />

        <Embeddings />
      </div>

      {/* Coluna 3: Recomendações evolutivas */}
      <div className="flex flex-col gap-4 w-80 flex-shrink-0 min-h-0 overflow-hidden">
        <Recommendations
          population={population}
          generation={generation}
          avgFitness={avgFitness}
          history={history}
          onFeedback={onFeedback}
          onEvolve={onEvolve}
          onReset={onResetGenetic}
        />
      </div>
    </div>
  )
}
