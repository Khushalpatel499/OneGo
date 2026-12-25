import { ToolLayout } from '@/components/common/ToolLayout'
import { FileUpload } from '@/components/common/FileUpload'
import { PdfViewer } from '@/components/common/PdfViewer'
import { usePdfViewer } from '@/hooks/usePdfViewer'

export default function PdfPreview() {
  const [state, actions] = usePdfViewer()

  function handleFiles(files: File[]) {
    if (files[0]) actions.loadFile(files[0])
  }

  function handleRemove() {
    actions.reset()
  }

  return (
    <ToolLayout
      toolId="pdf-preview"
      name="PDF Viewer"
      description="Preview any PDF file page by page directly in your browser. Nothing is uploaded."
      category="pdf"
    >
      <div className="space-y-4">
        <FileUpload
          accept=".pdf,application/pdf"
          onFiles={handleFiles}
          files={[]}
          onRemove={handleRemove}
          hint="PDF — up to 100 MB"
        />
        <PdfViewer state={state} actions={actions} />
      </div>
    </ToolLayout>
  )
}
