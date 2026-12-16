import { useMemo, useState } from 'react'
import { format } from 'date-fns'
import { Calendar, Filter, Plus, Search, Star, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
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
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { PageHeader } from '@/components/dashboard/page-header'
import { DataState } from '@/components/data-state'
import { DatePicker } from '@/components/date-picker'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  INITIAL_TODOS,
  type KanbanPriority,
  type TodoItem,
  type TodoStatus,
} from './productivity-data'

type RichTodo = TodoItem & {
  notes: string
}

const PRIORITY_STYLE: Record<KanbanPriority, string> = {
  low: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  medium:
    'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400',
  high: 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-400',
}

function parseTodoDueDate(due: string): Date | undefined {
  const clean = due.trim()
  if (!clean) return undefined
  if (clean === 'Today') return new Date(2026, 11, 15)
  if (clean === 'Tomorrow') return new Date(2026, 11, 16)
  const parsedWithYear = Date.parse(`${clean}, 2026`)
  if (!Number.isNaN(parsedWithYear)) return new Date(parsedWithYear)
  const parsedRaw = Date.parse(clean)
  return Number.isNaN(parsedRaw) ? undefined : new Date(parsedRaw)
}

function buildInitialTodos(): RichTodo[] {
  const base: RichTodo[] = INITIAL_TODOS.map((item) => ({
    ...item,
    notes: 'Prepared for sprint verification and responsive QA sign-off.',
  }))

  const extras: RichTodo[] = [
    {
      id: 'td-extra-1',
      title: 'Audit keyboard focus order on checkout drawer',
      status: 'in-progress',
      priority: 'high',
      due: 'Dec 18',
      starred: true,
      notes: 'Verify Escape closes sheet cleanly without console warnings.',
    },
    {
      id: 'td-extra-2',
      title: 'Refresh POS bakery menu studio photography',
      status: 'pending',
      priority: 'medium',
      due: 'Dec 20',
      starred: false,
      notes:
        'Attach high-resolution studio product photos across bakery and coffee items.',
    },
    {
      id: 'td-extra-3',
      title: 'Export CSV revenue report for finance sync',
      status: 'completed',
      priority: 'low',
      due: 'Dec 14',
      starred: false,
      notes: 'Matched Q4 reconciliation totals across active wallets.',
    },
  ]

  return [...base, ...extras]
}

