import { SearchIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useSearch } from '@/context/search-provider'
import { Button } from '@/components/ui/button'
import { useSidebar } from '@/components/ui/sidebar'
import { ConfigDrawer } from '@/components/config-drawer'
import { Header } from '@/components/layout/header'
import { WorkspaceSwitcher } from '@/components/layout/workspace-switcher'
import { NotificationsDropdown } from '@/components/notifications-dropdown'
import { ProfileDropdown } from '@/components/profile-dropdown'
import { ThemeSwitch } from '@/components/theme-switch'

type AppHeaderProps = {
  fixed?: boolean
  children?: React.ReactNode
}

export function AppHeader({ fixed = true, children }: AppHeaderProps) {
  const { setOpen } = useSearch()
  const { state, isMobile } = useSidebar()

  return (
    <Header fixed={fixed}>
      <WorkspaceSwitcher />
      <div className='me-auto flex items-center gap-2'>{children}</div>
      <div className='flex items-center gap-1'>
        <Button
          type='button'
          variant='ghost'
          size='icon'
          aria-label='Open command search'
          className={cn(
            'size-9 rounded-full',
            !isMobile && state !== 'collapsed' && 'md:hidden'
          )}
          onClick={() => setOpen(true)}
        >
          <SearchIcon className='size-4' aria-hidden='true' />
        </Button>
        <NotificationsDropdown />
        <ThemeSwitch />
        <ConfigDrawer />
        <ProfileDropdown />
      </div>
    </Header>
  )
}
