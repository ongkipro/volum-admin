import {
  FileArchive,
  FileSpreadsheet,
  FileText,
  Film,
  Folder,
  Image as ImageIcon,
  type LucideIcon,
  Music,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  FILE_CATEGORY_STYLES,
  type FileCategoryId,
  getExtension,
} from './file-type-utils'

export function DashboardFileIcon({
  name,
  category,
}: {
  name: string
  category?: FileCategoryId
}) {
  const ext = getExtension(name)
  let Icon: LucideIcon = FileText
  let badgeClass =
    'bg-blue-500/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400'

  if (ext === 'pdf') {
    Icon = FileText
    badgeClass =
      'bg-red-500/10 text-red-600 dark:bg-red-500/15 dark:text-red-400'
  } else if (ext === 'doc' || ext === 'docx') {
    Icon = FileText
    badgeClass =
      'bg-blue-500/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400'
  } else if (ext === 'ppt' || ext === 'pptx') {
    Icon = FileText
    badgeClass =
      'bg-orange-500/10 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400'
  } else if (ext === 'xls' || ext === 'xlsx' || ext === 'csv') {
    Icon = FileSpreadsheet
    badgeClass =
      'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400'
  } else if (['png', 'jpg', 'jpeg', 'webp', 'svg', 'gif'].includes(ext)) {
    Icon = ImageIcon
    badgeClass =
      'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400'
  } else if (['mp4', 'mov', 'webm', 'mkv'].includes(ext)) {
    Icon = Film
    badgeClass =
      'bg-red-500/10 text-red-600 dark:bg-red-500/15 dark:text-red-400'
  } else if (['mp3', 'wav', 'flac', 'aac'].includes(ext)) {
    Icon = Music
    badgeClass =
      'bg-violet-500/10 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400'
  } else if (['zip', 'tar', 'tar.gz', 'rar', '7z'].includes(ext)) {
    Icon = FileArchive
    badgeClass =
      'bg-amber-500/10 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400'
  } else if (category) {
    Icon = FILE_CATEGORY_STYLES[category].icon
    badgeClass = FILE_CATEGORY_STYLES[category].softBadgeClass
  }

  return (
    <span
      className={cn(
        'flex size-8 shrink-0 items-center justify-center rounded-md',
        badgeClass
      )}
      aria-hidden='true'
    >
      <Icon className='size-4' />
    </span>
  )
}

type BadgeSize = 'sm' | 'md' | 'lg'

const BADGE_BOX_CLASSES: Record<BadgeSize, string> = {
  sm: 'size-7 rounded-md text-xs',
  md: 'size-10 rounded-lg text-sm',
  lg: 'size-14 rounded-xl text-xl',
}

const BADGE_ICON_CLASSES: Record<BadgeSize, string> = {
  sm: 'size-4',
  md: 'size-5',
  lg: 'size-7',
}

type SolidBadgeSpec =
  | { kind: 'text'; text: string; bgClass: string }
  | { kind: 'icon'; Icon: LucideIcon; bgClass: string }

function getExplorerBadgeSpec(name: string): SolidBadgeSpec {
  const ext = getExtension(name)

  if (ext === 'sketch') {
    return { kind: 'text', text: 'S', bgClass: 'bg-amber-500 text-white' }
  }
  if (ext === 'ai') {
    return { kind: 'text', text: 'Ai', bgClass: 'bg-orange-600 text-white' }
  }
  if (ext === 'pdf') {
    return { kind: 'icon', Icon: FileText, bgClass: 'bg-red-600 text-white' }
  }
  if (ext === 'doc' || ext === 'docx') {
    return { kind: 'text', text: 'W', bgClass: 'bg-blue-600 text-white' }
  }
  if (ext === 'fig') {
    return { kind: 'text', text: 'F', bgClass: 'bg-violet-500 text-white' }
  }
  if (ext === 'psd') {
    return { kind: 'text', text: 'Ps', bgClass: 'bg-blue-800 text-white' }
  }
  if (ext === 'xls' || ext === 'xlsx' || ext === 'csv') {
    return { kind: 'text', text: 'X', bgClass: 'bg-emerald-600 text-white' }
  }
  if (['png', 'jpg', 'jpeg', 'webp', 'svg', 'gif'].includes(ext)) {
    return {
      kind: 'icon',
      Icon: ImageIcon,
      bgClass: 'bg-emerald-500 text-white',
    }
  }
  if (['mp4', 'mov', 'webm', 'mkv'].includes(ext)) {
    return { kind: 'icon', Icon: Film, bgClass: 'bg-rose-600 text-white' }
  }
  if (['mp3', 'wav', 'flac', 'aac'].includes(ext)) {
    return { kind: 'icon', Icon: Music, bgClass: 'bg-purple-600 text-white' }
  }
  if (['zip', 'tar.gz', 'rar', '7z'].includes(ext)) {
    return {
      kind: 'icon',
      Icon: FileArchive,
      bgClass: 'bg-slate-600 text-white',
    }
  }
  return { kind: 'icon', Icon: FileText, bgClass: 'bg-slate-500 text-white' }
}

export function ExplorerItemBadge({
  kind,
  name,
  size = 'sm',
}: {
  kind: 'folder' | 'file'
  name: string
  size?: BadgeSize
}) {
  if (kind === 'folder') {
    return (
      <span
        className={cn(
          'flex shrink-0 items-center justify-center bg-amber-500/15 dark:bg-amber-500/20',
          BADGE_BOX_CLASSES[size]
        )}
        aria-hidden='true'
      >
        <Folder
          className={cn(
            'fill-amber-400/70 text-amber-500 dark:fill-amber-400/50 dark:text-amber-400',
            BADGE_ICON_CLASSES[size]
          )}
        />
      </span>
    )
  }

  const spec = getExplorerBadgeSpec(name)
  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center font-semibold tracking-tight shadow-xs',
        BADGE_BOX_CLASSES[size],
        spec.bgClass
      )}
      aria-hidden='true'
    >
      {spec.kind === 'text' ? (
        <span>{spec.text}</span>
      ) : (
        <spec.Icon className={BADGE_ICON_CLASSES[size]} />
      )}
    </span>
  )
}
