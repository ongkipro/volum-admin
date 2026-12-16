import { useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  FileText,
  GripVertical,
  MessageSquare,
  Paperclip,
  Pencil,
  Plus,
  Search,
  Send,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'
import { createDummyAvatar, getPhotoAvatar } from '@/lib/dummy-image'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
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
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  INITIAL_KANBAN_COLUMNS,
  INITIAL_KANBAN_ITEMS,
  type KanbanItem,
  type KanbanPriority,
} from './productivity-data'

const PRIORITY_DOT: Record<KanbanPriority, string> = {
  high: 'bg-rose-500',
  medium: 'bg-amber-500',
  low: 'bg-slate-400',
}

const PRIORITY_LABEL: Record<KanbanPriority, string> = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
}

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')
}

function getProgress(subtasks: KanbanItem['subtasks']) {
  if (subtasks.length === 0) return 0
  const done = subtasks.filter((s) => s.done).length
  return Math.round((done / subtasks.length) * 100)
}

function ProgressRing({ percent }: { percent: number }) {
  const radius = 5.5
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference - (percent / 100) * circumference
  const complete = percent === 100

  return (
    <svg className='size-3.5 -rotate-90' viewBox='0 0 14 14' aria-hidden='true'>
      <circle
        cx='7'
        cy='7'
        r={radius}
        fill='none'
        stroke='currentColor'
        strokeWidth='1.75'
        className='text-muted-foreground/25'
      />
      <circle
        cx='7'
        cy='7'
        r={radius}
        fill='none'
        stroke={complete ? '#10b981' : 'currentColor'}
        strokeWidth='1.75'
        strokeDasharray={circumference}
        strokeDashoffset={dashOffset}
        strokeLinecap='round'
        className={complete ? '' : 'text-foreground'}
      />
    </svg>
  )
}

function PriorityPill({ priority }: { priority: KanbanPriority }) {
  return (
    <span className='inline-flex items-center gap-1.5 rounded-md border bg-background px-2 py-0.5 text-xs font-medium text-foreground'>
      <span
        className={cn('size-1.5 rounded-full', PRIORITY_DOT[priority])}
        aria-hidden='true'
      />
      {PRIORITY_LABEL[priority]}
    </span>
  )
}

function AvatarStack({
  people,
  size = 'sm',
}: {
  people: string[]
  size?: 'sm' | 'md'
}) {
  const sizeClass = size === 'sm' ? 'size-6' : 'size-7'
  return (
    <div className='flex -space-x-2'>
      {people.map((person, idx) => (
        <Avatar
          key={person}
          className={cn(sizeClass, 'ring-2 ring-background')}
          title={person}
        >
          <AvatarImage
            src={getPhotoAvatar(person, idx)}
            onError={(e) => {
              const fallback = createDummyAvatar(person, idx)
              if (e.currentTarget.src !== fallback) {
                e.currentTarget.src = fallback
              }
            }}
            alt={`${person} avatar`}
          />
          <AvatarFallback className='text-xs'>
            {getInitials(person)}
          </AvatarFallback>
        </Avatar>
      ))}
    </div>
  )
}

