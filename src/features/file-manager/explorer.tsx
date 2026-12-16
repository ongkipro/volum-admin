import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronRight,
  Download,
  FolderOpen,
  FolderPlus,
  LayoutGrid,
  Link2,
  List,
  MoreHorizontal,
  Pencil,
  Search,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import { downloadRawCsv } from '@/lib/csv'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { DataState } from '@/components/data-state'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  EXPLORER_BASE_USED_GB,
  EXPLORER_CAPACITY_BYTES,
  FILE_OWNERS,
  type FileNode,
  INITIAL_FILE_NODES,
} from './file-manager-data'
import { ExplorerItemBadge } from './file-type-badge'
import { formatByteSize, getFileTypeLabel } from './file-type-utils'

type SortField = 'name' | 'modified' | 'size'
type SortDir = 'asc' | 'desc'

const INITIAL_TOTAL_NODE_BYTES = INITIAL_FILE_NODES.reduce(
  (sum, item) => sum + item.sizeBytes,
  0
)
const BASE_USED_BYTES = EXPLORER_BASE_USED_GB * 1024 * 1024 * 1024

function collectDescendantIds(nodes: FileNode[], rootId: string): Set<string> {
  const result = new Set<string>([rootId])
  let added = true
  while (added) {
    added = false
    for (const node of nodes) {
      if (node.parentId && result.has(node.parentId) && !result.has(node.id)) {
        result.add(node.id)
        added = true
      }
    }
  }
  return result
}

function SortIcon({
  field,
  activeField,
  dir,
}: {
  field: SortField
  activeField: SortField
  dir: SortDir
}) {
  if (activeField !== field) {
    return (
      <ArrowUpDown
        className='size-3.5 text-muted-foreground/70'
        aria-hidden='true'
      />
    )
  }
  return dir === 'asc' ? (
    <ArrowUp className='size-3.5 text-foreground' aria-hidden='true' />
  ) : (
    <ArrowDown className='size-3.5 text-foreground' aria-hidden='true' />
  )
}

function useIsCompactViewport() {
  const [compact, setCompact] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1280 : false
  )

  useEffect(() => {
    const mql = window.matchMedia('(max-width: 1279px)')
    const onChange = () => setCompact(mql.matches)
    onChange()
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [])

  return compact
}

type InspectorBodyProps = {
  node: FileNode
  locationLabel: string
  onClose: () => void
  onToggleSharing: (id: string, shared: boolean) => void
  onCopyLink: (node: FileNode) => void
  onDownload: (node: FileNode) => void
  onDelete: (node: FileNode) => void
}

