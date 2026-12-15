import { useEffect } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import {
  CreditCard,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Moon,
  User,
  Wrench,
} from 'lucide-react'
import { getDisplayNameInitials } from '@/lib/utils'
import { useTheme } from '@/context/theme-provider'
import useDialogState from '@/hooks/use-dialog-state'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Switch } from '@/components/ui/switch'
import { sidebarData } from '@/components/layout/data/sidebar-data'
import { SignOutDialog } from '@/components/sign-out-dialog'

export function ProfileDropdown() {
  const [open, setOpen] = useDialogState()
  const { resolvedTheme, setTheme } = useTheme()
  const navigate = useNavigate()
  const { user } = sidebarData
  const initials = getDisplayNameInitials(user.name)
  const isDark = resolvedTheme === 'dark'

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return
      }
      if (!(e.metaKey || e.ctrlKey) || !e.shiftKey) return

      const key = e.key.toLowerCase()
      if (key === 'p') {
        e.preventDefault()
        void navigate({ to: '/settings' })
      } else if (key === 'a') {
        e.preventDefault()
        void navigate({ to: '/settings/account' })
      } else if (key === 'q') {
        e.preventDefault()
        setOpen(true)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [navigate, setOpen])

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            variant='ghost'
            aria-label='Open profile menu'
            className='relative h-8 w-8 rounded-full'
          >
            <Avatar className='h-8 w-8 border'>
              {user.avatar ? (
                <AvatarImage src={user.avatar} alt={user.name} />
              ) : null}
              <AvatarFallback className='text-xs font-medium'>
                {initials}
              </AvatarFallback>
            </Avatar>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className='w-60' align='end' forceMount>
          <DropdownMenuLabel className='font-normal'>
            <div className='flex items-center justify-between gap-2'>
              <div className='flex min-w-0 flex-col gap-1'>
                <p className='truncate text-sm leading-none font-medium'>
                  {user.name}
                </p>
                <p className='truncate text-xs leading-none text-muted-foreground'>
                  {user.email}
                </p>
              </div>
              <Badge variant='secondary' className='shrink-0 text-[11px]'>
                Pro
              </Badge>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem asChild>
              <Link to='/'>
                <LayoutDashboard className='size-4' aria-hidden='true' />
                Dashboard
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to='/settings'>
                <User className='size-4' aria-hidden='true' />
                Profile
                <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to='/settings/account'>
                <Wrench className='size-4' aria-hidden='true' />
                Account
                <DropdownMenuShortcut>⇧⌘A</DropdownMenuShortcut>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to='/settings/billing'>
                <CreditCard className='size-4' aria-hidden='true' />
                Billing
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to='/help-center'>
                <HelpCircle className='size-4' aria-hidden='true' />
                Help center
              </Link>
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            aria-label={isDark ? 'Disable dark mode' : 'Enable dark mode'}
            onSelect={(e) => {
              e.preventDefault()
              setTheme(isDark ? 'light' : 'dark')
            }}
            className='flex items-center justify-between gap-2'
          >
            <span className='flex items-center gap-2'>
              <Moon className='size-4' aria-hidden='true' />
              Dark mode
            </span>
            <Switch
              checked={isDark}
              tabIndex={-1}
              aria-hidden='true'
              className='pointer-events-none'
            />
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant='destructive' onClick={() => setOpen(true)}>
            <LogOut className='size-4' aria-hidden='true' />
            Sign out
            <DropdownMenuShortcut className='text-current'>
              ⇧⌘Q
            </DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <SignOutDialog open={!!open} onOpenChange={setOpen} />
    </>
  )
}
