export default function Header({ darkMode, onToggleDark, aiAvailable }) {
  return (
    <header className="glass-card flex items-center justify-between px-6 py-3 mb-4 flex-shrink-0">
      <div className="flex items-center gap-3">
        <span className="text-2xl">🐾</span>
        <div>
          <h1 className="text-lg font-bold neon-text-cyan leading-tight">NeuroPet AI</h1>
          <p className="text-xxs text-white/40">Assistente Inteligente Evolutivo para Pets</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <span className={aiAvailable ? 'badge-online' : 'badge-offline'}>
          <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
          {aiAvailable ? 'Web AI Ativa' : 'Modo Demo'}
        </span>

        <button
          onClick={onToggleDark}
          className="w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 hover:bg-white/10"
          title={darkMode ? 'Modo claro' : 'Modo escuro'}
        >
          {darkMode ? '☀️' : '🌙'}
        </button>
      </div>
    </header>
  )
}
