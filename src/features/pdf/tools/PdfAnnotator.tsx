import { useRef, useEffect, useState, useCallback } from 'react'
import { Download, Highlighter, Square, Type, Trash2 } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { FileUpload } from '@/components/common/FileUpload'
import { Button } from '@/components/ui/button'
import { PdfViewer } from '@/components/common/PdfViewer'
import { usePdfViewer } from '@/hooks/usePdfViewer'
import { usePdfAnnotation } from '@/hooks/usePdfAnnotation'
import { downloadBlob } from '@/core/download-manager'
import type { AnnotationType } from '@/hooks/usePdfAnnotation'

const TOOLS: { type: AnnotationType; icon: React.ElementType; label: string }[] = [
  { type: 'highlight', icon: Highlighter, label: 'Highlight' },
  { type: 'rectangle', icon: Square, label: 'Rectangle' },
  { type: 'text', icon: Type, label: 'Text' },
]

const COLORS = ['#f59e0b', '#ef4444', '#3b82f6', '#22c55e', '#a855f7', '#000000']

export default function PdfAnnotator() {
  const [file, setFile] = useState<File | null>(null)
  const [viewerState, viewerActions] = usePdfViewer()
  const [annState, annActions] = usePdfAnnotation()
  const [textInput, setTextInput] = useState('')
  const [exporting, setExporting] = useState(false)
  const overlayRef = useRef<HTMLDivElement>(null)
  const drawRef = useRef<{ startX: number; startY: number } | null>(null)

  function handleFiles(files: File[]) {
    setFile(files[0])
    viewerActions.loadFile(files[0])
  }

  function handleReset() { setFile(null); viewerActions.reset() }

  const onMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!overlayRef.current) return
    const rect = overlayRef.current.getBoundingClientRect()
    drawRef.current = { startX: e.clientX - rect.left, startY: e.clientY - rect.top }
    annActions.setDrawing(true)
  }, [annActions])

  const onMouseUp = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!drawRef.current || !overlayRef.current) return
    const rect = overlayRef.current.getBoundingClientRect()
    const endX = e.clientX - rect.left
    const endY = e.clientY - rect.top
    const x = Math.min(drawRef.current.startX, endX)
    const y = Math.min(drawRef.current.startY, endY)
    const width = Math.abs(endX - drawRef.current.startX)
    const height = Math.abs(endY - drawRef.current.startY)
    if (width < 5 && height < 5) { drawRef.current = null; annActions.setDrawing(false); return }

    if (annState.activeTool === 'text') {
      const text = textInput.trim() || 'Annotation'
      annActions.addAnnotation({ type: 'text', page: viewerState.currentPage, x, y, width, height, text, color: annState.activeColor })
    } else {
      annActions.addAnnotation({ type: annState.activeTool, page: viewerState.currentPage, x, y, width, height, color: annState.activeColor })
    }
    drawRef.current = null; annActions.setDrawing(false)
  }, [annActions, annState.activeTool, annState.activeColor, viewerState.currentPage, textInput])

  const pageAnnotations = annState.annotations.filter(a => a.page === viewerState.currentPage)

  async function handleExport() {
    if (!file) return
    setExporting(true)
    try {
      const blob = await annActions.exportPdf(file)
      downloadBlob(blob, `annotated_${file.name}`)
    } finally { setExporting(false) }
  }

  return (
    <ToolLayout toolId="pdf-annotator" name="PDF Annotator" description="Add highlights, rectangles and text annotations to any PDF. Nothing is uploaded." category="pdf">
      <div className="space-y-4">
        <FileUpload accept=".pdf,application/pdf" onFiles={handleFiles} files={file ? [file] : []} onRemove={handleReset} hint="PDF — up to 100 MB" />

        {viewerState.totalPages > 0 && (
          <>
            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-card p-3">
              {TOOLS.map(({ type, icon: Icon, label }) => (
                <button key={type} onClick={() => annActions.setActiveTool(type)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${annState.activeTool === type ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary/50'}`}>
                  <Icon className="h-3.5 w-3.5" />{label}
                </button>
              ))}
              <div className="flex gap-1.5 ml-2">
                {COLORS.map(c => (
                  <button key={c} onClick={() => annActions.setActiveColor(c)}
                    className={`h-6 w-6 rounded-full border-2 transition-transform ${annState.activeColor === c ? 'scale-125 border-foreground' : 'border-transparent'}`}
                    style={{ background: c }} />
                ))}
              </div>
              {annState.activeTool === 'text' && (
                <input value={textInput} onChange={e => setTextInput(e.target.value)}
                  placeholder="Text to add…"
                  className="ml-2 rounded-md border bg-background px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-ring" />
              )}
              <div className="ml-auto flex gap-2">
                <Button size="sm" variant="outline" onClick={() => annActions.clearPage(viewerState.currentPage)}>
                  <Trash2 className="h-3.5 w-3.5 mr-1" />Clear page
                </Button>
                <Button size="sm" onClick={handleExport} disabled={exporting || annState.annotations.length === 0}>
                  <Download className="h-3.5 w-3.5 mr-1" />{exporting ? 'Exporting…' : 'Export PDF'}
                </Button>
              </div>
            </div>

            {/* Viewer + annotation overlay */}
            <div className="relative">
              <PdfViewer state={viewerState} actions={viewerActions} />
              <div ref={overlayRef} onMouseDown={onMouseDown} onMouseUp={onMouseUp}
                className="absolute inset-0 cursor-crosshair"
                style={{ top: '48px' }}>
                {pageAnnotations.map(ann => (
                  <div key={ann.id}
                    style={{ position: 'absolute', left: ann.x, top: ann.y, width: ann.width, height: ann.height,
                      background: ann.type === 'highlight' ? ann.color + '55' : 'transparent',
                      border: ann.type === 'rectangle' ? `2px solid ${ann.color}` : 'none',
                      color: ann.color, fontSize: 12, pointerEvents: 'none', userSelect: 'none' }}>
                    {ann.type === 'text' && <span style={{ position: 'absolute', bottom: '100%', left: 0, whiteSpace: 'nowrap', fontWeight: 600 }}>{ann.text}</span>}
                  </div>
                ))}
              </div>
            </div>
            {annState.annotations.length > 0 && (
              <p className="text-xs text-muted-foreground text-center">{annState.annotations.length} annotation{annState.annotations.length !== 1 ? 's' : ''} total</p>
            )}
          </>
        )}
      </div>
    </ToolLayout>
  )
}
