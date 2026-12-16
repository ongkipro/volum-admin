import { useEffect, useRef, useState } from 'react'
import {
  ArrowUp,
  ChevronDown,
  Copy,
  Paperclip,
  RotateCcw,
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
  buildRichDemoReply,
} from './ai-data'
import { AiMessageContent } from './ai-message-renderer'

export function AiChatV1() {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const scrollViewportRef = useRef<HTMLDivElement | null>(null)
  const messagesEndRef = useRef<HTMLDivElement | null>(null)
  const msgSeqRef = useRef(0)

  const [model, setModel] = useState(AI_MODELS[0])
  const [prompt, setPrompt] = useState('')
  const [attachmentName, setAttachmentName] = useState<string | undefined>()
  const [messages, setMessages] = useState<AiChatMessage[]>([])
  const [showScrollBottom, setShowScrollBottom] = useState(false)

  useEffect(() => {
    if (messages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages.length])

  const sendMessage = (text: string) => {
    const clean = text.trim()
    if (!clean && !attachmentName) return
    const effectivePrompt = clean || `[Attachment: ${attachmentName}]`
    msgSeqRef.current += 1
    const uId = `u-${msgSeqRef.current}`
    msgSeqRef.current += 1
    const aId = `a-${msgSeqRef.current}`

    const reply = buildRichDemoReply(effectivePrompt, model, attachmentName)

    const userMsg: AiChatMessage = {
      id: uId,
      role: 'user',
      content: effectivePrompt,
      timestamp: 'Just now',
      attachmentName,
    }
    const aiMsg: AiChatMessage = {
      id: aId,
      role: 'assistant',
      content: reply.content,
      imagePreview: reply.imagePreview,
      timestamp: 'Just now',
    }
    setMessages((prev) => [...prev, userMsg, aiMsg])
    setPrompt('')
    setAttachmentName(undefined)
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
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            sendMessage(prompt)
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

        <Button
          type='submit'
          size='icon'
          aria-label='Send prompt'
          disabled={!prompt.trim() && !attachmentName}
          className='size-8 shrink-0 rounded-full'
        >
          <ArrowUp className='size-4' aria-hidden='true' />
        </Button>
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
                onClick={() => setMessages([])}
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
                      ) : (
                        <div className='group max-w-[92%] space-y-1.5 sm:max-w-[82%]'>
                          <div className='rounded-2xl border bg-muted/50 px-4 py-3 text-foreground'>
                            <AiMessageContent
                              content={msg.content}
                              imagePreview={msg.imagePreview}
                            />
                          </div>

                          <div className='flex items-center gap-1 px-1 text-xs text-muted-foreground'>
                            <Button
                              type='button'
                              size='icon'
                              variant='ghost'
                              aria-label='Copy assistant reply'
                              className='size-7'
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
                                'size-7',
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
                                'size-7',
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
                                className='size-7'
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
                            <span className='ms-1 text-xs'>{model}</span>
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
