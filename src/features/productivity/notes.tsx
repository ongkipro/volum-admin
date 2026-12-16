import { useMemo, useRef, useState } from 'react'
import {
  Archive,
  Bold,
  Image as ImageIcon,
  Italic,
  LayoutGrid,
  Link2,
  List,
  ListChecks,
  Menu,
  Pencil,
  Plus,
  Search,
  SquarePen,
  Strikethrough,
  Tag,
  Trash2,
  Underline,
} from 'lucide-react'
import { toast } from 'sonner'
import { createNoteCoverArtwork } from '@/lib/dummy-image'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Textarea } from '@/components/ui/textarea'
import { DataState } from '@/components/data-state'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  INITIAL_NOTE_LABELS,
  INITIAL_NOTES,
  type NoteItem,
  type NoteLabelColor,
  type NoteLabelDef,
} from './productivity-data'

const DOT_CLASS: Record<NoteLabelColor, string> = {
  pink: 'bg-pink-500',
  purple: 'bg-purple-500',
  emerald: 'bg-emerald-500',
  sky: 'bg-sky-500',
  teal: 'bg-teal-500',
  orange: 'bg-orange-500',
  blue: 'bg-blue-500',
}

const COLOR_OPTIONS: NoteLabelColor[] = [
  'pink',
  'purple',
  'emerald',
  'sky',
  'teal',
  'orange',
  'blue',
]