export function TodoListApp() {
  const [todos, setTodos] = useState<RichTodo[]>(buildInitialTodos)
  const [tab, setTab] = useState<'all' | TodoStatus | 'starred'>('all')
  const [priorityFilter, setPriorityFilter] = useState<'all' | KanbanPriority>(
    'all'
  )
  const [search, setSearch] = useState('')
  const [newTitle, setNewTitle] = useState('')
  const [newPriority, setNewPriority] = useState<KanbanPriority>('medium')
  const [editingId, setEditingId] = useState<string | null>(null)

  const editingTodo = useMemo(
    () => todos.find((t) => t.id === editingId) ?? null,
    [todos, editingId]
  )

  const counts = useMemo(
    () => ({
      all: todos.length,
      pending: todos.filter((t) => t.status === 'pending').length,
      inProgress: todos.filter((t) => t.status === 'in-progress').length,
      completed: todos.filter((t) => t.status === 'completed').length,
      starred: todos.filter((t) => t.starred).length,
    }),
    [todos]
  )

  const visibleTodos = useMemo(() => {
    const q = search.trim().toLowerCase()
    return todos.filter((item) => {
      if (tab === 'starred' && !item.starred) return false
      if (tab !== 'all' && tab !== 'starred' && item.status !== tab) {
        return false
      }
      if (priorityFilter !== 'all' && item.priority !== priorityFilter) {
        return false
      }
      if (
        q &&
        !item.title.toLowerCase().includes(q) &&
        !item.notes.toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [todos, tab, priorityFilter, search])

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = newTitle.trim()
    if (!clean) return
    setTodos((prev) => [
      {
        id: `td-${Date.now()}`,
        title: clean,
        status: 'pending',
        priority: newPriority,
        due: 'Dec 24',
        starred: false,
        notes: 'Added via quick task composer.',
      },
      ...prev,
    ])
    setNewTitle('')
    toast.success(`Added task "${clean}".`)
  }

  const updateTodo = (id: string, patch: Partial<RichTodo>) => {
    setTodos((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    )
  }

  return (
    <>
      <AppHeader />

      <Main className='space-y-4'>
        <PageHeader
          title='Todo List'
          description='Manage daily deliverables, track in-progress work, and inspect due dates.'
        />

        <Card className='shadow-none'>
          <CardContent className='space-y-4 pt-5'>
            <form
              onSubmit={handleQuickAdd}
              className='flex flex-col gap-2 sm:flex-row'
            >
              <Input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder='Add a quick task...'
                aria-label='New todo title'
                className='flex-1'
              />
              <div className='flex gap-2'>
                <Select
                  value={newPriority}
                  onValueChange={(v) => setNewPriority(v as KanbanPriority)}
                >
                  <SelectTrigger
                    aria-label='New task priority'
                    className='w-32'
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='low'>Low</SelectItem>
                    <SelectItem value='medium'>Medium</SelectItem>
                    <SelectItem value='high'>High</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  type='submit'
                  disabled={!newTitle.trim()}
                  className='gap-1.5'
                >
                  <Plus className='size-4' aria-hidden='true' />
                  Add
                </Button>
              </div>
            </form>

            <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
              <Tabs
                value={tab}
                onValueChange={(v) =>
                  setTab(v as 'all' | TodoStatus | 'starred')
                }
              >
                <TabsList className='flex h-auto flex-wrap justify-start gap-1'>
                  <TabsTrigger value='all' className='h-8 gap-1.5 text-xs'>
                    All <Badge variant='secondary'>{counts.all}</Badge>
                  </TabsTrigger>
                  <TabsTrigger value='pending' className='h-8 gap-1.5 text-xs'>
                    Pending <Badge variant='secondary'>{counts.pending}</Badge>
                  </TabsTrigger>
                  <TabsTrigger
                    value='in-progress'
                    className='h-8 gap-1.5 text-xs'
                  >
                    In progress{' '}
                    <Badge variant='secondary'>{counts.inProgress}</Badge>
                  </TabsTrigger>
                  <TabsTrigger
                    value='completed'
                    className='h-8 gap-1.5 text-xs'
                  >
                    Completed{' '}
                    <Badge variant='secondary'>{counts.completed}</Badge>
                  </TabsTrigger>
                  <TabsTrigger value='starred' className='h-8 gap-1.5 text-xs'>
                    Starred <Badge variant='secondary'>{counts.starred}</Badge>
                  </TabsTrigger>
                </TabsList>
              </Tabs>

              <div className='flex items-center gap-2'>
                <div className='relative flex-1 sm:w-52'>
                  <Search
                    className='pointer-events-none absolute start-2.5 top-2.5 size-4 text-muted-foreground'
                    aria-hidden='true'
                  />
                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder='Search tasks...'
                    aria-label='Search todo items'
                    className='h-9 ps-8'
                  />
                </div>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      type='button'
                      size='sm'
                      variant='outline'
                      className='h-9 gap-1.5'
                    >
                      <Filter className='size-3.5' aria-hidden='true' />
                      Filters
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className='w-56 space-y-3' align='end'>
                    <div className='space-y-1.5'>
                      <Label className='text-xs'>Priority filter</Label>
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
                    <Button
                      type='button'
                      size='sm'
                      variant='ghost'
                      className='w-full text-xs'
                      onClick={() => {
                        setPriorityFilter('all')
                        setSearch('')
                      }}
                    >
                      Reset
                    </Button>
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            {visibleTodos.length === 0 ? (
              <DataState
                variant='filtered-empty'
                title='No matching todo items'
                description='Adjust tabs, search text, or priority filters.'
                actionLabel='Show all tasks'
                onAction={() => {
                  setTab('all')
                  setPriorityFilter('all')
                  setSearch('')
                }}
              />
            ) : (
              <ul className='divide-y rounded-lg border'>
                {visibleTodos.map((item) => (
                  <li
                    key={item.id}
                    className='flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm'
                  >
                    <div className='flex min-w-0 flex-1 items-center gap-3'>
                      <Checkbox
                        aria-label={`Mark ${item.title} completed`}
                        checked={item.status === 'completed'}
                        onCheckedChange={(checked) =>
                          updateTodo(item.id, {
                            status: checked ? 'completed' : 'pending',
                          })
                        }
                      />
                      <button
                        type='button'
                        onClick={() => setEditingId(item.id)}
                        className={cn(
                          'min-w-0 truncate text-start font-medium hover:text-primary',
                          item.status === 'completed' &&
                            'text-muted-foreground line-through'
                        )}
                      >
                        {item.title}
                      </button>
                    </div>

                    <div className='flex flex-wrap items-center gap-2'>
                      <Select
                        value={item.status}
                        onValueChange={(v) =>
                          updateTodo(item.id, { status: v as TodoStatus })
                        }
                      >
                        <SelectTrigger
                          aria-label={`Status for ${item.title}`}
                          className='h-8 w-32 text-xs'
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value='pending'>Pending</SelectItem>
                          <SelectItem value='in-progress'>
                            In progress
                          </SelectItem>
                          <SelectItem value='completed'>Completed</SelectItem>
                        </SelectContent>
                      </Select>

                      <Badge
                        variant='outline'
                        className={cn(
                          'text-xs capitalize',
                          PRIORITY_STYLE[item.priority]
                        )}
                      >
                        {item.priority}
                      </Badge>

                      <span className='inline-flex items-center gap-1 text-xs text-muted-foreground tabular-nums'>
                        <Calendar className='size-3' aria-hidden='true' />
                        {item.due}
                      </span>

                      <Button
                        type='button'
                        size='icon'
                        variant='ghost'
                        className='size-8'
                        aria-label={`Star ${item.title}`}
                        onClick={() =>
                          updateTodo(item.id, { starred: !item.starred })
                        }
                      >
                        <Star
                          className={cn(
                            'size-3.5',
                            item.starred && 'fill-current text-amber-500'
                          )}
                          aria-hidden='true'
                        />
                      </Button>

                      <Button
                        type='button'
                        size='icon'
                        variant='ghost'
                        className='size-8 text-destructive'
                        aria-label={`Delete ${item.title}`}
                        onClick={() => {
                          setTodos((prev) =>
                            prev.filter((t) => t.id !== item.id)
                          )
                          toast.info(`Deleted "${item.title}".`)
                        }}
                      >
                        <Trash2 className='size-3.5' aria-hidden='true' />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </Main>

      <Sheet
        open={Boolean(editingTodo)}
        onOpenChange={(open) => {
          if (!open) setEditingId(null)
        }}
      >
        <SheetContent className='sm:max-w-md'>
          {editingTodo && (
            <>
              <SheetHeader>
                <SheetTitle>Edit task details</SheetTitle>
                <SheetDescription>
                  Adjust priority, target date, and execution notes.
                </SheetDescription>
              </SheetHeader>
              <div className='space-y-4 py-4'>
                <div className='space-y-1.5'>
                  <Label htmlFor='edit-todo-title'>Title</Label>
                  <Input
                    id='edit-todo-title'
                    value={editingTodo.title}
                    onChange={(e) =>
                      updateTodo(editingTodo.id, { title: e.target.value })
                    }
                  />
                </div>
                <div className='grid grid-cols-2 gap-3'>
                  <div className='space-y-1.5'>
                    <Label>Status</Label>
                    <Select
                      value={editingTodo.status}
                      onValueChange={(v) =>
                        updateTodo(editingTodo.id, { status: v as TodoStatus })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='pending'>Pending</SelectItem>
                        <SelectItem value='in-progress'>In progress</SelectItem>
                        <SelectItem value='completed'>Completed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className='space-y-1.5'>
                    <Label>Priority</Label>
                    <Select
                      value={editingTodo.priority}
                      onValueChange={(v) =>
                        updateTodo(editingTodo.id, {
                          priority: v as KanbanPriority,
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='low'>Low</SelectItem>
                        <SelectItem value='medium'>Medium</SelectItem>
                        <SelectItem value='high'>High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className='space-y-1.5'>
                  <Label>Due date</Label>
                  <div>
                    <DatePicker
                      selected={parseTodoDueDate(editingTodo.due)}
                      disableDate={() => false}
                      onSelect={(date) => {
                        if (date) {
                          updateTodo(editingTodo.id, {
                            due: format(date, 'MMM dd'),
                          })
                        }
                      }}
                      placeholder={editingTodo.due}
                    />
                  </div>
                </div>
                <div className='space-y-1.5'>
                  <Label htmlFor='edit-todo-notes'>Notes</Label>
                  <Textarea
                    id='edit-todo-notes'
                    rows={4}
                    value={editingTodo.notes}
                    onChange={(e) =>
                      updateTodo(editingTodo.id, { notes: e.target.value })
                    }
                  />
                </div>
              </div>
              <SheetFooter>
                <Button
                  type='button'
                  variant='destructive'
                  onClick={() => {
                    const id = editingTodo.id
                    setEditingId(null)
                    setTodos((prev) => prev.filter((t) => t.id !== id))
                    toast.info('Removed todo item.')
                  }}
                >
                  Delete
                </Button>
                <Button
                  type='button'
                  onClick={() => {
                    setEditingId(null)
                    toast.success('Updated task.')
                  }}
                >
                  Save changes
                </Button>
              </SheetFooter>
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  )
}
