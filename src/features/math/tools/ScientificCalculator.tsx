import { useState, useCallback } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'

type HistoryEntry = { expr: string; result: string }

const BUTTONS = [
  ['C', '±', '%', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '−'],
  ['1', '2', '3', '+'],
  ['0', '.', '⌫', '='],
  ['sin', 'cos', 'tan', '√'],
  ['x²', 'xʸ', 'log', 'ln'],
  ['π', 'e', '(', ')'],
]

function evaluate(expr: string): string {
  try {
    const sanitized = expr
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/−/g, '-')
      .replace(/π/g, String(Math.PI))
      .replace(/e(?![0-9])/g, String(Math.E))
      .replace(/sin\(/g, 'Math.sin(')
      .replace(/cos\(/g, 'Math.cos(')
      .replace(/tan\(/g, 'Math.tan(')
      .replace(/√\(/g, 'Math.sqrt(')
      .replace(/log\(/g, 'Math.log10(')
      .replace(/ln\(/g, 'Math.log(')
    // eslint-disable-next-line no-new-func
    const result = Function('"use strict"; return (' + sanitized + ')')()
    if (typeof result !== 'number' || !isFinite(result)) return 'Error'
    return parseFloat(result.toPrecision(12)).toString()
  } catch {
    return 'Error'
  }
}

export default function ScientificCalculator() {
  const [display, setDisplay] = useState('0')
  const [expr, setExpr] = useState('')
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [justEvaled, setJustEvaled] = useState(false)

  const handleButton = useCallback((btn: string) => {
    if (btn === 'C') { setDisplay('0'); setExpr(''); setJustEvaled(false); return }

    if (btn === '=') {
      const full = expr + display
      const result = evaluate(full)
      setHistory(h => [{ expr: full, result }, ...h].slice(0, 10))
      setDisplay(result)
      setExpr('')
      setJustEvaled(true)
      return
    }

    if (btn === '⌫') {
      if (justEvaled) { setDisplay('0'); setJustEvaled(false); return }
      setDisplay(d => d.length > 1 ? d.slice(0, -1) : '0')
      return
    }

    if (btn === '±') { setDisplay(d => d.startsWith('-') ? d.slice(1) : '-' + d); return }

    const isOp = ['÷', '×', '−', '+', 'xʸ'].includes(btn)
    const isFn = ['sin', 'cos', 'tan', '√', 'log', 'ln'].includes(btn)
    const isConst = ['π', 'e'].includes(btn)

    if (btn === 'x²') {
      setExpr(e => e + display + '**2')
      setDisplay('0')
      setJustEvaled(false)
      return
    }

    if (isOp) {
      setExpr(e => e + display + btn)
      setDisplay('0')
      setJustEvaled(false)
      return
    }

    if (isFn) {
      setExpr(e => e + btn + '(')
      setDisplay('0')
      setJustEvaled(false)
      return
    }

    if (isConst) {
      if (justEvaled) { setDisplay(btn); setJustEvaled(false); return }
      setDisplay(d => d === '0' ? btn : d + btn)
      return
    }

    if (btn === '(' || btn === ')') {
      setExpr(e => e + display + btn)
      setDisplay('0')
      return
    }

    if (btn === '%') {
      setDisplay(d => String(parseFloat(d) / 100))
      return
    }

    if (justEvaled) { setDisplay(btn === '.' ? '0.' : btn); setJustEvaled(false); return }
    if (btn === '.' && display.includes('.')) return
    setDisplay(d => d === '0' && btn !== '.' ? btn : d + btn)
  }, [display, expr, justEvaled])

  const btnClass = (btn: string) => {
    const base = 'rounded-xl text-sm font-medium h-11 transition-all active:scale-95 select-none cursor-pointer '
    if (btn === '=') return base + 'bg-primary text-primary-foreground hover:bg-primary/90'
    if (['÷', '×', '−', '+'].includes(btn)) return base + 'bg-primary/15 text-primary hover:bg-primary/25'
    if (['C', '±', '%', '⌫'].includes(btn)) return base + 'bg-muted hover:bg-muted/70 text-muted-foreground'
    if (['sin', 'cos', 'tan', '√', 'x²', 'xʸ', 'log', 'ln', 'π', 'e', '(', ')'].includes(btn))
      return base + 'bg-secondary hover:bg-secondary/70 text-secondary-foreground text-xs'
    return base + 'bg-card border hover:bg-accent'
  }

  return (
    <ToolLayout toolId="scientific-calculator" name="Scientific Calculator" description="Full scientific calculator with history, trig, log and power functions." category="math">
      <div className="space-y-4 max-w-sm mx-auto">
        <div className="rounded-xl border bg-card p-4 text-right space-y-1">
          <p className="text-xs text-muted-foreground font-mono min-h-4 truncate">{expr || ' '}</p>
          <p className="text-3xl font-bold font-mono tracking-tight truncate">{display}</p>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {BUTTONS.flat().map((btn, i) => (
            <button key={i} className={btnClass(btn)} onClick={() => handleButton(btn)}>
              {btn}
            </button>
          ))}
        </div>

        {history.length > 0 && (
          <div className="rounded-xl border bg-card p-3 space-y-1">
            <p className="text-xs font-medium text-muted-foreground mb-2">History</p>
            {history.map((h, i) => (
              <div key={i} className="flex justify-between text-xs font-mono py-0.5 border-b last:border-0">
                <span className="text-muted-foreground truncate">{h.expr}</span>
                <span className="font-semibold ml-2 shrink-0">{h.result}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
