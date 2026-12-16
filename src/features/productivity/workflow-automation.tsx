import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type DragEvent as ReactDragEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import {
  ChevronDown,
  ChevronRight,
  Clock,
  FileText,
  GitBranch,
  Hash,
  LayoutGrid,
  Mail,
  Maximize2,
  Minus,
  Play,
  Plus,
  Search,
  Send,
  Square,
  Sparkles,
  Star,
  Table2,
  Timer,
  Trash2,
  Webhook,
  X,
  Zap,
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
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
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  INITIAL_WORKFLOW_EDGES,
  INITIAL_WORKFLOW_NODES,
  WORKFLOW_PALETTE,
  type WorkflowBrand,
  type WorkflowEdge,
  type WorkflowNode,
  type WorkflowPaletteItem,
  type WorkflowStepCategory,
  type WorkflowStepConfig,
} from './productivity-data'

const COMPACT_WORKFLOW_QUERY = '(max-width: 1023px)'
const NODE_WIDTH = 264
const MIN_ZOOM = 0.5
const MAX_ZOOM = 1.6

const CURRENCY_SYMBOL: Record<'USD' | 'EUR' | 'GBP', string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
}

function subscribeCompactWorkflow(callback: () => void) {
  if (typeof window === 'undefined') return () => {}
  const mql = window.matchMedia(COMPACT_WORKFLOW_QUERY)
  mql.addEventListener('change', callback)
  return () => mql.removeEventListener('change', callback)
}

function getIsCompactWorkflow() {
  if (typeof window === 'undefined') return false
  return window.matchMedia(COMPACT_WORKFLOW_QUERY).matches
}

function useIsCompactWorkflow() {
  return useSyncExternalStore(
    subscribeCompactWorkflow,
    getIsCompactWorkflow,
    () => false
  )
}

function getNodeHeight(node: WorkflowNode) {
  return node.description ? 112 : 74
}

function getAnchorPoint(
  node: WorkflowNode,
  handle: 'top' | 'bottom' | 'left' | 'right'
) {
  const height = getNodeHeight(node)
  switch (handle) {
    case 'top':
      return { x: node.x + NODE_WIDTH / 2, y: node.y }
    case 'bottom':
      return { x: node.x + NODE_WIDTH / 2, y: node.y + height }
    case 'left':
      return { x: node.x, y: node.y + height / 2 }
    case 'right':
      return { x: node.x + NODE_WIDTH, y: node.y + height / 2 }
  }
}

function buildEdgePath(
  source: WorkflowNode,
  target: WorkflowNode,
  edge: WorkflowEdge
) {
  const p1 = getAnchorPoint(source, edge.sourceHandle)
  const p2 = getAnchorPoint(target, edge.targetHandle)

  if (edge.sourceHandle === 'right' && edge.targetHandle === 'left') {
    const dx = Math.max(48, Math.abs(p2.x - p1.x) * 0.5)
    return `M ${p1.x} ${p1.y} C ${p1.x + dx} ${p1.y}, ${p2.x - dx} ${p2.y}, ${p2.x} ${p2.y}`
  }

  const dy = Math.max(40, Math.abs(p2.y - p1.y) * 0.5)
  return `M ${p1.x} ${p1.y} C ${p1.x} ${p1.y + dy}, ${p2.x} ${p2.y - dy}, ${p2.x} ${p2.y}`
}

function buildRunOrder(nodes: WorkflowNode[], edges: WorkflowEdge[]) {
  if (nodes.length === 0) return []
  const adj = new Map<string, string[]>()
  const inDegree = new Map<string, number>()

  for (const node of nodes) {
    adj.set(node.id, [])
    inDegree.set(node.id, 0)
  }
  for (const edge of edges) {
    adj.get(edge.source)?.push(edge.target)
    inDegree.set(edge.target, (inDegree.get(edge.target) ?? 0) + 1)
  }

  const queue = nodes
    .filter((n) => (inDegree.get(n.id) ?? 0) === 0)
    .map((n) => n.id)
  if (queue.length === 0) queue.push(nodes[0].id)

  const order: string[] = []
  const visited = new Set<string>()
  while (queue.length > 0) {
    const id = queue.shift()!
    if (visited.has(id)) continue
    visited.add(id)
    order.push(id)
    for (const next of adj.get(id) ?? []) {
      if (!visited.has(next)) queue.push(next)
    }
  }
  for (const node of nodes) {
    if (!visited.has(node.id)) order.push(node.id)
  }
  return order
}

function BrandBadge({
  brand,
  category,
  size = 'md',
}: {
  brand: WorkflowBrand
  category: WorkflowStepCategory
  size?: 'sm' | 'md'
}) {
  const sizeClass =
    size === 'sm' ? 'size-7 rounded-md text-xs' : 'size-8 rounded-lg text-xs'

  switch (brand) {
    case 'stripe':
      return (
        <span
          className={cn(
            'flex shrink-0 items-center justify-center bg-[#635BFF] font-semibold text-white',
            sizeClass
          )}
          aria-hidden='true'
        >
          S
        </span>
      )
    case 'hubspot':
      return (
        <span
          className={cn(
            'flex shrink-0 items-center justify-center bg-orange-600 font-semibold text-white',
            sizeClass
          )}
          aria-hidden='true'
        >
          HS
        </span>
      )
    case 'slack':
      return (
        <span
          className={cn(
            'flex shrink-0 items-center justify-center bg-[#4A154B] text-white',
            sizeClass
          )}
          aria-hidden='true'
        >
          <Hash className='size-4' />
        </span>
      )
    case 'sheets':
      return (
        <span
          className={cn(
            'flex shrink-0 items-center justify-center bg-emerald-600 text-white',
            sizeClass
          )}
          aria-hidden='true'
        >
          <Table2 className='size-4' />
        </span>
      )
    case 'chatgpt':
      return (
        <span
          className={cn(
            'flex shrink-0 items-center justify-center bg-emerald-700 text-white',
            sizeClass
          )}
          aria-hidden='true'
        >
          <Sparkles className='size-4' />
        </span>
      )
    case 'webhook':
      return (
        <span
          className={cn(
            'flex shrink-0 items-center justify-center bg-orange-500 text-white',
            sizeClass
          )}
          aria-hidden='true'
        >
          <Webhook className='size-4' />
        </span>
      )
    case 'schedule':
      return (
        <span
          className={cn(
            'flex shrink-0 items-center justify-center bg-blue-500 text-white',
            sizeClass
          )}
          aria-hidden='true'
        >
          <Clock className='size-4' />
        </span>
      )
    case 'form':
      return (
        <span
          className={cn(
            'flex shrink-0 items-center justify-center bg-indigo-600 text-white',
            sizeClass
          )}
          aria-hidden='true'
        >
          <FileText className='size-4' />
        </span>
      )
    case 'email':
      return (
        <span
          className={cn(
            'flex shrink-0 items-center justify-center text-white',
            category === 'trigger' ? 'bg-sky-500' : 'bg-rose-500',
            sizeClass
          )}
          aria-hidden='true'
        >
          {category === 'trigger' ? (
            <Mail className='size-4' />
          ) : (
            <Send className='size-4' />
          )}
        </span>
      )
    case 'delay':
      return (
        <span
          className={cn(
            'flex shrink-0 items-center justify-center bg-slate-600 text-white',
            sizeClass
          )}
          aria-hidden='true'
        >
          <Timer className='size-4' />
        </span>
      )
  }
}

