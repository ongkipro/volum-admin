import { useMemo, useRef, useState } from 'react'
import { endOfDay, parseISO, startOfDay } from 'date-fns'
import {
  ArrowDownLeft,
  ArrowUpRight,
  CreditCard,
  DollarSign,
  Download,
  Plus,
  Receipt,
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
import { BarList } from '@/components/dashboard/bar-list'
import { ChartCard } from '@/components/dashboard/chart-card'
import { DateRangePicker } from '@/components/dashboard/date-range-picker'
import { KpiCard } from '@/components/dashboard/kpi-card'
import { PageHeader } from '@/components/dashboard/page-header'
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

export function FinanceDashboard() {
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined)
  const [balance, setBalance] = useState(284920)
  const [goalSaved, setGoalSaved] = useState(72500)
  const goalTarget = 100000
  const [txQuery, setTxQuery] = useState('')
  const [detailTopic, setDetailTopic] = useState<string | null>(null)
  const [wallets, setWallets] = useState([
    {
      id: 'w-1',
      label: 'Operating Visa',
      last4: '4242',
      limit: '$50,000 / mo',
    },
    {
      id: 'w-2',
      label: 'SaaS Spend Card',
      last4: '8819',
      limit: '$15,000 / mo',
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

  const savingSeries = useMemo(
    () =>
      FINANCE_SAVING_GOALS_SERIES.map((item, idx) =>
        idx === FINANCE_SAVING_GOALS_SERIES.length - 1
          ? { ...item, saved: goalSaved }
          : item
      ),
    [goalSaved]
  )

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

      <Main className='space-y-4'>
        <PageHeader
          title='Finance Dashboard'
          description='Cash reserve tracking, budget variance, saving goals, and corporate cards.'
          actions={
            <>
              <DateRangePicker value={dateRange} onChange={setDateRange} />
              <Button
                type='button'
                variant='outline'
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
            </>
          }
        />

        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
          <Card className='gap-3 shadow-none sm:col-span-2 xl:col-span-1'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-0'>
              <CardTitle className='text-sm font-medium'>
                Total Cash Balance
              </CardTitle>
              <DollarSign
                className='size-4 text-muted-foreground'
                aria-hidden='true'
              />
            </CardHeader>
            <CardContent className='space-y-3'>
              <div className='text-2xl font-bold tracking-tight tabular-nums'>
                ${balance.toLocaleString('en-US')}
              </div>
              <div className='flex gap-2'>
                <Button
                  type='button'
                  size='sm'
                  className='h-8 flex-1 gap-1'
                  onClick={() => setDialogMode('transfer')}
                >
                  <ArrowUpRight className='size-3.5' aria-hidden='true' />
                  Transfer
                </Button>
                <Button
                  type='button'
                  size='sm'
                  variant='outline'
                  className='h-8 flex-1 gap-1'
                  onClick={() => setDialogMode('request')}
                >
                  <ArrowDownLeft className='size-3.5' aria-hidden='true' />
                  Request
                </Button>
              </div>
            </CardContent>
          </Card>

          <KpiCard
            title='Net Profit (MTD)'
            value='$86,410'
            delta='+11.4% net margin improvement'
            deltaTone='positive'
            icon={<TrendingUp className='size-4' />}
          />
          <KpiCard
            title='Operating Expenses'
            value='$51,400'
            delta='$8,600 under monthly cap'
            deltaTone='positive'
            icon={<Receipt className='size-4' />}
          />
          <KpiCard
            title='Pending Invoices'
            value='$19,240'
            delta='4 invoices due within 7 days'
            deltaTone='neutral'
            icon={<CreditCard className='size-4' />}
          />
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <div className='min-w-0 lg:col-span-7'>
            <ChartCard
              title='Monthly Budget vs Actual Spend'
              description='6-month treasury operating expenditure comparison'
              caption='Grouped bar chart comparing planned budget versus actual spend from July to December'
              action={
                <Button
                  type='button'
                  size='sm'
                  variant='outline'
                  className='h-8 text-xs'
                  onClick={() => setDetailTopic('Monthly Budget Report')}
                >
                  View report
                </Button>
              }
            >
              <ResponsiveContainer width='100%' height={250}>
                <BarChart data={FINANCE_EXPENSES_SERIES}>
                  <CartesianGrid
                    vertical={false}
                    stroke='var(--border)'
                    strokeDasharray='3 3'
                  />
                  <XAxis
                    dataKey='month'
                    stroke='var(--muted-foreground)'
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke='var(--muted-foreground)'
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--popover)',
                      borderColor: 'var(--border)',
                      borderRadius: 'var(--radius)',
                      color: 'var(--popover-foreground)',
                    }}
                  />
                  <Bar
                    isAnimationActive={false}
                    dataKey='budget'
                    name='Budget'
                    fill='var(--chart-2)'
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    isAnimationActive={false}
                    dataKey='actual'
                    name='Actual'
                    fill='var(--chart-1)'
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className='min-w-0 lg:col-span-5'>
            <ChartCard
              title='Spending Summary'
              description='December cost allocation by center'
              caption='Donut chart showing December expenses broken down into Payroll, Cloud, Marketing, and Operations'
              action={
                <Button
                  type='button'
                  size='sm'
                  variant='outline'
                  className='h-8 text-xs'
                  onClick={() => setDetailTopic('Spending Allocation Report')}
                >
                  View report
                </Button>
              }
            >
              <div className='flex flex-col items-center gap-4 sm:flex-row'>
                <div className='h-[190px] w-full max-w-[190px]'>
                  <ResponsiveContainer width='100%' height={190}>
                    <PieChart>
                      <Pie
                        isAnimationActive={false}
                        data={FINANCE_SPENDING_PIE}
                        dataKey='value'
                        nameKey='name'
                        innerRadius={50}
                        outerRadius={76}
                        paddingAngle={3}
                      >
                        {FINANCE_SPENDING_PIE.map((item) => (
                          <Cell key={item.name} fill={item.fill} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--popover)',
                          borderColor: 'var(--border)',
                          borderRadius: 'var(--radius)',
                          color: 'var(--popover-foreground)',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <ul className='w-full space-y-2 text-xs'>
                  {FINANCE_SPENDING_PIE.map((item) => (
                    <li
                      key={item.name}
                      className='flex items-center justify-between gap-2'
                    >
                      <span className='flex items-center gap-2 text-muted-foreground'>
                        <span
                          className='size-2.5 rounded-full'
                          style={{ backgroundColor: item.fill }}
                          aria-hidden='true'
                        />
                        {item.name}
                      </span>
                      <span className='font-medium tabular-nums'>
                        ${item.value.toLocaleString('en-US')}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </ChartCard>
          </div>
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <Card className='min-w-0 shadow-none lg:col-span-4'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0'>
              <CardTitle className='text-base font-semibold'>
                Income Sources
              </CardTitle>
              <Button
                type='button'
                size='sm'
                variant='outline'
                className='h-8 text-xs'
                onClick={() => setDetailTopic('Revenue Mix Details')}
              >
                Details
              </Button>
            </CardHeader>
            <CardContent>
              <BarList items={FINANCE_INCOME_SOURCES} />
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none lg:col-span-4'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <div>
                <CardTitle className='text-base font-semibold'>
                  Saving Goal
                </CardTitle>
                <CardDescription className='text-xs'>
                  Emergency reserve trajectory toward $100k target
                </CardDescription>
              </div>
              <Button
                type='button'
                size='sm'
                variant='outline'
                className='h-8 text-xs'
                onClick={() => {
                  setGoalSaved((g) => Math.min(goalTarget, g + 2500))
                  toast.success('Allocated $2,500 to treasury reserve.')
                }}
              >
                +$2,500
              </Button>
            </CardHeader>
            <CardContent className='space-y-3'>
              <div className='flex items-center justify-between text-xs'>
                <span className='text-muted-foreground'>Current Reserve</span>
                <span className='font-semibold tabular-nums'>
                  ${goalSaved.toLocaleString('en-US')} / $
                  {goalTarget.toLocaleString('en-US')}
                </span>
              </div>
              <Progress
                value={Math.min(100, (goalSaved / goalTarget) * 100)}
                className='h-2'
              />
              <div className='h-[135px]'>
                <ResponsiveContainer width='100%' height={135}>
                  <BarChart data={savingSeries}>
                    <XAxis
                      dataKey='label'
                      stroke='var(--muted-foreground)'
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--popover)',
                        borderColor: 'var(--border)',
                        borderRadius: 'var(--radius)',
                        color: 'var(--popover-foreground)',
                      }}
                    />
                    <Bar
                      isAnimationActive={false}
                      dataKey='saved'
                      name='Saved Reserve'
                      fill='var(--chart-1)'
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none lg:col-span-4'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0'>
              <CardTitle className='text-base font-semibold'>
                My Wallet
              </CardTitle>
              <Button
                type='button'
                size='sm'
                variant='outline'
                onClick={() => setDialogMode('card')}
                className='h-8 gap-1'
              >
                <Plus className='size-3.5' aria-hidden='true' />
                Add new
              </Button>
            </CardHeader>
            <CardContent className='space-y-2.5'>
              {wallets.map((card) => (
                <button
                  key={card.id}
                  type='button'
                  onClick={() => setSelectedWallet(card.id)}
                  className={cn(
                    'flex w-full items-center justify-between rounded-lg border p-3.5 text-start transition-colors',
                    selectedWallet === card.id
                      ? 'border-primary bg-primary/5'
                      : 'hover:bg-muted/40'
                  )}
                >
                  <div>
                    <div className='text-sm font-semibold'>{card.label}</div>
                    <div className='text-xs text-muted-foreground'>
                      •••• {card.last4} · Cap {card.limit}
                    </div>
                  </div>
                  <CreditCard
                    className='size-5 text-muted-foreground'
                    aria-hidden='true'
                  />
                </button>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card className='min-w-0 shadow-none'>
          <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0'>
            <CardTitle className='text-base font-semibold'>
              Transactions
            </CardTitle>
            <div className='flex items-center gap-2'>
              <Input
                value={txQuery}
                onChange={(e) => setTxQuery(e.target.value)}
                placeholder='Search ledger...'
                aria-label='Search finance transactions'
                className='h-8 w-44 sm:w-56'
              />
              <Button
                type='button'
                size='sm'
                variant='outline'
                className='h-8 text-xs'
                onClick={() => setDetailTopic('Full Ledger Snapshot')}
              >
                View all
              </Button>
            </div>
          </CardHeader>
          <CardContent className='px-0'>
            {visibleTransactions.length === 0 ? (
              <div className='px-6 pb-4'>
                <DataState
                  variant='filtered-empty'
                  title='No matching transactions'
                  description='Adjust search text or selected date window.'
                  actionLabel='Reset filters'
                  onAction={() => {
                    setTxQuery('')
                    setDateRange(undefined)
                  }}
                />
              </div>
            ) : (
              <div className='overflow-x-auto'>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className='ps-6'>Description</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className='pe-6 text-end'>Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visibleTransactions.map((row) => (
                      <TableRow key={row.id}>
                        <TableCell className='ps-6 font-medium'>
                          {row.label}
                        </TableCell>
                        <TableCell className='text-muted-foreground'>
                          {row.category}
                        </TableCell>
                        <TableCell className='text-muted-foreground tabular-nums'>
                          {row.date}
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            label={row.status}
                            tone={
                              row.status === 'settled'
                                ? 'success'
                                : 'processing'
                            }
                          />
                        </TableCell>
                        <TableCell className='pe-6 text-end font-semibold tabular-nums'>
                          {row.amount}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        <Dialog
          open={Boolean(detailTopic)}
          onOpenChange={() => setDetailTopic(null)}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{detailTopic}</DialogTitle>
              <DialogDescription>
                {detailTopic === 'Monthly Budget Report' &&
                  'Planned budget allocation vs actual spend and variance per month.'}
                {detailTopic === 'Spending Allocation Report' &&
                  'December expenditure distribution across cost centers.'}
                {detailTopic === 'Revenue Mix Details' &&
                  'Revenue stream breakdown and relative portfolio share.'}
                {detailTopic === 'Full Ledger Snapshot' &&
                  'Complete ledger entries with settlement state and category.'}
              </DialogDescription>
            </DialogHeader>
            {detailTopic === 'Monthly Budget Report' && (
              <div className='space-y-2 text-xs'>
                {FINANCE_EXPENSES_SERIES.map((row) => {
                  const diff = row.budget - row.actual
                  return (
                    <div
                      key={row.month}
                      className='flex items-center justify-between rounded-md border px-3 py-2'
                    >
                      <span className='font-medium'>{row.month} 2026</span>
                      <span className='text-muted-foreground tabular-nums'>
                        Budget ${row.budget.toLocaleString('en-US')} vs Actual $
                        {row.actual.toLocaleString('en-US')} (
                        {diff >= 0 ? 'Under' : 'Over'} $
                        {Math.abs(diff).toLocaleString('en-US')})
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
            {detailTopic === 'Spending Allocation Report' && (
              <div className='space-y-2 text-xs'>
                {FINANCE_SPENDING_PIE.map((row) => {
                  const total = FINANCE_SPENDING_PIE.reduce(
                    (s, item) => s + item.value,
                    0
                  )
                  const pct = Math.round((row.value / Math.max(1, total)) * 100)
                  return (
                    <div
                      key={row.name}
                      className='flex items-center justify-between rounded-md border px-3 py-2'
                    >
                      <span className='flex items-center gap-2 font-medium'>
                        <span
                          className='size-2.5 rounded-full'
                          style={{ backgroundColor: row.fill }}
                          aria-hidden='true'
                        />
                        {row.name}
                      </span>
                      <span className='text-muted-foreground tabular-nums'>
                        ${row.value.toLocaleString('en-US')} ({pct}% of spend)
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
            {detailTopic === 'Revenue Mix Details' && (
              <div className='space-y-2.5 text-xs'>
                {FINANCE_INCOME_SOURCES.map((src) => (
                  <div
                    key={src.label}
                    className='space-y-1 rounded-md border px-3 py-2'
                  >
                    <div className='flex items-center justify-between'>
                      <span className='font-medium'>{src.label}</span>
                      <span className='font-semibold tabular-nums'>
                        {src.valueLabel}
                      </span>
                    </div>
                    <Progress value={src.percent} className='h-1.5' />
                  </div>
                ))}
              </div>
            )}
            {detailTopic === 'Full Ledger Snapshot' && (
              <div className='max-h-72 space-y-2 overflow-y-auto text-xs'>
                {FINANCE_LEDGER_TRANSACTIONS.map((tx) => (
                  <div
                    key={tx.id}
                    className='flex items-center justify-between gap-2 rounded-md border px-3 py-2'
                  >
                    <div className='min-w-0'>
                      <p className='truncate font-medium'>{tx.label}</p>
                      <p className='text-muted-foreground'>
                        {tx.category} · {tx.date}
                      </p>
                    </div>
                    <div className='flex shrink-0 items-center gap-2'>
                      <StatusBadge
                        label={tx.status}
                        tone={
                          tx.status === 'settled' ? 'success' : 'processing'
                        }
                      />
                      <span className='font-semibold tabular-nums'>
                        {tx.amount}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <DialogFooter>
              <Button type='button' onClick={() => setDetailTopic(null)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog
          open={dialogMode === 'transfer' || dialogMode === 'request'}
          onOpenChange={() => setDialogMode(null)}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {dialogMode === 'transfer'
                  ? 'Send treasury transfer (Demo)'
                  : 'Request incoming payment (Demo)'}
              </DialogTitle>
              <DialogDescription className='sr-only'>
                Simulate a balance transfer or payment request adjustment.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleMoneyAction} className='space-y-4'>
              <div className='space-y-1.5'>
                <Label htmlFor='finance-amount'>Amount (USD)</Label>
                <Input
                  id='finance-amount'
                  type='number'
                  min={1}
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
          onOpenChange={() => setDialogMode(null)}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Issue virtual corporate card</DialogTitle>
              <DialogDescription className='sr-only'>
                Add a named demo virtual card to the workspace wallet.
              </DialogDescription>
            </DialogHeader>
            <div className='space-y-2'>
              <Label htmlFor='virtual-card-label'>Card nickname</Label>
              <Input
                id='virtual-card-label'
                value={cardLabel}
                onChange={(e) => setCardLabel(e.target.value)}
                placeholder='e.g. Ads Spend Card'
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
              <Button
                type='button'
                onClick={() => {
                  if (!cardLabel.trim()) return
                  cardSeqRef.current += 13
                  const last4 = String(1000 + (cardSeqRef.current % 8999))
                  setWallets((prev) => [
                    ...prev,
                    {
                      id: `w-${Date.now()}`,
                      label: cardLabel.trim(),
                      last4,
                      limit: '$10,000 / mo',
                    },
                  ])
                  setCardLabel('')
                  setDialogMode(null)
                  toast.success('Issued new virtual card (demo).')
                }}
              >
                Issue card
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}
