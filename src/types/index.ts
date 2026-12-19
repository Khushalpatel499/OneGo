import type { LazyExoticComponent, ComponentType } from 'react'

export type ToolCategory = 'images' | 'pdf' | 'developer' | 'data' | 'files' | 'text'

export interface ToolMeta {
  id: string
  name: string
  description: string
  category: ToolCategory
  route: string
  icon: string
  keywords: string[]
  featured?: boolean
  isNew?: boolean
  newUntil?: string // ISO date string — badge auto-hides after this date
  component: LazyExoticComponent<ComponentType>
}

export interface ProcessorResult<T = Blob> {
  data: T
  filename: string
  mimeType: string
}

export interface ToolProcessor<Input = File, Output = ProcessorResult> {
  process(input: Input, options?: Record<string, unknown>): Promise<Output>
}

export interface FileValidation {
  maxSizeMB: number
  acceptedTypes: string[]
}

export type ProcessingStatus = 'idle' | 'processing' | 'done' | 'error'

export interface ProcessingState {
  status: ProcessingStatus
  progress: number
  error?: string
}
