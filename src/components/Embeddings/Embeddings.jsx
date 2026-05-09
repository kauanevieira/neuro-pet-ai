import { useState, useMemo } from 'react'
import SimilarityBar from './SimilarityBar.jsx'
import { cosineSimilarity, DEMO_PAIRS, getVectorPreview } from '../../ai/embeddings.js'

export default function Embeddings() {
  const [wordA, setWordA] = useState('gato')
  const [wordB, setWordB] = useState('felino')

  const customSim = useMemo(() => cosineSimilarity(wordA, wordB), [wordA, wordB])
  const vecPreview = useMemo(() => getVectorPreview(wordA), [wordA])

  const demoPairs = useMemo(() =>
    DEMO_PAIRS.map(p => ({ ...p, similarity: cosineSimilarity(p.a, p.b) }))
  , [])

  return (
    <div className="glass-card p-4 flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <span className="text-base">🔬</span>
        <span className="text-sm font-semibold text-white/80">Similaridade Semântica</span>
      </div>

      {/* Calculadora personalizada */}
      <div className="rounded-xl p-4 flex flex-col gap-3" style={{ background: 'rgba(0,255,204,0.03)', border: '1px solid rgba(0,255,204,0.1)' }}>
        <p className="text-xxs text-white/40">Calcule a similaridade entre dois conceitos:</p>
        <div className="flex gap-2 items-center">
          <input
            className="input-glass text-center flex-1"
            value={wordA}
            onChange={e => setWordA(e.target.value)}
            placeholder="Palavra A"
          />
          <span className="text-white/30 text-sm">×</span>
          <input
            className="input-glass text-center flex-1"
            value={wordB}
            onChange={e => setWordB(e.target.value)}
            placeholder="Palavra B"
          />
        </div>
        <div>
          <div className="flex justify-between text-xxs mb-1.5">
            <span className="text-white/50">Similaridade coseno</span>
            <span className="font-mono" style={{ color: 'var(--neon-cyan)' }}>
              {customSim.toFixed(4)}
            </span>
          </div>
          <SimilarityBar value={customSim} />
        </div>
      </div>

      {/* Vetor de embedding */}
      <div>
        <p className="section-title">Embedding de "{wordA}" (primeiros 12 dims)</p>
        <div className="flex gap-1 flex-wrap">
          {vecPreview.map((v, i) => (
            <div key={i} className="text-center">
              <div
                className="w-7 rounded-sm"
                style={{
                  height: `${Math.max(4, v * 20)}px`,
                  background: `rgba(0,255,204,${Math.min(1, 0.2 + v * 0.8)})`,
                  minWidth: '20px',
                }}
              />
              <div className="text-xxs text-white/20 mt-0.5">{v}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="divider-neon" />

      {/* Tabela de pares demo */}
      <div>
        <p className="section-title">Pares de conceitos do domínio pet</p>
        <div className="flex flex-col gap-2.5">
          {demoPairs.map(pair => (
            <div key={pair.label} className="flex flex-col gap-1">
              <div className="flex justify-between text-xxs">
                <span className="text-white/60 font-medium">{pair.label}</span>
              </div>
              <SimilarityBar value={pair.similarity} />
            </div>
          ))}
        </div>
      </div>

      <p className="text-xxs text-white/25 leading-relaxed">
        Embeddings calculados via n-gramas de caracteres + vocabulário de domínio pet.
        Modelos reais (BERT, Word2Vec) usam redes neurais treinadas em bilhões de textos.
      </p>
    </div>
  )
}
