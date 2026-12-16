import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import {
  AlertCircle,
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
  Square,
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
  DEFAULT_DEMO_STREAM_STEP_MS,
  DEMO_STREAM_ERROR_MESSAGE,
  INITIAL_AI_THREADS,
  buildRichDemoReply,
  shouldSimulateDemoError,
  splitDemoReplyChunks,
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
  pendingThreadIds,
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
  pendingThreadIds?: Record<string, string>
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
                            {pendingThreadIds?.[thread.id] && (
                              <span
                                aria-label='Generating reply'
                                title='Generating reply'
                                className='inline-block size-2 shrink-0 animate-pulse rounded-full bg-primary'
                              />
                            )}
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

export function AiChatV2({
  streamStepMs = DEFAULT_DEMO_STREAM_STEP_MS,
}: {
  streamStepMs?: number
} = {}) {
  const isCompact = useIsCompactAiChat()
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const sidebarSearchRef = useRef<HTMLInputElement | null>(null)
  const openChatsTriggerRef = useRef<HTMLButtonElement | null>(null)
  const composerRef = useRef<HTMLTextAreaElement | null>(null)
  const scrollViewportRef = useRef<HTMLDivElement | null>(null)
  const messagesEndRef = useRef<HTMLDivElement | null>(null)
  const msgSeqRef = useRef(200)
  const viewedThreadRef = useRef<string | null>(null)
  const timersByThreadRef = useRef<Map<string, number>>(new Map())
  const pendingByThreadRef = useRef<Map<string, string>>(new Map())

  const [threads, setThreads] = useState<AiThread[]>(INITIAL_AI_THREADS)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [pendingByThread, setPendingByThread] = useState<
    Record<string, string>
  >({})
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
  const activePendingMsgId = activeId ? pendingByThread[activeId] : undefined
  const isActivePending = Boolean(activePendingMsgId)
  const activeMessageCount = activeThread?.messages.length ?? 0

  const selectThread = (nextId: string | null) => {
    viewedThreadRef.current = nextId
    setActiveId(nextId)
  }

  useEffect(() => {
    viewedThreadRef.current = activeId
  }, [activeId])

  useEffect(() => {
    const timers = timersByThreadRef.current
    return () => {
      for (const timerId of timers.values()) {
        window.clearTimeout(timerId)
      }
      timers.clear()
    }
  }, [])

  useEffect(() => {
    if (activeMessageCount > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [activeId, activeMessageCount])

  const clearThreadTimer = (threadId: string) => {
    const timerId = timersByThreadRef.current.get(threadId)
    if (timerId !== undefined) {
      window.clearTimeout(timerId)
      timersByThreadRef.current.delete(threadId)
    }
  }

  const clearPendingThread = (threadId: string) => {
    clearThreadTimer(threadId)
    pendingByThreadRef.current.delete(threadId)
    setPendingByThread((prev) => {
      if (!(threadId in prev)) return prev
      const next = { ...prev }
      delete next[threadId]
      return next
    })
  }

  const startDemoStream = (
    targetThreadId: string,
    assistantMsgId: string,
    promptText: string,
    modelName: string,
    attachment?: string,
    bypassError?: boolean
  ) => {
    clearThreadTimer(targetThreadId)
    pendingByThreadRef.current.set(targetThreadId, assistantMsgId)
    setPendingByThread((prev) => ({
      ...prev,
      [targetThreadId]: assistantMsgId,
    }))

    const reply = buildRichDemoReply(promptText, modelName, attachment)
    const chunks = splitDemoReplyChunks(reply.content)
    const delay = Math.max(0, streamStepMs)

    const advance = (stepIdx: number) => {
      const handle = window.setTimeout(() => {
        if (pendingByThreadRef.current.get(targetThreadId) !== assistantMsgId) {
          return
        }

        if (
          stepIdx === 0 &&
          !bypassError &&
          shouldSimulateDemoError(promptText)
        ) {
          clearPendingThread(targetThreadId)
          setThreads((prev) =>
            prev.map((t) =>
              t.id === targetThreadId
                ? {
                    ...t,
                    messages: t.messages.map((m) =>
                      m.id === assistantMsgId
                        ? {
                            ...m,
                            status: 'error',
                            errorDetail: DEMO_STREAM_ERROR_MESSAGE,
                          }
                        : m
                    ),
                  }
                : t
            )
          )
          return
        }

        const isLast = stepIdx >= chunks.length - 1
        setThreads((prev) =>
          prev.map((t) =>
            t.id === targetThreadId
              ? {
                  ...t,
                  messages: t.messages.map((m) =>
                    m.id === assistantMsgId
                      ? {
                          ...m,
                          content: chunks[stepIdx],
                          imagePreview: isLast ? reply.imagePreview : undefined,
                          status: isLast ? undefined : 'streaming',
                          errorDetail: undefined,
                        }
                      : m
                  ),
                }
              : t
          )
        )

        if (isLast) {
          clearPendingThread(targetThreadId)
        } else {
          advance(stepIdx + 1)
        }
      }, delay)

      timersByThreadRef.current.set(targetThreadId, handle)
    }

    advance(0)
  }

  const stopThreadGeneration = (threadId: string) => {
    const assistantMsgId = pendingByThreadRef.current.get(threadId)
    clearPendingThread(threadId)
    if (!assistantMsgId) return

    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              messages: t.messages.map((m) =>
                m.id === assistantMsgId
                  ? {
                      ...m,
                      content: m.content.trim()
                        ? m.content
                        : 'Response stopped before completion.',
                      status: 'stopped',
                    }
                  : m
              ),
            }
          : t
      )
    )
  }

  const sendMessage = (rawText: string) => {
    const currentViewedId = viewedThreadRef.current
    if (currentViewedId && pendingByThreadRef.current.has(currentViewedId)) {
      return
    }

    const clean = rawText.trim()
    if (!clean && !attachmentName) return
    const effectiveText = clean || `[Attachment: ${attachmentName}]`
    const currentAttachment = attachmentName

    msgSeqRef.current += 1
    const uId = `u-${msgSeqRef.current}`
    msgSeqRef.current += 1
    const aId = `a-${msgSeqRef.current}`

    const userMessage: AiChatMessage = {
      id: uId,
      role: 'user',
      content: effectiveText,
      timestamp: 'Just now',
      attachmentName: currentAttachment,
    }
    const assistantMessage: AiChatMessage = {
      id: aId,
      role: 'assistant',
      content: '',
      timestamp: 'Just now',
      status: 'streaming',
    }

    let targetThreadId: string
    if (!activeThread) {
      msgSeqRef.current += 1
      targetThreadId = `th-${msgSeqRef.current}`
      const newThread: AiThread = {
        id: targetThreadId,
        title: makeThreadTitle(effectiveText),
        group: 'Today',
        model: activeModel,
        messages: [userMessage, assistantMessage],
      }
      viewedThreadRef.current = targetThreadId
      setThreads((prev) => [newThread, ...prev])
      setActiveId(targetThreadId)
    } else {
      targetThreadId = activeThread.id
      setThreads((prev) =>
        prev.map((t) =>
          t.id === targetThreadId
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
    startDemoStream(
      targetThreadId,
      aId,
      effectiveText,
      activeModel,
      currentAttachment,
      false
    )
  }

  const retryMessage = (threadId: string, assistantMsgId: string) => {
    if (pendingByThreadRef.current.has(threadId)) return
    const thread = threads.find((t) => t.id === threadId)
    if (!thread) return
    const idx = thread.messages.findIndex((m) => m.id === assistantMsgId)
    if (idx <= 0) return
    const prevUser = thread.messages[idx - 1]
    if (!prevUser || prevUser.role !== 'user') return

    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              messages: t.messages.map((m) =>
                m.id === assistantMsgId
                  ? {
                      ...m,
                      content: '',
                      imagePreview: undefined,
                      status: 'streaming',
                      errorDetail: undefined,
                    }
                  : m
              ),
            }
          : t
      )
    )
    startDemoStream(
      threadId,
      assistantMsgId,
      prevUser.content,
      thread.model,
      prevUser.attachmentName,
      true
    )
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
    if (
      !activeThread ||
      pendingByThreadRef.current.has(activeThread.id) ||
      activeThread.messages.length < 2
    ) {
      return
    }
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
                      status: undefined,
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
            if (e.nativeEvent.isComposing) return
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              if (
                !isActivePending &&
                !(
                  viewedThreadRef.current &&
                  pendingByThreadRef.current.has(viewedThreadRef.current)
                )
              ) {
                sendMessage(draft)
              }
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
            {isActivePending && activeThread ? (
              <Button
                key='stop'
                type='button'
                size='icon'
                aria-label='Stop generating'
                onClick={() => stopThreadGeneration(activeThread.id)}
                className='size-8 rounded-full'
              >
                <Square className='size-3.5 fill-current' aria-hidden='true' />
              </Button>
            ) : (
              <Button
                key='send'
                type='submit'
                size='icon'
                aria-label='Send message'
                disabled={!draft.trim() && !attachmentName}
                className='size-8 rounded-full'
              >
                <ArrowUp className='size-4' aria-hidden='true' />
              </Button>
            )}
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
                pendingThreadIds={pendingByThread}
                search={search}
                searchInputRef={sidebarSearchRef}
                onSearchChange={setSearch}
                onNewChat={() => selectThread(null)}
                onSelectThread={(id) => selectThread(id)}
                onRenameThread={(id, title) =>
                  setThreads((prev) =>
                    prev.map((t) => (t.id === id ? { ...t, title } : t))
                  )
                }
                onDeleteThread={(id) => {
                  clearPendingThread(id)
                  setThreads((prev) => prev.filter((t) => t.id !== id))
                  if (activeId === id) selectThread(null)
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
                      ref={openChatsTriggerRef}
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
                    onClick={() => selectThread(null)}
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
                          ) : msg.status === 'error' ? (
                            <div
                              role='alert'
                              className='w-full max-w-none space-y-2.5 rounded-xl border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-foreground'
                            >
                              <div className='flex items-start gap-2 text-destructive'>
                                <AlertCircle
                                  className='mt-0.5 size-4 shrink-0'
                                  aria-hidden='true'
                                />
                                <p className='text-sm leading-relaxed'>
                                  {msg.errorDetail ?? DEMO_STREAM_ERROR_MESSAGE}
                                </p>
                              </div>
                              <Button
                                type='button'
                                size='sm'
                                variant='outline'
                                aria-label='Retry reply'
                                disabled={isActivePending}
                                onClick={() =>
                                  retryMessage(activeThread.id, msg.id)
                                }
                                className='h-8 gap-1.5 text-xs'
                              >
                                <RotateCcw
                                  className='size-3.5'
                                  aria-hidden='true'
                                />
                                Retry
                              </Button>
                            </div>
                          ) : (
                            <div className='group w-full max-w-none space-y-2 text-foreground'>
                              {msg.status === 'streaming' && !msg.content ? (
                                <p
                                  aria-live='polite'
                                  className='text-sm text-muted-foreground'
                                >
                                  Generating demo response...
                                </p>
                              ) : (
                                <AiMessageContent
                                  content={msg.content}
                                  imagePreview={msg.imagePreview}
                                />
                              )}

                              {msg.status === 'streaming' ? (
                                <div className='flex items-center gap-2 text-xs text-muted-foreground'>
                                  <Badge
                                    variant='secondary'
                                    className='text-xs'
                                  >
                                    Streaming
                                  </Badge>
                                  <span>{activeThread.model}</span>
                                </div>
                              ) : (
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
                                    onClick={() =>
                                      toggleFeedback(msg.id, 'down')
                                    }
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
                                      disabled={isActivePending}
                                      className='size-8'
                                      onClick={regenerateLastReply}
                                    >
                                      <RotateCcw
                                        className='size-3.5'
                                        aria-hidden='true'
                                      />
                                    </Button>
                                  )}
                                  {msg.status === 'stopped' && (
                                    <Badge
                                      variant='outline'
                                      className='ms-1 text-xs'
                                    >
                                      Stopped
                                    </Badge>
                                  )}
                                  <span className='ms-1.5 text-xs'>
                                    {activeThread.model}
                                  </span>
                                </div>
                              )}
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
            onCloseAutoFocus={(e) => {
              e.preventDefault()
              openChatsTriggerRef.current?.focus()
            }}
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
              pendingThreadIds={pendingByThread}
              search={search}
              onSearchChange={setSearch}
              onNewChat={() => {
                selectThread(null)
                setMobileSheetOpen(false)
              }}
              onSelectThread={(id) => {
                selectThread(id)
                setMobileSheetOpen(false)
              }}
              onRenameThread={(id, title) =>
                setThreads((prev) =>
                  prev.map((t) => (t.id === id ? { ...t, title } : t))
                )
              }
              onDeleteThread={(id) => {
                clearPendingThread(id)
                setThreads((prev) => prev.filter((t) => t.id !== id))
                if (activeId === id) selectThread(null)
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
