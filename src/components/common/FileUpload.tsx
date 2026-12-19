import { useRef } from 'react'
import { Upload, X } from 'lucide-react'
import { cn, formatBytes } from '@/lib/utils'
import { useFileDrop } from '@/hooks/useFileDrop'
import { Button } from '@/components/ui/button'

interface FileUploadProps {
  onFiles: (files: File[]) => void
  accept?: string
  multiple?: boolean
  maxSizeMB?: number
  files?: File[]
  onRemove?: (index: number) => void
  label?: string
  hint?: string
  className?: string
}

export function FileUpload({
  onFiles, accept, multiple = false, files = [], onRemove,
  label = 'Drop files here or click to browse',
  hint, className,
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const { isDragging, onDragEnter, onDragLeave, onDragOver, onDrop } = useFileDrop(onFiles, multiple)

  return (
    <div className={cn('space-y-3', className)}>
      <div
        role="button"
        tabIndex={0}
        aria-label="File upload area"
        onClick={() => inputRef.current?.click()}
        onKeyDown={e => e.key === 'Enter' && inputRef.current?.click()}
        onDragEnter={onDragEnter}
        onDragLeave={onDragLeave}
        onDragOver={onDragOver}
        onDrop={onDrop}
        className={cn(
          'relative flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-10 text-center cursor-pointer transition-colors',
          isDragging
            ? 'border-primary bg-primary/5'
            : 'border-border hover:border-primary/50 hover:bg-muted/50'
        )}
      >
        <div className={cn('rounded-full p-3 transition-colors', isDragging ? 'bg-primary/10' : 'bg-muted')}>
          <Upload className={cn('h-6 w-6', isDragging ? 'text-primary' : 'text-muted-foreground')} />
        </div>
        <div>
          <p className="text-sm font-medium">{label}</p>
          {hint && <p className="text-xs text-muted-foreground mt-1">{hint}</p>}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          className="sr-only"
          onChange={e => {
            const f = Array.from(e.target.files ?? [])
            if (f.length) onFiles(f)
            e.target.value = ''
          }}
        />
      </div>

      {files.length > 0 && (
        <ul className="space-y-2">
          {files.map((file, i) => (
            <li key={i} className="flex items-center justify-between rounded-lg border bg-card px-3 py-2 text-sm">
              <div className="min-w-0">
                <p className="truncate font-medium">{file.name}</p>
                <p className="text-xs text-muted-foreground">{formatBytes(file.size)}</p>
              </div>
              {onRemove && (
                <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0 ml-2" onClick={() => onRemove(i)}>
                  <X className="h-3.5 w-3.5" />
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
