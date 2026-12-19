import { useState } from 'react'
import { Copy, CheckCircle2, RefreshCw, Download } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { downloadText } from '@/core/download-manager'

export default function UuidGenerator() {
  const [count, setCount] = useState(5)
  const [uuids, setUuids] = useState<string[]>([])
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null)
  const [copiedAll, setCopiedAll] = useState(false)

  function generate() {
    setUuids(Array.from({ length: count }, () => crypto.randomUUID()))
  }

  function copyOne(uuid: string, i: number) {
    navigator.clipboard.writeText(uuid)
    setCopiedIdx(i)
    setTimeout(() => setCopiedIdx(null), 2000)
  }

  function copyAll() {
    navigator.clipboard.writeText(uuids.join('\n'))
    setCopiedAll(true)
    setTimeout(() => setCopiedAll(false), 2000)
  }

  return (
    <ToolLayout toolId="uuid-generator" name="UUID Generator" description="Generate cryptographically random v4 UUIDs." category="developer">
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-32">
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Count</label>
            <Input type="number" min={1} max={100} value={count} onChange={e => setCount(Math.min(100, Math.max(1, Number(e.target.value))))} />
          </div>
          <div className="pt-5">
            <Button onClick={generate}>
              <RefreshCw className="h-3.5 w-3.5 mr-1.5" />Generate
            </Button>
          </div>
        </div>

        {uuids.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">{uuids.length} UUID{uuids.length > 1 ? 's' : ''}</span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={copyAll}>
                  {copiedAll ? <CheckCircle2 className="h-3.5 w-3.5 mr-1.5 text-green-500" /> : <Copy className="h-3.5 w-3.5 mr-1.5" />}
                  {copiedAll ? 'Copied' : 'Copy all'}
                </Button>
                <Button variant="outline" size="sm" onClick={() => downloadText(uuids.join('\n'), 'uuids.txt')}>
                  <Download className="h-3.5 w-3.5 mr-1.5" />Download
                </Button>
              </div>
            </div>
            <div className="rounded-xl border bg-card divide-y overflow-hidden">
              {uuids.map((uuid, i) => (
                <div key={i} className="flex items-center justify-between px-4 py-2.5 hover:bg-muted/50 transition-colors">
                  <span className="font-mono text-sm">{uuid}</span>
                  <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={() => copyOne(uuid, i)}>
                    {copiedIdx === i ? <CheckCircle2 className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
