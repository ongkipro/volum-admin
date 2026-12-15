import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import {
  ArrowUp,
  BookOpen,
  Code2,
  Compass,
  Copy,
  FileText,
  Globe,
  History,
  Mic,
  MoreHorizontal,
  Palette,
  PanelLeft,
  Paperclip,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { Textarea } from '@/components/ui/textarea'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  AI_MODELS,
  AI_V2_STARTER_MODES,
  INITIAL_AI_THREADS,
  type AiChatMessage,
  type AiThread,
} from './ai-data'

const COMPACT_QUERY = '(max-width: 1023px)'
const THREAD_GROUPS: AiThread['group'][] = [
  'Today',
  'Yesterday',
  'Previous 7 days',
]

const MODE_ICON = {
  summary: FileText,
  code: Code2,
  design: Palette,
  research: Globe,
} as const

function subscribeCompact(callback: () => void) {
  if (typeof window === 'undefined') return () => {}
  const mql = window.matchMedia(COMPACT_QUERY)
  mql.addEventListener('change', callback)
  return () => mql.removeEventListener('change', callback)
}

function getIsCompact() {
  if (typeof window === 'undefined') return false
  return window.matchMedia(COMPACT_QUERY).matches
}

function useIsCompactAiChat() {
  return useSyncExternalStore(subscribeCompact, getIsCompact, () => false)
}

function makeThreadTitle(prompt: string) {
  const clean = prompt.trim().replace(/\s+/g, ' ')
  return clean.length > 44 ? `${clean.slice(0, 44)}...` : clean
}

function buildDemoThreadReply(
  text: string,
  model: string,
  attachmentName?: string
) {
  const attachmentClause = attachmentName
    ? ` (referenced file: ${attachmentName})`
    : ''
  return `[${model} demo response]${attachmentClause} Structured breakdown for "${text.slice(0, 72)}": keep state contracts localized, validate edge inputs early, and confirm mobile sheet overflow <= viewport width.`
}

