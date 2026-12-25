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
  {
    id: 'math',
    label: 'Math Tools',
    description: 'Scientific calculator, percentages, primes and more.',
    icon: 'Calculator',
    color: 'text-cyan-500',
  },
  {
    id: 'security',
    label: 'Security Tools',
    description: 'Encrypt, decrypt, hash and generate keys in your browser.',
    icon: 'ShieldCheck',
    color: 'text-emerald-500',
  },
  {
    id: 'network',
    label: 'Network Tools',
    description: 'IP lookup, DNS queries, headers and user agent parsing.',
    icon: 'Globe',
    color: 'text-sky-500',
  },
  {
    id: 'finance',
    label: 'Finance Tools',
    description: 'SIP, FD, GST, loan, inflation and personal finance calculators.',
    icon: 'IndianRupee',
    color: 'text-yellow-500',
  },
]
