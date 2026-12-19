import { useState } from 'react'
import JSZip from 'jszip'
import { Download, RotateCcw, FileArchive, File } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { FileUpload } from '@/components/common/FileUpload'
import { Button } from '@/components/ui/button'
import { validateFile, readAsArrayBuffer } from '@/core/file-engine'
import { downloadBlob } from '@/core/download-manager'
import { formatBytes } from '@/lib/utils'
import { useProcessing } from '@/hooks/useProcessing'

interface ZipEntry { name: string; size: number; compressedSize: number; isDir: boolean; file: JSZip.JSZipObject }

export default function ArchiveViewer() {
  const [file, setFile] = useState<File | null>(null)
  const [entries, setEntries] = useState<ZipEntry[]>([])
  const { state, start, done, error, reset } = useProcessing()

  async function handleFiles(files: File[]) {
    const err = validateFile(files[0], { maxSizeMB: 200, acceptedTypes: ['.zip', 'application/zip', 'application/x-zip-compressed'] })
    if (err) { error(err); return }
    setFile(files[0]); setEntries([]); start()
    try {
      const buf = await readAsArrayBuffer(files[0])
      const zip = await JSZip.loadAsync(buf)
      const list: ZipEntry[] = []
      zip.forEach((path, f) => {
        list.push({
          name: path,
          size: (f as unknown as { _data?: { uncompressedSize?: number } })._data?.uncompressedSize ?? 0,
          compressedSize: (f as unknown as { _data?: { compressedSize?: number } })._data?.compressedSize ?? 0,
          isDir: f.dir,
          file: f,
        })
      })
      list.sort((a, b) => a.name.localeCompare(b.name))
      setEntries(list); done()
    } catch (e) { error(e instanceof Error ? e.message : 'Failed to read ZIP') }
  }

  async function extractFile(entry: ZipEntry) {
    const blob = await entry.file.async('blob')
    const name = entry.name.split('/').pop() ?? entry.name
    downloadBlob(blob, name)
  }

  function handleReset() { setFile(null); setEntries([]); reset() }

  const files = entries.filter(e => !e.isDir)
  const dirs = entries.filter(e => e.isDir)

  return (
    <ToolLayout toolId="archive-viewer" name="Archive Viewer" description="Browse ZIP file contents without extracting." category="files">
      <div className="space-y-4">
        <FileUpload onFiles={handleFiles} accept=".zip,application/zip" files={file ? [file] : []} onRemove={handleReset} hint="ZIP files — up to 200 MB" />

        {state.status === 'error' && <p className="text-sm text-destructive">{state.error}</p>}

        {entries.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                {files.length} file{files.length !== 1 ? 's' : ''}, {dirs.length} folder{dirs.length !== 1 ? 's' : ''}
              </p>
              <Button variant="outline" size="sm" onClick={handleReset}>
                <RotateCcw className="h-3.5 w-3.5 mr-1.5" />Clear
              </Button>
            </div>
            <div className="rounded-xl border bg-card overflow-hidden divide-y max-h-[480px] overflow-y-auto">
              {entries.map(entry => (
                <div key={entry.name} className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted/50 transition-colors">
                  {entry.isDir
                    ? <FileArchive className="h-4 w-4 text-yellow-500 shrink-0" />
                    : <File className="h-4 w-4 text-muted-foreground shrink-0" />}
                  <span className="text-sm flex-1 truncate font-mono">{entry.name}</span>
                  {!entry.isDir && (
                    <>
                      <span className="text-xs text-muted-foreground shrink-0">{formatBytes(entry.size)}</span>
                      <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0" onClick={() => extractFile(entry)}>
                        <Download className="h-3.5 w-3.5" />
                      </Button>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
