import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  Calendar,
  Clock,
  LayoutGrid,
  List,
  MoreHorizontal,
  Plus,
  Search,
} from 'lucide-react'
import { toast } from 'sonner'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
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
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DataState } from '@/components/data-state'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import { INITIAL_PM_PROJECTS, type PmProjectItem } from './pm-data'

export function ProjectManagementList() {
  const [projects, setProjects] = useState<PmProjectItem[]>(INITIAL_PM_PROJECTS)
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [client, setClient] = useState('')

  const filtered = projects.filter(
    (p) =>
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.client.toLowerCase().includes(query.toLowerCase()) ||
      p.category.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <>
      <AppHeader />
      <Main className='space-y-5'>
        <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>Projects</h1>
            <p className='text-xs text-muted-foreground'>
              List of your ongoing projects
            </p>
          </div>
          <div className='flex flex-wrap items-center gap-2'>
            <div className='relative w-full sm:w-56'>
              <Search
                className='pointer-events-none absolute start-2.5 top-2.5 size-4 text-muted-foreground'
                aria-hidden='true'
              />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='Search projects...'
                aria-label='Search projects'
                className='h-9 ps-8'
              />
            </div>
            <div className='flex items-center gap-1'>
              <Button
                type='button'
                size='icon'
                variant={view === 'grid' ? 'default' : 'outline'}
                aria-label='Grid view'
                onClick={() => setView('grid')}
                className='size-9'
              >
                <LayoutGrid className='size-4' aria-hidden='true' />
              </Button>
              <Button
                type='button'
                size='icon'
                variant={view === 'list' ? 'default' : 'outline'}
                aria-label='List view'
                onClick={() => setView('list')}
                className='size-9'
              >
                <List className='size-4' aria-hidden='true' />
              </Button>
            </div>
            <Button
              type='button'
              size='sm'
              onClick={() => setOpen(true)}
              className='h-9 gap-1.5'
            >
              <Plus className='size-4' aria-hidden='true' />
              New Project
            </Button>
          </div>
        </div>

        {filtered.length === 0 ? (
          <DataState
            variant='filtered-empty'
            title='No matching projects'
            description='Clear your search filter or create a new project card.'
            actionLabel='Clear search'
            onAction={() => setQuery('')}
          />
        ) : view === 'grid' ? (
          <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
            {filtered.map((p) => (
              <Card
                key={p.id}
                className='min-w-0 justify-between py-0 shadow-none transition-colors hover:border-foreground/30'
              >
                <CardContent className='flex flex-1 flex-col justify-between gap-4 p-5'>
                  <div className='space-y-3'>
                    <div className='flex items-start justify-between gap-2'>
                      <div className='min-w-0'>
                        <Link
                          to='/dashboards/project-management/detail'
                          search={{ projectId: p.id }}
                          className='block truncate text-base font-semibold hover:underline'
                        >
                          {p.name}
                        </Link>
                        <div className='text-xs text-muted-foreground'>
                          {p.category}
                        </div>
                      </div>
                      <DropdownMenu modal={false}>
                        <DropdownMenuTrigger asChild>
                          <Button
                            type='button'
                            size='icon'
                            variant='ghost'
                            aria-label={`Actions for ${p.name}`}
                            className='size-8 shrink-0'
                          >
                            <MoreHorizontal
                              className='size-4'
                              aria-hidden='true'
                            />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align='end'>
                          <DropdownMenuItem asChild>
                            <Link
                              to='/dashboards/project-management/detail'
                              search={{ projectId: p.id }}
                            >
                              Open detail
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onSelect={() =>
                              setProjects((prev) =>
                                prev.map((row) =>
                                  row.id === p.id
                                    ? {
                                        ...row,
                                        status:
                                          row.status === 'active'
                                            ? 'pending'
                                            : 'active',
                                      }
                                    : row
                                )
                              )
                            }
                          >
                            Toggle status
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    <div className='flex items-center gap-1.5 text-xs text-muted-foreground'>
                      <Calendar className='size-3.5' aria-hidden='true' />
                      <span>Started {p.startDate}</span>
                    </div>

                    <div className='space-y-1.5 text-xs'>
                      <div className='flex justify-between'>
                        <span className='text-muted-foreground'>Progress</span>
                        <span className='font-semibold tabular-nums'>
                          {p.progress}%
                        </span>
                      </div>
                      <Progress value={p.progress} className='h-1.5' />
                    </div>
                  </div>

                  <div className='flex items-center justify-between gap-2 pt-1'>
                    <div className='flex -space-x-2'>
                      {p.teamAvatars.map((src, i) => (
                        <Avatar
                          key={`${p.id}-av-${i}`}
                          className='size-7 border-2 border-background'
                        >
                          <AvatarImage src={src} alt='' />
                          <AvatarFallback>M{i + 1}</AvatarFallback>
                        </Avatar>
                      ))}
                    </div>
                    <Badge
                      variant='outline'
                      className='gap-1 text-xs font-normal text-muted-foreground'
                    >
                      <Clock className='size-3' aria-hidden='true' />
                      {p.timeLeft}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className='min-w-0 overflow-hidden py-0 shadow-none'>
            <div className='overflow-x-auto'>
              <Table>
                <TableHeader className='bg-muted/30'>
                  <TableRow>
                    <TableHead className='ps-5'>Project</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Started</TableHead>
                    <TableHead>Deadline</TableHead>
                    <TableHead>Progress</TableHead>
                    <TableHead className='pe-5 text-end'>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className='ps-5'>
                        <Link
                          to='/dashboards/project-management/detail'
                          search={{ projectId: p.id }}
                          className='font-medium hover:underline'
                        >
                          {p.name}
                        </Link>
                      </TableCell>
                      <TableCell className='text-muted-foreground'>
                        {p.client}
                      </TableCell>
                      <TableCell className='text-muted-foreground tabular-nums'>
                        {p.startDate}
                      </TableCell>
                      <TableCell className='text-muted-foreground tabular-nums'>
                        {p.due}
                      </TableCell>
                      <TableCell>
                        <div className='flex min-w-28 items-center gap-2'>
                          <Progress value={p.progress} className='h-1.5 w-16' />
                          <span className='text-xs text-muted-foreground tabular-nums'>
                            {p.progress}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className='pe-5 text-end'>
                        <StatusBadge
                          label={p.status}
                          tone={
                            p.status === 'active'
                              ? 'success'
                              : p.status === 'pending'
                                ? 'warning'
                                : p.status === 'completed'
                                  ? 'processing'
                                  : 'failed'
                          }
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        )}
      </Main>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Demo Project</DialogTitle>
            <DialogDescription>
              Adds a sample workstream card to the portfolio directory.
            </DialogDescription>
          </DialogHeader>
          <form
            className='space-y-4'
            onSubmit={(e) => {
              e.preventDefault()
              if (!name.trim()) return
              const next: PmProjectItem = {
                id: `PRJ-${100 + projects.length + 1}`,
                name: name.trim(),
                client: client.trim() || 'Internal Product',
                clientAvatar: '/images/avatars/avatar-6.jpg',
                category: 'UI/UX Design',
                lead: 'Toby Belhome',
                startDate: 'Dec 16, 2026',
                due: 'Jan 30, 2027',
                timeLeft: '4 weeks left',
                progress: 12,
                tasksDone: 2,
                tasksTotal: 16,
                budget: '$24,000',
                budgetNumeric: 24000,
                teamAvatars: ['/images/avatars/avatar-6.jpg'],
                status: 'active',
                description: `Newly scoped workstream for ${client.trim() || 'Internal Product'}.`,
              }
              setProjects((prev) => [next, ...prev])
              setName('')
              setClient('')
              setOpen(false)
              toast.success(`Project "${next.name}" added (demo).`)
            }}
          >
            <div className='space-y-3'>
              <div className='space-y-1.5'>
                <Label htmlFor='pm-new-name'>Project Name</Label>
                <Input
                  id='pm-new-name'
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder='Warehouse Automation V2'
                  required
                />
              </div>
              <div className='space-y-1.5'>
                <Label htmlFor='pm-new-client'>Client / Stakeholder</Label>
                <Input
                  id='pm-new-client'
                  value={client}
                  onChange={(e) => setClient(e.target.value)}
                  placeholder='Northstar Ops'
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type='submit' disabled={!name.trim()}>
                Create project
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
