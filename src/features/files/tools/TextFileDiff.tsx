import { useState } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { FileUpload } from '@/components/common/FileUpload'
import { readAsText, validateFile } from '@/core/file-engine'
import { cn } from '@/lib/utils'

type DiffLine = { type: 'same' | 'added' | 'removed'; text: string; lineA?: number; lineB?: number }

function computeDiff(a: string, b: string): DiffLine[] {
  const la = a.split('\n'), lb = b.split('\n')
  const result: DiffLine[] = []
  let ai = 0, bi = 0
  while (ai < la.length || bi < lb.length) {
    if (ai < la.length && bi < lb.length && la[ai] === lb[bi]) {
      result.push({ type: 'same', text: la[ai], lineA: ai + 1, lineB: bi + 1 })
      ai++; bi++
    } else if (bi < lb.length && (ai >= la.length || la[ai] !== lb[bi])) {
      result.push({ type: 'added', text: lb[bi], lineB: bi + 1 })
      bi++
    } else {
      result.push({ type: 'removed', text: la[ai], lineA: ai + 1 })
      ai++
    }
  }
  return result
}

export default function TextFileDiff() {
  const [fileA, setFileA] = useState<File | null>(null)
  const [fileB, setFileB] = useState<File | null>(null)
  const [textA, setTextA] = useState('')
  const [textB, setTextB] = useState('')
  const [diff, setDiff] = useState<DiffLine[]>([])
  const [error, setError] = useState('')

  async function loadFile(side: 'a' | 'b', files: File[]) {
    const err = validateFile(files[0], { maxSizeMB: 5, acceptedTypes: ['text/plain', '.txt', '.md', '.csv', '.json', '.xml'] })
    if (err) { setError(err); return }
    const text = await readAsText(files[0])
    if (side === 'a') { setFileA(files[0]); setTextA(text) }
    else { setFileB(files[0]); setTextB(text) }
    setDiff([])
  }

  function removeFile(side: 'a' | 'b') {
    if (side === 'a') { setFileA(null); setTextA('') }
    else { setFileB(null); setTextB('') }
    setDiff([])
  }

  function compare() {
    if (!textA || !textB) { setError('Provide both texts to compare.'); return }
    setError('')
    setDiff(computeDiff(textA, textB))
  }

  const added = diff.filter(d => d.type === 'added').length
  const removed = diff.filter(d => d.type === 'removed').length

  return (
    <ToolLayout toolId="text-diff-file" name="Text File Diff" description="Compare two text files and highlight line-by-line differences." category="files">
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">File A</label>
            <FileUpload onFiles={f => loadFile('a', f)} files={fileA ? [fileA] : []} onRemove={() => removeFile('a')} hint="Text file" />
            <Textarea placeholder="Or paste text A…" value={textA} onChange={e => { setTextA(e.target.value); setDiff([]) }} className="min-h-[160px] text-xs" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">File B</label>
            <FileUpload onFiles={f => loadFile('b', f)} files={fileB ? [fileB] : []} onRemove={() => removeFile('b')} hint="Text file" />
            <Textarea placeholder="Or paste text B…" value={textB} onChange={e => { setTextB(e.target.value); setDiff([]) }} className="min-h-[160px] text-xs" />
          </div>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button onClick={compare} disabled={!textA || !textB}>Compare</Button>

        {diff.length > 0 && (
          <div className="space-y-2">
            <div className="flex gap-3 text-xs font-medium">
              <span className="text-green-600 dark:text-green-400">+{added} added</span>
              <span className="text-red-600 dark:text-red-400">-{removed} removed</span>
              {added === 0 && removed === 0 && <span className="text-muted-foreground">Files are identical</span>}
            </div>
            <div className="rounded-xl border bg-card overflow-auto max-h-[400px]">
              <table className="w-full text-xs font-mono">
                <tbody>
                  {diff.map((line, i) => (
                    <tr key={i} className={cn(
                      line.type === 'added' ? 'bg-green-50 dark:bg-green-950/30' :
                      line.type === 'removed' ? 'bg-red-50 dark:bg-red-950/30' : ''
                    )}>
                      <td className="px-2 py-0.5 text-muted-foreground select-none w-8 text-right border-r">{line.lineA ?? ''}</td>
                      <td className="px-2 py-0.5 text-muted-foreground select-none w-8 text-right border-r">{line.lineB ?? ''}</td>
                      <td className="px-2 py-0.5 select-none w-4 text-center">
                        {line.type === 'added' ? <span className="text-green-600">+</span> : line.type === 'removed' ? <span className="text-red-600">-</span> : ' '}
                      </td>
                      <td className="px-3 py-0.5 whitespace-pre">{line.text}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
