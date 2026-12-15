import { useState } from 'react'
import {
  Clock,
  DollarSign,
  Download,
  Landmark,
  Plus,
  Wallet,
} from 'lucide-react'
import { toast } from 'sonner'
import { downloadCsv } from '@/lib/csv'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { KpiCard } from '@/components/dashboard/kpi-card'
import { PageHeader } from '@/components/dashboard/page-header'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import { INITIAL_PAYOUT_HISTORY } from './affiliate-data'

type PayoutHistoryItem = (typeof INITIAL_PAYOUT_HISTORY)[number]

export function AffiliatePayouts() {
  const [available, setAvailable] = useState(4820.4)
  const [defaultMethod, setDefaultMethod] = useState('wise')
  const [methods, setMethods] = useState([
    { id: 'wise', name: 'Wise USD ••8812', note: 'Instant clearing · $0 fee' },
    { id: 'ach', name: 'ACH Bank ••4019', note: '1-2 business days' },
    { id: 'paypal', name: 'PayPal · demo@volum.dev', note: 'Standard 1% fee' },
  ])
  const [history, setHistory] = useState(INITIAL_PAYOUT_HISTORY)
  const [payoutOpen, setPayoutOpen] = useState(false)
  const [methodOpen, setMethodOpen] = useState(false)
  const [receipt, setReceipt] = useState<PayoutHistoryItem | null>(null)
  const [withdrawAmount, setWithdrawAmount] = useState('1500')
  const [methodName, setMethodName] = useState('')
  const [methodNote, setMethodNote] = useState('2-3 business days')

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault()
    const amt = Number(withdrawAmount) || 0
    if (amt <= 0 || amt > available) {
      toast.error('Enter an amount up to your available balance.')
      return
    }
    const chosen = methods.find((m) => m.id === defaultMethod) ?? methods[0]
    setAvailable((b) => Number((b - amt).toFixed(2)))
    setHistory((prev) => [
      {
        id: `PAY-${Math.floor(400 + Math.random() * 500)}`,
        date: '2026-12-15',
        method: chosen.name,
        amount: amt,
        status: 'paid',
      },
      ...prev,
    ])
    setPayoutOpen(false)
    toast.success(
      `Scheduled $${amt.toFixed(2)} payout to ${chosen.name} (demo).`
    )
  }

  const handleAddMethod = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = methodName.trim()
    if (!clean) return
    const nextId = `m-${Date.now()}`
    setMethods((prev) => [
      ...prev,
      { id: nextId, name: clean, note: methodNote.trim() || 'Standard rail' },
    ])
    setDefaultMethod(nextId)
    setMethodName('')
    setMethodOpen(false)
    toast.success(`Added payout rail ${clean} (demo).`)
  }

  return (
    <>
      <AppHeader />

      <Main className='space-y-4'>
        <PageHeader
          title='Affiliate Payouts'
          description='Available earnings balance, preferred withdrawal rails, and payout receipts.'
          actions={
            <Button
              type='button'
              onClick={() => setPayoutOpen(true)}
              className='h-9'
            >
              Request payout
            </Button>
          }
        />

        <div className='grid gap-4 md:grid-cols-3'>
          <KpiCard
            title='Available balance'
            value={`$${available.toLocaleString('en-US', {
              minimumFractionDigits: 2,
            })}`}
            delta='Cleared & ready'
            deltaTone='positive'
            icon={<Wallet className='size-4' />}
          />
          <KpiCard
            title='Pending'
            value='$1,240.00'
            delta='14-day attribution hold'
            deltaTone='neutral'
            icon={<Clock className='size-4' />}
          />
          <KpiCard
            title='Lifetime paid'
            value='$28,450.75'
            delta='Across 19 monthly settlements'
            deltaTone='positive'
            icon={<DollarSign className='size-4' />}
          />
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <Card className='min-w-0 shadow-none lg:col-span-5'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0'>
              <CardTitle className='text-base font-semibold'>
                Payout Methods
              </CardTitle>
              <Button
                type='button'
                size='sm'
                variant='outline'
                onClick={() => setMethodOpen(true)}
                className='h-8 gap-1 text-xs'
              >
                <Plus className='size-3.5' aria-hidden='true' />
                Add method
              </Button>
            </CardHeader>
            <CardContent className='space-y-2.5'>
              {methods.map((m) => (
                <button
                  key={m.id}
                  type='button'
                  onClick={() => {
                    setDefaultMethod(m.id)
                    toast.success(`Default payout set to ${m.name}.`)
                  }}
                  className={cn(
                    'flex w-full items-center justify-between rounded-lg border p-3.5 text-start transition-colors',
                    defaultMethod === m.id
                      ? 'border-primary bg-primary/5'
                      : 'hover:bg-muted/40'
                  )}
                >
                  <div>
                    <div className='text-sm font-medium'>{m.name}</div>
                    <div className='text-xs text-muted-foreground'>
                      {m.note}
                    </div>
                  </div>
                  <Landmark
                    className='size-4 text-muted-foreground'
                    aria-hidden='true'
                  />
                </button>
              ))}
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none lg:col-span-7'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Payout History
              </CardTitle>
            </CardHeader>
            <CardContent className='px-0'>
              <div className='overflow-x-auto'>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className='ps-6'>Payout</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Method</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className='pe-6 text-end'>Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {history.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className='ps-6 font-medium'>
                          <button
                            type='button'
                            onClick={() => setReceipt(item)}
                            className='text-primary hover:underline'
                          >
                            {item.id}
                          </button>
                        </TableCell>
                        <TableCell className='tabular-nums'>
                          {item.date}
                        </TableCell>
                        <TableCell className='text-muted-foreground'>
                          {item.method}
                        </TableCell>
                        <TableCell>
                          <StatusBadge label={item.status} tone='success' />
                        </TableCell>
                        <TableCell className='pe-6 text-end font-semibold tabular-nums'>
                          ${item.amount.toFixed(2)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>

        <Dialog open={methodOpen} onOpenChange={setMethodOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add payout method</DialogTitle>
              <DialogDescription>
                Register a bank wire, Wise USD vault, or wallet destination.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddMethod} className='space-y-3'>
              <div className='space-y-1.5'>
                <Label htmlFor='payout-method-name'>Account / Rail name</Label>
                <Input
                  id='payout-method-name'
                  value={methodName}
                  onChange={(e) => setMethodName(e.target.value)}
                  placeholder='Mercury Business Checking ••9912'
                  required
                />
              </div>
              <div className='space-y-1.5'>
                <Label htmlFor='payout-method-note'>
                  Settlement speed note
                </Label>
                <Input
                  id='payout-method-note'
                  value={methodNote}
                  onChange={(e) => setMethodNote(e.target.value)}
                />
              </div>
              <DialogFooter>
                <Button
                  type='button'
                  variant='outline'
                  onClick={() => setMethodOpen(false)}
                >
                  Cancel
                </Button>
                <Button type='submit'>Save method</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <Sheet open={Boolean(receipt)} onOpenChange={() => setReceipt(null)}>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Payout receipt {receipt?.id}</SheetTitle>
              <SheetDescription>
                Settlement statement for affiliate disbursement.
              </SheetDescription>
            </SheetHeader>
            {receipt && (
              <div className='mt-6 space-y-4 text-xs'>
                <dl className='space-y-2.5'>
                  <div className='flex justify-between border-b pb-2'>
                    <dt className='text-muted-foreground'>Settlement date</dt>
                    <dd className='tabular-nums'>{receipt.date}</dd>
                  </div>
                  <div className='flex justify-between border-b pb-2'>
                    <dt className='text-muted-foreground'>Destination rail</dt>
                    <dd className='font-medium'>{receipt.method}</dd>
                  </div>
                  <div className='flex justify-between border-b pb-2'>
                    <dt className='text-muted-foreground'>
                      Amount transferred
                    </dt>
                    <dd className='font-semibold tabular-nums'>
                      ${receipt.amount.toFixed(2)} USD
                    </dd>
                  </div>
                </dl>
                <Button
                  type='button'
                  size='sm'
                  variant='outline'
                  className='w-full gap-1.5'
                  onClick={() => {
                    downloadCsv(
                      `volum-receipt-${receipt.id}.csv`,
                      ['id', 'date', 'method', 'amount_usd', 'status'],
                      [
                        [
                          receipt.id,
                          receipt.date,
                          receipt.method,
                          receipt.amount,
                          receipt.status,
                        ],
                      ]
                    )
                    toast.success(`Downloaded receipt ${receipt.id}.`)
                  }}
                >
                  <Download className='size-3.5' aria-hidden='true' />
                  Download statement CSV
                </Button>
              </div>
            )}
          </SheetContent>
        </Sheet>

        <Dialog open={payoutOpen} onOpenChange={setPayoutOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Request affiliate payout (Demo)</DialogTitle>
              <DialogDescription>
                Maximum withdrawable balance: ${available.toFixed(2)}.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleWithdraw} className='space-y-4'>
              <div className='space-y-1.5'>
                <Label htmlFor='payout-amount'>Withdrawal amount (USD)</Label>
                <Input
                  id='payout-amount'
                  type='number'
                  step='0.01'
                  min={1}
                  max={available}
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  required
                />
              </div>
              <DialogFooter>
                <Button
                  type='button'
                  variant='outline'
                  onClick={() => setPayoutOpen(false)}
                >
                  Cancel
                </Button>
                <Button type='submit'>Confirm payout</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}
