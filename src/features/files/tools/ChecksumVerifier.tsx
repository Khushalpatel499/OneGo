import { useState } from 'react'
import { CheckCircle2, XCircle } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { FileUpload } from '@/components/common/FileUpload'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { validateFile, readAsArrayBuffer } from '@/core/file-engine'
import { runHashWorker } from '@/core/worker-manager'
import { useProcessing } from '@/hooks/useProcessing'
import { formatBytes } from '@/lib/utils'

type Algo = 'SHA-1' | 'SHA-256' | 'SHA-512'
const ALGOS: Algo[] = ['SHA-1', 'SHA-256', 'SHA-512']

export default function ChecksumVerifier() {
  const [file, setFile] = useState<File | null>(null)
  const [algo, setAlgo] = useState<Algo>('SHA-256')
  const [expected, setExpected] = useState('')
  const [computed, setComputed] = useState('')
  const [match, setMatch] = useState<boolean | null>(null)
  const { state, start, setProgress, done, error, reset } = useProcessing()

  function handleFiles(files: File[]) {
    const err = validateFile(files[0], { maxSizeMB: 500 })
    if (err) { error(err); return }
    setFile(files[0]); setComputed(''); setMatch(null); reset()
  }

  async function handleVerify() {
    if (!file) return
    start(); setComputed(''); setMatch(null)
    try {
      const buffer = await readAsArrayBuffer(file)
      const clone = buffer.slice(0)
      const { promise } = runHashWorker(clone, (a, hash) => {
        if (a === algo) {
          setComputed(hash)
          setProgress(100)
        }
      })
      const results = await promise
      const hash = results[algo]
      setComputed(hash)
      if (expected.trim()) {
        setMatch(hash.toLowerCase() === expected.trim().toLowerCase())
      }
      done()
    } catch (e) { error(e instanceof Error ? e.message : 'Verification failed') }
  }

  function handleReset() { setFile(null); setComputed(''); setMatch(null); setExpected(''); reset() }

  return (
    <ToolLayout toolId="checksum-verifier" name="Checksum Verifier" description="Compute and verify file checksums using SHA-1, SHA-256 or SHA-512." category="files">
      <div className="space-y-4">
        <FileUpload onFiles={handleFiles} files={file ? [file] : []} onRemove={handleReset} hint="Any file — up to 500 MB" />

        {file && (
          <div className="rounded-xl border bg-card p-4 space-y-4">
            <p className="text-sm text-muted-foreground">{file.name} · {formatBytes(file.size)}</p>

            <div>
              <label className="text-xs font-medium text-muted-foreground mb-2 block">Algorithm</label>
              <div className="flex gap-2">
                {ALGOS.map(a => (
                  <button key={a} onClick={() => { setAlgo(a); setComputed(''); setMatch(null) }}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${algo === a ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}>
                    {a}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Expected hash (optional)</label>
              <Input
                value={expected}
                onChange={e => { setExpected(e.target.value); setMatch(null) }}
                placeholder="Paste known hash to verify against…"
                className="font-mono text-xs"
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={handleVerify} disabled={state.status === 'processing'} className="flex-1">
                {state.status === 'processing' ? 'Computing…' : 'Compute Hash'}
              </Button>
              <Button variant="outline" onClick={handleReset}>Reset</Button>
            </div>

            {state.status === 'processing' && <Progress value={state.progress} className="animate-pulse" />}
            {state.status === 'error' && <p className="text-sm text-destructive">{state.error}</p>}

            {computed && (
              <div className="space-y-3">
                <div className="rounded-lg border bg-muted/30 p-3">
                  <p className="text-xs font-semibold text-muted-foreground mb-1">{algo}</p>
                  <p className="font-mono text-xs break-all">{computed}</p>
                </div>

                {match !== null && (
                  <div className={`flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium ${match ? 'bg-green-50 text-green-700 border border-green-200 dark:bg-green-950/30 dark:text-green-400 dark:border-green-900' : 'bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-900'}`}>
                    {match
                      ? <><CheckCircle2 className="h-4 w-4" /> Hashes match — file is intact</>
                      : <><XCircle className="h-4 w-4" /> Hashes do not match — file may be corrupted</>}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
