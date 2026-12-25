import { useState, useMemo } from 'react'

type Unit = 'metric' | 'imperial'

export default function FuelCostCalculator() {
  const [unit, setUnit] = useState<Unit>('metric')
  const [distance, setDistance] = useState('')
  const [efficiency, setEfficiency] = useState('')
  const [price, setPrice] = useState('')
  const [trips, setTrips] = useState('1')

  const result = useMemo(() => {
    const d = parseFloat(distance) || 0
    const e = parseFloat(efficiency) || 0
    const p = parseFloat(price) || 0
    const t = parseInt(trips) || 1
    if (!d || !e || !p) return null

    // metric: L/100km, imperial: mpg
    const fuelUsed = unit === 'metric' ? (d / 100) * e : d / e
    const cost = fuelUsed * p
    const totalCost = cost * t
    const perKm = unit === 'metric' ? cost / d : cost / d

    return {
      fuelUsed: fuelUsed.toFixed(2),
      cost: cost.toFixed(2),
      totalCost: totalCost.toFixed(2),
      perUnit: perKm.toFixed(3),
    }
  }, [distance, efficiency, price, unit, trips])

  const labels = unit === 'metric'
    ? { dist: 'Distance (km)', eff: 'Fuel efficiency (L/100km)', price: 'Fuel price (per litre)', fuel: 'L', dist2: 'km' }
    : { dist: 'Distance (miles)', eff: 'Fuel efficiency (MPG)', price: 'Fuel price (per gallon)', fuel: 'gal', dist2: 'mile' }

  return (
    <div className="max-w-sm mx-auto space-y-5 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="flex rounded-xl border overflow-hidden text-sm">
        {(['metric', 'imperial'] as Unit[]).map(u => (
          <button key={u} onClick={() => setUnit(u)}
            className={`flex-1 py-2 font-medium capitalize transition-colors ${unit === u ? 'bg-primary text-primary-foreground' : 'bg-card hover:bg-accent'}`}>
            {u === 'metric' ? 'Metric (km/L)' : 'Imperial (MPG)'}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {[
          { label: labels.dist, value: distance, set: setDistance },
          { label: labels.eff, value: efficiency, set: setEfficiency },
          { label: labels.price, value: price, set: setPrice },
        ].map(({ label, value, set }) => (
          <div key={label} className="space-y-1">
            <label className="text-xs text-muted-foreground">{label}</label>
            <input type="number" min="0" step="0.01" value={value} onChange={e => set(e.target.value)}
              className="w-full px-3 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
        ))}
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Number of trips</label>
          <input type="number" min="1" value={trips} onChange={e => setTrips(e.target.value)}
            className="w-full px-3 h-9 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
      </div>

      {result && (
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Fuel used</span>
            <span className="font-medium">{result.fuelUsed} {labels.fuel}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Cost per trip</span>
            <span className="font-medium">${result.cost}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Cost per {labels.dist2}</span>
            <span className="font-medium">${result.perUnit}</span>
          </div>
          {parseInt(trips) > 1 && (
            <div className="flex justify-between items-center pt-2 border-t">
              <span className="font-bold">Total ({trips} trips)</span>
              <span className="text-2xl font-bold text-primary">${result.totalCost}</span>
            </div>
          )}
          {parseInt(trips) === 1 && (
            <div className="flex justify-between items-center pt-2 border-t">
              <span className="font-bold">Total cost</span>
              <span className="text-2xl font-bold text-primary">${result.cost}</span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
