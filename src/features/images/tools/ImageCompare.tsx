import { useState } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { ImageCompareSlider } from '@/components/common/ImageCompareSlider'
import { validateFile } from '@/core/file-engine'

function ImagePicker({ label, onFile }: { label: string; onFile: (url: string) => void }) {
  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const err = validateFile(file, { maxSizeMB: 20, acceptedTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'] })
    if (err) return
    onFile(URL.createObjectURL(file))
    e.target.value = ''
  }
  return (
    <label className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-6 cursor-pointer hover:border-primary/50 hover:bg-muted/50 transition-colors text-center">
      <span className="text-sm font-medium">{label}</span>
      <span className="text-xs text-muted-foreground">Click to upload</span>
      <input type="file" accept="image/*" className="sr-only" onChange={handleChange} />
    </label>
  )
}

export default function ImageCompare() {
  const [before, setBefore] = useState('')
  const [after, setAfter] = useState('')

  return (
    <ToolLayout toolId="image-compare" name="Image Compare Slider" description="Compare two images side by side with a draggable before/after slider." category="images">
      <div className="space-y-4">
        {(!before || !after) && (
          <div className="grid grid-cols-2 gap-3">
            <ImagePicker label="Before image" onFile={setBefore} />
            <ImagePicker label="After image" onFile={setAfter} />
          </div>
        )}

        {before && after && (
          <>
            <ImageCompareSlider before={before} after={after} beforeLabel="Before" afterLabel="After" />
            <div className="flex gap-2 justify-center">
              <button onClick={() => setBefore('')} className="text-xs text-muted-foreground hover:text-foreground transition-colors">Change before</button>
              <span className="text-muted-foreground">·</span>
              <button onClick={() => setAfter('')} className="text-xs text-muted-foreground hover:text-foreground transition-colors">Change after</button>
              <span className="text-muted-foreground">·</span>
              <button onClick={() => { setBefore(''); setAfter('') }} className="text-xs text-destructive hover:underline">Reset</button>
            </div>
          </>
        )}

        {before && !after && (
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border overflow-hidden"><img src={before} alt="Before" className="w-full h-auto" /></div>
            <ImagePicker label="After image" onFile={setAfter} />
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
