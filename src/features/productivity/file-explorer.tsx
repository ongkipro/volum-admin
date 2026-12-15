import { useMemo, useRef, useState } from 'react'
import {
  ArrowUpDown,
  ChevronRight,
  Download,
  Ellipsis,
  FileText,
  Folder,
  FolderPlus,
  LayoutGrid,
  List,
  Pencil,
  Search,
  Trash2,
  Upload,
} from 'lucide-react'
import { toast } from 'sonner'
import { createDummyImage } from '@/lib/dummy-image'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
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
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { PageHeader } from '@/components/dashboard/page-header'
import { DataState } from '@/components/data-state'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import { type ExplorerNode, INITIAL_EXPLORER_NODES } from './productivity-data'

type SortKey = 'name' | 'modified' | 'size'

function parseSizeScore(size?: string) {
  if (!size || size === '—') return 0
  const n = Number.parseFloat(size)
  if (Number.isNaN(n)) return 0
  if (size.toLowerCase().includes('gb')) return n * 1_000_000
  if (size.toLowerCase().includes('mb')) return n * 1_000
  return n
}

export function FileExplorerApp() {
  const [nodes, setNodes] = useState<ExplorerNode[]>(INITIAL_EXPLORER_NODES)
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list')
  const [sortBy, setSortBy] = useState<SortKey>('name')
  const [sortAsc, setSortAsc] = useState(true)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set())

  const [newFolderOpen, setNewFolderOpen] = useState(false)
  const [folderName, setFolderName] = useState('')
  const [previewNode, setPreviewNode] = useState<ExplorerNode | null>(null)
  const [renameNode, setRenameNode] = useState<ExplorerNode | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const uploadRef = useRef<HTMLInputElement>(null)

  const breadcrumbs = useMemo(() => {
    const trail: ExplorerNode[] = []
    let cursor = currentFolderId
    const seen = new Set<string>()
    while (cursor && !seen.has(cursor)) {
      seen.add(cursor)
      const match = nodes.find((n) => n.id === cursor)
      if (!match) break
      trail.unshift(match)
      cursor = match.parentId
    }
    return trail
  }, [nodes, currentFolderId])

  const visibleNodes = useMemo(() => {
    const q = search.trim().toLowerCase()
    const base = q
      ? nodes.filter((n) => n.name.toLowerCase().includes(q))
      : nodes.filter((n) => n.parentId === currentFolderId)

    return [...base].sort((a, b) => {
      if (a.kind !== b.kind) return a.kind === 'folder' ? -1 : 1
      const cmp =
        sortBy === 'name'
          ? a.name.localeCompare(b.name)
          : sortBy === 'modified'
            ? a.modified.localeCompare(b.modified)
            : parseSizeScore(a.size) - parseSizeScore(b.size)
      return sortAsc ? cmp : -cmp
    })
  }, [nodes, currentFolderId, search, sortBy, sortAsc])

  const deleteRecursive = (targetIds: string[]) => {
    setNodes((prev) => {
      const toDelete = new Set(targetIds)
      let grew = true
      while (grew) {
        grew = false
        for (const node of prev) {
          if (
            node.parentId &&
            toDelete.has(node.parentId) &&
            !toDelete.has(node.id)
          ) {
            toDelete.add(node.id)
            grew = true
          }
        }
      }
      return prev.filter((n) => !toDelete.has(n.id))
    })
    setSelectedIds(new Set())
    toast.info('Removed selected explorer entries.')
  }

  const toggleSort = (key: SortKey) => {
    if (sortBy === key) setSortAsc((v) => !v)
    else {
      setSortBy(key)
      setSortAsc(true)
    }
  }

  const renderEntryMenu = (node: ExplorerNode) => (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          type='button'
          size='icon'
          variant='ghost'
          className='size-8 shrink-0'
          aria-label={`Actions for ${node.name}`}
        >
          <Ellipsis className='size-4' />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end'>
        <DropdownMenuItem
          onSelect={() => {
            if (node.kind === 'folder') {
              setCurrentFolderId(node.id)
              setSearch('')
            } else {
              setPreviewNode(node)
            }
          }}
        >
          Open
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() => {
            setRenameNode(node)
            setRenameValue(node.name)
          }}
        >
          <Pencil className='size-4' />
          Rename
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() => toast.success(`Downloaded "${node.name}" (demo).`)}
        >
          <Download className='size-4' />
          Download
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant='destructive'
          onSelect={() => deleteRecursive([node.id])}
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
        <PageHeader
          title='File Explorer'
          description='Browse workspace folders, sort assets, preview documents, and run bulk actions.'
          actions={
            <div className='flex flex-wrap items-center gap-2'>
              <input
                ref={uploadRef}
                type='file'
                className='hidden'
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (!file) return
                  const kb = Math.max(1, Math.round(file.size / 1024))
                  const created: ExplorerNode = {
                    id: `exp-${Date.now()}`,
                    name: file.name,
                    kind: 'file',
                    parentId: currentFolderId,
                    size:
                      kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`,
                    modified: 'Just now',
                  }
                  setNodes((prev) => [created, ...prev])
                  toast.success(`Uploaded "${file.name}".`)
                  e.target.value = ''
                }}
              />
              <Button
                type='button'
                variant='outline'
                size='sm'
                onClick={() => uploadRef.current?.click()}
                className='gap-1.5'
              >
                <Upload className='size-4' aria-hidden='true' />
                Upload
              </Button>
              <Button
                type='button'
                size='sm'
                onClick={() => setNewFolderOpen(true)}
                className='gap-1.5'
              >
                <FolderPlus className='size-4' aria-hidden='true' />
                New folder
              </Button>
            </div>
          }
        />

        <Card className='shadow-none'>
          <CardContent className='space-y-4 pt-5'>
            <div className='flex flex-wrap items-center justify-between gap-3'>
              <nav
                aria-label='Folder breadcrumb'
                className='flex flex-wrap items-center gap-1 text-sm'
              >
                <Button
                  type='button'
                  variant='ghost'
                  size='sm'
                  className='h-7 px-2 font-medium'
                  onClick={() => setCurrentFolderId(null)}
                >
                  Root
                </Button>
                {breadcrumbs.map((crumb) => (
                  <span key={crumb.id} className='flex items-center gap-1'>
                    <ChevronRight
                      className='size-3.5 text-muted-foreground'
                      aria-hidden='true'
                    />
                    <Button
                      type='button'
                      variant='ghost'
                      size='sm'
                      className='h-7 px-2 font-medium'
                      onClick={() => setCurrentFolderId(crumb.id)}
                    >
                      {crumb.name}
                    </Button>
                  </span>
                ))}
              </nav>

              <div className='flex flex-wrap items-center gap-2'>
                <div className='relative w-48 sm:w-56'>
                  <Search
                    className='pointer-events-none absolute start-2.5 top-2.5 size-4 text-muted-foreground'
                    aria-hidden='true'
                  />
                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder='Search files...'
                    aria-label='Search explorer files'
                    className='h-9 ps-8'
                  />
                </div>
                <div className='flex items-center gap-1 rounded-md border p-1'>
                  <Button
                    type='button'
                    size='icon'
                    variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                    className='size-7'
                    aria-label='List view'
                    onClick={() => setViewMode('list')}
                  >
                    <List className='size-4' aria-hidden='true' />
                  </Button>
                  <Button
                    type='button'
                    size='icon'
                    variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                    className='size-7'
                    aria-label='Grid view'
                    onClick={() => setViewMode('grid')}
                  >
                    <LayoutGrid className='size-4' aria-hidden='true' />
                  </Button>
                </div>
              </div>
            </div>

            {selectedIds.size > 0 && (
              <div className='flex flex-wrap items-center justify-between gap-2 rounded-md border bg-muted/40 px-3 py-2 text-xs'>
                <span className='font-medium'>
                  {selectedIds.size} item(s) selected
                </span>
                <div className='flex items-center gap-2'>
                  <Button
                    type='button'
                    size='sm'
                    variant='outline'
                    className='h-7 text-xs'
                    onClick={() =>
                      toast.success(
                        `Prepared ${selectedIds.size} item archive.`
                      )
                    }
                  >
                    <Download className='me-1 size-3.5' />
                    Download
                  </Button>
                  <Button
                    type='button'
                    size='sm'
                    variant='destructive'
                    className='h-7 text-xs'
                    onClick={() => deleteRecursive([...selectedIds])}
                  >
                    <Trash2 className='me-1 size-3.5' />
                    Delete selected
                  </Button>
                </div>
              </div>
            )}

            {visibleNodes.length === 0 ? (
              <DataState
                variant='filtered-empty'
                title='Empty folder view'
                description='Create a folder, upload a file, or return to Root.'
                actionLabel='Go to Root'
                onAction={() => {
                  setCurrentFolderId(null)
                  setSearch('')
                }}
              />
            ) : viewMode === 'list' ? (
              <div className='overflow-x-auto rounded-md border'>
                <Table>
                  <TableHeader>
                    <TableRow className='hover:bg-transparent'>
                      <TableHead className='w-10'>
                        <Checkbox
                          aria-label='Select all files'
                          checked={
                            visibleNodes.length > 0 &&
                            visibleNodes.every((n) => selectedIds.has(n.id))
                          }
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedIds(
                                new Set(visibleNodes.map((n) => n.id))
                              )
                            } else {
                              setSelectedIds(new Set())
                            }
                          }}
                        />
                      </TableHead>
                      <TableHead>
                        <Button
                          type='button'
                          variant='ghost'
                          size='sm'
                          className='-ms-2 h-8 gap-1 px-2 text-xs font-medium'
                          onClick={() => toggleSort('name')}
                        >
                          Name
                          <ArrowUpDown className='size-3.5' />
                        </Button>
                      </TableHead>
                      <TableHead>
                        <Button
                          type='button'
                          variant='ghost'
                          size='sm'
                          className='-ms-2 h-8 gap-1 px-2 text-xs font-medium'
                          onClick={() => toggleSort('modified')}
                        >
                          Modified
                          <ArrowUpDown className='size-3.5' />
                        </Button>
                      </TableHead>
                      <TableHead>
                        <Button
                          type='button'
                          variant='ghost'
                          size='sm'
                          className='-ms-2 h-8 gap-1 px-2 text-xs font-medium'
                          onClick={() => toggleSort('size')}
                        >
                          Size
                          <ArrowUpDown className='size-3.5' />
                        </Button>
                      </TableHead>
                      <TableHead className='w-12 text-end'>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visibleNodes.map((node) => (
                      <TableRow key={node.id}>
                        <TableCell>
                          <Checkbox
                            aria-label={`Select ${node.name}`}
                            checked={selectedIds.has(node.id)}
                            onCheckedChange={(checked) =>
                              setSelectedIds((prev) => {
                                const next = new Set(prev)
                                if (checked) next.add(node.id)
                                else next.delete(node.id)
                                return next
                              })
                            }
                          />
                        </TableCell>
                        <TableCell>
                          <button
                            type='button'
                            onClick={() => {
                              if (node.kind === 'folder') {
                                setCurrentFolderId(node.id)
                                setSearch('')
                              } else {
                                setPreviewNode(node)
                              }
                            }}
                            className='flex items-center gap-2 font-medium hover:text-primary'
                          >
                            {node.kind === 'folder' ? (
                              <Folder
                                className='size-4 text-primary'
                                aria-hidden='true'
                              />
                            ) : (
                              <FileText
                                className='size-4 text-muted-foreground'
                                aria-hidden='true'
                              />
                            )}
                            <span>{node.name}</span>
                          </button>
                        </TableCell>
                        <TableCell className='text-xs text-muted-foreground tabular-nums'>
                          {node.modified}
                        </TableCell>
                        <TableCell className='text-xs text-muted-foreground tabular-nums'>
                          {node.size ?? '—'}
                        </TableCell>
                        <TableCell className='text-end'>
                          {renderEntryMenu(node)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className='grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4'>
                {visibleNodes.map((node) => (
                  <div
                    key={node.id}
                    className='flex flex-col gap-2.5 rounded-lg border bg-card p-3.5 transition-colors hover:border-primary'
                  >
                    <div className='flex items-center justify-between gap-2'>
                      <Checkbox
                        aria-label={`Select ${node.name}`}
                        checked={selectedIds.has(node.id)}
                        onCheckedChange={(checked) =>
                          setSelectedIds((prev) => {
                            const next = new Set(prev)
                            if (checked) next.add(node.id)
                            else next.delete(node.id)
                            return next
                          })
                        }
                      />
                      {renderEntryMenu(node)}
                    </div>
                    <button
                      type='button'
                      onClick={() => {
                        if (node.kind === 'folder') {
                          setCurrentFolderId(node.id)
                          setSearch('')
                        } else {
                          setPreviewNode(node)
                        }
                      }}
                      className='flex flex-col gap-2 text-start'
                    >
                      <div className='flex items-center justify-between gap-2'>
                        {node.kind === 'folder' ? (
                          <Folder className='size-6 text-primary' />
                        ) : (
                          <FileText className='size-6 text-muted-foreground' />
                        )}
                        <Badge variant='outline' className='text-[10px]'>
                          {node.size ?? 'Folder'}
                        </Badge>
                      </div>
                      <div className='truncate text-sm font-semibold'>
                        {node.name}
                      </div>
                      <div className='text-xs text-muted-foreground'>
                        {node.modified}
                      </div>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </Main>

      <Dialog open={newFolderOpen} onOpenChange={setNewFolderOpen}>
        <DialogContent className='sm:max-w-sm'>
          <DialogHeader>
            <DialogTitle>Create folder</DialogTitle>
            <DialogDescription>
              Add a directory inside the active explorer location.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const clean = folderName.trim()
              if (!clean) return
              setNodes((prev) => [
                {
                  id: `fld-${Date.now()}`,
                  name: clean,
                  kind: 'folder',
                  size: '—',
                  parentId: currentFolderId,
                  modified: 'Just now',
                },
                ...prev,
              ])
              setFolderName('')
              setNewFolderOpen(false)
              toast.success(`Created folder "${clean}".`)
            }}
            className='space-y-3'
          >
            <div className='space-y-1.5'>
              <Label htmlFor='new-folder-name'>Folder name</Label>
              <Input
                id='new-folder-name'
                value={folderName}
                onChange={(e) => setFolderName(e.target.value)}
                placeholder='Q1 Assets'
                required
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
              <Button type='submit' disabled={!folderName.trim()}>
                Create
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(renameNode)}
        onOpenChange={(open) => {
          if (!open) setRenameNode(null)
        }}
      >
        <DialogContent className='sm:max-w-sm'>
          <DialogHeader>
            <DialogTitle>Rename entry</DialogTitle>
            <DialogDescription>
              Update the file or folder display name.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const clean = renameValue.trim()
              if (!clean || !renameNode) return
              setNodes((prev) =>
                prev.map((n) =>
                  n.id === renameNode.id ? { ...n, name: clean } : n
                )
              )
              setRenameNode(null)
            }}
            className='space-y-3'
          >
            <Input
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              aria-label='New entry name'
              required
            />
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setRenameNode(null)}
              >
                Cancel
              </Button>
              <Button type='submit'>Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Sheet
        open={Boolean(previewNode)}
        onOpenChange={(open) => {
          if (!open) setPreviewNode(null)
        }}
      >
        <SheetContent className='sm:max-w-md'>
          {previewNode && (
            <>
              <SheetHeader>
                <SheetTitle>{previewNode.name}</SheetTitle>
                <SheetDescription>
                  Modified {previewNode.modified} ·{' '}
                  {previewNode.size ?? 'Workspace asset'}
                </SheetDescription>
              </SheetHeader>
              <div className='space-y-4 py-4'>
                <img
                  src={createDummyImage({
                    title: previewNode.name,
                    subtitle: `${previewNode.size ?? 'Asset'} · ${previewNode.modified}`,
                    variant: 'product',
                    width: 600,
                    height: 360,
                  })}
                  alt={previewNode.name}
                  className='h-48 w-full rounded-lg border object-cover'
                />
              </div>
              <SheetFooter>
                <Button
                  type='button'
                  variant='outline'
                  onClick={() => {
                    toast.success(`Downloaded "${previewNode.name}" (demo).`)
                  }}
                >
                  <Download className='me-1.5 size-4' />
                  Download
                </Button>
                <Button
                  type='button'
                  variant='destructive'
                  onClick={() => {
                    const id = previewNode.id
                    setPreviewNode(null)
                    deleteRecursive([id])
                  }}
                >
                  Delete
                </Button>
              </SheetFooter>
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  )
}
