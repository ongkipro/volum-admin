import { useMemo, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  BadgeCheck,
  Bell,
  Bookmark,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Globe,
  Heart,
  Home,
  ImagePlus,
  Lock,
  Menu,
  MessageCircle,
  MoreHorizontal,
  Pause,
  Play,
  Plus,
  Search,
  Send,
  Settings,
  Sparkles,
  User,
  Users,
  Video,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import { createSocialPostArtwork, getPhotoAvatar } from '@/lib/dummy-image'
import { cn } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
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
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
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
  INITIAL_SOCIAL_POSTS,
  INITIAL_SOCIAL_STORIES,
  SOCIAL_SUGGESTED_ACCOUNTS,
  SOCIAL_TRENDING_ARTISTS,
  type SocialAccountItem,
  type SocialPostItem,
  type SocialStoryItem,
} from './productivity-data'

type ComposeMode = 'text' | 'photo' | 'video' | 'story'
type AudienceType = 'Public' | 'Friends' | 'Only me'
type MediaArtworkKey = NonNullable<SocialPostItem['mediaArtwork']>

const SOCIAL_MEDIA_PATHS: Record<MediaArtworkKey, string> = {
  office: '/images/social/office.jpg',
  alps: '/images/social/alps.jpg',
  pizza: '/images/social/pizza.jpg',
  skyline: '/images/social/skyline.jpg',
}

const POST_AUTHOR_AVATAR_ID: Record<string, number> = {
  toby: 19,
  crunchtech: 10,
  thoughts_daily: 15,
  travel_vibes: 20,
  foodie_paradise: 25,
  dev_community: 30,
  urban_lens: 9,
  green_thumb: 16,
}

