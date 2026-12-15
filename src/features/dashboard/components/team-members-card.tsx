import { useState } from 'react'
import { Check, ChevronsDown, Plus, UserPlus } from 'lucide-react'
import { toast } from 'sonner'
import { cn, getDisplayNameInitials } from '@/lib/utils'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

type RoleKey = 'Viewer' | 'Developer' | 'Billing' | 'Owner'

type TeamMember = {
  id: string
  name: string
  email: string
  role: RoleKey
}

const ROLE_OPTIONS: { value: RoleKey; description: string }[] = [
  { value: 'Viewer', description: 'Can view and comment.' },
  { value: 'Developer', description: 'Can view, comment and edit.' },
  { value: 'Billing', description: 'Can view, comment and manage billing.' },
  { value: 'Owner', description: 'Admin-level access to all resources.' },
]

const INITIAL_MEMBERS: TeamMember[] = [
  {
    id: 'm-1',
    name: 'Toby Belhome',
    email: 'toby@volum.dev',
    role: 'Viewer',
  },
  {
    id: 'm-2',
    name: 'Jackson Lee',
    email: 'jackson@volum.dev',
    role: 'Developer',
  },
  {
    id: 'm-3',
    name: 'Hally Gray',
    email: 'hally@volum.dev',
    role: 'Viewer',
  },
]

export function TeamMembersCard() {
  const [members, setMembers] = useState<TeamMember[]>(INITIAL_MEMBERS)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [inviteName, setInviteName] = useState('')
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<RoleKey>('Viewer')
  const [openRoleId, setOpenRoleId] = useState<string | null>(null)

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault()
    const cleanName = inviteName.trim()
    const cleanEmail = inviteEmail.trim()
    if (!cleanName || !cleanEmail) return

    setMembers((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        name: cleanName,
        email: cleanEmail,
        role: inviteRole,
      },
    ])
    setInviteName('')
    setInviteEmail('')
    setInviteRole('Viewer')
    setInviteOpen(false)
    toast.success(`Invited ${cleanName} as ${inviteRole}.`)
  }

  const updateMemberRole = (id: string, role: RoleKey) => {
    setMembers((prev) =>
      prev.map((member) => (member.id === id ? { ...member, role } : member))
    )
    const target = members.find((m) => m.id === id)
    if (target) {
      toast.success(`Updated ${target.name} to ${role}.`)
    }
    setOpenRoleId(null)
  }

  return (
    <>
      <Card className='h-full gap-4 shadow-none'>
        <CardHeader className='flex flex-row items-start justify-between space-y-0'>
          <div className='space-y-1'>
            <CardTitle className='text-base font-semibold'>
              Team Members
            </CardTitle>
            <CardDescription className='text-xs'>
              {members.length} members with access
            </CardDescription>
          </div>
          <Button
            type='button'
            variant='outline'
            size='sm'
            className='h-8 gap-1.5'
            onClick={() => setInviteOpen(true)}
          >
            <Plus className='size-3.5' aria-hidden='true' />
            Invite
          </Button>
        </CardHeader>
        <CardContent className='space-y-3'>
          {members.map((member) => (
            <div
              key={member.id}
              className='flex items-center justify-between gap-3'
            >
              <div className='flex min-w-0 items-center gap-3'>
                <Avatar className='size-9 shrink-0 border'>
                  <AvatarFallback className='text-xs font-medium'>
                    {getDisplayNameInitials(member.name)}
                  </AvatarFallback>
                </Avatar>
                <div className='min-w-0'>
                  <p className='truncate text-sm leading-none font-medium'>
                    {member.name}
                  </p>
                  <p className='mt-1 truncate text-xs text-muted-foreground'>
                    {member.email}
                  </p>
                </div>
              </div>
              <Popover
                open={openRoleId === member.id}
                onOpenChange={(isOpen) =>
                  setOpenRoleId(isOpen ? member.id : null)
                }
              >
                <PopoverTrigger asChild>
                  <Button
                    type='button'
                    variant='outline'
                    size='sm'
                    aria-label={`Change role for ${member.name}`}
                    className='h-8 shrink-0 gap-1.5 font-normal'
                  >
                    {member.role}
                    <ChevronsDown
                      className='size-3.5 text-muted-foreground'
                      aria-hidden='true'
                    />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className='w-64 p-0' align='end'>
                  <Command>
                    <CommandInput placeholder='Select new role...' />
                    <CommandList>
                      <CommandEmpty>No role found.</CommandEmpty>
                      <CommandGroup>
                        {ROLE_OPTIONS.map((opt) => (
                          <CommandItem
                            key={opt.value}
                            value={`${opt.value} ${opt.description}`}
                            onSelect={() =>
                              updateMemberRole(member.id, opt.value)
                            }
                            className='flex items-start justify-between gap-2 py-2'
                          >
                            <div className='space-y-0.5'>
                              <p className='text-sm leading-none font-medium'>
                                {opt.value}
                              </p>
                              <p className='text-xs text-muted-foreground'>
                                {opt.description}
                              </p>
                            </div>
                            <Check
                              className={cn(
                                'mt-0.5 size-4 shrink-0',
                                member.role === opt.value
                                  ? 'opacity-100'
                                  : 'opacity-0'
                              )}
                              aria-hidden='true'
                            />
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
          ))}
        </CardContent>
      </Card>

      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent className='sm:max-w-md'>
          <DialogHeader>
            <DialogTitle className='flex items-center gap-2'>
              <UserPlus className='size-4' aria-hidden='true' />
              Invite team member
            </DialogTitle>
            <DialogDescription>
              Grant workspace access to a colleague with a specific role.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleInvite} className='space-y-4'>
            <div className='space-y-2'>
              <Label htmlFor='invite-member-name'>Full name</Label>
              <Input
                id='invite-member-name'
                placeholder='e.g. Nadia Kusuma'
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
                required
              />
            </div>
            <div className='space-y-2'>
              <Label htmlFor='invite-member-email'>Email address</Label>
              <Input
                id='invite-member-email'
                type='email'
                placeholder='nadia@volum.dev'
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                required
              />
            </div>
            <div className='space-y-2'>
              <Label htmlFor='invite-member-role'>Role</Label>
              <Select
                value={inviteRole}
                onValueChange={(val) => setInviteRole(val as RoleKey)}
              >
                <SelectTrigger id='invite-member-role' className='w-full'>
                  <SelectValue placeholder='Select role' />
                </SelectTrigger>
                <SelectContent>
                  {ROLE_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.value}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setInviteOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type='submit'
                disabled={!inviteName.trim() || !inviteEmail.trim()}
              >
                Send invite
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
