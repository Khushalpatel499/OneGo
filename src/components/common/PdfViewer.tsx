import { useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { PdfViewerState, PdfViewerActions } from '@/hooks/usePdfViewer'

interface PdfViewerProps {
  state: PdfViewerState
  actions: PdfViewerActions
}

const SCALES = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0, 2.5]

export function PdfViewer({ state, actions }: PdfViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { loading, error, totalPages, currentPage, scale } = state
  const { nextPage, prevPage, setScale, renderPage } = actions

  useEffect(() => {
    if (!canvasRef.current || totalPages === 0) return
    renderPage(canvasRef.current, currentPage, scale)
  }, [currentPage, scale, totalPages, renderPage])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 rounded-xl border bg-muted/30">
        <div className="h-6 w-6 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
        {error}
      </div>
    )
  }

  if (totalPages === 0) return null

  const scaleIdx = SCALES.indexOf(scale)

  return (
    <div className="space-y-3">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-2 rounded-xl border bg-card px-3 py-2">
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={prevPage} disabled={currentPage <= 1}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm tabular-nums px-2">
            <span className="font-medium">{currentPage}</span>
            <span className="text-muted-foreground"> / {totalPages}</span>
          </span>
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={nextPage} disabled={currentPage >= totalPages}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="outline" size="icon" className="h-8 w-8"
            onClick={() => setScale(SCALES[Math.max(0, scaleIdx - 1)])}
            disabled={scaleIdx <= 0}
          >
            <ZoomOut className="h-4 w-4" />
          </Button>
          <span className="text-xs text-muted-foreground w-10 text-center">{Math.round(scale * 100)}%</span>
          <Button
            variant="outline" size="icon" className="h-8 w-8"
            onClick={() => setScale(SCALES[Math.min(SCALES.length - 1, scaleIdx + 1)])}
            disabled={scaleIdx >= SCALES.length - 1}
          >
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setScale(1.2)}>
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Canvas */}
      <div className="overflow-auto rounded-xl border bg-muted/30 p-2 max-h-[70vh] scrollbar-thin">
        <canvas ref={canvasRef} className="mx-auto block rounded shadow-sm" />
      </div>
    </div>
  )
}
