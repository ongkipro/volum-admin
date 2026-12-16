import { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  Archive,
  Check,
  CheckCheck,
  Ellipsis,
  MailOpen,
  Settings,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import { cn, getDisplayNameInitials } from '@/lib/utils'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DataState } from '@/components/data-state'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'

type NotificationCategory = 'requests' | 'tickets' | 'team' | 'billing'
type TimeGroup = 'Today' | 'Yesterday' | 'Last 7 days'

type CenterNotification = {
  id: string
  actor: string
  title: string
  description: string
  time: string
  group: TimeGroup
  category: NotificationCategory
  unread: boolean
  actionState?: 'pending' | 'accepted' | 'declined'
  archived?: boolean
}

const INITIAL_ITEMS: CenterNotification[] = [
  {
    id: 'nc-1',
    actor: 'Joaquina Weisenborn',
    title: 'Access request: Billing Editor',
    description:
      'Joaquina requested permission to view invoices and manage payment methods in Volum Store.',
    time: '12 min ago',
    group: 'Today',
    category: 'requests',
    unread: true,
    actionState: 'pending',
  },
  {
    id: 'nc-2',
    actor: 'Kenneth Thompson',
    title: 'New ticket assigned: #TK-4918',
    description:
      'Assigned high-priority payout reconciliation follow-up for Stripe batch #842.',
    time: '45 min ago',
    group: 'Today',
    category: 'tickets',
    unread: true,
  },
  {
    id: 'nc-3',
    actor: 'Jackson Lee',
    title: 'Workspace role updated',
    description:
      'Jackson updated Hally Gray from Viewer to Developer across Volum Store.',
    time: '3 hrs ago',
    group: 'Today',
    category: 'team',
    unread: true,
  },
  {
    id: 'nc-4',
    actor: 'Volum Billing',
    title: 'Invoice INV-2026-0112 pending payment',
    description:
      'Additional 100 GB storage add-on ($9.90) is awaiting settlement.',
    time: '6 hrs ago',
    group: 'Today',
    category: 'billing',
    unread: true,
  },
  {
    id: 'nc-5',
    actor: 'Sarah Jones',
    title: 'Ticket completed: #TK-4890',
    description:
      'Webhook retry configuration verified and marked resolved in staging.',
    time: 'Yesterday · 4:15 PM',
    group: 'Yesterday',
    category: 'tickets',
    unread: false,
  },
  {
    id: 'nc-6',
    actor: 'Nadia Kusuma',
    title: 'New team member joined',
    description:
      'Nadia accepted her workspace invitation and joined Engineering.',
    time: 'Yesterday · 11:20 AM',
    group: 'Yesterday',
    category: 'team',
    unread: false,
  },
  {
    id: 'nc-7',
    actor: 'Michael Brown',
    title: 'Access request: API Keys Read',
    description:
      'Michael requested read-only inspection rights for staging API keys.',
    time: '3 days ago',
    group: 'Last 7 days',
    category: 'requests',
    unread: false,
    actionState: 'accepted',
  },
  {
    id: 'nc-8',
    actor: 'Volum Billing',
    title: 'Invoice INV-2026-0108 paid',
    description:
      'Monthly Pro subscription ($59.90) settled via Visa •••• 0392.',
    time: '5 days ago',
    group: 'Last 7 days',
    category: 'billing',
    unread: false,
  },
  {
    id: 'nc-9',
    actor: 'Emily Davis',
    title: 'Comment added on #TK-4812',
    description:
      'Uploaded updated CSV export sample for multi-currency payouts.',
    time: '6 days ago',
    group: 'Last 7 days',
    category: 'tickets',
    unread: false,
  },
  {
    id: 'nc-10',
    actor: 'Toby Belhome',
    title: 'Deadline updated for Q4 audit',
    description: 'Moved compliance export review to Dec 22, 2026.',
    time: '7 days ago',
    group: 'Last 7 days',
    category: 'team',
    unread: false,
  },
]

const GROUP_ORDER: TimeGroup[] = ['Today', 'Yesterday', 'Last 7 days']

