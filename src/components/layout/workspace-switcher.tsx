import { useState } from 'react'
import { Building2, Check, ChevronsUpDown, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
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
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { sidebarData } from './data/sidebar-data'

type Workspace = {
  id: string
  name: string
  plan: string
  colorClass: string
}

const COLOR_CLASSES = [
  'bg-amber-500 text-white',
  'bg-blue-600 text-white',
  'bg-emerald-600 text-white',
  'bg-violet-600 text-white',
]

const INITIAL_WORKSPACES: Workspace[] = sidebarData.teams.map((team, idx) => ({
  id: `ws-${idx + 1}`,
  name: team.name,
  plan: team.plan,
  colorClass: COLOR_CLASSES[idx % COLOR_CLASSES.length],
}))

export function WorkspaceSwitcher() {
  const [workspaces, setWorkspaces] = useState<Workspace[]>(INITIAL_WORKSPACES)
  const [activeId, setActiveId] = useState<string>(INITIAL_WORKSPACES[0].id)
  const [createOpen, setCreateOpen] = useState(false)
  const [newName, setNewName] = useState('')
  const [newPlan, setNewPlan] = useState('Pro')

  const active = workspaces.find((ws) => ws.id === activeId) ?? workspaces[0]

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = newName.trim()
    if (!trimmed) return
    const created: Workspace = {
      id: `ws-${Date.now()}`,
      name: trimmed,
      plan: newPlan,
      colorClass: COLOR_CLASSES[workspaces.length % COLOR_CLASSES.length],
    }
    setWorkspaces((prev) => [...prev, created])
    setActiveId(created.id)
    setNewName('')
    setNewPlan('Pro')
    setCreateOpen(false)
    toast.success(`Switched to new workspace "${created.name}".`)
  }

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            type='button'
            variant='ghost'
            size='sm'
            aria-label='Switch workspace'
            className='h-8 gap-2 px-2 font-medium'
          >
            <span
              className={`flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${active.colorClass}`}
              aria-hidden='true'
            >
              {active.name.slice(0, 1).toUpperCase()}
            </span>
            <span className='hidden max-w-36 truncate text-sm sm:inline'>
              {active.name}
            </span>
            <ChevronsUpDown
              className='size-3.5 text-muted-foreground'
              aria-hidden='true'
            />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className='w-60' align='start'>
          <DropdownMenuLabel className='text-xs text-muted-foreground'>
            Workspaces
          </DropdownMenuLabel>
          {workspaces.map((ws) => {
            const isSelected = ws.id === active.id
            return (
              <DropdownMenuItem
                key={ws.id}
                onSelect={() => {
                  setActiveId(ws.id)
                  toast.success(`Active workspace: ${ws.name}`)
                }}
                className='flex items-center justify-between gap-2'
              >
                <div className='flex min-w-0 items-center gap-2'>
                  <span
                    className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${ws.colorClass}`}
                    aria-hidden='true'
                  >
                    {ws.name.slice(0, 1).toUpperCase()}
                  </span>
                  <div className='min-w-0'>
                    <p className='truncate text-sm font-medium'>{ws.name}</p>
                    <p className='text-xs text-muted-foreground'>{ws.plan}</p>
                  </div>
                </div>
                {isSelected && (
                  <Check className='size-4 shrink-0 text-primary' />
                )}
              </DropdownMenuItem>
            )
          })}
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => setCreateOpen(true)}>
            <Plus className='size-4' aria-hidden='true' />
            Create workspace
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className='sm:max-w-md'>
          <DialogHeader>
            <DialogTitle className='flex items-center gap-2'>
              <Building2 className='size-4' aria-hidden='true' />
              Create workspace
            </DialogTitle>
            <DialogDescription>
              Add a new store or operational workspace to switch contexts.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreate} className='space-y-4'>
            <div className='space-y-2'>
              <Label htmlFor='workspace-name'>Workspace name</Label>
              <Input
                id='workspace-name'
                placeholder='e.g. Volum Europe'
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
              />
            </div>
            <div className='space-y-2'>
              <Label htmlFor='workspace-plan'>Plan tier</Label>
              <Select value={newPlan} onValueChange={setNewPlan}>
                <SelectTrigger id='workspace-plan' className='w-full'>
                  <SelectValue placeholder='Select a plan' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='Basic'>Basic</SelectItem>
                  <SelectItem value='Pro'>Pro</SelectItem>
                  <SelectItem value='Enterprise'>Enterprise</SelectItem>
                  <SelectItem value='B2B'>B2B</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setCreateOpen(false)}
              >
                Cancel
              </Button>
              <Button type='submit' disabled={!newName.trim()}>
                Create workspace
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
