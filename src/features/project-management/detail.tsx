import { useState } from 'react'
import {
  CheckCircle2,
  Circle,
  Download,
  FileText,
  Info,
  Plus,
  Share2,
  TrendingUp,
  UserPlus,
} from 'lucide-react'
import { toast } from 'sonner'
import { cn, getDisplayNameInitials } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import { INITIAL_PM_PROJECTS, PM_TEAM, type PmProjectItem } from './pm-data'

type ProjectFileItem = {
  name: string
  size: string
  owner: string
  summary: string
}

export function ProjectManagementDetail({
  projectId,
}: {
  projectId?: string
} = {}) {
  const project =
    INITIAL_PM_PROJECTS.find((p) => p.id === projectId) ??
    INITIAL_PM_PROJECTS[0]
  return <ProjectManagementDetailBody key={project.id} project={project} />
}

function ProjectManagementDetailBody({ project }: { project: PmProjectItem }) {
  const [tab, setTab] = useState('overview')
  const [checklist, setChecklist] = useState([
    {
      id: 'c1',
      title: `Finalize ${project.name} architecture specification`,
      meta: 'Specification · Due today',
      status: 'In review',
      tone: 'warning' as const,
      avatar: '/images/avatars/avatar-6.jpg',
      done: true,
    },
    {
      id: 'c2',
      title: `Validate ${project.category} acceptance criteria`,
      meta: 'Draft · Due Nov 27',
      status: 'In progress',
      tone: 'processing' as const,
      avatar: '/images/avatars/avatar-7.jpg',
      done: project.progress >= 60,
    },
    {
      id: 'c3',
      title: 'Verify dark mode contrast across interactive controls',
      meta: 'Audit · Due Nov 29',
      status: 'In progress',
      tone: 'processing' as const,
      avatar: '/images/avatars/avatar-8.jpg',
      done: project.progress >= 80,
    },
    {
      id: 'c4',
      title: 'Complete Playwright visual regression suite',
      meta: 'Cluster · Due Dec 1',
      status: 'To do',
      tone: 'neutral' as const,
      avatar: '/images/avatars/avatar-9.jpg',
      done: false,
    },
    {
      id: 'c5',
      title: `Publish ${project.client} rollout handoff notes`,
      meta: 'Release · Due Dec 3',
      status: 'To do',
      tone: 'neutral' as const,
      avatar: '/images/avatars/avatar-1.jpg',
      done: false,
    },
  ])
  const [members, setMembers] = useState(PM_TEAM)
  const [notes, setNotes] = useState([
    `${project.lead} confirmed ${project.budget} budget tracking (${project.tasksDone}/${project.tasksTotal} tasks complete).`,
  ])
  const [shareOpen, setShareOpen] = useState(false)
  const [noteOpen, setNoteOpen] = useState(false)
  const [teamOpen, setTeamOpen] = useState(false)
  const [previewFile, setPreviewFile] = useState<ProjectFileItem | null>(null)
  const [newNote, setNewNote] = useState('')
  const [newItem, setNewItem] = useState('')
  const [newMember, setNewMember] = useState('')

  const slug = project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  const files: ProjectFileItem[] = [
    {
      name: `${slug}-architecture.pdf`,
      size: '2.4 MB',
      owner: project.lead.split(' ')[0] ?? 'Lead',
      summary: `System topology, API boundaries, and budget allocation (${project.budget}) for ${project.name}.`,
    },
    {
      name: `${project.id.toLowerCase()}-ui-spec.fig`,
      size: '8.1 MB',
      owner: 'Nadia',
      summary: `Responsive desktop & 390px mobile component frames for ${project.client}.`,
    },
    {
      name: 'qa-regression-matrix.csv',
      size: '184 KB',
      owner: 'Sofia',
      summary: `Playwright accessibility and state verification checklist covering ${project.tasksTotal} deliverables.`,
    },
  ]

  const completedCount = checklist.filter((i) => i.done).length
  const pct = Math.round((completedCount / Math.max(1, checklist.length)) * 100)
  const shareUrl = `https://volum.dev/projects/${project.id}`

  return (
    <>
      <AppHeader />
      <Main className='space-y-5'>
        <Card className='shadow-none'>
          <CardContent className='space-y-4 pt-6'>
            <div className='flex flex-col justify-between gap-4 sm:flex-row sm:items-start'>
              <div className='flex items-start gap-4'>
                <span
                  aria-hidden='true'
                  className='flex size-12 shrink-0 items-center justify-center rounded-xl border bg-muted/50 text-foreground'
                >
                  <TrendingUp className='size-5' />
                </span>
                <div className='space-y-1'>
                  <div className='flex flex-wrap items-center gap-2 text-xs text-muted-foreground'>
                    <StatusBadge
                      label={
                        project.status === 'active' ? 'On track' : 'At risk'
                      }
                      tone={project.status === 'active' ? 'success' : 'warning'}
                    />
                    <span>{project.timeLeft}</span>
                    <span>·</span>
                    <span>Started {project.startDate}</span>
                  </div>
                  <h1 className='text-2xl font-bold tracking-tight'>
                    {project.name}
                  </h1>
                  <p className='max-w-2xl text-xs text-muted-foreground'>
                    {project.description}
                  </p>
                </div>
              </div>
              <div className='flex flex-wrap items-center gap-2'>
                <Button
                  type='button'
                  size='sm'
                  variant='outline'
                  className='h-9 gap-1.5'
                  onClick={() => setShareOpen(true)}
                >
                  <Share2 className='size-3.5' aria-hidden='true' />
                  Share
                </Button>
                <Button
                  type='button'
                  size='sm'
                  className='h-9 gap-1.5'
                  onClick={() => setNoteOpen(true)}
                >
                  <Plus className='size-3.5' aria-hidden='true' />
                  Add note
                </Button>
              </div>
            </div>

            <div className='space-y-1.5 pt-1'>
              <div className='flex items-center justify-between text-xs'>
                <span className='text-muted-foreground'>
                  Project progress · {completedCount} of {checklist.length}{' '}
                  deliverables done
                </span>
                <span className='font-semibold tabular-nums'>{pct}%</span>
              </div>
              <Progress value={pct} className='h-1.5' />
            </div>
          </CardContent>
        </Card>

        <Tabs value={tab} onValueChange={setTab} className='space-y-4'>
          <TabsList className='inline-flex h-auto max-w-full flex-wrap justify-start gap-1 rounded-lg bg-muted/60 p-1'>
            <TabsTrigger value='overview' className='h-8 px-3 text-xs'>
              Overview
            </TabsTrigger>
            <TabsTrigger value='tasks' className='h-8 px-3 text-xs'>
              Tasks ({checklist.length})
            </TabsTrigger>
            <TabsTrigger value='files' className='h-8 px-3 text-xs'>
              Files ({files.length})
            </TabsTrigger>
            <TabsTrigger value='brief' className='h-8 px-3 text-xs'>
              Brief
            </TabsTrigger>
            <TabsTrigger value='timeline' className='h-8 px-3 text-xs'>
              Timeline
            </TabsTrigger>
            <TabsTrigger value='activity' className='h-8 px-3 text-xs'>
              Activity
            </TabsTrigger>
          </TabsList>

          <TabsContent value='overview' className='space-y-4'>
            <div className='grid gap-4 lg:grid-cols-12'>
              <div className='min-w-0 space-y-4 lg:col-span-8'>
                <Card className='shadow-none'>
                  <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-3'>
                    <div className='flex items-center gap-1.5'>
                      <CardTitle className='text-base font-semibold'>
                        About this project
                      </CardTitle>
                      <Info
                        className='size-3.5 text-muted-foreground'
                        aria-hidden='true'
                      />
                    </div>
                  </CardHeader>
                  <CardContent className='space-y-4'>
                    <p className='text-xs leading-relaxed text-muted-foreground'>
                      {project.description} Team deliverables focus on
                      maintainable frontend architecture, semantic dark/light
                      accessibility, and predictable CI browser coverage.
                    </p>
                    <div className='divide-y text-xs'>
                      {checklist.slice(0, 4).map((goal, idx) => (
                        <div
                          key={goal.id}
                          className='flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0'
                        >
                          <div className='flex min-w-0 items-center gap-2'>
                            {goal.done ? (
                              <CheckCircle2
                                className='size-4 shrink-0 text-emerald-500'
                                aria-hidden='true'
                              />
                            ) : (
                              <Circle
                                className='size-4 shrink-0 text-muted-foreground'
                                aria-hidden='true'
                              />
                            )}
                            <span className='truncate font-medium'>
                              {goal.title}
                            </span>
                          </div>
                          <span className='shrink-0 text-muted-foreground tabular-nums'>
                            Milestone {idx + 1}
                          </span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className='grid grid-cols-2 divide-x divide-y overflow-hidden py-0 shadow-none sm:grid-cols-4 sm:divide-y-0'>
                  <div className='p-4'>
                    <div className='text-xl font-bold tabular-nums'>
                      {project.tasksDone}
                      <span className='text-sm font-normal text-muted-foreground'>
                        /{project.tasksTotal}
                      </span>
                    </div>
                    <div className='mt-0.5 text-xs text-muted-foreground'>
                      Tasks · {completedCount} done
                    </div>
                  </div>
                  <div className='p-4'>
                    <div className='text-xl font-bold tabular-nums'>23d</div>
                    <div className='mt-0.5 text-xs text-muted-foreground'>
                      Until {project.due}
                    </div>
                  </div>
                  <div className='p-4'>
                    <div className='text-xl font-bold tabular-nums'>
                      {project.budget}
                    </div>
                    <div className='mt-0.5 text-xs text-muted-foreground'>
                      Budget allocated
                    </div>
                  </div>
                  <div className='p-4'>
                    <div className='text-xl font-bold text-emerald-600 tabular-nums dark:text-emerald-400'>
                      2.3x
                    </div>
                    <div className='mt-0.5 text-xs text-muted-foreground'>
                      Velocity vs baseline
                    </div>
                  </div>
                </Card>

                <Card className='min-w-0 overflow-hidden py-0 shadow-none'>
                  <div className='flex flex-wrap items-center justify-between gap-2 p-5'>
                    <div>
                      <h2 className='text-base font-semibold'>Recent Tasks</h2>
                      <p className='text-xs text-muted-foreground'>
                        {completedCount} of {checklist.length} deliverables
                        complete
                      </p>
                    </div>
                    <Button
                      type='button'
                      size='sm'
                      variant='outline'
                      className='h-8 text-xs'
                      onClick={() => setTab('tasks')}
                    >
                      View all
                    </Button>
                  </div>
                  <div className='divide-y border-t'>
                    {checklist.map((item) => (
                      <label
                        key={item.id}
                        className='flex cursor-pointer items-center justify-between gap-3 px-5 py-3 hover:bg-muted/20'
                      >
                        <div className='flex min-w-0 items-center gap-3'>
                          <Checkbox
                            checked={item.done}
                            onCheckedChange={(v) =>
                              setChecklist((prev) =>
                                prev.map((row) =>
                                  row.id === item.id
                                    ? { ...row, done: Boolean(v) }
                                    : row
                                )
                              )
                            }
                          />
                          <div className='min-w-0'>
                            <div
                              className={cn(
                                'truncate text-sm font-medium',
                                item.done && 'line-through opacity-60'
                              )}
                            >
                              {item.title}
                            </div>
                            <div className='text-xs text-muted-foreground'>
                              {item.meta}
                            </div>
                          </div>
                        </div>
                        <div className='flex shrink-0 items-center gap-2.5'>
                          <StatusBadge
                            label={item.done ? 'Completed' : item.status}
                            tone={item.done ? 'success' : item.tone}
                          />
                          <Avatar className='size-7 border'>
                            <AvatarImage src={item.avatar} alt='' />
                            <AvatarFallback>A</AvatarFallback>
                          </Avatar>
                        </div>
                      </label>
                    ))}
                  </div>
                </Card>
              </div>

              <div className='min-w-0 space-y-4 lg:col-span-4'>
                <Card className='shadow-none'>
                  <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-3'>
                    <div>
                      <CardTitle className='text-base font-semibold'>
                        Team
                      </CardTitle>
                      <CardDescription className='text-xs'>
                        {members.length} members
                      </CardDescription>
                    </div>
                    <Button
                      type='button'
                      size='sm'
                      variant='outline'
                      className='h-8 gap-1 text-xs'
                      onClick={() => setTeamOpen(true)}
                    >
                      <UserPlus className='size-3.5' aria-hidden='true' />
                      Add
                    </Button>
                  </CardHeader>
                  <CardContent className='space-y-3'>
                    {members.map((m) => (
                      <div
                        key={m.name}
                        className='flex items-center justify-between gap-2 text-xs'
                      >
                        <div className='flex min-w-0 items-center gap-2.5'>
                          <Avatar className='size-8 shrink-0 border'>
                            <AvatarImage src={m.avatar} alt='' />
                            <AvatarFallback>
                              {getDisplayNameInitials(m.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div className='min-w-0'>
                            <div className='truncate text-sm font-medium'>
                              {m.name}
                            </div>
                            <div className='truncate text-muted-foreground'>
                              {m.role}
                            </div>
                          </div>
                        </div>
                        <Badge variant='secondary' className='tabular-nums'>
                          {m.allocation}
                        </Badge>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card className='shadow-none'>
                  <CardHeader className='pb-3'>
                    <CardTitle className='text-base font-semibold'>
                      Project Info
                    </CardTitle>
                  </CardHeader>
                  <CardContent className='divide-y text-xs'>
                    <div className='flex items-center justify-between py-2.5 first:pt-0'>
                      <span className='text-muted-foreground'>Client</span>
                      <Badge variant='secondary'>{project.client}</Badge>
                    </div>
                    <div className='flex items-center justify-between py-2.5'>
                      <span className='text-muted-foreground'>Project ID</span>
                      <span className='font-medium tabular-nums'>
                        {project.id}
                      </span>
                    </div>
                    <div className='flex items-center justify-between py-2.5'>
                      <span className='text-muted-foreground'>Budget</span>
                      <span className='font-semibold tabular-nums'>
                        {project.budget}
                      </span>
                    </div>
                    <div className='flex items-center justify-between py-2.5 pb-0'>
                      <span className='text-muted-foreground'>Type</span>
                      <span className='font-medium'>{project.category}</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value='tasks'>
            <Card className='shadow-none'>
              <CardHeader>
                <CardTitle className='text-base font-semibold'>
                  Deliverables ({completedCount}/{checklist.length})
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-3'>
                <form
                  className='flex gap-2'
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (!newItem.trim()) return
                    setChecklist((prev) => [
                      ...prev,
                      {
                        id: `c-${prev.length + 1}`,
                        title: newItem.trim(),
                        meta: 'Task · Added now',
                        status: 'To do',
                        tone: 'neutral' as const,
                        avatar: '/images/avatars/avatar-6.jpg',
                        done: false,
                      },
                    ])
                    setNewItem('')
                  }}
                >
                  <Input
                    value={newItem}
                    onChange={(e) => setNewItem(e.target.value)}
                    placeholder='Add project deliverable...'
                    aria-label='New deliverable'
                    className='h-9'
                  />
                  <Button type='submit' size='sm' className='h-9'>
                    Add
                  </Button>
                </form>
                <div className='space-y-2'>
                  {checklist.map((item) => (
                    <label
                      key={item.id}
                      className='flex cursor-pointer items-center gap-2.5 rounded-md border p-2.5 text-sm hover:bg-muted/30'
                    >
                      <Checkbox
                        checked={item.done}
                        onCheckedChange={(v) =>
                          setChecklist((prev) =>
                            prev.map((row) =>
                              row.id === item.id
                                ? { ...row, done: Boolean(v) }
                                : row
                            )
                          )
                        }
                      />
                      <span
                        className={
                          item.done ? 'line-through opacity-60' : undefined
                        }
                      >
                        {item.title}
                      </span>
                    </label>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value='files'>
            <Card className='shadow-none'>
              <CardHeader>
                <CardTitle className='text-base font-semibold'>
                  Project Files
                </CardTitle>
              </CardHeader>
              <CardContent className='divide-y text-sm'>
                {files.map((f) => (
                  <div
                    key={f.name}
                    className='flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0'
                  >
                    <button
                      type='button'
                      onClick={() => setPreviewFile(f)}
                      className='flex items-center gap-2 text-start hover:text-primary'
                    >
                      <FileText className='size-4 text-muted-foreground' />
                      <span className='font-medium'>{f.name}</span>
                      <span className='text-xs text-muted-foreground'>
                        ({f.size} · {f.owner})
                      </span>
                    </button>
                    <Button
                      type='button'
                      size='sm'
                      variant='outline'
                      className='h-8 gap-1.5 text-xs'
                      onClick={() => toast.success(`Downloaded ${f.name}.`)}
                    >
                      <Download className='size-3.5' />
                      Download
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value='brief'>
            <Card className='shadow-none'>
              <CardHeader>
                <CardTitle className='text-base font-semibold'>
                  Delivery Notes
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-3 text-sm'>
                <ul className='list-disc space-y-1.5 ps-5 text-xs text-muted-foreground'>
                  {notes.map((n, idx) => (
                    <li key={`${n}-${idx}`}>{n}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value='timeline'>
            <Card className='shadow-none'>
              <CardHeader>
                <CardTitle className='text-base font-semibold'>
                  Delivery Timeline
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-2.5 text-xs'>
                <div className='flex justify-between rounded-md border p-3'>
                  <span className='font-medium'>
                    Milestone 1 · Architecture
                  </span>
                  <StatusBadge label='Done' tone='success' />
                </div>
                <div className='flex justify-between rounded-md border p-3'>
                  <span className='font-medium'>
                    Milestone 2 · UI Integration
                  </span>
                  <StatusBadge label='In progress' tone='processing' />
                </div>
                <div className='flex justify-between rounded-md border p-3'>
                  <span className='font-medium'>
                    Milestone 3 · Client Signoff ({project.due})
                  </span>
                  <StatusBadge label='Scheduled' tone='neutral' />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value='activity'>
            <Card className='shadow-none'>
              <CardHeader>
                <CardTitle className='text-base font-semibold'>
                  Activity Log
                </CardTitle>
              </CardHeader>
              <CardContent className='divide-y text-xs'>
                <div className='py-2.5'>
                  <strong>{project.lead}</strong> updated milestone target for{' '}
                  <strong>{project.name}</strong> · 2h ago
                </div>
                <div className='py-2.5'>
                  <strong>Sofia Almeida</strong> verified QA checklist coverage
                  (100%) · Yesterday
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </Main>

      <Dialog open={shareOpen} onOpenChange={setShareOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share Project</DialogTitle>
            <DialogDescription>
              Copy share link for team members.
            </DialogDescription>
          </DialogHeader>
          <div className='flex gap-2'>
            <Input readOnly value={shareUrl} aria-label='Project link' />
            <Button
              type='button'
              onClick={async () => {
                try {
                  await navigator.clipboard?.writeText(shareUrl)
                  toast.success('Copied project link.')
                } catch {
                  toast.info(shareUrl)
                }
                setShareOpen(false)
              }}
            >
              Copy
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={noteOpen} onOpenChange={setNoteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Project Note</DialogTitle>
            <DialogDescription>
              Log a decision note for {project.name}.
            </DialogDescription>
          </DialogHeader>
          <form
            className='space-y-4'
            onSubmit={(e) => {
              e.preventDefault()
              if (!newNote.trim()) return
              setNotes((prev) => [newNote.trim(), ...prev])
              setNewNote('')
              setNoteOpen(false)
              setTab('brief')
              toast.success('Project note added.')
            }}
          >
            <Textarea
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder='Enter decision note or stakeholder feedback...'
              aria-label='Project note'
              required
            />
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setNoteOpen(false)}
              >
                Cancel
              </Button>
              <Button type='submit' disabled={!newNote.trim()}>
                Save note
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={teamOpen} onOpenChange={setTeamOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Team Member</DialogTitle>
            <DialogDescription>
              Assign another specialist to {project.name}.
            </DialogDescription>
          </DialogHeader>
          <form
            className='space-y-4'
            onSubmit={(e) => {
              e.preventDefault()
              if (!newMember.trim()) return
              setMembers((prev) => [
                ...prev,
                {
                  name: newMember.trim(),
                  role: 'Frontend Specialist',
                  allocation: '60%',
                  avatar: '/images/avatars/avatar-3.jpg',
                },
              ])
              setNewMember('')
              setTeamOpen(false)
              toast.success('Team member assigned.')
            }}
          >
            <div className='space-y-1.5'>
              <Label htmlFor='pm-add-member'>Full Name</Label>
              <Input
                id='pm-add-member'
                value={newMember}
                onChange={(e) => setNewMember(e.target.value)}
                placeholder='Maya Lin'
                required
              />
            </div>
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setTeamOpen(false)}
              >
                Cancel
              </Button>
              <Button type='submit' disabled={!newMember.trim()}>
                Assign
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(previewFile)}
        onOpenChange={(open) => {
          if (!open) setPreviewFile(null)
        }}
      >
        <DialogContent>
          {previewFile && (
            <>
              <DialogHeader>
                <DialogTitle>{previewFile.name}</DialogTitle>
                <DialogDescription>
                  Owner: {previewFile.owner} · {previewFile.size}
                </DialogDescription>
              </DialogHeader>
              <div className='rounded-md border bg-muted/20 p-3 text-sm'>
                {previewFile.summary}
              </div>
              <DialogFooter>
                <Button
                  type='button'
                  variant='outline'
                  onClick={() => setPreviewFile(null)}
                >
                  Close
                </Button>
                <Button
                  type='button'
                  onClick={() => {
                    toast.success(`Downloaded ${previewFile.name}.`)
                    setPreviewFile(null)
                  }}
                >
                  Download
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
