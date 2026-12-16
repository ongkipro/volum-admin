import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  ArrowRight,
  Briefcase,
  Mail,
  MapPin,
  Settings,
  UserCheck,
  UserPlus,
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
import { Progress } from '@/components/ui/progress'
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

const SKILLS = [
  'TypeScript',
  'React 19',
  'Design Systems',
  'Tailwind CSS',
  'TanStack Router',
  'Figma',
  'Accessibility',
]

const RELEASES = [
  {
    id: 'rel-1',
    title: 'volum-admin Application UI v2.2',
    badge: 'Latest',
    date: 'Dec 10, 2026',
    summary: 'Added 18 theme presets, billing module, and notifications feed.',
  },
  {
    id: 'rel-2',
    title: 'Design System Tokens v1.4',
    date: 'Nov 22, 2026',
    summary: 'Standardized OKLCH surface contrast across light and dark modes.',
  },
  {
    id: 'rel-3',
    title: 'TanStack Table Kit v1.2',
    date: 'Oct 18, 2026',
    summary: 'URL-synchronized pagination, sorting, and bulk actions.',
  },
]

const TRANSACTIONS = [
  {
    id: 'tx-1',
    product: 'Volum Enterprise License',
    date: 'Nov 20, 2026',
    status: 'Pending' as const,
    amount: '$149.00',
  },
  {
    id: 'tx-2',
    product: 'Pro Seat Add-on (x3)',
    date: 'Nov 12, 2026',
    status: 'Paid' as const,
    amount: '$59.90',
  },
  {
    id: 'tx-3',
    product: 'Extra Storage (100 GB)',
    date: 'Oct 28, 2026',
    status: 'Paid' as const,
    amount: '$9.90',
  },
  {
    id: 'tx-4',
    product: 'Audit Export Pack',
    date: 'Oct 14, 2026',
    status: 'Paid' as const,
    amount: '$29.00',
  },
]

const INITIAL_CONNECTIONS = [
  { id: 'c-1', name: 'Marcus Chen', role: 'Staff Engineer', connected: true },
  { id: 'c-2', name: 'Emily Martinez', role: 'Product Lead', connected: true },
  { id: 'c-3', name: 'Priya Nair', role: 'Design Ops', connected: true },
  {
    id: 'c-4',
    name: 'Olivia Davis',
    role: 'Security Architect',
    connected: false,
  },
  { id: 'c-5', name: 'Alice Romero', role: 'Frontend Lead', connected: false },
]

const PROJECTS = [
  {
    name: 'Volum Storefront V3',
    role: 'Owner',
    status: 'Active',
    progress: 78,
  },
  {
    name: 'Checkout Signal Engine',
    role: 'Lead',
    status: 'Active',
    progress: 92,
  },
  {
    name: 'Admin Design Tokens',
    role: 'Maintainer',
    status: 'Completed',
    progress: 100,
  },
]

