import { useState } from 'react'
import {
  Check,
  CreditCard,
  Download,
  Ellipsis,
  Plus,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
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
import { ConfirmDialog } from '@/components/confirm-dialog'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { SettingsCard, SettingsRow } from '@/components/settings/settings-card'

type PlanId = 'basic' | 'pro' | 'enterprise'

type PlanOption = {
  id: PlanId
  name: string
  price: string
  storageLimitGb: number
  description: string
}

const PLANS: PlanOption[] = [
  {
    id: 'basic',
    name: 'Basic plan',
    price: '$19.00',
    storageLimitGb: 15,
    description: 'Essential features for solo builders.',
  },
  {
    id: 'pro',
    name: 'Pro plan',
    price: '$59.90',
    storageLimitGb: 50,
    description: 'Advanced analytics and shared workspaces.',
  },
  {
    id: 'enterprise',
    name: 'Enterprise plan',
    price: '$149.00',
    storageLimitGb: 250,
    description: 'Custom roles, SSO, and dedicated support.',
  },
]

type SavedMethod = {
  id: string
  brand: string
  last4: string
  expiry: string
  isDefault: boolean
}

type InvoiceItem = {
  id: string
  date: string
  description: string
  status: 'paid' | 'pending'
  amount: string
}

const INITIAL_METHODS: SavedMethod[] = [
  {
    id: 'pm-1',
    brand: 'Visa',
    last4: '0392',
    expiry: '08/2028',
    isDefault: true,
  },
  {
    id: 'pm-2',
    brand: 'Mastercard',
    last4: '8461',
    expiry: '11/2027',
    isDefault: false,
  },
]

const INITIAL_INVOICES: InvoiceItem[] = [
  {
    id: 'INV-2026-0112',
    date: 'Nov 21, 2026',
    description: 'Extra storage, 100 GB',
    status: 'pending',
    amount: '$9.90',
  },
  {
    id: 'INV-2026-0108',
    date: 'Nov 01, 2026',
    description: 'Pro plan, monthly',
    status: 'paid',
    amount: '$59.90',
  },
  {
    id: 'INV-2026-0097',
    date: 'Oct 01, 2026',
    description: 'Pro plan, monthly',
    status: 'paid',
    amount: '$59.90',
  },
  {
    id: 'INV-2026-0091',
    date: 'Sep 01, 2026',
    description: 'Pro plan, monthly',
    status: 'paid',
    amount: '$59.90',
  },
  {
    id: 'INV-2026-0084',
    date: 'Aug 01, 2026',
    description: 'Pro plan, monthly',
    status: 'paid',
    amount: '$59.90',
  },
]

export function SettingsBilling() {
  const [activePlanId, setActivePlanId] = useState<PlanId>('pro')
  const [planCancelled, setPlanCancelled] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [changePlanOpen, setChangePlanOpen] = useState(false)

  const [methods, setMethods] = useState<SavedMethod[]>(INITIAL_METHODS)
  const [addMethodOpen, setAddMethodOpen] = useState(false)
  const [newBrand, setNewBrand] = useState('')
  const [newLast4, setNewLast4] = useState('')
  const [newExpiry, setNewExpiry] = useState('')

  const [invoices, setInvoices] = useState<InvoiceItem[]>(INITIAL_INVOICES)

  const currentPlan = PLANS.find((p) => p.id === activePlanId) ?? PLANS[1]
  const usedStorageGb = 12.4
  const storagePct = Math.min(
    100,
    Math.round((usedStorageGb / currentPlan.storageLimitGb) * 100)
  )

  const handleAddMethod = (e: React.FormEvent) => {
    e.preventDefault()
    const brand = newBrand.trim() || 'Visa'
    const last4 = newLast4.replace(/\D/g, '').slice(-4)
    const expiry = newExpiry.trim() || '12/2029'
    if (last4.length < 4) {
      toast.error('Enter the last 4 digits of your card.')
      return
    }
    setMethods((prev) => [
      ...prev,
      {
        id: `pm-${Date.now()}`,
        brand,
        last4,
        expiry,
        isDefault: prev.length === 0,
      },
    ])
    setNewBrand('')
    setNewLast4('')
    setNewExpiry('')
    setAddMethodOpen(false)
    toast.success(`Added ${brand} ending in ${last4}.`)
  }

  return (
    <div className='space-y-6'>
      <SettingsCard
        title='Current plan'
        description={
          planCancelled
            ? `${currentPlan.name} scheduled to cancel at cycle end.`
            : `${currentPlan.name}, billed monthly.`
        }
        showFooter={false}
        headerAction={
          <div className='flex items-center gap-2'>
            <Button
              type='button'
              variant='outline'
              size='sm'
              disabled={planCancelled}
              onClick={() => setCancelOpen(true)}
            >
              Cancel plan
            </Button>
            <Button
              type='button'
              size='sm'
              onClick={() => setChangePlanOpen(true)}
            >
              Change plan
            </Button>
          </div>
        }
      >
        <SettingsRow
          label='Monthly rate'
          description='Next billing cycle renews on Dec 01, 2026.'
        >
          <div className='flex items-baseline gap-2'>
            <span className='text-2xl font-bold tabular-nums'>
              {currentPlan.price}
            </span>
            <span className='text-xs text-muted-foreground'>/ month</span>
            {planCancelled && (
              <Badge variant='destructive' className='ms-2'>
                Cancelled
              </Badge>
            )}
          </div>
        </SettingsRow>
        <SettingsRow
          label='Storage quota'
          description={`${usedStorageGb} GB used of ${currentPlan.storageLimitGb} GB (${storagePct}%).`}
        >
          <Progress value={storagePct} className='mt-1 max-w-sm' />
        </SettingsRow>
      </SettingsCard>

      <SettingsCard
        title='Payment methods'
        description='Cards on file. Only the last four digits are stored.'
        showFooter={false}
        headerAction={
          <Button
            type='button'
            variant='outline'
            size='sm'
            className='gap-1.5'
            onClick={() => setAddMethodOpen(true)}
          >
            <Plus className='size-3.5' aria-hidden='true' />
            Add method
          </Button>
        }
      >
        {methods.map((method) => (
          <div
            key={method.id}
            className='flex items-center justify-between gap-4 px-6 py-4'
          >
            <div className='flex items-center gap-3'>
              <div className='flex size-9 items-center justify-center rounded-md border bg-muted/40'>
                <CreditCard className='size-4' aria-hidden='true' />
              </div>
              <div>
                <div className='flex items-center gap-2 text-sm font-medium'>
                  <span>
                    {method.brand} ending in {method.last4}
                  </span>
                  {method.isDefault && (
                    <Badge variant='secondary' className='text-[11px]'>
                      Default
                    </Badge>
                  )}
                </div>
                <p className='text-xs text-muted-foreground'>
                  Expires {method.expiry}
                </p>
              </div>
            </div>
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <Button
                  type='button'
                  variant='ghost'
                  size='icon'
                  className='size-8'
                  aria-label={`Actions for ${method.brand} ending in ${method.last4}`}
                >
                  <Ellipsis className='size-4' aria-hidden='true' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end'>
                <DropdownMenuItem
                  disabled={method.isDefault}
                  onSelect={() => {
                    setMethods((prev) =>
                      prev.map((m) => ({
                        ...m,
                        isDefault: m.id === method.id,
                      }))
                    )
                    toast.success(
                      `${method.brand} •••• ${method.last4} set as default.`
                    )
                  }}
                >
                  <Check className='size-4' aria-hidden='true' />
                  Set as default
                </DropdownMenuItem>
                <DropdownMenuItem
                  className='text-destructive focus:text-destructive'
                  disabled={methods.length === 1}
                  onSelect={() => {
                    setMethods((prev) => prev.filter((m) => m.id !== method.id))
                    toast.info(`Removed ${method.brand} •••• ${method.last4}.`)
                  }}
                >
                  <Trash2 className='size-4' aria-hidden='true' />
                  Remove
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ))}
      </SettingsCard>

      <SettingsCard
        title='Invoices'
        description='Your billing history for the last 4 months.'
        showFooter={false}
      >
        <div className='overflow-x-auto'>
          <Table>
            <TableHeader>
              <TableRow className='hover:bg-transparent'>
                <TableHead className='ps-6'>Invoice</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className='text-end'>Amount</TableHead>
                <TableHead className='pe-6 text-end'>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map((inv) => (
                <TableRow key={inv.id}>
                  <TableCell className='ps-6 font-medium tabular-nums'>
                    {inv.id}
                  </TableCell>
                  <TableCell className='text-muted-foreground'>
                    {inv.date}
                  </TableCell>
                  <TableCell>{inv.description}</TableCell>
                  <TableCell>
                    <StatusBadge
                      label={inv.status}
                      tone={inv.status === 'paid' ? 'success' : 'warning'}
                    />
                  </TableCell>
                  <TableCell className='text-end font-medium tabular-nums'>
                    {inv.amount}
                  </TableCell>
                  <TableCell className='pe-6 text-end'>
                    <div className='flex items-center justify-end gap-1.5'>
                      {inv.status === 'pending' && (
                        <Button
                          type='button'
                          size='sm'
                          className='h-7 px-2.5 text-xs'
                          onClick={() => {
                            setInvoices((prev) =>
                              prev.map((row) =>
                                row.id === inv.id
                                  ? { ...row, status: 'paid' }
                                  : row
                              )
                            )
                            toast.success(`Paid invoice ${inv.id}.`)
                          }}
                        >
                          Pay now
                        </Button>
                      )}
                      <Button
                        type='button'
                        variant='ghost'
                        size='icon'
                        className='size-8'
                        aria-label={`Download ${inv.id}`}
                        onClick={() =>
                          toast.success(`Downloaded ${inv.id} PDF (demo).`)
                        }
                      >
                        <Download className='size-4' aria-hidden='true' />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </SettingsCard>

      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        destructive
        title='Cancel subscription?'
        desc='Your Pro features remain active until the end of the current billing period.'
        confirmText='Cancel plan'
        handleConfirm={() => {
          setPlanCancelled(true)
          setCancelOpen(false)
          toast.info('Subscription scheduled for cancellation.')
        }}
      />

      <Dialog open={changePlanOpen} onOpenChange={setChangePlanOpen}>
        <DialogContent className='sm:max-w-lg'>
          <DialogHeader>
            <DialogTitle>Change plan</DialogTitle>
            <DialogDescription>
              Select a workspace tier for your team.
            </DialogDescription>
          </DialogHeader>
          <div className='space-y-3'>
            {PLANS.map((plan) => {
              const selected = plan.id === activePlanId
              return (
                <button
                  key={plan.id}
                  type='button'
                  onClick={() => {
                    setActivePlanId(plan.id)
                    setPlanCancelled(false)
                    setChangePlanOpen(false)
                    toast.success(`Switched to ${plan.name}.`)
                  }}
                  className={cn(
                    'flex w-full items-center justify-between rounded-lg border p-4 text-start transition-colors',
                    selected
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:bg-accent/60'
                  )}
                >
                  <div>
                    <p className='text-sm font-semibold'>{plan.name}</p>
                    <p className='text-xs text-muted-foreground'>
                      {plan.description}
                    </p>
                  </div>
                  <div className='text-end'>
                    <p className='text-base font-bold tabular-nums'>
                      {plan.price}
                    </p>
                    <p className='text-xs text-muted-foreground'>/ month</p>
                  </div>
                </button>
              )
            })}
          </div>
          <DialogFooter>
            <Button
              type='button'
              variant='outline'
              onClick={() => setChangePlanOpen(false)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={addMethodOpen} onOpenChange={setAddMethodOpen}>
        <DialogContent className='sm:max-w-md'>
          <DialogHeader>
            <DialogTitle>Add payment method</DialogTitle>
            <DialogDescription>
              Save a card for upcoming invoices (demo state only).
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddMethod} className='space-y-4'>
            <div className='space-y-2'>
              <Label htmlFor='billing-card-brand'>Card brand</Label>
              <Input
                id='billing-card-brand'
                placeholder='Visa'
                value={newBrand}
                onChange={(e) => setNewBrand(e.target.value)}
              />
            </div>
            <div className='grid grid-cols-2 gap-3'>
              <div className='space-y-2'>
                <Label htmlFor='billing-card-last4'>Last 4 digits</Label>
                <Input
                  id='billing-card-last4'
                  placeholder='4242'
                  maxLength={4}
                  value={newLast4}
                  onChange={(e) => setNewLast4(e.target.value)}
                  required
                />
              </div>
              <div className='space-y-2'>
                <Label htmlFor='billing-card-expiry'>Expiry (MM/YYYY)</Label>
                <Input
                  id='billing-card-expiry'
                  placeholder='09/2029'
                  value={newExpiry}
                  onChange={(e) => setNewExpiry(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setAddMethodOpen(false)}
              >
                Cancel
              </Button>
              <Button type='submit'>Save card</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
