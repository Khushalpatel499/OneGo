import { useState, useCallback, useRef } from 'react'

export interface PdfPageInfo {
  pageNumber: number
  totalPages: number
}

export interface PdfViewerState {
  loading: boolean
  error: string | null
  totalPages: number
  currentPage: number
  scale: number
}

export interface PdfViewerActions {
  loadFile: (file: File) => Promise<void>
  goToPage: (page: number) => void
  nextPage: () => void
  prevPage: () => void
  setScale: (scale: number) => void
  renderPage: (canvas: HTMLCanvasElement, page: number, scale: number) => Promise<void>
  reset: () => void
}

const INITIAL_STATE: PdfViewerState = {
  loading: false,
  error: null,
  totalPages: 0,
  currentPage: 1,
  scale: 1.2,
}

export function usePdfViewer(): [PdfViewerState, PdfViewerActions] {
  const [state, setState] = useState<PdfViewerState>(INITIAL_STATE)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const pdfDocRef = useRef<any>(null)

  const loadFile = useCallback(async (file: File) => {
    setState(s => ({ ...s, loading: true, error: null, totalPages: 0, currentPage: 1 }))
    try {
      const buffer = await file.arrayBuffer()
      const pdfjsLib = await import('pdfjs-dist')
      pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
        'pdfjs-dist/build/pdf.worker.min.mjs',
        import.meta.url
      ).toString()
      const pdf = await pdfjsLib.getDocument({ data: buffer }).promise
      pdfDocRef.current = pdf
      setState(s => ({ ...s, loading: false, totalPages: pdf.numPages, currentPage: 1 }))
    } catch (e) {
      setState(s => ({ ...s, loading: false, error: e instanceof Error ? e.message : 'Failed to load PDF' }))
    }
  }, [])

  const renderPage = useCallback(async (canvas: HTMLCanvasElement, page: number, scale: number) => {
    if (!pdfDocRef.current) return
    try {
      const pdfPage = await pdfDocRef.current.getPage(page)
      const viewport = pdfPage.getViewport({ scale })
      canvas.width = viewport.width
      canvas.height = viewport.height
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      await pdfPage.render({ canvasContext: ctx, viewport }).promise
    } catch {
      // render errors are non-fatal
    }
  }, [])

  const goToPage = useCallback((page: number) => {
    setState(s => {
      const clamped = Math.max(1, Math.min(page, s.totalPages))
      return { ...s, currentPage: clamped }
    })
  }, [])

  const nextPage = useCallback(() => goToPage(state.currentPage + 1), [goToPage, state.currentPage])
  const prevPage = useCallback(() => goToPage(state.currentPage - 1), [goToPage, state.currentPage])
  const setScale = useCallback((scale: number) => setState(s => ({ ...s, scale })), [])

  const reset = useCallback(() => {
    pdfDocRef.current = null
    setState(INITIAL_STATE)
  }, [])

  return [state, { loadFile, goToPage, nextPage, prevPage, setScale, renderPage, reset }]
}
