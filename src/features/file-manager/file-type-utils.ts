import {
  FileText,
  Film,
  Folder,
  Image as ImageIcon,
  type LucideIcon,
  Music,
} from 'lucide-react'

export type FileCategoryId =
  | 'documents'
  | 'images'
  | 'videos'
  | 'audio'
  | 'others'

type FileCategoryStyle = {
  label: string
  segmentLabel: string
  icon: LucideIcon
  softBadgeClass: string
  barClass: string
  dotClass: string
}

export const FILE_CATEGORY_STYLES: Record<FileCategoryId, FileCategoryStyle> = {
  documents: {
    label: 'Documents',
    segmentLabel: 'Documents',
    icon: FileText,
    softBadgeClass:
      'bg-blue-500/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400',
    barClass: 'bg-blue-500',
    dotClass: 'bg-blue-500',
  },
  images: {
    label: 'Images',
    segmentLabel: 'Photos',
    icon: ImageIcon,
    softBadgeClass:
      'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
    barClass: 'bg-emerald-500',
    dotClass: 'bg-emerald-500',
  },
  videos: {
    label: 'Videos',
    segmentLabel: 'Videos',
    icon: Film,
    softBadgeClass:
      'bg-red-500/10 text-red-600 dark:bg-red-500/15 dark:text-red-400',
    barClass: 'bg-red-500',
    dotClass: 'bg-red-500',
  },
  audio: {
    label: 'Audio',
    segmentLabel: 'Audio',
    icon: Music,
    softBadgeClass:
      'bg-violet-500/10 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400',
    barClass: 'bg-violet-500',
    dotClass: 'bg-violet-500',
  },
  others: {
    label: 'Others',
    segmentLabel: 'Others',
    icon: Folder,
    softBadgeClass:
      'bg-amber-500/10 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
    barClass: 'bg-amber-500',
    dotClass: 'bg-amber-500',
  },
}

export function getExtension(name: string): string {
  const lower = name.toLowerCase().trim()
  if (lower.endsWith('.tar.gz')) return 'tar.gz'
  const dotIdx = lower.lastIndexOf('.')
  if (dotIdx === -1 || dotIdx === lower.length - 1) return ''
  return lower.slice(dotIdx + 1)
}

export function inferFileCategory(name: string): FileCategoryId {
  const ext = getExtension(name)
  if (
    [
      'pdf',
      'doc',
      'docx',
      'ppt',
      'pptx',
      'xls',
      'xlsx',
      'csv',
      'txt',
      'md',
    ].includes(ext)
  ) {
    return 'documents'
  }
  if (
    [
      'png',
      'jpg',
      'jpeg',
      'gif',
      'webp',
      'svg',
      'ai',
      'psd',
      'fig',
      'sketch',
    ].includes(ext)
  ) {
    return 'images'
  }
  if (['mp4', 'mov', 'webm', 'mkv', 'avi'].includes(ext)) {
    return 'videos'
  }
  if (['mp3', 'wav', 'flac', 'aac', 'm4a'].includes(ext)) {
    return 'audio'
  }
  return 'others'
}

export function getFileTypeLabel(
  kind: 'folder' | 'file',
  name: string
): string {
  if (kind === 'folder') return 'Folder'
  const ext = getExtension(name)
  if (ext === 'pdf') return 'PDF'
  if (ext === 'sketch') return 'Sketch'
  if (ext === 'ai') return 'Illustrator'
  if (ext === 'doc' || ext === 'docx') return 'Word'
  if (ext === 'fig') return 'Figma'
  if (ext === 'psd') return 'Photoshop'
  if (ext === 'xls' || ext === 'xlsx' || ext === 'csv') return 'Spreadsheet'
  if (['png', 'jpg', 'jpeg', 'webp', 'svg', 'gif'].includes(ext)) return 'Image'
  if (['mp4', 'mov', 'webm', 'mkv'].includes(ext)) return 'Video'
  if (['mp3', 'wav', 'flac', 'aac'].includes(ext)) return 'Audio'
  if (['zip', 'tar.gz', 'rar', '7z'].includes(ext)) return 'Archive'
  return 'File'
}

export function formatByteSize(bytes: number): string {
  if (bytes <= 0) return '0 KB'
  const kb = bytes / 1024
  if (kb < 1024) {
    return `${kb < 10 ? kb.toFixed(2) : Math.round(kb)} KB`
  }
  const mb = kb / 1024
  if (mb < 1024) {
    return `${mb < 100 ? mb.toFixed(mb % 1 === 0 ? 0 : 2) : Math.round(mb)} MB`
  }
  const gb = mb / 1024
  return `${gb.toFixed(1)} GB`
}