function InspectorBody({
  node,
  locationLabel,
  onClose,
  onToggleSharing,
  onCopyLink,
  onDownload,
  onDelete,
}: InspectorBodyProps) {
  return (
    <div className='flex h-full flex-col'>
      <div className='flex items-center justify-end p-3 pb-0'>
        <Button
          type='button'
          variant='ghost'
          size='icon'
          className='size-8'
          aria-label='Close inspector'
          onClick={onClose}
        >
          <X className='size-4' aria-hidden='true' />
        </Button>
      </div>

      <div className='flex flex-col items-center px-5 pb-5 text-center'>
        <ExplorerItemBadge kind={node.kind} name={node.name} size='lg' />
        <p className='mt-3 w-full text-sm font-semibold break-words'>
          {node.name}
        </p>
        <p className='text-xs text-muted-foreground'>
          {getFileTypeLabel(node.kind, node.name)}
        </p>
      </div>

      <div className='space-y-3 border-t px-5 py-4 text-xs'>
        <div className='flex items-center justify-between gap-3'>
          <span className='text-muted-foreground'>Size</span>
          <span className='font-medium tabular-nums'>{node.size}</span>
        </div>
        <div className='flex items-center justify-between gap-3'>
          <span className='text-muted-foreground'>Owner</span>
          <div className='flex items-center gap-2'>
            <Avatar className='size-5'>
              <AvatarImage src={node.owner.avatar} alt={node.owner.name} />
              <AvatarFallback className='text-xs'>
                {node.owner.initials}
              </AvatarFallback>
            </Avatar>
            <span className='font-medium'>{node.owner.name}</span>
          </div>
        </div>
        <div className='flex items-center justify-between gap-3'>
          <span className='text-muted-foreground'>Location</span>
          <span className='truncate font-medium'>{locationLabel}</span>
        </div>
        <div className='flex items-center justify-between gap-3'>
          <span className='text-muted-foreground'>Modified</span>
          <span className='text-end font-medium tabular-nums'>
            {node.modifiedFull}
          </span>
        </div>
      </div>

      <div className='space-y-3 border-t px-5 py-4'>
        <div className='flex items-start justify-between gap-3'>
          <div className='space-y-1'>
            <p className='text-sm font-medium'>Link sharing</p>
            <p className='text-xs text-muted-foreground'>
              {node.shared
                ? 'Anyone in your workspace with the link can view.'
                : 'Restricted to private workspace access.'}
            </p>
          </div>
          <Switch
            aria-label='Link sharing'
            checked={node.shared}
            onCheckedChange={(checked) => onToggleSharing(node.id, checked)}
          />
        </div>

        <Button
          type='button'
          variant='outline'
          className='h-9 w-full gap-2 text-xs'
          onClick={() => onCopyLink(node)}
        >
          <Link2 className='size-3.5' aria-hidden='true' />
          <span>Copy link</span>
        </Button>
      </div>

      <div className='mt-auto flex items-center gap-2 border-t p-4'>
        <Button
          type='button'
          variant='outline'
          className='h-9 flex-1 gap-2'
          onClick={() => onDownload(node)}
        >
          <Download className='size-4' aria-hidden='true' />
          <span>Download</span>
        </Button>
        <Button
          type='button'
          variant='outline'
          size='icon'
          className='size-9 shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive'
          aria-label='Delete item'
          onClick={() => onDelete(node)}
        >
          <Trash2 className='size-4' aria-hidden='true' />
        </Button>
      </div>
    </div>
  )
}