function AiThreadSidebarPanel({
  threads,
  activeId,
  search,
  searchInputRef,
  onSearchChange,
  onNewChat,
  onSelectThread,
  onRenameThread,
  onDeleteThread,
  onUtilityClick,
}: {
  threads: AiThread[]
  activeId: string | null
  search: string
  searchInputRef?: React.RefObject<HTMLInputElement | null>
  onSearchChange: (val: string) => void
  onNewChat: () => void
  onSelectThread: (id: string) => void
  onRenameThread: (id: string, title: string) => void
  onDeleteThread: (id: string) => void
  onUtilityClick: (section: string) => void
}) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingTitle, setEditingTitle] = useState('')

  const filteredThreads = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return threads
    return threads.filter((t) => t.title.toLowerCase().includes(q))
  }, [search, threads])

  const commitRename = (id: string) => {
    const clean = editingTitle.trim()
    if (clean) onRenameThread(id, clean)
    setEditingId(null)
  }

  return (
    <div className='flex h-full min-h-0 flex-col bg-background'>
      <div className='flex items-center gap-2 border-b px-3 py-3'>
        <div className='relative flex-1'>
          <Search
            className='pointer-events-none absolute start-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground'
            aria-hidden='true'
          />
          <Input
            ref={searchInputRef}
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder='Search chats...'
            aria-label='Search chats'
            className='h-8 ps-8 text-xs'
          />
        </div>
        <Button
          type='button'
          size='icon'
          onClick={onNewChat}
          aria-label='New chat'
          className='size-8 shrink-0'
        >
          <Plus className='size-4' aria-hidden='true' />
        </Button>
      </div>

      <ScrollArea className='min-h-0 flex-1'>
        <div className='space-y-4 px-2 py-3'>
          {THREAD_GROUPS.map((group) => {
            const groupItems = filteredThreads.filter((t) => t.group === group)
            if (groupItems.length === 0) return null
            return (
              <section key={group} aria-label={group}>
                <h2 className='px-2 pb-1 text-[11px] font-medium text-muted-foreground'>
                  {group}
                </h2>
                <div className='space-y-0.5'>
                  {groupItems.map((thread) => {
                    const isActive = thread.id === activeId
                    const isEditing = editingId === thread.id
                    return (
                      <div
                        key={thread.id}
                        className={cn(
                          'group flex items-center gap-1 rounded-md px-2 py-1.5 text-xs transition-colors',
                          isActive
                            ? 'bg-secondary font-medium text-foreground'
                            : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                        )}
                      >
                        {isEditing ? (
                          <Input
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            onBlur={() => commitRename(thread.id)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') commitRename(thread.id)
                              if (e.key === 'Escape') setEditingId(null)
                            }}
                            aria-label='Rename thread title'
                            autoFocus
                            className='h-6 px-1.5 text-xs'
                          />
                        ) : (
                          <>
                            <button
                              type='button'
                              onClick={() => onSelectThread(thread.id)}
                              className='min-w-0 flex-1 truncate text-start focus-visible:outline-hidden'
                            >
                              {thread.title}
                            </button>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  type='button'
                                  variant='ghost'
                                  size='icon'
                                  aria-label={`Chat options for ${thread.title}`}
                                  className='size-6 shrink-0 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100'
                                >
                                  <MoreHorizontal
                                    className='size-3.5'
                                    aria-hidden='true'
                                  />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align='end' className='w-36'>
                                <DropdownMenuItem
                                  onClick={() => {
                                    setEditingId(thread.id)
                                    setEditingTitle(thread.title)
                                  }}
                                >
                                  <Pencil
                                    className='me-2 size-3.5'
                                    aria-hidden='true'
                                  />
                                  Rename
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  variant='destructive'
                                  onClick={() => onDeleteThread(thread.id)}
                                >
                                  <Trash2
                                    className='me-2 size-3.5'
                                    aria-hidden='true'
                                  />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </>
                        )}
                      </div>
                    )
                  })}
                </div>
              </section>
            )
          })}

          {filteredThreads.length === 0 && (
            <p className='px-2 py-6 text-center text-xs text-muted-foreground'>
              No matching chats.
            </p>
          )}
        </div>
      </ScrollArea>

      <div className='space-y-0.5 border-t p-2'>
        {(
          [
            ['Explore', Compass],
            ['Library', BookOpen],
            ['History', History],
            ['Workspace Pro', Sparkles],
          ] as const
        ).map(([label, Icon]) => (
          <Button
            key={label}
            type='button'
            variant='ghost'
            size='sm'
            onClick={() => onUtilityClick(label)}
            className='h-8 w-full justify-start gap-2 px-2 text-xs font-normal text-muted-foreground hover:text-foreground'
          >
            <Icon className='size-3.5' aria-hidden='true' />
            <span>{label}</span>
          </Button>
        ))}
      </div>
    </div>
  )
}

