import { getRouteApi } from '@tanstack/react-router'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import { UsersDialogs } from './components/users-dialogs'
import { UsersPrimaryButtons } from './components/users-primary-buttons'
import { UsersProvider, useUsers } from './components/users-provider'
import { UsersTable } from './components/users-table'

const route = getRouteApi('/_authenticated/users/')

function UsersContent() {
  const search = route.useSearch()
  const navigate = route.useNavigate()
  const { users } = useUsers()
  const activeCount = users.filter((u) => u.status === 'active').length
  const invitedCount = users.filter((u) => u.status === 'invited').length

  return (
    <>
      <AppHeader />

      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        <div className='flex flex-wrap items-end justify-between gap-2'>
          <div>
            <h1 className='text-2xl font-bold tracking-[-0.02em]'>Users</h1>
            <p className='text-muted-foreground'>
              Manage who has access to your workspace, their roles and plans.
            </p>
          </div>
          <UsersPrimaryButtons />
        </div>

        <Card className='min-w-0 shadow-none'>
          <CardHeader className='pb-3'>
            <CardTitle className='text-base font-semibold'>All users</CardTitle>
            <CardDescription className='text-xs'>
              {users.length} users, {activeCount} active, {invitedCount} pending
            </CardDescription>
          </CardHeader>
          <CardContent>
            <UsersTable data={users} search={search} navigate={navigate} />
          </CardContent>
        </Card>
      </Main>

      <UsersDialogs />
    </>
  )
}

export function Users() {
  return (
    <UsersProvider>
      <UsersContent />
    </UsersProvider>
  )
}