export function NotesApp() {
  const [notes, setNotes] = useState<NoteItem[]>(INITIAL_NOTES)
  const [labels, setLabels] = useState<NoteLabelDef[]>(INITIAL_NOTE_LABELS)
  const [filterView, setFilterView] = useState<'all' | 'archived' | string>(
    'all'
  )
  const [search, setSearch] = useState('')
  const [viewMode, setViewMode] = useState<'masonry' | 'list'>('masonry')
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const [composerOpen, setComposerOpen] = useState(false)
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null)
  const [draftTitle, setDraftTitle] = useState('')
  const [draftBody, setDraftBody] = useState('')
  const [draftLabels, setDraftLabels] = useState<string[]>(['Personal'])
  const [draftArchived, setDraftArchived] = useState(false)
  const [draftCoverKey, setDraftCoverKey] = useState<
    'laptop' | 'vr' | undefined
  >(undefined)
  const [draftUploadedCover, setDraftUploadedCover] = useState<
    string | undefined
  >(undefined)
  const [draftChecklist, setDraftChecklist] = useState<
    { id: string; text: string; done: boolean }[]
  >([])
  const [newCheckItem, setNewCheckItem] = useState('')
  const coverUploadRef = useRef<HTMLInputElement>(null)

  const [editLabelsOpen, setEditLabelsOpen] = useState(false)
  const [newLabelName, setNewLabelName] = useState('')
  const [newLabelColor, setNewLabelColor] = useState<NoteLabelColor>('blue')

  const labelColorMap = useMemo(() => {
    const map = new Map<string, NoteLabelColor>()
    for (const l of labels) map.set(l.name, l.color)
    return map
  }, [labels])

  const activeCount = useMemo(
    () => notes.filter((n) => !n.archived).length,
    [notes]
  )
  const archivedCount = useMemo(
    () => notes.filter((n) => n.archived).length,
    [notes]
  )

  const visibleNotes = useMemo(() => {
    const q = search.trim().toLowerCase()
    return notes.filter((n) => {
      if (filterView === 'archived') {
        if (!n.archived) return false
      } else {
        if (n.archived) return false
        if (filterView !== 'all' && !n.labels.includes(filterView)) return false
      }
      if (
        q &&
        !n.title.toLowerCase().includes(q) &&
        !n.body.toLowerCase().includes(q) &&
        !n.checklist.some((c) => c.text.toLowerCase().includes(q))
      ) {
        return false
      }
      return true
    })
  }, [notes, filterView, search])

  const openNewComposer = () => {
    setEditingNoteId(null)
    setDraftTitle('')
    setDraftBody('')
    setDraftLabels(
      filterView !== 'all' && filterView !== 'archived'
        ? [filterView]
        : ['Personal']
    )
    setDraftArchived(false)
    setDraftCoverKey(undefined)
    setDraftUploadedCover(undefined)
    setDraftChecklist([])
    setComposerOpen(true)
  }

  const openEditComposer = (note: NoteItem) => {
    setEditingNoteId(note.id)
    setDraftTitle(note.title)
    setDraftBody(note.body)
    setDraftLabels(note.labels)
    setDraftArchived(note.archived)
    setDraftCoverKey(note.coverKey)
    setDraftUploadedCover(note.uploadedCover)
    setDraftChecklist(note.checklist)
    setComposerOpen(true)
  }

  const handleSaveComposer = (e: React.FormEvent) => {
    e.preventDefault()
    const cleanTitle = draftTitle.trim()
    if (!cleanTitle) return

    if (editingNoteId) {
      setNotes((prev) =>
        prev.map((n) =>
          n.id === editingNoteId
            ? {
                ...n,
                title: cleanTitle,
                body: draftBody,
                labels: draftLabels,
                archived: draftArchived,
                coverKey: draftCoverKey,
                uploadedCover: draftUploadedCover,
                checklist: draftChecklist,
              }
            : n
        )
      )
      toast.success(`Updated note "${cleanTitle}".`)
    } else {
      const created: NoteItem = {
        id: `note-${Date.now()}`,
        title: cleanTitle,
        body: draftBody,
        labels: draftLabels.length > 0 ? draftLabels : ['Personal'],
        coverKey: draftCoverKey,
        uploadedCover: draftUploadedCover,
        pinned: false,
        archived: draftArchived,
        checklist: draftChecklist,
      }
      setNotes((prev) => [created, ...prev])
      toast.success(`Added note "${cleanTitle}".`)
    }
    setComposerOpen(false)
  }

  const insertFormatSnippet = (snippet: string) => {
    setDraftBody((prev) => (prev ? `${prev}${snippet}` : snippet.trimStart()))
  }

  const navContent = (
    <div className='space-y-3'>
      <Button
        type='button'
        className='h-10 w-full justify-center gap-2 rounded-lg'
        onClick={() => {
          setMobileNavOpen(false)
          openNewComposer()
        }}
      >
        <SquarePen className='size-4' aria-hidden='true' />
        <span>Add note</span>
      </Button>

      <div className='rounded-xl border bg-card p-2'>
        <div className='space-y-0.5'>
          <button
            type='button'
            onClick={() => {
              setFilterView('all')
              setMobileNavOpen(false)
            }}
            className={cn(
              'flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors',
              filterView === 'all'
                ? 'bg-accent font-medium text-accent-foreground'
                : 'text-foreground/80 hover:bg-muted/60'
            )}
          >
            <span className='flex items-center gap-2.5'>
              <SquarePen className='size-4' aria-hidden='true' />
              <span>Notes</span>
            </span>
            <span className='text-xs text-muted-foreground tabular-nums'>
              {activeCount}
            </span>
          </button>

          <button
            type='button'
            onClick={() => {
              setFilterView('archived')
              setMobileNavOpen(false)
            }}
            className={cn(
              'flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors',
              filterView === 'archived'
                ? 'bg-accent font-medium text-accent-foreground'
                : 'text-foreground/80 hover:bg-muted/60'
            )}
          >
            <span className='flex items-center gap-2.5'>
              <Archive className='size-4' aria-hidden='true' />
              <span>Archive</span>
            </span>
            <span className='text-xs text-muted-foreground tabular-nums'>
              {archivedCount}
            </span>
          </button>

          <button
            type='button'
            onClick={() => {
              setMobileNavOpen(false)
              setEditLabelsOpen(true)
            }}
            className='flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground/80 transition-colors hover:bg-muted/60'
          >
            <Pencil className='size-4' aria-hidden='true' />
            <span>Edit labels</span>
          </button>
        </div>

        <div className='my-2 border-t' />

        <div className='px-3 py-1.5 text-xs font-medium text-muted-foreground'>
          Labels
        </div>

        <div className='space-y-0.5'>
          {labels.map((lbl) => {
            const count = notes.filter(
              (n) => !n.archived && n.labels.includes(lbl.name)
            ).length
            return (
              <button
                key={lbl.name}
                type='button'
                onClick={() => {
                  setFilterView(lbl.name)
                  setMobileNavOpen(false)
                }}
                className={cn(
                  'flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors',
                  filterView === lbl.name
                    ? 'bg-accent font-medium text-accent-foreground'
                    : 'text-foreground/80 hover:bg-muted/60'
                )}
              >
                <span className='flex items-center gap-2.5'>
                  <span
                    className={cn('size-2 rounded-full', DOT_CLASS[lbl.color])}
                    aria-hidden='true'
                  />
                  <span>{lbl.name}</span>
                </span>
                <span className='text-xs text-muted-foreground tabular-nums'>
                  {count}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )

  return (
    <>
      <AppHeader />

      <Main className='py-4'>
        <div className='flex flex-col gap-6 md:flex-row md:items-start'>
          <aside className='hidden w-56 shrink-0 md:block'>{navContent}</aside>

          <div className='min-w-0 flex-1 space-y-4'>
            <div className='flex items-center justify-between gap-2.5'>
              <div className='flex flex-1 items-center gap-2.5'>
                <Button
                  type='button'
                  size='icon'
                  variant='outline'
                  aria-label='Open notes navigation'
                  className='size-10 shrink-0 rounded-lg md:hidden'
                  onClick={() => setMobileNavOpen(true)}
                >
                  <Menu className='size-4' aria-hidden='true' />
                </Button>

                <div className='relative flex-1 sm:max-w-md'>
                  <Search
                    className='pointer-events-none absolute start-3 top-2.5 size-4 text-muted-foreground'
                    aria-hidden='true'
                  />
                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder='Search notes...'
                    aria-label='Search notes'
                    className='h-9 rounded-lg ps-9'
                  />
                </div>
              </div>

              <div className='hidden items-center gap-1 rounded-lg border bg-card p-1 sm:flex'>
                <Button
                  type='button'
                  size='icon'
                  variant={viewMode === 'masonry' ? 'secondary' : 'ghost'}
                  className='size-8'
                  aria-label='Masonry view'
                  onClick={() => setViewMode('masonry')}
                >
                  <LayoutGrid className='size-4' aria-hidden='true' />
                </Button>
                <Button
                  type='button'
                  size='icon'
                  variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                  className='size-8'
                  aria-label='List view'
                  onClick={() => setViewMode('list')}
                >
                  <List className='size-4' aria-hidden='true' />
                </Button>
              </div>

              <Button
                type='button'
                size='icon'
                aria-label='Add note'
                className='size-10 shrink-0 rounded-lg md:hidden'
                onClick={openNewComposer}
              >
                <SquarePen className='size-4' aria-hidden='true' />
              </Button>
            </div>

            {visibleNotes.length === 0 ? (
              <DataState
                variant='filtered-empty'
                title='No matching notes'
                description='Try switching labels or adding a new workspace note.'
                actionLabel='Show all notes'
                onAction={() => {
                  setSearch('')
                  setFilterView('all')
                }}
              />
            ) : (
              <div
                className={cn(
                  viewMode === 'masonry'
                    ? 'columns-1 gap-4 sm:columns-2 lg:columns-3 xl:columns-4'
                    : 'max-w-3xl space-y-3'
                )}
              >
                {visibleNotes.map((note) => {
                  const coverSrc =
                    note.uploadedCover ??
                    (note.coverKey
                      ? `/images/notes/${note.coverKey}.jpg`
                      : undefined)
                  return (
                    <article
                      key={note.id}
                      onClick={() => openEditComposer(note)}
                      className={cn(
                        'mb-4 cursor-pointer break-inside-avoid overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-sm',
                        viewMode === 'list' && 'mb-0'
                      )}
                    >
                      {coverSrc && (
                        <img
                          src={coverSrc}
                          onError={(e) => {
                            if (!note.coverKey) return
                            const fallback = createNoteCoverArtwork(
                              note.coverKey
                            )
                            if (e.currentTarget.src !== fallback) {
                              e.currentTarget.src = fallback
                            }
                          }}
                          alt={note.title}
                          className='aspect-[4/3] w-full border-b object-cover'
                        />
                      )}

                      <div className='space-y-3 p-4'>
                        <h3 className='text-base leading-snug font-semibold'>
                          {note.title}
                        </h3>

                        {note.body && (
                          <p className='text-sm leading-relaxed whitespace-pre-line text-muted-foreground'>
                            {note.body}
                          </p>
                        )}

                        {note.checklist.length > 0 && (
                          <div
                            className='space-y-2'
                            onClick={(e) => e.stopPropagation()}
                          >
                            {note.checklist.map((item) => (
                              <label
                                key={item.id}
                                className='flex cursor-pointer items-center gap-2.5 text-sm'
                              >
                                <Checkbox
                                  checked={item.done}
                                  onCheckedChange={(checked) =>
                                    setNotes((prev) =>
                                      prev.map((n) =>
                                        n.id === note.id
                                          ? {
                                              ...n,
                                              checklist: n.checklist.map((c) =>
                                                c.id === item.id
                                                  ? {
                                                      ...c,
                                                      done: Boolean(checked),
                                                    }
                                                  : c
                                              ),
                                            }
                                          : n
                                      )
                                    )
                                  }
                                />
                                <span
                                  className={cn(
                                    item.done &&
                                      'text-muted-foreground line-through'
                                  )}
                                >
                                  {item.text}
                                </span>
                              </label>
                            ))}
                          </div>
                        )}

                        {note.labels.length > 0 && (
                          <div className='flex flex-wrap gap-1.5 pt-0.5'>
                            {note.labels.map((lblName) => {
                              const c = labelColorMap.get(lblName) ?? 'blue'
                              return (
                                <span
                                  key={lblName}
                                  className='inline-flex items-center gap-1.5 rounded-md border bg-background px-2 py-0.5 text-xs font-medium'
                                >
                                  <span
                                    className={cn(
                                      'size-1.5 rounded-full',
                                      DOT_CLASS[c]
                                    )}
                                    aria-hidden='true'
                                  />
                                  {lblName}
                                </span>
                              )
                            })}
                          </div>
                        )}
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </Main>

      <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <SheetContent side='left' className='w-72 p-4'>
          <SheetHeader className='mb-3'>
            <SheetTitle>Notes navigation</SheetTitle>
            <SheetDescription className='sr-only'>
              Switch between Notes, Archive, and colored Labels.
            </SheetDescription>
          </SheetHeader>
          {navContent}
        </SheetContent>
      </Sheet>

      <Dialog open={composerOpen} onOpenChange={setComposerOpen}>
        <DialogContent className='sm:max-w-xl'>
          <DialogHeader className='sr-only'>
            <DialogTitle>
              {editingNoteId ? 'Edit note' : 'Add note'}
            </DialogTitle>
            <DialogDescription>
              Compose or update a rich note with formatting, labels, checklists,
              and cover images.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveComposer} className='space-y-3'>
            <Input
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              placeholder='Title'
              aria-label='Title'
              className='border-0 px-0 text-lg font-semibold shadow-none focus-visible:ring-0'
              required
            />

            {(draftUploadedCover || draftCoverKey) && (
              <div className='relative overflow-hidden rounded-lg border'>
                <img
                  src={
                    draftUploadedCover ??
                    (draftCoverKey
                      ? `/images/notes/${draftCoverKey}.jpg`
                      : undefined)
                  }
                  onError={(e) => {
                    if (!draftCoverKey) return
                    const fallback = createNoteCoverArtwork(draftCoverKey)
                    if (e.currentTarget.src !== fallback) {
                      e.currentTarget.src = fallback
                    }
                  }}
                  alt='Selected note cover'
                  className='h-36 w-full object-cover'
                />
                <Button
                  type='button'
                  size='sm'
                  variant='secondary'
                  className='absolute end-2 top-2 h-7 text-xs'
                  onClick={() => {
                    setDraftCoverKey(undefined)
                    setDraftUploadedCover(undefined)
                  }}
                >
                  Remove cover
                </Button>
              </div>
            )}

            <div className='overflow-hidden rounded-xl border'>
              <div className='flex flex-wrap items-center gap-0.5 border-b bg-muted/20 px-2 py-1.5'>
                <Button
                  type='button'
                  size='icon'
                  variant='ghost'
                  className='size-7'
                  aria-label='Bold text'
                  onClick={() => insertFormatSnippet(' **bold**')}
                >
                  <Bold className='size-3.5' />
                </Button>
                <Button
                  type='button'
                  size='icon'
                  variant='ghost'
                  className='size-7'
                  aria-label='Italic text'
                  onClick={() => insertFormatSnippet(' *italic*')}
                >
                  <Italic className='size-3.5' />
                </Button>
                <Button
                  type='button'
                  size='icon'
                  variant='ghost'
                  className='size-7'
                  aria-label='Underline text'
                  onClick={() => insertFormatSnippet(' __underline__')}
                >
                  <Underline className='size-3.5' />
                </Button>
                <Button
                  type='button'
                  size='icon'
                  variant='ghost'
                  className='size-7'
                  aria-label='Strikethrough text'
                  onClick={() => insertFormatSnippet(' ~~strike~~')}
                >
                  <Strikethrough className='size-3.5' />
                </Button>
                <Button
                  type='button'
                  size='sm'
                  variant='ghost'
                  className='h-7 gap-1 px-2 text-xs'
                  onClick={() => insertFormatSnippet(' https://volum.dev')}
                >
                  <Link2 className='size-3.5' />
                  Link
                </Button>
                <Button
                  type='button'
                  size='icon'
                  variant='ghost'
                  className='size-7'
                  aria-label='Bullet list'
                  onClick={() => insertFormatSnippet('\n- ')}
                >
                  <List className='size-3.5' />
                </Button>
                <Button
                  type='button'
                  size='icon'
                  variant='ghost'
                  className='size-7'
                  aria-label='Add checklist row'
                  onClick={() =>
                    setDraftChecklist((prev) => [
                      ...prev,
                      {
                        id: `nc-${Date.now()}`,
                        text: 'New checklist item',
                        done: false,
                      },
                    ])
                  }
                >
                  <ListChecks className='size-3.5' />
                </Button>
              </div>

              <Textarea
                value={draftBody}
                onChange={(e) => setDraftBody(e.target.value)}
                placeholder='Enter note description...'
                aria-label='Note description'
                rows={6}
                className='resize-none border-0 shadow-none focus-visible:ring-0'
              />

              {draftChecklist.length > 0 && (
                <div className='space-y-2 border-t bg-muted/10 p-3'>
                  {draftChecklist.map((chk) => (
                    <div key={chk.id} className='flex items-center gap-2'>
                      <Checkbox
                        checked={chk.done}
                        onCheckedChange={(v) =>
                          setDraftChecklist((prev) =>
                            prev.map((row) =>
                              row.id === chk.id
                                ? { ...row, done: Boolean(v) }
                                : row
                            )
                          )
                        }
                      />
                      <Input
                        value={chk.text}
                        onChange={(e) =>
                          setDraftChecklist((prev) =>
                            prev.map((row) =>
                              row.id === chk.id
                                ? { ...row, text: e.target.value }
                                : row
                            )
                          )
                        }
                        className='h-7 text-xs'
                      />
                      <Button
                        type='button'
                        size='icon'
                        variant='ghost'
                        className='size-7 text-destructive'
                        onClick={() =>
                          setDraftChecklist((prev) =>
                            prev.filter((row) => row.id !== chk.id)
                          )
                        }
                      >
                        <Trash2 className='size-3.5' />
                      </Button>
                    </div>
                  ))}
                  <div className='flex gap-2 pt-1'>
                    <Input
                      value={newCheckItem}
                      onChange={(e) => setNewCheckItem(e.target.value)}
                      placeholder='Add checklist item...'
                      className='h-7 text-xs'
                    />
                    <Button
                      type='button'
                      size='sm'
                      variant='outline'
                      className='h-7 text-xs'
                      onClick={() => {
                        const clean = newCheckItem.trim()
                        if (!clean) return
                        setDraftChecklist((prev) => [
                          ...prev,
                          { id: `nc-${Date.now()}`, text: clean, done: false },
                        ])
                        setNewCheckItem('')
                      }}
                    >
                      Add item
                    </Button>
                  </div>
                </div>
              )}
            </div>

            <div className='flex items-center justify-between pt-1'>
              <div className='flex items-center gap-1'>
                <input
                  ref={coverUploadRef}
                  type='file'
                  accept='image/*'
                  className='hidden'
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    setDraftUploadedCover(URL.createObjectURL(file))
                  }}
                />
                <Button
                  type='button'
                  size='icon'
                  variant='ghost'
                  className='size-8'
                  aria-label='Attach note image'
                  onClick={() => coverUploadRef.current?.click()}
                >
                  <ImageIcon className='size-4' aria-hidden='true' />
                </Button>

                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      type='button'
                      size='icon'
                      variant='ghost'
                      className='size-8'
                      aria-label='Select note labels'
                    >
                      <Tag className='size-4' aria-hidden='true' />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className='w-52 space-y-2' align='start'>
                    <div className='text-xs font-semibold'>Assign labels</div>
                    {labels.map((lbl) => (
                      <label
                        key={lbl.name}
                        className='flex cursor-pointer items-center gap-2 text-xs'
                      >
                        <Checkbox
                          checked={draftLabels.includes(lbl.name)}
                          onCheckedChange={(checked) =>
                            setDraftLabels((prev) =>
                              checked
                                ? [...prev, lbl.name]
                                : prev.filter((item) => item !== lbl.name)
                            )
                          }
                        />
                        <span
                          className={cn(
                            'size-2 rounded-full',
                            DOT_CLASS[lbl.color]
                          )}
                        />
                        <span>{lbl.name}</span>
                      </label>
                    ))}
                  </PopoverContent>
                </Popover>

                <Button
                  type='button'
                  size='icon'
                  variant={draftArchived ? 'secondary' : 'ghost'}
                  className='size-8'
                  aria-label='Toggle archive'
                  onClick={() => setDraftArchived((v) => !v)}
                >
                  <Archive className='size-4' aria-hidden='true' />
                </Button>

                {editingNoteId && (
                  <Button
                    type='button'
                    size='icon'
                    variant='ghost'
                    className='size-8 text-destructive'
                    aria-label='Delete note'
                    onClick={() => {
                      setNotes((prev) =>
                        prev.filter((n) => n.id !== editingNoteId)
                      )
                      setComposerOpen(false)
                      toast.info('Deleted note.')
                    }}
                  >
                    <Trash2 className='size-4' aria-hidden='true' />
                  </Button>
                )}
              </div>

              <Button type='submit' size='sm' disabled={!draftTitle.trim()}>
                {editingNoteId ? 'Save note' : 'Add note'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={editLabelsOpen} onOpenChange={setEditLabelsOpen}>
        <DialogContent className='sm:max-w-sm'>
          <DialogHeader>
            <DialogTitle>Edit labels</DialogTitle>
            <DialogDescription>
              Create, colorize, or remove labels applied to workspace notes.
            </DialogDescription>
          </DialogHeader>
          <div className='space-y-3'>
            <div className='space-y-1.5'>
              {labels.map((lbl) => {
                const count = notes.filter((n) =>
                  n.labels.includes(lbl.name)
                ).length
                return (
                  <div
                    key={lbl.name}
                    className='flex items-center justify-between rounded-lg border px-3 py-2 text-sm'
                  >
                    <span className='flex items-center gap-2'>
                      <span
                        className={cn(
                          'size-2.5 rounded-full',
                          DOT_CLASS[lbl.color]
                        )}
                      />
                      <span>{lbl.name}</span>
                      <span className='text-xs text-muted-foreground tabular-nums'>
                        ({count})
                      </span>
                    </span>
                    {labels.length > 1 && (
                      <Button
                        type='button'
                        size='icon'
                        variant='ghost'
                        className='size-7 text-destructive'
                        aria-label={`Remove label ${lbl.name}`}
                        onClick={() => {
                          setLabels((prev) =>
                            prev.filter((item) => item.name !== lbl.name)
                          )
                          if (filterView === lbl.name) setFilterView('all')
                        }}
                      >
                        <Trash2 className='size-3.5' />
                      </Button>
                    )}
                  </div>
                )
              })}
            </div>

            <div className='space-y-2 border-t pt-3'>
              <div className='text-xs font-medium'>Add New Label</div>
              <div className='flex gap-2'>
                <Input
                  value={newLabelName}
                  onChange={(e) => setNewLabelName(e.target.value)}
                  placeholder='Add New Label'
                  aria-label='Add New Label'
                  className='h-8 text-xs'
                />
                <Button
                  type='button'
                  size='sm'
                  className='h-8 gap-1'
                  onClick={() => {
                    const clean = newLabelName.trim()
                    if (
                      !clean ||
                      labels.some(
                        (l) => l.name.toLowerCase() === clean.toLowerCase()
                      )
                    ) {
                      return
                    }
                    setLabels((prev) => [
                      ...prev,
                      { name: clean, color: newLabelColor },
                    ])
                    setNewLabelName('')
                  }}
                >
                  <Plus className='size-3.5' />
                  Add
                </Button>
              </div>
              <div className='flex items-center gap-2 pt-1'>
                <span className='text-xs text-muted-foreground'>
                  Select color:
                </span>
                {COLOR_OPTIONS.map((c) => (
                  <button
                    key={c}
                    type='button'
                    aria-label={`Select color ${c}`}
                    onClick={() => setNewLabelColor(c)}
                    className={cn(
                      'size-4 rounded-full transition-transform',
                      DOT_CLASS[c],
                      newLabelColor === c &&
                        'scale-110 ring-2 ring-primary ring-offset-2'
                    )}
                  />
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              type='button'
              variant='outline'
              size='sm'
              onClick={() => setEditLabelsOpen(false)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
