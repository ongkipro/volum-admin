import { useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { format } from 'date-fns'
import {
  Archive,
  ArchiveX,
  Check,
  Clock,
  FileText,
  Forward,
  Inbox,
  Mail,
  MailCheck,
  Menu,
  MoreVertical,
  Reply,
  ReplyAll,
  Search,
  Send,
  SquarePen,
  Star,
  Tag,
  Trash2,
  VolumeX,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import { cn, getDisplayNameInitials } from '@/lib/utils'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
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
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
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
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  INITIAL_MAIL_MESSAGES,
  MAIL_ACCOUNTS,
  type MailCategory,
  type MailFolder,
  type MailMessage,
} from './productivity-data'

const COMPACT_MAIL_QUERY = '(max-width: 1023px)'

function useIsCompactMail() {
  return useSyncExternalStore(
    (callback) => {
      const mql = window.matchMedia(COMPACT_MAIL_QUERY)
      mql.addEventListener('change', callback)
      return () => mql.removeEventListener('change', callback)
    },
    () => window.matchMedia(COMPACT_MAIL_QUERY).matches,
    () => false
  )
}

const FOLDER_ITEMS: {
  id: MailFolder
  label: string
  icon: typeof Inbox
  countMode: 'unread' | 'total'
  hideWhenEmpty?: boolean
}[] = [
  { id: 'inbox', label: 'Inbox', icon: Inbox, countMode: 'unread' },
  { id: 'drafts', label: 'Drafts', icon: FileText, countMode: 'total' },
  { id: 'sent', label: 'Sent', icon: Send, countMode: 'total' },
  { id: 'junk', label: 'Junk', icon: ArchiveX, countMode: 'total' },
  { id: 'trash', label: 'Trash', icon: Trash2, countMode: 'total' },
  { id: 'archive', label: 'Archive', icon: Archive, countMode: 'total' },
  {
    id: 'snoozed',
    label: 'Snoozed',
    icon: Clock,
    countMode: 'total',
    hideWhenEmpty: true,
  },
]

const CATEGORY_ITEMS: {
  id: MailCategory
  label: string
  dotClass: string
}[] = [
  { id: 'social', label: 'Social', dotClass: 'bg-indigo-500' },
  { id: 'updates', label: 'Updates', dotClass: 'bg-teal-500' },
  { id: 'forums', label: 'Forums', dotClass: 'bg-orange-500' },
  { id: 'shopping', label: 'Shopping', dotClass: 'bg-lime-500' },
  { id: 'promotions', label: 'Promotions', dotClass: 'bg-pink-500' },
]

const SNOOZE_PRESETS = [
  { id: 'later-today', label: 'Later today', hint: 'Today, 6:00 PM' },
  { id: 'tomorrow', label: 'Tomorrow', hint: 'Tomorrow, 9:00 AM' },
  { id: 'weekend', label: 'This weekend', hint: 'Sat, 9:00 AM' },
  { id: 'next-week', label: 'Next week', hint: 'Mon, 9:00 AM' },
] as const

const AVAILABLE_LABELS = ['work', 'important', 'meeting', 'personal', 'budget']

function ToolbarIconButton({
  label,
  disabled,
  className,
  onClick,
  children,
}: {
  label: string
  disabled?: boolean
  className?: string
  onClick?: () => void
  children: React.ReactNode
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type='button'
          size='icon'
          variant='ghost'
          aria-label={label}
          disabled={disabled}
          onClick={onClick}
          className={cn('size-8 shrink-0', className)}
        >
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent side='bottom'>{label}</TooltipContent>
    </Tooltip>
  )
}

function MailNavPanel({
  accountId,
  onAccountChange,
  folder,
  categoryFilter,
  onSelectFolder,
  onSelectCategory,
  onOpenCompose,
  accountMessages,
  onCloseMobile,
}: {
  accountId: string
  onAccountChange: (nextAccountId: string) => void
  folder: MailFolder
  categoryFilter: MailCategory | null
  onSelectFolder: (nextFolder: MailFolder) => void
  onSelectCategory: (nextCategory: MailCategory) => void
  onOpenCompose: () => void
  accountMessages: MailMessage[]
  onCloseMobile?: () => void
}) {
  const folderCounts = useMemo(() => {
    const counts: Record<MailFolder, number> = {
      inbox: 0,
      drafts: 0,
      sent: 0,
      junk: 0,
      trash: 0,
      archive: 0,
      snoozed: 0,
    }
    for (const msg of accountMessages) {
      if (msg.folder === 'inbox') {
        if (msg.unread) counts.inbox += 1
      } else {
        counts[msg.folder] += 1
      }
    }
    return counts
  }, [accountMessages])

  const categoryCounts = useMemo(() => {
    const counts: Record<MailCategory, number> = {
      social: 0,
      updates: 0,
      forums: 0,
      shopping: 0,
      promotions: 0,
    }
    for (const msg of accountMessages) {
      if (msg.category && msg.folder !== 'trash' && msg.folder !== 'junk') {
        counts[msg.category] += 1
      }
    }
    return counts
  }, [accountMessages])

  const activeAccount =
    MAIL_ACCOUNTS.find((acc) => acc.id === accountId) ?? MAIL_ACCOUNTS[0]

  return (
    <div className='flex h-full min-h-0 flex-col'>
      <div className='flex h-13 shrink-0 items-center gap-1.5 border-b px-3'>
        <Select value={accountId} onValueChange={onAccountChange}>
          <SelectTrigger
            aria-label='Select account'
            className='h-9 min-w-0 flex-1 justify-between px-2.5 shadow-none'
          >
            <div className='flex min-w-0 items-center gap-2'>
              <MailCheck
                className='size-4 shrink-0 text-foreground'
                aria-hidden='true'
              />
              <SelectValue>
                <span className='truncate font-medium'>
                  {activeAccount.label}
                </span>
              </SelectValue>
            </div>
          </SelectTrigger>
          <SelectContent align='start'>
            {MAIL_ACCOUNTS.map((acc) => (
              <SelectItem key={acc.id} value={acc.id}>
                <div className='flex flex-col'>
                  <span className='font-medium'>{acc.label}</span>
                  <span className='text-xs text-muted-foreground'>
                    {acc.email}
                  </span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {onCloseMobile && (
          <Button
            type='button'
            size='icon'
            variant='ghost'
            aria-label='Close folders'
            onClick={onCloseMobile}
            className='size-9 shrink-0'
          >
            <X className='size-4' aria-hidden='true' />
          </Button>
        )}
      </div>

      <ScrollArea className='min-h-0 flex-1 overflow-hidden'>
        <nav aria-label='Mail folders and categories' className='space-y-1 p-2'>
          {FOLDER_ITEMS.map((item) => {
            const count = folderCounts[item.id]
            const isSelected = categoryFilter === null && folder === item.id
            if (item.hideWhenEmpty && count === 0 && !isSelected) return null
            const Icon = item.icon
            return (
              <Button
                key={item.id}
                type='button'
                variant='ghost'
                aria-current={isSelected ? 'page' : undefined}
                onClick={() => onSelectFolder(item.id)}
                className={cn(
                  'h-10 w-full justify-start gap-2.5 px-3 font-medium transition-colors duration-150 lg:h-9',
                  isSelected
                    ? 'bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )}
              >
                <Icon className='size-4 shrink-0' aria-hidden='true' />
                <span className='truncate'>{item.label}</span>
                {count > 0 && (
                  <span
                    className={cn(
                      'ms-auto rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums',
                      isSelected
                        ? 'bg-primary-foreground/20 text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    )}
                  >
                    {count}
                  </span>
                )}
              </Button>
            )
          })}

          <Separator className='my-2' />

          <div className='px-3 pt-1 pb-1 text-[11px] font-medium tracking-wider text-muted-foreground uppercase'>
            Categories
          </div>
          {CATEGORY_ITEMS.map((cat) => {
            const count = categoryCounts[cat.id]
            const isSelected = categoryFilter === cat.id
            return (
              <Button
                key={cat.id}
                type='button'
                variant='ghost'
                aria-current={isSelected ? 'page' : undefined}
                onClick={() => onSelectCategory(cat.id)}
                className={cn(
                  'h-10 w-full justify-start gap-2.5 px-3 font-medium transition-colors duration-150 lg:h-9',
                  isSelected
                    ? 'bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )}
              >
                <span
                  className={cn(
                    'size-2.5 shrink-0 rounded-full',
                    cat.dotClass,
                    isSelected && 'ring-2 ring-primary-foreground/50'
                  )}
                  aria-hidden='true'
                />
                <span className='truncate'>{cat.label}</span>
                {count > 0 && (
                  <span
                    className={cn(
                      'ms-auto rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums',
                      isSelected
                        ? 'bg-primary-foreground/20 text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    )}
                  >
                    {count}
                  </span>
                )}
              </Button>
            )
          })}
        </nav>
      </ScrollArea>

      <div className='shrink-0 border-t p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]'>
        <Button
          type='button'
          onClick={onOpenCompose}
          className='h-9 w-full gap-2'
        >
          <SquarePen className='size-4' aria-hidden='true' />
          Compose
        </Button>
      </div>
    </div>
  )
}

function MailReaderPanel({
  activeMessage,
  isCompact,
  replyText,
  replyMode,
  onChangeReplyText,
  onSendReply,
  onSetReplyMode,
  onMoveFolder,
  onSnooze,
  onForward,
  onToggleUnread,
  onToggleStar,
  onToggleLabel,
  onToggleMute,
  onCloseMobile,
}: {
  activeMessage: MailMessage | null
  isCompact: boolean
  replyText: string
  replyMode: 'reply' | 'reply-all'
  onChangeReplyText: (text: string) => void
  onSendReply: () => void
  onSetReplyMode: (mode: 'reply' | 'reply-all') => void
  onMoveFolder: (id: string, nextFolder: MailFolder) => void
  onSnooze: (id: string, untilLabel: string) => void
  onForward: (message: MailMessage) => void
  onToggleUnread: (id: string) => void
  onToggleStar: (id: string) => void
  onToggleLabel: (id: string, label: string) => void
  onToggleMute: (id: string, muted: boolean) => void
  onCloseMobile?: () => void
}) {
  const [snoozeOpen, setSnoozeOpen] = useState(false)
  const [snoozeDate, setSnoozeDate] = useState<Date | undefined>(undefined)
  const replyInputRef = useRef<HTMLTextAreaElement>(null)

  const focusReply = (mode: 'reply' | 'reply-all') => {
    onSetReplyMode(mode)
    replyInputRef.current?.focus()
  }

  return (
    <div className='flex h-full min-h-0 flex-1 flex-col overflow-hidden'>
      <div className='flex h-13 shrink-0 items-center justify-between gap-1 border-b px-2.5 sm:px-3'>
        <div className='flex items-center gap-0.5 sm:gap-1'>
          <ToolbarIconButton
            label='Archive'
            disabled={!activeMessage}
            onClick={() =>
              activeMessage && onMoveFolder(activeMessage.id, 'archive')
            }
          >
            <Archive className='size-4' aria-hidden='true' />
          </ToolbarIconButton>
          <ToolbarIconButton
            label='Move to junk'
            disabled={!activeMessage}
            onClick={() =>
              activeMessage && onMoveFolder(activeMessage.id, 'junk')
            }
          >
            <ArchiveX className='size-4' aria-hidden='true' />
          </ToolbarIconButton>
          <ToolbarIconButton
            label='Move to trash'
            disabled={!activeMessage}
            onClick={() =>
              activeMessage && onMoveFolder(activeMessage.id, 'trash')
            }
          >
            <Trash2 className='size-4' aria-hidden='true' />
          </ToolbarIconButton>
          <Separator
            orientation='vertical'
            className='mx-1 hidden h-5 sm:block'
          />
          <Popover open={snoozeOpen} onOpenChange={setSnoozeOpen}>
            <Tooltip>
              <TooltipTrigger asChild>
                <PopoverTrigger asChild>
                  <Button
                    type='button'
                    size='icon'
                    variant='ghost'
                    aria-label='Snooze'
                    disabled={!activeMessage}
                    className='size-8 shrink-0'
                  >
                    <Clock className='size-4' aria-hidden='true' />
                  </Button>
                </PopoverTrigger>
              </TooltipTrigger>
              <TooltipContent side='bottom'>Snooze</TooltipContent>
            </Tooltip>
            <PopoverContent
              align={isCompact ? 'center' : 'start'}
              className='w-auto p-0'
            >
              <div className='flex flex-col sm:flex-row'>
                <div className='space-y-1 border-b p-2 sm:w-52 sm:border-e sm:border-b-0'>
                  <div className='px-2 py-1 text-xs font-semibold text-muted-foreground'>
                    Snooze until
                  </div>
                  {SNOOZE_PRESETS.map((preset) => (
                    <Button
                      key={preset.id}
                      type='button'
                      variant='ghost'
                      size='sm'
                      onClick={() => {
                        if (!activeMessage) return
                        onSnooze(activeMessage.id, preset.hint)
                        setSnoozeOpen(false)
                      }}
                      className='h-auto w-full justify-between px-2 py-1.5 text-xs font-normal'
                    >
                      <span className='font-medium'>{preset.label}</span>
                      <span className='text-muted-foreground'>
                        {preset.hint}
                      </span>
                    </Button>
                  ))}
                </div>
                <Calendar
                  mode='single'
                  selected={snoozeDate}
                  onSelect={(day) => {
                    if (!day || !activeMessage) return
                    setSnoozeDate(day)
                    onSnooze(activeMessage.id, format(day, 'EEE, MMM d'))
                    setSnoozeOpen(false)
                  }}
                />
              </div>
            </PopoverContent>
          </Popover>
        </div>

        <div className='flex items-center gap-0.5 sm:gap-1'>
          <ToolbarIconButton
            label='Reply'
            disabled={!activeMessage}
            onClick={() => focusReply('reply')}
          >
            <Reply className='size-4' aria-hidden='true' />
          </ToolbarIconButton>
          <ToolbarIconButton
            label='Reply all'
            disabled={!activeMessage}
            onClick={() => focusReply('reply-all')}
          >
            <ReplyAll className='size-4' aria-hidden='true' />
          </ToolbarIconButton>
          <ToolbarIconButton
            label='Forward'
            disabled={!activeMessage}
            onClick={() => activeMessage && onForward(activeMessage)}
          >
            <Forward className='size-4' aria-hidden='true' />
          </ToolbarIconButton>
          <Separator
            orientation='vertical'
            className='mx-1 hidden h-5 sm:block'
          />
          <DropdownMenu modal={false}>
            <Tooltip>
              <TooltipTrigger asChild>
                <DropdownMenuTrigger asChild>
                  <Button
                    type='button'
                    size='icon'
                    variant='ghost'
                    aria-label='More'
                    disabled={!activeMessage}
                    className='size-8 shrink-0'
                  >
                    <MoreVertical className='size-4' aria-hidden='true' />
                  </Button>
                </DropdownMenuTrigger>
              </TooltipTrigger>
              <TooltipContent side='bottom'>More</TooltipContent>
            </Tooltip>
            <DropdownMenuContent align='end' className='w-48'>
              <DropdownMenuItem
                onSelect={() =>
                  activeMessage && onToggleUnread(activeMessage.id)
                }
              >
                <Mail className='size-4' aria-hidden='true' />
                {activeMessage?.unread ? 'Mark as read' : 'Mark as unread'}
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => activeMessage && onToggleStar(activeMessage.id)}
              >
                <Star className='size-4' aria-hidden='true' />
                {activeMessage?.starred ? 'Remove star' : 'Star thread'}
              </DropdownMenuItem>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <Tag className='me-2 size-4' aria-hidden='true' />
                  Add label
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  {AVAILABLE_LABELS.map((label) => (
                    <DropdownMenuCheckboxItem
                      key={label}
                      checked={Boolean(activeMessage?.labels.includes(label))}
                      onCheckedChange={() =>
                        activeMessage && onToggleLabel(activeMessage.id, label)
                      }
                    >
                      {label}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={() =>
                  activeMessage &&
                  onToggleMute(activeMessage.id, !activeMessage.muted)
                }
              >
                <VolumeX className='size-4' aria-hidden='true' />
                {activeMessage?.muted ? 'Unmute thread' : 'Mute thread'}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          {onCloseMobile && (
            <Button
              type='button'
              size='icon'
              variant='ghost'
              aria-label='Close message'
              onClick={onCloseMobile}
              className='size-8 shrink-0 lg:hidden'
            >
              <X className='size-4' aria-hidden='true' />
            </Button>
          )}
        </div>
      </div>

      {!activeMessage ? (
        <div className='flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center'>
          <div className='flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground'>
            <Mail className='size-5' aria-hidden='true' />
          </div>
          <p className='text-sm font-medium text-muted-foreground'>
            No message selected
          </p>
          <p className='max-w-xs text-xs text-muted-foreground'>
            Pick a conversation from your mailbox list to read or reply.
          </p>
        </div>
      ) : (
        <>
          <div className='flex shrink-0 items-start justify-between gap-3 border-b p-4'>
            <div className='flex min-w-0 items-start gap-3'>
              <Avatar className='size-10 shrink-0'>
                <AvatarFallback className='bg-muted text-xs font-semibold'>
                  {getDisplayNameInitials(activeMessage.from)}
                </AvatarFallback>
              </Avatar>
              <div className='min-w-0 space-y-0.5'>
                <div className='flex flex-wrap items-center gap-1.5'>
                  <span className='truncate text-sm font-semibold'>
                    {activeMessage.from}
                  </span>
                  {activeMessage.starred && (
                    <Star
                      className='size-3.5 fill-amber-500 text-amber-500'
                      aria-hidden='true'
                    />
                  )}
                  {activeMessage.muted && (
                    <Badge
                      variant='outline'
                      className='gap-1 px-1.5 text-[10px]'
                    >
                      <VolumeX className='size-2.5' aria-hidden='true' />
                      Muted
                    </Badge>
                  )}
                </div>
                <div className='truncate text-xs font-medium'>
                  {activeMessage.subject}
                </div>
                <div className='truncate text-xs text-muted-foreground'>
                  Reply-To: {activeMessage.email}
                </div>
              </div>
            </div>
            <div className='shrink-0 text-end text-xs text-muted-foreground tabular-nums'>
              {activeMessage.fullDate}
            </div>
          </div>

          <ScrollArea className='min-h-0 flex-1 overflow-hidden'>
            <div className='space-y-4 p-4 sm:p-5'>
              <div className='text-sm leading-relaxed whitespace-pre-line'>
                {activeMessage.body}
              </div>

              {activeMessage.labels.length > 0 && (
                <div className='flex flex-wrap gap-1.5 pt-1'>
                  {activeMessage.labels.map((label) => (
                    <Badge
                      key={label}
                      variant={label === 'work' ? 'default' : 'secondary'}
                      className='text-[11px] font-medium'
                    >
                      {label}
                    </Badge>
                  ))}
                </div>
              )}

              {activeMessage.replies && activeMessage.replies.length > 0 && (
                <div className='space-y-2.5 border-t pt-4'>
                  {activeMessage.replies.map((reply) => (
                    <div
                      key={reply.id}
                      className='rounded-lg border bg-muted/30 p-3 text-sm'
                    >
                      <div className='mb-1 flex items-center justify-between gap-2 text-xs text-muted-foreground'>
                        <span className='font-semibold text-foreground'>
                          {reply.author}{' '}
                          <span className='font-normal text-muted-foreground'>
                            (
                            {reply.mode === 'reply-all' ? 'Reply all' : 'Reply'}
                            )
                          </span>
                        </span>
                        <span className='tabular-nums'>{reply.time}</span>
                      </div>
                      <p className='leading-relaxed whitespace-pre-line'>
                        {reply.body}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </ScrollArea>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              onSendReply()
            }}
            className='shrink-0 border-t p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:p-4'
          >
            <Textarea
              ref={replyInputRef}
              value={replyText}
              onChange={(e) => onChangeReplyText(e.target.value)}
              placeholder={
                replyMode === 'reply-all'
                  ? `Reply all to ${activeMessage.from}...`
                  : `Reply ${activeMessage.from}...`
              }
              aria-label='Quick reply'
              className='min-h-20 resize-none'
            />
            <div className='mt-3 flex items-center justify-between gap-2'>
              <Label
                htmlFor='mail-mute-thread'
                className='flex cursor-pointer items-center gap-2 text-xs font-normal text-muted-foreground'
              >
                <Switch
                  id='mail-mute-thread'
                  checked={Boolean(activeMessage.muted)}
                  onCheckedChange={(checked) =>
                    onToggleMute(activeMessage.id, checked)
                  }
                />
                Mute this thread
              </Label>
              <Button
                type='submit'
                size='sm'
                disabled={!replyText.trim()}
                className='gap-1.5'
              >
                <Check className='size-3.5 sm:hidden' aria-hidden='true' />
                Send
              </Button>
            </div>
          </form>
        </>
      )}
    </div>
  )
}

export function MailApp() {
  const isCompact = useIsCompactMail()
  const [messages, setMessages] = useState<MailMessage[]>(INITIAL_MAIL_MESSAGES)
  const [accountId, setAccountId] = useState<string>(MAIL_ACCOUNTS[0].id)
  const [folder, setFolder] = useState<MailFolder>('inbox')
  const [categoryFilter, setCategoryFilter] = useState<MailCategory | null>(
    null
  )
  const [unreadOnly, setUnreadOnly] = useState(false)
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(
    INITIAL_MAIL_MESSAGES[0].id
  )
  const [replyText, setReplyText] = useState('')
  const [replyMode, setReplyMode] = useState<'reply' | 'reply-all'>('reply')
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false)
  const [composeOpen, setComposeOpen] = useState(false)
  const [toEmail, setToEmail] = useState('')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')

  const accountMessages = useMemo(
    () => messages.filter((m) => m.accountId === accountId),
    [messages, accountId]
  )

  const visibleMessages = useMemo(() => {
    const q = query.trim().toLowerCase()
    return accountMessages.filter((m) => {
      const matchesBucket = categoryFilter
        ? m.category === categoryFilter &&
          m.folder !== 'trash' &&
          m.folder !== 'junk'
        : m.folder === folder
      if (!matchesBucket) return false
      if (unreadOnly && !m.unread) return false
      if (!q) return true
      return (
        m.from.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q) ||
        m.preview.toLowerCase().includes(q) ||
        m.labels.some((l) => l.toLowerCase().includes(q))
      )
    })
  }, [accountMessages, categoryFilter, folder, unreadOnly, query])

  const activeMessage =
    visibleMessages.find((m) => m.id === selectedId) ??
    (!isCompact ? (visibleMessages[0] ?? null) : null)

  const activeHeading = categoryFilter
    ? (CATEGORY_ITEMS.find((c) => c.id === categoryFilter)?.label ?? 'Category')
    : (FOLDER_ITEMS.find((f) => f.id === folder)?.label ?? 'Inbox')

  const handleAccountChange = (nextAccountId: string) => {
    setAccountId(nextAccountId)
    setSelectedId(null)
    setMobileDetailOpen(false)
  }

  const handleSelectFolder = (nextFolder: MailFolder) => {
    setCategoryFilter(null)
    setFolder(nextFolder)
    setSelectedId(null)
    setMobileNavOpen(false)
    setMobileDetailOpen(false)
  }

  const handleSelectCategory = (nextCategory: MailCategory) => {
    setCategoryFilter(nextCategory)
    setSelectedId(null)
    setMobileNavOpen(false)
    setMobileDetailOpen(false)
  }

  const handleSelectMessage = (msg: MailMessage) => {
    setSelectedId(msg.id)
    setReplyMode('reply')
    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, unread: false } : m))
    )
    if (isCompact) {
      setMobileDetailOpen(true)
    }
  }

  const handleMoveFolder = (id: string, nextFolder: MailFolder) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, folder: nextFolder } : m))
    )
    if (selectedId === id) {
      setSelectedId(null)
      setMobileDetailOpen(false)
    }
    const label =
      FOLDER_ITEMS.find((f) => f.id === nextFolder)?.label ?? nextFolder
    toast.success(`Moved message to ${label}.`)
  }

  const handleSnooze = (id: string, untilLabel: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, folder: 'snoozed' } : m))
    )
    if (selectedId === id) {
      setSelectedId(null)
      setMobileDetailOpen(false)
    }
    toast.success(`Snoozed until ${untilLabel}.`)
  }

  const handleToggleUnread = (id: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, unread: !m.unread } : m))
    )
  }

  const handleToggleStar = (id: string) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, starred: !m.starred } : m))
    )
  }

  const handleToggleLabel = (id: string, label: string) => {
    setMessages((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m
        const has = m.labels.includes(label)
        return {
          ...m,
          labels: has
            ? m.labels.filter((l) => l !== label)
            : [...m.labels, label],
        }
      })
    )
  }

  const handleToggleMute = (id: string, muted: boolean) => {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, muted } : m)))
    toast.success(muted ? 'Thread muted.' : 'Thread unmuted.')
  }

  const handleSendReply = () => {
    const trimmed = replyText.trim()
    if (!activeMessage || !trimmed) return
    setMessages((prev) =>
      prev.map((m) =>
        m.id === activeMessage.id
          ? {
              ...m,
              replies: [
                ...(m.replies ?? []),
                {
                  id: `rep-${Date.now()}`,
                  author: 'You',
                  time: 'Just now',
                  body: trimmed,
                  mode: replyMode,
                },
              ],
            }
          : m
      )
    )
    setReplyText('')
    toast.success(`Reply sent to ${activeMessage.from} (demo).`)
  }

  const openComposeModal = (prefill?: {
    to?: string
    subject?: string
    body?: string
  }) => {
    setToEmail(prefill?.to ?? '')
    setSubject(prefill?.subject ?? '')
    setBody(prefill?.body ?? '')
    setMobileNavOpen(false)
    setComposeOpen(true)
  }

  const handleForward = (msg: MailMessage) => {
    openComposeModal({
      to: '',
      subject: msg.subject.startsWith('Fwd:')
        ? msg.subject
        : `Fwd: ${msg.subject}`,
      body: `\n\n---------- Forwarded message ----------\nFrom: ${msg.from} <${msg.email}>\nDate: ${msg.fullDate}\n\n${msg.body}`,
    })
  }

  return (
    <>
      <AppHeader fixed={false} />
      <Main fixed className='min-h-0 p-2 sm:p-4'>
        <div className='flex min-h-0 flex-1 overflow-hidden rounded-xl border bg-background'>
          <aside className='hidden w-[224px] shrink-0 flex-col border-e lg:flex xl:w-[244px]'>
            <MailNavPanel
              accountId={accountId}
              onAccountChange={handleAccountChange}
              folder={folder}
              categoryFilter={categoryFilter}
              onSelectFolder={handleSelectFolder}
              onSelectCategory={handleSelectCategory}
              onOpenCompose={() => openComposeModal()}
              accountMessages={accountMessages}
            />
          </aside>

          <section
            aria-label='Message list'
            className='flex min-h-0 min-w-0 flex-1 flex-col lg:w-[340px] lg:flex-none lg:border-e xl:w-[380px]'
          >
            <div className='flex h-13 shrink-0 items-center justify-between gap-2 border-b px-3 sm:px-4'>
              <div className='flex min-w-0 items-center gap-2'>
                <Button
                  type='button'
                  size='icon'
                  variant='ghost'
                  aria-label='Open mail folders'
                  onClick={() => setMobileNavOpen(true)}
                  className='size-9 shrink-0 lg:hidden'
                >
                  <Menu className='size-4' aria-hidden='true' />
                </Button>
                <h1 className='truncate text-lg font-bold tracking-tight'>
                  {activeHeading}
                </h1>
              </div>

              <div className='flex shrink-0 items-center gap-1.5'>
                <Tabs
                  value={unreadOnly ? 'unread' : 'all'}
                  onValueChange={(v) => setUnreadOnly(v === 'unread')}
                >
                  <TabsList className='h-8'>
                    <TabsTrigger value='all' className='px-2.5 text-xs'>
                      All
                    </TabsTrigger>
                    <TabsTrigger value='unread' className='px-2.5 text-xs'>
                      Unread
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
                <Button
                  type='button'
                  size='icon'
                  variant='ghost'
                  aria-label='Compose email'
                  onClick={() => openComposeModal()}
                  className='size-9 lg:hidden'
                >
                  <SquarePen className='size-4' aria-hidden='true' />
                </Button>
              </div>
            </div>

            <div className='shrink-0 p-3 pb-2'>
              <div className='relative'>
                <Search
                  className='pointer-events-none absolute inset-s-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground'
                  aria-hidden='true'
                />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder='Search'
                  aria-label='Search mail'
                  className='h-9 ps-8 pe-8 shadow-none'
                />
                {query && (
                  <Button
                    type='button'
                    size='icon'
                    variant='ghost'
                    aria-label='Clear mail search'
                    onClick={() => setQuery('')}
                    className='absolute inset-e-1 top-1/2 size-7 -translate-y-1/2 text-muted-foreground'
                  >
                    <X className='size-3.5' aria-hidden='true' />
                  </Button>
                )}
              </div>
            </div>

            <ScrollArea className='min-h-0 flex-1 overflow-hidden'>
              <div className='space-y-2 p-3 pt-1'>
                {visibleMessages.length === 0 ? (
                  <div className='flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-4 py-12 text-center'>
                    <Inbox
                      className='size-8 text-muted-foreground/60'
                      aria-hidden='true'
                    />
                    <p className='text-sm font-medium'>No messages found</p>
                    <p className='text-xs text-muted-foreground'>
                      {query || unreadOnly
                        ? 'Try clearing your search query or switching back to All.'
                        : `Nothing in ${activeHeading} for this account.`}
                    </p>
                    {(query || unreadOnly) && (
                      <Button
                        type='button'
                        variant='outline'
                        size='sm'
                        onClick={() => {
                          setQuery('')
                          setUnreadOnly(false)
                        }}
                      >
                        Reset filters
                      </Button>
                    )}
                  </div>
                ) : (
                  visibleMessages.map((msg) => {
                    const isSelected = activeMessage?.id === msg.id
                    return (
                      <button
                        key={msg.id}
                        type='button'
                        onClick={() => handleSelectMessage(msg)}
                        className={cn(
                          'w-full min-w-0 overflow-hidden rounded-lg border p-3 text-start transition-colors duration-150',
                          isSelected
                            ? 'border-border bg-accent/80 shadow-2xs'
                            : 'border-border/80 bg-card hover:bg-accent/40'
                        )}
                      >
                        <div className='flex items-center justify-between gap-2'>
                          <div className='flex min-w-0 items-center gap-1.5'>
                            <span
                              className={cn(
                                'truncate text-sm',
                                msg.unread ? 'font-bold' : 'font-semibold'
                              )}
                            >
                              {msg.from}
                            </span>
                            {msg.unread && (
                              <span
                                className='size-2 shrink-0 rounded-full bg-blue-600 dark:bg-blue-400'
                                aria-label='Unread'
                              />
                            )}
                            {msg.starred && (
                              <Star
                                className='size-3.5 shrink-0 fill-amber-500 text-amber-500'
                                aria-hidden='true'
                              />
                            )}
                          </div>
                          <span className='shrink-0 text-xs text-muted-foreground tabular-nums'>
                            {msg.time}
                          </span>
                        </div>
                        <div className='mt-1 truncate text-xs font-medium'>
                          {msg.subject}
                        </div>
                        <div className='mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground'>
                          {msg.preview}
                        </div>
                        {msg.labels.length > 0 && (
                          <div className='mt-2.5 flex flex-wrap items-center gap-1.5'>
                            {msg.labels.map((label) => (
                              <Badge
                                key={label}
                                variant={
                                  label === 'work' ? 'default' : 'secondary'
                                }
                                className='px-2 py-0 text-[11px] font-medium'
                              >
                                {label}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </button>
                    )
                  })
                )}
              </div>
            </ScrollArea>
          </section>

          <section
            aria-label='Message reader'
            className='hidden min-h-0 min-w-0 flex-1 flex-col lg:flex'
          >
            <MailReaderPanel
              activeMessage={activeMessage}
              isCompact={isCompact}
              replyText={replyText}
              replyMode={replyMode}
              onChangeReplyText={setReplyText}
              onSendReply={handleSendReply}
              onSetReplyMode={setReplyMode}
              onMoveFolder={handleMoveFolder}
              onSnooze={handleSnooze}
              onForward={handleForward}
              onToggleUnread={handleToggleUnread}
              onToggleStar={handleToggleStar}
              onToggleLabel={handleToggleLabel}
              onToggleMute={handleToggleMute}
            />
          </section>
        </div>

        <Sheet
          open={isCompact && mobileNavOpen}
          onOpenChange={setMobileNavOpen}
        >
          <SheetContent
            side='left'
            className='flex w-[280px] max-w-[85vw] flex-col gap-0 p-0 [&>button]:hidden'
          >
            <SheetHeader className='sr-only'>
              <SheetTitle>Mail folders</SheetTitle>
              <SheetDescription>
                Switch mail accounts, folders, and categories.
              </SheetDescription>
            </SheetHeader>
            <MailNavPanel
              accountId={accountId}
              onAccountChange={handleAccountChange}
              folder={folder}
              categoryFilter={categoryFilter}
              onSelectFolder={handleSelectFolder}
              onSelectCategory={handleSelectCategory}
              onOpenCompose={() => openComposeModal()}
              accountMessages={accountMessages}
              onCloseMobile={() => setMobileNavOpen(false)}
            />
          </SheetContent>
        </Sheet>

        <Sheet
          open={isCompact && mobileDetailOpen && Boolean(activeMessage)}
          onOpenChange={setMobileDetailOpen}
        >
          <SheetContent
            side='bottom'
            onOpenAutoFocus={(e) => e.preventDefault()}
            className='flex h-[88dvh] flex-col gap-0 overflow-hidden rounded-t-2xl p-0 [&>button]:hidden'
          >
            <SheetHeader className='sr-only'>
              <SheetTitle>Email message</SheetTitle>
              <SheetDescription>
                Read, organize, and reply to the selected email thread.
              </SheetDescription>
            </SheetHeader>
            <div className='mx-auto mt-2 mb-1 h-1 w-10 shrink-0 rounded-full bg-muted-foreground/25' />
            <MailReaderPanel
              activeMessage={activeMessage}
              isCompact={isCompact}
              replyText={replyText}
              replyMode={replyMode}
              onChangeReplyText={setReplyText}
              onSendReply={handleSendReply}
              onSetReplyMode={setReplyMode}
              onMoveFolder={handleMoveFolder}
              onSnooze={handleSnooze}
              onForward={handleForward}
              onToggleUnread={handleToggleUnread}
              onToggleStar={handleToggleStar}
              onToggleLabel={handleToggleLabel}
              onToggleMute={handleToggleMute}
              onCloseMobile={() => setMobileDetailOpen(false)}
            />
          </SheetContent>
        </Sheet>

        <Dialog open={composeOpen} onOpenChange={setComposeOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>New email message</DialogTitle>
              <DialogDescription className='sr-only'>
                Compose and append a simulated outgoing message to the Sent
                folder.
              </DialogDescription>
            </DialogHeader>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!toEmail.trim() || !subject.trim()) return
                setMessages((prev) => [
                  {
                    id: `mail-${Date.now()}`,
                    accountId,
                    folder: 'sent',
                    from: 'You',
                    email: toEmail.trim(),
                    subject: subject.trim(),
                    preview: body.slice(0, 90),
                    body,
                    time: 'Just now',
                    fullDate: 'Dec 15, 2026, Just now',
                    unread: false,
                    starred: false,
                    muted: false,
                    labels: ['work'],
                  },
                  ...prev,
                ])
                setToEmail('')
                setSubject('')
                setBody('')
                setComposeOpen(false)
                toast.success('Sent message saved to Sent folder (demo).')
              }}
              className='space-y-3'
            >
              <div className='space-y-1.5'>
                <Label htmlFor='mail-to'>To</Label>
                <Input
                  id='mail-to'
                  type='email'
                  value={toEmail}
                  onChange={(e) => setToEmail(e.target.value)}
                  placeholder='partner@example.com'
                  required
                />
              </div>
              <div className='space-y-1.5'>
                <Label htmlFor='mail-subject'>Subject</Label>
                <Input
                  id='mail-subject'
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required
                />
              </div>
              <div className='space-y-1.5'>
                <Label htmlFor='mail-body'>Message</Label>
                <Textarea
                  id='mail-body'
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className='min-h-24'
                />
              </div>
              <DialogFooter>
                <Button
                  type='button'
                  variant='outline'
                  onClick={() => setComposeOpen(false)}
                >
                  Discard
                </Button>
                <Button type='submit'>Send</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}
