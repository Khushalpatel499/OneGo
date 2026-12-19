import type { ToolCategory } from '@/types'

export interface CategoryMeta {
  id: ToolCategory
  label: string
  description: string
  icon: string
  color: string
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'images',
    label: 'Image Tools',
    description: 'Compress, resize, convert and process images locally.',
    icon: 'Image',
    color: 'text-violet-500',
  },
  {
    id: 'pdf',
    label: 'PDF Tools',
    description: 'Merge, split, compress and manipulate PDF files.',
    icon: 'FileText',
    color: 'text-red-500',
  },
  {
    id: 'developer',
    label: 'Developer Tools',
    description: 'Format, validate and encode data for development.',
    icon: 'Code2',
    color: 'text-blue-500',
  },
  {
    id: 'data',
    label: 'Data Tools',
    description: 'Transform and view CSV, JSON and XML data.',
    icon: 'Database',
    color: 'text-green-500',
  },
  {
    id: 'files',
    label: 'File Utilities',
    description: 'Inspect metadata, generate hashes and more.',
    icon: 'FolderOpen',
    color: 'text-orange-500',
  },
  {
    id: 'text',
    label: 'Text Utilities',
    description: 'Count, convert, diff and transform text instantly.',
    icon: 'Type',
    color: 'text-pink-500',
  },
]
