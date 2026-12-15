import { type FormEvent, useEffect, useRef, useState } from 'react'
import { Fragment } from 'react/jsx-runtime'
import { format } from 'date-fns'
import {
  ArrowLeft,
  BellOff,
  FileText,
  MoreVertical,
  Edit,
  Paperclip,
  Phone,
  ImagePlus,
  Plus,
  Search as SearchIcon,
  Send,
  Trash2,
  Video,
  MessagesSquare,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import { cn, getDisplayNameInitials } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Switch } from '@/components/ui/switch'
import { DataState } from '@/components/data-state'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import { NewChat } from './components/new-chat'
import { type ChatUser, type Convo } from './data/chat-types'
// Fake Data
import { conversations } from './data/convo.json'

export function Chats() {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const imageInputRef = useRef<HTMLInputElement | null>(null)
  const messagesScrollRef = useRef<HTMLDivElement | null>(null)
  const seqRef = useRef(1)

  const [chatList, setChatList] = useState<ChatUser[]>(() =>
    conversations.map((conversation) => ({
      ...conversation,
      messages: [...conversation.messages],
    }))
  )
  const [search, setSearch] = useState('')
  const [draft, setDraft] = useState('')
  const [attachmentName, setAttachmentName] = useState<string | null>(null)
  const [mutedIds, setMutedIds] = useState<Set<string>>(new Set())
  const [infoOpen, setInfoOpen] = useState(false)
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)
  const [mobileThreadOpen, setMobileThreadOpen] = useState(false)
  const [createConversationDialogOpened, setCreateConversationDialog] =
    useState(false)

  const selectedUser =
    chatList.find((conversation) => conversation.id === selectedUserId) ?? null

  // Filtered data based on the search query
  const filteredChatList = chatList.filter(({ fullName }) =>
    fullName.toLowerCase().includes(search.trim().toLowerCase())
  )

  const currentMessage = selectedUser?.messages.reduce(
    (acc: Record<string, Convo[]>, obj) => {
      const key = format(obj.timestamp, 'd MMM, yyyy')

      // Create an array for the category if it doesn't exist
      if (!acc[key]) {
        acc[key] = []
      }

      // Push the current object to the array
      acc[key].push(obj)

      return acc
    },
    {}
  )

  const users = chatList.map(({ messages, ...user }) => user)

  useEffect(() => {
    if (messagesScrollRef.current) {
      messagesScrollRef.current.scrollTop = 0
    }
  }, [selectedUser?.messages.length, selectedUserId])

  const handleSendMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const baseText = draft.trim()
    const message = attachmentName
      ? baseText
        ? `${baseText} [Attached: ${attachmentName}]`
        : `Sent attachment: ${attachmentName}`
      : baseText
    if (!selectedUserId || !message) return

    const nextMessage: Convo = {
      sender: 'You',
      message,
      timestamp: new Date().toISOString(),
    }

    setChatList((prev) =>
      prev.map((conversation) =>
        conversation.id === selectedUserId
          ? {
              ...conversation,
              messages: [nextMessage, ...conversation.messages],
            }
          : conversation
      )
    )
    setDraft('')
    setAttachmentName(null)
  }

  const handleCreateChat = (selectedUsers: Omit<ChatUser, 'messages'>[]) => {
    if (selectedUsers.length === 0) return
    if (selectedUsers.length === 1) {
      setSelectedUserId(selectedUsers[0].id)
      setMobileThreadOpen(true)
      return
    }
    seqRef.current += 1
    const groupId = `grp-${seqRef.current}`
    const names = selectedUsers.map((u) => u.fullName).join(', ')
    const newGroup: ChatUser = {
      id: groupId,
      username: `group-${seqRef.current}`,
      fullName: names,
      profile: selectedUsers[0].profile ?? '',
      title: `Group chat · ${selectedUsers.length} members`,
      messages: [
        {
          sender: selectedUsers[0].fullName,
          message: 'Started a new workspace group thread.',
          timestamp: new Date().toISOString(),
        },
      ],
    }
    setChatList((prev) => [newGroup, ...prev])
    setSelectedUserId(groupId)
    setMobileThreadOpen(true)
  }

  return (
    <>
      {/* ===== Top Heading ===== */}
      <AppHeader fixed={false} />

      <Main fixed>
        <section className='flex h-full gap-6'>
          {/* Left Side */}
          <div className='flex w-full flex-col gap-2 sm:w-56 lg:w-72 2xl:w-80'>
            <div className='sticky top-0 z-10 -mx-3.5 bg-background px-3.5 pb-3 shadow-md sm:static sm:z-auto sm:mx-0 sm:p-0 sm:shadow-none'>
              <div className='flex items-center justify-between py-2'>
                <div className='flex gap-2'>
                  <h1 className='text-2xl font-bold tracking-[-0.02em]'>
                    Inbox
                  </h1>
                  <MessagesSquare size={20} aria-hidden='true' />
                </div>

                <Button
                  type='button'
                  size='icon'
                  variant='ghost'
                  aria-label='New message'
                  onClick={() => setCreateConversationDialog(true)}
                  className='rounded-lg'
                >
                  <Edit size={24} className='stroke-muted-foreground' />
                </Button>
              </div>

              <label
                className={cn(
                  'focus-within:ring-1 focus-within:ring-ring focus-within:outline-hidden',
                  'flex h-10 w-full items-center space-x-0 rounded-md border border-border ps-2'
                )}
              >
                <SearchIcon size={15} className='me-2 stroke-slate-500' />
                <span className='sr-only'>Search</span>
                <input
                  type='text'
                  className='w-full flex-1 bg-inherit text-sm focus-visible:outline-hidden'
                  placeholder='Search chat...'
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </label>
            </div>

            <ScrollArea className='-mx-3 h-full overflow-scroll p-3'>
              {filteredChatList.length > 0 ? (
                filteredChatList.map((chatUsr) => {
                  const { id, profile, username, messages, fullName } = chatUsr
                  const lastConvo = messages[0]
                  const lastMsg = lastConvo
                    ? lastConvo.sender === 'You'
                      ? `You: ${lastConvo.message}`
                      : lastConvo.message
                    : 'No messages yet'
                  const lastTime = lastConvo
                    ? format(lastConvo.timestamp, 'h:mm a')
                    : ''
                  return (
                    <Fragment key={id}>
                      <button
                        type='button'
                        className={cn(
                          'group hover:bg-accent hover:text-accent-foreground',
                          `flex w-full rounded-md px-2 py-2 text-start text-sm`,
                          selectedUser?.id === id && 'sm:bg-muted'
                        )}
                        onClick={() => {
                          setSelectedUserId(id)
                          setMobileThreadOpen(true)
                        }}
                      >
                        <div className='flex w-full items-start gap-2.5'>
                          <div className='relative shrink-0'>
                            <Avatar className='border'>
                              {profile ? (
                                <AvatarImage src={profile} alt={username} />
                              ) : null}
                              <AvatarFallback>
                                {getDisplayNameInitials(fullName)}
                              </AvatarFallback>
                            </Avatar>
                            <span
                              aria-hidden='true'
                              className='absolute end-0 bottom-0 size-2.5 rounded-full bg-emerald-500 ring-2 ring-background'
                            />
                          </div>
                          <div className='min-w-0 flex-1'>
                            <div className='flex items-center justify-between gap-2'>
                              <span className='truncate font-medium'>
                                {fullName}
                              </span>
                              {lastTime && (
                                <span className='shrink-0 text-[11px] text-muted-foreground tabular-nums'>
                                  {lastTime}
                                </span>
                              )}
                            </div>
                            <span className='line-clamp-2 text-xs text-ellipsis text-muted-foreground group-hover:text-accent-foreground/90'>
                              {lastMsg}
                            </span>
                          </div>
                        </div>
                      </button>
                      <Separator className='my-1' />
                    </Fragment>
                  )
                })
              ) : (
                <DataState
                  variant='filtered-empty'
                  title='No matching chats'
                  description='No conversations match your search.'
                  actionLabel='Clear search'
                  onAction={() => setSearch('')}
                  className='px-4 py-8'
                />
              )}
            </ScrollArea>
          </div>

          {/* Right Side */}
          {selectedUser ? (
            <div
              className={cn(
                'absolute inset-0 start-full z-50 hidden w-full flex-1 flex-col border bg-background shadow-xs sm:static sm:z-auto sm:flex sm:rounded-md',
                mobileThreadOpen && 'inset-s-0 flex'
              )}
            >
              {/* Top Part */}
              <div className='mb-1 flex flex-none justify-between border-b bg-card p-4 sm:rounded-t-md'>
                {/* Left */}
                <div className='flex gap-3'>
                  <Button
                    type='button'
                    size='icon'
                    variant='ghost'
                    aria-label='Back to conversations'
                    className='-ms-2 h-full sm:hidden'
                    onClick={() => setMobileThreadOpen(false)}
                  >
                    <ArrowLeft className='rtl:rotate-180' />
                  </Button>
                  <div className='flex items-center gap-2 lg:gap-4'>
                    <Avatar className='size-9 border lg:size-11'>
                      {selectedUser.profile ? (
                        <AvatarImage
                          src={selectedUser.profile}
                          alt={selectedUser.username}
                        />
                      ) : null}
                      <AvatarFallback>
                        {getDisplayNameInitials(selectedUser.fullName)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <span className='col-start-2 row-span-2 text-sm font-medium lg:text-base'>
                        {selectedUser.fullName}
                      </span>
                      <span className='col-start-2 row-span-2 row-start-2 line-clamp-1 block max-w-32 text-xs text-nowrap text-ellipsis text-muted-foreground lg:max-w-none lg:text-sm'>
                        {selectedUser.title}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right */}
                <div className='-me-1 flex items-center gap-1 lg:gap-2'>
                  <Button
                    type='button'
                    size='icon'
                    variant='ghost'
                    aria-label={`Start video call with ${selectedUser.fullName}`}
                    onClick={() =>
                      toast.info(
                        `Starting demo video call with ${selectedUser.fullName}.`
                      )
                    }
                    className='hidden size-8 rounded-full sm:inline-flex lg:size-10'
                  >
                    <Video size={20} />
                  </Button>
                  <Button
                    type='button'
                    size='icon'
                    variant='ghost'
                    aria-label={`Start voice call with ${selectedUser.fullName}`}
                    onClick={() =>
                      toast.info(
                        `Starting demo voice call with ${selectedUser.fullName}.`
                      )
                    }
                    className='hidden size-8 rounded-full sm:inline-flex lg:size-10'
                  >
                    <Phone size={20} />
                  </Button>
                  <Button
                    type='button'
                    size='icon'
                    variant='ghost'
                    aria-label='Conversation info'
                    onClick={() => setInfoOpen(true)}
                    className='size-8 rounded-md lg:size-10'
                  >
                    <MoreVertical className='size-5' />
                  </Button>
                </div>
              </div>

              {/* Conversation */}
              <div className='flex flex-1 flex-col gap-2 rounded-md px-4 pt-0 pb-4'>
                <div className='flex size-full flex-1'>
                  <div className='chat-text-container relative -me-4 flex flex-1 flex-col overflow-y-hidden'>
                    <div
                      ref={messagesScrollRef}
                      className='chat-flex flex h-40 w-full grow flex-col-reverse justify-start gap-4 overflow-y-auto py-2 pe-4 pb-4'
                    >
                      {currentMessage &&
                        Object.keys(currentMessage).map((key) => (
                          <Fragment key={key}>
                            {currentMessage[key].map((msg, index) => (
                              <div
                                key={`${msg.sender}-${msg.timestamp}-${index}`}
                                className={cn(
                                  'chat-box max-w-72 px-3 py-2 wrap-break-word shadow-xs',
                                  msg.sender === 'You'
                                    ? 'self-end rounded-[16px_16px_0_16px] bg-primary/90 text-primary-foreground/75'
                                    : 'self-start rounded-[16px_16px_16px_0] bg-muted'
                                )}
                              >
                                {msg.message}{' '}
                                <span
                                  className={cn(
                                    'mt-1 block text-xs font-light text-foreground/75 italic',
                                    msg.sender === 'You' &&
                                      'text-end text-primary-foreground/85'
                                  )}
                                >
                                  {format(msg.timestamp, 'h:mm a')}
                                </span>
                              </div>
                            ))}
                            <div className='text-center text-xs'>{key}</div>
                          </Fragment>
                        ))}
                    </div>
                  </div>
                </div>
                <form
                  onSubmit={handleSendMessage}
                  className='flex w-full flex-none flex-col gap-2'
                >
                  {attachmentName && (
                    <div className='flex items-center'>
                      <Badge
                        variant='secondary'
                        className='gap-1.5 pe-1 text-xs'
                      >
                        <Paperclip className='size-3' aria-hidden='true' />
                        <span className='max-w-52 truncate'>
                          {attachmentName}
                        </span>
                        <button
                          type='button'
                          aria-label='Remove attachment'
                          onClick={() => setAttachmentName(null)}
                          className='rounded-full p-0.5 hover:bg-muted'
                        >
                          <X className='size-3' aria-hidden='true' />
                        </button>
                      </Badge>
                    </div>
                  )}
                  <input
                    ref={fileInputRef}
                    type='file'
                    accept='.pdf,.doc,.docx,.csv,.txt,.zip'
                    className='sr-only'
                    aria-label='Attach file to chat'
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) setAttachmentName(file.name)
                      e.target.value = ''
                    }}
                  />
                  <input
                    ref={imageInputRef}
                    type='file'
                    accept='image/*'
                    className='sr-only'
                    aria-label='Attach image to chat'
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) setAttachmentName(file.name)
                      e.target.value = ''
                    }}
                  />
                  <div className='flex w-full gap-2'>
                    <div className='flex flex-1 items-center gap-2 rounded-md border border-input bg-card px-2 py-1 focus-within:ring-1 focus-within:ring-ring focus-within:outline-hidden lg:gap-4'>
                      <div className='space-x-1'>
                        <Button
                          size='icon'
                          type='button'
                          variant='ghost'
                          onClick={() => fileInputRef.current?.click()}
                          aria-label='Add chat attachment'
                          className='h-8 rounded-md'
                        >
                          <Plus size={20} className='stroke-muted-foreground' />
                        </Button>
                        <Button
                          size='icon'
                          type='button'
                          variant='ghost'
                          onClick={() => imageInputRef.current?.click()}
                          aria-label='Attach image'
                          className='hidden h-8 rounded-md lg:inline-flex'
                        >
                          <ImagePlus
                            size={20}
                            className='stroke-muted-foreground'
                          />
                        </Button>
                        <Button
                          size='icon'
                          type='button'
                          variant='ghost'
                          onClick={() => fileInputRef.current?.click()}
                          aria-label='Attach document'
                          className='hidden h-8 rounded-md lg:inline-flex'
                        >
                          <Paperclip
                            size={20}
                            className='stroke-muted-foreground'
                          />
                        </Button>
                      </div>
                      <label className='flex-1'>
                        <span className='sr-only'>Chat Text Box</span>
                        <input
                          type='text'
                          value={draft}
                          onChange={(event) => setDraft(event.target.value)}
                          placeholder='Type your messages...'
                          className='h-8 w-full bg-inherit focus-visible:outline-hidden'
                        />
                      </label>
                      <Button
                        type='submit'
                        variant='ghost'
                        size='icon'
                        aria-label='Send message'
                        disabled={!draft.trim() && !attachmentName}
                        className='hidden sm:inline-flex'
                      >
                        <Send size={20} />
                      </Button>
                    </div>
                    <Button
                      type='submit'
                      disabled={!draft.trim() && !attachmentName}
                      className='h-full sm:hidden'
                    >
                      <Send size={18} /> Send
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          ) : (
            <div
              className={cn(
                'absolute inset-0 start-full z-50 hidden w-full flex-1 flex-col justify-center rounded-md border bg-card shadow-xs sm:static sm:z-auto sm:flex'
              )}
            >
              <div className='flex flex-col items-center space-y-6'>
                <div className='flex size-16 items-center justify-center rounded-full border-2 border-border'>
                  <MessagesSquare className='size-8' />
                </div>
                <div className='space-y-2 text-center'>
                  <h2 className='text-xl font-semibold'>Your messages</h2>
                  <p className='text-sm text-muted-foreground'>
                    Send a message to start a chat.
                  </p>
                </div>
                <Button onClick={() => setCreateConversationDialog(true)}>
                  Send message
                </Button>
              </div>
            </div>
          )}
        </section>
        <NewChat
          users={users}
          onOpenChange={setCreateConversationDialog}
          open={createConversationDialogOpened}
          onCreateChat={handleCreateChat}
        />

        <Sheet
          open={infoOpen && Boolean(selectedUser)}
          onOpenChange={setInfoOpen}
        >
          <SheetContent onOpenAutoFocus={(e) => e.preventDefault()}>
            <SheetHeader>
              <SheetTitle>Contact info</SheetTitle>
              <SheetDescription>
                Teammate details, mute preference, and shared media preview.
              </SheetDescription>
            </SheetHeader>
            {selectedUser && (
              <div className='mt-4 space-y-5'>
                <div className='flex items-center gap-3'>
                  <Avatar className='size-12 border'>
                    {selectedUser.profile ? (
                      <AvatarImage
                        src={selectedUser.profile}
                        alt={selectedUser.fullName}
                      />
                    ) : null}
                    <AvatarFallback>
                      {getDisplayNameInitials(selectedUser.fullName)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className='text-sm font-semibold'>
                      {selectedUser.fullName}
                    </p>
                    <p className='text-xs text-muted-foreground'>
                      {selectedUser.title}
                    </p>
                    <Badge variant='secondary' className='mt-1 text-[11px]'>
                      Online now
                    </Badge>
                  </div>
                </div>

                <div className='flex items-center justify-between rounded-lg border p-3'>
                  <div className='flex items-center gap-2 text-sm'>
                    <BellOff
                      className='size-4 text-muted-foreground'
                      aria-hidden='true'
                    />
                    <span>Mute notifications</span>
                  </div>
                  <Switch
                    checked={mutedIds.has(selectedUser.id)}
                    aria-label='Mute notifications'
                    onCheckedChange={(checked) => {
                      setMutedIds((prev) => {
                        const next = new Set(prev)
                        if (checked) next.add(selectedUser.id)
                        else next.delete(selectedUser.id)
                        return next
                      })
                    }}
                  />
                </div>

                <div className='space-y-2'>
                  <p className='text-xs font-medium text-muted-foreground uppercase'>
                    Shared files
                  </p>
                  <div className='flex items-center gap-2 rounded-md border px-3 py-2 text-xs'>
                    <FileText
                      className='size-4 text-muted-foreground'
                      aria-hidden='true'
                    />
                    <span className='flex-1 truncate'>
                      q4-release-checklist.pdf
                    </span>
                    <span className='text-muted-foreground'>1.4 MB</span>
                  </div>
                </div>

                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  onClick={() => {
                    setChatList((prev) =>
                      prev.map((c) =>
                        c.id === selectedUser.id ? { ...c, messages: [] } : c
                      )
                    )
                    setInfoOpen(false)
                    toast.info(
                      `Cleared conversation with ${selectedUser.fullName}.`
                    )
                  }}
                  className='w-full text-destructive hover:bg-destructive/10 hover:text-destructive'
                >
                  <Trash2 className='me-1.5 size-4' aria-hidden='true' />
                  Clear messages
                </Button>
              </div>
            )}
          </SheetContent>
        </Sheet>
      </Main>
    </>
  )
}
