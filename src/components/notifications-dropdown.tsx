import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Bell, Check, CheckCheck, X } from 'lucide-react'
import { toast } from 'sonner'
import { cn, getDisplayNameInitials } from '@/lib/utils'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ScrollArea } from '@/components/ui/scroll-area'

type NotificationKind = 'info' | 'request' | 'billing' | 'security'

type NotificationItem = {
  id: string
  actor: string
  title: string
  description: string
  time: string
  unread: boolean
  kind: NotificationKind
  actionState?: 'pending' | 'accepted' | 'declined'
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    actor: 'Kenneth Thompson',
    title: 'Payment #84232 settled',
    description: '$316.00 payment from ken99@yahoo.com cleared.',
    time: '12 min ago',
    unread: true,
    kind: 'billing',
  },
  {
    id: 'notif-2',
    actor: 'Joaquina Weisenborn',
    title: 'Access request pending',
    description: 'Requested Billing Editor permission for Volum Store.',
    time: '1 hr ago',
    unread: true,
    kind: 'request',
    actionState: 'pending',
  },
  {
    id: 'notif-3',
    actor: 'Jackson Lee',
    title: 'Team role updated',
    description: 'Promoted Hally Gray to Developer in workspace settings.',
    time: '3 hrs ago',
    unread: true,
    kind: 'info',
  },
  {
    id: 'notif-4',
    actor: 'Volum Billing',
    title: 'Invoice INV-2026-0112 ready',
    description: 'Extra storage (100 GB) statement is ready to review.',
    time: 'Yesterday',
    unread: false,
    kind: 'billing',
  },
  {
    id: 'notif-5',
    actor: 'Security Monitor',
    title: 'New API key provisioned',
    description: 'Staging webhook key ending in af62 was created.',
    time: '2 days ago',
    unread: false,
    kind: 'security',
  },
]

export function NotificationsDropdown() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [items, setItems] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS)
  const unreadCount = items.filter((item) => item.unread).length

  const markAllRead = () => {
    setItems((prev) => prev.map((item) => ({ ...item, unread: false })))
    toast.success('All notifications marked as read.')
  }

  const handleRequestAction = (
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
      toast.success(`Approved access request from ${actor}.`)
    } else {
      toast.info(`Declined access request from ${actor}.`)
    }
  }

  const markRead = (id: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, unread: false } : item))
    )
  }

  return (
    <DropdownMenu modal={false} open={menuOpen} onOpenChange={setMenuOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant='ghost'
          size='icon'
          aria-label='Open notifications'
          className='relative rounded-full'
        >
          <Bell className='size-4' aria-hidden='true' />
          {unreadCount > 0 && (
            <span
              className='absolute inset-e-1.5 top-1.5 size-2 rounded-full bg-destructive ring-2 ring-background'
              aria-hidden='true'
            />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className='w-80 p-0 sm:w-96' align='end'>
        <DropdownMenuLabel className='flex items-center justify-between px-4 py-3 font-normal'>
          <div className='flex items-center gap-2'>
            <span className='text-sm font-semibold'>Notifications</span>
            {unreadCount > 0 && (
              <span className='rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground tabular-nums'>
                {unreadCount} new
              </span>
            )}
          </div>
          <div className='flex items-center gap-2'>
            {unreadCount > 0 && (
              <Button
                type='button'
                variant='ghost'
                size='sm'
                className='h-7 px-2 text-xs text-muted-foreground'
                onClick={markAllRead}
              >
                <CheckCheck className='size-3.5' aria-hidden='true' />
                Mark read
              </Button>
            )}
            <Link
              to='/pages/notifications'
              onClick={() => setMenuOpen(false)}
              className='text-xs font-medium text-primary hover:underline'
            >
              View all
            </Link>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className='m-0' />
        <ScrollArea className='h-80'>
          <div className='divide-y'>
            {items.map((item) => (
              <div
                key={item.id}
                className={cn(
                  'flex items-start gap-3 px-4 py-3 transition-colors hover:bg-accent/60',
                  item.unread && 'bg-muted/40'
                )}
              >
                <Avatar className='mt-0.5 size-8 shrink-0 border'>
                  <AvatarFallback className='text-xs'>
                    {getDisplayNameInitials(item.actor)}
                  </AvatarFallback>
                </Avatar>
                <div className='min-w-0 flex-1 space-y-1'>
                  <button
                    type='button'
                    onClick={() => markRead(item.id)}
                    className='block w-full rounded-sm text-start focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden'
                  >
                    <div className='flex items-center justify-between gap-2'>
                      <p className='truncate text-sm font-medium'>
                        {item.title}
                      </p>
                      {item.unread && (
                        <span
                          className='size-1.5 shrink-0 rounded-full bg-primary'
                          aria-label='Unread'
                        />
                      )}
                    </div>
                    <p className='mt-0.5 line-clamp-2 text-xs text-muted-foreground'>
                      {item.description}
                    </p>
                    <p className='mt-1 text-xs text-muted-foreground/80'>
                      {item.time}
                    </p>
                  </button>
                  {item.kind === 'request' &&
                    item.actionState === 'pending' && (
                      <div className='flex items-center gap-2 pt-1'>
                        <Button
                          type='button'
                          size='sm'
                          className='h-7 px-2.5 text-xs'
                          onClick={() =>
                            handleRequestAction(item.id, item.actor, 'accepted')
                          }
                        >
                          <Check className='size-3' aria-hidden='true' />
                          Accept
                        </Button>
                        <Button
                          type='button'
                          variant='outline'
                          size='sm'
                          className='h-7 px-2.5 text-xs'
                          onClick={() =>
                            handleRequestAction(item.id, item.actor, 'declined')
                          }
                        >
                          <X className='size-3' aria-hidden='true' />
                          Decline
                        </Button>
                      </div>
                    )}
                  {item.kind === 'request' &&
                    item.actionState &&
                    item.actionState !== 'pending' && (
                      <p className='text-xs font-medium text-muted-foreground capitalize'>
                        Request {item.actionState}
                      </p>
                    )}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