export function ProfileV1() {
  const [tab, setTab] = useState('overview')
  const [connections, setConnections] = useState(INITIAL_CONNECTIONS)

  const toggleConnection = (
    id: string,
    name: string,
    wasConnected: boolean
  ) => {
    setConnections((prev) =>
      prev.map((c) => (c.id === id ? { ...c, connected: !c.connected } : c))
    )
    toast.info(
      wasConnected
        ? `Removed ${name} from connections.`
        : `Connected with ${name}.`
    )
  }

  return (
    <>
      <AppHeader />

      <Main>
        <div className='mb-4 flex flex-wrap items-center justify-between gap-3'>
          <h1 className='text-2xl font-bold tracking-[-0.02em]'>Profile</h1>
          <Button variant='outline' size='sm' asChild className='gap-1.5'>
            <Link to='/settings'>
              <Settings className='size-4' aria-hidden='true' />
              Settings
            </Link>
          </Button>
        </div>

        <Tabs value={tab} onValueChange={setTab} className='space-y-4'>
          <TabsList className='w-full justify-start overflow-x-auto sm:w-auto'>
            <TabsTrigger value='overview' className='h-8'>
              Overview
            </TabsTrigger>
            <TabsTrigger value='projects' className='h-8'>
              Projects
            </TabsTrigger>
            <TabsTrigger value='activity' className='h-8'>
              Activity
            </TabsTrigger>
            <TabsTrigger value='connections' className='h-8'>
              Connections
            </TabsTrigger>
          </TabsList>

          <TabsContent value='overview'>
            <div className='grid gap-4 lg:grid-cols-12'>
              <div className='space-y-4 lg:col-span-4'>
                <Card className='gap-4 shadow-none'>
                  <CardContent className='pt-2 text-center'>
                    <Avatar className='mx-auto mb-3 size-20 border'>
                      <AvatarFallback className='text-lg font-semibold'>
                        AH
                      </AvatarFallback>
                    </Avatar>
                    <div className='flex items-center justify-center gap-2'>
                      <h2 className='text-lg font-semibold'>Anshan Haso</h2>
                      <Badge variant='secondary'>Pro</Badge>
                    </div>
                    <p className='mt-1 text-xs text-muted-foreground'>
                      Principal UI Architect
                    </p>
                    <div className='mt-4 space-y-2 border-t pt-4 text-start text-xs text-muted-foreground'>
                      <div className='flex items-center gap-2'>
                        <Briefcase className='size-3.5' aria-hidden='true' />
                        <span>Volum Design Systems</span>
                      </div>
                      <div className='flex items-center gap-2'>
                        <MapPin className='size-3.5' aria-hidden='true' />
                        <span>Jakarta, Indonesia</span>
                      </div>
                      <div className='flex items-center gap-2'>
                        <Mail className='size-3.5' aria-hidden='true' />
                        <span>anshan@volum.dev</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className='gap-3 shadow-none'>
                  <CardHeader className='flex flex-row items-start justify-between space-y-0 pb-0'>
                    <div>
                      <CardTitle className='text-sm font-semibold'>
                        Complete your profile
                      </CardTitle>
                      <CardDescription className='text-xs'>
                        4 of 6 steps done (67%)
                      </CardDescription>
                    </div>
                    <Button
                      asChild
                      size='sm'
                      variant='link'
                      className='h-8 px-2 text-xs'
                    >
                      <Link to='/settings'>Finish setup</Link>
                    </Button>
                  </CardHeader>
                  <CardContent>
                    <Progress value={67} />
                  </CardContent>
                </Card>

                <Card className='gap-3 shadow-none'>
                  <CardHeader className='pb-0'>
                    <CardTitle className='text-sm font-semibold'>
                      Skills
                    </CardTitle>
                  </CardHeader>
                  <CardContent className='flex flex-wrap gap-1.5'>
                    {SKILLS.map((skill) => (
                      <Badge key={skill} variant='outline'>
                        {skill}
                      </Badge>
                    ))}
                  </CardContent>
                </Card>
              </div>

              <div className='min-w-0 space-y-4 lg:col-span-8'>
                <Card className='gap-4 shadow-none'>
                  <CardHeader className='flex flex-row items-start justify-between space-y-0 pb-0'>
                    <div>
                      <CardTitle className='text-base font-semibold'>
                        Latest activity
                      </CardTitle>
                      <CardDescription className='text-xs'>
                        Releases and milestones from the last three months
                      </CardDescription>
                    </div>
                    <Button
                      type='button'
                      variant='ghost'
                      size='sm'
                      onClick={() => setTab('activity')}
                      className='gap-1'
                    >
                      View release
                      <ArrowRight className='size-3.5' aria-hidden='true' />
                    </Button>
                  </CardHeader>
                  <CardContent className='space-y-4'>
                    {RELEASES.map((rel) => (
                      <div
                        key={rel.id}
                        className='rounded-lg border p-3.5 transition-colors hover:bg-muted/30'
                      >
                        <div className='flex flex-wrap items-center justify-between gap-2'>
                          <div className='flex items-center gap-2'>
                            <h3 className='text-sm font-semibold'>
                              {rel.title}
                            </h3>
                            {rel.badge && (
                              <Badge variant='secondary' className='text-xs'>
                                {rel.badge}
                              </Badge>
                            )}
                          </div>
                          <span className='text-xs text-muted-foreground'>
                            {rel.date}
                          </span>
                        </div>
                        <p className='mt-1 text-xs text-muted-foreground'>
                          {rel.summary}
                        </p>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card className='min-w-0 gap-4 shadow-none'>
                  <CardHeader className='pb-0'>
                    <CardTitle className='text-base font-semibold'>
                      Transaction history
                    </CardTitle>
                    <CardDescription className='text-xs'>
                      Recent workspace billing statements
                    </CardDescription>
                  </CardHeader>
                  <CardContent className='px-0'>
                    <div className='overflow-x-auto'>
                      <Table>
                        <TableHeader>
                          <TableRow className='hover:bg-transparent'>
                            <TableHead className='ps-6'>Product</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className='pe-6 text-end'>
                              Amount
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {TRANSACTIONS.map((tx) => (
                            <TableRow key={tx.id}>
                              <TableCell className='ps-6'>
                                <p className='font-medium'>{tx.product}</p>
                                <p className='text-xs text-muted-foreground'>
                                  {tx.date}
                                </p>
                              </TableCell>
                              <TableCell>
                                <StatusBadge
                                  label={tx.status}
                                  tone={
                                    tx.status === 'Paid' ? 'success' : 'warning'
                                  }
                                />
                              </TableCell>
                              <TableCell className='pe-6 text-end font-medium tabular-nums'>
                                {tx.amount}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>

                <Card className='gap-4 shadow-none'>
                  <CardHeader className='flex flex-row items-start justify-between space-y-0 pb-0'>
                    <div>
                      <CardTitle className='text-base font-semibold'>
                        Connections
                      </CardTitle>
                      <CardDescription className='text-xs'>
                        {connections.filter((c) => c.connected).length}{' '}
                        connected ·{' '}
                        {connections.filter((c) => !c.connected).length}{' '}
                        suggested
                      </CardDescription>
                    </div>
                    <Button
                      type='button'
                      variant='ghost'
                      size='sm'
                      onClick={() => setTab('connections')}
                    >
                      View all
                    </Button>
                  </CardHeader>
                  <CardContent className='space-y-3'>
                    {connections.map((person) => (
                      <div
                        key={person.id}
                        className='flex items-center justify-between gap-3'
                      >
                        <div className='flex items-center gap-3'>
                          <Avatar className='size-9 border'>
                            <AvatarFallback className='text-xs font-medium'>
                              {getDisplayNameInitials(person.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className='text-sm font-medium'>{person.name}</p>
                            <p className='text-xs text-muted-foreground'>
                              {person.role}
                            </p>
                          </div>
                        </div>
                        <Button
                          type='button'
                          size='sm'
                          variant={person.connected ? 'outline' : 'default'}
                          aria-label={
                            person.connected
                              ? `Remove ${person.name}`
                              : `Connect with ${person.name}`
                          }
                          onClick={() =>
                            toggleConnection(
                              person.id,
                              person.name,
                              person.connected
                            )
                          }
                          className='gap-1.5'
                        >
                          {person.connected ? (
                            <>
                              <UserCheck
                                className='size-3.5'
                                aria-hidden='true'
                              />
                              Connected
                            </>
                          ) : (
                            <>
                              <UserPlus
                                className='size-3.5'
                                aria-hidden='true'
                              />
                              Connect
                            </>
                          )}
                        </Button>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value='projects'>
            <Card className='shadow-none'>
              <CardHeader>
                <CardTitle className='text-base font-semibold'>
                  Active Projects
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-4'>
                {PROJECTS.map((proj) => (
                  <div
                    key={proj.name}
                    className='flex flex-col gap-2 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between'
                  >
                    <div>
                      <p className='text-sm font-semibold'>{proj.name}</p>
                      <p className='text-xs text-muted-foreground'>
                        Role: {proj.role} · {proj.status}
                      </p>
                    </div>
                    <div className='flex items-center gap-3 sm:w-48'>
                      <Progress value={proj.progress} />
                      <span className='text-xs font-medium tabular-nums'>
                        {proj.progress}%
                      </span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value='activity'>
            <Card className='shadow-none'>
              <CardHeader>
                <CardTitle className='text-base font-semibold'>
                  Release Timeline
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-3'>
                {RELEASES.map((rel) => (
                  <div key={rel.id} className='rounded-lg border p-4'>
                    <div className='flex flex-wrap items-center justify-between gap-2'>
                      <p className='text-sm font-semibold'>{rel.title}</p>
                      <Badge variant={rel.badge ? 'secondary' : 'outline'}>
                        {rel.badge ?? 'Released'}
                      </Badge>
                    </div>
                    <p className='text-xs text-muted-foreground'>{rel.date}</p>
                    <p className='mt-1.5 text-sm text-muted-foreground'>
                      {rel.summary}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value='connections'>
            <Card className='shadow-none'>
              <CardHeader>
                <CardTitle className='text-base font-semibold'>
                  Team Network
                </CardTitle>
              </CardHeader>
              <CardContent className='grid gap-3 sm:grid-cols-2'>
                {connections.map((person) => (
                  <div
                    key={person.id}
                    className='flex items-center justify-between rounded-lg border p-3'
                  >
                    <div className='flex items-center gap-3'>
                      <Avatar className='size-9 border'>
                        <AvatarFallback className='text-xs font-medium'>
                          {getDisplayNameInitials(person.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className='text-sm font-medium'>{person.name}</p>
                        <p className='text-xs text-muted-foreground'>
                          {person.role}
                        </p>
                      </div>
                    </div>
                    <Button
                      type='button'
                      size='sm'
                      variant={person.connected ? 'outline' : 'default'}
                      aria-label={
                        person.connected
                          ? `Remove ${person.name}`
                          : `Connect with ${person.name}`
                      }
                      className='gap-1.5'
                      onClick={() =>
                        toggleConnection(
                          person.id,
                          person.name,
                          person.connected
                        )
                      }
                    >
                      {person.connected ? (
                        <UserCheck className='size-3.5' aria-hidden='true' />
                      ) : (
                        <UserPlus className='size-3.5' aria-hidden='true' />
                      )}
                      {person.connected ? 'Connected' : 'Connect'}
                    </Button>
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
