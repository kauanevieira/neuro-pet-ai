import { useState, useRef } from 'react'
import ImageAnalysis from './ImageAnalysis.jsx'
import { analyzeImage, analyzeImageWithTextFallback, generateFallbackDescription } from '../../ai/multimodal.js'

export default function Upload({ aiAvailable }) {
  const [imageFile, setImageFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [analysis, setAnalysis] = useState('')
  const [streaming, setStreaming] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const inputRef = useRef(null)

  const handleFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return
    setImageFile(file)
    setPreview(URL.createObjectURL(file))
    setAnalysis('')
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    handleFile(file)
  }

  const handleAnalyze = async () => {
    if (!imageFile) return
    setStreaming(true)
    setAnalysis('')

    const runFallback = async () => {
      const fallback = generateFallbackDescription(imageFile)
      for (const char of fallback) {
        await new Promise(r => setTimeout(r, 15))
        setAnalysis(prev => prev + char)
      }
      setStreaming(false)
    }

    if (!aiAvailable) {
      await runFallback()
      return
    }

    const textCallbacks = {
      onToken: (_, full) => setAnalysis(full),
      onDone: () => setStreaming(false),
      onError: (err) => { setAnalysis(`Erro: ${err.message}`); setStreaming(false) },
    }

    try {
      await analyzeImage(imageFile, {
        onToken: (_, full) => setAnalysis(full),
        onDone: () => setStreaming(false),
        onError: async (err) => {
          if (err.multimodalUnavailable) {
            await analyzeImageWithTextFallback(imageFile, textCallbacks)
          } else {
            setAnalysis(`Erro na análise: ${err.message}`)
            setStreaming(false)
          }
        },
      })
    } catch (err) {
      if (err.multimodalUnavailable) {
        await analyzeImageWithTextFallback(imageFile, textCallbacks)
      } else {
        setAnalysis(`Erro: ${err.message}`)
        setStreaming(false)
      }
    }
  }

  return (
    <div className="glass-card p-4 flex flex-col gap-4 h-full overflow-y-auto hide-scrollbar">
      <div className="flex items-center gap-2 flex-shrink-0">
        <span className="text-base">📷</span>
        <span className="text-sm font-semibold text-white/80">Análise de Imagem</span>
      </div>

      {/* Drop zone */}
      <div
        className="relative border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-6 cursor-pointer transition-all duration-200"
        style={{
          borderColor: dragOver ? 'var(--neon-cyan)' : 'rgba(255,255,255,0.1)',
          background: dragOver ? 'rgba(0,255,204,0.05)' : 'rgba(255,255,255,0.02)',
          minHeight: preview ? 'auto' : '140px',
        }}
        onDragOver={e => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => !preview && inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={e => handleFile(e.target.files[0])}
        />

        {preview ? (
          <div className="relative w-full">
            <img
              src={preview}
              alt="Pet"
              className="w-full max-h-48 object-contain rounded-lg"
            />
            <button
              onClick={(e) => { e.stopPropagation(); setImageFile(null); setPreview(null); setAnalysis('') }}
              className="absolute top-2 right-2 w-6 h-6 rounded-full text-xs flex items-center justify-center"
              style={{ background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(255,255,255,0.2)' }}
            >
              ✕
            </button>
          </div>
        ) : (
          <>
            <div className="text-3xl mb-2 opacity-50">🐾</div>
            <p className="text-sm text-white/50">Arraste uma foto do seu pet</p>
            <p className="text-xxs text-white/30 mt-1">ou clique para selecionar</p>
          </>
        )}
      </div>

      {imageFile && (
        <button
          onClick={handleAnalyze}
          disabled={streaming}
          className="btn-neon w-full py-2.5"
        >
          {streaming ? '🔍 Analisando...' : '🔍 Analisar com IA Multimodal'}
        </button>
      )}

      {(analysis || streaming) && (
        <ImageAnalysis text={analysis} streaming={streaming} />
      )}

      {!imageFile && (
        <div className="text-xxs text-white/30 text-center">
          <p>Suporta: JPG, PNG, WEBP, GIF</p>
          <p className="mt-1">A IA analisará postura, emoção e contexto</p>
        </div>
      )}
    </div>
  )
}
