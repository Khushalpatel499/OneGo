import { useState } from 'react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { FileUpload } from '@/components/common/FileUpload'
import { formatBytes } from '@/lib/utils'

interface FileMeta {
  name: string; size: number; type: string; lastModified: string; extension: string
}

export default function FileMetadata() {
  const [files, setFiles] = useState<File[]>([])
  const [metas, setMetas] = useState<FileMeta[]>([])

  function handleFiles(incoming: File[]) {
    const newMetas = incoming.map(f => ({
      name: f.name,
      size: f.size,
      type: f.type || 'unknown',
      lastModified: new Date(f.lastModified).toLocaleString(),
      extension: f.name.includes('.') ? f.name.slice(f.name.lastIndexOf('.') + 1).toUpperCase() : 'None',
    }))
    setFiles(prev => [...prev, ...incoming])
    setMetas(prev => [...prev, ...newMetas])
  }

  function removeFile(i: number) {
    setFiles(f => f.filter((_, idx) => idx !== i))
    setMetas(m => m.filter((_, idx) => idx !== i))
  }

  const fields: (keyof FileMeta)[] = ['name', 'size', 'type', 'extension', 'lastModified']
  const labels: Record<keyof FileMeta, string> = {
    name: 'File name', size: 'File size', type: 'MIME type',
    extension: 'Extension', lastModified: 'Last modified',
  }

  return (
    <ToolLayout toolId="file-metadata" name="File Metadata Viewer" description="Inspect file name, size, type, and last modified date." category="files">
      <div className="space-y-4">
        <FileUpload onFiles={handleFiles} multiple files={files} onRemove={removeFile} hint="Any file type — add multiple files" />

        {metas.map((meta, i) => (
          <div key={i} className="rounded-xl border bg-card overflow-hidden">
            <div className="px-4 py-2.5 border-b bg-muted/50">
              <p className="text-sm font-medium truncate">{meta.name}</p>
            </div>
            <table className="w-full text-sm">
              <tbody>
                {fields.map(field => (
                  <tr key={field} className="border-b last:border-0">
                    <td className="px-4 py-2.5 font-medium text-muted-foreground w-36">{labels[field]}</td>
                    <td className="px-4 py-2.5 font-mono break-all">
                      {field === 'size' ? formatBytes(meta.size) : meta[field]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </ToolLayout>
  )
}
