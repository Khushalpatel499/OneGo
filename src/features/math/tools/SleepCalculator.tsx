import { useState } from 'react'
import { cn } from '@/lib/utils'

const CYCLES = [
  { label: '1 cycle', hours: 1.5 },
  { label: '2 cycles', hours: 3 },
  { label: '3 cycles', hours: 4.5 },
  { label: '4 cycles', hours: 6 },
  { label: '5 cycles', hours: 7.5 },
  { label: '6 cycles', hours: 9 },
]

const FALL_ASLEEP = 14 // avg minutes to fall asleep

function addMinutes(date: Date, mins: number) {
  return new Date(date.getTime() + mins * 60000)
}

function fmtTime(d: Date) {
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
}

function toInputTime(d: Date) {
  return `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`
}

export default function SleepCalculator() {
  const [mode, setMode] = useState<'wake' | 'sleep'>('wake')
  const [time, setTime] = useState(() => {
    const d = new Date(); d.setHours(7, 0, 0, 0); return toInputTime(d)
  })

  const [h, m] = time.split(':').map(Number)
  const base = new Date(); base.setHours(h, m, 0, 0)

  const times = CYCLES.map(c => {
    if (mode === 'wake') {
      // wake at `time` → need to sleep X hours before
      const sleepAt = addMinutes(base, -(c.hours * 60 + FALL_ASLEEP))
      return { ...c, result: fmtTime(sleepAt), label2: 'Sleep at' }
    } else {
      // sleep at `time` → wake after X cycles
      const wakeAt = addMinutes(base, c.hours * 60 + FALL_ASLEEP)
      return { ...c, result: fmtTime(wakeAt), label2: 'Wake at' }
    }
  })

  const recommended = times.filter(t => t.hours >= 6 && t.hours <= 9)

  return (
    <div className="max-w-sm mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="flex rounded-xl border overflow-hidden text-sm">
        {(['wake', 'sleep'] as const).map(m => (
          <button key={m} onClick={() => setMode(m)}
            className={`flex-1 py-2 font-medium transition-colors ${mode === m ? 'bg-primary text-primary-foreground' : 'bg-card hover:bg-accent'}`}>
            {m === 'wake' ? 'I want to wake at…' : 'I will sleep at…'}
          </button>
        ))}
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium">{mode === 'wake' ? 'Wake-up time' : 'Bedtime'}</label>
        <input type="time" value={time} onChange={e => setTime(e.target.value)}
          className="w-full px-3 h-11 rounded-xl border bg-card text-base font-mono focus:outline-none focus:ring-2 focus:ring-ring" />
      </div>

      <div className="space-y-2">
        <p className="text-xs text-muted-foreground">
          Based on 90-min sleep cycles + ~{FALL_ASLEEP} min to fall asleep
        </p>
        {times.map((t, i) => (
          <div key={i} className={cn('flex items-center justify-between rounded-xl border px-4 py-3 transition-colors',
            recommended.some(r => r.hours === t.hours) ? 'border-primary/40 bg-primary/5' : 'bg-card')}>
            <div>
              <p className="font-bold text-lg">{t.result}</p>
              <p className="text-xs text-muted-foreground">{t.label} · {t.hours}h sleep</p>
            </div>
            {recommended.some(r => r.hours === t.hours) && (
              <span className="text-xs font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full">Recommended</span>
            )}
          </div>
        ))}
      </div>

      <p className="text-xs text-muted-foreground text-center">
        Adults need 7–9 hours (4–6 complete sleep cycles) per night
      </p>
    </div>
  )
}
