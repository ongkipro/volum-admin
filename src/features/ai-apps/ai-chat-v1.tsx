import { useEffect, useRef, useState } from 'react'
import { ArrowUp, Copy, Paperclip, RotateCcw, Trash2, X } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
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
import { AI_MODELS, AI_V1_STARTER_PROMPTS, type AiChatMessage } from './ai-data'

function buildDemoAssistantReply(
  prompt: string,
  model: string,
  attachmentName?: string
): string {
  const filePart = attachmentName ? ` (with ${attachmentName})` : ''
  return `[${model} demo response]${filePart} Analyzed "${prompt.slice(0, 72)}": prioritize typed schema contracts, indexed query paths, and automated browser checks before rolling out UI changes.`
}

export function AiChatV1() {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const messagesEndRef = useRef<HTMLDivElement | null>(null)
  const msgSeqRef = useRef(0)

  const [model, setModel] = useState(AI_MODELS[0])
  const [prompt, setPrompt] = useState('')
  const [attachmentName, setAttachmentName] = useState<string | undefined>()
  const [messages, setMessages] = useState<AiChatMessage[]>([])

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
      content: buildDemoAssistantReply(effectivePrompt, model, attachmentName),
      timestamp: 'Just now',
    }
    setMessages((prev) => [...prev, userMsg, aiMsg])
    setPrompt('')
    setAttachmentName(undefined)
  }

  const composerForm = (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        sendMessage(prompt)
      }}
      className='w-full max-w-2xl rounded-2xl border bg-card p-3 shadow-xs focus-within:ring-1 focus-within:ring-ring'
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
        className='min-h-14 resize-none border-0 bg-transparent p-0 text-sm shadow-none focus-visible:ring-0'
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
        <Button
          type='button'
          variant='ghost'
          size='icon'
          aria-label='Attach file'
          onClick={() => fileInputRef.current?.click()}
          className='size-8 rounded-full text-muted-foreground'
        >
          <Paperclip className='size-4' aria-hidden='true' />
        </Button>

        <Button
          type='submit'
          size='icon'
          aria-label='Send prompt'
          disabled={!prompt.trim() && !attachmentName}
          className='size-8 rounded-full'
        >
          <ArrowUp className='size-4' aria-hidden='true' />
        </Button>
      </div>
    </form>
  )

  return (
    <>
      <AppHeader fixed={false} />
      <Main fixed className='min-h-0 p-2 sm:p-4'>
        <div className='flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border bg-background shadow-xs'>
          <div className='flex shrink-0 items-center justify-between gap-2 border-b px-3 py-2.5 sm:px-4'>
            <Select value={model} onValueChange={setModel}>
              <SelectTrigger
                aria-label='Select AI model'
                className='h-8 w-48 text-xs'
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

            {messages.length > 0 && (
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
            )}
          </div>

          {messages.length === 0 ? (
            <div className='flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto px-4 py-8'>
              <div className='flex w-full max-w-2xl flex-col items-center gap-4'>
                {composerForm}
                <div className='flex flex-wrap justify-center gap-2'>
                  {AI_V1_STARTER_PROMPTS.map((chip) => (
                    <Button
                      key={chip}
                      type='button'
                      size='sm'
                      variant='outline'
                      onClick={() => sendMessage(chip)}
                      className='h-auto rounded-full px-3.5 py-1.5 text-xs whitespace-normal'
                    >
                      {chip}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <>
              <ScrollArea className='min-h-0 flex-1'>
                <div className='mx-auto max-w-2xl space-y-4 px-4 py-6'>
                  {messages.map((msg, idx) => (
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
                              size='icon'
                              variant='ghost'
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
                            {idx === messages.length - 1 && (
                              <Button
                                type='button'
                                size='icon'
                                variant='ghost'
                                aria-label='Regenerate reply'
                                className='size-6'
                                onClick={() => {
                                  const prevUser = messages[idx - 1]
                                  if (!prevUser) return
                                  setMessages((prev) =>
                                    prev.map((m, mIdx) =>
                                      mIdx === idx
                                        ? {
                                            ...m,
                                            content: `${buildDemoAssistantReply(prevUser.content, model, prevUser.attachmentName)} (Refined pass)`,
                                          }
                                        : m
                                    )
                                  )
                                }}
                              >
                                <RotateCcw
                                  className='size-3'
                                  aria-hidden='true'
                                />
                              </Button>
                            )}
                            <span className='ms-1 text-[11px]'>{model}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>

              <div className='flex shrink-0 justify-center border-t bg-background px-3 py-3 sm:px-4'>
                {composerForm}
              </div>
            </>
          )}
        </div>
      </Main>
    </>
  )
}