function PaletteRow({
  item,
  favorite,
  onToggleFavorite,
  onSelect,
}: {
  item: WorkflowPaletteItem
  favorite: boolean
  onToggleFavorite: (paletteId: string) => void
  onSelect: (item: WorkflowPaletteItem) => void
}) {
  const handleDragStart = (event: ReactDragEvent<HTMLButtonElement>) => {
    event.dataTransfer.setData(
      'application/volum-workflow-step',
      item.paletteId
    )
    event.dataTransfer.effectAllowed = 'copy'
  }

  return (
    <div className='group flex items-center gap-1 rounded-lg px-1.5 py-1 transition-colors hover:bg-muted/70'>
      <button
        type='button'
        draggable
        onDragStart={handleDragStart}
        onClick={() => onSelect(item)}
        className='flex min-w-0 flex-1 items-center gap-2.5 rounded-md p-1 text-start focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden'
      >
        <BrandBadge brand={item.brand} category={item.category} />
        <div className='min-w-0 flex-1'>
          <p className='truncate text-sm leading-tight font-medium text-foreground'>
            {item.title}
          </p>
          <p className='truncate text-xs leading-snug text-muted-foreground'>
            {item.paletteSubtitle}
          </p>
        </div>
      </button>
      <button
        type='button'
        onClick={() => onToggleFavorite(item.paletteId)}
        aria-label={
          favorite
            ? `Remove ${item.title} from favorites`
            : `Add ${item.title} to favorites`
        }
        className='flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden'
      >
        <Star
          className={cn(
            'size-3.5',
            favorite
              ? 'fill-amber-400 text-amber-400'
              : 'text-muted-foreground/70'
          )}
          aria-hidden='true'
        />
      </button>
    </div>
  )
}

function WorkflowStepsPanel({
  query,
  onQueryChange,
  favoriteIds,
  onToggleFavorite,
  onSelectStep,
}: {
  query: string
  onQueryChange: (value: string) => void
  favoriteIds: Set<string>
  onToggleFavorite: (paletteId: string) => void
  onSelectStep: (item: WorkflowPaletteItem) => void
}) {
  const [openGroups, setOpenGroups] = useState({
    favorites: true,
    triggers: true,
    actions: true,
  })

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return WORKFLOW_PALETTE
    return WORKFLOW_PALETTE.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.paletteSubtitle.toLowerCase().includes(q)
    )
  }, [query])

  const favorites = useMemo(
    () => filtered.filter((item) => favoriteIds.has(item.paletteId)),
    [filtered, favoriteIds]
  )
  const triggers = useMemo(
    () => filtered.filter((item) => item.category === 'trigger'),
    [filtered]
  )
  const actions = useMemo(
    () => filtered.filter((item) => item.category === 'action'),
    [filtered]
  )

  const toggleGroup = (key: keyof typeof openGroups) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  return (
    <div className='flex h-full min-h-0 flex-col bg-background'>
      <div className='space-y-2.5 border-b px-3.5 py-3.5'>
        <div>
          <h2 className='text-sm font-semibold'>Steps</h2>
          <p className='text-xs text-muted-foreground'>
            Click or drag onto the canvas.
          </p>
        </div>
        <div className='relative'>
          <Search
            className='pointer-events-none absolute start-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground'
            aria-hidden='true'
          />
          <Input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder='Search steps...'
            aria-label='Search steps'
            className='h-8 ps-8 text-xs'
          />
        </div>
      </div>

      <ScrollArea className='min-h-0 flex-1'>
        <div className='space-y-3 px-2 py-3'>
          {(
            [
              ['favorites', 'Favorites', favorites],
              ['triggers', 'Triggers', triggers],
              ['actions', 'Actions', actions],
            ] as const
          ).map(([key, heading, items]) => (
            <section key={key} aria-label={`${heading} steps`}>
              <button
                type='button'
                onClick={() => toggleGroup(key)}
                className='flex w-full items-center justify-between rounded-md px-2 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground'
              >
                <span className='flex items-center gap-1.5'>
                  <span>{heading}</span>
                  <span className='text-xs tabular-nums opacity-80'>
                    {items.length}
                  </span>
                </span>
                {openGroups[key] ? (
                  <ChevronDown className='size-3.5' aria-hidden='true' />
                ) : (
                  <ChevronRight className='size-3.5' aria-hidden='true' />
                )}
              </button>

              {openGroups[key] && items.length > 0 && (
                <div className='mt-1 space-y-0.5'>
                  {items.map((item) => (
                    <PaletteRow
                      key={`${key}-${item.paletteId}`}
                      item={item}
                      favorite={favoriteIds.has(item.paletteId)}
                      onToggleFavorite={onToggleFavorite}
                      onSelect={onSelectStep}
                    />
                  ))}
                </div>
              )}
            </section>
          ))}

          {filtered.length === 0 && (
            <p className='px-3 py-6 text-center text-xs text-muted-foreground'>
              No matching steps found.
            </p>
          )}
        </div>
      </ScrollArea>
    </div>
  )
}

