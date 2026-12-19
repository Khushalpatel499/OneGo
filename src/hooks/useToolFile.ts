import { useState, useCallback } from 'react'
import { useProcessing } from '@/hooks/useProcessing'
import { validateFile } from '@/core/file-engine'
import type { FileValidationOptions } from '@/core/file-engine'

interface UseToolFileOptions extends FileValidationOptions {
  onFile: (file: File) => Promise<void>
}

export function useToolFile({ onFile, ...validationOpts }: UseToolFileOptions) {
  const { state, start, done, error, reset } = useProcessing()
  const [file, setFile] = useState<File | null>(null)

  const handleFiles = useCallback(async (files: File[]) => {
    const f = files[0]
    if (!f) return

    const validationError = validateFile(f, validationOpts)
    if (validationError) { error(validationError); return }

    setFile(f)
    start()
    try {
      await onFile(f)
      done()
    } catch (e) {
      error(e instanceof Error ? e.message : 'Processing failed')
    }
  }, [onFile, validationOpts, start, done, error])

  const clearFile = useCallback(() => {
    setFile(null)
    reset()
  }, [reset])

  return { state, file, handleFiles, clearFile }
}