export function KanbanApp() {
  const [columns, setColumns] = useState(INITIAL_KANBAN_COLUMNS)
  const [items, setItems] = useState<KanbanItem[]>(INITIAL_KANBAN_ITEMS)
  const [view, setView] = useState<'board' | 'list' | 'table'>('board')
  const [assignees, setAssignees] = useState<string[]>(() => {
    const unique = new Set(INITIAL_KANBAN_ITEMS.flatMap((i) => i.assignees))
    return [...unique]
  })
  const [selectedAssignee, setSelectedAssignee] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [priorityFilter, setPriorityFilter] = useState<'all' | KanbanPriority>(
    'all'
  )
  const [search, setSearch] = useState('')
  const [draggedCardId, setDraggedCardId] = useState<string | null>(null)
  const [draggedColId, setDraggedColId] = useState<string | null>(null)

  const [addTaskOpen, setAddTaskOpen] = useState(false)
  const [targetColumnId, setTargetColumnId] = useState(
    INITIAL_KANBAN_COLUMNS[0]?.id ?? 'backlog'
  )
  const [newTitle, setNewTitle] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [newAssignee, setNewAssignee] = useState('Emma Johnson')
  const [newPriority, setNewPriority] = useState<KanbanPriority>('medium')
  const [newDue, setNewDue] = useState('Dec 24')

  const [addColOpen, setAddColOpen] = useState(false)
  const [newColTitle, setNewColTitle] = useState('')

  const [assigneeOpen, setAssigneeOpen] = useState(false)
  const [newAssigneeName, setNewAssigneeName] = useState('')

  const [activeCardId, setActiveCardId] = useState<string | null>(null)
  const [editMode, setEditMode] = useState(false)
  const [newSubtaskText, setNewSubtaskText] = useState('')
  const [newCommentText, setNewCommentText] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const activeCard = useMemo(
    () => items.find((c) => c.id === activeCardId) ?? null,
    [items, activeCardId]
  )

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase()
    return items.filter((card) => {
      if (statusFilter !== 'all' && card.columnId !== statusFilter) {
        return false
      }
      if (
        selectedAssignee !== 'all' &&
        !card.assignees.includes(selectedAssignee)
      ) {
        return false
      }
      if (priorityFilter !== 'all' && card.priority !== priorityFilter) {
        return false
      }
      if (
        q &&
        !card.title.toLowerCase().includes(q) &&
        !card.description.toLowerCase().includes(q) &&
        !card.assignees.some((a) => a.toLowerCase().includes(q))
      ) {
        return false
      }
      return true
    })
  }, [items, statusFilter, selectedAssignee, priorityFilter, search])

  const openTaskModal = (columnId?: string) => {
    setTargetColumnId(columnId ?? columns[0]?.id ?? 'backlog')
    setAddTaskOpen(true)
  }

  const moveCard = (cardId: string, direction: -1 | 1) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== cardId) return item
        const idx = columns.findIndex((c) => c.id === item.columnId)
        const nextCol = columns[idx + direction]
        if (!nextCol) return item
        return { ...item, columnId: nextCol.id }
      })
    )
  }

  const moveCardToColumn = (cardId: string, columnId: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === cardId ? { ...item, columnId } : item))
    )
  }

  const moveColumn = (sourceId: string, targetId: string) => {
    if (sourceId === targetId) return
    setColumns((prev) => {
      const from = prev.findIndex((c) => c.id === sourceId)
      const to = prev.findIndex((c) => c.id === targetId)
      if (from === -1 || to === -1) return prev
      const next = [...prev]
      const [moved] = next.splice(from, 1)
      next.splice(to, 0, moved)
      return next
    })
    toast.success('Reordered board column.')
  }

  const shiftColumn = (colId: string, direction: -1 | 1) => {
    setColumns((prev) => {
      const idx = prev.findIndex((c) => c.id === colId)
      const targetIdx = idx + direction
      if (idx === -1 || targetIdx < 0 || targetIdx >= prev.length) return prev
      const next = [...prev]
      const [moved] = next.splice(idx, 1)
      next.splice(targetIdx, 0, moved)
      return next
    })
    toast.success('Reordered board column.')
  }

  const updateActiveCard = (patch: Partial<KanbanItem>) => {
    if (!activeCard) return
    setItems((prev) =>
      prev.map((item) =>
        item.id === activeCard.id ? { ...item, ...patch } : item
      )
    )
  }

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = newTitle.trim()
    if (!clean) return
    const created: KanbanItem = {
      id: `KB-${Date.now()}`,
      columnId: targetColumnId,
      title: clean,
      description:
        newDesc.trim() ||
        'Configure implementation details, QA checklist, and rollout checks.',
      assignees: [newAssignee],
      priority: newPriority,
      due: newDue.trim() || 'Dec 24',
      subtasks: [],
      attachments: [],
      comments: [],
    }
    setItems((prev) => [created, ...prev])
    setNewTitle('')
    setNewDesc('')
    setAddTaskOpen(false)
    toast.success(`Added task "${clean}".`)
  }

  const extraMemberCount = Math.max(13, assignees.length - 3)
  const activeFilterCount =
    (statusFilter !== 'all' ? 1 : 0) +
    (priorityFilter !== 'all' ? 1 : 0) +
    (selectedAssignee !== 'all' ? 1 : 0)

  return (
    <>
      <AppHeader />

      <Main className='space-y-4'>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <h1 className='text-xl font-bold tracking-[-0.02em] sm:text-2xl'>
            Kanban Board
          </h1>

          <div className='flex items-center gap-2.5'>
            <div className='flex items-center -space-x-2'>
              {assignees.slice(0, 3).map((person, idx) => {
                const selected = selectedAssignee === person
                return (
                  <button
                    key={person}
                    type='button'
                    title={person}
                    aria-label={`Filter assignee ${person}`}
                    aria-pressed={selected}
                    onClick={() =>
                      setSelectedAssignee(selected ? 'all' : person)
                    }
                    className={cn(
                      'rounded-full transition-transform hover:z-10 hover:scale-105',
                      selected && 'z-10 ring-2 ring-primary ring-offset-2'
                    )}
                  >
                    <Avatar className='size-7 ring-2 ring-background'>
                      <AvatarImage
                        src={getPhotoAvatar(person, idx)}
                        onError={(e) => {
                          const fallback = createDummyAvatar(person, idx)
                          if (e.currentTarget.src !== fallback) {
                            e.currentTarget.src = fallback
                          }
                        }}
                        alt={`${person} avatar`}
                      />
                      <AvatarFallback className='text-xs'>
                        {getInitials(person)}
                      </AvatarFallback>
                    </Avatar>
                  </button>
                )
              })}
              <span className='z-0 flex size-7 items-center justify-center rounded-full border bg-muted text-xs font-medium text-muted-foreground ring-2 ring-background'>
                +{extraMemberCount}
              </span>
              <Button
                type='button'
                size='icon'
                variant='outline'
                aria-label='Add assignee'
                className='z-10 ms-1 size-8 rounded-full'
                onClick={() => setAssigneeOpen(true)}
              >
                <Plus className='size-3.5' aria-hidden='true' />
              </Button>
            </div>

            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <Button
                  type='button'
                  size='sm'
                  aria-label='Add'
                  className='gap-1.5 rounded-lg px-2.5 sm:px-3'
                >
                  <Plus className='size-4' aria-hidden='true' />
                  <span className='hidden sm:inline'>Add</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end' className='w-40'>
                <DropdownMenuItem onSelect={() => openTaskModal()}>
                  Add task
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setAddColOpen(true)}>
                  Add column
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className='flex flex-wrap items-center justify-between gap-2.5'>
          <Tabs
            value={view}
            onValueChange={(v) => setView(v as 'board' | 'list' | 'table')}
          >
            <TabsList>
              <TabsTrigger value='board' className='h-8'>
                Board
              </TabsTrigger>
              <TabsTrigger value='list' className='h-8'>
                List
              </TabsTrigger>
              <TabsTrigger value='table' className='h-8'>
                Table
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <div className='flex w-full flex-wrap items-center gap-2 sm:w-auto'>
            <div className='relative flex-1 sm:w-64'>
              <Search
                className='pointer-events-none absolute start-2.5 top-2.5 size-4 text-muted-foreground'
                aria-hidden='true'
              />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder='Search tasks...'
                aria-label='Search tasks'
                className='h-9 ps-8'
              />
            </div>

            <Popover>
              <PopoverTrigger asChild>
                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  className='h-9 gap-1.5'
                >
                  <SlidersHorizontal className='size-3.5' aria-hidden='true' />
                  Filters
                  {activeFilterCount > 0 && (
                    <span className='ms-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs text-primary-foreground'>
                      {activeFilterCount}
                    </span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className='w-64 space-y-3' align='end'>
                <div className='space-y-1.5'>
                  <Label className='text-xs'>Status</Label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className='h-8 text-xs'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='all'>All statuses</SelectItem>
                      {columns.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className='space-y-1.5'>
                  <Label className='text-xs'>Priority</Label>
                  <Select
                    value={priorityFilter}
                    onValueChange={(v) =>
                      setPriorityFilter(v as 'all' | KanbanPriority)
                    }
                  >
                    <SelectTrigger className='h-8 text-xs'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='all'>All priorities</SelectItem>
                      <SelectItem value='high'>High</SelectItem>
                      <SelectItem value='medium'>Medium</SelectItem>
                      <SelectItem value='low'>Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className='space-y-1.5'>
                  <Label className='text-xs'>Assignee</Label>
                  <Select
                    value={selectedAssignee}
                    onValueChange={setSelectedAssignee}
                  >
                    <SelectTrigger className='h-8 text-xs'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='all'>All assignees</SelectItem>
                      {assignees.map((person) => (
                        <SelectItem key={person} value={person}>
                          {person}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  type='button'
                  variant='ghost'
                  size='sm'
                  className='w-full text-xs'
                  onClick={() => {
                    setStatusFilter('all')
                    setPriorityFilter('all')
                    setSelectedAssignee('all')
                    setSearch('')
                  }}
                >
                  Reset filters
                </Button>
              </PopoverContent>
            </Popover>
          </div>
        </div>

        {view === 'board' && (
          <div
            className={cn(
              columns.length <= 3
                ? 'grid grid-cols-1 gap-4 xl:grid-cols-3'
                : 'flex gap-4 overflow-x-auto pb-2'
            )}
          >
            {columns.map((col, colIdx) => {
              const colItems = filteredItems.filter(
                (i) => i.columnId === col.id
              )
              return (
                <div
                  key={col.id}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (draggedColId && draggedColId !== col.id) {
                      moveColumn(draggedColId, col.id)
                      setDraggedColId(null)
                      return
                    }
                    if (draggedCardId) {
                      moveCardToColumn(draggedCardId, col.id)
                      setDraggedCardId(null)
                    }
                  }}
                  className={cn(
                    'flex min-w-0 flex-col gap-3 rounded-xl bg-muted/40 p-3',
                    columns.length > 3 && 'w-80 shrink-0'
                  )}
                >
                  <div className='flex items-center justify-between px-1 pt-0.5'>
                    <div className='flex items-center gap-2'>
                      <span className='text-sm font-semibold'>{col.title}</span>
                      <span className='text-xs font-medium text-muted-foreground tabular-nums'>
                        {colItems.length}
                      </span>
                    </div>
                    <div className='flex items-center gap-1'>
                      <Button
                        type='button'
                        size='icon'
                        variant='ghost'
                        draggable
                        title='Drag or use Left/Right arrow keys to reorder column'
                        className='size-8 cursor-grab text-muted-foreground active:cursor-grabbing'
                        aria-label={`Drag column ${col.title}`}
                        onDragStart={(e) => {
                          e.stopPropagation()
                          setDraggedCardId(null)
                          setDraggedColId(col.id)
                          e.dataTransfer.setData(
                            'application/volum-kanban-col',
                            col.id
                          )
                          e.dataTransfer.effectAllowed = 'move'
                        }}
                        onDragEnd={() => setDraggedColId(null)}
                        onKeyDown={(e) => {
                          if (e.key === 'ArrowLeft') {
                            e.preventDefault()
                            shiftColumn(col.id, -1)
                          } else if (e.key === 'ArrowRight') {
                            e.preventDefault()
                            shiftColumn(col.id, 1)
                          }
                        }}
                      >
                        <GripVertical className='size-3.5' aria-hidden='true' />
                      </Button>
                      <Button
                        type='button'
                        size='icon'
                        variant='ghost'
                        className='size-8 text-muted-foreground'
                        aria-label={`New task in ${col.title}`}
                        onClick={() => openTaskModal(col.id)}
                      >
                        <Plus className='size-4' aria-hidden='true' />
                      </Button>
                    </div>
                  </div>

                  <div className='flex flex-col gap-3'>
                    {colItems.length === 0 ? (
                      <div className='rounded-xl border border-dashed bg-background/60 p-4 text-center text-xs text-muted-foreground'>
                        No tasks in {col.title}.
                      </div>
                    ) : (
                      colItems.map((card) => {
                        const pct = getProgress(card.subtasks)
                        return (
                          <div
                            key={card.id}
                            draggable
                            onDragStart={(e) => {
                              e.stopPropagation()
                              setDraggedColId(null)
                              setDraggedCardId(card.id)
                            }}
                            onDragEnd={() => setDraggedCardId(null)}
                            className='group rounded-xl border bg-card p-4 transition-shadow hover:shadow-sm'
                          >
                            <div className='flex items-start justify-between gap-2'>
                              <button
                                type='button'
                                onClick={() => {
                                  setActiveCardId(card.id)
                                  setEditMode(false)
                                }}
                                className='text-start text-sm leading-snug font-semibold hover:text-primary'
                              >
                                {card.title}
                              </button>
                              <div className='flex shrink-0 items-center gap-0.5 opacity-80 transition-opacity group-hover:opacity-100'>
                                <Button
                                  type='button'
                                  size='icon'
                                  variant='ghost'
                                  className='size-8'
                                  disabled={colIdx === 0}
                                  aria-label={`Move ${card.title} left`}
                                  onClick={() => moveCard(card.id, -1)}
                                >
                                  <ArrowLeft
                                    className='size-3.5'
                                    aria-hidden='true'
                                  />
                                </Button>
                                <Button
                                  type='button'
                                  size='icon'
                                  variant='ghost'
                                  className='size-8'
                                  disabled={colIdx === columns.length - 1}
                                  aria-label={`Move ${card.title} right`}
                                  onClick={() => moveCard(card.id, 1)}
                                >
                                  <ArrowRight
                                    className='size-3.5'
                                    aria-hidden='true'
                                  />
                                </Button>
                              </div>
                            </div>

                            <p className='mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground'>
                              {card.description}
                            </p>

                            <div className='mt-3.5 flex items-center justify-between gap-2'>
                              <AvatarStack people={card.assignees} size='sm' />
                              <span className='inline-flex items-center gap-1.5 rounded-full border bg-background px-2 py-0.5 text-xs font-medium tabular-nums'>
                                <ProgressRing percent={pct} />
                                {pct}%
                              </span>
                            </div>

                            <div className='mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground'>
                              <div className='flex items-center gap-2.5'>
                                <PriorityPill priority={card.priority} />
                                <span className='inline-flex items-center gap-1 tabular-nums'>
                                  <Calendar
                                    className='size-3.5'
                                    aria-hidden='true'
                                  />
                                  {card.due}
                                </span>
                              </div>
                              <div className='flex items-center gap-2.5 tabular-nums'>
                                <span className='inline-flex items-center gap-1'>
                                  <Paperclip
                                    className='size-3.5'
                                    aria-hidden='true'
                                  />
                                  {card.attachments.length}
                                </span>
                                <span className='inline-flex items-center gap-1'>
                                  <MessageSquare
                                    className='size-3.5'
                                    aria-hidden='true'
                                  />
                                  {card.comments.length}
                                </span>
                              </div>
                            </div>
                          </div>
                        )
                      })
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {view === 'list' && (
          <div className='overflow-hidden rounded-xl border bg-card'>
            {columns.map((col) => {
              const colItems = filteredItems.filter(
                (i) => i.columnId === col.id
              )
              return (
                <div key={col.id} className='border-b last:border-b-0'>
                  <div className='flex items-center justify-between bg-muted/40 px-4 py-2.5'>
                    <div className='flex items-center gap-2'>
                      <span className='text-sm font-semibold'>{col.title}</span>
                      <span className='text-xs text-muted-foreground tabular-nums'>
                        {colItems.length}
                      </span>
                    </div>
                    <Button
                      type='button'
                      size='icon'
                      variant='ghost'
                      className='size-8'
                      aria-label={`Quick add in ${col.title}`}
                      onClick={() => openTaskModal(col.id)}
                    >
                      <Plus className='size-4' aria-hidden='true' />
                    </Button>
                  </div>
                  <div className='divide-y'>
                    {colItems.length === 0 ? (
                      <div className='px-4 py-3 text-xs text-muted-foreground'>
                        No tasks match the current filters.
                      </div>
                    ) : (
                      colItems.map((card) => {
                        const pct = getProgress(card.subtasks)
                        return (
                          <button
                            key={card.id}
                            type='button'
                            onClick={() => {
                              setActiveCardId(card.id)
                              setEditMode(false)
                            }}
                            className='flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3 text-start transition-colors hover:bg-muted/30'
                          >
                            <div className='flex min-w-0 flex-1 items-start gap-3'>
                              <span
                                className={cn(
                                  'mt-1.5 size-2 shrink-0 rounded-full',
                                  PRIORITY_DOT[card.priority]
                                )}
                                aria-hidden='true'
                              />
                              <div className='min-w-0'>
                                <div className='truncate text-sm font-medium'>
                                  {card.title}
                                </div>
                                <div className='truncate text-xs text-muted-foreground'>
                                  {card.description}
                                </div>
                              </div>
                            </div>
                            <div className='flex items-center gap-4 text-xs text-muted-foreground tabular-nums'>
                              <span className='inline-flex items-center gap-1'>
                                <Calendar
                                  className='size-3.5'
                                  aria-hidden='true'
                                />
                                {card.due}
                              </span>
                              <AvatarStack people={card.assignees} size='sm' />
                              <span className='w-9 text-end font-medium text-foreground'>
                                {pct}%
                              </span>
                            </div>
                          </button>
                        )
                      })
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {view === 'table' && (
          <div className='overflow-x-auto rounded-xl border bg-card'>
            <Table aria-label='Kanban tasks table'>
              <TableHeader>
                <TableRow className='hover:bg-transparent'>
                  <TableHead className='ps-4'>Task</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Assignees</TableHead>
                  <TableHead>Due date</TableHead>
                  <TableHead className='pe-4'>Progress</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredItems.map((card) => {
                  const pct = getProgress(card.subtasks)
                  const colTitle =
                    columns.find((c) => c.id === card.columnId)?.title ??
                    card.columnId
                  return (
                    <TableRow
                      key={card.id}
                      className='cursor-pointer'
                      onClick={() => {
                        setActiveCardId(card.id)
                        setEditMode(false)
                      }}
                    >
                      <TableCell className='ps-4'>
                        <div className='font-medium'>{card.title}</div>
                        <div className='line-clamp-1 text-xs text-muted-foreground'>
                          {card.description}
                        </div>
                      </TableCell>
                      <TableCell className='text-sm'>{colTitle}</TableCell>
                      <TableCell>
                        <PriorityPill priority={card.priority} />
                      </TableCell>
                      <TableCell>
                        <AvatarStack people={card.assignees} size='sm' />
                      </TableCell>
                      <TableCell className='text-sm text-muted-foreground tabular-nums'>
                        {card.due}
                      </TableCell>
                      <TableCell className='min-w-32 pe-4'>
                        <div className='flex items-center gap-2'>
                          <Progress value={pct} className='h-1.5 flex-1' />
                          <span className='w-8 text-end text-xs tabular-nums'>
                            {pct}%
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </Main>

      <Dialog open={addTaskOpen} onOpenChange={setAddTaskOpen}>
        <DialogContent className='sm:max-w-md'>
          <DialogHeader>
            <DialogTitle>Add task</DialogTitle>
            <DialogDescription>
              Create a new sprint card with status, priority, and due date.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateTask} className='space-y-3'>
            <div className='space-y-1.5'>
              <Label htmlFor='kanban-card-title'>Card title</Label>
              <Input
                id='kanban-card-title'
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder='Implement OAuth callback validation'
                required
              />
            </div>
            <div className='space-y-1.5'>
              <Label htmlFor='kanban-card-desc'>Description</Label>
              <Textarea
                id='kanban-card-desc'
                rows={2}
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder='Add scope and acceptance details...'
              />
            </div>
            <div className='grid grid-cols-2 gap-3'>
              <div className='space-y-1.5'>
                <Label>Status</Label>
                <Select
                  value={targetColumnId}
                  onValueChange={setTargetColumnId}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {columns.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className='space-y-1.5'>
                <Label>Priority</Label>
                <Select
                  value={newPriority}
                  onValueChange={(v) => setNewPriority(v as KanbanPriority)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='high'>High</SelectItem>
                    <SelectItem value='medium'>Medium</SelectItem>
                    <SelectItem value='low'>Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className='grid grid-cols-2 gap-3'>
              <div className='space-y-1.5'>
                <Label>Assignee</Label>
                <Select value={newAssignee} onValueChange={setNewAssignee}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {assignees.map((person) => (
                      <SelectItem key={person} value={person}>
                        {person}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className='space-y-1.5'>
                <Label htmlFor='kanban-due'>Due date</Label>
                <Input
                  id='kanban-due'
                  value={newDue}
                  onChange={(e) => setNewDue(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setAddTaskOpen(false)}
              >
                Cancel
              </Button>
              <Button type='submit' disabled={!newTitle.trim()}>
                Create card
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={addColOpen} onOpenChange={setAddColOpen}>
        <DialogContent className='sm:max-w-sm'>
          <DialogHeader>
            <DialogTitle>Add column</DialogTitle>
            <DialogDescription>
              Append a new workflow stage column to the board.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const clean = newColTitle.trim()
              if (!clean) return
              setColumns((prev) => [
                ...prev,
                { id: `col-${Date.now()}`, title: clean },
              ])
              setNewColTitle('')
              setAddColOpen(false)
              toast.success(`Added column "${clean}".`)
            }}
            className='space-y-3'
          >
            <div className='space-y-1.5'>
              <Label htmlFor='kanban-new-col'>Column title</Label>
              <Input
                id='kanban-new-col'
                value={newColTitle}
                onChange={(e) => setNewColTitle(e.target.value)}
                placeholder='QA Review'
                required
              />
            </div>
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setAddColOpen(false)}
              >
                Cancel
              </Button>
              <Button type='submit' disabled={!newColTitle.trim()}>
                Save column
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={assigneeOpen} onOpenChange={setAssigneeOpen}>
        <DialogContent className='sm:max-w-sm'>
          <DialogHeader>
            <DialogTitle>Add assignee</DialogTitle>
            <DialogDescription>
              Add a workspace member to filter or assign tasks.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const clean = newAssigneeName.trim()
              if (!clean) return
              if (!assignees.includes(clean)) {
                setAssignees((prev) => [clean, ...prev])
              }
              setNewAssignee(clean)
              setNewAssigneeName('')
              setAssigneeOpen(false)
              toast.success(`Added ${clean} to board team.`)
            }}
            className='space-y-3'
          >
            <div className='space-y-1.5'>
              <Label htmlFor='kanban-assignee-name'>Full name</Label>
              <Input
                id='kanban-assignee-name'
                value={newAssigneeName}
                onChange={(e) => setNewAssigneeName(e.target.value)}
                placeholder='Elena Myers'
                required
              />
            </div>
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setAssigneeOpen(false)}
              >
                Cancel
              </Button>
              <Button type='submit' disabled={!newAssigneeName.trim()}>
                Save assignee
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Sheet
        open={Boolean(activeCard)}
        onOpenChange={(open) => {
          if (!open) setActiveCardId(null)
        }}
      >
        <SheetContent className='flex flex-col overflow-y-auto sm:max-w-md'>
          {activeCard && (
            <>
              <SheetHeader className='flex flex-row items-center justify-between space-y-0 border-b pb-3'>
                <div>
                  <SheetTitle className='text-base'>Task details</SheetTitle>
                  <SheetDescription className='sr-only'>
                    Details, subtasks, files, and comments for this task
                  </SheetDescription>
                </div>
                <Button
                  type='button'
                  size='icon'
                  variant={editMode ? 'secondary' : 'outline'}
                  className='me-6 size-8'
                  aria-label='Edit task'
                  onClick={() => setEditMode((v) => !v)}
                >
                  <Pencil className='size-3.5' aria-hidden='true' />
                </Button>
              </SheetHeader>

              <div className='flex-1 space-y-5 py-3'>
                <div className='space-y-1.5'>
                  {editMode ? (
                    <>
                      <Input
                        value={activeCard.title}
                        onChange={(e) =>
                          updateActiveCard({ title: e.target.value })
                        }
                        aria-label='Task title'
                        className='font-semibold'
                      />
                      <Textarea
                        rows={2}
                        value={activeCard.description}
                        onChange={(e) =>
                          updateActiveCard({ description: e.target.value })
                        }
                        aria-label='Task description'
                      />
                    </>
                  ) : (
                    <>
                      <h3 className='text-base font-semibold'>
                        {activeCard.title}
                      </h3>
                      <p className='text-xs leading-relaxed text-muted-foreground'>
                        {activeCard.description}
                      </p>
                    </>
                  )}
                </div>

                <div className='space-y-3 text-xs'>
                  <div className='flex items-center justify-between'>
                    <span className='text-muted-foreground'>Status</span>
                    <Select
                      value={activeCard.columnId}
                      onValueChange={(v) => updateActiveCard({ columnId: v })}
                    >
                      <SelectTrigger className='h-8 w-36 text-xs'>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {columns.map((c) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className='flex items-center justify-between'>
                    <span className='text-muted-foreground'>Priority</span>
                    <Select
                      value={activeCard.priority}
                      onValueChange={(v) =>
                        updateActiveCard({ priority: v as KanbanPriority })
                      }
                    >
                      <SelectTrigger className='h-8 w-36 text-xs'>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='high'>High</SelectItem>
                        <SelectItem value='medium'>Medium</SelectItem>
                        <SelectItem value='low'>Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className='flex items-center justify-between'>
                    <span className='text-muted-foreground'>Due date</span>
                    <span className='inline-flex items-center gap-1.5 font-medium'>
                      <Calendar className='size-3.5 text-muted-foreground' />
                      {activeCard.due}, 2026
                    </span>
                  </div>

                  <div className='flex items-center justify-between gap-3'>
                    <span className='text-muted-foreground'>Assignees</span>
                    <div className='flex items-center gap-2'>
                      <AvatarStack people={activeCard.assignees} size='sm' />
                      <span className='max-w-40 truncate text-xs'>
                        {activeCard.assignees.join(', ')}
                      </span>
                    </div>
                  </div>

                  <div className='flex items-center justify-between gap-3'>
                    <span className='text-muted-foreground'>Progress</span>
                    <div className='flex flex-1 items-center justify-end gap-2'>
                      <Progress
                        value={getProgress(activeCard.subtasks)}
                        className='h-1.5 w-24'
                      />
                      <span className='w-8 text-end font-medium tabular-nums'>
                        {getProgress(activeCard.subtasks)}%
                      </span>
                    </div>
                  </div>
                </div>

                <div className='space-y-2.5 border-t pt-4'>
                  <div className='flex items-center justify-between text-xs'>
                    <span className='font-semibold'>
                      Subtasks ({activeCard.subtasks.length})
                    </span>
                    <span className='text-muted-foreground'>
                      {activeCard.subtasks.filter((s) => s.done).length} of{' '}
                      {activeCard.subtasks.length} done
                    </span>
                  </div>
                  <div className='divide-y rounded-lg border'>
                    {activeCard.subtasks.map((st) => (
                      <label
                        key={st.id}
                        className='flex cursor-pointer items-center gap-2.5 px-3 py-2 text-xs'
                      >
                        <Checkbox
                          checked={st.done}
                          onCheckedChange={(v) =>
                            updateActiveCard({
                              subtasks: activeCard.subtasks.map((row) =>
                                row.id === st.id
                                  ? { ...row, done: Boolean(v) }
                                  : row
                              ),
                            })
                          }
                        />
                        <span
                          className={cn(
                            'flex-1',
                            st.done && 'text-muted-foreground line-through'
                          )}
                        >
                          {st.label}
                        </span>
                      </label>
                    ))}
                  </div>
                  <div className='flex gap-2'>
                    <Input
                      value={newSubtaskText}
                      onChange={(e) => setNewSubtaskText(e.target.value)}
                      placeholder='Add a subtask...'
                      aria-label='Add a subtask'
                      className='h-8 text-xs'
                    />
                    <Button
                      type='button'
                      size='icon'
                      variant='outline'
                      className='size-8 shrink-0'
                      aria-label='Add subtask button'
                      onClick={() => {
                        const clean = newSubtaskText.trim()
                        if (!clean) return
                        updateActiveCard({
                          subtasks: [
                            ...activeCard.subtasks,
                            {
                              id: `st-${Date.now()}`,
                              label: clean,
                              done: false,
                            },
                          ],
                        })
                        setNewSubtaskText('')
                      }}
                    >
                      <Plus className='size-3.5' />
                    </Button>
                  </div>
                </div>

                <div className='space-y-2.5 border-t pt-4'>
                  <div className='flex items-center justify-between text-xs'>
                    <span className='inline-flex items-center gap-1.5 font-semibold'>
                      <Paperclip className='size-3.5' aria-hidden='true' />
                      Attachments ({activeCard.attachments.length})
                    </span>
                    <input
                      ref={fileInputRef}
                      type='file'
                      className='hidden'
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (!file) return
                        const kb = Math.max(1, Math.round(file.size / 1024))
                        updateActiveCard({
                          attachments: [
                            ...activeCard.attachments,
                            {
                              id: `at-${Date.now()}`,
                              name: file.name,
                              size: `${kb} KB`,
                            },
                          ],
                        })
                        toast.success(`Attached "${file.name}".`)
                      }}
                    />
                    <Button
                      type='button'
                      variant='outline'
                      size='sm'
                      className='h-8 gap-1 px-2.5 text-xs'
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Plus className='size-3' />
                      Add file
                    </Button>
                  </div>
                  <div className='space-y-1.5'>
                    {activeCard.attachments.map((att) => (
                      <div
                        key={att.id}
                        className='flex items-center gap-2.5 rounded-lg border px-3 py-2 text-xs'
                      >
                        <div className='flex size-7 shrink-0 items-center justify-center rounded bg-muted'>
                          <FileText className='size-3.5 text-muted-foreground' />
                        </div>
                        <div className='min-w-0 flex-1'>
                          <div className='truncate font-medium'>{att.name}</div>
                          <div className='text-xs text-muted-foreground'>
                            {att.size}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className='space-y-2.5 border-t pt-4'>
                  <div className='inline-flex items-center gap-1.5 text-xs font-semibold'>
                    <MessageSquare className='size-3.5' aria-hidden='true' />
                    Comments ({activeCard.comments.length})
                  </div>
                  <div className='flex gap-2'>
                    <Input
                      value={newCommentText}
                      onChange={(e) => setNewCommentText(e.target.value)}
                      placeholder='Write a comment...'
                      aria-label='Write a comment'
                      className='h-8 text-xs'
                    />
                    <Button
                      type='button'
                      size='icon'
                      variant='outline'
                      className='size-8 shrink-0'
                      aria-label='Send comment'
                      onClick={() => {
                        const clean = newCommentText.trim()
                        if (!clean) return
                        updateActiveCard({
                          comments: [
                            ...activeCard.comments,
                            {
                              id: `cm-${Date.now()}`,
                              author: 'Demo Admin',
                              time: 'Just now',
                              text: clean,
                            },
                          ],
                        })
                        setNewCommentText('')
                      }}
                    >
                      <Send className='size-3.5' />
                    </Button>
                  </div>
                  <div className='space-y-2'>
                    {activeCard.comments.map((cm) => (
                      <div
                        key={cm.id}
                        className='space-y-1 rounded-lg border bg-muted/20 p-2.5 text-xs'
                      >
                        <div className='flex items-center justify-between'>
                          <span className='font-semibold'>{cm.author}</span>
                          <span className='text-xs text-muted-foreground'>
                            {cm.time}
                          </span>
                        </div>
                        <p className='text-muted-foreground'>{cm.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <SheetFooter className='border-t pt-3'>
                <Button
                  type='button'
                  variant='destructive'
                  size='sm'
                  onClick={() => {
                    const id = activeCard.id
                    setActiveCardId(null)
                    setItems((prev) => prev.filter((item) => item.id !== id))
                    toast.info('Removed kanban task.')
                  }}
                >
                  <Trash2 className='me-1.5 size-3.5' />
                  Delete
                </Button>
                <Button
                  type='button'
                  size='sm'
                  onClick={() => setActiveCardId(null)}
                >
                  Done
                </Button>
              </SheetFooter>
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  )
}