function HandleAddPopover({
  nodeId,
  direction,
  visible,
  onAddConnected,
}: {
  nodeId: string
  direction: 'bottom' | 'right' | 'top' | 'left'
  visible: boolean
  onAddConnected: (
    sourceId: string,
    handle: 'bottom' | 'right',
    item: WorkflowPaletteItem
  ) => void
}) {
  const [open, setOpen] = useState(false)
  const positionClass = {
    top: '-top-2.5 left-1/2 -translate-x-1/2',
    bottom: '-bottom-2.5 left-1/2 -translate-x-1/2',
    left: 'top-1/2 -left-2.5 -translate-y-1/2',
    right: 'top-1/2 -right-2.5 -translate-y-1/2',
  }[direction]

  if (direction === 'top' || direction === 'left') {
    return (
      <span
        aria-hidden='true'
        className={cn(
          'pointer-events-none absolute flex size-4 items-center justify-center rounded-full border bg-background text-muted-foreground shadow-2xs transition-opacity',
          positionClass,
          visible ? 'opacity-100' : 'opacity-0 group-hover/node:opacity-100'
        )}
      >
        <Plus className='size-2.5' />
      </span>
    )
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type='button'
          data-node-handle='true'
          aria-label={`Add step ${direction === 'right' ? 'branch right' : 'below'}`}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          className={cn(
            'absolute z-20 flex size-5 items-center justify-center rounded-full border bg-background text-muted-foreground shadow-xs transition-all hover:scale-110 hover:border-foreground hover:text-foreground focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden',
            positionClass,
            visible || open
              ? 'opacity-100'
              : 'opacity-0 group-hover/node:opacity-100'
          )}
        >
          <Plus className='size-3' aria-hidden='true' />
        </button>
      </PopoverTrigger>
      <PopoverContent
        align='start'
        className='w-64 p-2'
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      >
        <div className='mb-1.5 px-1.5 pt-0.5'>
          <p className='text-xs font-semibold'>Add step</p>
          <p className='text-xs text-muted-foreground'>
            Select a trigger or action to add to the workflow
          </p>
        </div>
        <ul className='max-h-52 space-y-0.5 overflow-y-auto'>
          {WORKFLOW_PALETTE.map((item) => (
            <li key={`pop-${nodeId}-${item.paletteId}`} className='list-none'>
              <button
                type='button'
                onClick={(e) => {
                  e.stopPropagation()
                  onAddConnected(nodeId, direction, item)
                  setOpen(false)
                }}
                className='flex w-full items-center gap-2 rounded-md px-1.5 py-1.5 text-start transition-colors hover:bg-muted'
              >
                <BrandBadge
                  brand={item.brand}
                  category={item.category}
                  size='sm'
                />
                <div className='min-w-0 flex-1'>
                  <p className='truncate text-xs font-medium'>{item.title}</p>
                  <p className='truncate text-xs text-muted-foreground'>
                    {item.paletteSubtitle}
                  </p>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  )
}

function CanvasNodeCard({
  node,
  selected,
  running,
  completed,
  onSelect,
  onDragStart,
  onAddConnected,
}: {
  node: WorkflowNode
  selected: boolean
  running: boolean
  completed: boolean
  onSelect: (nodeId: string) => void
  onDragStart: (e: ReactPointerEvent<HTMLDivElement>, nodeId: string) => void
  onAddConnected: (
    sourceId: string,
    handle: 'bottom' | 'right',
    item: WorkflowPaletteItem
  ) => void
}) {
  return (
    <div
      data-workflow-node={node.id}
      style={{ left: node.x, top: node.y, width: NODE_WIDTH }}
      onPointerDown={(e) => onDragStart(e, node.id)}
      className={cn(
        'group/node absolute cursor-grab rounded-xl border bg-card shadow-xs transition-shadow select-none active:cursor-grabbing',
        selected && 'border-foreground ring-1 ring-foreground/85',
        running && 'border-emerald-500 ring-2 ring-emerald-500/35',
        !running && completed && 'border-emerald-500/60'
      )}
    >
      <HandleAddPopover
        nodeId={node.id}
        direction='top'
        visible={selected}
        onAddConnected={onAddConnected}
      />
      <HandleAddPopover
        nodeId={node.id}
        direction='left'
        visible={selected}
        onAddConnected={onAddConnected}
      />
      <HandleAddPopover
        nodeId={node.id}
        direction='right'
        visible={selected}
        onAddConnected={onAddConnected}
      />
      <HandleAddPopover
        nodeId={node.id}
        direction='bottom'
        visible={selected}
        onAddConnected={onAddConnected}
      />

      <button
        type='button'
        onClick={(e) => {
          e.stopPropagation()
          onSelect(node.id)
        }}
        aria-label={`${node.title}: ${node.summary}`}
        aria-pressed={selected}
        className='block w-full rounded-xl p-3 text-start focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden'
      >
        <div className='flex items-start gap-2.5'>
          <BrandBadge brand={node.brand} category={node.category} />
          <div className='min-w-0 flex-1'>
            <div className='flex items-center justify-between gap-1.5'>
              <p className='truncate text-sm leading-tight font-semibold text-foreground'>
                {node.title}
              </p>
              {node.category === 'trigger' && (
                <Badge
                  variant='outline'
                  className='h-6 shrink-0 gap-1 px-1.5 text-xs font-medium'
                >
                  <Zap className='size-2.5' aria-hidden='true' />
                  Trigger
                </Badge>
              )}
            </div>
            <p className='mt-0.5 truncate text-xs text-muted-foreground'>
              {node.summary}
            </p>
          </div>
        </div>

        {node.description && (
          <p className='mt-2.5 text-xs leading-relaxed text-muted-foreground'>
            {node.description}
          </p>
        )}
      </button>
    </div>
  )
}

function WorkflowInspectorPanel({
  node,
  onSaveNode,
  onDeleteNode,
  onClose,
}: {
  node: WorkflowNode
  onSaveNode: (updated: WorkflowNode) => void
  onDeleteNode: (nodeId: string) => void
  onClose: () => void
}) {
  const [draft, setDraft] = useState<WorkflowNode>(node)

  const patchConfig = (patch: Partial<WorkflowStepConfig>) => {
    setDraft((prev) => ({
      ...prev,
      config: { ...prev.config, ...patch },
    }))
  }

  const currency = draft.config.currency ?? 'USD'

  return (
    <div className='flex h-full min-h-0 flex-col bg-background'>
      <div className='flex items-center justify-between gap-2.5 border-b px-4 py-3.5'>
        <div className='flex min-w-0 items-center gap-2.5'>
          <BrandBadge brand={draft.brand} category={draft.category} />
          <div className='min-w-0'>
            <h2 className='truncate text-sm font-semibold'>{draft.title}</h2>
            <p className='truncate text-xs text-muted-foreground'>
              {draft.category === 'trigger' ? 'Trigger' : 'Action'} ·{' '}
              {draft.subtitle}
            </p>
          </div>
        </div>
        <Button
          type='button'
          variant='ghost'
          size='icon'
          className='size-8 shrink-0'
          aria-label='Close inspector'
          onClick={onClose}
        >
          <X className='size-4' aria-hidden='true' />
        </Button>
      </div>

      <Tabs defaultValue='setup' className='flex min-h-0 flex-1 flex-col'>
        <div className='px-4 pt-3'>
          <TabsList className='grid w-full grid-cols-2'>
            <TabsTrigger value='setup' className='h-8'>
              Setup
            </TabsTrigger>
            <TabsTrigger value='settings' className='h-8'>
              Settings
            </TabsTrigger>
          </TabsList>
        </div>

        <ScrollArea className='min-h-0 flex-1'>
          <TabsContent value='setup' className='mt-0 space-y-4 px-4 py-4'>
            {draft.config.account && (
              <div className='space-y-1.5'>
                <Label className='text-xs font-medium'>Account</Label>
                <div className='flex items-center justify-between gap-2 rounded-lg border bg-muted/20 px-3 py-2 text-xs'>
                  <span className='truncate font-medium'>
                    {draft.config.account}
                  </span>
                  <span className='inline-flex shrink-0 items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400'>
                    <span
                      className='size-1.5 rounded-full bg-emerald-500'
                      aria-hidden='true'
                    />
                    {draft.config.connected ? 'Connected' : 'Reconnect'}
                  </span>
                </div>
              </div>
            )}

            {draft.brand === 'stripe' ? (
              <>
                <div className='space-y-1.5'>
                  <Label htmlFor='wf-event' className='text-xs font-medium'>
                    Event
                  </Label>
                  <Select
                    value={draft.config.event ?? 'payment_intent.succeeded'}
                    onValueChange={(value) => patchConfig({ event: value })}
                  >
                    <SelectTrigger id='wf-event' className='h-9 text-xs'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='payment_intent.succeeded'>
                        payment_intent.succeeded
                      </SelectItem>
                      <SelectItem value='checkout.session.completed'>
                        checkout.session.completed
                      </SelectItem>
                      <SelectItem value='invoice.paid'>invoice.paid</SelectItem>
                      <SelectItem value='charge.refunded'>
                        charge.refunded
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className='space-y-1.5'>
                  <Label className='text-xs font-medium'>Currency</Label>
                  <div className='grid grid-cols-3 gap-1.5'>
                    {(['USD', 'EUR', 'GBP'] as const).map((curr) => (
                      <Button
                        key={curr}
                        type='button'
                        size='sm'
                        variant={currency === curr ? 'secondary' : 'outline'}
                        onClick={() => patchConfig({ currency: curr })}
                        className={cn(
                          'h-8 text-xs',
                          currency === curr &&
                            'border border-foreground/20 font-semibold'
                        )}
                      >
                        {curr}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className='space-y-1.5'>
                  <Label
                    htmlFor='wf-min-amount'
                    className='text-xs font-medium'
                  >
                    Minimum amount
                  </Label>
                  <div className='relative'>
                    <span className='pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground'>
                      {CURRENCY_SYMBOL[currency]}
                    </span>
                    <Input
                      id='wf-min-amount'
                      value={draft.config.minAmount ?? ''}
                      onChange={(e) =>
                        patchConfig({ minAmount: e.target.value })
                      }
                      className='h-9 ps-7 text-xs'
                    />
                  </div>
                </div>

                <div className='flex items-start justify-between gap-3 rounded-lg border p-3'>
                  <div>
                    <Label
                      htmlFor='wf-live-mode'
                      className='text-xs font-medium'
                    >
                      Live mode
                    </Label>
                    <p className='mt-0.5 text-xs leading-snug text-muted-foreground'>
                      Only fire for real payments, not test mode.
                    </p>
                  </div>
                  <Switch
                    id='wf-live-mode'
                    checked={Boolean(draft.config.liveMode)}
                    onCheckedChange={(checked) =>
                      patchConfig({ liveMode: checked })
                    }
                  />
                </div>
              </>
            ) : draft.brand === 'chatgpt' ? (
              <>
                <div className='space-y-1.5'>
                  <Label htmlFor='wf-model' className='text-xs font-medium'>
                    Model
                  </Label>
                  <Select
                    value={draft.config.model ?? 'gpt-4o-mini'}
                    onValueChange={(value) => patchConfig({ model: value })}
                  >
                    <SelectTrigger id='wf-model' className='h-9 text-xs'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='gpt-4o-mini'>gpt-4o-mini</SelectItem>
                      <SelectItem value='gpt-4o'>gpt-4o</SelectItem>
                      <SelectItem value='o3-mini'>o3-mini</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className='space-y-1.5'>
                  <Label htmlFor='wf-prompt' className='text-xs font-medium'>
                    Prompt template
                  </Label>
                  <Textarea
                    id='wf-prompt'
                    rows={4}
                    value={draft.config.prompt ?? ''}
                    onChange={(e) => patchConfig({ prompt: e.target.value })}
                    className='text-xs'
                  />
                </div>
              </>
            ) : (
              <>
                <div className='space-y-1.5'>
                  <Label htmlFor='wf-target' className='text-xs font-medium'>
                    {draft.category === 'trigger'
                      ? 'Event source'
                      : 'Target destination'}
                  </Label>
                  <Input
                    id='wf-target'
                    value={draft.config.target ?? ''}
                    onChange={(e) => patchConfig({ target: e.target.value })}
                    className='h-9 text-xs'
                  />
                </div>

                <div className='space-y-1.5'>
                  <Label htmlFor='wf-template' className='text-xs font-medium'>
                    Payload / message template
                  </Label>
                  <Textarea
                    id='wf-template'
                    rows={3}
                    value={draft.config.template ?? ''}
                    onChange={(e) => patchConfig({ template: e.target.value })}
                    className='text-xs'
                  />
                </div>
              </>
            )}

            <div className='space-y-1.5'>
              <Label htmlFor='wf-summary' className='text-xs font-medium'>
                Step summary
              </Label>
              <Input
                id='wf-summary'
                value={draft.summary}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, summary: e.target.value }))
                }
                className='h-9 text-xs'
              />
            </div>
          </TabsContent>

          <TabsContent value='settings' className='mt-0 space-y-4 px-4 py-4'>
            <div className='space-y-1.5'>
              <Label htmlFor='wf-step-title' className='text-xs font-medium'>
                Step title
              </Label>
              <Input
                id='wf-step-title'
                value={draft.title}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, title: e.target.value }))
                }
                className='h-9 text-xs'
              />
            </div>

            <div className='space-y-1.5'>
              <Label
                htmlFor='wf-step-description'
                className='text-xs font-medium'
              >
                Node description
              </Label>
              <Textarea
                id='wf-step-description'
                rows={2}
                placeholder='Optional helper text displayed on the node...'
                value={draft.description ?? ''}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, description: e.target.value }))
                }
                className='text-xs'
              />
            </div>

            <div className='flex items-start justify-between gap-3 rounded-lg border p-3'>
              <div>
                <Label htmlFor='wf-retry' className='text-xs font-medium'>
                  Retry on failure
                </Label>
                <p className='mt-0.5 text-xs leading-snug text-muted-foreground'>
                  Retry transient errors up to 3 times.
                </p>
              </div>
              <Switch
                id='wf-retry'
                checked={draft.config.retryOnFailure}
                onCheckedChange={(checked) =>
                  patchConfig({ retryOnFailure: checked })
                }
              />
            </div>

            <div className='space-y-1.5'>
              <Label
                htmlFor='wf-failure-policy'
                className='text-xs font-medium'
              >
                On failure
              </Label>
              <Select
                value={draft.config.failurePolicy}
                onValueChange={(value) =>
                  patchConfig({
                    failurePolicy: value as WorkflowStepConfig['failurePolicy'],
                  })
                }
              >
                <SelectTrigger id='wf-failure-policy' className='h-9 text-xs'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='stop'>Stop workflow</SelectItem>
                  <SelectItem value='continue'>Continue anyway</SelectItem>
                  <SelectItem value='fallback'>Send fallback alert</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className='space-y-1.5'>
              <Label htmlFor='wf-timeout' className='text-xs font-medium'>
                Timeout (seconds)
              </Label>
              <Input
                id='wf-timeout'
                type='number'
                min={5}
                max={3600}
                value={draft.config.timeoutSeconds}
                onChange={(e) =>
                  patchConfig({
                    timeoutSeconds: Math.max(5, Number(e.target.value) || 5),
                  })
                }
                className='h-9 text-xs'
              />
            </div>

            <Button
              type='button'
              variant='outline'
              size='sm'
              onClick={() => onDeleteNode(draft.id)}
              className='w-full text-destructive hover:bg-destructive/10 hover:text-destructive'
            >
              <Trash2 className='me-1.5 size-3.5' aria-hidden='true' />
              Delete step
            </Button>
          </TabsContent>
        </ScrollArea>
      </Tabs>

      <div className='flex items-center justify-end gap-2 border-t px-4 py-3'>
        <Button
          type='button'
          variant='outline'
          size='sm'
          onClick={() => {
            setDraft(node)
            onClose()
          }}
        >
          Cancel
        </Button>
        <Button
          type='button'
          size='sm'
          onClick={() => {
            onSaveNode(draft)
          }}
        >
          Save
        </Button>
      </div>
    </div>
  )
}