export function AiChatV2() {
  const isCompact = useIsCompactAiChat()
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const sidebarSearchRef = useRef<HTMLInputElement | null>(null)
  const messagesEndRef = useRef<HTMLDivElement | null>(null)
  const msgSeqRef = useRef(200)

  const [threads, setThreads] = useState<AiThread[]>(INITIAL_AI_THREADS)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [draft, setDraft] = useState('')
  const [selectedModel, setSelectedModel] = useState(AI_MODELS[0])
  const [attachmentName, setAttachmentName] = useState<string | undefined>()
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false)
  const [utilityDialog, setUtilityDialog] = useState<
    'Explore' | 'Library' | 'Workspace Pro' | null
  >(null)
  const [voiceActive, setVoiceActive] = useState(false)

  const activeThread = useMemo(
    () => (activeId ? (threads.find((t) => t.id === activeId) ?? null) : null),
    [activeId, threads]
  )

  const activeModel = activeThread?.model ?? selectedModel

  useEffect(() => {
    if (activeThread && activeThread.messages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [activeThread?.messages.length, activeThread])

  const sendMessage = (rawText: string) => {
    const clean = rawText.trim()
    if (!clean && !attachmentName) return
    const effectiveText = clean || `[Attachment: ${attachmentName}]`

    msgSeqRef.current += 1
    const uId = `u-${msgSeqRef.current}`
    msgSeqRef.current += 1
    const aId = `a-${msgSeqRef.current}`

    const userMessage: AiChatMessage = {
      id: uId,
      role: 'user',
      content: effectiveText,
      timestamp: 'Just now',
      attachmentName,
    }
    const assistantMessage: AiChatMessage = {
      id: aId,
      role: 'assistant',
      content: buildDemoThreadReply(effectiveText, activeModel, attachmentName),
      timestamp: 'Just now',
    }

    if (!activeThread) {
      msgSeqRef.current += 1
      const newThreadId = `th-${msgSeqRef.current}`
      const newThread: AiThread = {
        id: newThreadId,
        title: makeThreadTitle(effectiveText),
        group: 'Today',
        model: activeModel,
        messages: [userMessage, assistantMessage],
      }
      setThreads((prev) => [newThread, ...prev])
      setActiveId(newThreadId)
    } else {
      setThreads((prev) =>
        prev.map((t) =>
          t.id === activeThread.id
            ? {
                ...t,
                title:
                  t.messages.length === 0 ? makeThreadTitle(clean) : t.title,
                messages: [...t.messages, userMessage, assistantMessage],
              }
            : t
        )
      )
    }

    setDraft('')
    setAttachmentName(undefined)
  }

  const handleModelChange = (model: string) => {
    setSelectedModel(model)
    if (activeThread) {
      setThreads((prev) =>
        prev.map((t) => (t.id === activeThread.id ? { ...t, model } : t))
      )
    }
  }

  const regenerateLastReply = () => {
    if (!activeThread || activeThread.messages.length < 2) return
    const lastIdx = activeThread.messages.length - 1
    const lastMsg = activeThread.messages[lastIdx]
    const prevUser = activeThread.messages[lastIdx - 1]
    if (lastMsg.role !== 'assistant' || !prevUser) return

    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? {
              ...t,
              messages: t.messages.map((m, i) =>
                i === lastIdx
                  ? {
                      ...m,
                      content: `${buildDemoThreadReply(prevUser.content, t.model, prevUser.attachmentName)} (Regenerated)`,
                    }
                  : m
              ),
            }
          : t
      )
    )
  }

  const composerCard = (
    <div className='w-full max-w-2xl'>
      {!activeThread && (
        <div className='mb-1.5 flex items-center justify-between px-3 py-1 text-xs text-muted-foreground'>
          <span className='flex items-center gap-1.5'>
            <Sparkles className='size-3.5 text-primary' aria-hidden='true' />
            <span>Faster responses on the Pro plan ·</span>
            <button
              type='button'
              onClick={() =>
                toast.info('Workspace Pro features run in local demo mode.')
              }
              className='font-medium text-foreground hover:underline'
            >
              Workspace Pro
            </button>
          </span>
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault()
          sendMessage(draft)
        }}
        className='rounded-2xl border bg-card p-3 shadow-xs transition-shadow focus-within:ring-1 focus-within:ring-ring'
      >
        {attachmentName && (
          <div className='mb-2 flex items-center'>
            <Badge variant='secondary' className='gap-1.5 pe-1 text-xs'>
              <Paperclip className='size-3' aria-hidden='true' />
              <span className='max-w-48 truncate'>{attachmentName}</span>
              <button
                type='button'
                aria-label='Remove attachment'
                onClick={() => setAttachmentName(undefined)}
                className='rounded-full p-0.5 hover:bg-muted'
              >
                <X className='size-3' aria-hidden='true' />
              </button>
            </Badge>
          </div>
        )}

        <Textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              sendMessage(draft)
            }
          }}
          placeholder='Ask me anything...'
          aria-label='Thread prompt input'
          className='min-h-14 resize-none border-0 bg-transparent p-0 text-sm shadow-none focus-visible:ring-0'
        />

        <input
          ref={fileInputRef}
          type='file'
          className='sr-only'
          aria-label='Attach context file'
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) setAttachmentName(file.name)
            e.target.value = ''
          }}
        />

        <div className='mt-2 flex items-center justify-between gap-2 pt-1'>
          <div className='flex min-w-0 items-center gap-1.5'>
            <Button
              type='button'
              variant='ghost'
              size='icon'
              aria-label='Attach file'
              onClick={() => fileInputRef.current?.click()}
              className='size-8 shrink-0 rounded-full text-muted-foreground'
            >
              <Paperclip className='size-4' aria-hidden='true' />
            </Button>

            <Select value={activeModel} onValueChange={handleModelChange}>
              <SelectTrigger
                aria-label='Thread model'
                className='h-8 w-44 rounded-full text-xs'
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {AI_MODELS.map((m) => (
                  <SelectItem key={m} value={m}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className='flex items-center gap-1.5'>
            <Button
              type='button'
              variant={voiceActive ? 'secondary' : 'ghost'}
              size='icon'
              aria-label='Voice input'
              aria-pressed={voiceActive}
              onClick={() => {
                setVoiceActive((v) => !v)
                if (!draft.trim()) {
                  setDraft(
                    'Summarize weekly revenue anomalies and highlight checkout funnel drops.'
                  )
                }
                toast.info('Inserted voice transcript sample into composer.')
              }}
              className='size-8 rounded-full text-muted-foreground'
            >
              <Mic className='size-4' aria-hidden='true' />
            </Button>
            <Button
              type='submit'
              size='icon'
              aria-label='Send message'
              disabled={!draft.trim() && !attachmentName}
              className='size-8 rounded-full'
            >
              <ArrowUp className='size-4' aria-hidden='true' />
            </Button>
          </div>
        </div>
      </form>
    </div>
  )

  return (
    <>
      <AppHeader fixed={false} />
      <Main fixed className='min-h-0 p-2 sm:p-4'>
        <div className='flex min-h-0 flex-1 overflow-hidden rounded-xl border bg-background shadow-xs'>
          {!isCompact && (
            <aside
              aria-label='AI chat history sidebar'
              className='hidden w-64 shrink-0 border-e lg:flex lg:min-h-0 lg:flex-col'
            >
              <AiThreadSidebarPanel
                threads={threads}
                activeId={activeId}
                search={search}
                searchInputRef={sidebarSearchRef}
                onSearchChange={setSearch}
                onNewChat={() => setActiveId(null)}
                onSelectThread={(id) => setActiveId(id)}
                onRenameThread={(id, title) =>
                  setThreads((prev) =>
                    prev.map((t) => (t.id === id ? { ...t, title } : t))
                  )
                }
                onDeleteThread={(id) => {
                  setThreads((prev) => prev.filter((t) => t.id !== id))
                  if (activeId === id) setActiveId(null)
                }}
                onUtilityClick={(section) => {
                  if (section === 'History') {
                    sidebarSearchRef.current?.focus()
                    return
                  }
                  setUtilityDialog(
                    section as 'Explore' | 'Library' | 'Workspace Pro'
                  )
                }}
              />
            </aside>
          )}

          <div className='flex min-h-0 min-w-0 flex-1 flex-col'>
            {(isCompact || activeThread) && (
              <div className='flex shrink-0 items-center justify-between gap-2 border-b px-3 py-2.5 sm:px-4'>
                <div className='flex min-w-0 items-center gap-2'>
                  {isCompact && (
                    <Button
                      type='button'
                      variant='outline'
                      size='sm'
                      onClick={() => setMobileSheetOpen(true)}
                      className='gap-1.5'
                    >
                      <PanelLeft className='size-4' aria-hidden='true' />
                      Open chats
                    </Button>
                  )}
                  {activeThread && (
                    <span className='truncate text-sm font-semibold'>
                      {activeThread.title}
                    </span>
                  )}
                </div>

                {activeThread && (
                  <Button
                    type='button'
                    variant='ghost'
                    size='sm'
                    onClick={() => setActiveId(null)}
                    className='h-8 gap-1 text-xs'
                  >
                    <Plus className='size-3.5' aria-hidden='true' />
                    New chat
                  </Button>
                )}
              </div>
            )}

            {!activeThread || activeThread.messages.length === 0 ? (
              <div className='flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto px-4 py-8'>
                <div className='flex w-full max-w-2xl flex-col items-center text-center'>
                  <div
                    aria-hidden='true'
                    className='mb-5 size-20 rounded-full border border-border/60 bg-[radial-gradient(circle_at_30%_30%,color-mix(in_oklab,var(--chart-1)_45%,white),color-mix(in_oklab,var(--chart-4)_35%,transparent)_65%,transparent)] shadow-md dark:bg-[radial-gradient(circle_at_30%_30%,color-mix(in_oklab,var(--chart-1)_55%,transparent),color-mix(in_oklab,var(--chart-4)_35%,transparent)_70%,transparent)]'
                  />
                  <h1 className='text-2xl font-semibold tracking-tight sm:text-3xl'>
                    Good evening, Demo Admin
                  </h1>
                  <p className='mt-1.5 mb-6 text-sm text-muted-foreground'>
                    How can I help you today?
                  </p>

                  {composerCard}

                  <div className='mt-4 flex flex-wrap items-center justify-center gap-2'>
                    {AI_V2_STARTER_MODES.map((mode) => {
                      const Icon = MODE_ICON[mode.id]
                      return (
                        <Button
                          key={mode.id}
                          type='button'
                          variant='outline'
                          size='sm'
                          onClick={() => setDraft(mode.prompt)}
                          className='h-8 gap-1.5 rounded-full px-3 text-xs'
                        >
                          <Icon className='size-3.5' aria-hidden='true' />
                          {mode.label}
                        </Button>
                      )
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <>
                <ScrollArea className='min-h-0 flex-1'>
                  <div className='mx-auto max-w-2xl space-y-4 px-4 py-6'>
                    {activeThread.messages.map((msg, idx) => (
                      <div
                        key={msg.id}
                        className={cn(
                          'flex flex-col gap-1',
                          msg.role === 'user' ? 'items-end' : 'items-start'
                        )}
                      >
                        {msg.attachmentName && (
                          <Badge variant='outline' className='text-[11px]'>
                            <Paperclip
                              className='me-1 size-3'
                              aria-hidden='true'
                            />
                            {msg.attachmentName}
                          </Badge>
                        )}
                        <div
                          className={cn(
                            'max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
                            msg.role === 'user'
                              ? 'bg-primary text-primary-foreground'
                              : 'border bg-card text-card-foreground'
                          )}
                        >
                          <p>{msg.content}</p>
                          {msg.role === 'assistant' && (
                            <div className='mt-2 flex items-center gap-1 border-t pt-1.5 text-xs text-muted-foreground'>
                              <Button
                                type='button'
                                variant='ghost'
                                size='icon'
                                aria-label='Copy assistant reply'
                                className='size-6'
                                onClick={async () => {
                                  await navigator.clipboard?.writeText(
                                    msg.content
                                  )
                                  toast.success('Copied response.')
                                }}
                              >
                                <Copy className='size-3' aria-hidden='true' />
                              </Button>
                              {idx === activeThread.messages.length - 1 && (
                                <Button
                                  type='button'
                                  variant='ghost'
                                  size='icon'
                                  aria-label='Regenerate reply'
                                  className='size-6'
                                  onClick={regenerateLastReply}
                                >
                                  <RotateCcw
                                    className='size-3'
                                    aria-hidden='true'
                                  />
                                </Button>
                              )}
                              <span className='ms-1 text-[11px]'>
                                {activeThread.model}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                </ScrollArea>

                <div className='flex shrink-0 justify-center border-t bg-background px-3 py-3 sm:px-4'>
                  {composerCard}
                </div>
              </>
            )}
          </div>
        </div>

        <Sheet
          open={isCompact && mobileSheetOpen}
          onOpenChange={setMobileSheetOpen}
        >
          <SheetContent
            side='left'
            onOpenAutoFocus={(e) => e.preventDefault()}
            className='flex w-[86vw] max-w-xs flex-col gap-0 p-0 [&>button]:hidden'
          >
            <SheetHeader className='sr-only'>
              <SheetTitle>AI chat history</SheetTitle>
              <SheetDescription>
                Search threads or start a new AI conversation.
              </SheetDescription>
            </SheetHeader>
            <AiThreadSidebarPanel
              threads={threads}
              activeId={activeId}
              search={search}
              onSearchChange={setSearch}
              onNewChat={() => {
                setActiveId(null)
                setMobileSheetOpen(false)
              }}
              onSelectThread={(id) => {
                setActiveId(id)
                setMobileSheetOpen(false)
              }}
              onRenameThread={(id, title) =>
                setThreads((prev) =>
                  prev.map((t) => (t.id === id ? { ...t, title } : t))
                )
              }
              onDeleteThread={(id) => {
                setThreads((prev) => prev.filter((t) => t.id !== id))
                if (activeId === id) setActiveId(null)
              }}
              onUtilityClick={(section) => {
                if (section === 'History') {
                  toast.info('Use the search input above to filter threads.')
                  return
                }
                setUtilityDialog(
                  section as 'Explore' | 'Library' | 'Workspace Pro'
                )
              }}
            />
          </SheetContent>
        </Sheet>

        <Dialog
          open={Boolean(utilityDialog)}
          onOpenChange={(open) => {
            if (!open) setUtilityDialog(null)
          }}
        >
          <DialogContent className='sm:max-w-md'>
            <DialogHeader>
              <DialogTitle>{utilityDialog} Workspace</DialogTitle>
              <DialogDescription>
                {utilityDialog === 'Explore'
                  ? 'Select a curated assistant workflow prompt to insert into your composer.'
                  : utilityDialog === 'Library'
                    ? 'Reusable prompt templates saved in your demo workspace library.'
                    : 'Model routing, longer context windows, and workspace thread persistence presets.'}
              </DialogDescription>
            </DialogHeader>
            {utilityDialog === 'Workspace Pro' ? (
              <div className='space-y-2 text-xs'>
                <div className='rounded-md border p-3'>
                  <div className='font-semibold'>Active Router Models</div>
                  <p className='text-muted-foreground'>
                    Switch cleanly between {AI_MODELS.join(', ')} inside any
                    conversation.
                  </p>
                </div>
                <div className='rounded-md border p-3'>
                  <div className='font-semibold'>Prompt &amp; File Context</div>
                  <p className='text-muted-foreground'>
                    Supports starter workflows, inline editing, and file
                    attachments.
                  </p>
                </div>
              </div>
            ) : (
              <div className='space-y-2'>
                {AI_V2_STARTER_MODES.map((mode) => (
                  <button
                    key={mode.id}
                    type='button'
                    onClick={() => {
                      setDraft(mode.prompt)
                      setUtilityDialog(null)
                    }}
                    className='w-full rounded-md border p-3 text-start text-xs transition-colors hover:bg-muted/40'
                  >
                    <div className='font-semibold'>{mode.label}</div>
                    <p className='mt-0.5 text-muted-foreground'>
                      {mode.prompt}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}
