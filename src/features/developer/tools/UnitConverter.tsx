import { useState } from 'react'
import { Copy, CheckCircle2 } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Input } from '@/components/ui/input'

interface Unit { label: string; factor?: number; toBase?: (v: number) => number; fromBase?: (v: number) => number }
interface Category { label: string; units: Unit[] }

const CATEGORIES: Record<string, Category> = {
  length: {
    label: 'Length',
    units: [
      { label: 'Millimeter (mm)', factor: 0.001 },
      { label: 'Centimeter (cm)', factor: 0.01 },
      { label: 'Meter (m)', factor: 1 },
      { label: 'Kilometer (km)', factor: 1000 },
      { label: 'Inch (in)', factor: 0.0254 },
      { label: 'Foot (ft)', factor: 0.3048 },
      { label: 'Yard (yd)', factor: 0.9144 },
      { label: 'Mile (mi)', factor: 1609.344 },
      { label: 'Nautical mile', factor: 1852 },
    ],
  },
  weight: {
    label: 'Weight / Mass',
    units: [
      { label: 'Milligram (mg)', factor: 0.000001 },
      { label: 'Gram (g)', factor: 0.001 },
      { label: 'Kilogram (kg)', factor: 1 },
      { label: 'Metric ton (t)', factor: 1000 },
      { label: 'Ounce (oz)', factor: 0.0283495 },
      { label: 'Pound (lb)', factor: 0.453592 },
      { label: 'Stone (st)', factor: 6.35029 },
    ],
  },
  temperature: {
    label: 'Temperature',
    units: [
      { label: 'Celsius (°C)', toBase: v => v, fromBase: v => v },
      { label: 'Fahrenheit (°F)', toBase: v => (v - 32) * 5 / 9, fromBase: v => v * 9 / 5 + 32 },
      { label: 'Kelvin (K)', toBase: v => v - 273.15, fromBase: v => v + 273.15 },
    ],
  },
  area: {
    label: 'Area',
    units: [
      { label: 'Square mm (mm²)', factor: 0.000001 },
      { label: 'Square cm (cm²)', factor: 0.0001 },
      { label: 'Square meter (m²)', factor: 1 },
      { label: 'Hectare (ha)', factor: 10000 },
      { label: 'Square km (km²)', factor: 1000000 },
      { label: 'Square inch (in²)', factor: 0.00064516 },
      { label: 'Square foot (ft²)', factor: 0.092903 },
      { label: 'Acre', factor: 4046.86 },
      { label: 'Square mile (mi²)', factor: 2589988 },
    ],
  },
  volume: {
    label: 'Volume',
    units: [
      { label: 'Milliliter (ml)', factor: 0.001 },
      { label: 'Liter (L)', factor: 1 },
      { label: 'Cubic meter (m³)', factor: 1000 },
      { label: 'Teaspoon (tsp)', factor: 0.00492892 },
      { label: 'Tablespoon (tbsp)', factor: 0.0147868 },
      { label: 'Fluid ounce (fl oz)', factor: 0.0295735 },
      { label: 'Cup (US)', factor: 0.236588 },
      { label: 'Pint (US)', factor: 0.473176 },
      { label: 'Gallon (US)', factor: 3.78541 },
    ],
  },
  speed: {
    label: 'Speed',
    units: [
      { label: 'Meter/second (m/s)', factor: 1 },
      { label: 'Kilometer/hour (km/h)', factor: 0.277778 },
      { label: 'Mile/hour (mph)', factor: 0.44704 },
      { label: 'Knot (kn)', factor: 0.514444 },
      { label: 'Foot/second (ft/s)', factor: 0.3048 },
    ],
  },
  data: {
    label: 'Data Size',
    units: [
      { label: 'Bit (b)', factor: 1 },
      { label: 'Byte (B)', factor: 8 },
      { label: 'Kilobyte (KB)', factor: 8192 },
      { label: 'Megabyte (MB)', factor: 8388608 },
      { label: 'Gigabyte (GB)', factor: 8589934592 },
      { label: 'Terabyte (TB)', factor: 8796093022208 },
    ],
  },
}

function convert(value: number, from: Unit, to: Unit): number {
  if (from.toBase && to.fromBase) {
    return to.fromBase(from.toBase(value))
  }
  const base = value * (from.factor ?? 1)
  return base / (to.factor ?? 1)
}

function fmt(n: number): string {
  if (!isFinite(n)) return '—'
  if (Math.abs(n) >= 1e9 || (Math.abs(n) < 0.0001 && n !== 0)) return n.toExponential(6)
  return parseFloat(n.toPrecision(10)).toString()
}

export default function UnitConverter() {
  const [catKey, setCatKey] = useState('length')
  const [value, setValue] = useState('1')
  const [fromIdx, setFromIdx] = useState(2)
  const [copied, setCopied] = useState<number | null>(null)

  const cat = CATEGORIES[catKey]
  const fromUnit = cat.units[fromIdx]
  const num = parseFloat(value)
  const valid = !isNaN(num)

  function copy(text: string, idx: number) {
    navigator.clipboard.writeText(text)
    setCopied(idx)
    setTimeout(() => setCopied(null), 2000)
  }

  function handleCatChange(key: string) {
    setCatKey(key)
    setFromIdx(0)
    setValue('1')
  }

  return (
    <ToolLayout toolId="unit-converter" name="Unit Converter" description="Convert between units of length, weight, temperature, area, volume, speed and data." category="developer">
      <div className="space-y-4">
        {/* Category tabs */}
        <div className="flex flex-wrap gap-2">
          {Object.entries(CATEGORIES).map(([key, c]) => (
            <button
              key={key}
              onClick={() => handleCatChange(key)}
              className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${catKey === key ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Input row */}
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Value</label>
              <Input
                type="number"
                value={value}
                onChange={e => setValue(e.target.value)}
                className="font-mono"
                placeholder="Enter value…"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">From unit</label>
              <select
                value={fromIdx}
                onChange={e => setFromIdx(Number(e.target.value))}
                className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {cat.units.map((u, i) => <option key={u.label} value={i}>{u.label}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Results */}
        {valid && (
          <div className="space-y-2">
            {cat.units.map((u, i) => {
              const result = fmt(convert(num, fromUnit, u))
              const display = `${result} ${u.label.split(' ')[0]}`
              return (
                <div key={u.label} className={`flex items-center justify-between rounded-lg border px-3 py-2.5 transition-colors ${i === fromIdx ? 'bg-primary/5 border-primary/30' : 'bg-muted/20'}`}>
                  <div>
                    <span className="text-xs text-muted-foreground mr-2">{u.label}</span>
                    <span className="font-mono text-sm font-medium">{result}</span>
                  </div>
                  <button
                    onClick={() => copy(display, i)}
                    className="p-1 rounded hover:bg-accent transition-colors"
                  >
                    {copied === i
                      ? <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
                      : <Copy className="h-3.5 w-3.5 text-muted-foreground" />}
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