function getInitials(name: string) {
  return (
    name
      .split(/[\s_]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'U'
  )
}

export function SocialMediaApp() {
  const [posts, setPosts] = useState<SocialPostItem[]>(INITIAL_SOCIAL_POSTS)
  const [stories, setStories] = useState<SocialStoryItem[]>(
    INITIAL_SOCIAL_STORIES
  )
  const [hiddenPostIds, setHiddenPostIds] = useState<Record<string, boolean>>(
    {}
  )
  const [search, setSearch] = useState('')
  const [view, setView] = useState<'feed' | 'saved'>('feed')
  const [visibleCount, setVisibleCount] = useState(5)
  const [openComments, setOpenComments] = useState<Record<string, boolean>>({})
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({})
  const [playingVideos, setPlayingVideos] = useState<Record<string, boolean>>(
    {}
  )

  const [followingMap, setFollowingMap] = useState<Record<string, boolean>>(
    () => {
      const initial: Record<string, boolean> = {}
      for (const acc of SOCIAL_SUGGESTED_ACCOUNTS) {
        if (acc.initialFollowing) initial[acc.id] = true
      }
      return initial
    }
  )

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [composerOpen, setComposerOpen] = useState(false)
  const [composeMode, setComposeMode] = useState<ComposeMode>('text')
  const [audience, setAudience] = useState<AudienceType>('Public')
  const [composeText, setComposeText] = useState('')
  const [composeMediaUrl, setComposeMediaUrl] = useState<string | null>(null)
  const composeFileRef = useRef<HTMLInputElement>(null)
  const commentInputRefs = useRef<Record<string, HTMLInputElement | null>>({})

  const [activeStoryIndex, setActiveStoryIndex] = useState<number | null>(null)
  const [storyPaused, setStoryPaused] = useState(false)
  const [storyMuted, setStoryMuted] = useState(true)
  const [likedStories, setLikedStories] = useState<Record<string, boolean>>({})

  const visiblePosts = useMemo(
    () => posts.filter((p) => !hiddenPostIds[p.id]),
    [posts, hiddenPostIds]
  )

  const savedPosts = useMemo(
    () => visiblePosts.filter((p) => p.saved),
    [visiblePosts]
  )

  const filteredPosts = useMemo(() => {
    const base = view === 'saved' ? savedPosts : visiblePosts
    const q = search.trim().toLowerCase()
    if (!q) return base
    return base.filter(
      (p) =>
        p.author.toLowerCase().includes(q) ||
        p.content.toLowerCase().includes(q) ||
        p.comments.some((c) => c.text.toLowerCase().includes(q))
    )
  }, [view, savedPosts, visiblePosts, search])

  const shownPosts =
    view === 'saved' ? filteredPosts : filteredPosts.slice(0, visibleCount)

  const createdPostsCount = posts.length - INITIAL_SOCIAL_POSTS.length
  const totalPostsStat = 128 + createdPostsCount
  const initialFollowingCount = SOCIAL_SUGGESTED_ACCOUNTS.filter(
    (a) => a.initialFollowing
  ).length
  const currentFollowingCount =
    Object.values(followingMap).filter(Boolean).length
  const totalFollowingStat =
    312 + (currentFollowingCount - initialFollowingCount)

  const openComposer = (mode: ComposeMode = 'text') => {
    setComposeMode(mode)
    setComposeText('')
    setComposeMediaUrl(null)
    setComposerOpen(true)
  }

  const handleComposeSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const cleanText = composeText.trim()

    if (composeMode === 'story') {
      const storyCaption = cleanText || 'New moment shared from workspace.'
      const newStory: SocialStoryItem = {
        id: `story-toby-${Date.now()}`,
        shortName: 'Toby',
        fullName: 'Toby Belhome',
        hasNew: true,
        title: 'Your Story',
        subtitle: storyCaption,
        uploadedUrl: composeMediaUrl ?? undefined,
      }
      setStories((prev) => [newStory, ...prev])
      setComposerOpen(false)
      setComposeText('')
      setComposeMediaUrl(null)
      toast.success('Shared to your story.')
      return
    }

    if (composeMode === 'text' && !cleanText) return
    if (
      (composeMode === 'photo' || composeMode === 'video') &&
      !cleanText &&
      !composeMediaUrl
    ) {
      return
    }

    const newPost: SocialPostItem = {
      id: `post-${Date.now()}`,
      author: 'toby',
      timeAgo: 'Just now',
      kind: composeMode,
      mediaArtwork:
        composeMode === 'photo'
          ? 'office'
          : composeMode === 'video'
            ? 'alps'
            : undefined,
      uploadedUrl: composeMediaUrl ?? undefined,
      content: cleanText,
      likes: 0,
      liked: false,
      saved: false,
      audience,
      likerNames: ['crunchtech', 'azumi_t'],
      comments: [],
    }
    setPosts((prev) => [newPost, ...prev])
    setView('feed')
    setComposerOpen(false)
    setComposeText('')
    setComposeMediaUrl(null)
    toast.success('Post published.')
  }

  const toggleLikePost = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              liked: !p.liked,
              likes: p.liked ? p.likes - 1 : p.likes + 1,
            }
          : p
      )
    )
  }

  const toggleSavePost = (postId: string) => {
    let nextSaved = false
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p
        nextSaved = !p.saved
        return { ...p, saved: nextSaved }
      })
    )
    toast.success(nextSaved ? 'Post saved.' : 'Removed from saved posts.')
  }

  const handleAddComment = (e: React.FormEvent, postId: string) => {
    e.preventDefault()
    const clean = (commentDrafts[postId] ?? '').trim()
    if (!clean) return
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [
                ...p.comments,
                {
                  id: `c-${Date.now()}`,
                  author: 'toby',
                  text: clean,
                  timeAgo: 'Just now',
                  likes: 0,
                },
              ],
            }
          : p
      )
    )
    setCommentDrafts((prev) => ({ ...prev, [postId]: '' }))
    setOpenComments((prev) => ({ ...prev, [postId]: true }))
  }

  const toggleFollow = (accountId: string) => {
    setFollowingMap((prev) => ({ ...prev, [accountId]: !prev[accountId] }))
  }

  const openStoryAt = (index: number) => {
    setActiveStoryIndex(index)
    setStoryPaused(false)
    setStories((prev) =>
      prev.map((s, idx) => (idx === index ? { ...s, hasNew: false } : s))
    )
  }

  const activeStory =
    activeStoryIndex !== null ? (stories[activeStoryIndex] ?? null) : null

  const renderNavLinks = (closeSheet?: () => void) => (
    <nav className='space-y-1' aria-label='Social navigation'>
      <button
        type='button'
        onClick={() => {
          setView('feed')
          closeSheet?.()
        }}
        className={cn(
          'flex h-8 w-full items-center gap-2.5 rounded-md px-2 text-sm transition-colors [&_svg]:size-4',
          view === 'feed'
            ? 'bg-muted font-medium text-foreground'
            : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
        )}
      >
        <Home aria-hidden='true' />
        <span>Feed</span>
      </button>
      <button
        type='button'
        onClick={() => {
          setView('saved')
          closeSheet?.()
        }}
        className={cn(
          'flex h-8 w-full items-center gap-2.5 rounded-md px-2 text-sm transition-colors [&_svg]:size-4',
          view === 'saved'
            ? 'bg-muted font-medium text-foreground'
            : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
        )}
      >
        <Bookmark aria-hidden='true' />
        <span>Saved</span>
      </button>
      <Link
        to='/chats'
        onClick={closeSheet}
        className='flex h-8 w-full items-center gap-2.5 rounded-md px-2 text-sm text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground [&_svg]:size-4'
      >
        <MessageCircle aria-hidden='true' />
        <span>Messages</span>
        <span className='ms-auto flex size-5 items-center justify-center rounded-full bg-foreground text-[11px] font-medium text-background'>
          5
        </span>
      </Link>
      <Link
        to='/pages/notifications'
        onClick={closeSheet}
        className='flex h-8 w-full items-center gap-2.5 rounded-md px-2 text-sm text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground [&_svg]:size-4'
      >
        <Bell aria-hidden='true' />
        <span>Notifications</span>
      </Link>
      <Link
        to='/pages/profile'
        onClick={closeSheet}
        className='flex h-8 w-full items-center gap-2.5 rounded-md px-2 text-sm text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground [&_svg]:size-4'
      >
        <User aria-hidden='true' />
        <span>Profile</span>
      </Link>
      <Link
        to='/settings'
        onClick={closeSheet}
        className='flex h-8 w-full items-center gap-2.5 rounded-md px-2 text-sm text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground [&_svg]:size-4'
      >
        <Settings aria-hidden='true' />
        <span>Settings</span>
      </Link>
    </nav>
  )

  const renderAccountRows = (items: SocialAccountItem[], seedOffset: number) =>
    items.map((account, idx) => {
      const isFollowing = Boolean(followingMap[account.id])
      return (
        <div
          key={account.id}
          className='flex items-center justify-between gap-2.5'
        >
          <div className='flex min-w-0 items-center gap-2.5'>
            <Avatar className='size-9 shrink-0 border'>
              <AvatarImage
                src={getPhotoAvatar(idx + seedOffset, idx)}
                alt={account.name}
              />
              <AvatarFallback className='text-xs'>
                {getInitials(account.name)}
              </AvatarFallback>
            </Avatar>
            <div className='min-w-0'>
              <p className='truncate text-sm leading-tight font-medium'>
                {account.name}
              </p>
              <p className='truncate text-xs text-muted-foreground'>
                {account.subtitle}
              </p>
            </div>
          </div>
          <Button
            type='button'
            size='sm'
            variant={isFollowing ? 'outline' : 'secondary'}
            className='h-7 shrink-0 rounded-md px-2.5 text-xs font-medium'
            onClick={() => toggleFollow(account.id)}
          >
            {isFollowing ? 'Following' : 'Follow'}
          </Button>
        </div>
      )
    })

  const AudienceIcon =
    audience === 'Public' ? Globe : audience === 'Friends' ? Users : Lock

  const canSubmitCompose =
    composeMode === 'story' ||
    (composeMode === 'text' && composeText.trim().length > 0) ||
    ((composeMode === 'photo' || composeMode === 'video') &&
      (Boolean(composeMediaUrl) || composeText.trim().length > 0))

  return (
    <>
      <AppHeader />

      <Main
        fixed
        className='flex-1 overflow-y-auto p-3.5 sm:p-4 md:overflow-hidden'
      >
        <h1 className='sr-only'>Social Media</h1>

        <div className='mx-auto grid w-full max-w-7xl flex-1 gap-4 md:min-h-0 md:grid-cols-[260px_minmax(0,1fr)] md:overflow-hidden lg:grid-cols-[260px_minmax(0,1fr)_280px]'>
          {/* Desktop Left Sidebar */}
          <aside className='hidden p-0.5 [scrollbar-width:none] md:flex md:min-h-0 md:flex-col md:gap-4 md:overflow-y-auto [&::-webkit-scrollbar]:hidden'>
            <div className='space-y-4 rounded-xl border bg-card p-4 text-card-foreground'>
              <div className='flex items-center gap-3'>
                <Avatar className='size-10 shrink-0 border'>
                  <AvatarImage src={getPhotoAvatar(19)} alt='Toby Belhome' />
                  <AvatarFallback>TB</AvatarFallback>
                </Avatar>
                <div className='min-w-0'>
                  <div className='truncate text-sm font-semibold'>
                    Toby Belhome
                  </div>
                  <div className='truncate text-xs text-muted-foreground'>
                    @toby
                  </div>
                </div>
              </div>

              <div className='grid grid-cols-3 divide-x rounded-lg border py-2 text-center'>
                <div>
                  <div className='text-sm font-semibold tabular-nums'>
                    {totalPostsStat}
                  </div>
                  <div className='text-[11px] text-muted-foreground'>Posts</div>
                </div>
                <div>
                  <div className='text-sm font-semibold tabular-nums'>4.2K</div>
                  <div className='text-[11px] text-muted-foreground'>
                    Followers
                  </div>
                </div>
                <div>
                  <div className='text-sm font-semibold tabular-nums'>
                    {totalFollowingStat}
                  </div>
                  <div className='text-[11px] text-muted-foreground'>
                    Following
                  </div>
                </div>
              </div>

              <div className='relative'>
                <Search
                  className='pointer-events-none absolute start-2.5 top-2 size-4 text-muted-foreground'
                  aria-hidden='true'
                />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder='Search posts...'
                  aria-label='Search posts'
                  className='h-8 ps-8 text-sm'
                />
              </div>

              {renderNavLinks()}

              <Button
                type='button'
                className='h-8 w-full gap-1.5 rounded-lg text-sm'
                onClick={() => openComposer('text')}
              >
                <Plus className='size-4' aria-hidden='true' />
                Create post
              </Button>
            </div>
          </aside>

          {/* Center Feed Column */}
          <div className='min-w-0 flex-1 [scrollbar-width:none] md:min-h-0 md:overflow-y-auto [&::-webkit-scrollbar]:hidden'>
            <div className='mx-auto w-full max-w-2xl space-y-4 pb-6'>
              {/* Mobile Profile Bar */}
              <div className='flex items-center justify-between gap-3 rounded-xl border bg-card px-3.5 py-2.5 md:hidden'>
                <div className='flex min-w-0 items-center gap-2.5'>
                  <Avatar className='size-10 shrink-0 border'>
                    <AvatarImage src={getPhotoAvatar(19)} alt='Toby Belhome' />
                    <AvatarFallback>TB</AvatarFallback>
                  </Avatar>
                  <div className='min-w-0'>
                    <div className='truncate text-sm font-semibold'>
                      Toby Belhome
                    </div>
                    <div className='truncate text-xs text-muted-foreground'>
                      @toby
                    </div>
                  </div>
                </div>
                <div className='flex shrink-0 items-center gap-2'>
                  <Button
                    type='button'
                    size='icon'
                    aria-label='Create post'
                    className='size-9 rounded-lg'
                    onClick={() => openComposer('text')}
                  >
                    <Plus className='size-4' aria-hidden='true' />
                  </Button>
                  <Button
                    type='button'
                    size='icon'
                    variant='outline'
                    aria-label='Open menu'
                    className='size-9 rounded-lg'
                    onClick={() => setMobileMenuOpen(true)}
                  >
                    <Menu className='size-4' aria-hidden='true' />
                  </Button>
                </div>
              </div>

              {/* Horizontal Stories Strip */}
              <div className='flex gap-3 overflow-x-auto px-1 py-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'>
                <button
                  type='button'
                  onClick={() => openComposer('story')}
                  className='group flex w-16 shrink-0 flex-col items-center gap-1.5 text-center'
                >
                  <span className='relative'>
                    <Avatar className='size-12 border border-border lg:size-14'>
                      <AvatarImage src={getPhotoAvatar(19)} alt='Your story' />
                      <AvatarFallback>TB</AvatarFallback>
                    </Avatar>
                    <span className='absolute -right-0.5 -bottom-0.5 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-background'>
                      <Plus className='size-3' aria-hidden='true' />
                    </span>
                  </span>
                  <span className='max-w-16 truncate text-xs text-muted-foreground group-hover:text-foreground'>
                    Your story
                  </span>
                </button>

                {stories.map((story, idx) => (
                  <button
                    key={story.id}
                    type='button'
                    aria-label={
                      story.hasNew
                        ? `View ${story.fullName}'s story, new`
                        : `View ${story.fullName}'s story`
                    }
                    onClick={() => openStoryAt(idx)}
                    className='group flex w-16 shrink-0 flex-col items-center gap-1.5 text-center'
                  >
                    <Avatar
                      className={cn(
                        'size-12 transition-transform group-hover:scale-105 lg:size-14',
                        story.hasNew
                          ? 'outline-2 outline-offset-2 outline-primary'
                          : 'ring-1 ring-border'
                      )}
                    >
                      <AvatarImage
                        src={story.uploadedUrl ?? getPhotoAvatar(idx + 1, idx)}
                        alt={story.fullName}
                      />
                      <AvatarFallback className='text-xs'>
                        {getInitials(story.fullName)}
                      </AvatarFallback>
                    </Avatar>
                    <span
                      className={cn(
                        'max-w-16 truncate text-xs',
                        story.hasNew
                          ? 'font-medium text-foreground'
                          : 'text-muted-foreground'
                      )}
                    >
                      {story.shortName}
                    </span>
                  </button>
                ))}
              </div>

              {/* Saved Header */}
              {view === 'saved' && (
                <div className='flex items-center justify-between gap-2 px-0.5'>
                  <div className='flex items-center gap-2 text-sm'>
                    <span className='font-semibold'>Saved posts</span>
                    <span className='text-muted-foreground tabular-nums'>
                      {savedPosts.length}
                    </span>
                  </div>
                  <Button
                    type='button'
                    size='sm'
                    variant='outline'
                    onClick={() => setView('feed')}
                  >
                    Back to feed
                  </Button>
                </div>
              )}

              {/* Empty States */}
              {view === 'saved' && shownPosts.length === 0 && (
                <div className='flex flex-col items-center justify-center gap-2 rounded-xl border bg-card px-6 py-12 text-center'>
                  <Bookmark
                    className='size-8 text-muted-foreground/60'
                    aria-hidden='true'
                  />
                  <p className='text-sm font-medium'>No saved posts yet</p>
                  <p className='text-xs text-muted-foreground'>
                    Tap the bookmark on a post to keep it here.
                  </p>
                </div>
              )}

              {view === 'feed' && shownPosts.length === 0 && (
                <div className='flex flex-col items-center justify-center gap-2 rounded-xl border bg-card px-6 py-12 text-center'>
                  <Sparkles
                    className='size-8 text-muted-foreground/60'
                    aria-hidden='true'
                  />
                  <p className='text-sm font-medium'>No posts found</p>
                  <p className='text-xs text-muted-foreground'>
                    Try adjusting your search query or create a new update.
                  </p>
                </div>
              )}

              {/* Feed Cards */}
              {shownPosts.map((post, postIdx) => {
                const isCommentsOpen = Boolean(openComments[post.id])
                const isPlaying = Boolean(playingVideos[post.id])
                const draftComment = commentDrafts[post.id] ?? ''
                const mediaKey: MediaArtworkKey = post.mediaArtwork ?? 'office'

                return (
                  <article
                    key={post.id}
                    className='flex flex-col overflow-hidden rounded-xl border bg-card text-card-foreground'
                  >
                    <div className='flex items-center justify-between gap-2 px-4 pt-4 pb-3'>
                      <div className='flex min-w-0 items-center gap-3'>
                        <Avatar className='size-8 shrink-0 border'>
                          <AvatarImage
                            src={getPhotoAvatar(
                              POST_AUTHOR_AVATAR_ID[post.author] ?? post.author,
                              postIdx + 3
                            )}
                            alt={post.author}
                          />
                          <AvatarFallback className='text-xs'>
                            {getInitials(post.author)}
                          </AvatarFallback>
                        </Avatar>
                        <div className='min-w-0'>
                          <div className='flex items-center gap-1'>
                            <span className='truncate text-sm font-semibold'>
                              {post.author}
                            </span>
                            {post.verified && (
                              <BadgeCheck
                                className='size-3.5 shrink-0 fill-foreground text-background'
                                aria-label='Verified account'
                              />
                            )}
                          </div>
                          <div className='text-xs text-muted-foreground'>
                            {post.timeAgo}
                          </div>
                        </div>
                      </div>

                      <DropdownMenu modal={false}>
                        <DropdownMenuTrigger asChild>
                          <Button
                            type='button'
                            size='icon'
                            variant='ghost'
                            aria-label='Post options'
                            className='-me-1.5 size-7 text-muted-foreground'
                          >
                            <MoreHorizontal
                              className='size-4'
                              aria-hidden='true'
                            />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align='end' className='w-40'>
                          <DropdownMenuItem
                            onSelect={() => toggleSavePost(post.id)}
                          >
                            {post.saved ? 'Unsave post' : 'Save post'}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onSelect={() =>
                              toast.success(
                                `Copied link to ${post.author}'s post.`
                              )
                            }
                          >
                            Copy link
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onSelect={() => {
                              setHiddenPostIds((prev) => ({
                                ...prev,
                                [post.id]: true,
                              }))
                              toast.info(`Hidden post from ${post.author}.`)
                            }}
                          >
                            Hide post
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onSelect={() =>
                              toast.info('Post reported for moderation review.')
                            }
                          >
                            Report post
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    <div className='space-y-3 px-4 pb-3'>
                      {post.kind === 'text' ? (
                        <div className='rounded-xl border bg-muted/40 px-4 py-3.5 text-sm leading-relaxed whitespace-pre-line'>
                          {post.content}
                        </div>
                      ) : (
                        <div className='relative overflow-hidden rounded-xl border bg-muted'>
                          <img
                            src={
                              post.uploadedUrl ?? SOCIAL_MEDIA_PATHS[mediaKey]
                            }
                            onError={(e) => {
                              const fallback = createSocialPostArtwork(mediaKey)
                              if (e.currentTarget.src !== fallback) {
                                e.currentTarget.src = fallback
                              }
                            }}
                            alt={`Media posted by ${post.author}`}
                            className='aspect-video w-full object-cover'
                          />
                          {post.kind === 'video' && (
                            <button
                              type='button'
                              aria-label={
                                isPlaying ? 'Pause video' : 'Play video'
                              }
                              onClick={() =>
                                setPlayingVideos((prev) => ({
                                  ...prev,
                                  [post.id]: !prev[post.id],
                                }))
                              }
                              className='group absolute inset-0 flex items-center justify-center bg-black/15 transition-colors hover:bg-black/25'
                            >
                              <span className='flex size-12 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm transition-transform group-hover:scale-105'>
                                {isPlaying ? (
                                  <Pause
                                    className='size-5'
                                    aria-hidden='true'
                                  />
                                ) : (
                                  <Play
                                    className='ms-0.5 size-5'
                                    aria-hidden='true'
                                  />
                                )}
                              </span>
                            </button>
                          )}
                        </div>
                      )}

                      {/* Action Icons */}
                      <div className='flex items-center justify-between'>
                        <div className='-ms-2 flex items-center'>
                          <Button
                            type='button'
                            size='icon'
                            variant='ghost'
                            aria-label={post.liked ? 'Unlike' : 'Like'}
                            className='size-7'
                            onClick={() => toggleLikePost(post.id)}
                          >
                            <Heart
                              className={cn(
                                'size-4',
                                post.liked && 'fill-red-500 text-red-500'
                              )}
                              aria-hidden='true'
                            />
                          </Button>
                          <Button
                            type='button'
                            size='icon'
                            variant='ghost'
                            aria-label='Comments'
                            className='size-7'
                            onClick={() => {
                              setOpenComments((prev) => ({
                                ...prev,
                                [post.id]: !prev[post.id],
                              }))
                              commentInputRefs.current[post.id]?.focus()
                            }}
                          >
                            <MessageCircle
                              className='size-4'
                              aria-hidden='true'
                            />
                          </Button>
                          <Button
                            type='button'
                            size='icon'
                            variant='ghost'
                            aria-label='Copy link'
                            className='size-7'
                            onClick={() =>
                              toast.success(
                                `Copied link to ${post.author}'s post.`
                              )
                            }
                          >
                            <Send className='size-4' aria-hidden='true' />
                          </Button>
                        </div>

                        <Button
                          type='button'
                          size='icon'
                          variant='ghost'
                          aria-label={post.saved ? 'Unsave post' : 'Save post'}
                          className='-me-1.5 size-7'
                          onClick={() => toggleSavePost(post.id)}
                        >
                          <Bookmark
                            className={cn(
                              'size-4',
                              post.saved && 'fill-foreground text-foreground'
                            )}
                            aria-hidden='true'
                          />
                        </Button>
                      </div>

                      {/* Likes Row */}
                      <div className='flex items-center gap-2 text-xs'>
                        <div className='flex -space-x-1.5'>
                          {post.likerNames.map((liker, lIdx) => (
                            <Avatar
                              key={`${post.id}-${liker}`}
                              className='size-5 ring-2 ring-background'
                            >
                              <AvatarImage
                                src={getPhotoAvatar(40 + lIdx, lIdx)}
                                alt={liker}
                              />
                              <AvatarFallback className='text-[9px]'>
                                {getInitials(liker)}
                              </AvatarFallback>
                            </Avatar>
                          ))}
                        </div>
                        <span>
                          <strong className='font-semibold tabular-nums'>
                            {post.likes.toLocaleString('en-US')}
                          </strong>{' '}
                          <span className='text-muted-foreground'>likes</span>
                        </span>
                      </div>

                      {/* Caption below likes for photo / video */}
                      {post.kind !== 'text' && post.content && (
                        <p className='text-sm leading-relaxed'>
                          <span className='me-1.5 font-semibold'>
                            {post.author}
                          </span>
                          <span>{post.content}</span>
                        </p>
                      )}

                      {/* Toggle Comments */}
                      {post.comments.length > 0 && (
                        <button
                          type='button'
                          onClick={() =>
                            setOpenComments((prev) => ({
                              ...prev,
                              [post.id]: !prev[post.id],
                            }))
                          }
                          className='text-xs text-muted-foreground transition-colors hover:text-foreground'
                        >
                          {isCommentsOpen
                            ? 'Hide comments'
                            : post.comments.length === 1
                              ? 'View 1 comment'
                              : `View all ${post.comments.length} comments`}
                        </button>
                      )}

                      {isCommentsOpen && (
                        <div className='space-y-3 pt-1'>
                          {post.comments.map((comment, cIdx) => (
                            <div key={comment.id} className='flex gap-2.5'>
                              <Avatar className='mt-0.5 size-7 shrink-0 border'>
                                <AvatarImage
                                  src={getPhotoAvatar(comment.author, cIdx + 2)}
                                  alt={comment.author}
                                />
                                <AvatarFallback className='text-[10px]'>
                                  {getInitials(comment.author)}
                                </AvatarFallback>
                              </Avatar>
                              <div className='min-w-0 flex-1 space-y-0.5'>
                                <p className='text-sm leading-snug'>
                                  <span className='me-1.5 font-semibold'>
                                    {comment.author}
                                  </span>
                                  <span>{comment.text}</span>
                                </p>
                                <div className='flex items-center gap-3 text-xs text-muted-foreground'>
                                  <span>{comment.timeAgo}</span>
                                  <span className='tabular-nums'>
                                    {comment.likes} likes
                                  </span>
                                  <button
                                    type='button'
                                    className='font-medium hover:text-foreground'
                                    onClick={() => {
                                      setCommentDrafts((prev) => ({
                                        ...prev,
                                        [post.id]: `@${comment.author} `,
                                      }))
                                      commentInputRefs.current[post.id]?.focus()
                                    }}
                                  >
                                    Reply
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Flush Edge-to-Edge Comment Footer */}
                    <form
                      onSubmit={(e) => handleAddComment(e, post.id)}
                      className='mt-auto flex items-center gap-2 border-t bg-muted/50 px-4 py-2'
                    >
                      <Avatar className='size-7 shrink-0 border'>
                        <AvatarImage
                          src={getPhotoAvatar(19)}
                          alt='Toby Belhome'
                        />
                        <AvatarFallback className='text-[10px]'>
                          TB
                        </AvatarFallback>
                      </Avatar>
                      <Input
                        ref={(el) => {
                          commentInputRefs.current[post.id] = el
                        }}
                        value={draftComment}
                        onChange={(e) =>
                          setCommentDrafts((prev) => ({
                            ...prev,
                            [post.id]: e.target.value,
                          }))
                        }
                        placeholder='Add a comment...'
                        aria-label={`Comment on ${post.author}'s post`}
                        className='h-8 flex-1 border-0 bg-transparent px-1 text-sm shadow-none focus-visible:ring-0'
                      />
                      <Button
                        type='submit'
                        size='sm'
                        variant='ghost'
                        disabled={!draftComment.trim()}
                        className='h-7 px-2 text-xs font-medium'
                      >
                        Post
                      </Button>
                    </form>
                  </article>
                )
              })}

              {/* Pagination Footer */}
              {view === 'feed' && visibleCount < filteredPosts.length && (
                <div className='flex justify-center pt-1'>
                  <Button
                    type='button'
                    variant='outline'
                    size='sm'
                    className='rounded-lg px-4'
                    onClick={() => setVisibleCount((c) => c + 4)}
                  >
                    Load more posts
                  </Button>
                </div>
              )}

              {view === 'feed' &&
                shownPosts.length > 0 &&
                visibleCount >= filteredPosts.length && (
                  <p className='py-2 text-center text-xs text-muted-foreground'>
                    You are all caught up.
                  </p>
                )}
            </div>
          </div>

          {/* Desktop Right Sidebar */}
          <aside className='hidden p-0.5 [scrollbar-width:none] lg:flex lg:min-h-0 lg:flex-col lg:gap-4 lg:overflow-y-auto [&::-webkit-scrollbar]:hidden'>
            <div className='space-y-3 rounded-xl border bg-card p-4 text-card-foreground'>
              <h2 className='text-sm font-semibold'>Suggested for you</h2>
              <div className='space-y-3'>
                {renderAccountRows(SOCIAL_SUGGESTED_ACCOUNTS, 11)}
              </div>
            </div>

            <div className='space-y-3 rounded-xl border bg-card p-4 text-card-foreground'>
              <h2 className='text-sm font-semibold'>Trending artists</h2>
              <div className='space-y-3'>
                {renderAccountRows(SOCIAL_TRENDING_ARTISTS, 20)}
              </div>
            </div>
          </aside>
        </div>
      </Main>

      {/* Mobile Navigation Sheet */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side='right' className='w-80'>
          <SheetHeader>
            <SheetTitle>Menu</SheetTitle>
            <SheetDescription>Feed views and shortcuts</SheetDescription>
          </SheetHeader>
          <div className='space-y-4 px-4 pb-6'>
            <div className='relative'>
              <Search
                className='pointer-events-none absolute start-2.5 top-2 size-4 text-muted-foreground'
                aria-hidden='true'
              />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder='Search posts...'
                aria-label='Search posts in menu'
                className='h-8 ps-8 text-sm'
              />
            </div>
            {renderNavLinks(() => setMobileMenuOpen(false))}
          </div>
        </SheetContent>
      </Sheet>

      {/* Create Post / Share Story Modal */}
      <Dialog open={composerOpen} onOpenChange={setComposerOpen}>
        <DialogContent className='sm:max-w-md'>
          <DialogHeader>
            <DialogTitle>
              {composeMode === 'story' ? 'Share to your story' : 'Create post'}
            </DialogTitle>
            <DialogDescription>
              {composeMode === 'story'
                ? 'Stories disappear from your profile after 24 hours.'
                : 'Share an update, photo or video with your followers.'}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleComposeSubmit} className='space-y-4'>
            <div className='flex items-center gap-3'>
              <Avatar className='size-9 border'>
                <AvatarImage src={getPhotoAvatar(19)} alt='Toby Belhome' />
                <AvatarFallback>TB</AvatarFallback>
              </Avatar>
              <div className='space-y-0.5'>
                <div className='text-sm font-semibold'>Toby Belhome</div>
                <DropdownMenu modal={false}>
                  <DropdownMenuTrigger asChild>
                    <Button
                      type='button'
                      size='sm'
                      variant='ghost'
                      aria-label='Audience'
                      className='h-6 gap-1 px-1.5 text-xs text-muted-foreground'
                    >
                      <AudienceIcon className='size-3' aria-hidden='true' />
                      <span>{audience}</span>
                      <ChevronDown className='size-3' aria-hidden='true' />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align='start' className='w-32'>
                    {(['Public', 'Friends', 'Only me'] as const).map((opt) => (
                      <DropdownMenuItem
                        key={opt}
                        onSelect={() => setAudience(opt)}
                      >
                        {opt}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            <div className='grid grid-cols-4 gap-1 rounded-lg bg-muted p-1'>
              {(
                [
                  { id: 'text', label: 'Text', Icon: null },
                  { id: 'photo', label: 'Photo', Icon: ImagePlus },
                  { id: 'video', label: 'Video', Icon: Video },
                  { id: 'story', label: 'Story', Icon: Sparkles },
                ] as const
              ).map(({ id, label, Icon }) => {
                const active = composeMode === id
                return (
                  <button
                    key={id}
                    type='button'
                    onClick={() => setComposeMode(id)}
                    className={cn(
                      'flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors',
                      active
                        ? 'bg-background text-foreground shadow-xs'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {Icon && <Icon className='size-3.5' aria-hidden='true' />}
                    <span>{label}</span>
                  </button>
                )
              })}
            </div>

            {composeMode === 'text' ? (
              <Textarea
                value={composeText}
                onChange={(e) => setComposeText(e.target.value)}
                placeholder="What's on your mind?"
                aria-label='Post text'
                rows={4}
              />
            ) : (
              <div className='space-y-3'>
                <input
                  ref={composeFileRef}
                  type='file'
                  accept={
                    composeMode === 'video' ? 'video/*,image/*' : 'image/*'
                  }
                  className='hidden'
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    setComposeMediaUrl(URL.createObjectURL(file))
                  }}
                />
                {composeMediaUrl ? (
                  <div className='relative overflow-hidden rounded-lg border'>
                    <img
                      src={composeMediaUrl}
                      alt='Selected upload preview'
                      className='h-44 w-full object-cover'
                    />
                    <Button
                      type='button'
                      size='icon'
                      variant='secondary'
                      aria-label='Remove uploaded media'
                      className='absolute end-2 top-2 size-7'
                      onClick={() => setComposeMediaUrl(null)}
                    >
                      <X className='size-3.5' aria-hidden='true' />
                    </Button>
                  </div>
                ) : (
                  <button
                    type='button'
                    onClick={() => composeFileRef.current?.click()}
                    className='flex w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed bg-muted/30 px-4 py-8 text-center transition-colors hover:bg-muted/50'
                  >
                    <ImagePlus
                      className='size-6 text-muted-foreground'
                      aria-hidden='true'
                    />
                    <span className='text-sm font-medium'>
                      {composeMode === 'photo'
                        ? 'Add a photo to your post'
                        : composeMode === 'video'
                          ? 'Add a video to your post'
                          : 'Share a photo or video to your story'}
                    </span>
                    <span className='text-xs text-muted-foreground'>
                      Click to browse your files
                    </span>
                  </button>
                )}

                <Textarea
                  value={composeText}
                  onChange={(e) => setComposeText(e.target.value)}
                  placeholder='Write a caption...'
                  aria-label='Post caption'
                  rows={2}
                />
              </div>
            )}

            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setComposerOpen(false)}
              >
                Cancel
              </Button>
              <Button type='submit' disabled={!canSubmitCompose}>
                {composeMode === 'story' ? 'Share story' : 'Post'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dark 9:16 Story Viewer Modal */}
      <Dialog
        open={Boolean(activeStory)}
        onOpenChange={(open) => {
          if (!open) setActiveStoryIndex(null)
        }}
      >
        <DialogContent
          showCloseButton={false}
          className='overflow-hidden border-zinc-800 bg-zinc-950 p-0 text-white sm:max-w-[380px]'
        >
          {activeStory && (
            <>
              <DialogHeader className='sr-only'>
                <DialogTitle>Stories</DialogTitle>
                <DialogDescription>
                  Viewing active story by {activeStory.fullName}
                </DialogDescription>
              </DialogHeader>

              <div className='relative aspect-[9/15] w-full overflow-hidden bg-zinc-950'>
                <img
                  src={
                    activeStory.uploadedUrl ?? '/images/social/story-teaser.jpg'
                  }
                  onError={(e) => {
                    const fallback = createSocialPostArtwork('story')
                    if (e.currentTarget.src !== fallback) {
                      e.currentTarget.src = fallback
                    }
                  }}
                  alt={activeStory.title}
                  className='size-full object-cover'
                />
                <div className='absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-black/85' />

                {/* Top progress + header */}
                <div className='absolute inset-x-0 top-0 space-y-3 p-3'>
                  <div className='flex gap-1'>
                    {stories.map((s, idx) => (
                      <div
                        key={s.id}
                        className={cn(
                          'h-0.5 flex-1 rounded-full transition-colors',
                          activeStoryIndex !== null && idx <= activeStoryIndex
                            ? 'bg-white'
                            : 'bg-white/30'
                        )}
                      />
                    ))}
                  </div>
                  <div className='flex items-center justify-between gap-2'>
                    <div className='flex min-w-0 items-center gap-2'>
                      <Avatar className='size-8 border border-white/25'>
                        <AvatarImage
                          src={
                            activeStory.uploadedUrl ??
                            getPhotoAvatar(
                              (activeStoryIndex ?? 0) + 1,
                              activeStoryIndex ?? 0
                            )
                          }
                          alt={activeStory.fullName}
                        />
                        <AvatarFallback className='bg-zinc-800 text-xs text-white'>
                          {getInitials(activeStory.fullName)}
                        </AvatarFallback>
                      </Avatar>
                      <span className='truncate text-sm font-semibold'>
                        {activeStory.fullName}
                      </span>
                    </div>
                    <div className='flex items-center gap-1'>
                      <Button
                        type='button'
                        size='icon'
                        variant='ghost'
                        aria-label={
                          storyPaused ? 'Resume story' : 'Pause story'
                        }
                        className='size-7 text-white hover:bg-white/15 hover:text-white'
                        onClick={() => setStoryPaused((v) => !v)}
                      >
                        {storyPaused ? (
                          <Play className='size-4' aria-hidden='true' />
                        ) : (
                          <Pause className='size-4' aria-hidden='true' />
                        )}
                      </Button>
                      <Button
                        type='button'
                        size='icon'
                        variant='ghost'
                        aria-label={storyMuted ? 'Unmute story' : 'Mute story'}
                        className='size-7 text-white hover:bg-white/15 hover:text-white'
                        onClick={() => setStoryMuted((v) => !v)}
                      >
                        {storyMuted ? (
                          <VolumeX className='size-4' aria-hidden='true' />
                        ) : (
                          <Volume2 className='size-4' aria-hidden='true' />
                        )}
                      </Button>
                      <Button
                        type='button'
                        size='icon'
                        variant='ghost'
                        aria-label='Close story'
                        className='size-7 text-white hover:bg-white/15 hover:text-white'
                        onClick={() => setActiveStoryIndex(null)}
                      >
                        <X className='size-4' aria-hidden='true' />
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Prev / Next Navigation */}
                <button
                  type='button'
                  aria-label='Previous story'
                  disabled={activeStoryIndex === 0}
                  onClick={() => {
                    if (activeStoryIndex !== null && activeStoryIndex > 0) {
                      openStoryAt(activeStoryIndex - 1)
                    }
                  }}
                  className='absolute start-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white transition-opacity hover:bg-black/60 disabled:opacity-25'
                >
                  <ChevronLeft className='size-4' aria-hidden='true' />
                </button>
                <button
                  type='button'
                  aria-label='Next story'
                  onClick={() => {
                    if (
                      activeStoryIndex !== null &&
                      activeStoryIndex < stories.length - 1
                    ) {
                      openStoryAt(activeStoryIndex + 1)
                    } else {
                      setActiveStoryIndex(null)
                    }
                  }}
                  className='absolute end-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white transition-opacity hover:bg-black/60'
                >
                  <ChevronRight className='size-4' aria-hidden='true' />
                </button>

                {/* Bottom Caption & Reaction */}
                <div className='absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4'>
                  <div className='min-w-0 space-y-0.5'>
                    <div className='text-sm font-semibold'>
                      {activeStory.title}
                    </div>
                    <p className='text-xs text-zinc-300'>
                      {activeStory.subtitle}
                    </p>
                  </div>
                  <Button
                    type='button'
                    size='icon'
                    variant='outline'
                    aria-label='Like story'
                    className='size-9 shrink-0 rounded-full border-white/25 bg-black/40 text-white hover:bg-white/20 hover:text-white'
                    onClick={() =>
                      setLikedStories((prev) => ({
                        ...prev,
                        [activeStory.id]: !prev[activeStory.id],
                      }))
                    }
                  >
                    <Heart
                      className={cn(
                        'size-4',
                        likedStories[activeStory.id] &&
                          'fill-red-500 text-red-500'
                      )}
                      aria-hidden='true'
                    />
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
