import { useState, useRef } from 'react'

const DEFAULT = 'Alice\nBob\nCharlie\nDiana\nEvan\nFiona'

export default function NamePicker() {
  const [input, setInput] = useState(DEFAULT)
  const [winner, setWinner] = useState<string | null>(null)
  const [picking, setPicking] = useState(false)
  const [history, setHistory] = useState<string[]>([])
  const [removeWinner, setRemoveWinner] = useState(false)
  const [names, setNames] = useState(DEFAULT.split('\n'))
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const validNames = names.filter(n => n.trim())

  function pick() {
    if (picking || validNames.length === 0) return
    setPicking(true)
    setWinner(null)
    let count = 0
    const total = 20 + Math.floor(Math.random() * 10)

    intervalRef.current = setInterval(() => {
      const idx = Math.floor(Math.random() * validNames.length)
      setWinner(validNames[idx])
      count++
      if (count >= total) {
        clearInterval(intervalRef.current!)
        const finalIdx = Math.floor(Math.random() * validNames.length)
        const picked = validNames[finalIdx]
        setWinner(picked)
        setHistory(h => [picked, ...h].slice(0, 10))
        if (removeWinner) {
          const next = names.filter(n => n !== picked)
          setNames(next)
          setInput(next.join('\n'))
        }
        setPicking(false)
      }
    }, 80)
  }

  function handleInput(val: string) {
    setInput(val)
    setNames(val.split('\n'))
    setWinner(null)
  }

  function reset() {
    setNames(input.split('\n'))
    setHistory([])
    setWinner(null)
  }

  return (
    <div className="max-w-sm mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="space-y-1">
        <label className="text-sm font-medium">Names / Options (one per line)</label>
        <textarea rows={6} value={input} onChange={e => handleInput(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border bg-card text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-ring" />
        <p className="text-xs text-muted-foreground">{validNames.length} names loaded</p>
      </div>

      <label className="flex items-center gap-2 text-sm cursor-pointer">
        <input type="checkbox" checked={removeWinner} onChange={e => setRemoveWinner(e.target.checked)}
          className="rounded" />
        Remove winner from list after picking
      </label>

      <button onClick={pick} disabled={picking || validNames.length === 0}
        className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-bold text-lg disabled:opacity-50 transition-transform active:scale-95">
        {picking ? 'Picking…' : '🎲 Pick a Winner'}
      </button>

      {winner && (
        <div className={`rounded-xl border-2 border-primary bg-primary/5 p-5 text-center ${picking ? 'opacity-60' : 'animate-fade-in'}`}>
          {!picking && <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1">Winner</p>}
          <p className="text-2xl font-bold text-primary">{picking ? winner : `🎉 ${winner}`}</p>
        </div>
      )}

      {history.length > 0 && (
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <p className="text-sm font-medium">History</p>
            <button onClick={reset} className="text-xs text-muted-foreground hover:text-foreground underline">Reset</button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {history.map((n, i) => (
              <span key={i} className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                {i === 0 ? '🥇' : `#${i + 1}`} {n}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
