import { useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import { ToolLayout } from '@/components/common/ToolLayout'
import { FileUpload } from '@/components/common/FileUpload'
import { validateFile, readAsArrayBuffer } from '@/core/file-engine'
import { formatBytes } from '@/lib/utils'
import { useProcessing } from '@/hooks/useProcessing'

interface PdfMeta {
  title: string; author: string; subject: string; creator: string
  producer: string; pageCount: number; fileSize: number
  creationDate: string; modDate: string
}

export default function PdfMetadata() {
  const [file, setFile] = useState<File | null>(null)
  const [meta, setMeta] = useState<PdfMeta | null>(null)
  const { state, start, done, error, reset } = useProcessing()

  async function handleFiles(files: File[]) {
    const err = validateFile(files[0], { maxSizeMB: 100, acceptedTypes: ['application/pdf', '.pdf'] })
    if (err) { error(err); return }
    setFile(files[0]); setMeta(null); start()
    try {
      const buf = await readAsArrayBuffer(files[0])
      const pdf = await PDFDocument.load(buf, { ignoreEncryption: true })
      setMeta({
        title: pdf.getTitle() ?? '—',
        author: pdf.getAuthor() ?? '—',
        subject: pdf.getSubject() ?? '—',
        creator: pdf.getCreator() ?? '—',
        producer: pdf.getProducer() ?? '—',
        pageCount: pdf.getPageCount(),
        fileSize: files[0].size,
        creationDate: pdf.getCreationDate()?.toLocaleString() ?? '—',
        modDate: pdf.getModificationDate()?.toLocaleString() ?? '—',
      })
      done()
    } catch (e) { error(e instanceof Error ? e.message : 'Failed to read PDF') }
  }

  function handleReset() { setFile(null); setMeta(null); reset() }

  const rows: [string, string][] = meta ? [
    ['Title', meta.title], ['Author', meta.author], ['Subject', meta.subject],
    ['Creator', meta.creator], ['Producer', meta.producer],
    ['Pages', String(meta.pageCount)], ['File size', formatBytes(meta.fileSize)],
    ['Created', meta.creationDate], ['Modified', meta.modDate],
  ] : []

  return (
    <ToolLayout toolId="pdf-metadata" name="PDF Metadata Viewer" description="View title, author, creation date and other PDF metadata." category="pdf">
      <div className="space-y-4">
        <FileUpload onFiles={handleFiles} accept="application/pdf" files={file ? [file] : []} onRemove={handleReset} hint="PDF — up to 100 MB" />
        {state.status === 'error' && <p className="text-sm text-destructive">{state.error}</p>}
        {meta && (
          <div className="rounded-xl border bg-card overflow-hidden">
            <table className="w-full text-sm">
              <tbody>
                {rows.map(([label, value]) => (
                  <tr key={label} className="border-b last:border-0">
                    <td className="px-4 py-2.5 font-medium text-muted-foreground w-32">{label}</td>
                    <td className="px-4 py-2.5 break-all">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
