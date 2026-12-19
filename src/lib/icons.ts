import {
  Minimize2, Maximize2, RefreshCw, Crop, FilePlus, Info,
  Combine, Scissors, PackageOpen, RotateCw, Images,
  Braces, Binary, Link, FileCode, Palette, Code,
  ArrowRightLeft, Table, TableProperties,
  FileSearch, Hash, Archive, GitCompare,
  SlidersHorizontal, FlipHorizontal, Stamp, Star,
  FileOutput, KeyRound, Pipette, TextSearch, Fingerprint,
  ShieldCheck, FileType, AlignLeft, CaseSensitive,
  FileText, Replace, ArrowUpDown, Type, Image,
  Database, FolderOpen, Code2, Wrench, Clock,
  Timer, Calendar, Filter, Cpu, Globe,
  FileJson, Shuffle, Layers, Zap,
  QrCode, ImageDown, CalendarClock,
  Link2, Ratio, Tag, FileJson2, ScanSearch, Ruler,
  Volume2, Mic, BookOpen, Blend, Eraser, Repeat, Eye, Lock, Sigma,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export const iconMap: Record<string, LucideIcon> = {
  Minimize2, Maximize2, RefreshCw, Crop, FilePlus, Info,
  Combine, Scissors, PackageOpen, RotateCw, Images,
  Braces, Binary, Link, FileCode, Palette, Code,
  ArrowRightLeft, Table, TableProperties,
  FileSearch, Hash, Archive, GitCompare,
  SlidersHorizontal, FlipHorizontal, Stamp, Star,
  FileOutput, KeyRound, Pipette, TextSearch, Fingerprint,
  ShieldCheck, FileType, AlignLeft, CaseSensitive,
  FileText, Replace, ArrowUpDown, Type, Image,
  Database, FolderOpen, Code2, Wrench, Clock,
  Timer, Calendar, Filter, Cpu, Globe,
  FileJson, Shuffle, Layers, Zap,
  QrCode, ImageDown, CalendarClock,
  Link2, Ratio, Tag, FileJson2, ScanSearch, Ruler,
  Volume2, Mic, BookOpen, Blend, Eraser, Repeat, Eye, Lock, Sigma,
}

export function getIcon(name: string): LucideIcon {
  return iconMap[name] ?? Wrench
}
