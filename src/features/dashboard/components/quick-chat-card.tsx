import { useState } from 'react'
import { Plus, Send } from 'lucide-react'
import { toast } from 'sonner'
import { cn, getDisplayNameInitials } from '@/lib/utils'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

type ChatBubble = {
  id: string
  role: 'agent' | 'user'
  text: string
}

type Thread = {
  id: string
  name: string
  email: string
  messages: ChatBubble[]
}

const CONTACTS = [
  { name: 'Sofia Davis', email: 'sofia@volum.dev' },
  { name: 'Jackson Lee', email: 'jackson@volum.dev' },
  { name: 'Hally Gray', email: 'hally@volum.dev' },
  { name: 'Kenneth Thompson', email: 'ken99@yahoo.com' },
]

const INITIAL_THREAD: Thread = {
  id: 'thread-sofia',
  name: 'Sofia Davis',
  email: 'sofia@volum.dev',
  messages: [
    { id: 'c-1', role: 'agent', text: 'Hi, how can I help you today?' },
    {
      id: 'c-2',
      role: 'user',
      text: "Hey, I'm having trouble updating our billing card.",
    },
    { id: 'c-3', role: 'agent', text: 'What seems to be the problem?' },
    { id: 'c-4', role: 'user', text: 'The verification prompt timed out.' },
  ],
}

export function QuickChatCard() {
  const [thread, setThread] = useState<Thread>(INITIAL_THREAD)
  const [draft, setDraft] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [recipientEmail, setRecipientEmail] = useState(CONTACTS[1].email)
  const [initialMsg, setInitialMsg] = useState('')

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = draft.trim()
    if (!clean) return
    setThread((prev) => ({
      ...prev,
      messages: [
        ...prev.messages,
        { id: `msg-${Date.now()}`, role: 'user', text: clean },
      ],
    }))
    setDraft('')
  }

  const handleStartNew = (e: React.FormEvent) => {
    e.preventDefault()
    const contact =
      CONTACTS.find((c) => c.email === recipientEmail) ?? CONTACTS[0]
    const msg = initialMsg.trim()
    if (!msg) return
    setThread({
      id: `thread-${Date.now()}`,
      name: contact.name,
      email: contact.email,
      messages: [{ id: `msg-${Date.now()}`, role: 'user', text: msg }],
    })
    setInitialMsg('')
    setDialogOpen(false)
    toast.success(`Started message thread with ${contact.name}.`)
  }

  return (
    <>
      <Card className='flex h-full flex-col justify-between gap-4 shadow-none'>
        <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-0'>
          <div className='flex min-w-0 items-center gap-3'>
            <Avatar className='size-9 shrink-0 border'>
              <AvatarFallback className='text-xs font-medium'>
                {getDisplayNameInitials(thread.name)}
              </AvatarFallback>
            </Avatar>
            <div className='min-w-0'>
              <p className='truncate text-sm leading-none font-semibold'>
                {thread.name}
              </p>
              <p className='mt-1 truncate text-xs text-muted-foreground'>
                {thread.email}
              </p>
            </div>
          </div>
          <Button
            type='button'
            size='icon'
            variant='outline'
            aria-label='New message'
            className='size-8 shrink-0 rounded-full'
            onClick={() => setDialogOpen(true)}
          >
            <Plus className='size-4' aria-hidden='true' />
          </Button>
        </CardHeader>

        <CardContent className='flex max-h-60 flex-col gap-2.5 overflow-y-auto py-1'>
          {thread.messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                'max-w-[82%] rounded-lg px-3 py-2 text-sm',
                msg.role === 'user'
                  ? 'self-end bg-primary text-primary-foreground'
                  : 'self-start bg-muted text-foreground'
              )}
            >
              {msg.text}
            </div>
          ))}
        </CardContent>

        <CardFooter className='pt-0'>
          <form
            onSubmit={handleSend}
            className='flex w-full items-center gap-2'
          >
            <Input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder='Type your message...'
              aria-label='Type your message'
              className='h-9 flex-1'
            />
            <Button
              type='submit'
              size='icon'
              aria-label='Send message'
              disabled={!draft.trim()}
              className='size-9 shrink-0'
            >
              <Send className='size-4' aria-hidden='true' />
            </Button>
          </form>
        </CardFooter>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className='sm:max-w-md'>
          <DialogHeader>
            <DialogTitle>New message</DialogTitle>
            <DialogDescription>
              Start a quick direct thread with a team member or customer.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleStartNew} className='space-y-4'>
            <div className='space-y-2'>
              <Label htmlFor='quick-chat-recipient'>Recipient</Label>
              <Select value={recipientEmail} onValueChange={setRecipientEmail}>
                <SelectTrigger id='quick-chat-recipient' className='w-full'>
                  <SelectValue placeholder='Select recipient' />
                </SelectTrigger>
                <SelectContent>
                  {CONTACTS.map((c) => (
                    <SelectItem key={c.email} value={c.email}>
                      {c.name} ({c.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className='space-y-2'>
              <Label htmlFor='quick-chat-initial'>Message</Label>
              <Textarea
                id='quick-chat-initial'
                placeholder='Write your message...'
                value={initialMsg}
                onChange={(e) => setInitialMsg(e.target.value)}
                rows={3}
                required
              />
            </div>
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type='submit' disabled={!initialMsg.trim()}>
                Start chat
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
