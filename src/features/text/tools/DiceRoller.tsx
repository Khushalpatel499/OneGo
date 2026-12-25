import { useState } from 'react'

const FACES: Record<number, string[]> = {
  4:  ['⚀','⚁','⚂','⚃'],
  6:  ['⚀','⚁','⚂','⚃','⚄','⚅'],
  8:  ['1','2','3','4','5','6','7','8'],
  10: ['0','1','2','3','4','5','6','7','8','9'],
  12: ['1','2','3','4','5','6','7','8','9','10','11','12'],
  20: ['1','2','3','4','5','6','7','8','9','10','11','12','13','14','15','16','17','18','19','20'],
}

type Roll = { sides: number; values: number[]; total: number }

export default function DiceRoller() {
  const [sides, setSides] = useState(6)
  const [count, setCount] = useState(2)
  const [rolling, setRolling] = useState(false)
  const [result, setResult] = useState<Roll | null>(null)
  const [history, setHistory] = useState<Roll[]>([])

  function roll() {
    if (rolling) return
    setRolling(true)
    setTimeout(() => {
      const values = Array.from({ length: count }, () => Math.floor(Math.random() * sides) + 1)
      const r: Roll = { sides, values, total: values.reduce((a, b) => a + b, 0) }
      setResult(r)
      setHistory(h => [r, ...h].slice(0, 10))
      setRolling(false)
    }, 400)
  }

  return (
    <div className="max-w-sm mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in text-center">
      {/* Die type */}
      <div className="space-y-2">
        <p className="text-sm font-medium text-left">Die Type</p>
        <div className="flex flex-wrap gap-2 justify-center">
          {[4, 6, 8, 10, 12, 20].map(s => (
            <button key={s} onClick={() => { setSides(s); setResult(null) }}
              className={`px-4 py-2 rounded-lg font-bold text-sm transition-colors ${sides === s ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-muted/80'}`}>
              d{s}
            </button>
          ))}
        </div>
      </div>

      {/* Count */}
      <div className="flex items-center justify-between gap-4">
        <span className="text-sm font-medium">Number of dice</span>
        <div className="flex items-center gap-3">
          <button onClick={() => setCount(c => Math.max(1, c - 1))}
            className="w-8 h-8 rounded-full bg-muted font-bold text-lg hover:bg-muted/80">−</button>
          <span className="w-6 font-bold text-lg">{count}</span>
          <button onClick={() => setCount(c => Math.min(10, c + 1))}
            className="w-8 h-8 rounded-full bg-muted font-bold text-lg hover:bg-muted/80">+</button>
        </div>
      </div>

      {/* Dice display */}
      <div className={`flex flex-wrap gap-3 justify-center min-h-[80px] items-center transition-all ${rolling ? 'opacity-30 scale-95' : 'opacity-100 scale-100'}`}>
        {result && !rolling ? result.values.map((v, i) => (
          <div key={i} className="w-16 h-16 rounded-xl bg-primary text-primary-foreground flex items-center justify-center text-2xl font-black shadow-lg">
            {sides === 6 ? FACES[6][v - 1] : v}
          </div>
        )) : (
          Array.from({ length: count }).map((_, i) => (
            <div key={i} className="w-16 h-16 rounded-xl bg-muted flex items-center justify-center text-2xl text-muted-foreground">
              {sides === 6 ? '⚀' : '?'}
            </div>
          ))
        )}
      </div>

      {result && !rolling && (
        <div className="rounded-xl border bg-card p-3">
          <p className="text-sm text-muted-foreground">Total</p>
          <p className="text-4xl font-black text-primary">{result.total}</p>
          {count > 1 && <p className="text-xs text-muted-foreground mt-1">{result.values.join(' + ')} = {result.total}</p>}
        </div>
      )}

      <button onClick={roll} disabled={rolling}
        className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-bold text-lg disabled:opacity-50 transition-transform active:scale-95 shadow-lg">
        {rolling ? 'Rolling…' : `Roll ${count}d${sides}`}
      </button>

      {history.length > 1 && (
        <div className="space-y-1 text-left">
          <p className="text-xs font-medium text-muted-foreground">History</p>
          {history.slice(1).map((r, i) => (
            <div key={i} className="flex justify-between text-xs text-muted-foreground bg-muted/50 rounded px-2 py-1">
              <span>{r.values.length}d{r.sides}: [{r.values.join(', ')}]</span>
              <span className="font-bold">{r.total}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
