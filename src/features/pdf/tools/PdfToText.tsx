import { useState } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { FileUpload } from '@/components/common/FileUpload'
import { CopyButton } from '@/components/common/CopyButton'
import { Button } from '@/components/ui/button'
import { downloadText } from '@/core/download-manager'
import { readAsArrayBuffer } from '@/core/file-engine'
import { useProcessing } from '@/hooks/useProcessing'

export default function PdfToText() {
  const [file, setFile] = useState<File | null>(null)
  const [text, setText] = useState('')
  const [filename, setFilename] = useState('')
  const { state, start, done, error: fail, reset } = useProcessing()

  async function handleFile(files: File[]) {
    const f = files[0]
    if (!f) return
    setFile(f); setText(''); reset(); start()
    try {
      const buffer = await readAsArrayBuffer(f)
      const pdfjsLib = await import('pdfjs-dist')
      pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
        'pdfjs-dist/build/pdf.worker.min.mjs',
        import.meta.url
      ).toString()

      const pdf = await pdfjsLib.getDocument({ data: buffer }).promise
      const pages: string[] = []

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i)
        const content = await page.getTextContent()
        const pageText = content.items
          .map(item => ('str' in item ? (item.str as string) : ''))
          .join(' ')
        pages.push(`--- Page ${i} ---\n${pageText}`)
      }

      setText(pages.join('\n\n'))
      setFilename(f.name.replace(/\.pdf$/i, '.txt'))
      done()
    } catch (e) {
      fail(e instanceof Error ? e.message : 'Failed to extract text')
    }
  }

  function handleReset() { setFile(null); setText(''); setFilename(''); reset() }

  return (
    <ToolLayout
      toolId="pdf-to-text"
      name="PDF to Text"
      description="Extract plain text from any PDF file, page by page."
      category="pdf"
    >
      <div className="space-y-4">
        <FileUpload accept=".pdf,application/pdf" onFiles={handleFile} files={file ? [file] : []} onRemove={handleReset} hint="PDF — up to 100 MB" />

        {state.status === 'processing' && (
          <p className="text-sm text-muted-foreground animate-pulse">Extracting text…</p>
        )}
        {state.status === 'error' && (
          <p className="text-sm text-destructive">{state.error}</p>
        )}

        {text && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Extracted text</label>
              <div className="flex gap-2">
                <CopyButton text={text} />
                <Button size="sm" onClick={() => downloadText(text, filename)}>Download .txt</Button>
              </div>
            </div>
            <textarea
              readOnly
              value={text}
              rows={16}
              className="w-full rounded-md border bg-muted/30 px-3 py-2 text-sm font-mono resize-y focus:outline-none"
            />
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