export function FileExplorerApp() {
  const [nodes, setNodes] = useState<FileNode[]>(INITIAL_FILE_NODES)
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list')
  const [query, setQuery] = useState('')
  const [sortField, setSortField] = useState<SortField>('name')
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [inspectedId, setInspectedId] = useState<string | null>(null)

  const [newFolderOpen, setNewFolderOpen] = useState(false)
  const [newFolderName, setNewFolderName] = useState('')
  const [uploadOpen, setUploadOpen] = useState(false)
  const [uploadNameInput, setUploadNameInput] = useState('')
  const [renameNode, setRenameNode] = useState<FileNode | null>(null)
  const [renameValue, setRenameValue] = useState('')

  const fileInputRef = useRef<HTMLInputElement>(null)
  const seqRef = useRef(100)
  const isCompact = useIsCompactViewport()

  const breadcrumbs = useMemo(() => {
    const chain: FileNode[] = []
    let cursorId = currentFolderId
    while (cursorId) {
      const match = nodes.find((n) => n.id === cursorId)
      if (!match) break
      chain.unshift(match)
      cursorId = match.parentId
    }
    return chain
  }, [currentFolderId, nodes])

  const usedBytes = useMemo(() => {
    const currentSum = nodes.reduce((sum, item) => sum + item.sizeBytes, 0)
    return Math.max(
      0,
      BASE_USED_BYTES + (currentSum - INITIAL_TOTAL_NODE_BYTES)
    )
  }, [nodes])

  const usedGb = usedBytes / (1024 * 1024 * 1024)
  const usedPct = Math.min(100, (usedBytes / EXPLORER_CAPACITY_BYTES) * 100)

  const visibleNodes = useMemo(() => {
    const trimmed = query.trim().toLowerCase()
    const base = trimmed
      ? nodes.filter(
          (node) =>
            node.name.toLowerCase().includes(trimmed) ||
            node.owner.name.toLowerCase().includes(trimmed)
        )
      : nodes.filter((node) => node.parentId === currentFolderId)

    return [...base].sort((a, b) => {
      if (a.kind !== b.kind) return a.kind === 'folder' ? -1 : 1
      const cmp =
        sortField === 'name'
          ? a.name.localeCompare(b.name)
          : sortField === 'modified'
            ? a.modifiedTs - b.modifiedTs
            : a.sizeBytes - b.sizeBytes
      return sortDir === 'asc' ? cmp : -cmp
    })
  }, [currentFolderId, nodes, query, sortDir, sortField])

  const inspectedNode = useMemo(
    () => nodes.find((node) => node.id === inspectedId) ?? null,
    [inspectedId, nodes]
  )

  const inspectedLocation = useMemo(() => {
    if (!inspectedNode?.parentId) return 'My files'
    const parent = nodes.find((n) => n.id === inspectedNode.parentId)
    return parent ? `My files / ${parent.name}` : 'My files'
  }, [inspectedNode, nodes])

  const footerSummary = useMemo(() => {
    const countLabel = `${visibleNodes.length} ${visibleNodes.length === 1 ? 'item' : 'items'}`
    if (!currentFolderId && !query.trim()) {
      return `${countLabel} · ${usedGb.toFixed(1)} GB`
    }
    const bytesSum = visibleNodes.reduce((sum, item) => sum + item.sizeBytes, 0)
    return `${countLabel} · ${formatByteSize(bytesSum)}`
  }, [currentFolderId, query, usedGb, visibleNodes])

  const allVisibleSelected =
    visibleNodes.length > 0 &&
    visibleNodes.every((item) => selectedIds.includes(item.id))

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortDir('asc')
    }
  }

  const openFolder = (folderId: string | null) => {
    setCurrentFolderId(folderId)
    setSelectedIds([])
    setQuery('')
  }

  const toggleSelect = (id: string, checked: boolean) => {
    setSelectedIds((prev) =>
      checked
        ? Array.from(new Set([...prev, id]))
        : prev.filter((item) => item !== id)
    )
  }

  const toggleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(visibleNodes.map((item) => item.id))
    } else {
      setSelectedIds([])
    }
  }

  const handleDownloadNode = (node: FileNode) => {
    downloadRawCsv(
      `${node.name}.meta.txt`,
      `Name: ${node.name}\nType: ${getFileTypeLabel(node.kind, node.name)}\nOwner: ${node.owner.name}\nSize: ${node.size}\nModified: ${node.modifiedFull}\n`
    )
    toast.success(`Downloaded "${node.name}" metadata (demo).`)
  }

  const handleDeleteNode = (node: FileNode) => {
    const removeIds =
      node.kind === 'folder'
        ? collectDescendantIds(nodes, node.id)
        : new Set([node.id])
    setNodes((prev) => prev.filter((item) => !removeIds.has(item.id)))
    setSelectedIds((prev) => prev.filter((id) => !removeIds.has(id)))
    if (inspectedId && removeIds.has(inspectedId)) {
      setInspectedId(null)
    }
    toast.info(
      node.kind === 'folder'
        ? `Deleted folder "${node.name}".`
        : `Deleted "${node.name}".`
    )
  }

  const handleBulkDelete = () => {
    const removeIds = new Set<string>()
    for (const id of selectedIds) {
      const target = nodes.find((n) => n.id === id)
      if (!target) continue
      if (target.kind === 'folder') {
        for (const desc of collectDescendantIds(nodes, target.id)) {
          removeIds.add(desc)
        }
      } else {
        removeIds.add(target.id)
      }
    }
    setNodes((prev) => prev.filter((item) => !removeIds.has(item.id)))
    if (inspectedId && removeIds.has(inspectedId)) {
      setInspectedId(null)
    }
    toast.info(`Deleted ${selectedIds.length} selected items.`)
    setSelectedIds([])
  }

  const createFolder = () => {
    const clean = newFolderName.trim()
    if (!clean) return
    const nextId = `fld-${seqRef.current}`
    seqRef.current += 1
    const created: FileNode = {
      id: nextId,
      parentId: currentFolderId,
      name: clean,
      kind: 'folder',
      owner: FILE_OWNERS.you,
      modified: 'Nov 25, 2026',
      modifiedFull: 'Nov 25, 2026, 9:00 AM',
      modifiedTs: Date.now(),
      size: '0 KB',
      sizeBytes: 0,
      shared: false,
    }
    setNodes((prev) => [created, ...prev])
    toast.success(`Created folder "${clean}".`)
    setNewFolderName('')
    setNewFolderOpen(false)
  }

  const appendDemoFile = (name: string, sizeBytes: number) => {
    const clean = name.trim()
    if (!clean) return
    const nextId = `file-${seqRef.current}`
    seqRef.current += 1
    const created: FileNode = {
      id: nextId,
      parentId: currentFolderId,
      name: clean,
      kind: 'file',
      owner: FILE_OWNERS.you,
      modified: 'Nov 25, 2026',
      modifiedFull: 'Nov 25, 2026, 9:05 AM',
      modifiedTs: Date.now(),
      size: formatByteSize(sizeBytes),
      sizeBytes,
      shared: false,
    }
    setNodes((prev) => [created, ...prev])
    setInspectedId(created.id)
    toast.success(`Uploaded "${clean}" (demo).`)
    setUploadNameInput('')
    setUploadOpen(false)
  }

  const handlePickedFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const picked = event.target.files?.[0]
    event.target.value = ''
    if (!picked) return
    appendDemoFile(picked.name, Math.max(1024, picked.size))
  }

  const renderActionsMenu = (node: FileNode) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type='button'
          variant='ghost'
          size='icon'
          className='size-8'
          aria-label={`Actions for ${node.name}`}
          onClick={(e) => e.stopPropagation()}
        >
          <MoreHorizontal className='size-4' aria-hidden='true' />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' onClick={(e) => e.stopPropagation()}>
        {node.kind === 'folder' && (
          <DropdownMenuItem onClick={() => openFolder(node.id)}>
            <FolderOpen className='size-4' />
            Open folder
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={() => setInspectedId(node.id)}>
          <Link2 className='size-4' />
          Inspect details
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => {
            setRenameNode(node)
            setRenameValue(node.name)
          }}
        >
          <Pencil className='size-4' />
          Rename
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleDownloadNode(node)}>
          <Download className='size-4' />
          Download
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant='destructive'
          onClick={() => handleDeleteNode(node)}
        >
          <Trash2 className='size-4' />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <div className='flex flex-wrap items-center justify-between gap-4'>
          <div className='space-y-1'>
            <h1 className='text-lg font-semibold tracking-tight sm:text-xl'>
              Files
            </h1>
            <nav
              aria-label='File path breadcrumb'
              className='flex flex-wrap items-center gap-1 text-xs text-muted-foreground'
            >
              <button
                type='button'
                onClick={() => openFolder(null)}
                className={cn(
                  'rounded px-1 py-0.5 transition-colors hover:text-foreground',
                  currentFolderId === null && 'font-medium text-foreground'
                )}
              >
                My files
              </button>
              {breadcrumbs.map((crumb, index) => {
                const isLast = index === breadcrumbs.length - 1
                return (
                  <Fragment key={crumb.id}>
                    <ChevronRight className='size-3.5' aria-hidden='true' />
                    <button
                      type='button'
                      onClick={() => openFolder(crumb.id)}
                      className={cn(
                        'rounded px-1 py-0.5 transition-colors hover:text-foreground',
                        isLast && 'font-medium text-foreground'
                      )}
                    >
                      {crumb.name}
                    </button>
                  </Fragment>
                )
              })}
            </nav>
          </div>

          <div className='flex flex-wrap items-center gap-3'>
            <div className='hidden w-44 flex-col gap-1.5 md:flex'>
              <div className='flex items-center justify-between text-xs'>
                <span className='text-muted-foreground'>Storage</span>
                <span className='font-medium tabular-nums'>
                  {usedGb.toFixed(1)} GB of 50 GB
                </span>
              </div>
              <Progress
                value={usedPct}
                className='h-1.5'
                aria-label='Workspace storage quota used'
              />
            </div>

            <Button
              type='button'
              variant='outline'
              className='h-9 gap-1.5'
              onClick={() => setNewFolderOpen(true)}
            >
              <FolderPlus className='size-4' aria-hidden='true' />
              <span>New folder</span>
            </Button>

            <Button
              type='button'
              className='h-9 gap-1.5'
              onClick={() => setUploadOpen(true)}
            >
              <Upload className='size-4' aria-hidden='true' />
              <span>Upload</span>
            </Button>
          </div>
        </div>

        <Card className='gap-0 overflow-hidden py-0 shadow-none'>
          <div className='flex min-h-[560px]'>
            <div className='flex min-w-0 flex-1 flex-col'>
              <div className='flex items-center justify-between gap-2 border-b px-4 py-2.5'>
                <div className='relative min-w-0 flex-1'>
                  <Search
                    className='pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground'
                    aria-hidden='true'
                  />
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder='Search all files and folders...'
                    aria-label='Search all files and folders'
                    className='h-8 border-0 bg-transparent ps-9 pe-8 shadow-none focus-visible:ring-0'
                  />
                  {query && (
                    <button
                      type='button'
                      aria-label='Clear file search'
                      onClick={() => setQuery('')}
                      className='absolute end-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:text-foreground'
                    >
                      <X className='size-3.5' aria-hidden='true' />
                    </button>
                  )}
                </div>

                <div className='flex shrink-0 items-center gap-1'>
                  <Button
                    type='button'
                    size='icon'
                    variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                    className='size-8'
                    aria-label='List view'
                    aria-pressed={viewMode === 'list'}
                    onClick={() => setViewMode('list')}
                  >
                    <List className='size-4' aria-hidden='true' />
                  </Button>
                  <Button
                    type='button'
                    size='icon'
                    variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                    className='size-8'
                    aria-label='Grid view'
                    aria-pressed={viewMode === 'grid'}
                    onClick={() => setViewMode('grid')}
                  >
                    <LayoutGrid className='size-4' aria-hidden='true' />
                  </Button>
                </div>
              </div>

              {selectedIds.length > 0 && (
                <div className='flex flex-wrap items-center justify-between gap-2 border-b bg-muted/40 px-4 py-2 text-xs'>
                  <span className='font-medium tabular-nums'>
                    {selectedIds.length} selected
                  </span>
                  <div className='flex items-center gap-2'>
                    <Button
                      type='button'
                      size='sm'
                      variant='outline'
                      className='h-7 text-xs'
                      onClick={() => {
                        const first = nodes.find((n) => n.id === selectedIds[0])
                        if (first) handleDownloadNode(first)
                      }}
                    >
                      Download
                    </Button>
                    <Button
                      type='button'
                      size='sm'
                      variant='destructive'
                      className='h-7 text-xs'
                      onClick={handleBulkDelete}
                    >
                      Delete selected
                    </Button>
                    <Button
                      type='button'
                      size='sm'
                      variant='ghost'
                      className='h-7 text-xs'
                      onClick={() => setSelectedIds([])}
                    >
                      Clear
                    </Button>
                  </div>
                </div>
              )}

              {visibleNodes.length === 0 ? (
                <div className='flex flex-1 items-center justify-center p-8'>
                  <DataState
                    variant={query.trim() ? 'filtered-empty' : 'empty'}
                    title={query.trim() ? 'No matching files' : 'Empty folder'}
                    description={
                      query.trim()
                        ? 'Try another search keyword or clear the filter.'
                        : 'Create a folder or upload files to populate this directory.'
                    }
                    actionLabel={query.trim() ? 'Clear search' : 'New folder'}
                    onAction={
                      query.trim()
                        ? () => setQuery('')
                        : () => setNewFolderOpen(true)
                    }
                  />
                </div>
              ) : viewMode === 'list' ? (
                <div className='overflow-x-auto'>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className='w-10 ps-4'>
                          <Checkbox
                            aria-label='Select all items'
                            checked={allVisibleSelected}
                            onCheckedChange={(checked) =>
                              toggleSelectAll(Boolean(checked))
                            }
                          />
                        </TableHead>
                        <TableHead>
                          <button
                            type='button'
                            onClick={() => toggleSort('name')}
                            className='inline-flex items-center gap-1.5 font-medium text-muted-foreground hover:text-foreground'
                          >
                            <span>Name</span>
                            <SortIcon
                              field='name'
                              activeField={sortField}
                              dir={sortDir}
                            />
                          </button>
                        </TableHead>
                        <TableHead className='hidden sm:table-cell'>
                          Owner
                        </TableHead>
                        <TableHead className='hidden md:table-cell'>
                          <button
                            type='button'
                            onClick={() => toggleSort('modified')}
                            className='inline-flex items-center gap-1.5 font-medium text-muted-foreground hover:text-foreground'
                          >
                            <span>Modified</span>
                            <SortIcon
                              field='modified'
                              activeField={sortField}
                              dir={sortDir}
                            />
                          </button>
                        </TableHead>
                        <TableHead className='hidden sm:table-cell'>
                          <button
                            type='button'
                            onClick={() => toggleSort('size')}
                            className='inline-flex items-center gap-1.5 font-medium text-muted-foreground hover:text-foreground'
                          >
                            <span>Size</span>
                            <SortIcon
                              field='size'
                              activeField={sortField}
                              dir={sortDir}
                            />
                          </button>
                        </TableHead>
                        <TableHead className='w-12 pe-4 text-end'>
                          <span className='sr-only'>Actions</span>
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {visibleNodes.map((node) => {
                        const isSelected = selectedIds.includes(node.id)
                        const isInspected = inspectedId === node.id
                        return (
                          <TableRow
                            key={node.id}
                            data-state={isInspected ? 'selected' : undefined}
                            className={cn(
                              'cursor-pointer',
                              isInspected && 'bg-muted/50'
                            )}
                            onClick={() => setInspectedId(node.id)}
                          >
                            <TableCell
                              className='ps-4'
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Checkbox
                                aria-label={`Select ${node.name}`}
                                checked={isSelected}
                                onCheckedChange={(checked) =>
                                  toggleSelect(node.id, Boolean(checked))
                                }
                              />
                            </TableCell>
                            <TableCell className='max-w-[260px]'>
                              <div className='flex items-center gap-3'>
                                <ExplorerItemBadge
                                  kind={node.kind}
                                  name={node.name}
                                  size='sm'
                                />
                                <button
                                  type='button'
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    if (node.kind === 'folder') {
                                      openFolder(node.id)
                                    } else {
                                      setInspectedId(node.id)
                                    }
                                  }}
                                  className='truncate text-start font-medium hover:text-primary hover:underline'
                                >
                                  {node.name}
                                </button>
                                {node.shared && (
                                  <Users
                                    className='size-3.5 shrink-0 text-muted-foreground'
                                    aria-label='Shared item'
                                  />
                                )}
                              </div>
                            </TableCell>
                            <TableCell className='hidden sm:table-cell'>
                              <div className='flex items-center gap-2'>
                                <Avatar className='size-6'>
                                  <AvatarImage
                                    src={node.owner.avatar}
                                    alt={node.owner.name}
                                  />
                                  <AvatarFallback className='text-xs'>
                                    {node.owner.initials}
                                  </AvatarFallback>
                                </Avatar>
                                <span className='truncate text-muted-foreground'>
                                  {node.owner.name}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell className='hidden text-muted-foreground tabular-nums md:table-cell'>
                              {node.modified}
                            </TableCell>
                            <TableCell className='hidden text-muted-foreground tabular-nums sm:table-cell'>
                              {node.size}
                            </TableCell>
                            <TableCell className='pe-4 text-end'>
                              {renderActionsMenu(node)}
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className='grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3'>
                  {visibleNodes.map((node) => {
                    const isSelected = selectedIds.includes(node.id)
                    const isInspected = inspectedId === node.id
                    return (
                      <div
                        key={node.id}
                        onClick={() => setInspectedId(node.id)}
                        className={cn(
                          'flex cursor-pointer flex-col justify-between gap-3 rounded-lg border p-3.5 transition-colors hover:bg-muted/30',
                          isInspected && 'border-primary/40 bg-muted/40'
                        )}
                      >
                        <div className='flex items-center justify-between gap-2'>
                          <div onClick={(e) => e.stopPropagation()}>
                            <Checkbox
                              aria-label={`Select ${node.name}`}
                              checked={isSelected}
                              onCheckedChange={(checked) =>
                                toggleSelect(node.id, Boolean(checked))
                              }
                            />
                          </div>
                          {renderActionsMenu(node)}
                        </div>

                        <div className='flex items-center gap-3'>
                          <ExplorerItemBadge
                            kind={node.kind}
                            name={node.name}
                            size='md'
                          />
                          <div className='min-w-0 flex-1'>
                            <button
                              type='button'
                              onClick={(e) => {
                                e.stopPropagation()
                                if (node.kind === 'folder') {
                                  openFolder(node.id)
                                } else {
                                  setInspectedId(node.id)
                                }
                              }}
                              className='block max-w-full truncate text-start text-sm font-medium hover:text-primary hover:underline'
                            >
                              {node.name}
                            </button>
                            <p className='text-xs text-muted-foreground tabular-nums'>
                              {node.size} · {node.modified}
                            </p>
                          </div>
                        </div>

                        <div className='flex items-center justify-between gap-2 border-t pt-2.5 text-xs text-muted-foreground'>
                          <div className='flex items-center gap-2'>
                            <Avatar className='size-5'>
                              <AvatarImage
                                src={node.owner.avatar}
                                alt={node.owner.name}
                              />
                              <AvatarFallback className='text-xs'>
                                {node.owner.initials}
                              </AvatarFallback>
                            </Avatar>
                            <span className='truncate'>{node.owner.name}</span>
                          </div>
                          {node.shared && (
                            <Users
                              className='size-3.5 shrink-0'
                              aria-label='Shared item'
                            />
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}

              <div className='mt-auto border-t px-4 py-2.5 text-xs text-muted-foreground tabular-nums'>
                {footerSummary}
              </div>
            </div>

            {!isCompact && inspectedNode && (
              <aside
                aria-label='File details inspector'
                className='flex w-72 shrink-0 flex-col border-s bg-card'
              >
                <InspectorBody
                  node={inspectedNode}
                  locationLabel={inspectedLocation}
                  onClose={() => setInspectedId(null)}
                  onToggleSharing={(id, shared) => {
                    setNodes((prev) =>
                      prev.map((row) =>
                        row.id === id ? { ...row, shared } : row
                      )
                    )
                    toast.success(
                      shared
                        ? 'Link sharing enabled (demo).'
                        : 'Link sharing restricted (demo).'
                    )
                  }}
                  onCopyLink={(node) =>
                    toast.success(`Copied link to "${node.name}" (demo).`)
                  }
                  onDownload={handleDownloadNode}
                  onDelete={handleDeleteNode}
                />
              </aside>
            )}
          </div>
        </Card>
      </Main>

      {isCompact && (
        <Sheet
          open={Boolean(inspectedNode)}
          onOpenChange={(open) => {
            if (!open) setInspectedId(null)
          }}
        >
          <SheetContent
            side='right'
            className='w-80 gap-0 p-0 sm:max-w-sm [&>button]:hidden'
          >
            <SheetTitle className='sr-only'>File details inspector</SheetTitle>
            {inspectedNode && (
              <InspectorBody
                node={inspectedNode}
                locationLabel={inspectedLocation}
                onClose={() => setInspectedId(null)}
                onToggleSharing={(id, shared) => {
                  setNodes((prev) =>
                    prev.map((row) =>
                      row.id === id ? { ...row, shared } : row
                    )
                  )
                  toast.success(
                    shared
                      ? 'Link sharing enabled (demo).'
                      : 'Link sharing restricted (demo).'
                  )
                }}
                onCopyLink={(node) =>
                  toast.success(`Copied link to "${node.name}" (demo).`)
                }
                onDownload={handleDownloadNode}
                onDelete={handleDeleteNode}
              />
            )}
          </SheetContent>
        </Sheet>
      )}

      <Dialog open={newFolderOpen} onOpenChange={setNewFolderOpen}>
        <DialogContent className='sm:max-w-sm'>
          <DialogHeader>
            <DialogTitle>Create new folder</DialogTitle>
            <DialogDescription>
              Create a folder inside{' '}
              {breadcrumbs.length > 0
                ? breadcrumbs[breadcrumbs.length - 1].name
                : 'My files'}
              .
            </DialogDescription>
          </DialogHeader>
          <div className='space-y-1.5'>
            <Label htmlFor='fm-new-folder-input'>Folder name</Label>
            <Input
              id='fm-new-folder-input'
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder='e.g. Brand Assets Q4'
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  createFolder()
                }
              }}
            />
          </div>
          <DialogFooter>
            <Button
              type='button'
              variant='outline'
              onClick={() => setNewFolderOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type='button'
              disabled={!newFolderName.trim()}
              onClick={createFolder}
            >
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent className='sm:max-w-md'>
          <DialogHeader>
            <DialogTitle>Upload file</DialogTitle>
            <DialogDescription>
              Select a local file or enter a demo filename to add here.
            </DialogDescription>
          </DialogHeader>
          <div className='space-y-4'>
            <div className='space-y-1.5'>
              <Label htmlFor='fm-explorer-upload-name'>Demo filename</Label>
              <Input
                id='fm-explorer-upload-name'
                value={uploadNameInput}
                onChange={(e) => setUploadNameInput(e.target.value)}
                placeholder='e.g. Design-handoff-specs.fig'
              />
            </div>

            <div className='flex items-center justify-between rounded-lg border border-dashed p-3 text-xs text-muted-foreground'>
              <span>Or pick a file from your device</span>
              <input
                ref={fileInputRef}
                type='file'
                className='hidden'
                onChange={handlePickedFile}
              />
              <Button
                type='button'
                variant='outline'
                size='sm'
                onClick={() => fileInputRef.current?.click()}
              >
                Browse file
              </Button>
            </div>
          </div>
          <DialogFooter>
            <Button
              type='button'
              variant='outline'
              onClick={() => setUploadOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type='button'
              disabled={!uploadNameInput.trim()}
              onClick={() =>
                appendDemoFile(uploadNameInput, Math.round(3.4 * 1024 * 1024))
              }
            >
              Upload
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(renameNode)}
        onOpenChange={(open) => {
          if (!open) {
            setRenameNode(null)
            setRenameValue('')
          }
        }}
      >
        <DialogContent className='sm:max-w-sm'>
          <DialogHeader>
            <DialogTitle>Rename item</DialogTitle>
            <DialogDescription>
              Update the name for this file or folder.
            </DialogDescription>
          </DialogHeader>
          <div className='space-y-1.5'>
            <Label htmlFor='fm-rename-item-input'>Name</Label>
            <Input
              id='fm-rename-item-input'
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button
              type='button'
              variant='outline'
              onClick={() => setRenameNode(null)}
            >
              Cancel
            </Button>
            <Button
              type='button'
              onClick={() => {
                if (!renameNode || !renameValue.trim()) return
                const nextName = renameValue.trim()
                setNodes((prev) =>
                  prev.map((row) =>
                    row.id === renameNode.id ? { ...row, name: nextName } : row
                  )
                )
                toast.success(`Renamed item to "${nextName}".`)
                setRenameNode(null)
              }}
            >
              Save name
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
