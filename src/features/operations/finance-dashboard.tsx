import { useMemo, useRef, useState } from 'react'
import { endOfDay, parseISO, startOfDay } from 'date-fns'
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
  CreditCard,
  Download,
  Plus,
  Receipt,
  Search,
  TrendingUp,
} from 'lucide-react'
import { type DateRange } from 'react-day-picker'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { toast } from 'sonner'
import { downloadCsv } from '@/lib/csv'
import { cn } from '@/lib/utils'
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
import { Progress } from '@/components/ui/progress'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { DateRangePicker } from '@/components/dashboard/date-range-picker'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DataState } from '@/components/data-state'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  FINANCE_EXPENSES_SERIES,
  FINANCE_INCOME_SOURCES,
  FINANCE_LEDGER_TRANSACTIONS,
  FINANCE_SAVING_GOALS_SERIES,
  FINANCE_SPENDING_PIE,
} from './operations-data'

const TOOLTIP_STYLE = {
  backgroundColor: 'var(--popover)',
  borderColor: 'var(--border)',
  borderRadius: 'var(--radius)',
  color: 'var(--popover-foreground)',
}

const SPENDING_OPACITIES = [0.92, 0.68, 0.44, 0.22]

export function FinanceDashboard() {
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: new Date(2026, 10, 19),
    to: new Date(2026, 11, 16),
  })
  const [balance, setBalance] = useState(284920)
  const [goalSaved, setGoalSaved] = useState(72500)
  const goalTarget = 100000
  const [txQuery, setTxQuery] = useState('')
  const [detailTopic, setDetailTopic] = useState<string | null>(null)
  const [wallets, setWallets] = useState([
    {
      id: 'w-1',
      label: 'Credit Card',
      last4: '2368',
      balance: '$5,325.57',
    },
    {
      id: 'w-2',
      label: 'Digital Card',
      last4: '8819',
      balance: '$10,892.40',
    },
  ])
  const [selectedWallet, setSelectedWallet] = useState('w-1')
  const [dialogMode, setDialogMode] = useState<
    null | 'transfer' | 'request' | 'card'
  >(null)
  const [amountInput, setAmountInput] = useState('2500')
  const [cardLabel, setCardLabel] = useState('')
  const cardSeqRef = useRef(4800)

  const visibleTransactions = useMemo(() => {
    const q = txQuery.trim().toLowerCase()
    return FINANCE_LEDGER_TRANSACTIONS.filter((row) => {
      if (dateRange?.from) {
        const d = parseISO(row.date)
        const min = startOfDay(dateRange.from)
        const max = endOfDay(dateRange.to ?? dateRange.from)
        if (d < min || d > max) return false
      }
      return (
        !q ||
        row.label.toLowerCase().includes(q) ||
        row.category.toLowerCase().includes(q)
      )
    })
  }, [dateRange, txQuery])

  const handleMoneyAction = (e: React.FormEvent) => {
    e.preventDefault()
    const amt = Math.max(0, Number(amountInput) || 0)
    if (amt <= 0) return
    if (dialogMode === 'transfer') {
      setBalance((b) => Math.max(0, b - amt))
      toast.success(
        `Dispatched $${amt.toLocaleString('en-US')} transfer (demo).`
      )
    } else if (dialogMode === 'request') {
      setBalance((b) => b + amt)
      toast.success(
        `Logged $${amt.toLocaleString('en-US')} incoming request (demo).`
      )
    }
    setDialogMode(null)
  }

  return (
    <>
      <AppHeader />
      <Main className='space-y-5'>
        <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
          <h1 className='text-2xl font-bold tracking-tight'>
            Finance Dashboard
          </h1>
          <div className='flex flex-wrap items-center gap-2'>
            <DateRangePicker value={dateRange} onChange={setDateRange} />
            <Button
              type='button'
              size='sm'
              className='h-9 gap-1.5'
              onClick={() => {
                downloadCsv(
                  'volum-finance-ledger-demo.csv',
                  ['id', 'label', 'category', 'date', 'status', 'amount'],
                  visibleTransactions.map((t) => [
                    t.id,
                    t.label,
                    t.category,
                    t.date,
                    t.status,
                    t.amount,
                  ])
                )
                toast.success('Exported finance ledger report (CSV).')
              }}
            >
              <Download className='size-4' aria-hidden='true' />
              Export
            </Button>
          </div>
        </div>

        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
          <Card className='shadow-none'>
            <CardHeader className='pb-2'>
              <CardTitle className='text-sm font-medium text-muted-foreground'>
                My balance
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-3'>
              <div>
                <div className='text-2xl font-bold tracking-tight tabular-nums'>
                  ${balance.toLocaleString('en-US')}
                </div>
                <div className='text-xs font-medium text-emerald-600 dark:text-emerald-400'>
                  +12.5% vs last month
                </div>
              </div>
              <div className='flex gap-2'>
                <Button
                  type='button'
                  size='sm'
                  className='h-8 flex-1 gap-1 text-xs'
                  onClick={() => setDialogMode('transfer')}
                >
                  <ArrowUpRight className='size-3.5' aria-hidden='true' />
                  Transfer
                </Button>
                <Button
                  type='button'
                  size='sm'
                  variant='outline'
                  className='h-8 flex-1 gap-1 text-xs'
                  onClick={() => setDialogMode('request')}
                >
                  <ArrowDownLeft className='size-3.5' aria-hidden='true' />
                  Request
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className='shadow-none'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium text-muted-foreground'>
                Net profit
              </CardTitle>
              <TrendingUp
                className='size-4 text-muted-foreground'
                aria-hidden='true'
              />
            </CardHeader>
            <CardContent className='space-y-1.5'>
              <div className='text-2xl font-bold tracking-tight tabular-nums'>
                $86,410
              </div>
              <div className='text-xs font-medium text-emerald-600 dark:text-emerald-400'>
                +8.5% vs last month
              </div>
              <div className='pt-1 text-xs text-muted-foreground'>
                Margin <strong className='text-foreground'>42.1%</strong> of
                total income
              </div>
            </CardContent>
          </Card>

          <Card className='shadow-none'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium text-muted-foreground'>
                Expenses
              </CardTitle>
              <Receipt
                className='size-4 text-muted-foreground'
                aria-hidden='true'
              />
            </CardHeader>
            <CardContent className='space-y-1.5'>
              <div className='text-2xl font-bold tracking-tight tabular-nums'>
                $51,400
              </div>
              <div className='text-xs font-medium text-emerald-600 dark:text-emerald-400'>
                -5.5% vs last month
              </div>
              <div className='pt-1 text-xs text-muted-foreground'>
                Budget <strong className='text-foreground'>$60,000</strong> ·
                86% used
              </div>
            </CardContent>
          </Card>

          <Card className='shadow-none'>
            <CardHeader className='pb-2'>
              <CardTitle className='text-sm font-medium text-muted-foreground'>
                Pending invoices
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-2'>
              <div className='text-2xl font-bold tracking-tight tabular-nums'>
                $19,240
              </div>
              <div className='text-xs font-medium text-rose-600 dark:text-rose-400'>
                4 invoices due within 7 days
              </div>
              <div className='flex h-6 items-end gap-1 pt-1' aria-hidden='true'>
                {[30, 55, 42, 75, 48, 88, 62, 70, 38, 65, 92, 54].map(
                  (h, i) => (
                    <span
                      key={i}
                      className='flex-1 rounded-xs bg-muted-foreground/30'
                      style={{ height: `${h}%` }}
                    />
                  )
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className='grid gap-4 xl:grid-cols-3'>
          <Card className='min-w-0 shadow-none'>
            <CardHeader className='flex flex-row flex-wrap items-start justify-between gap-2 space-y-0 pb-2'>
              <div>
                <CardTitle className='text-base font-semibold'>
                  Income Sources
                </CardTitle>
                <CardDescription className='text-xs'>
                  Total income this month
                </CardDescription>
              </div>
              <Button
                type='button'
                size='sm'
                variant='outline'
                className='h-8 gap-1 text-xs'
                onClick={() => setDetailTopic('Income Sources Breakdown')}
              >
                Details
                <ChevronRight className='size-3.5' aria-hidden='true' />
              </Button>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div>
                <div className='text-2xl font-bold tabular-nums'>$229,300</div>
                <div className='text-xs font-medium text-emerald-600 dark:text-emerald-400'>
                  +15.5% vs last month
                </div>
              </div>
              <div className='flex h-2 w-full gap-1 overflow-hidden rounded-full'>
                <span
                  className='rounded-full bg-foreground'
                  style={{ width: '56%' }}
                />
                <span
                  className='rounded-full bg-foreground/55'
                  style={{ width: '28%' }}
                />
                <span
                  className='rounded-full bg-foreground/30'
                  style={{ width: '11%' }}
                />
                <span
                  className='rounded-full bg-muted'
                  style={{ width: '5%' }}
                />
              </div>
              <div className='space-y-2.5 text-xs'>
                {FINANCE_INCOME_SOURCES.map((src, idx) => (
                  <div
                    key={src.label}
                    className='flex items-center justify-between'
                  >
                    <span className='inline-flex items-center gap-2'>
                      <span
                        className={cn(
                          'size-2 rounded-full',
                          [
                            'bg-foreground',
                            'bg-foreground/60',
                            'bg-foreground/35',
                            'bg-foreground/15',
                          ][idx % 4]
                        )}
                        aria-hidden='true'
                      />
                      {src.label}
                    </span>
                    <span className='font-semibold tabular-nums'>
                      {src.valueLabel}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none'>
            <CardHeader className='flex flex-row flex-wrap items-start justify-between gap-2 space-y-0 pb-2'>
              <div>
                <CardTitle className='text-base font-semibold'>
                  Monthly Expenses
                </CardTitle>
                <CardDescription className='text-xs'>
                  Last 6 months
                </CardDescription>
              </div>
              <Button
                type='button'
                size='sm'
                variant='outline'
                className='h-8 text-xs'
                onClick={() => setDetailTopic('Monthly Budget Report')}
              >
                View report
              </Button>
            </CardHeader>
            <CardContent className='space-y-3'>
              <div>
                <div className='text-2xl font-bold tabular-nums'>$51,400</div>
                <div className='text-xs font-medium text-emerald-600 dark:text-emerald-400'>
                  -4.6% vs previous month
                </div>
              </div>
              <ResponsiveContainer width='100%' height={200}>
                <BarChart data={FINANCE_EXPENSES_SERIES}>
                  <CartesianGrid
                    vertical={false}
                    stroke='var(--border)'
                    strokeDasharray='3 3'
                  />
                  <XAxis
                    dataKey='month'
                    interval={0}
                    stroke='var(--muted-foreground)'
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis hide />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar
                    isAnimationActive={false}
                    dataKey='actual'
                    name='Actual'
                    radius={[6, 6, 0, 0]}
                    maxBarSize={28}
                  >
                    {FINANCE_EXPENSES_SERIES.map((item, idx) => (
                      <Cell
                        key={item.month}
                        fill={
                          idx === FINANCE_EXPENSES_SERIES.length - 1
                            ? 'var(--foreground)'
                            : 'var(--muted-foreground)'
                        }
                        fillOpacity={
                          idx === FINANCE_EXPENSES_SERIES.length - 1 ? 1 : 0.25
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none'>
            <CardHeader className='flex flex-row flex-wrap items-start justify-between gap-2 space-y-0 pb-2'>
              <div>
                <CardTitle className='text-base font-semibold'>
                  Spending Summary
                </CardTitle>
                <CardDescription className='text-xs'>
                  Expenses by category this month
                </CardDescription>
              </div>
              <Button
                type='button'
                size='sm'
                variant='outline'
                className='h-8 text-xs'
                onClick={() => setDetailTopic('Spending Allocation Report')}
              >
                View report
              </Button>
            </CardHeader>
            <CardContent className='space-y-4'>
              <div className='relative mx-auto h-36 w-full max-w-48'>
                <ResponsiveContainer width='100%' height='100%'>
                  <PieChart>
                    <Pie
                      data={FINANCE_SPENDING_PIE}
                      dataKey='value'
                      nameKey='name'
                      startAngle={210}
                      endAngle={-30}
                      cy='65%'
                      innerRadius={48}
                      outerRadius={68}
                      paddingAngle={3}
                      isAnimationActive={false}
                    >
                      {FINANCE_SPENDING_PIE.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill='var(--foreground)'
                          fillOpacity={SPENDING_OPACITIES[idx % 4]}
                        />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                  </PieChart>
                </ResponsiveContainer>
                <div className='pointer-events-none absolute inset-x-0 bottom-3 text-center'>
                  <div className='text-lg font-bold tabular-nums'>$51,400</div>
                  <div className='text-xs text-muted-foreground'>spent</div>
                </div>
              </div>
              <div className='space-y-2 border-t pt-3 text-xs'>
                {FINANCE_SPENDING_PIE.map((seg, idx) => (
                  <div
                    key={seg.name}
                    className='flex items-center justify-between'
                  >
                    <span className='inline-flex items-center gap-2'>
                      <span
                        className={cn(
                          'size-2 rounded-full',
                          [
                            'bg-foreground',
                            'bg-foreground/70',
                            'bg-foreground/45',
                            'bg-foreground/20',
                          ][idx % 4]
                        )}
                        aria-hidden='true'
                      />
                      {seg.name}
                    </span>
                    <span className='font-semibold tabular-nums'>
                      ${seg.value.toLocaleString('en-US')}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className='grid gap-4 xl:grid-cols-12'>
          <Card className='min-w-0 overflow-hidden py-0 shadow-none xl:col-span-7'>
            <div className='flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between'>
              <div>
                <h2 className='text-base font-semibold'>Transactions</h2>
                <p className='text-xs text-muted-foreground'>
                  Latest treasury activity this month
                </p>
              </div>
              <div className='flex flex-wrap items-center gap-2'>
                <div className='relative w-48 sm:w-56'>
                  <Search
                    className='pointer-events-none absolute start-2.5 top-2.5 size-4 text-muted-foreground'
                    aria-hidden='true'
                  />
                  <Input
                    value={txQuery}
                    onChange={(e) => setTxQuery(e.target.value)}
                    placeholder='Filter ledger...'
                    aria-label='Search finance transactions'
                    className='h-9 ps-8 text-sm'
                  />
                </div>
                <Button
                  type='button'
                  size='sm'
                  variant='outline'
                  className='h-9 text-xs'
                  onClick={() => setDetailTopic('Full Ledger Snapshot')}
                >
                  View all
                </Button>
              </div>
            </div>

            {visibleTransactions.length === 0 ? (
              <div className='border-t p-6'>
                <DataState
                  variant='filtered-empty'
                  title='No matching transactions'
                  description='Reset filters to inspect settled and pending movements.'
                  actionLabel='Reset filters'
                  onAction={() => {
                    setTxQuery('')
                    setDateRange(undefined)
                  }}
                />
              </div>
            ) : (
              <div className='overflow-x-auto border-t'>
                <Table>
                  <TableHeader className='bg-muted/30'>
                    <TableRow>
                      <TableHead className='ps-5'>Transaction</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className='pe-5 text-end'>Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visibleTransactions.map((tx) => (
                      <TableRow key={tx.id}>
                        <TableCell className='ps-5'>
                          <div className='font-medium'>{tx.label}</div>
                          <div className='text-xs text-muted-foreground'>
                            {tx.category}
                          </div>
                        </TableCell>
                        <TableCell className='text-muted-foreground tabular-nums'>
                          {tx.date}
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            label={tx.status}
                            tone={
                              tx.status === 'settled' ? 'success' : 'processing'
                            }
                          />
                        </TableCell>
                        <TableCell
                          className={cn(
                            'pe-5 text-end font-semibold tabular-nums',
                            tx.amount.startsWith('+') &&
                              'text-emerald-600 dark:text-emerald-400'
                          )}
                        >
                          {tx.amount}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </Card>

          <div className='min-w-0 space-y-4 xl:col-span-5'>
            <Card className='shadow-none'>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-3'>
                <div>
                  <CardTitle className='text-base font-semibold'>
                    Saving Goals
                  </CardTitle>
                  <CardDescription className='text-xs'>
                    Reserve runway target
                  </CardDescription>
                </div>
                <Button
                  type='button'
                  size='sm'
                  variant='outline'
                  className='h-8 text-xs'
                  onClick={() => {
                    setGoalSaved((prev) => Math.min(goalTarget, prev + 2500))
                    toast.success('Allocated +$2,500 to emergency reserve.')
                  }}
                >
                  + $2.5k top-up
                </Button>
              </CardHeader>
              <CardContent className='space-y-3'>
                <div className='flex items-baseline justify-between'>
                  <span className='text-2xl font-bold tabular-nums'>
                    ${goalSaved.toLocaleString('en-US')}
                  </span>
                  <span className='text-xs text-muted-foreground tabular-nums'>
                    Target ${goalTarget.toLocaleString('en-US')} (
                    {Math.round((goalSaved / goalTarget) * 100)}%)
                  </span>
                </div>
                <Progress
                  value={Math.min(
                    100,
                    Math.round((goalSaved / goalTarget) * 100)
                  )}
                  className='h-2'
                />
                <div className='grid grid-cols-6 gap-2 pt-1 text-center text-xs text-muted-foreground'>
                  {FINANCE_SAVING_GOALS_SERIES.map((pt) => (
                    <div key={pt.label}>
                      <div className='font-medium text-foreground tabular-nums'>
                        ${Math.round(pt.saved / 1000)}k
                      </div>
                      <div>{pt.label}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className='shadow-none'>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-3'>
                <div>
                  <CardTitle className='text-base font-semibold'>
                    My Wallet
                  </CardTitle>
                  <CardDescription className='text-xs'>
                    {wallets.length} active corporate cards
                  </CardDescription>
                </div>
                <Button
                  type='button'
                  size='sm'
                  variant='outline'
                  className='h-8 gap-1 text-xs'
                  onClick={() => setDialogMode('card')}
                >
                  <Plus className='size-3.5' aria-hidden='true' />
                  Add new
                </Button>
              </CardHeader>
              <CardContent className='space-y-4'>
                <div className='grid gap-3 sm:grid-cols-2'>
                  {wallets.map((w) => (
                    <button
                      key={w.id}
                      type='button'
                      onClick={() => setSelectedWallet(w.id)}
                      className={cn(
                        'flex flex-col justify-between rounded-xl border p-4 text-start transition-colors',
                        selectedWallet === w.id
                          ? 'border-foreground bg-foreground text-background'
                          : 'bg-muted/30 text-foreground hover:bg-muted/50'
                      )}
                    >
                      <div className='space-y-1'>
                        <div className='text-xs font-medium opacity-80'>
                          {w.label}
                        </div>
                        <div className='font-mono text-xs tabular-nums opacity-75'>
                          •••• •••• {w.last4}
                        </div>
                      </div>
                      <div className='mt-4 flex items-end justify-between'>
                        <div>
                          <div className='text-xs opacity-75'>Balance</div>
                          <div className='text-base font-bold tabular-nums'>
                            {w.balance}
                          </div>
                        </div>
                        <CreditCard className='size-4 opacity-80' />
                      </div>
                    </button>
                  ))}
                </div>
                <div className='space-y-1.5 border-t pt-3 text-xs'>
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground'>
                      Monthly spending limit
                    </span>
                    <span className='font-semibold tabular-nums'>
                      $16,217 of $30,000 · 54%
                    </span>
                  </div>
                  <Progress value={54} className='h-1.5' />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </Main>

      <Dialog
        open={dialogMode === 'transfer' || dialogMode === 'request'}
        onOpenChange={(open) => {
          if (!open) setDialogMode(null)
        }}
      >
        <DialogContent className='sm:max-w-sm'>
          <DialogHeader>
            <DialogTitle>
              {dialogMode === 'transfer'
                ? 'Initiate Treasury Transfer'
                : 'Request Capital Inflow'}
            </DialogTitle>
            <DialogDescription>
              Updates total balance for demo walkthroughs.
            </DialogDescription>
          </DialogHeader>
          <form className='space-y-4' onSubmit={handleMoneyAction}>
            <div className='space-y-1.5'>
              <Label htmlFor='fin-amt'>Amount (USD)</Label>
              <Input
                id='fin-amt'
                type='number'
                min='100'
                step='100'
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                required
              />
            </div>
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setDialogMode(null)}
              >
                Cancel
              </Button>
              <Button type='submit'>Confirm</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={dialogMode === 'card'}
        onOpenChange={(open) => {
          if (!open) setDialogMode(null)
        }}
      >
        <DialogContent className='sm:max-w-sm'>
          <DialogHeader>
            <DialogTitle>Issue Virtual Card</DialogTitle>
            <DialogDescription>
              Provision a scoped team spending card in My Wallet.
            </DialogDescription>
          </DialogHeader>
          <form
            className='space-y-4'
            onSubmit={(e) => {
              e.preventDefault()
              if (!cardLabel.trim()) return
              const nextLast4 = String(cardSeqRef.current)
              cardSeqRef.current += 17
              setWallets((prev) => [
                ...prev,
                {
                  id: `w-${prev.length + 1}`,
                  label: cardLabel.trim(),
                  last4: nextLast4,
                  balance: '$8,000.00',
                },
              ])
              setCardLabel('')
              setDialogMode(null)
              toast.success('Issued new virtual card (demo).')
            }}
          >
            <div className='space-y-1.5'>
              <Label htmlFor='fin-card-name'>Card label</Label>
              <Input
                id='fin-card-name'
                value={cardLabel}
                onChange={(e) => setCardLabel(e.target.value)}
                placeholder='Ad Spend Card'
                required
              />
            </div>
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setDialogMode(null)}
              >
                Cancel
              </Button>
              <Button type='submit' disabled={!cardLabel.trim()}>
                Create card
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(detailTopic)}
        onOpenChange={(open) => {
          if (!open) setDetailTopic(null)
        }}
      >
        <DialogContent>
          {detailTopic && (
            <>
              <DialogHeader>
                <DialogTitle>{detailTopic}</DialogTitle>
                <DialogDescription>
                  Interactive summary snapshot for current fiscal window.
                </DialogDescription>
              </DialogHeader>
              {detailTopic === 'Full Ledger Snapshot' ? (
                <div className='divide-y text-xs'>
                  {FINANCE_LEDGER_TRANSACTIONS.map((t) => (
                    <div
                      key={t.id}
                      className='flex items-center justify-between py-2'
                    >
                      <span>{t.label}</span>
                      <span className='font-semibold tabular-nums'>
                        {t.amount}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className='divide-y text-xs'>
                  {FINANCE_SPENDING_PIE.map((item) => (
                    <div
                      key={item.name}
                      className='flex items-center justify-between py-2'
                    >
                      <span>{item.name}</span>
                      <span className='font-semibold tabular-nums'>
                        ${item.value.toLocaleString('en-US')} (
                        {Math.round((item.value / 51400) * 100)}% of spend)
                      </span>
                    </div>
                  ))}
                </div>
              )}
              <DialogFooter>
                <Button
                  type='button'
                  variant='outline'
                  onClick={() => setDetailTopic(null)}
                >
                  Close
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
