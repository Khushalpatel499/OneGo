export interface FileValidationOptions {
  maxSizeMB?: number
  acceptedTypes?: string[]
}

export function validateFile(file: File, opts: FileValidationOptions = {}): string | null {
  const { maxSizeMB = 50, acceptedTypes = [] } = opts
  if (file.size > maxSizeMB * 1024 * 1024) {
    return `File exceeds ${maxSizeMB}MB limit.`
  }
  if (acceptedTypes.length > 0) {
    const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase()
    const mime = file.type.toLowerCase()
    const valid = acceptedTypes.some(t => t === mime || t === ext || t === '*')
    if (!valid) return `Unsupported file type. Accepted: ${acceptedTypes.join(', ')}`
  }
  return null
}

export function readAsArrayBuffer(file: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as ArrayBuffer)
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsArrayBuffer(file)
  })
}

export function readAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsDataURL(file)
  })
}

export function readAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(new Error('Failed to read file'))
    reader.readAsText(file)
  })
}
