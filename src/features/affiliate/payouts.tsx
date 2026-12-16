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
import { StatusBadge } from '@/components/dashboard/status-badge'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import { INITIAL_PAYOUT_HISTORY, PAYOUT_UNLOCK_WINDOWS } from './affiliate-data'

type PayoutHistoryItem = (typeof INITIAL_PAYOUT_HISTORY)[number]

export function AffiliatePayouts() {
  const [available, setAvailable] = useState(4820.4)
  const [defaultMethod, setDefaultMethod] = useState('wise')
  const [methods, setMethods] = useState([
    { id: 'wise', name: 'Wise USD ••8812', note: 'hello@volum.dev' },
    { id: 'ach', name: 'ACH Bank ••4019', note: 'Account ending 4019' },
    { id: 'paypal', name: 'PayPal', note: 'hello@volum.dev' },
  ])
  const [history, setHistory] = useState(INITIAL_PAYOUT_HISTORY)
  const [payoutOpen, setPayoutOpen] = useState(false)
  const [methodOpen, setMethodOpen] = useState(false)
  const [receipt, setReceipt] = useState<PayoutHistoryItem | null>(null)
  const [withdrawAmount, setWithdrawAmount] = useState('1500')
  const [methodName, setMethodName] = useState('')
  const [methodNote, setMethodNote] = useState('2-3 business days')

  const activeMethod = methods.find((m) => m.id === defaultMethod) ?? methods[0]

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault()
    const amt = Number(withdrawAmount) || 0
    if (amt <= 0 || amt > available) {
      toast.error('Enter an amount up to your available balance.')
      return
    }
    setAvailable((b) => Number((b - amt).toFixed(2)))
    setHistory((prev) => [
      {
        id: `PAY-${Math.floor(400 + Math.random() * 500)}`,
        date: '2026-12-15',
        period: 'Dec 1 to Dec 15',
        conversions: 58,
        method: activeMethod.name,
        methodDetail: activeMethod.note,
        amount: amt,
        status: 'paid',
      },
      ...prev,
    ])
    setPayoutOpen(false)
    toast.success(
      `Scheduled $${amt.toFixed(2)} payout to ${activeMethod.name} (demo).`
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
        <div>
          <h1 className='text-2xl font-bold tracking-tight'>Payouts</h1>
          <p className='text-xs text-muted-foreground'>
            Your balance, upcoming unlock windows, and where settled commission
            is disbursed.
          </p>
        </div>

        <div className='grid gap-4 lg:grid-cols-3'>
          <Card className='shadow-none'>
            <CardHeader className='flex flex-row items-start justify-between space-y-0 pb-2'>
              <div>
                <CardTitle className='text-base font-semibold'>
                  Available balance
                </CardTitle>
                <CardDescription className='text-xs'>
                  Approved and ready to withdraw
                </CardDescription>
              </div>
              <Button
                type='button'
                size='sm'
                onClick={() => setPayoutOpen(true)}
                className='h-8'
              >
                Request payout
              </Button>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div>
                <div className='text-3xl font-bold tracking-tight tabular-nums'>
                  $
                  {available.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                  })}
                </div>
                <p className='mt-1 text-xs text-muted-foreground'>
                  Withdraw any amount from $50, or wait for the monthly run.
                </p>
              </div>
              <div className='space-y-2 border-t pt-3 text-xs'>
                <div className='flex items-center justify-between gap-2'>
                  <span className='text-muted-foreground'>Payout method</span>
                  <span className='font-medium'>{activeMethod.name}</span>
                </div>
                <div className='flex items-center justify-between gap-2'>
                  <span className='text-muted-foreground'>Processing</span>
                  <span className='font-medium'>Nothing in progress</span>
                </div>
                <div className='flex items-center justify-between gap-2'>
                  <span className='text-muted-foreground'>Last payout</span>
                  <span className='font-medium tabular-nums'>
                    ${history[0]?.amount.toFixed(2)} on {history[0]?.date}
                  </span>
                </div>
                <div className='flex items-center justify-between gap-2'>
                  <span className='text-muted-foreground'>Arrival time</span>
                  <span className='font-medium'>1 to 2 business days</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className='shadow-none'>
            <CardHeader className='flex flex-row items-start justify-between space-y-0 pb-2'>
              <div>
                <CardTitle className='text-base font-semibold'>
                  Pending
                </CardTitle>
                <CardDescription className='text-xs'>
                  Inside the 30-day return window
                </CardDescription>
              </div>
              <Clock
                className='size-4 text-muted-foreground'
                aria-hidden='true'
              />
            </CardHeader>
            <CardContent className='space-y-4'>
              <div>
                <div className='text-3xl font-bold tracking-tight tabular-nums'>
                  $1,240.00
                </div>
                <p className='mt-1 text-xs text-muted-foreground'>
                  Cleared 30 days after order completion if not returned.
                </p>
              </div>
              <div className='space-y-2.5 border-t pt-3 text-xs'>
                {PAYOUT_UNLOCK_WINDOWS.map((row) => (
                  <div key={row.window} className='space-y-1'>
                    <div className='flex items-center justify-between'>
                      <span className='text-muted-foreground'>
                        {row.window}
                      </span>
                      <span className='font-semibold tabular-nums'>
                        {row.amount}
                      </span>
                    </div>
                    <div className='h-1.5 w-full overflow-hidden rounded-full bg-muted'>
                      <div
                        className='h-full rounded-full bg-foreground'
                        style={{ width: `${row.progress}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className='shadow-none'>
            <CardHeader className='flex flex-row items-start justify-between space-y-0 pb-2'>
              <div>
                <CardTitle className='text-base font-semibold'>
                  Lifetime paid
                </CardTitle>
                <CardDescription className='text-xs'>
                  Paid out since Aug 1, 2025
                </CardDescription>
              </div>
              <DollarSign
                className='size-4 text-muted-foreground'
                aria-hidden='true'
              />
            </CardHeader>
            <CardContent className='space-y-4'>
              <div>
                <div className='text-3xl font-bold tracking-tight tabular-nums'>
                  $28,450.75
                </div>
                <p className='mt-1 text-xs text-muted-foreground'>
                  Approved balance settles automatically on the 1st of each
                  month.
                </p>
              </div>
              <div className='space-y-2 border-t pt-3 text-xs'>
                <div className='flex items-center justify-between'>
                  <span className='text-muted-foreground'>Payouts</span>
                  <span className='font-semibold tabular-nums'>19</span>
                </div>
                <div className='flex items-center justify-between'>
                  <span className='text-muted-foreground'>Average payout</span>
                  <span className='font-semibold tabular-nums'>$1,497.41</span>
                </div>
                <div className='flex items-center justify-between'>
                  <span className='text-muted-foreground'>
                    Next automatic payout
                  </span>
                  <span className='font-semibold'>Jan 1, 2027</span>
                </div>
                <div className='flex items-center justify-between'>
                  <span className='text-muted-foreground'>
                    Estimated amount
                  </span>
                  <span className='font-semibold tabular-nums'>
                    $
                    {(available + 615).toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                    })}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <Card className='min-w-0 shadow-none lg:col-span-8'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Payout history
              </CardTitle>
              <CardDescription className='text-xs'>
                Every payout statement and the verified conversions it covered.
              </CardDescription>
            </CardHeader>
            <CardContent className='px-0'>
              <div className='overflow-x-auto border-t'>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className='ps-6'>Payout</TableHead>
                      <TableHead>Period</TableHead>
                      <TableHead className='text-end'>Conversions</TableHead>
                      <TableHead>Method</TableHead>
                      <TableHead className='text-end'>Amount</TableHead>
                      <TableHead className='pe-6'>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {history.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className='ps-6 font-medium'>
                          <button
                            type='button'
                            onClick={() => setReceipt(item)}
                            className='font-medium text-foreground hover:underline'
                          >
                            {item.id}
                          </button>
                          <div className='text-xs text-muted-foreground tabular-nums'>
                            {item.date}
                          </div>
                        </TableCell>
                        <TableCell className='text-muted-foreground'>
                          {item.period}
                        </TableCell>
                        <TableCell className='text-end tabular-nums'>
                          {item.conversions}
                        </TableCell>
                        <TableCell>
                          <div className='font-medium'>{item.method}</div>
                          <div className='text-xs text-muted-foreground'>
                            {item.methodDetail}
                          </div>
                        </TableCell>
                        <TableCell className='text-end font-semibold tabular-nums'>
                          ${item.amount.toFixed(2)}
                        </TableCell>
                        <TableCell className='pe-6'>
                          <StatusBadge label='Paid' tone='success' />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none lg:col-span-4'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-3'>
              <div>
                <CardTitle className='text-base font-semibold'>
                  Payout methods
                </CardTitle>
                <CardDescription className='text-xs'>
                  Where your payouts are sent
                </CardDescription>
              </div>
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
            <CardContent className='space-y-3'>
              {methods.map((m) => {
                const isDefault = defaultMethod === m.id
                return (
                  <button
                    key={m.id}
                    type='button'
                    onClick={() => {
                      setDefaultMethod(m.id)
                      toast.success(`Default payout set to ${m.name}.`)
                    }}
                    className={cn(
                      'flex w-full items-center justify-between rounded-lg border p-3 text-start transition-colors',
                      isDefault
                        ? 'border-foreground bg-muted/40'
                        : 'hover:bg-muted/30'
                    )}
                  >
                    <div className='flex items-center gap-3'>
                      <span className='flex size-8 items-center justify-center rounded-md border bg-card'>
                        {m.id === 'wise' ? (
                          <Wallet className='size-4' aria-hidden='true' />
                        ) : (
                          <Landmark className='size-4' aria-hidden='true' />
                        )}
                      </span>
                      <div>
                        <div className='flex items-center gap-2 text-sm font-medium'>
                          <span>{m.name}</span>
                          {isDefault && (
                            <Badge variant='secondary' className='text-xs'>
                              Default
                            </Badge>
                          )}
                        </div>
                        <div className='text-xs text-muted-foreground'>
                          {m.note}
                        </div>
                      </div>
                    </div>
                  </button>
                )
              })}

              <div className='rounded-lg border bg-muted/30 p-3 text-xs text-muted-foreground'>
                <div className='font-medium text-foreground'>
                  Commission clearing schedule
                </div>
                <p className='mt-1'>
                  Commission stays pending for 30 days while orders can be
                  returned, then becomes approved for withdrawal or the 1st of
                  month run.
                </p>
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
              <div className='mt-6 space-y-3 text-sm'>
                <div className='rounded-lg border p-3'>
                  <div className='text-xs text-muted-foreground'>Amount</div>
                  <div className='text-xl font-bold tabular-nums'>
                    ${receipt.amount.toFixed(2)}
                  </div>
                </div>
                <div className='rounded-lg border p-3 text-xs'>
                  <div className='text-muted-foreground'>Settlement date</div>
                  <div className='mt-0.5 font-medium tabular-nums'>
                    {receipt.date}
                  </div>
                </div>
                <div className='rounded-lg border p-3 text-xs'>
                  <div className='text-muted-foreground'>Rail</div>
                  <div className='mt-0.5 font-medium'>{receipt.method}</div>
                </div>
                <Button
                  type='button'
                  variant='outline'
                  className='w-full gap-1.5'
                  onClick={() => {
                    downloadCsv(
                      `volum-payout-${receipt.id}.csv`,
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
                    toast.success(`Downloaded receipt ${receipt.id} (CSV).`)
                  }}
                >
                  <Download className='size-4' aria-hidden='true' />
                  Download receipt
                </Button>
              </div>
            )}
          </SheetContent>
        </Sheet>

        <Dialog open={payoutOpen} onOpenChange={setPayoutOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Request affiliate payout</DialogTitle>
              <DialogDescription>
                Simulated withdrawal to your selected default settlement rail.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleWithdraw} className='space-y-4'>
              <div className='space-y-1.5'>
                <Label htmlFor='aff-payout-amt'>Amount (USD)</Label>
                <Input
                  id='aff-payout-amt'
                  type='number'
                  min='1'
                  max={Math.floor(available)}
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
                <Button type='submit'>Confirm withdrawal</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}
