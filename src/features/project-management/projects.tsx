import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { LayoutGrid, List, MoreHorizontal, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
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
import { PageHeader } from '@/components/dashboard/page-header'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DataState } from '@/components/data-state'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import { INITIAL_PM_PROJECTS } from './pm-data'

export function ProjectManagementList() {
  const [projects, setProjects] = useState(INITIAL_PM_PROJECTS)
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

      <Main className='space-y-4'>
        <PageHeader
          title='Projects Directory'
          description='Switch between portfolio cards and table view, or spin up a new workstream.'
          actions={
            <Button
              type='button'
              onClick={() => setOpen(true)}
              className='h-9 gap-1.5'
            >
              <Plus className='size-4' aria-hidden='true' />
              New project
            </Button>
          }
        />

        <div className='flex flex-wrap items-center justify-between gap-2'>
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Search projects...'
            aria-label='Search projects'
            className='h-9 w-full sm:w-64'
          />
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
        </div>

        {filtered.length === 0 ? (
          <Card className='shadow-none'>
            <CardContent className='pt-6'>
              <DataState
                variant='filtered-empty'
                title='No matching projects'
                description='No workstreams match your current search filter.'
                actionLabel='Reset search'
                onAction={() => setQuery('')}
              />
            </CardContent>
          </Card>
        ) : view === 'grid' ? (
          <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
            {filtered.map((p) => (
              <Card
                key={p.id}
                className='flex flex-col justify-between shadow-none'
              >
                <CardHeader className='space-y-2'>
                  <div className='flex items-center justify-between gap-2'>
                    <Badge variant='secondary' className='text-[11px]'>
                      {p.category}
                    </Badge>
                    <div className='flex items-center gap-1'>
                      <StatusBadge
                        label={p.status}
                        tone={p.status === 'on-track' ? 'success' : 'warning'}
                      />
                      <DropdownMenu modal={false}>
                        <DropdownMenuTrigger asChild>
                          <Button
                            type='button'
                            size='icon'
                            variant='ghost'
                            aria-label={`Actions for ${p.name}`}
                            className='size-7'
                          >
                            <MoreHorizontal
                              className='size-3.5'
                              aria-hidden='true'
                            />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align='end'>
                          <DropdownMenuItem asChild>
                            <Link to='/dashboards/project-management/detail'>
                              Open brief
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
                                          row.status === 'on-track'
                                            ? 'at-risk'
                                            : 'on-track',
                                      }
                                    : row
                                )
                              )
                            }
                          >
                            Toggle risk flag
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                  <div>
                    <CardTitle className='text-base font-semibold'>
                      <Link
                        to='/dashboards/project-management/detail'
                        className='hover:underline'
                      >
                        {p.name}
                      </Link>
                    </CardTitle>
                    <CardDescription className='text-xs'>
                      {p.client} · {p.tasksDone}/{p.tasksTotal} tasks
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent className='space-y-3'>
                  <div className='space-y-1.5'>
                    <div className='flex justify-between text-xs'>
                      <span className='text-muted-foreground'>Progress</span>
                      <span className='font-medium tabular-nums'>
                        {p.progress}%
                      </span>
                    </div>
                    <Progress value={p.progress} className='h-2' />
                  </div>
                  <div className='flex items-center -space-x-1.5'>
                    {p.team.map((initials) => (
                      <Avatar
                        key={initials}
                        className='size-6 border-2 border-background'
                      >
                        <AvatarFallback className='text-[9px]'>
                          {initials}
                        </AvatarFallback>
                      </Avatar>
                    ))}
                  </div>
                </CardContent>
                <CardFooter className='justify-between text-xs text-muted-foreground'>
                  <span>Due {p.due}</span>
                  <Button asChild size='sm' variant='outline'>
                    <Link to='/dashboards/project-management/detail'>
                      Inspect
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <Card className='min-w-0 shadow-none'>
            <CardContent className='px-0 pt-4'>
              <div className='overflow-x-auto'>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className='ps-6'>Project</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Client</TableHead>
                      <TableHead>Tasks</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className='pe-6 text-end'>Budget</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((p) => (
                      <TableRow key={p.id}>
                        <TableCell className='ps-6 font-medium'>
                          <Link
                            to='/dashboards/project-management/detail'
                            className='hover:underline'
                          >
                            {p.name}
                          </Link>
                        </TableCell>
                        <TableCell>{p.category}</TableCell>
                        <TableCell>{p.client}</TableCell>
                        <TableCell className='tabular-nums'>
                          {p.tasksDone}/{p.tasksTotal}
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            label={p.status}
                            tone={
                              p.status === 'on-track' ? 'success' : 'warning'
                            }
                          />
                        </TableCell>
                        <TableCell className='pe-6 text-end tabular-nums'>
                          {p.budget}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create new project (Demo)</DialogTitle>
              <DialogDescription className='sr-only'>
                Add a new project workstream to the portfolio directory.
              </DialogDescription>
            </DialogHeader>
            <div className='space-y-3'>
              <div className='space-y-1.5'>
                <Label htmlFor='new-proj-name'>Project name</Label>
                <Input
                  id='new-proj-name'
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder='Storefront B2B Portal'
                />
              </div>
              <div className='space-y-1.5'>
                <Label htmlFor='new-proj-client'>Client / Owner</Label>
                <Input
                  id='new-proj-client'
                  value={client}
                  onChange={(e) => setClient(e.target.value)}
                  placeholder='Internal Platform'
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
              <Button
                type='button'
                onClick={() => {
                  if (!name.trim()) return
                  setProjects((prev) => [
                    {
                      id: `PRJ-${Date.now()}`,
                      name: name.trim(),
                      client: client.trim() || 'Volum Team',
                      category: 'Platform',
                      lead: 'Toby Belhome',
                      due: '2027-02-20',
                      progress: 10,
                      tasksDone: 1,
                      tasksTotal: 10,
                      budget: '$40,000',
                      budgetNumeric: 40000,
                      team: ['TB', 'JP'],
                      status: 'on-track',
                    },
                    ...prev,
                  ])
                  setName('')
                  setClient('')
                  setOpen(false)
                  toast.success('Created project entry (demo).')
                }}
              >
                Create
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}