export function NotificationsCenter() {
  const [items, setItems] = useState<CenterNotification[]>(INITIAL_ITEMS)
  const [tab, setTab] = useState<'all' | 'unread'>('all')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<'all' | NotificationCategory>('all')
  const [visibleLimit, setVisibleLimit] = useState(8)

  const activeItems = useMemo(
    () => items.filter((item) => !item.archived),
    [items]
  )
  const unreadCount = useMemo(
    () => activeItems.filter((item) => item.unread).length,
    [activeItems]
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return activeItems.filter((item) => {
      if (tab === 'unread' && !item.unread) return false
      if (category !== 'all' && item.category !== category) return false
      if (
        q &&
        !item.title.toLowerCase().includes(q) &&
        !item.description.toLowerCase().includes(q) &&
        !item.actor.toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [activeItems, tab, category, query])

  const visibleItems = filtered.slice(0, visibleLimit)
  const hasMore = filtered.length > visibleItems.length

  const grouped = useMemo(() => {
    const map = new Map<TimeGroup, CenterNotification[]>()
    for (const g of GROUP_ORDER) map.set(g, [])
    for (const item of visibleItems) {
      map.get(item.group)?.push(item)
    }
    return GROUP_ORDER.map((g) => ({
      group: g,
      rows: map.get(g) ?? [],
    })).filter((entry) => entry.rows.length > 0)
  }, [visibleItems])

  const markAllRead = () => {
    setItems((prev) => prev.map((item) => ({ ...item, unread: false })))
    toast.success('All notifications marked as read.')
  }

  const restoreDemo = () => {
    setItems(INITIAL_ITEMS)
    setTab('all')
    setQuery('')
    setCategory('all')
    setVisibleLimit(8)
    toast.success('Restored demo notifications.')
  }

  const toggleRead = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, unread: !item.unread } : item
      )
    )
  }

  const archiveItem = (id: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, archived: true } : item))
    )
    toast.info('Notification archived.')
  }

  const handleRequestDecision = (
    id: string,
    actor: string,
    decision: 'accepted' | 'declined'
  ) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, unread: false, actionState: decision }
          : item
      )
    )
    if (decision === 'accepted') {
      toast.success(`Accepted request from ${actor}.`)
    } else {
      toast.info(`Declined request from ${actor}.`)
    }
  }

  const resetFilters = () => {
    setTab('all')
    setQuery('')
    setCategory('all')
  }

  return (
    <>
      <AppHeader />

      <Main>
        <div className='mb-4 flex flex-wrap items-center justify-between gap-3'>
          <div>
            <h1 className='text-2xl font-bold tracking-[-0.02em]'>
              Notifications
            </h1>
            <p className='text-sm text-muted-foreground'>
              Review workspace alerts, pending access requests, and billing
              events.
            </p>
          </div>
          <div className='flex items-center gap-2'>
            <Button
              type='button'
              variant='outline'
              size='sm'
              disabled={unreadCount === 0}
              onClick={markAllRead}
              className='gap-1.5'
            >
              <CheckCheck className='size-4' aria-hidden='true' />
              Mark all as read
            </Button>
            <Button
              variant='outline'
              size='icon'
              asChild
              aria-label='Notification settings'
              className='size-8'
            >
              <Link to='/settings/notifications'>
                <Settings className='size-4' aria-hidden='true' />
              </Link>
            </Button>
          </div>
        </div>

        <div className='mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
          <Tabs
            value={tab}
            onValueChange={(val) => setTab(val as 'all' | 'unread')}
          >
            <TabsList>
              <TabsTrigger value='all' className='h-8'>
                All ({activeItems.length})
              </TabsTrigger>
              <TabsTrigger value='unread' className='h-8'>
                Unread ({unreadCount})
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <div className='flex flex-wrap items-center gap-2'>
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Search notifications...'
              aria-label='Search notifications'
              className='h-9 w-full sm:w-64'
            />
            <Select
              value={category}
              onValueChange={(val) =>
                setCategory(val as 'all' | NotificationCategory)
              }
            >
              <SelectTrigger
                className='h-9 w-full sm:w-40'
                aria-label='Filter notification type'
              >
                <SelectValue placeholder='All types' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='all'>All types</SelectItem>
                <SelectItem value='requests'>Requests</SelectItem>
                <SelectItem value='tickets'>Tickets</SelectItem>
                <SelectItem value='team'>Team</SelectItem>
                <SelectItem value='billing'>Billing</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {activeItems.length === 0 ? (
          <Card className='shadow-none'>
            <CardContent className='py-8'>
              <DataState
                variant='empty'
                title='Inbox zero'
                description='All notifications have been archived. Restore the demo feed to test triage and filters again.'
                actionLabel='Restore demo notifications'
                onAction={restoreDemo}
              />
            </CardContent>
          </Card>
        ) : grouped.length === 0 ? (
          <Card className='shadow-none'>
            <CardContent className='py-8'>
              <DataState
                variant='filtered-empty'
                title='No matching notifications'
                description='Try switching back to All or clearing your search and type filter.'
                actionLabel='Reset filters'
                onAction={resetFilters}
              />
            </CardContent>
          </Card>
        ) : (
          <div className='space-y-6'>
            {grouped.map(({ group, rows }) => (
              <Card
                key={group}
                className='gap-0 overflow-hidden py-0 shadow-none'
              >
                <CardHeader className='border-b py-3.5'>
                  <CardTitle className='text-sm font-semibold'>
                    {group}
                  </CardTitle>
                </CardHeader>
                <CardContent className='divide-y px-0'>
                  {rows.map((item) => (
                    <div
                      key={item.id}
                      className={cn(
                        'flex items-start gap-3 px-6 py-4 transition-colors',
                        item.unread && 'bg-muted/30'
                      )}
                    >
                      <Avatar className='mt-0.5 size-9 shrink-0 border'>
                        <AvatarFallback className='text-xs font-medium'>
                          {getDisplayNameInitials(item.actor)}
                        </AvatarFallback>
                      </Avatar>

                      <div className='min-w-0 flex-1 space-y-1'>
                        <div className='flex flex-wrap items-center gap-2'>
                          <p className='text-sm font-medium'>{item.title}</p>
                          {item.unread && (
                            <>
                              <span
                                className='size-2 rounded-full bg-primary'
                                aria-hidden='true'
                              />
                              <span className='sr-only'>Unread</span>
                            </>
                          )}
                          <Badge
                            variant='secondary'
                            className='text-xs capitalize'
                          >
                            {item.category}
                          </Badge>
                        </div>
                        <p className='text-xs text-muted-foreground'>
                          {item.description}
                        </p>
                        {item.category === 'requests' &&
                          item.actionState === 'pending' && (
                            <div className='flex items-center gap-2 pt-1.5'>
                              <Button
                                type='button'
                                size='sm'
                                className='h-8 gap-1 px-2.5 text-xs'
                                onClick={() =>
                                  handleRequestDecision(
                                    item.id,
                                    item.actor,
                                    'accepted'
                                  )
                                }
                              >
                                <Check
                                  className='size-3.5'
                                  aria-hidden='true'
                                />
                                Accept
                              </Button>
                              <Button
                                type='button'
                                variant='outline'
                                size='sm'
                                className='h-8 gap-1 px-2.5 text-xs'
                                onClick={() =>
                                  handleRequestDecision(
                                    item.id,
                                    item.actor,
                                    'declined'
                                  )
                                }
                              >
                                <X className='size-3.5' aria-hidden='true' />
                                Decline
                              </Button>
                            </div>
                          )}
                        {item.category === 'requests' &&
                          item.actionState &&
                          item.actionState !== 'pending' && (
                            <p className='pt-0.5 text-xs font-medium text-muted-foreground capitalize'>
                              Request {item.actionState}
                            </p>
                          )}
                        <p className='text-xs text-muted-foreground/80'>
                          {item.time}
                        </p>
                      </div>

                      <DropdownMenu modal={false}>
                        <DropdownMenuTrigger asChild>
                          <Button
                            type='button'
                            variant='ghost'
                            size='icon'
                            className='size-8 shrink-0'
                            aria-label={`Actions for ${item.title}`}
                          >
                            <Ellipsis className='size-4' aria-hidden='true' />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align='end'>
                          <DropdownMenuItem
                            onSelect={() => toggleRead(item.id)}
                          >
                            <MailOpen className='size-4' aria-hidden='true' />
                            {item.unread ? 'Mark as read' : 'Mark as unread'}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onSelect={() => archiveItem(item.id)}
                          >
                            <Archive className='size-4' aria-hidden='true' />
                            Archive
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}

            {hasMore && (
              <div className='flex justify-center pt-1'>
                <Button
                  type='button'
                  variant='outline'
                  onClick={() => setVisibleLimit((n) => n + 10)}
                >
                  Load more ({filtered.length - visibleItems.length} remaining)
                </Button>
              </div>
            )}
          </div>
        )}
      </Main>
    </>
  )
}
