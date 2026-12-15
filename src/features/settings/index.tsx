import { Outlet } from '@tanstack/react-router'
import {
  Bell,
  CreditCard,
  Monitor,
  Palette,
  UserCog,
  Wrench,
} from 'lucide-react'
import { Separator } from '@/components/ui/separator'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import { SidebarNav } from './components/sidebar-nav'

const sidebarNavItems = [
  {
    title: 'Profile',
    href: '/settings',
    icon: <UserCog size={18} />,
  },
  {
    title: 'Account',
    href: '/settings/account',
    icon: <Wrench size={18} />,
  },
  {
    title: 'Billing',
    href: '/settings/billing',
    icon: <CreditCard size={18} />,
  },
  {
    title: 'Appearance',
    href: '/settings/appearance',
    icon: <Palette size={18} />,
  },
  {
    title: 'Notifications',
    href: '/settings/notifications',
    icon: <Bell size={18} />,
  },
  {
    title: 'Display',
    href: '/settings/display',
    icon: <Monitor size={18} />,
  },
]

export function Settings() {
  return (
    <>
      <AppHeader />

      <Main>
        <div className='space-y-0.5'>
          <h1 className='text-2xl font-bold tracking-[-0.02em]'>Settings</h1>
          <p className='text-sm text-muted-foreground'>
            Manage your profile, account, billing, and workspace preferences.
          </p>
        </div>
        <Separator className='my-5' />
        <div className='flex flex-col gap-6 lg:flex-row lg:gap-8'>
          <aside className='shrink-0 lg:sticky lg:top-20 lg:w-52 lg:self-start'>
            <SidebarNav items={sidebarNavItems} />
          </aside>
          <div className='max-w-4xl min-w-0 flex-1 pb-10'>
            <Outlet />
          </div>
        </div>
      </Main>
    </>
  )
}
