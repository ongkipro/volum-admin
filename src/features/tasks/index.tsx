import { CheckCircle2, Clock3, Flame, ListTodo } from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { KpiCard } from '@/components/dashboard/kpi-card'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import { TasksDialogs } from './components/tasks-dialogs'
import { TasksPrimaryButtons } from './components/tasks-primary-buttons'
import { TasksProvider, useTasks } from './components/tasks-provider'
import { TasksTable } from './components/tasks-table'

function TasksContent() {
  const { tasks } = useTasks()
  const inProgressCount = tasks.filter((t) => t.status === 'in progress').length
  const doneCount = tasks.filter((t) => t.status === 'done').length
  const highCount = tasks.filter((t) => t.priority === 'high').length

  return (
    <>
      <AppHeader />

      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        <div className='flex flex-wrap items-end justify-between gap-2'>
          <div>
            <h1 className='text-2xl font-bold tracking-[-0.02em]'>Tasks</h1>
            <p className='text-muted-foreground'>
              Here&apos;s a list of your tasks for this month!
            </p>
          </div>
          <TasksPrimaryButtons />
        </div>

        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
          <KpiCard
            title='Total tasks'
            value={String(tasks.length)}
            delta='Synced with URL filters'
            deltaTone='neutral'
            icon={<ListTodo className='size-4' />}
          />
          <KpiCard
            title='In progress'
            value={String(inProgressCount)}
            delta='Active sprint lane'
            deltaTone='positive'
            icon={<Clock3 className='size-4' />}
          />
          <KpiCard
            title='Completed'
            value={String(doneCount)}
            delta={`${Math.round((doneCount / Math.max(1, tasks.length)) * 100)}% completion rate`}
            deltaTone='positive'
            icon={<CheckCircle2 className='size-4' />}
          />
          <KpiCard
            title='High priority'
            value={String(highCount)}
            delta='Requires immediate triage'
            deltaTone='neutral'
            icon={<Flame className='size-4' />}
          />
        </div>

        <Card className='min-w-0 shadow-none'>
          <CardHeader className='pb-3'>
            <CardTitle className='text-base font-semibold'>All tasks</CardTitle>
            <CardDescription className='text-xs'>
              {tasks.length} items · {inProgressCount} in progress · {doneCount}{' '}
              done
            </CardDescription>
          </CardHeader>
          <CardContent>
            <TasksTable data={tasks} />
          </CardContent>
        </Card>
      </Main>

      <TasksDialogs />
    </>
  )
}

export function Tasks() {
  return (
    <TasksProvider>
      <TasksContent />
    </TasksProvider>
  )
}
