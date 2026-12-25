import { useState, useCallback, useRef } from 'react'

export type AnnotationType = 'highlight' | 'rectangle' | 'text'

export interface Annotation {
  id: string
  type: AnnotationType
  page: number
  x: number; y: number; width: number; height: number
  text?: string
  color: string
}

export interface AnnotationState {
  annotations: Annotation[]
  activeTool: AnnotationType
  activeColor: string
  drawing: boolean
}

export interface AnnotationActions {
  setActiveTool: (t: AnnotationType) => void
  setActiveColor: (c: string) => void
  addAnnotation: (a: Omit<Annotation, 'id'>) => void
  removeAnnotation: (id: string) => void
  clearPage: (page: number) => void
  exportPdf: (originalFile: File) => Promise<Blob>
  setDrawing: (v: boolean) => void
}

export function usePdfAnnotation(): [AnnotationState, AnnotationActions] {
  const [annotations, setAnnotations] = useState<Annotation[]>([])
  const [activeTool, setActiveTool] = useState<AnnotationType>('rectangle')
  const [activeColor, setActiveColor] = useState('#f59e0b')
  const [drawing, setDrawing] = useState(false)
  const idRef = useRef(0)

  const addAnnotation = useCallback((a: Omit<Annotation, 'id'>) => {
    setAnnotations(prev => [...prev, { ...a, id: String(++idRef.current) }])
  }, [])

  const removeAnnotation = useCallback((id: string) => {
    setAnnotations(prev => prev.filter(a => a.id !== id))
  }, [])

  const clearPage = useCallback((page: number) => {
    setAnnotations(prev => prev.filter(a => a.page !== page))
  }, [])

  const exportPdf = useCallback(async (originalFile: File): Promise<Blob> => {
    const { PDFDocument, rgb, StandardFonts } = await import('pdf-lib')
    const buffer = await originalFile.arrayBuffer()
    const pdf = await PDFDocument.load(buffer)
    const font = await pdf.embedFont(StandardFonts.Helvetica)

    for (const ann of annotations) {
      const page = pdf.getPage(ann.page - 1)
      const { height: pageH } = page.getSize()
      const hex = ann.color.replace('#', '')
      const r = parseInt(hex.slice(0, 2), 16) / 255
      const g = parseInt(hex.slice(2, 4), 16) / 255
      const b = parseInt(hex.slice(4, 6), 16) / 255
      const color = rgb(r, g, b)

      const pdfY = pageH - ann.y - ann.height

      if (ann.type === 'highlight') {
        page.drawRectangle({ x: ann.x, y: pdfY, width: ann.width, height: ann.height, color, opacity: 0.35 })
      } else if (ann.type === 'rectangle') {
        page.drawRectangle({ x: ann.x, y: pdfY, width: ann.width, height: ann.height, borderColor: color, borderWidth: 2, opacity: 0 })
      } else if (ann.type === 'text' && ann.text) {
        page.drawText(ann.text, { x: ann.x, y: pdfY + ann.height, size: 12, font, color })
      }
    }

    const bytes = await pdf.save()
    return new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' })
  }, [annotations])

  return [
    { annotations, activeTool, activeColor, drawing },
    { setActiveTool, setActiveColor, addAnnotation, removeAnnotation, clearPage, exportPdf, setDrawing }
  ]
}
