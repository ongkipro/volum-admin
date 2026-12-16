import { useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  ArrowUp,
  ChevronDown,
  Copy,
  Paperclip,
  RotateCcw,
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  AI_MODELS,
  AI_V1_STARTER_PROMPTS,
  type AiChatMessage,
  DEFAULT_DEMO_STREAM_STEP_MS,
  DEMO_STREAM_ERROR_MESSAGE,
  buildRichDemoReply,
  shouldSimulateDemoError,
  splitDemoReplyChunks,
} from './ai-data'
import { AiMessageContent } from './ai-message-renderer'

export function AiChatV1({
  streamStepMs = DEFAULT_DEMO_STREAM_STEP_MS,
}: {
  streamStepMs?: number
} = {}) {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const scrollViewportRef = useRef<HTMLDivElement | null>(null)
  const messagesEndRef = useRef<HTMLDivElement | null>(null)
  const msgSeqRef = useRef(0)
  const pendingRef = useRef(false)
  const timerRef = useRef<number | null>(null)
  const pendingMsgIdRef = useRef<string | null>(null)

  const [model, setModel] = useState(AI_MODELS[0])
  const [prompt, setPrompt] = useState('')
  const [attachmentName, setAttachmentName] = useState<string | undefined>()
  const [messages, setMessages] = useState<AiChatMessage[]>([])
  const [isPending, setIsPending] = useState(false)
  const [showScrollBottom, setShowScrollBottom] = useState(false)

  const clearPendingTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
        timerRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    if (messages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages.length])

  const startDemoStream = (
    assistantId: string,
    effectivePrompt: string,
    modelName: string,
    attachment?: string,
    bypassError?: boolean
  ) => {
    clearPendingTimer()
    pendingRef.current = true
    pendingMsgIdRef.current = assistantId
    setIsPending(true)

    const reply = buildRichDemoReply(effectivePrompt, modelName, attachment)
    const chunks = splitDemoReplyChunks(reply.content)
    const delay = Math.max(0, streamStepMs)

    const advance = (stepIdx: number) => {
      timerRef.current = window.setTimeout(() => {
        if (!pendingRef.current || pendingMsgIdRef.current !== assistantId) {
          return
        }

        if (
          stepIdx === 0 &&
          !bypassError &&
          shouldSimulateDemoError(effectivePrompt)
        ) {
          timerRef.current = null
          pendingRef.current = false
          pendingMsgIdRef.current = null
          setIsPending(false)
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    status: 'error',
                    errorDetail: DEMO_STREAM_ERROR_MESSAGE,
                  }
                : m
            )
          )
          return
        }

        const isLast = stepIdx >= chunks.length - 1
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  content: chunks[stepIdx],
                  imagePreview: isLast ? reply.imagePreview : undefined,
                  status: isLast ? undefined : 'streaming',
                  errorDetail: undefined,
                }
              : m
          )
        )

        if (isLast) {
          timerRef.current = null
          pendingRef.current = false
          pendingMsgIdRef.current = null
          setIsPending(false)
        } else {
          advance(stepIdx + 1)
        }
      }, delay)
    }

    advance(0)
  }

  const sendMessage = (
    text: string,
    options?: {
      retryAssistantId?: string
      attachmentOverride?: string
      bypassError?: boolean
    }
  ) => {
    if (pendingRef.current) return

    const activeAttachment = options?.retryAssistantId
      ? options.attachmentOverride
      : attachmentName
    const clean = text.trim()
    if (!clean && !activeAttachment) return
    const effectivePrompt = clean || `[Attachment: ${activeAttachment}]`

    if (options?.retryAssistantId) {
      const targetId = options.retryAssistantId
      setMessages((prev) =>
        prev.map((m) =>
          m.id === targetId
            ? {
                ...m,
                content: '',
                imagePreview: undefined,
                status: 'streaming',
                errorDetail: undefined,
              }
            : m
        )
      )
      startDemoStream(
        targetId,
        effectivePrompt,
        model,
        activeAttachment,
        options.bypassError ?? true
      )
      return
    }

    msgSeqRef.current += 1
    const uId = `u-${msgSeqRef.current}`
    msgSeqRef.current += 1
    const aId = `a-${msgSeqRef.current}`

    const userMsg: AiChatMessage = {
      id: uId,
      role: 'user',
      content: effectivePrompt,
      timestamp: 'Just now',
      attachmentName: activeAttachment,
    }
    const aiMsg: AiChatMessage = {
      id: aId,
      role: 'assistant',
      content: '',
      timestamp: 'Just now',
      status: 'streaming',
    }
    setMessages((prev) => [...prev, userMsg, aiMsg])
    setPrompt('')
    setAttachmentName(undefined)
    startDemoStream(aId, effectivePrompt, model, activeAttachment, false)
  }

  const stopGenerating = () => {
    const targetId = pendingMsgIdRef.current
    clearPendingTimer()
    pendingRef.current = false
    pendingMsgIdRef.current = null
    setIsPending(false)
    if (!targetId) return

    setMessages((prev) =>
      prev.map((m) =>
        m.id === targetId
          ? {
              ...m,
              content: m.content.trim()
                ? m.content
                : 'Response stopped before completion.',
              status: 'stopped',
            }
          : m
      )
    )
  }

  const retryAssistantMessage = (assistantId: string) => {
    if (pendingRef.current) return
    const idx = messages.findIndex((m) => m.id === assistantId)
    if (idx <= 0) return
    const prevUser = messages[idx - 1]
    if (!prevUser || prevUser.role !== 'user') return
    sendMessage(prevUser.content, {
      retryAssistantId: assistantId,
      attachmentOverride: prevUser.attachmentName,
      bypassError: true,
    })
  }

  const clearMessages = () => {
    clearPendingTimer()
    pendingRef.current = false
    pendingMsgIdRef.current = null
    setIsPending(false)
    setMessages([])
  }

  const handleFeedback = (id: string, vote: 'up' | 'down') => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === id
          ? { ...m, feedback: m.feedback === vote ? undefined : vote }
          : m
      )
    )
  }

  const handleScroll = () => {
    const el = scrollViewportRef.current
    if (!el) return
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight
    setShowScrollBottom(distanceFromBottom > 100)
  }

  const composerForm = (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        sendMessage(prompt)
      }}
      className='w-full rounded-2xl border border-input bg-background p-3 shadow-xs transition-shadow focus-within:ring-1 focus-within:ring-ring'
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
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        onKeyDown={(e) => {
          if (e.nativeEvent.isComposing) return
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            if (!isPending) sendMessage(prompt)
          }
        }}
        placeholder='Ask me anything...'
        aria-label='AI prompt input'
        className='min-h-12 resize-none border-0 bg-transparent p-0 text-sm shadow-none focus-visible:ring-0'
      />

      <input
        ref={fileInputRef}
        type='file'
        className='sr-only'
        aria-label='Attach prompt file'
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

          <Select value={model} onValueChange={setModel}>
            <SelectTrigger
              aria-label='Select AI model'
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

        {isPending ? (
          <Button
            key='stop'
            type='button'
            size='icon'
            aria-label='Stop generating'
            onClick={stopGenerating}
            className='size-8 shrink-0 rounded-full'
          >
            <Square className='size-3.5 fill-current' aria-hidden='true' />
          </Button>
        ) : (
          <Button
            key='send'
            type='submit'
            size='icon'
            aria-label='Send prompt'
            disabled={!prompt.trim() && !attachmentName}
            className='size-8 shrink-0 rounded-full'
          >
            <ArrowUp className='size-4' aria-hidden='true' />
          </Button>
        )}
      </div>
    </form>
  )

  return (
    <>
      <AppHeader fixed={false} />
      <Main
        fixed
        className='relative flex min-h-0 flex-1 flex-col bg-background px-4 py-4'
      >
        {messages.length === 0 ? (
          <div className='flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto py-8'>
            <div className='flex w-full max-w-3xl flex-col gap-4'>
              {composerForm}
              <div className='flex flex-wrap gap-2'>
                {AI_V1_STARTER_PROMPTS.map((chip) => (
                  <Button
                    key={chip}
                    type='button'
                    size='sm'
                    variant='outline'
                    onClick={() => sendMessage(chip)}
                    className='h-9 rounded-full px-3.5 text-sm font-medium whitespace-normal shadow-none hover:bg-muted'
                  >
                    {chip}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className='mx-auto flex w-full max-w-3xl shrink-0 items-center justify-between gap-2 pb-2'>
              <span className='inline-flex items-center gap-1.5 text-xs text-muted-foreground'>
                <Sparkles className='size-3.5' aria-hidden='true' />
                <span>{model}</span>
              </span>
              <Button
                type='button'
                size='sm'
                variant='outline'
                onClick={clearMessages}
                className='h-8 gap-1.5 text-xs'
              >
                <Trash2 className='size-3.5' aria-hidden='true' />
                Clear
              </Button>
            </div>

            <div className='relative min-h-0 flex-1'>
              <div
                ref={scrollViewportRef}
                role='log'
                aria-label='AI conversation log'
                onScroll={handleScroll}
                className='h-full overflow-y-auto'
              >
                <div className='mx-auto w-full max-w-3xl space-y-5 py-4'>
                  {messages.map((msg, idx) => (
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
                        <div className='max-w-[85%] rounded-2xl bg-primary px-4 py-2.5 text-sm leading-relaxed text-primary-foreground sm:max-w-[75%]'>
                          <p>{msg.content}</p>
                        </div>
                      ) : msg.status === 'error' ? (
                        <div
                          role='alert'
                          className='max-w-[92%] space-y-2.5 rounded-2xl border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-foreground sm:max-w-[82%]'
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
                            disabled={isPending}
                            onClick={() => retryAssistantMessage(msg.id)}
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
                        <div className='group max-w-[92%] space-y-1.5 sm:max-w-[82%]'>
                          <div className='rounded-2xl border bg-muted/50 px-4 py-3 text-foreground'>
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
                          </div>

                          {msg.status === 'streaming' ? (
                            <div className='flex items-center gap-2 px-1 text-xs text-muted-foreground'>
                              <Badge variant='secondary' className='text-xs'>
                                Streaming
                              </Badge>
                              <span>{model}</span>
                            </div>
                          ) : (
                            <div className='flex items-center gap-1 px-1 text-xs text-muted-foreground'>
                              <Button
                                type='button'
                                size='icon'
                                variant='ghost'
                                aria-label='Copy assistant reply'
                                className='size-8'
                                onClick={async () => {
                                  await navigator.clipboard?.writeText(
                                    msg.content
                                  )
                                  toast.success('Copied response.')
                                }}
                              >
                                <Copy className='size-3.5' aria-hidden='true' />
                              </Button>
                              <Button
                                type='button'
                                size='icon'
                                variant='ghost'
                                aria-label='Good response'
                                aria-pressed={msg.feedback === 'up'}
                                className={cn(
                                  'size-8',
                                  msg.feedback === 'up' && 'text-primary'
                                )}
                                onClick={() => handleFeedback(msg.id, 'up')}
                              >
                                <ThumbsUp
                                  className='size-3.5'
                                  aria-hidden='true'
                                />
                              </Button>
                              <Button
                                type='button'
                                size='icon'
                                variant='ghost'
                                aria-label='Bad response'
                                aria-pressed={msg.feedback === 'down'}
                                className={cn(
                                  'size-8',
                                  msg.feedback === 'down' && 'text-destructive'
                                )}
                                onClick={() => handleFeedback(msg.id, 'down')}
                              >
                                <ThumbsDown
                                  className='size-3.5'
                                  aria-hidden='true'
                                />
                              </Button>
                              {idx === messages.length - 1 && (
                                <Button
                                  type='button'
                                  size='icon'
                                  variant='ghost'
                                  aria-label='Regenerate reply'
                                  disabled={isPending}
                                  className='size-8'
                                  onClick={() => {
                                    const prevUser = messages[idx - 1]
                                    if (!prevUser) return
                                    const next = buildRichDemoReply(
                                      prevUser.content,
                                      model,
                                      prevUser.attachmentName
                                    )
                                    setMessages((prev) =>
                                      prev.map((m, mIdx) =>
                                        mIdx === idx
                                          ? {
                                              ...m,
                                              content: `${next.content}\n\n*(Refined pass with ${model})*`,
                                              imagePreview: next.imagePreview,
                                              status: undefined,
                                            }
                                          : m
                                      )
                                    )
                                  }}
                                >
                                  <RotateCcw
                                    className='size-3.5'
                                    aria-hidden='true'
                                  />
                                </Button>
                              )}
                              {msg.status === 'stopped' && (
                                <Badge variant='outline' className='text-xs'>
                                  Stopped
                                </Badge>
                              )}
                              <span className='ms-1 text-xs'>{model}</span>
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
                  className='absolute end-2 bottom-2 size-8 rounded-full bg-background shadow-sm'
                >
                  <ChevronDown className='size-4' aria-hidden='true' />
                </Button>
              )}
            </div>

            <div className='mx-auto flex w-full max-w-3xl shrink-0 pt-2'>
              {composerForm}
            </div>
          </>
        )}
      </Main>
    </>
  )
}
