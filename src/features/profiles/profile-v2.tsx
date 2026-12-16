import { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  Building2,
  CheckCircle2,
  Circle,
  Copy,
  Download,
  Ellipsis,
  Globe,
  MapPin,
  Pencil,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react'
import { toast } from 'sonner'
import { getDisplayNameInitials } from '@/lib/utils'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'

type ActivityKind = 'files' | 'status' | 'comments' | 'teams'

const ACTIVITY_ITEMS: {
  id: string
  title: string
  time: string
  kind: ActivityKind
}[] = [
  {
    id: 'act-1',
    title: 'Uploaded 3 files to Storefront Audit 2026',
    time: '2 hours ago',
    kind: 'files',
  },
  {
    id: 'act-2',
    title: 'Changed status of Theme Customizer Preset Engine to Completed',
    time: '5 hours ago',
    kind: 'status',
  },
  {
    id: 'act-3',
    title: 'Commented on Billing Invoice Reconciliation workflow',
    time: 'Yesterday',
    kind: 'comments',
  },
  {
    id: 'act-4',
    title: 'Joined #design-system workspace group',
    time: '2 days ago',
    kind: 'teams',
  },
  {
    id: 'act-5',
    title: 'Uploaded updated typography specimen PDF',
    time: '4 days ago',
    kind: 'files',
  },
]

const USER_PROJECTS = [
  {
    name: 'UI/UX Audit',
    updated: '2 hours ago',
    status: 'In progress',
    progress: 42,
    logged: '14h 25m',
  },
  {
    name: 'Volum Billing Portal',
    updated: 'Yesterday',
    status: 'In progress',
    progress: 76,
    logged: '28h 10m',
  },
  {
    name: 'Hydrogen Storefront Kit',
    updated: '3 days ago',
    status: 'Completed',
    progress: 100,
    logged: '41h 00m',
  },
  {
    name: 'Notifications Center',
    updated: '5 days ago',
    status: 'In progress',
    progress: 85,
    logged: '20h 00m',
  },
]

const TEAMS = [
  { name: '#design-system', members: 14, role: 'Maintainer' },
  { name: '#storefront-ops', members: 9, role: 'Member' },
  { name: '#analytics-core', members: 6, role: 'Advisor' },
]

export function ProfileV2() {
  const [tab, setTab] = useState('profile')
  const [departmentDone, setDepartmentDone] = useState(false)
  const [activityFilter, setActivityFilter] = useState<'all' | ActivityKind>(
    'all'
  )
  const [showAllActivity, setShowAllActivity] = useState(false)
  const [connections, setConnections] = useState([
    { name: 'Rachel Doe', role: 'Design Lead', connected: true },
    { name: 'David Harrison', role: 'Backend Engineer', connected: true },
    { name: 'Costa Quinn', role: 'Product Manager', connected: false },
    { name: 'Maya Lindqvist', role: 'Data Analyst', connected: true },
  ])

  const checklistSteps = [
    { label: 'Upload a profile photo', done: true },
    { label: 'Write a short bio', done: true },
    { label: 'Add your location', done: true },
    { label: 'Add your website', done: true },
    { label: 'Set your department', done: departmentDone },
  ]
  const doneCount = checklistSteps.filter((s) => s.done).length
  const pct = Math.round((doneCount / checklistSteps.length) * 100)

  const filteredActivity = useMemo(
    () =>
      ACTIVITY_ITEMS.filter(
        (item) => activityFilter === 'all' || item.kind === activityFilter
      ),
    [activityFilter]
  )

  const visibleActivity = showAllActivity
    ? filteredActivity
    : filteredActivity.slice(0, 3)

  const copyProfileLink = async () => {
    const url = window.location.href
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url)
        toast.success('Copied profile URL.')
        return
      }
    } catch {
      // Fallback handled below when clipboard permission is blocked
    }
    toast.info(`Share link: ${url}`)
  }

  const exportCsv = async () => {
    const { downloadCsv } = await import('@/lib/csv')
    downloadCsv(
      'profile-activity-demo.csv',
      ['title', 'kind', 'time'],
      filteredActivity.map((a) => [a.title, a.kind, a.time])
    )
    toast.success('Exported activity stream (CSV).')
  }

  return (
    <>
      <AppHeader />

      <Main>
        <Card className='mb-6 overflow-hidden py-0 shadow-none'>
          <img
            src='/images/academy/design-systems.jpg'
            alt=''
            className='h-28 w-full object-cover'
          />
          <CardContent className='-mt-10 flex flex-wrap items-end justify-between gap-4 px-6 pb-6'>
            <div className='flex items-end gap-4'>
              <Avatar className='size-20 border-4 border-background shadow-xs'>
                <AvatarFallback className='text-lg font-semibold'>
                  TB
                </AvatarFallback>
              </Avatar>
              <div className='pb-1'>
                <div className='flex items-center gap-2'>
                  <h1 className='text-2xl font-bold tracking-[-0.02em]'>
                    Toby Belhome
                  </h1>
                  <Badge variant='secondary'>Pro</Badge>
                </div>
                <p className='text-sm text-muted-foreground'>
                  Design Systems Engineer · San Francisco, US
                </p>
              </div>
            </div>
            <div className='flex items-center gap-2'>
              <Button variant='outline' size='sm' asChild className='gap-1.5'>
                <Link to='/settings'>
                  <Pencil className='size-3.5' aria-hidden='true' />
                  Edit profile
                </Link>
              </Button>
              <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                  <Button
                    type='button'
                    variant='outline'
                    size='icon'
                    className='size-8'
                    aria-label='More profile actions'
                  >
                    <Ellipsis className='size-4' aria-hidden='true' />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align='end'>
                  <DropdownMenuItem onSelect={() => void copyProfileLink()}>
                    <Copy className='size-4' aria-hidden='true' />
                    Copy profile link
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={exportCsv}>
                    <Download className='size-4' aria-hidden='true' />
                    Export activity CSV
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </CardContent>
        </Card>

        <Tabs value={tab} onValueChange={setTab} className='space-y-4'>
          <TabsList className='w-full justify-start overflow-x-auto sm:w-auto'>
            <TabsTrigger value='profile' className='h-8'>
              Profile
            </TabsTrigger>
            <TabsTrigger value='connections' className='h-8'>
              Connections ({connections.filter((c) => c.connected).length})
            </TabsTrigger>
            <TabsTrigger value='teams' className='h-8'>
              Teams ({TEAMS.length})
            </TabsTrigger>
            <TabsTrigger value='projects' className='h-8'>
              Projects ({USER_PROJECTS.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value='profile'>
            <div className='grid gap-4 lg:grid-cols-12'>
              <div className='space-y-4 lg:col-span-4'>
                <Card className='gap-4 shadow-none'>
                  <CardHeader className='pb-0'>
                    <CardTitle className='text-base font-semibold'>
                      Complete your profile
                    </CardTitle>
                    <CardDescription className='text-xs'>
                      {doneCount} of {checklistSteps.length} steps done ({pct}%)
                    </CardDescription>
                  </CardHeader>
                  <CardContent className='space-y-3'>
                    <Progress value={pct} />
                    <div className='space-y-2'>
                      {checklistSteps.map((step) => {
                        const isDepartment =
                          step.label === 'Set your department'
                        return (
                          <button
                            key={step.label}
                            type='button'
                            disabled={!isDepartment}
                            onClick={() => {
                              if (!isDepartment) return
                              setDepartmentDone((d) => !d)
                              toast.success('Updated department step.')
                            }}
                            className='flex w-full items-center gap-2 text-start text-xs disabled:cursor-default disabled:opacity-80'
                          >
                            {step.done ? (
                              <CheckCircle2
                                className='size-4 text-emerald-600'
                                aria-hidden='true'
                              />
                            ) : (
                              <Circle
                                className='size-4 text-muted-foreground'
                                aria-hidden='true'
                              />
                            )}
                            <span
                              className={
                                step.done
                                  ? 'text-muted-foreground line-through'
                                  : 'font-medium text-primary underline-offset-2 hover:underline'
                              }
                            >
                              {step.label}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </CardContent>
                </Card>

                <Card className='gap-3 shadow-none'>
                  <CardHeader className='pb-0'>
                    <CardTitle className='text-base font-semibold'>
                      About
                    </CardTitle>
                  </CardHeader>
                  <CardContent className='space-y-2 text-xs text-muted-foreground'>
                    <p>
                      Building modular admin patterns, clean OKLCH design
                      tokens, and predictable operator interfaces.
                    </p>
                    <div className='flex items-center gap-2 pt-2'>
                      <MapPin className='size-3.5' aria-hidden='true' />
                      <span>San Francisco, CA</span>
                    </div>
                    <div className='flex items-center gap-2'>
                      <Globe className='size-3.5' aria-hidden='true' />
                      <span>volum.dev</span>
                    </div>
                    {departmentDone ? (
                      <div className='flex items-center gap-2 text-foreground'>
                        <Building2 className='size-3.5' aria-hidden='true' />
                        <span>Department: Design Systems</span>
                      </div>
                    ) : (
                      <Button
                        type='button'
                        variant='outline'
                        size='sm'
                        onClick={() => {
                          setDepartmentDone(true)
                          toast.success('Department updated: Design Systems.')
                        }}
                        className='mt-2 w-full text-xs'
                      >
                        Add department
                      </Button>
                    )}
                  </CardContent>
                </Card>

                <Card className='gap-3 shadow-none'>
                  <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-0'>
                    <CardTitle className='text-base font-semibold'>
                      Connections
                    </CardTitle>
                    <Button
                      type='button'
                      variant='ghost'
                      size='sm'
                      onClick={() => setTab('connections')}
                      className='h-8 px-2 text-xs'
                    >
                      View all connections
                    </Button>
                  </CardHeader>
                  <CardContent className='space-y-2.5'>
                    {connections.map((c) => (
                      <div
                        key={`ov-${c.name}`}
                        className='flex items-center justify-between gap-2'
                      >
                        <div className='flex min-w-0 items-center gap-2'>
                          <Avatar className='size-7 shrink-0 border'>
                            <AvatarFallback className='text-xs'>
                              {getDisplayNameInitials(c.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div className='min-w-0'>
                            <p className='truncate text-xs font-medium'>
                              {c.name}
                            </p>
                            <p className='truncate text-xs text-muted-foreground'>
                              {c.role}
                            </p>
                          </div>
                        </div>
                        <Button
                          type='button'
                          size='sm'
                          aria-label={
                            c.connected
                              ? `Disconnect ${c.name}`
                              : `Connect with ${c.name}`
                          }
                          variant={c.connected ? 'outline' : 'secondary'}
                          onClick={() =>
                            setConnections((prev) =>
                              prev.map((item) =>
                                item.name === c.name
                                  ? { ...item, connected: !item.connected }
                                  : item
                              )
                            )
                          }
                          className='h-8 px-2.5 text-xs'
                        >
                          {c.connected ? 'Connected' : 'Connect'}
                        </Button>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card className='gap-3 shadow-none'>
                  <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-0'>
                    <CardTitle className='text-base font-semibold'>
                      Teams
                    </CardTitle>
                    <Button
                      type='button'
                      variant='ghost'
                      size='sm'
                      onClick={() => setTab('teams')}
                      className='h-8 px-2 text-xs'
                    >
                      View all teams
                    </Button>
                  </CardHeader>
                  <CardContent className='space-y-2'>
                    {TEAMS.map((team) => (
                      <div
                        key={`ov-${team.name}`}
                        className='flex items-center justify-between rounded-md border px-2.5 py-2 text-xs'
                      >
                        <span className='font-medium'>{team.name}</span>
                        <span className='text-muted-foreground'>
                          {team.members} members
                        </span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>

              <div className='min-w-0 space-y-4 lg:col-span-8'>
                <Card className='gap-4 shadow-none'>
                  <CardHeader className='flex flex-wrap items-center justify-between gap-2 space-y-0 pb-0'>
                    <CardTitle className='text-base font-semibold'>
                      Activity stream
                    </CardTitle>
                    <div className='flex items-center gap-2'>
                      <Select
                        value={activityFilter}
                        onValueChange={(val) =>
                          setActivityFilter(val as 'all' | ActivityKind)
                        }
                      >
                        <SelectTrigger
                          className='h-8 w-36'
                          aria-label='Filter activity'
                        >
                          <SelectValue placeholder='All activity' />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value='all'>All activity</SelectItem>
                          <SelectItem value='files'>Files</SelectItem>
                          <SelectItem value='status'>Status</SelectItem>
                          <SelectItem value='comments'>Comments</SelectItem>
                          <SelectItem value='teams'>Teams</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button
                        type='button'
                        variant='outline'
                        size='icon'
                        className='size-8'
                        aria-label='Export activity as CSV'
                        onClick={exportCsv}
                      >
                        <Download className='size-4' aria-hidden='true' />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className='space-y-3'>
                    {visibleActivity.map((act) => (
                      <div
                        key={act.id}
                        className='flex items-start justify-between gap-3 rounded-lg border p-3'
                      >
                        <div>
                          <p className='text-sm font-medium'>{act.title}</p>
                          <p className='text-xs text-muted-foreground'>
                            {act.time}
                          </p>
                        </div>
                        <Badge variant='outline' className='capitalize'>
                          {act.kind}
                        </Badge>
                      </div>
                    ))}
                    {filteredActivity.length > 3 && (
                      <Button
                        type='button'
                        variant='ghost'
                        size='sm'
                        onClick={() => setShowAllActivity((s) => !s)}
                      >
                        {showAllActivity ? 'Show less' : 'Show more'}
                      </Button>
                    )}
                  </CardContent>
                </Card>

                <Card className='min-w-0 gap-4 shadow-none'>
                  <CardHeader className='flex flex-row items-start justify-between space-y-0 pb-0'>
                    <div>
                      <CardTitle className='text-base font-semibold'>
                        Projects
                      </CardTitle>
                      <CardDescription className='text-xs'>
                        {USER_PROJECTS.length} projects · 103h 35m logged
                      </CardDescription>
                    </div>
                    <Button
                      type='button'
                      variant='ghost'
                      size='sm'
                      onClick={() => setTab('projects')}
                      className='h-8 px-2 text-xs'
                    >
                      View all {USER_PROJECTS.length} projects
                    </Button>
                  </CardHeader>
                  <CardContent className='px-0'>
                    <div className='overflow-x-auto'>
                      <Table>
                        <TableHeader>
                          <TableRow className='hover:bg-transparent'>
                            <TableHead className='ps-6'>Project</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Progress</TableHead>
                            <TableHead className='pe-6 text-end'>
                              Time logged
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {USER_PROJECTS.map((proj) => (
                            <TableRow key={proj.name}>
                              <TableCell className='ps-6'>
                                <p className='font-medium'>{proj.name}</p>
                                <p className='text-xs text-muted-foreground'>
                                  Updated {proj.updated}
                                </p>
                              </TableCell>
                              <TableCell>
                                <StatusBadge
                                  label={proj.status}
                                  tone={
                                    proj.status === 'Completed'
                                      ? 'success'
                                      : 'processing'
                                  }
                                />
                              </TableCell>
                              <TableCell className='w-36'>
                                <div className='flex items-center gap-2'>
                                  <Progress value={proj.progress} />
                                  <span className='text-xs tabular-nums'>
                                    {proj.progress}%
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell className='pe-6 text-end font-medium tabular-nums'>
                                {proj.logged}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value='connections'>
            <Card className='shadow-none'>
              <CardHeader>
                <CardTitle className='text-base font-semibold'>
                  Connections
                </CardTitle>
              </CardHeader>
              <CardContent className='grid gap-3 sm:grid-cols-2'>
                {connections.map((c) => (
                  <div
                    key={c.name}
                    className='flex items-center justify-between rounded-lg border p-3'
                  >
                    <div className='flex items-center gap-3'>
                      <Avatar className='size-9 border'>
                        <AvatarFallback className='text-xs'>
                          {getDisplayNameInitials(c.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className='text-sm font-medium'>{c.name}</p>
                        <p className='text-xs text-muted-foreground'>
                          {c.role}
                        </p>
                      </div>
                    </div>
                    <Button
                      type='button'
                      size='sm'
                      aria-label={
                        c.connected
                          ? `Disconnect ${c.name}`
                          : `Connect with ${c.name}`
                      }
                      variant={c.connected ? 'outline' : 'default'}
                      onClick={() => {
                        setConnections((prev) =>
                          prev.map((item) =>
                            item.name === c.name
                              ? { ...item, connected: !item.connected }
                              : item
                          )
                        )
                      }}
                    >
                      {c.connected ? (
                        <>
                          <UserCheck className='size-3.5' aria-hidden='true' />
                          Connected
                        </>
                      ) : (
                        <>
                          <UserPlus className='size-3.5' aria-hidden='true' />
                          Connect
                        </>
                      )}
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value='teams'>
            <Card className='shadow-none'>
              <CardHeader>
                <CardTitle className='text-base font-semibold'>Teams</CardTitle>
              </CardHeader>
              <CardContent className='grid gap-3 sm:grid-cols-3'>
                {TEAMS.map((team) => (
                  <div key={team.name} className='rounded-lg border p-4'>
                    <div className='flex items-center gap-2'>
                      <Users
                        className='size-4 text-muted-foreground'
                        aria-hidden='true'
                      />
                      <p className='text-sm font-semibold'>{team.name}</p>
                    </div>
                    <p className='mt-2 text-xs text-muted-foreground'>
                      {team.members} members · {team.role}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value='projects'>
            <Card className='shadow-none'>
              <CardHeader>
                <CardTitle className='text-base font-semibold'>
                  Logged Projects
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-3'>
                {USER_PROJECTS.map((proj) => (
                  <div
                    key={proj.name}
                    className='flex items-center justify-between rounded-lg border p-4'
                  >
                    <div>
                      <p className='text-sm font-semibold'>{proj.name}</p>
                      <p className='text-xs text-muted-foreground'>
                        {proj.status} · {proj.logged}
                      </p>
                    </div>
                    <Badge variant='secondary'>{proj.progress}%</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </Main>
    </>
  )
}
