import { useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  FolderPlus,
  Mail,
  Megaphone,
  Plus,
  RotateCw,
  ShieldAlert,
  SquareTerminal,
  Upload,
  WifiOff,
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'

type EmptyStateVariant = '01' | '02' | '03' | '04'

const TEMPLATES = [
  {
    title: 'Marketing Campaign',
    desc: 'Plan and launch multi-channel campaigns with conversion tracking.',
    icon: Megaphone,
  },
  {
    title: 'Engineering Project',
    desc: 'Organize sprints, issues, and release milestones across squads.',
    icon: SquareTerminal,
  },
  {
    title: 'Event Schedule',
    desc: 'Coordinate sessions, speakers, and venue logistics cleanly.',
    icon: CalendarDays,
  },
]

export function EmptyStatesGallery({ variant }: { variant: string }) {
  const active: EmptyStateVariant =
    variant === '02' || variant === '03' || variant === '04' ? variant : '01'

  const [createOpen, setCreateOpen] = useState(false)
  const [projectName, setProjectName] = useState('')
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null)
  const [importedFileName, setImportedFileName] = useState<string | null>(null)
  const importInputRef = useRef<HTMLInputElement>(null)

  const openProjectDialog = (templateTitle: string | null) => {
    setSelectedTemplate(templateTitle)
    setProjectName(templateTitle ?? '')
    setCreateOpen(true)
  }

  return (
    <>
      <AppHeader />

      <Main>
        <div className='mb-6 flex flex-wrap items-center justify-between gap-3'>
          <div>
            <h1 className='text-2xl font-bold tracking-[-0.02em]'>
              Empty States
            </h1>
            <p className='text-sm text-muted-foreground'>
              Reusable zero-data, template-picker, permission-blocked, and
              offline patterns.
            </p>
          </div>

          <nav
            aria-label='Empty state variants'
            className='inline-flex flex-wrap items-center gap-1 rounded-lg bg-muted p-1'
          >
            {(['01', '02', '03', '04'] as const).map((v) => {
              const isCurrent = active === v
              return (
                <Link
                  key={v}
                  to='/pages/empty-states/$variant'
                  params={{ variant: v }}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={cn(
                    'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                    isCurrent
                      ? 'bg-background text-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  State {v}
                </Link>
              )
            })}
          </nav>
        </div>

        <Card className='shadow-none'>
          <CardContent className='flex min-h-96 flex-col items-center justify-center p-8 text-center'>
            {active === '01' && (
              <div className='max-w-md space-y-4'>
                <div className='mx-auto flex size-12 items-center justify-center rounded-full border bg-muted/50'>
                  <FolderPlus
                    className='size-6 text-muted-foreground'
                    aria-hidden='true'
                  />
                </div>
                <div className='space-y-1.5'>
                  <h2 className='text-lg font-semibold'>No projects yet</h2>
                  <p className='text-sm text-muted-foreground'>
                    You haven&apos;t created any projects yet. Get started by
                    creating or importing your first project.
                  </p>
                </div>
                <input
                  ref={importInputRef}
                  type='file'
                  accept='.json,.csv,.zip'
                  aria-label='Import project bundle'
                  className='hidden'
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    setImportedFileName(file.name)
                    toast.success(`Imported project archive "${file.name}".`)
                    e.target.value = ''
                  }}
                />
                {importedFileName && (
                  <div className='flex justify-center'>
                    <Badge variant='secondary' className='gap-1.5 text-xs'>
                      <CheckCircle2
                        className='size-3.5 text-emerald-600'
                        aria-hidden='true'
                      />
                      Ready to initialize from {importedFileName}
                    </Badge>
                  </div>
                )}
                <div className='flex flex-wrap items-center justify-center gap-2 pt-1'>
                  <Button
                    type='button'
                    onClick={() => openProjectDialog(null)}
                    className='gap-1.5'
                  >
                    <Plus className='size-4' aria-hidden='true' />
                    Create project
                  </Button>
                  <Button
                    type='button'
                    variant='outline'
                    onClick={() => importInputRef.current?.click()}
                    className='gap-1.5'
                  >
                    <Upload className='size-4' aria-hidden='true' />
                    Import project
                  </Button>
                </div>
              </div>
            )}

            {active === '02' && (
              <div className='w-full max-w-2xl space-y-5'>
                <div className='space-y-1.5'>
                  <h2 className='text-lg font-semibold'>
                    Create your first project
                  </h2>
                  <p className='text-sm text-muted-foreground'>
                    Start by selecting a starter template or begin with a blank
                    canvas.
                  </p>
                </div>
                <div className='grid gap-3 text-start sm:grid-cols-3'>
                  {TEMPLATES.map((tpl) => {
                    const Icon = tpl.icon
                    return (
                      <button
                        key={tpl.title}
                        type='button'
                        onClick={() => openProjectDialog(tpl.title)}
                        className='flex flex-col gap-2 rounded-lg border p-4 text-start transition-colors hover:border-primary hover:bg-accent/50'
                      >
                        <div className='flex size-8 items-center justify-center rounded-md border bg-muted/50'>
                          <Icon className='size-4' aria-hidden='true' />
                        </div>
                        <p className='text-sm font-semibold'>{tpl.title}</p>
                        <p className='text-xs text-muted-foreground'>
                          {tpl.desc}
                        </p>
                      </button>
                    )
                  })}
                </div>
                <Button
                  type='button'
                  variant='ghost'
                  onClick={() => openProjectDialog(null)}
                  className='gap-1.5'
                >
                  Or start from an empty project
                  <ArrowRight className='size-4' aria-hidden='true' />
                </Button>
              </div>
            )}

            {active === '03' && (
              <div className='max-w-md space-y-4'>
                <div className='mx-auto flex size-12 items-center justify-center rounded-full border bg-muted/50'>
                  <ShieldAlert
                    className='size-6 text-muted-foreground'
                    aria-hidden='true'
                  />
                </div>
                <div className='space-y-1.5'>
                  <h2 className='text-lg font-semibold'>
                    Access to this page is blocked
                  </h2>
                  <p className='text-sm text-muted-foreground'>
                    Your current role does not permit viewing this workspace
                    module. Contact an administrator to request access.
                  </p>
                </div>
                <div className='flex flex-wrap items-center justify-center gap-2 pt-1'>
                  <Button variant='outline' asChild className='gap-1.5'>
                    <Link to='/'>
                      <ArrowLeft className='size-4' aria-hidden='true' />
                      Go back
                    </Link>
                  </Button>
                  <Button
                    type='button'
                    onClick={() =>
                      toast.success('Access request sent to workspace admins.')
                    }
                    className='gap-1.5'
                  >
                    <Mail className='size-4' aria-hidden='true' />
                    Contact support
                  </Button>
                </div>
              </div>
            )}

            {active === '04' && (
              <div className='max-w-md space-y-4'>
                <div className='mx-auto flex size-12 items-center justify-center rounded-full border bg-muted/50'>
                  <WifiOff
                    className='size-6 text-muted-foreground'
                    aria-hidden='true'
                  />
                </div>
                <div className='space-y-1.5'>
                  <h2 className='text-lg font-semibold'>
                    No internet connection
                  </h2>
                  <p className='text-sm text-muted-foreground'>
                    It seems your browser is offline. Check your network
                    connection and try again.
                  </p>
                </div>
                <Button
                  type='button'
                  onClick={() =>
                    toast.info('Re-checked connectivity (demo mode).')
                  }
                  className='gap-1.5'
                >
                  <RotateCw className='size-4' aria-hidden='true' />
                  Try again
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </Main>

      <Dialog
        open={createOpen}
        onOpenChange={(next) => {
          setCreateOpen(next)
          if (!next) setSelectedTemplate(null)
        }}
      >
        <DialogContent className='sm:max-w-md'>
          <DialogHeader>
            <DialogTitle>Create project</DialogTitle>
            <DialogDescription>
              {selectedTemplate
                ? `Initialize "${selectedTemplate}" starter workspace (demo).`
                : 'Initialize a new project workspace (demo).'}
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!projectName.trim()) return
              toast.success(`Created project "${projectName.trim()}".`)
              setProjectName('')
              setSelectedTemplate(null)
              setCreateOpen(false)
            }}
            className='space-y-4'
          >
            <div className='space-y-2'>
              <Label htmlFor='empty-state-project-name'>Project name</Label>
              <Input
                id='empty-state-project-name'
                placeholder='e.g. Q1 Growth Launch'
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                required
              />
            </div>
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setCreateOpen(false)}
              >
                Cancel
              </Button>
              <Button type='submit' disabled={!projectName.trim()}>
                Create
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
