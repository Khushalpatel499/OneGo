import { useState, useMemo } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { CopyButton } from '@/components/common/CopyButton'

export default function GlassmorphismGenerator() {
  const [blur, setBlur] = useState(12)
  const [opacity, setOpacity] = useState(15)
  const [saturation, setSaturation] = useState(180)
  const [borderOpacity, setBorderOpacity] = useState(20)
  const [borderRadius, setBorderRadius] = useState(16)
  const [bgColor, setBgColor] = useState('#6366f1')
  const [darkMode, setDarkMode] = useState(false)

  const css = useMemo(() => {
    const bg = darkMode
      ? `rgba(255, 255, 255, ${(opacity / 100).toFixed(2)})`
      : `rgba(255, 255, 255, ${(opacity / 100).toFixed(2)})`
    const border = darkMode
      ? `rgba(255, 255, 255, ${(borderOpacity / 100).toFixed(2)})`
      : `rgba(255, 255, 255, ${(borderOpacity / 100).toFixed(2)})`
    return `.glass {
  background: ${bg};
  backdrop-filter: blur(${blur}px) saturate(${saturation}%);
  -webkit-backdrop-filter: blur(${blur}px) saturate(${saturation}%);
  border-radius: ${borderRadius}px;
  border: 1px solid ${border};
}`
  }, [blur, opacity, saturation, borderOpacity, borderRadius, darkMode])

  const previewBg = darkMode ? '#1a1a2e' : bgColor

  return (
    <ToolLayout toolId="glassmorphism-generator" name="Glassmorphism Generator" description="Generate CSS glassmorphism effects with live preview. Copy ready-to-use CSS." category="developer">
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Controls */}
          <div className="rounded-xl border bg-card p-4 space-y-4">
            <Slider label={`Blur: ${blur}px`} min={0} max={40} value={blur} onChange={setBlur} />
            <Slider label={`Background opacity: ${opacity}%`} min={0} max={80} value={opacity} onChange={setOpacity} />
            <Slider label={`Saturation: ${saturation}%`} min={100} max={300} value={saturation} onChange={setSaturation} />
            <Slider label={`Border opacity: ${borderOpacity}%`} min={0} max={60} value={borderOpacity} onChange={setBorderOpacity} />
            <Slider label={`Border radius: ${borderRadius}px`} min={0} max={48} value={borderRadius} onChange={setBorderRadius} />

            <div className="flex items-center justify-between">
              <div>
                <label className="text-xs font-medium text-muted-foreground">Background color</label>
                <div className="flex items-center gap-2 mt-1">
                  <input type="color" value={bgColor} onChange={e => setBgColor(e.target.value)} className="h-8 w-10 rounded border cursor-pointer" />
                  <span className="text-sm font-mono">{bgColor}</span>
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input type="checkbox" checked={darkMode} onChange={e => setDarkMode(e.target.checked)} className="accent-primary" />
                Dark bg
              </label>
            </div>
          </div>

          {/* Preview */}
          <div className="rounded-xl overflow-hidden" style={{ background: `linear-gradient(135deg, ${previewBg}, ${previewBg}88)`, minHeight: 280 }}>
            <div className="w-full h-full flex items-center justify-center p-8"
              style={{ background: `radial-gradient(circle at 30% 40%, ${bgColor}66 0%, transparent 60%), radial-gradient(circle at 70% 70%, ${bgColor}44 0%, transparent 50%)` }}>
              <div style={{
                background: `rgba(255,255,255,${opacity / 100})`,
                backdropFilter: `blur(${blur}px) saturate(${saturation}%)`,
                WebkitBackdropFilter: `blur(${blur}px) saturate(${saturation}%)`,
                borderRadius: `${borderRadius}px`,
                border: `1px solid rgba(255,255,255,${borderOpacity / 100})`,
                padding: '2rem',
                textAlign: 'center',
                color: darkMode ? '#fff' : '#1a1a2e',
              }}>
                <p className="font-bold text-lg">Glass Card</p>
                <p className="text-sm opacity-70 mt-1">Glassmorphism preview</p>
              </div>
            </div>
          </div>
        </div>

        {/* CSS output */}
        <div className="rounded-xl border bg-card p-4 space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-muted-foreground">Generated CSS</label>
            <CopyButton text={css} />
          </div>
          <pre className="rounded-md bg-muted/50 p-3 text-sm font-mono overflow-x-auto whitespace-pre">{css}</pre>
        </div>
      </div>
    </ToolLayout>
  )
}

function Slider({ label, min, max, value, onChange }: { label: string; min: number; max: number; value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <label className="text-xs font-medium text-muted-foreground">{label}</label>
      <input type="range" min={min} max={max} value={value} onChange={e => onChange(Number(e.target.value))}
        className="w-full mt-1 accent-primary" />
    </div>
  )
}
