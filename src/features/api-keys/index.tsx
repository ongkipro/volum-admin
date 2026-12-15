import { useMemo, useState } from 'react'
import { format } from 'date-fns'
import {
  Activity,
  AlertTriangle,
  ArrowUpDown,
  CheckCircle2,
  Copy,
  Ellipsis,
  KeyRound,
  Pencil,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
import { ConfirmDialog } from '@/components/confirm-dialog'
import { KpiCard } from '@/components/dashboard/kpi-card'
import {
  StatusBadge,
  type StatusTone,
} from '@/components/dashboard/status-badge'
import { DataState } from '@/components/data-state'
import { DatePicker } from '@/components/date-picker'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'

type KeyStatus = 'Active' | 'Revoked' | 'Expired'

type ApiKeyRecord = {
  id: string
  name: string
  maskedKey: string
  fullToken: string
  createdAt: string
  lastUsed: string
  expiresAt: string
  status: KeyStatus
}

type SortKey = 'name' | 'createdAt' | 'status'

const INITIAL_KEYS: ApiKeyRecord[] = [
  {
    id: 'key-1',
    name: 'Production Storefront Key',
    maskedKey: 'vol_live_9e6d...af62',
    fullToken: 'vol_live_9e6d336a84c2419eaf62',
    createdAt: 'May 10, 2026',
    lastUsed: '2 mins ago',
    expiresAt: 'May 10, 2027',
    status: 'Active',
  },
  {
    id: 'key-2',
    name: 'Webhook Relay Worker',
    maskedKey: 'vol_live_31ab...90c4',
    fullToken: 'vol_live_31ab7720de11408990c4',
    createdAt: 'Jun 24, 2026',
    lastUsed: '14 mins ago',
    expiresAt: 'Jun 24, 2027',
    status: 'Active',
  },
  {
    id: 'key-3',
    name: 'Staging Sync Runner',
    maskedKey: 'vol_test_7b42...1e89',
    fullToken: 'vol_test_7b42008a31f24b7d1e89',
    createdAt: 'Aug 02, 2026',
    lastUsed: '3 hours ago',
    expiresAt: 'Feb 02, 2027',
    status: 'Active',
  },
  {
    id: 'key-4',
    name: 'Legacy Analytics Export',
    maskedKey: 'vol_live_4f18...77d2',
    fullToken: 'vol_live_4f18a912c09349ab77d2',
    createdAt: 'Jan 12, 2026',
    lastUsed: 'Oct 10, 2026',
    expiresAt: 'Oct 12, 2026',
    status: 'Expired',
  },
  {
    id: 'key-5',
    name: 'Mobile Preview Sandbox',
    maskedKey: 'vol_test_62c1...5a0e',
    fullToken: 'vol_test_62c1840f92e84f1d5a0e',
    createdAt: 'Sep 18, 2026',
    lastUsed: 'Never',
    expiresAt: 'Never',
    status: 'Revoked',
  },
  {
    id: 'key-6',
    name: 'Order Fulfillment CLI',
    maskedKey: 'vol_live_8c05...3b71',
    fullToken: 'vol_live_8c051930ae4148ca3b71',
    createdAt: 'Nov 04, 2026',
    lastUsed: '1 day ago',
    expiresAt: 'Nov 04, 2027',
    status: 'Active',
  },
]

const STATUS_TONE: Record<KeyStatus, StatusTone> = {
  Active: 'success',
  Revoked: 'failed',
  Expired: 'warning',
}

function generateDemoKey(): { fullToken: string; maskedKey: string } {
  const randomHex = Array.from({ length: 16 }, () =>
    Math.floor(Math.random() * 16).toString(16)
  ).join('')
  const fullToken = `vol_live_${randomHex}`
  return {
    fullToken,
    maskedKey: `${fullToken.slice(0, 13)}...${fullToken.slice(-4)}`,
  }
}

export function ApiKeysPage() {
  const [keys, setKeys] = useState<ApiKeyRecord[]>(INITIAL_KEYS)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | KeyStatus>('all')
  const [sortBy, setSortBy] = useState<SortKey>('name')
  const [sortAsc, setSortAsc] = useState(true)
  const [pageIndex, setPageIndex] = useState(0)
  const pageSize = 10
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [planName, setPlanName] = useState('Developer Plan')

  const [createOpen, setCreateOpen] = useState(false)
  const [newKeyName, setNewKeyName] = useState('')
  const [newKeyExpiry, setNewKeyExpiry] = useState<Date | undefined>(undefined)
  const [revealedToken, setRevealedToken] = useState<{
    name: string
    token: string
  } | null>(null)

  const [upgradeOpen, setUpgradeOpen] = useState(false)
  const [renameTarget, setRenameTarget] = useState<ApiKeyRecord | null>(null)
  const [renameValue, setRenameValue] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<ApiKeyRecord | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const base = keys.filter((k) => {
      if (statusFilter !== 'all' && k.status !== statusFilter) return false
      if (
        q &&
        !k.name.toLowerCase().includes(q) &&
        !k.maskedKey.toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
    return [...base].sort((a, b) => {
      const cmp =
        sortBy === 'createdAt'
          ? (Date.parse(a.createdAt) || 0) - (Date.parse(b.createdAt) || 0)
          : a[sortBy].localeCompare(b[sortBy])
      return sortAsc ? cmp : -cmp
    })
  }, [keys, query, statusFilter, sortBy, sortAsc])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePageIndex = Math.min(pageIndex, totalPages - 1)
  const pagedKeys = useMemo(
    () =>
      filtered.slice(
        safePageIndex * pageSize,
        safePageIndex * pageSize + pageSize
      ),
    [filtered, safePageIndex]
  )

  const allVisibleSelected =
    filtered.length > 0 && filtered.every((k) => selectedIds.includes(k.id))

  const toggleAllVisible = (checked: boolean) => {
    if (checked) {
      setSelectedIds(filtered.map((k) => k.id))
    } else {
      setSelectedIds([])
    }
  }

  const toggleRow = (id: string, checked: boolean) => {
    setSelectedIds((prev) =>
      checked ? [...prev, id] : prev.filter((item) => item !== id)
    )
  }

  const toggleSort = (key: SortKey) => {
    if (sortBy === key) setSortAsc((v) => !v)
    else {
      setSortBy(key)
      setSortAsc(true)
    }
  }

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // Clipboard may be restricted in headless mode
    }
    toast.success(`Copied ${label} to clipboard.`)
  }

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = newKeyName.trim()
    if (!clean) return
    const { fullToken, maskedKey } = generateDemoKey()
    const created: ApiKeyRecord = {
      id: `key-${Date.now()}`,
      name: clean,
      maskedKey,
      fullToken,
      createdAt: format(new Date(2026, 11, 15), 'MMM dd, yyyy'),
      lastUsed: 'Just created',
      expiresAt: newKeyExpiry ? format(newKeyExpiry, 'MMM dd, yyyy') : 'Never',
      status: 'Active',
    }
    setKeys((prev) => [created, ...prev])
    setRevealedToken({ name: clean, token: fullToken })
    setNewKeyName('')
    setNewKeyExpiry(undefined)
    setCreateOpen(false)
    toast.success(`Created API key "${clean}".`)
  }

  const handleRenameSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!renameTarget) return
    const clean = renameValue.trim()
    if (!clean) return
    setKeys((prev) =>
      prev.map((k) => (k.id === renameTarget.id ? { ...k, name: clean } : k))
    )
    toast.success(`Renamed key to "${clean}".`)
    setRenameTarget(null)
  }

  return (
    <>
      <AppHeader />

      <Main>
        <div className='mb-4 flex flex-wrap items-center justify-between gap-3'>
          <div>
            <h1 className='text-2xl font-bold tracking-[-0.02em]'>
              API Keys Management
            </h1>
            <p className='text-sm text-muted-foreground'>
              Provision, rotate, and audit demo workspace API credentials.
            </p>
          </div>
          <Button
            type='button'
            onClick={() => setCreateOpen(true)}
            className='gap-1.5'
          >
            <Plus className='size-4' aria-hidden='true' />
            Create API Key
          </Button>
        </div>

        {revealedToken && (
          <Card className='mb-4 border-emerald-500/40 bg-emerald-500/5 py-4 shadow-none'>
            <CardContent className='flex flex-wrap items-center justify-between gap-3 px-6'>
              <div className='space-y-0.5'>
                <p className='text-sm font-semibold'>
                  New key ready: {revealedToken.name}
                </p>
                <p className='font-mono text-xs text-muted-foreground'>
                  {revealedToken.token}
                </p>
              </div>
              <div className='flex items-center gap-2'>
                <Button
                  type='button'
                  size='sm'
                  variant='outline'
                  className='gap-1.5'
                  onClick={() =>
                    copyText(revealedToken.token, revealedToken.name)
                  }
                >
                  <Copy className='size-3.5' aria-hidden='true' />
                  Copy token
                </Button>
                <Button
                  type='button'
                  size='icon'
                  variant='ghost'
                  aria-label='Dismiss created token banner'
                  onClick={() => setRevealedToken(null)}
                >
                  <X className='size-4' aria-hidden='true' />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        <div className='mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
          <Card className='gap-2 shadow-none'>
            <CardHeader className='flex flex-row items-start justify-between space-y-0 pb-0'>
              <div>
                <CardTitle className='text-sm font-medium'>
                  {planName}
                </CardTitle>
                <CardDescription className='text-xs'>
                  2,295 / 10,000 req · 23% quota
                </CardDescription>
              </div>
              <KeyRound
                className='size-4 text-muted-foreground'
                aria-hidden='true'
              />
            </CardHeader>
            <CardContent className='space-y-2.5 pt-2'>
              <Progress value={23} />
              <Button
                type='button'
                variant='outline'
                size='sm'
                onClick={() => setUpgradeOpen(true)}
                className='gap-1.5'
              >
                <Sparkles className='size-3.5' aria-hidden='true' />
                Upgrade Plan
              </Button>
            </CardContent>
          </Card>

          <KpiCard
            title='Successful calls'
            value='639'
            delta='+14.2% this week'
            deltaTone='positive'
            icon={<CheckCircle2 className='size-4' />}
          />
          <KpiCard
            title='Failed calls'
            value='12'
            delta='-4.5% vs last week'
            deltaTone='positive'
            icon={<AlertTriangle className='size-4' />}
          />
          <KpiCard
            title='Total API Calls'
            value='2,295'
            delta='Last 30 days'
            icon={<Activity className='size-4' />}
          />
        </div>

        <Card className='min-w-0 gap-4 shadow-none'>
          <CardHeader className='flex flex-col gap-3 space-y-0 pb-0 sm:flex-row sm:items-center sm:justify-between'>
            <div>
              <CardTitle className='text-base font-semibold'>
                Workspace Keys
              </CardTitle>
              <CardDescription className='text-xs'>
                {keys.filter((k) => k.status === 'Active').length} active of{' '}
                {keys.length} total keys
              </CardDescription>
            </div>
            <div className='flex flex-wrap items-center gap-2'>
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='Search key, name...'
                aria-label='Search API keys'
                className='h-9 w-full sm:w-56'
              />
              <Select
                value={statusFilter}
                onValueChange={(v) => setStatusFilter(v as 'all' | KeyStatus)}
              >
                <SelectTrigger
                  className='h-9 w-full sm:w-36'
                  aria-label='Filter key status'
                >
                  <SelectValue placeholder='Status' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>All statuses</SelectItem>
                  <SelectItem value='Active'>Active</SelectItem>
                  <SelectItem value='Revoked'>Revoked</SelectItem>
                  <SelectItem value='Expired'>Expired</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>

          {selectedIds.length > 0 && (
            <div className='mx-6 flex flex-wrap items-center justify-between gap-2 rounded-md border bg-muted/40 px-3 py-2 text-xs'>
              <span className='font-medium'>
                {selectedIds.length} key(s) selected
              </span>
              <div className='flex items-center gap-2'>
                <Button
                  type='button'
                  size='sm'
                  variant='outline'
                  className='h-7 text-xs'
                  onClick={() => {
                    setKeys((prev) =>
                      prev.map((k) =>
                        selectedIds.includes(k.id)
                          ? { ...k, status: 'Revoked' }
                          : k
                      )
                    )
                    toast.info(`Revoked ${selectedIds.length} API key(s).`)
                    setSelectedIds([])
                  }}
                >
                  Revoke selected
                </Button>
                <Button
                  type='button'
                  size='sm'
                  variant='destructive'
                  className='h-7 text-xs'
                  onClick={() => {
                    setKeys((prev) =>
                      prev.filter((k) => !selectedIds.includes(k.id))
                    )
                    toast.info(`Deleted ${selectedIds.length} API key(s).`)
                    setSelectedIds([])
                  }}
                >
                  Delete selected
                </Button>
              </div>
            </div>
          )}

          <CardContent className='min-w-0 px-0'>
            {filtered.length === 0 ? (
              <div className='px-6 py-4'>
                <DataState
                  variant='filtered-empty'
                  title='No matching API keys'
                  description='Adjust your key search or status filter.'
                  actionLabel='Reset filters'
                  onAction={() => {
                    setQuery('')
                    setStatusFilter('all')
                  }}
                />
              </div>
            ) : (
              <div className='overflow-x-auto'>
                <Table>
                  <TableHeader>
                    <TableRow className='hover:bg-transparent'>
                      <TableHead className='w-10 ps-6'>
                        <Checkbox
                          aria-label='Select all API keys'
                          checked={allVisibleSelected}
                          onCheckedChange={(checked) =>
                            toggleAllVisible(Boolean(checked))
                          }
                        />
                      </TableHead>
                      <TableHead>
                        <Button
                          type='button'
                          variant='ghost'
                          size='sm'
                          className='-ms-2 h-8 gap-1 px-2 text-xs font-medium'
                          onClick={() => toggleSort('name')}
                        >
                          Name
                          <ArrowUpDown className='size-3.5' />
                        </Button>
                      </TableHead>
                      <TableHead>API Key</TableHead>
                      <TableHead>Last Used</TableHead>
                      <TableHead>
                        <Button
                          type='button'
                          variant='ghost'
                          size='sm'
                          className='-ms-2 h-8 gap-1 px-2 text-xs font-medium'
                          onClick={() => toggleSort('createdAt')}
                        >
                          Created At
                          <ArrowUpDown className='size-3.5' />
                        </Button>
                      </TableHead>
                      <TableHead>Expires At</TableHead>
                      <TableHead>
                        <Button
                          type='button'
                          variant='ghost'
                          size='sm'
                          className='-ms-2 h-8 gap-1 px-2 text-xs font-medium'
                          onClick={() => toggleSort('status')}
                        >
                          Status
                          <ArrowUpDown className='size-3.5' />
                        </Button>
                      </TableHead>
                      <TableHead className='w-12 pe-6 text-end'>
                        <span className='sr-only'>Actions</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pagedKeys.map((row) => (
                      <TableRow key={row.id}>
                        <TableCell className='ps-6'>
                          <Checkbox
                            aria-label={`Select ${row.name}`}
                            checked={selectedIds.includes(row.id)}
                            onCheckedChange={(checked) =>
                              toggleRow(row.id, Boolean(checked))
                            }
                          />
                        </TableCell>
                        <TableCell className='font-medium'>
                          {row.name}
                        </TableCell>
                        <TableCell>
                          <div className='flex items-center gap-2'>
                            <code className='rounded bg-muted px-2 py-0.5 font-mono text-xs'>
                              {row.maskedKey}
                            </code>
                            <Button
                              type='button'
                              variant='ghost'
                              size='icon'
                              className='size-7'
                              aria-label={`Copy API key ${row.name}`}
                              onClick={() => copyText(row.fullToken, row.name)}
                            >
                              <Copy className='size-3.5' aria-hidden='true' />
                            </Button>
                          </div>
                        </TableCell>
                        <TableCell className='text-muted-foreground tabular-nums'>
                          {row.lastUsed}
                        </TableCell>
                        <TableCell className='text-muted-foreground tabular-nums'>
                          {row.createdAt}
                        </TableCell>
                        <TableCell className='text-muted-foreground tabular-nums'>
                          {row.expiresAt}
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            label={row.status}
                            tone={STATUS_TONE[row.status]}
                          />
                        </TableCell>
                        <TableCell className='pe-6 text-end'>
                          <DropdownMenu modal={false}>
                            <DropdownMenuTrigger asChild>
                              <Button
                                type='button'
                                variant='ghost'
                                size='icon'
                                className='size-8'
                                aria-label={`Actions for ${row.name}`}
                              >
                                <Ellipsis
                                  className='size-4'
                                  aria-hidden='true'
                                />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align='end'>
                              <DropdownMenuItem
                                onSelect={() => {
                                  setRenameTarget(row)
                                  setRenameValue(row.name)
                                }}
                              >
                                <Pencil className='size-4' aria-hidden='true' />
                                Rename
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onSelect={() => {
                                  const next = generateDemoKey()
                                  setKeys((prev) =>
                                    prev.map((item) =>
                                      item.id === row.id
                                        ? {
                                            ...item,
                                            ...next,
                                            status: 'Active',
                                          }
                                        : item
                                    )
                                  )
                                  setRevealedToken({
                                    name: row.name,
                                    token: next.fullToken,
                                  })
                                  toast.success(
                                    `Regenerated key "${row.name}".`
                                  )
                                }}
                              >
                                <RefreshCw
                                  className='size-4'
                                  aria-hidden='true'
                                />
                                Regenerate Key
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onSelect={() => {
                                  const nextStatus: KeyStatus =
                                    row.status === 'Active'
                                      ? 'Revoked'
                                      : 'Active'
                                  setKeys((prev) =>
                                    prev.map((item) =>
                                      item.id === row.id
                                        ? { ...item, status: nextStatus }
                                        : item
                                    )
                                  )
                                  toast.info(
                                    `${row.name} marked ${nextStatus}.`
                                  )
                                }}
                              >
                                {row.status === 'Active' ? (
                                  <>
                                    <ShieldAlert
                                      className='size-4'
                                      aria-hidden='true'
                                    />
                                    Revoke
                                  </>
                                ) : (
                                  <>
                                    <ShieldCheck
                                      className='size-4'
                                      aria-hidden='true'
                                    />
                                    Enable
                                  </>
                                )}
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                variant='destructive'
                                onSelect={() => setDeleteTarget(row)}
                              >
                                <Trash2 className='size-4' aria-hidden='true' />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
            {filtered.length > 0 && (
              <div className='flex flex-wrap items-center justify-between gap-2 border-t px-6 py-3 text-xs text-muted-foreground'>
                <span className='tabular-nums'>
                  Showing {safePageIndex * pageSize + 1}–
                  {Math.min(filtered.length, (safePageIndex + 1) * pageSize)} of{' '}
                  {filtered.length}
                </span>
                <div className='flex items-center gap-1.5'>
                  <Button
                    type='button'
                    size='sm'
                    variant='outline'
                    disabled={safePageIndex === 0}
                    onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
                  >
                    Previous page
                  </Button>
                  <Button
                    type='button'
                    size='sm'
                    variant='outline'
                    disabled={safePageIndex >= totalPages - 1}
                    onClick={() =>
                      setPageIndex((p) => Math.min(totalPages - 1, p + 1))
                    }
                  >
                    Next page
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </Main>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className='sm:max-w-md'>
          <DialogHeader>
            <DialogTitle>Create New API Key</DialogTitle>
            <DialogDescription>
              Enter a name for your new API key. You can copy the token once
              generated.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreate} className='space-y-4'>
            <div className='space-y-2'>
              <Label htmlFor='new-api-key-name'>API key name</Label>
              <Input
                id='new-api-key-name'
                placeholder='e.g. Checkout Webhook Production'
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
                required
              />
            </div>
            <div className='space-y-2'>
              <Label>Expiration date (optional)</Label>
              <div>
                <DatePicker
                  selected={newKeyExpiry}
                  onSelect={setNewKeyExpiry}
                  placeholder='No expiration'
                  disableDate={(date) => date < new Date()}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setCreateOpen(false)}
              >
                Cancel
              </Button>
              <Button type='submit' disabled={!newKeyName.trim()}>
                Create Key
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(renameTarget)}
        onOpenChange={(open) => {
          if (!open) setRenameTarget(null)
        }}
      >
        <DialogContent className='sm:max-w-md'>
          <DialogHeader>
            <DialogTitle>Rename API key</DialogTitle>
            <DialogDescription>
              Update the label displayed in audit logs and integrations.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRenameSubmit} className='space-y-4'>
            <div className='space-y-2'>
              <Label htmlFor='rename-api-key-input'>Key name</Label>
              <Input
                id='rename-api-key-input'
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                required
              />
            </div>
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setRenameTarget(null)}
              >
                Cancel
              </Button>
              <Button type='submit'>Save name</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={upgradeOpen} onOpenChange={setUpgradeOpen}>
        <DialogContent className='sm:max-w-md'>
          <DialogHeader>
            <DialogTitle>Upgrade API quota</DialogTitle>
            <DialogDescription>
              Switch plan tier for higher request rate limits (demo).
            </DialogDescription>
          </DialogHeader>
          <div className='space-y-2.5'>
            {[
              { name: 'Developer Plan', rate: '10,000 req / min · Free' },
              { name: 'Scale Plan', rate: '100,000 req / min · $49/mo' },
              { name: 'Enterprise Plan', rate: 'Unlimited burst · Custom' },
            ].map((tier) => (
              <Button
                key={tier.name}
                type='button'
                variant={planName === tier.name ? 'default' : 'outline'}
                className='h-auto w-full justify-between px-4 py-3 text-start'
                onClick={() => {
                  setPlanName(tier.name)
                  setUpgradeOpen(false)
                  toast.success(`Switched API quota to ${tier.name}.`)
                }}
              >
                <span className='font-medium'>{tier.name}</span>
                <span className='text-xs opacity-80'>{tier.rate}</span>
              </Button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        destructive
        title='Delete API key?'
        desc={`Any integration using "${deleteTarget?.name ?? ''}" will stop authenticating immediately.`}
        confirmText='Delete key'
        handleConfirm={() => {
          if (!deleteTarget) return
          setKeys((prev) => prev.filter((k) => k.id !== deleteTarget.id))
          toast.info(`Deleted API key "${deleteTarget.name}".`)
          setDeleteTarget(null)
        }}
      />
    </>
  )
}