export function WorkflowAutomationApp() {
  const isCompact = useIsCompactWorkflow()
  const canvasRef = useRef<HTMLDivElement | null>(null)
  const dragStateRef = useRef<
    | {
        type: 'node'
        nodeId: string
        startX: number
        startY: number
        origX: number
        origY: number
      }
    | {
        type: 'pan'
        startX: number
        startY: number
        origPanX: number
        origPanY: number
      }
    | null
  >(null)
  const runTimerRef = useRef<number | null>(null)
  const nextIdRef = useRef(100)

  const [nodes, setNodes] = useState<WorkflowNode[]>(INITIAL_WORKFLOW_NODES)
  const [edges, setEdges] = useState<WorkflowEdge[]>(INITIAL_WORKFLOW_EDGES)
  const [selectedId, setSelectedId] = useState<string | null>(() =>
    getIsCompactWorkflow() ? null : (INITIAL_WORKFLOW_NODES[0]?.id ?? null)
  )
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(
    () =>
      new Set(
        WORKFLOW_PALETTE.filter((item) => item.defaultFavorite).map(
          (item) => item.paletteId
        )
      )
  )
  const [paletteQuery, setPaletteQuery] = useState('')
  const [workflowActive, setWorkflowActive] = useState(true)
  const [dirty, setDirty] = useState(false)
  const [savedLabel, setSavedLabel] = useState('Saved 2 hours ago')
  const [zoom, setZoom] = useState(() => (getIsCompactWorkflow() ? 0.56 : 0.85))
  const [pan, setPan] = useState(() =>
    getIsCompactWorkflow() ? { x: -64, y: 48 } : { x: -80, y: 16 }
  )

  const [stepsSheetOpen, setStepsSheetOpen] = useState(false)
  const [mobileInspectorOpen, setMobileInspectorOpen] = useState(false)

  const [runningId, setRunningId] = useState<string | null>(null)
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set())

  const selectedNode = useMemo(
    () => nodes.find((node) => node.id === selectedId) ?? null,
    [nodes, selectedId]
  )

  const nodeMap = useMemo(() => {
    const map = new Map<string, WorkflowNode>()
    for (const node of nodes) map.set(node.id, node)
    return map
  }, [nodes])

  useEffect(() => {
    return () => {
      if (runTimerRef.current) window.clearInterval(runTimerRef.current)
    }
  }, [])

  const toggleFavorite = useCallback((paletteId: string) => {
    setFavoriteIds((prev) => {
      const next = new Set(prev)
      if (next.has(paletteId)) {
        next.delete(paletteId)
      } else {
        next.add(paletteId)
      }
      return next
    })
  }, [])

  const createNodeFromPalette = useCallback(
    (
      item: WorkflowPaletteItem,
      coords: { x: number; y: number }
    ): WorkflowNode => {
      nextIdRef.current += 1
      return {
        id: `${item.brand}-${nextIdRef.current}`,
        paletteId: item.paletteId,
        brand: item.brand,
        category: item.category,
        title: item.title,
        subtitle: item.paletteSubtitle,
        summary: item.defaultSummary,
        description: item.defaultDescription,
        x: Math.round(coords.x),
        y: Math.round(coords.y),
        config: { ...item.defaultConfig },
      }
    },
    []
  )

  const addStepFromPalette = useCallback(
    (item: WorkflowPaletteItem, customCoords?: { x: number; y: number }) => {
      const anchor =
        nodes.find((n) => n.id === selectedId) ?? nodes[nodes.length - 1]
      const coords = customCoords ?? {
        x: anchor ? anchor.x : 150,
        y: anchor ? anchor.y + getNodeHeight(anchor) + 64 : 40,
      }
      const created = createNodeFromPalette(item, coords)
      setNodes((prev) => [...prev, created])

      if (anchor && !customCoords) {
        nextIdRef.current += 1
        const edgeId = `e-${nextIdRef.current}`
        setEdges((prev) => [
          ...prev,
          {
            id: edgeId,
            source: anchor.id,
            sourceHandle: 'bottom',
            target: created.id,
            targetHandle: 'top',
          },
        ])
      }

      setSelectedId(created.id)
      setDirty(true)
      setStepsSheetOpen(false)
      if (isCompact) setMobileInspectorOpen(true)
      toast.success(`Added ${item.title} (${item.paletteSubtitle}).`)
    },
    [createNodeFromPalette, isCompact, nodes, selectedId]
  )

  const addConnectedStep = useCallback(
    (
      sourceId: string,
      handle: 'bottom' | 'right',
      item: WorkflowPaletteItem
    ) => {
      const sourceNode = nodes.find((n) => n.id === sourceId)
      if (!sourceNode) return

      const coords =
        handle === 'right'
          ? { x: sourceNode.x + NODE_WIDTH + 64, y: sourceNode.y }
          : {
              x: sourceNode.x,
              y: sourceNode.y + getNodeHeight(sourceNode) + 64,
            }

      const created = createNodeFromPalette(item, coords)
      nextIdRef.current += 1
      const edgeId = `e-${nextIdRef.current}`
      setNodes((prev) => [...prev, created])
      setEdges((prev) => [
        ...prev,
        {
          id: edgeId,
          source: sourceId,
          sourceHandle: handle,
          target: created.id,
          targetHandle: handle === 'right' ? 'left' : 'top',
        },
      ])
      setSelectedId(created.id)
      setDirty(true)
      if (isCompact) setMobileInspectorOpen(true)
    },
    [createNodeFromPalette, isCompact, nodes]
  )

  const deleteNode = useCallback((nodeId: string) => {
    setNodes((prev) => prev.filter((node) => node.id !== nodeId))
    setEdges((prev) =>
      prev.filter((edge) => edge.source !== nodeId && edge.target !== nodeId)
    )
    setSelectedId((prev) => (prev === nodeId ? null : prev))
    setMobileInspectorOpen(false)
    setDirty(true)
    toast.success('Step deleted from canvas.')
  }, [])

  const fitToScreen = useCallback(() => {
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect || nodes.length === 0) {
      setZoom(1)
      setPan({ x: 32, y: 12 })
      return
    }
    const minX = Math.min(...nodes.map((n) => n.x))
    const maxX = Math.max(...nodes.map((n) => n.x + NODE_WIDTH))
    const minY = Math.min(...nodes.map((n) => n.y))
    const maxY = Math.max(...nodes.map((n) => n.y + getNodeHeight(n)))

    const contentW = Math.max(100, maxX - minX)
    const contentH = Math.max(100, maxY - minY)
    const pad = 48
    const nextZoom = Number(
      Math.min(
        1.15,
        Math.max(
          MIN_ZOOM,
          Math.min(
            (rect.width - pad * 2) / contentW,
            (rect.height - pad * 2) / contentH
          )
        )
      ).toFixed(2)
    )
    setZoom(nextZoom)
    setPan({
      x: Math.round((rect.width - contentW * nextZoom) / 2 - minX * nextZoom),
      y: Math.round((rect.height - contentH * nextZoom) / 2 - minY * nextZoom),
    })
  }, [nodes])

  const autoLayout = useCallback(() => {
    const inDeg = new Map<string, number>()
    const children = new Map<string, WorkflowEdge[]>()
    for (const node of nodes) {
      inDeg.set(node.id, 0)
      children.set(node.id, [])
    }
    for (const edge of edges) {
      children.get(edge.source)?.push(edge)
      inDeg.set(edge.target, (inDeg.get(edge.target) ?? 0) + 1)
    }

    const root =
      nodes.find((n) => (inDeg.get(n.id) ?? 0) === 0)?.id ?? nodes[0]?.id
    if (!root) return

    const pos = new Map<string, { x: number; y: number }>()
    const visited = new Set<string>()
    const place = (id: string, x: number, y: number) => {
      if (visited.has(id)) return
      visited.add(id)
      pos.set(id, { x, y })
      const out = children.get(id) ?? []
      for (const edge of out) {
        if (edge.sourceHandle === 'right') {
          place(edge.target, x + NODE_WIDTH + 64, y)
        } else {
          place(edge.target, x, y + 148)
        }
      }
    }
    place(root, 150, 36)

    let extraY = 36
    for (const node of nodes) {
      if (!visited.has(node.id)) {
        pos.set(node.id, { x: 478, y: extraY })
        extraY += 130
      }
    }

    setNodes((prev) =>
      prev.map((node) => {
        const next = pos.get(node.id)
        return next ? { ...node, ...next } : node
      })
    )
    setZoom(isCompact ? 0.56 : 0.85)
    setPan(isCompact ? { x: -64, y: 48 } : { x: -80, y: 16 })
    setDirty(true)
    toast.success('Canvas steps auto-aligned.')
  }, [edges, isCompact, nodes])

  const toggleTestRun = useCallback(() => {
    if (runningId) {
      if (runTimerRef.current) window.clearInterval(runTimerRef.current)
      setRunningId(null)
      setCompletedIds(new Set())
      return
    }
    const order = buildRunOrder(nodes, edges)
    if (order.length === 0) return

    let idx = 0
    setCompletedIds(new Set())
    setRunningId(order[0])

    runTimerRef.current = window.setInterval(() => {
      const doneId = order[idx]
      setCompletedIds((prev) => new Set(prev).add(doneId))
      idx += 1
      if (idx >= order.length) {
        if (runTimerRef.current) window.clearInterval(runTimerRef.current)
        runTimerRef.current = null
        setRunningId(null)
        toast.success(`Test run succeeded across ${order.length} steps.`)
        return
      }
      setRunningId(order[idx])
    }, 650)
  }, [edges, nodes, runningId])

  const handleSaveWorkflow = () => {
    setDirty(false)
    setSavedLabel('Saved just now')
    toast.success('Workflow "Order processing" saved.')
  }

  const handleCanvasPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    dragStateRef.current = {
      type: 'pan',
      startX: e.clientX,
      startY: e.clientY,
      origPanX: pan.x,
      origPanY: pan.y,
    }
  }

  const handleNodeDragStart = (
    e: ReactPointerEvent<HTMLDivElement>,
    nodeId: string
  ) => {
    if ((e.target as HTMLElement).closest('[data-node-handle="true"]')) return
    e.stopPropagation()
    const targetNode = nodes.find((n) => n.id === nodeId)
    if (!targetNode) return
    dragStateRef.current = {
      type: 'node',
      nodeId,
      startX: e.clientX,
      startY: e.clientY,
      origX: targetNode.x,
      origY: targetNode.y,
    }
  }

  const handleCanvasPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current
    if (!drag) return

    const dx = e.clientX - drag.startX
    const dy = e.clientY - drag.startY
    if (drag.type === 'pan') {
      setPan({ x: drag.origPanX + dx, y: drag.origPanY + dy })
      return
    }

    const nextX = Math.round(drag.origX + dx / zoom)
    const nextY = Math.round(drag.origY + dy / zoom)
    setNodes((prev) =>
      prev.map((node) =>
        node.id === drag.nodeId ? { ...node, x: nextX, y: nextY } : node
      )
    )
    setDirty(true)
  }

  const handleCanvasPointerEnd = () => {
    dragStateRef.current = null
  }

  const handleCanvasDrop = (e: ReactDragEvent<HTMLDivElement>) => {
    e.preventDefault()
    const paletteId = e.dataTransfer.getData('application/volum-workflow-step')
    const item = WORKFLOW_PALETTE.find((p) => p.paletteId === paletteId)
    if (!item) return

    const rect = canvasRef.current?.getBoundingClientRect()
    const coords = rect
      ? {
          x: (e.clientX - rect.left - pan.x) / zoom - NODE_WIDTH / 2,
          y: (e.clientY - rect.top - pan.y) / zoom - 36,
        }
      : undefined
    addStepFromPalette(item, coords)
  }

  return (
    <TooltipProvider delayDuration={300}>
      <AppHeader fixed={false} />
      <Main fixed className='min-h-0 p-2 sm:p-4'>
        <div className='flex min-h-0 flex-1 overflow-hidden rounded-xl border bg-background shadow-xs'>
          {!isCompact && (
            <aside
              aria-label='Workflow steps palette'
              className='hidden w-64 shrink-0 border-e lg:flex lg:min-h-0 lg:flex-col'
            >
              <WorkflowStepsPanel
                query={paletteQuery}
                onQueryChange={setPaletteQuery}
                favoriteIds={favoriteIds}
                onToggleFavorite={toggleFavorite}
                onSelectStep={(item) => addStepFromPalette(item)}
              />
            </aside>
          )}

          <div className='flex min-h-0 min-w-0 flex-1 flex-col'>
            <div className='flex flex-wrap items-center justify-between gap-2 border-b bg-background px-3 py-2.5 sm:px-4'>
              <div className='flex min-w-0 items-center gap-2.5'>
                {isCompact && (
                  <Button
                    type='button'
                    variant='outline'
                    size='sm'
                    onClick={() => setStepsSheetOpen(true)}
                  >
                    <LayoutGrid className='size-4' aria-hidden='true' />
                    Steps
                  </Button>
                )}
                <div className='min-w-0'>
                  <div className='flex items-center gap-2'>
                    <h1 className='truncate text-sm font-semibold sm:text-base'>
                      Order processing
                    </h1>
                    <Badge
                      variant='outline'
                      className={cn(
                        'h-6 shrink-0 gap-1.5 rounded-full px-2 text-xs font-medium',
                        workflowActive
                          ? 'text-foreground'
                          : 'text-muted-foreground'
                      )}
                    >
                      <span
                        className={cn(
                          'size-1.5 rounded-full',
                          workflowActive
                            ? 'bg-emerald-500'
                            : 'bg-muted-foreground/60'
                        )}
                        aria-hidden='true'
                      />
                      {workflowActive ? 'Active' : 'Paused'}
                    </Badge>
                  </div>
                  <p className='truncate text-xs text-muted-foreground'>
                    {nodes.length} steps ·{' '}
                    {dirty ? 'Unsaved changes' : savedLabel}
                  </p>
                </div>
              </div>

              <div className='ms-auto flex items-center gap-2'>
                <label className='flex cursor-pointer items-center gap-2 text-xs font-medium'>
                  <Switch
                    checked={workflowActive}
                    onCheckedChange={(checked) => {
                      setWorkflowActive(checked)
                      setDirty(true)
                    }}
                    aria-label='Workflow active'
                  />
                  <span className='hidden sm:inline'>
                    {workflowActive ? 'Active' : 'Paused'}
                  </span>
                </label>

                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  onClick={toggleTestRun}
                >
                  {runningId ? (
                    <Square className='size-3.5' aria-hidden='true' />
                  ) : (
                    <Play className='size-3.5' aria-hidden='true' />
                  )}
                  {runningId ? 'Stop' : 'Test run'}
                </Button>

                <Button
                  type='button'
                  size='sm'
                  variant={dirty ? 'default' : 'secondary'}
                  onClick={handleSaveWorkflow}
                >
                  Save
                </Button>
              </div>
            </div>

            <div
              ref={canvasRef}
              onPointerDown={handleCanvasPointerDown}
              onPointerMove={handleCanvasPointerMove}
              onPointerUp={handleCanvasPointerEnd}
              onPointerCancel={handleCanvasPointerEnd}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleCanvasDrop}
              onClick={() => {
                if (!dragStateRef.current) {
                  setSelectedId(null)
                }
              }}
              className='relative min-h-0 flex-1 touch-none overflow-hidden bg-muted/15'
            >
              <svg
                aria-hidden='true'
                className='pointer-events-none absolute inset-0 size-full text-muted-foreground/25'
              >
                <defs>
                  <pattern
                    id='wf-canvas-dots'
                    width={20 * zoom}
                    height={20 * zoom}
                    patternUnits='userSpaceOnUse'
                    patternTransform={`translate(${pan.x} ${pan.y})`}
                  >
                    <circle cx='1' cy='1' r='1' fill='currentColor' />
                  </pattern>
                </defs>
                <rect width='100%' height='100%' fill='url(#wf-canvas-dots)' />
              </svg>
              <div
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  transformOrigin: '0 0',
                }}
                className='absolute inset-0'
              >
                <svg
                  className='pointer-events-none absolute top-0 left-0 overflow-visible'
                  width='2400'
                  height='1800'
                  aria-hidden='true'
                >
                  {edges.map((edge) => {
                    const source = nodeMap.get(edge.source)
                    const target = nodeMap.get(edge.target)
                    if (!source || !target) return null
                    const activeEdge =
                      runningId === edge.source ||
                      runningId === edge.target ||
                      (completedIds.has(edge.source) &&
                        completedIds.has(edge.target))

                    return (
                      <path
                        key={edge.id}
                        d={buildEdgePath(source, target, edge)}
                        fill='none'
                        stroke={
                          activeEdge ? 'rgb(16 185 129)' : 'var(--border)'
                        }
                        strokeWidth={activeEdge ? 2.5 : 1.75}
                        className='transition-colors'
                      />
                    )
                  })}
                </svg>

                {nodes.map((node) => (
                  <CanvasNodeCard
                    key={node.id}
                    node={node}
                    selected={selectedId === node.id}
                    running={runningId === node.id}
                    completed={completedIds.has(node.id)}
                    onSelect={(nodeId) => {
                      setSelectedId(nodeId)
                      if (isCompact) setMobileInspectorOpen(true)
                    }}
                    onDragStart={handleNodeDragStart}
                    onAddConnected={addConnectedStep}
                  />
                ))}
              </div>

              <div
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => e.stopPropagation()}
                className='absolute start-3 bottom-3 z-10 flex items-center gap-0.5 rounded-xl border bg-background/95 p-1 shadow-sm backdrop-blur-xs'
              >
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type='button'
                      variant='ghost'
                      size='icon'
                      className='size-8'
                      aria-label='Zoom out'
                      onClick={() =>
                        setZoom((z) =>
                          Number(Math.max(MIN_ZOOM, z - 0.1).toFixed(2))
                        )
                      }
                    >
                      <Minus className='size-4' aria-hidden='true' />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Zoom out</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type='button'
                      variant='ghost'
                      size='icon'
                      className='size-8'
                      aria-label='Zoom in'
                      onClick={() =>
                        setZoom((z) =>
                          Number(Math.min(MAX_ZOOM, z + 0.1).toFixed(2))
                        )
                      }
                    >
                      <Plus className='size-4' aria-hidden='true' />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Zoom in</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type='button'
                      variant='ghost'
                      size='icon'
                      className='size-8'
                      aria-label='Fit to screen'
                      onClick={fitToScreen}
                    >
                      <Maximize2 className='size-3.5' aria-hidden='true' />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Fit to screen</TooltipContent>
                </Tooltip>

                <div className='mx-0.5 h-4 w-px bg-border' aria-hidden='true' />

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type='button'
                      variant='ghost'
                      size='icon'
                      className='size-8'
                      aria-label='Auto layout'
                      onClick={autoLayout}
                    >
                      <GitBranch className='size-4' aria-hidden='true' />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Auto layout</TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type='button'
                      variant='ghost'
                      size='icon'
                      className='size-8'
                      aria-label='Delete selected step'
                      disabled={!selectedId}
                      onClick={() => selectedId && deleteNode(selectedId)}
                    >
                      <Trash2 className='size-4' aria-hidden='true' />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Delete selected step</TooltipContent>
                </Tooltip>
              </div>
            </div>
          </div>

          {!isCompact && selectedNode && (
            <aside
              aria-label='Step configuration inspector'
              className='hidden w-80 shrink-0 border-s lg:flex lg:min-h-0 lg:flex-col'
            >
              <WorkflowInspectorPanel
                key={selectedNode.id}
                node={selectedNode}
                onSaveNode={(updated) => {
                  setNodes((prev) =>
                    prev.map((n) =>
                      n.id === updated.id ? { ...updated, x: n.x, y: n.y } : n
                    )
                  )
                  setDirty(true)
                  toast.success(`Updated ${updated.title} step.`)
                }}
                onDeleteNode={deleteNode}
                onClose={() => setSelectedId(null)}
              />
            </aside>
          )}
        </div>

        <Sheet
          open={isCompact && stepsSheetOpen}
          onOpenChange={setStepsSheetOpen}
        >
          <SheetContent
            side='left'
            onOpenAutoFocus={(e) => e.preventDefault()}
            className='flex w-[86vw] max-w-xs flex-col gap-0 p-0 [&>button]:hidden'
          >
            <SheetHeader className='sr-only'>
              <SheetTitle>Workflow steps palette</SheetTitle>
              <SheetDescription>
                Search and insert triggers or actions onto the workflow canvas.
              </SheetDescription>
            </SheetHeader>
            <WorkflowStepsPanel
              query={paletteQuery}
              onQueryChange={setPaletteQuery}
              favoriteIds={favoriteIds}
              onToggleFavorite={toggleFavorite}
              onSelectStep={(item) => addStepFromPalette(item)}
            />
          </SheetContent>
        </Sheet>

        <Sheet
          open={isCompact && mobileInspectorOpen && Boolean(selectedNode)}
          onOpenChange={setMobileInspectorOpen}
        >
          <SheetContent
            side='bottom'
            onOpenAutoFocus={(e) => e.preventDefault()}
            className='flex h-[84dvh] flex-col gap-0 overflow-hidden rounded-t-2xl p-0 [&>button]:hidden'
          >
            <SheetHeader className='sr-only'>
              <SheetTitle>Step inspector</SheetTitle>
              <SheetDescription>
                Configure selected workflow step setup and runtime settings.
              </SheetDescription>
            </SheetHeader>
            {selectedNode && (
              <WorkflowInspectorPanel
                key={`mobile-${selectedNode.id}`}
                node={selectedNode}
                onSaveNode={(updated) => {
                  setNodes((prev) =>
                    prev.map((n) =>
                      n.id === updated.id ? { ...updated, x: n.x, y: n.y } : n
                    )
                  )
                  setDirty(true)
                  setMobileInspectorOpen(false)
                  toast.success(`Updated ${updated.title} step.`)
                }}
                onDeleteNode={deleteNode}
                onClose={() => setMobileInspectorOpen(false)}
              />
            )}
          </SheetContent>
        </Sheet>
      </Main>
    </TooltipProvider>
  )
}
