import { useState } from 'react'
import { Download, FileText, Plus, Share2, UserPlus } from 'lucide-react'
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
import { PageHeader } from '@/components/dashboard/page-header'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import { INITIAL_PM_PROJECTS, PM_TEAM } from './pm-data'

type PmProject = (typeof INITIAL_PM_PROJECTS)[number]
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

function ProjectManagementDetailBody({ project }: { project: PmProject }) {
  const [tab, setTab] = useState('overview')
  const [checklist, setChecklist] = useState([
    {
      id: 'c1',
      title: `Finalize ${project.name} architecture specification`,
      done: true,
    },
    {
      id: 'c2',
      title: `Validate ${project.category.toLowerCase()} acceptance criteria`,
      done: project.progress >= 60,
    },
    {
      id: 'c3',
      title: 'Verify dark mode contrast across interactive controls',
      done: project.progress >= 80,
    },
    {
      id: 'c4',
      title: 'Complete Playwright regression suite',
      done: false,
    },
    {
      id: 'c5',
      title: `Publish ${project.client} rollout handoff notes`,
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
      owner: 'Maya',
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

      <Main className='space-y-4'>
        <PageHeader
          title={project.name}
          description={`${project.id} · Lead: ${project.lead} · Due ${project.due}`}
          actions={
            <>
              <StatusBadge
                label={project.status === 'on-track' ? 'On track' : 'At risk'}
                tone={project.status === 'on-track' ? 'success' : 'warning'}
              />
              <Button
                type='button'
                size='sm'
                variant='outline'
                onClick={() => setNoteOpen(true)}
                className='gap-1.5'
              >
                <Plus className='size-3.5' aria-hidden='true' />
                Add note
              </Button>
              <Button
                type='button'
                size='sm'
                onClick={() => setShareOpen(true)}
                className='gap-1.5'
              >
                <Share2 className='size-3.5' aria-hidden='true' />
                Share
              </Button>
            </>
          }
        />

        <Tabs value={tab} onValueChange={setTab} className='space-y-4'>
          <TabsList className='w-full justify-start overflow-x-auto sm:w-auto'>
            <TabsTrigger value='overview'>Overview</TabsTrigger>
            <TabsTrigger value='tasks'>Tasks ({checklist.length})</TabsTrigger>
            <TabsTrigger value='files'>Files ({files.length})</TabsTrigger>
            <TabsTrigger value='brief'>Brief</TabsTrigger>
            <TabsTrigger value='timeline'>Timeline</TabsTrigger>
            <TabsTrigger value='activity'>Activity</TabsTrigger>
          </TabsList>

          <TabsContent value='overview'>
            <div className='grid gap-4 lg:grid-cols-12'>
              <div className='space-y-4 lg:col-span-8'>
                <Card className='shadow-none'>
                  <CardHeader>
                    <CardTitle className='text-base font-semibold'>
                      About this project
                    </CardTitle>
                    <CardDescription className='text-xs'>
                      {project.client} delivery stream ({project.category}) —{' '}
                      {project.tasksDone} of {project.tasksTotal} tasks closed
                      toward {project.due}.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className='space-y-2'>
                    <div className='flex justify-between text-xs'>
                      <span className='text-muted-foreground'>
                        Milestone Completion ({completedCount} of{' '}
                        {checklist.length})
                      </span>
                      <span className='font-semibold tabular-nums'>{pct}%</span>
                    </div>
                    <Progress value={pct} className='h-2' />
                  </CardContent>
                </Card>

                <Card className='shadow-none'>
                  <CardHeader className='flex flex-row items-center justify-between space-y-0'>
                    <div>
                      <CardTitle className='text-base font-semibold'>
                        Recent Tasks
                      </CardTitle>
                      <CardDescription className='text-xs'>
                        {completedCount} of {checklist.length} deliverables done
                      </CardDescription>
                    </div>
                    <div className='flex items-center gap-1.5'>
                      <Button
                        type='button'
                        size='sm'
                        variant='ghost'
                        onClick={() => setTab('tasks')}
                        className='h-8 text-xs'
                      >
                        View all
                      </Button>
                      <Button
                        type='button'
                        size='sm'
                        variant='outline'
                        onClick={() => setTab('tasks')}
                        className='h-8 gap-1 text-xs'
                      >
                        <Plus className='size-3.5' aria-hidden='true' />
                        New
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className='space-y-2'>
                    {checklist.slice(0, 4).map((item) => (
                      <label
                        key={`ov-${item.id}`}
                        className='flex cursor-pointer items-center gap-2.5 rounded-md border p-2.5 text-xs'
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
                            item.done
                              ? 'line-through opacity-60'
                              : 'font-medium'
                          }
                        >
                          {item.title}
                        </span>
                      </label>
                    ))}
                  </CardContent>
                </Card>

                <Card className='shadow-none'>
                  <CardHeader>
                    <CardTitle className='text-base font-semibold'>
                      Budget &amp; Spend Notes
                    </CardTitle>
                  </CardHeader>
                  <CardContent className='space-y-2 text-xs'>
                    {notes.map((n, idx) => (
                      <div
                        key={idx}
                        className='rounded-md border bg-muted/20 p-3'
                      >
                        {n}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>

              <div className='space-y-4 lg:col-span-4'>
                <Card className='shadow-none'>
                  <CardHeader>
                    <CardTitle className='text-base font-semibold'>
                      Project Info
                    </CardTitle>
                  </CardHeader>
                  <CardContent className='space-y-2.5 text-xs'>
                    <div className='flex items-center justify-between'>
                      <span className='text-muted-foreground'>Client</span>
                      <Badge variant='secondary'>{project.client}</Badge>
                    </div>
                    <div className='flex items-center justify-between'>
                      <span className='text-muted-foreground'>
                        Total budget
                      </span>
                      <span className='font-semibold tabular-nums'>
                        {project.budget}
                      </span>
                    </div>
                    <div className='flex items-center justify-between'>
                      <span className='text-muted-foreground'>Category</span>
                      <span>{project.category}</span>
                    </div>
                    <div className='flex items-center justify-between'>
                      <span className='text-muted-foreground'>Target due</span>
                      <span className='tabular-nums'>{project.due}</span>
                    </div>
                  </CardContent>
                </Card>

                <Card className='shadow-none'>
                  <CardHeader className='flex flex-row items-center justify-between space-y-0'>
                    <CardTitle className='text-base font-semibold'>
                      Team ({members.length} members)
                    </CardTitle>
                    <Button
                      type='button'
                      size='sm'
                      variant='outline'
                      onClick={() => setTeamOpen(true)}
                      className='h-8 gap-1 text-xs'
                    >
                      <UserPlus className='size-3.5' aria-hidden='true' />
                      Add
                    </Button>
                  </CardHeader>
                  <CardContent className='space-y-2.5'>
                    {members.map((m) => (
                      <div
                        key={m.name}
                        className='flex items-center justify-between text-xs'
                      >
                        <div className='flex items-center gap-2'>
                          <Avatar className='size-7 border'>
                            <AvatarFallback className='text-[10px]'>
                              {getDisplayNameInitials(m.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className='font-medium'>{m.name}</p>
                            <p className='text-muted-foreground'>{m.role}</p>
                          </div>
                        </div>
                        <span className='font-medium tabular-nums'>
                          {m.allocation}
                        </span>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card className='shadow-none'>
                  <CardHeader>
                    <CardTitle className='text-base font-semibold'>
                      Key Milestones
                    </CardTitle>
                  </CardHeader>
                  <CardContent className='space-y-2 text-xs'>
                    <div className='flex justify-between'>
                      <span>Architecture lock</span>
                      <StatusBadge label='Done' tone='success' />
                    </div>
                    <div className='flex justify-between'>
                      <span>Playwright E2E audit</span>
                      <StatusBadge label='In review' tone='processing' />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value='tasks'>
            <Card className='shadow-none'>
              <CardContent className='space-y-3 pt-6'>
                <div className='flex gap-2'>
                  <Input
                    value={newItem}
                    onChange={(e) => setNewItem(e.target.value)}
                    placeholder='Add deliverable item...'
                    aria-label='New deliverable item'
                  />
                  <Button
                    type='button'
                    onClick={() => {
                      if (!newItem.trim()) return
                      setChecklist((prev) => [
                        ...prev,
                        {
                          id: `c-${Date.now()}`,
                          title: newItem.trim(),
                          done: false,
                        },
                      ])
                      setNewItem('')
                    }}
                  >
                    Add
                  </Button>
                </div>
                {checklist.map((item) => (
                  <label
                    key={item.id}
                    className='flex cursor-pointer items-center gap-3 rounded-md border p-3 text-sm'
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
                      className={item.done ? 'line-through opacity-60' : ''}
                    >
                      {item.title}
                    </span>
                  </label>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value='files'>
            <Card className='shadow-none'>
              <CardContent className='space-y-2 pt-6 text-sm'>
                {files.map((f) => (
                  <div
                    key={f.name}
                    className='flex items-center justify-between rounded-md border p-3'
                  >
                    <div className='flex items-center gap-2'>
                      <FileText className='size-4 text-muted-foreground' />
                      <div>
                        <p className='font-medium'>{f.name}</p>
                        <p className='text-xs text-muted-foreground'>
                          {f.size} · Uploaded by {f.owner}
                        </p>
                      </div>
                    </div>
                    <Button
                      type='button'
                      size='sm'
                      variant='outline'
                      onClick={() => setPreviewFile(f)}
                    >
                      Open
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
                  Engineering &amp; UX Brief
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-3 text-sm leading-relaxed text-muted-foreground'>
                <p>
                  Scope covers consolidating checkout from 3 standalone views
                  into a unified keyboard-accessible accordion flow with express
                  wallet buttons and instant address validation.
                </p>
                <ul className='list-disc space-y-1 ps-5 text-xs'>
                  <li>Idempotent retry protection for 3DS webhook callbacks</li>
                  <li>Full RTL and dark mode OKLCH semantic compliance</li>
                  <li>
                    Zero layout shift below 390px mobile checkout viewports
                  </li>
                </ul>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value='timeline'>
            <Card className='shadow-none'>
              <CardHeader>
                <CardTitle className='text-base font-semibold'>
                  Delivery Schedule
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-3 text-sm'>
                <div className='flex items-center justify-between rounded-md border p-3'>
                  <span>
                    <strong>Dec 01:</strong> Technical architecture approved by
                    Platform squad.
                  </span>
                  <StatusBadge label='Done' tone='success' />
                </div>
                <div className='flex items-center justify-between rounded-md border p-3'>
                  <span>
                    <strong>Dec 15:</strong> Payment validation &amp; Playwright
                    QA matrix in progress.
                  </span>
                  <StatusBadge label='Active' tone='processing' />
                </div>
                <div className='flex items-center justify-between rounded-md border p-3'>
                  <span>
                    <strong>Dec 28:</strong> Target staged rollout &amp;
                    monitoring handoff.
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
                  Recent Updates
                </CardTitle>
              </CardHeader>
              <CardContent className='space-y-2 text-xs'>
                <div className='rounded-md border p-3'>
                  Jonas Park updated webhook retry backoff timings · 2h ago
                </div>
                <div className='rounded-md border p-3'>
                  Toby Belhome uploaded dark-mode Checkout tokens · 5h ago
                </div>
                <div className='rounded-md border p-3'>
                  Sofia Almeida signed off narrow-mobile viewport assertions ·
                  Yesterday
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Dialog open={teamOpen} onOpenChange={setTeamOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Assign team member</DialogTitle>
              <DialogDescription>
                Add a contributor to {project.name}.
              </DialogDescription>
            </DialogHeader>
            <div className='space-y-2'>
              <Label htmlFor='pm-new-member'>Member name</Label>
              <Input
                id='pm-new-member'
                value={newMember}
                onChange={(e) => setNewMember(e.target.value)}
                placeholder='Rina Santoso'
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
              <Button
                type='button'
                onClick={() => {
                  if (!newMember.trim()) return
                  setMembers((prev) => [
                    ...prev,
                    {
                      name: newMember.trim(),
                      role: 'Contributor',
                      allocation: '50%',
                    },
                  ])
                  setNewMember('')
                  setTeamOpen(false)
                  toast.success('Added team contributor (demo).')
                }}
              >
                Add member
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={noteOpen} onOpenChange={setNoteOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add project note</DialogTitle>
              <DialogDescription className='sr-only'>
                Record stakeholder notes on this project workstream.
              </DialogDescription>
            </DialogHeader>
            <Textarea
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder='Record stakeholder feedback...'
            />
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setNoteOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type='button'
                onClick={() => {
                  if (!newNote.trim()) return
                  setNotes((prev) => [newNote.trim(), ...prev])
                  setNewNote('')
                  setNoteOpen(false)
                  toast.success('Added project note.')
                }}
              >
                Save note
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={shareOpen} onOpenChange={setShareOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Share project brief</DialogTitle>
              <DialogDescription className='sr-only'>
                Copy the project link to share with workspace teammates.
              </DialogDescription>
            </DialogHeader>
            <div className='space-y-2'>
              <Label htmlFor='share-proj-url'>Shareable link</Label>
              <Input id='share-proj-url' readOnly value={shareUrl} />
            </div>
            <DialogFooter>
              <Button
                type='button'
                onClick={async () => {
                  await navigator.clipboard?.writeText(shareUrl)
                  setShareOpen(false)
                  toast.success('Copied project link.')
                }}
              >
                Copy link
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog
          open={Boolean(previewFile)}
          onOpenChange={(open) => {
            if (!open) setPreviewFile(null)
          }}
        >
          <DialogContent className='sm:max-w-md'>
            <DialogHeader>
              <DialogTitle>{previewFile?.name}</DialogTitle>
              <DialogDescription>
                {previewFile?.size} · Uploaded by {previewFile?.owner}
              </DialogDescription>
            </DialogHeader>
            {previewFile && (
              <div className='space-y-3 text-xs'>
                <div className='rounded-md border bg-muted/30 p-3 text-muted-foreground'>
                  {previewFile.summary}
                </div>
                <p className='text-muted-foreground'>
                  Project:{' '}
                  <strong className='text-foreground'>{project.id}</strong> ·
                  Client:{' '}
                  <strong className='text-foreground'>{project.client}</strong>
                </p>
              </div>
            )}
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setPreviewFile(null)}
              >
                Close
              </Button>
              {previewFile && (
                <Button
                  type='button'
                  className='gap-1.5'
                  onClick={() => {
                    const content = `${previewFile.name}\nProject: ${project.id} (${project.name})\nOwner: ${previewFile.owner}\nSize: ${previewFile.size}\n\n${previewFile.summary}\n`
                    const blob = new Blob([content], {
                      type: 'text/plain;charset=utf-8',
                    })
                    const url = URL.createObjectURL(blob)
                    const a = document.createElement('a')
                    a.href = url
                    a.download = `${previewFile.name}.txt`
                    document.body.appendChild(a)
                    a.click()
                    a.remove()
                    URL.revokeObjectURL(url)
                    toast.success(`Downloaded "${previewFile.name}" summary.`)
                  }}
                >
                  <Download className='size-3.5' aria-hidden='true' />
                  Download summary
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}
