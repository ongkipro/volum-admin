import { Link } from '@tanstack/react-router'
import { X } from 'lucide-react'
import { Logo } from '@/assets/logo'
import { useLayout } from '@/context/layout-provider'
import { Button } from '@/components/ui/button'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar'
import { Search } from '@/components/search'
import { sidebarData } from './data/sidebar-data'
import { NavGroup } from './nav-group'
import { NavUser } from './nav-user'

export function AppSidebar() {
  const { collapsible, variant } = useLayout()
  const { setOpenMobile } = useSidebar()

  return (
    <Sidebar collapsible={collapsible} variant={variant}>
      <SidebarHeader className='gap-3'>
        <div className='flex items-center gap-2'>
          <SidebarMenu className='min-w-0 flex-1'>
            <SidebarMenuItem>
              <SidebarMenuButton size='lg' asChild>
                <Link to='/' onClick={() => setOpenMobile(false)}>
                  <div className='flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground'>
                    <Logo className='size-4' aria-hidden='true' />
                  </div>
                  <div className='grid flex-1 text-start text-sm leading-tight'>
                    <span className='truncate font-semibold'>volum-admin</span>
                    <span className='truncate text-xs text-muted-foreground'>
                      Admin template
                    </span>
                  </div>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          <Button
            type='button'
            variant='ghost'
            size='icon'
            aria-label='Close sidebar'
            onClick={() => setOpenMobile(false)}
            className='size-8 shrink-0 md:hidden'
          >
            <X className='size-4' aria-hidden='true' />
          </Button>
        </div>

        <div className='px-0.5 group-data-[collapsible=icon]:hidden'>
          <Search
            placeholder='Search...'
            className='w-full sm:w-full md:w-full lg:w-full xl:w-full'
          />
        </div>
      </SidebarHeader>
      <SidebarContent>
        {sidebarData.navGroups.map((props) => (
          <NavGroup key={props.title} {...props} />
        ))}
      </SidebarContent>
      <SidebarFooter className='border-t border-sidebar-border/60 p-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]'>
        <NavUser user={sidebarData.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
