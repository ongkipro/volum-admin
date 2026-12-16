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
  ChevronDown,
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
  ThumbsDown,
  ThumbsUp,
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
  type AiChatMessage,
  type AiThread,
  INITIAL_AI_THREADS,
  buildRichDemoReply,
} from './ai-data'
import { AiMessageContent } from './ai-message-renderer'
import { AiOrb } from './ai-orb'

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
      <div className='flex items-center gap-2 border-b p-3'>
        <div className='relative flex-1'>
          <Search
            className='pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground'
            aria-hidden='true'
          />
          <Input
            ref={searchInputRef}
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder='Search chats...'
            aria-label='Search chats'
            className='h-9 ps-8 text-sm'
          />
        </div>
        <Button
          type='button'
          size='icon'
          onClick={onNewChat}
          aria-label='New chat'
          className='size-9 shrink-0'
        >
          <Plus className='size-4' aria-hidden='true' />
        </Button>
      </div>

      <ScrollArea className='min-h-0 flex-1'>
        <div className='space-y-5 p-3'>
          {THREAD_GROUPS.map((group) => {
            const groupItems = filteredThreads.filter((t) => t.group === group)
            if (groupItems.length === 0) return null
            return (
              <section key={group} aria-label={group}>
                <h2 className='px-2 pb-1.5 text-xs font-medium text-muted-foreground'>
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
                          'group flex items-center gap-1 rounded-md px-2 py-1.5 text-sm transition-colors',
                          isActive
                            ? 'bg-muted font-medium text-foreground'
                            : 'text-foreground/85 hover:bg-muted/70 hover:text-foreground'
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
                            className='h-7 px-1.5 text-sm'
                          />
                        ) : (
                          <>
                            <button
                              type='button'
                              onClick={() => onSelectThread(thread.id)}
                              className='min-h-8 min-w-0 flex-1 truncate py-1 text-start focus-visible:outline-hidden'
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
                                  className='size-8 shrink-0 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100'
                                >
                                  <MoreHorizontal
                                    className='size-4'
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

      <div className='space-y-0.5 border-t p-2.5'>
        {(
          [
            ['Explore', Compass],
            ['Library', BookOpen],
            ['History', History],
            ['Model Presets', Sparkles],
          ] as const
        ).map(([label, Icon]) => (
          <Button
            key={label}
            type='button'
            variant='ghost'
            size='sm'
            onClick={() => onUtilityClick(label)}
            className='h-8 w-full justify-start gap-2.5 px-2.5 text-sm font-normal text-muted-foreground hover:text-foreground'
          >
            <Icon className='size-4' aria-hidden='true' />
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
  const composerRef = useRef<HTMLTextAreaElement | null>(null)
  const scrollViewportRef = useRef<HTMLDivElement | null>(null)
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
    'Explore' | 'Library' | 'Model Presets' | null
  >(null)
  const [voiceActive, setVoiceActive] = useState(false)
  const [showScrollBottom, setShowScrollBottom] = useState(false)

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

    const reply = buildRichDemoReply(effectiveText, activeModel, attachmentName)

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
      content: reply.content,
      imagePreview: reply.imagePreview,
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

  const toggleFeedback = (messageId: string, vote: 'up' | 'down') => {
    if (!activeThread) return
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? {
              ...t,
              messages: t.messages.map((m) =>
                m.id === messageId
                  ? { ...m, feedback: m.feedback === vote ? undefined : vote }
                  : m
              ),
            }
          : t
      )
    )
  }

  const regenerateLastReply = () => {
    if (!activeThread || activeThread.messages.length < 2) return
    const lastIdx = activeThread.messages.length - 1
    const lastMsg = activeThread.messages[lastIdx]
    const prevUser = activeThread.messages[lastIdx - 1]
    if (lastMsg.role !== 'assistant' || !prevUser) return

    const next = buildRichDemoReply(
      prevUser.content,
      activeThread.model,
      prevUser.attachmentName
    )

    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? {
              ...t,
              messages: t.messages.map((m, i) =>
                i === lastIdx
                  ? {
                      ...m,
                      content: `${next.content}\n\n*(Regenerated with ${t.model})*`,
                      imagePreview: next.imagePreview,
                    }
                  : m
              ),
            }
          : t
      )
    )
  }

  const handleScroll = () => {
    const el = scrollViewportRef.current
    if (!el) return
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight
    setShowScrollBottom(distanceFromBottom > 100)
  }

  const composerCard = (
    <div className='w-full max-w-2xl rounded-2xl border bg-muted/40 p-1.5'>
      <div className='flex items-center justify-between gap-2 px-3 py-1.5 text-xs text-muted-foreground'>
        <span className='flex flex-wrap items-center gap-1.5'>
          <Sparkles className='size-3.5 shrink-0' aria-hidden='true' />
          <span>Faster responses on workspace presets</span>
          <span aria-hidden='true'>·</span>
          <button
            type='button'
            onClick={() => setUtilityDialog('Model Presets')}
            className='font-medium text-foreground hover:underline'
          >
            Model presets
          </button>
        </span>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          sendMessage(draft)
        }}
        className='rounded-xl border border-input bg-background p-3 shadow-2xs transition-shadow focus-within:ring-1 focus-within:ring-ring'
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
          ref={composerRef}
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
          className='min-h-12 resize-none border-0 bg-transparent p-0 text-sm shadow-none focus-visible:ring-0'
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
                className='h-8 w-fit gap-1.5 rounded-full px-3 text-xs'
              >
                <Sparkles
                  className='size-3.5 shrink-0 text-muted-foreground'
                  aria-hidden='true'
                />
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
              className='hidden w-72 shrink-0 border-e lg:flex lg:min-h-0 lg:flex-col'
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
                    section as 'Explore' | 'Library' | 'Model Presets'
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
                  <AiOrb className='mb-4' />
                  <h1 className='text-2xl font-semibold tracking-tight sm:text-3xl'>
                    Good evening, Demo Admin
                  </h1>
                  <p className='mt-1.5 mb-7 text-sm text-muted-foreground'>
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
                          onClick={() => {
                            setDraft(mode.prompt)
                            composerRef.current?.focus()
                          }}
                          className='h-9 gap-1.5 rounded-full px-3.5 text-xs font-medium shadow-2xs hover:bg-muted'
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
                <div className='relative min-h-0 flex-1'>
                  <div
                    ref={scrollViewportRef}
                    role='log'
                    aria-label='Thread conversation log'
                    onScroll={handleScroll}
                    className='h-full overflow-y-auto'
                  >
                    <div className='mx-auto w-full max-w-3xl space-y-6 px-4 py-6 sm:px-6'>
                      {activeThread.messages.map((msg, idx) => (
                        <div
                          key={msg.id}
                          className={cn(
                            'flex flex-col gap-1.5',
                            msg.role === 'user' ? 'items-end' : 'items-start'
                          )}
                        >
                          {msg.attachmentName && (
                            <Badge variant='outline' className='text-xs'>
                              <Paperclip
                                className='me-1 size-3'
                                aria-hidden='true'
                              />
                              {msg.attachmentName}
                            </Badge>
                          )}

                          {msg.role === 'user' ? (
                            <div className='max-w-[85%] rounded-2xl bg-muted px-4 py-2.5 text-start text-sm leading-relaxed text-foreground sm:max-w-[75%]'>
                              <p>{msg.content}</p>
                            </div>
                          ) : (
                            <div className='group w-full max-w-none space-y-2 text-foreground'>
                              <AiMessageContent
                                content={msg.content}
                                imagePreview={msg.imagePreview}
                              />

                              <div className='flex items-center gap-0.5 text-xs text-muted-foreground'>
                                <Button
                                  type='button'
                                  variant='ghost'
                                  size='icon'
                                  aria-label='Copy assistant reply'
                                  className='size-8'
                                  onClick={async () => {
                                    await navigator.clipboard?.writeText(
                                      msg.content
                                    )
                                    toast.success('Copied response.')
                                  }}
                                >
                                  <Copy
                                    className='size-3.5'
                                    aria-hidden='true'
                                  />
                                </Button>
                                <Button
                                  type='button'
                                  variant='ghost'
                                  size='icon'
                                  aria-label='Good response'
                                  aria-pressed={msg.feedback === 'up'}
                                  className={cn(
                                    'size-8',
                                    msg.feedback === 'up' && 'text-primary'
                                  )}
                                  onClick={() => toggleFeedback(msg.id, 'up')}
                                >
                                  <ThumbsUp
                                    className='size-3.5'
                                    aria-hidden='true'
                                  />
                                </Button>
                                <Button
                                  type='button'
                                  variant='ghost'
                                  size='icon'
                                  aria-label='Bad response'
                                  aria-pressed={msg.feedback === 'down'}
                                  className={cn(
                                    'size-8',
                                    msg.feedback === 'down' &&
                                      'text-destructive'
                                  )}
                                  onClick={() => toggleFeedback(msg.id, 'down')}
                                >
                                  <ThumbsDown
                                    className='size-3.5'
                                    aria-hidden='true'
                                  />
                                </Button>
                                {idx === activeThread.messages.length - 1 && (
                                  <Button
                                    type='button'
                                    variant='ghost'
                                    size='icon'
                                    aria-label='Regenerate reply'
                                    className='size-8'
                                    onClick={regenerateLastReply}
                                  >
                                    <RotateCcw
                                      className='size-3.5'
                                      aria-hidden='true'
                                    />
                                  </Button>
                                )}
                                <span className='ms-1.5 text-xs'>
                                  {activeThread.model}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                      <div ref={messagesEndRef} />
                    </div>
                  </div>

                  {showScrollBottom && (
                    <Button
                      type='button'
                      size='icon'
                      variant='outline'
                      aria-label='Scroll to bottom'
                      onClick={() =>
                        messagesEndRef.current?.scrollIntoView({
                          behavior: 'smooth',
                        })
                      }
                      className='absolute end-4 bottom-3 size-8 rounded-full bg-background shadow-sm'
                    >
                      <ChevronDown className='size-4' aria-hidden='true' />
                    </Button>
                  )}
                </div>

                <div className='flex shrink-0 justify-center bg-background px-3 pt-2 pb-3 sm:px-6 sm:pb-4'>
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
                  section as 'Explore' | 'Library' | 'Model Presets'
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
                    : 'Model routing presets, code highlighting, and thread context defaults.'}
              </DialogDescription>
            </DialogHeader>
            {utilityDialog === 'Model Presets' ? (
              <div className='space-y-2 text-xs'>
                <div className='rounded-md border p-3'>
                  <div className='font-semibold'>Active Router Models</div>
                  <p className='text-muted-foreground'>
                    Switch cleanly between {AI_MODELS.join(', ')} inside any
                    conversation.
                  </p>
                </div>
                <div className='rounded-md border p-3'>
                  <div className='font-semibold'>Rich Output &amp; Context</div>
                  <p className='text-muted-foreground'>
                    Supports syntax-highlighted code blocks, voice dictation
                    samples, and file attachments.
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
