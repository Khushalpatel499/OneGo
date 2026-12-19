import { useState } from 'react'
import { Copy, CheckCircle2 } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { FileUpload } from '@/components/common/FileUpload'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { useProcessing } from '@/hooks/useProcessing'
import { readAsArrayBuffer, validateFile } from '@/core/file-engine'
import { runHashWorker } from '@/core/worker-manager'
import { formatBytes } from '@/lib/utils'

const ALGORITHMS = ['SHA-1', 'SHA-256', 'SHA-512']

export default function FileHash() {
  const [file, setFile] = useState<File | null>(null)
  const [hashes, setHashes] = useState<Record<string, string>>({})
  const [copied, setCopied] = useState<string | null>(null)
  const { state, start, setProgress, done, error, reset } = useProcessing()

  function handleFiles(files: File[]) {
    const err = validateFile(files[0], { maxSizeMB: 500 })
    if (err) { error(err); return }
    setFile(files[0]); setHashes({}); reset()
  }

  async function handleHash() {
    if (!file) return
    start()
    setHashes({})
    try {
      const buffer = await readAsArrayBuffer(file)
      const clone = buffer.slice(0)
      let completed = 0

      const { promise } = runHashWorker(clone, (algo, hash) => {
        completed++
        setHashes(prev => ({ ...prev, [algo]: hash }))
        setProgress(Math.round((completed / ALGORITHMS.length) * 100))
      })

      await promise
      done()
    } catch (e) {
      error(e instanceof Error ? e.message : 'Hashing failed')
    }
  }

  function copy(algo: string, hash: string) {
    navigator.clipboard.writeText(hash)
    setCopied(algo)
    setTimeout(() => setCopied(null), 2000)
  }

  function handleReset() { setFile(null); setHashes({}); reset() }

  return (
    <ToolLayout toolId="file-hash" name="File Hash Generator" description="Generate SHA-1, SHA-256 and SHA-512 hashes for any file." category="files">
      <div className="space-y-4">
        <FileUpload onFiles={handleFiles} files={file ? [file] : []} onRemove={handleReset} hint="Any file — up to 500 MB" />

        {file && (
          <div className="rounded-xl border bg-card p-4 space-y-4">
            <p className="text-sm text-muted-foreground">{file.name} · {formatBytes(file.size)}</p>

            <div className="flex gap-2">
              <Button onClick={handleHash} disabled={state.status === 'processing'} className="flex-1">
                {state.status === 'processing' ? 'Hashing…' : 'Generate Hashes'}
              </Button>
              <Button variant="outline" onClick={handleReset}>Reset</Button>
            </div>

            {state.status === 'processing' && <Progress value={state.progress} />}
            {state.status === 'error' && <p className="text-sm text-destructive">{state.error}</p>}

            {Object.keys(hashes).length > 0 && (
              <div className="space-y-3">
                {ALGORITHMS.map(algo => hashes[algo] && (
                  <div key={algo} className="rounded-lg border bg-muted/30 p-3">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-semibold text-muted-foreground">{algo}</span>
                      <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={() => copy(algo, hashes[algo])}>
                        {copied === algo
                          ? <><CheckCircle2 className="h-3 w-3 mr-1 text-green-500" />Copied</>
                          : <><Copy className="h-3 w-3 mr-1" />Copy</>}
                      </Button>
                    </div>
                    <p className="font-mono text-xs break-all">{hashes[algo]}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
