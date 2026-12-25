import { useState, useRef } from 'react'

type Side = 'heads' | 'tails'

export default function CoinFlipper() {
  const [result, setResult] = useState<Side | null>(null)
  const [flipping, setFlipping] = useState(false)
  const [history, setHistory] = useState<Side[]>([])
  const coinRef = useRef<HTMLDivElement>(null)

  function flip() {
    if (flipping) return
    setFlipping(true)
    setResult(null)

    const coin = coinRef.current
    if (coin) {
      coin.style.transition = 'none'
      coin.style.transform = 'rotateY(0deg)'
      void coin.offsetWidth
      coin.style.transition = 'transform 0.8s cubic-bezier(0.4,0,0.2,1)'
      coin.style.transform = 'rotateY(1440deg)'
    }

    setTimeout(() => {
      const side: Side = Math.random() < 0.5 ? 'heads' : 'tails'
      setResult(side)
      setHistory(h => [side, ...h].slice(0, 20))
      setFlipping(false)
      if (coin) {
        coin.style.transition = 'none'
        coin.style.transform = side === 'heads' ? 'rotateY(0deg)' : 'rotateY(180deg)'
      }
    }, 850)
  }

  const heads = history.filter(h => h === 'heads').length
  const tails = history.length - heads

  return (
    <div className="max-w-sm mx-auto space-y-6 p-4 pb-20 md:pb-4 animate-fade-in text-center">
      {/* Coin */}
      <div className="flex justify-center" style={{ perspective: 600 }}>
        <div ref={coinRef} className="relative w-36 h-36 cursor-pointer select-none"
          style={{ transformStyle: 'preserve-3d', transform: 'rotateY(0deg)' }}
          onClick={flip}>
          {/* Heads */}
          <div className="absolute inset-0 rounded-full flex items-center justify-center text-5xl shadow-xl"
            style={{ backfaceVisibility: 'hidden', background: 'linear-gradient(135deg,#f59e0b,#d97706)' }}>
            🦅
          </div>
          {/* Tails */}
          <div className="absolute inset-0 rounded-full flex items-center justify-center text-5xl shadow-xl"
            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', background: 'linear-gradient(135deg,#6366f1,#4f46e5)' }}>
            🏛️
          </div>
        </div>
      </div>

      {result && !flipping && (
        <div className="animate-fade-in">
          <p className="text-3xl font-bold text-primary capitalize">{result}!</p>
        </div>
      )}

      <button onClick={flip} disabled={flipping}
        className="px-8 py-3 rounded-xl bg-primary text-primary-foreground font-bold text-lg disabled:opacity-50 transition-transform active:scale-95 shadow-lg">
        {flipping ? 'Flipping…' : 'Flip Coin'}
      </button>

      {history.length > 0 && (
        <div className="space-y-3">
          <div className="flex justify-center gap-6 text-sm">
            <span>🦅 Heads: <strong className="text-primary">{heads}</strong></span>
            <span>🏛️ Tails: <strong className="text-primary">{tails}</strong></span>
          </div>
          <div className="flex flex-wrap gap-1.5 justify-center">
            {history.map((h, i) => (
              <span key={i} className={`text-xs px-2 py-0.5 rounded-full font-medium ${h === 'heads' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400'}`}>
                {h === 'heads' ? 'H' : 'T'}
              </span>
            ))}
          </div>
          <button onClick={() => setHistory([])} className="text-xs text-muted-foreground hover:text-foreground underline">
            Clear history
          </button>
        </div>
      )}
    </div>
  )
}
