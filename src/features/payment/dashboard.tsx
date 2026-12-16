import { useMemo, useRef, useState } from 'react'
import { format } from 'date-fns'
import { Link } from '@tanstack/react-router'
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  BellPlus,
  ChevronRight,
  Plus,
  RefreshCw,
  X,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { toast } from 'sonner'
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  CURRENCY_BALANCES,
  type CurrencyCode,
  FX_HISTORY,
  FX_RATES,
  FX_RANGE_DELTAS,
  type FxRangeKey,
  INITIAL_TRANSACTIONS,
  type PaymentTransaction,
  formatPaymentDate,
} from './payment-data'

const TX_STATUS_DISPLAY: Record<PaymentTransaction['status'], string> = {
  settled: 'Completed',
  processing: 'Pending',
  scheduled: 'Scheduled',
  failed: 'Failed',
}

const CURRENCY_META: Record<CurrencyCode, { flag: string; label: string }> = {
  USD: { flag: '🇺🇸', label: 'US Dollar' },
  EUR: { flag: '🇪🇺', label: 'Euro' },
  GBP: { flag: '🇬🇧', label: 'British Pound' },
}

const TOOLTIP_STYLE = {
  backgroundColor: 'var(--popover)',
  borderColor: 'var(--border)',
  borderRadius: 'var(--radius)',
  color: 'var(--popover-foreground)',
  fontSize: '12px',
}

export function PaymentDashboard() {
  const [bannerVisible, setBannerVisible] = useState(true)
  const [balances, setBalances] = useState(CURRENCY_BALANCES)
  const [txTab, setTxTab] = useState<'latest' | 'upcoming'>('latest')
  const [fxRange, setFxRange] = useState<FxRangeKey>('30D')
  const [fromCurr, setFromCurr] = useState<CurrencyCode>('EUR')
  const [toCurr, setToCurr] = useState<CurrencyCode>('USD')
  const [amountInput, setAmountInput] = useState('2500')
  const [convertOpen, setConvertOpen] = useState(false)
  const [alertOpen, setAlertOpen] = useState(false)
  const [targetRate, setTargetRate] = useState('1.1000')
  const [alertError, setAlertError] = useState('')
  const [rateAlerts, setRateAlerts] = useState<
    { id: string; pair: string; target: string }[]
  >([])
  const alertSeqRef = useRef(1)
  const [refreshStep, setRefreshStep] = useState(0)
  const [lastUpdated, setLastUpdated] = useState('11:08 AM')
  const [fundDialogOpen, setFundDialogOpen] = useState(false)
  const [fundCurrency, setFundCurrency] = useState<CurrencyCode>('USD')
  const [fundAmount, setFundAmount] = useState('1000')

  const totalUsdEquivalent = useMemo(
    () =>
      balances.reduce(
        (sum, acc) => sum + acc.balance * FX_RATES[acc.code].USD,
        0
      ),
    [balances]
  )

  const numericAmount = Math.max(0, Number(amountInput) || 0)
  const refreshDeltas = [0, 0.0004, -0.0002, 0.0006]
  const baseSpotRate = FX_RATES[fromCurr][toCurr]
  const spotRate =
    fromCurr === toCurr
      ? 1
      : Number(
          (
            baseSpotRate + refreshDeltas[refreshStep % refreshDeltas.length]
          ).toFixed(4)
        )
  const convertedValue = numericAmount * spotRate
  const fxDelta = FX_RANGE_DELTAS[fxRange]

  const fxSeries = FX_HISTORY[fxRange].map((pt) => ({
    ...pt,
    rate: Number(((pt.rate / FX_RATES.EUR.USD) * spotRate).toFixed(4)),
  }))

  const visibleTx = useMemo(
    () => INITIAL_TRANSACTIONS.filter((t) => t.category === txTab).slice(0, 7),
    [txTab]
  )

  const swapCurrencies = () => {
    setFromCurr(toCurr)
    setToCurr(fromCurr)
  }

  const handleConvert = (e: React.FormEvent) => {
    e.preventDefault()
    if (numericAmount <= 0 || fromCurr === toCurr) return
    setBalances((prev) =>
      prev.map((acc) => {
        if (acc.code === fromCurr) {
          return { ...acc, balance: Math.max(0, acc.balance - numericAmount) }
        }
        if (acc.code === toCurr) {
          return { ...acc, balance: acc.balance + convertedValue }
        }
        return acc
      })
    )
    setConvertOpen(false)
    toast.success(
      `Converted ${numericAmount.toLocaleString('en-US')} ${fromCurr} → ${convertedValue.toFixed(2)} ${toCurr} at ${spotRate.toFixed(4)} (demo).`
    )
  }

  return (
    <>
      <AppHeader />

      <Main className='space-y-5'>
        <div className='flex flex-wrap items-start justify-between gap-3'>
          <div className='space-y-1'>
            <h1 className='text-xl font-bold tracking-tight sm:text-2xl'>
              Balances
            </h1>
            <p className='text-sm text-muted-foreground'>
              Total funds across all balances:{' '}
              <span className='font-semibold text-foreground tabular-nums'>
                {totalUsdEquivalent.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{' '}
                USD
              </span>
            </p>
          </div>
          <Button
            type='button'
            onClick={() => setFundDialogOpen(true)}
            className='h-9 gap-1.5'
          >
            <Plus className='size-4' aria-hidden='true' />
            Add funds
          </Button>
        </div>

        <div className='grid items-start gap-5 lg:grid-cols-12'>
          <div className='min-w-0 space-y-4 lg:col-span-8'>
            {bannerVisible && (
              <div
                role='status'
                className='flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3'
              >
                <div className='flex min-w-0 flex-1 items-center gap-2.5'>
                  <AlertCircle
                    className='size-4 shrink-0 text-amber-500'
                    aria-hidden='true'
                  />
                  <p className='text-sm text-foreground'>
                    You have information to submit in the{' '}
                    <span className='font-semibold'>verification center.</span>
                  </p>
                </div>
                <div className='flex shrink-0 items-center gap-1.5'>
                  <Button
                    type='button'
                    size='sm'
                    variant='outline'
                    className='h-8 text-xs'
                    onClick={() => {
                      toast.success(
                        'Verification packet submitted for treasury review (demo).'
                      )
                      setBannerVisible(false)
                    }}
                  >
                    Submit now
                  </Button>
                  <Button
                    type='button'
                    size='icon'
                    variant='ghost'
                    aria-label='Dismiss verification notice'
                    className='size-8 text-muted-foreground hover:text-foreground'
                    onClick={() => setBannerVisible(false)}
                  >
                    <X className='size-4' aria-hidden='true' />
                  </Button>
                </div>
              </div>
            )}

            <div className='grid gap-4 sm:grid-cols-3'>
              {balances.map((acc) => (
                <Card key={acc.code} className='gap-2 py-5 shadow-none'>
                  <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-0'>
                    <CardTitle className='text-sm font-medium text-muted-foreground'>
                      {acc.shortLabel}
                    </CardTitle>
                    <span
                      className='text-lg leading-none select-none'
                      aria-hidden='true'
                    >
                      {acc.flag}
                    </span>
                  </CardHeader>
                  <CardContent className='space-y-1'>
                    <div className='flex flex-wrap items-baseline gap-1.5'>
                      <span className='text-2xl font-bold tracking-tight tabular-nums'>
                        {acc.balance.toLocaleString('en-US', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                      <span className='text-xs font-medium text-muted-foreground'>
                        {acc.code}
                      </span>
                    </div>
                    <p className='text-xs text-muted-foreground'>
                      {acc.balance > 0 ? acc.statusNote : 'No funds yet'}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card className='min-w-0 gap-0 overflow-hidden py-0 shadow-none'>
              <div className='flex flex-wrap items-start justify-between gap-2 px-5 pt-5 pb-3'>
                <div className='space-y-0.5'>
                  <CardTitle className='text-base font-semibold'>
                    Transactions
                  </CardTitle>
                  <CardDescription className='text-xs'>
                    Updated every few minutes
                  </CardDescription>
                </div>
                <Button
                  asChild
                  size='sm'
                  variant='outline'
                  className='h-8 gap-1 text-xs'
                >
                  <Link to='/dashboards/payment/transactions'>
                    View all
                    <ChevronRight className='size-3.5' aria-hidden='true' />
                  </Link>
                </Button>
              </div>

              <div
                role='tablist'
                aria-label='Transaction schedule view'
                className='flex items-center gap-6 border-b px-5'
              >
                {(['latest', 'upcoming'] as const).map((tabKey) => {
                  const active = txTab === tabKey
                  return (
                    <button
                      key={tabKey}
                      type='button'
                      role='tab'
                      aria-selected={active}
                      onClick={() => setTxTab(tabKey)}
                      className={cn(
                        '-mb-px border-b-2 pb-2.5 text-sm font-medium capitalize transition-colors',
                        active
                          ? 'border-foreground text-foreground'
                          : 'border-transparent text-muted-foreground hover:text-foreground'
                      )}
                    >
                      {tabKey === 'latest' ? 'Latest' : 'Upcoming'}
                    </button>
                  )
                })}
              </div>

              <div className='divide-y px-5 py-2'>
                {visibleTx.map((tx) => (
                  <div
                    key={tx.id}
                    className='flex items-center justify-between gap-3 py-3'
                  >
                    <div className='flex min-w-0 items-center gap-3'>
                      <span
                        aria-hidden='true'
                        className='flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground'
                      >
                        {tx.direction === 'in' ? (
                          <ArrowDownLeft className='size-4' />
                        ) : (
                          <ArrowUpRight className='size-4' />
                        )}
                      </span>
                      <div className='min-w-0'>
                        <p className='truncate text-sm font-medium'>
                          {tx.counterparty}
                        </p>
                        <p className='text-xs text-muted-foreground'>
                          {TX_STATUS_DISPLAY[tx.status]} ·{' '}
                          {formatPaymentDate(tx.date)}
                        </p>
                      </div>
                    </div>

                    <span
                      className={cn(
                        'shrink-0 text-end text-sm font-semibold whitespace-nowrap tabular-nums',
                        tx.direction === 'in'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-foreground'
                      )}
                    >
                      {tx.direction === 'in' ? '+' : '-'}
                      {tx.amount.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}{' '}
                      {tx.currency}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <Card className='min-w-0 gap-4 py-5 shadow-none lg:col-span-4'>
            <CardHeader className='flex flex-row items-start justify-between space-y-0 px-5 pb-0'>
              <div className='space-y-0.5'>
                <CardTitle className='text-base font-semibold'>
                  Exchange rates
                </CardTitle>
                <CardDescription className='text-xs'>
                  Last updated {lastUpdated}
                </CardDescription>
              </div>
              <Button
                type='button'
                size='icon'
                variant='ghost'
                aria-label='Refresh rates'
                className='size-8 text-muted-foreground hover:text-foreground'
                onClick={() => {
                  setRefreshStep((s) => s + 1)
                  setLastUpdated(format(new Date(), 'h:mm a'))
                  toast.info('Spot rates refreshed.')
                }}
              >
                <RefreshCw className='size-4' aria-hidden='true' />
              </Button>
            </CardHeader>

            <CardContent className='space-y-4 px-5'>
              <div className='flex items-center gap-2'>
                <Select
                  value={fromCurr}
                  onValueChange={(v) => setFromCurr(v as CurrencyCode)}
                >
                  <SelectTrigger
                    aria-label='Source currency'
                    className='h-9 flex-1'
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(['EUR', 'USD', 'GBP'] as const).map((code) => (
                      <SelectItem key={code} value={code}>
                        <span className='inline-flex items-center gap-1.5'>
                          <span aria-hidden='true'>
                            {CURRENCY_META[code].flag}
                          </span>
                          <span>{code}</span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Button
                  type='button'
                  size='icon'
                  variant='ghost'
                  aria-label='Swap currencies'
                  onClick={swapCurrencies}
                  className='size-9 shrink-0'
                >
                  <ArrowLeftRight className='size-4' aria-hidden='true' />
                </Button>

                <Select
                  value={toCurr}
                  onValueChange={(v) => setToCurr(v as CurrencyCode)}
                >
                  <SelectTrigger
                    aria-label='Target currency'
                    className='h-9 flex-1'
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(['USD', 'EUR', 'GBP'] as const).map((code) => (
                      <SelectItem key={code} value={code}>
                        <span className='inline-flex items-center gap-1.5'>
                          <span aria-hidden='true'>
                            {CURRENCY_META[code].flag}
                          </span>
                          <span>{code}</span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className='flex flex-wrap items-end justify-between gap-2'>
                <div className='space-y-0.5'>
                  <p className='text-xs text-muted-foreground'>
                    1 {fromCurr} equals
                  </p>
                  <div className='flex items-baseline gap-1.5'>
                    <span className='text-2xl font-bold tracking-tight tabular-nums'>
                      {spotRate.toFixed(4)}
                    </span>
                    <span className='text-xs font-medium text-muted-foreground'>
                      {toCurr}
                    </span>
                  </div>
                  <p className='text-xs'>
                    <span
                      className={cn(
                        'font-medium tabular-nums',
                        fxDelta.positive
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      )}
                    >
                      {fxDelta.delta}
                    </span>{' '}
                    <span className='text-muted-foreground'>in {fxRange}</span>
                  </p>
                </div>

                <Tabs
                  value={fxRange}
                  onValueChange={(v) => setFxRange(v as FxRangeKey)}
                >
                  <TabsList className='h-8'>
                    <TabsTrigger value='7D' className='px-2 text-xs'>
                      7D
                    </TabsTrigger>
                    <TabsTrigger value='30D' className='px-2 text-xs'>
                      30D
                    </TabsTrigger>
                    <TabsTrigger value='90D' className='px-2 text-xs'>
                      90D
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>

              <figure aria-label='Exchange rate trend chart'>
                <ResponsiveContainer width='100%' height={175}>
                  <AreaChart
                    data={fxSeries}
                    margin={{ top: 8, right: 6, left: 6, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id='paymentFxGrad'
                        x1='0'
                        y1='0'
                        x2='0'
                        y2='1'
                      >
                        <stop
                          offset='5%'
                          stopColor='#10b981'
                          stopOpacity={0.2}
                        />
                        <stop
                          offset='95%'
                          stopColor='#10b981'
                          stopOpacity={0.01}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      vertical={false}
                      stroke='var(--border)'
                      strokeDasharray='3 3'
                    />
                    <XAxis
                      dataKey='label'
                      interval={0}
                      stroke='var(--muted-foreground)'
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      padding={{ left: 18, right: 18 }}
                    />
                    <YAxis
                      hide
                      domain={['dataMin - 0.004', 'dataMax + 0.004']}
                    />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Area
                      isAnimationActive={false}
                      type='monotone'
                      dataKey='rate'
                      stroke='#10b981'
                      fill='url(#paymentFxGrad)'
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
                <figcaption className='sr-only'>
                  Historical exchange rate for {fromCurr} to {toCurr} across{' '}
                  {fxRange}.
                </figcaption>
              </figure>

              <div className='grid grid-cols-2 gap-2.5'>
                <Button
                  type='button'
                  className='h-9 gap-1.5'
                  disabled={fromCurr === toCurr}
                  onClick={() => setConvertOpen(true)}
                >
                  <ArrowLeftRight className='size-4' aria-hidden='true' />
                  Convert
                </Button>
                <Button
                  type='button'
                  variant='outline'
                  className='h-9 gap-1.5'
                  onClick={() => {
                    setAlertError('')
                    setTargetRate(spotRate.toFixed(4))
                    setAlertOpen(true)
                  }}
                >
                  <BellPlus className='size-4' aria-hidden='true' />
                  Rate alerts
                </Button>
              </div>

              {rateAlerts.length > 0 && (
                <div className='space-y-1.5 border-t pt-3'>
                  <p className='text-xs font-medium text-muted-foreground'>
                    Active rate alerts
                  </p>
                  <div className='flex flex-wrap gap-1.5'>
                    {rateAlerts.map((alertItem) => (
                      <Badge
                        key={alertItem.id}
                        variant='secondary'
                        className='gap-1.5 py-1 text-xs'
                      >
                        <span>
                          {alertItem.pair} @ {alertItem.target}
                        </span>
                        <button
                          type='button'
                          aria-label={`Remove alert ${alertItem.pair}`}
                          className='rounded-xs hover:text-destructive'
                          onClick={() =>
                            setRateAlerts((prev) =>
                              prev.filter((item) => item.id !== alertItem.id)
                            )
                          }
                        >
                          <X className='size-3.5' aria-hidden='true' />
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Dialog open={convertOpen} onOpenChange={setConvertOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                Convert {fromCurr} to {toCurr}
              </DialogTitle>
              <DialogDescription>
                Move funds between treasury vaults at spot rate 1 {fromCurr} ={' '}
                {spotRate.toFixed(4)} {toCurr}.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleConvert} className='space-y-4'>
              <div className='space-y-1.5'>
                <Label htmlFor='fx-convert-amount'>Amount ({fromCurr})</Label>
                <Input
                  id='fx-convert-amount'
                  type='number'
                  min={1}
                  step='0.01'
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className='tabular-nums'
                  required
                />
              </div>
              <div className='rounded-lg border bg-muted/20 p-3 text-sm'>
                <div className='flex items-center justify-between'>
                  <span className='text-muted-foreground'>
                    Estimated credit
                  </span>
                  <span className='font-semibold tabular-nums'>
                    +{convertedValue.toFixed(2)} {toCurr}
                  </span>
                </div>
              </div>
              <DialogFooter>
                <Button
                  type='button'
                  variant='outline'
                  onClick={() => setConvertOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type='submit'
                  disabled={fromCurr === toCurr || numericAmount <= 0}
                >
                  Confirm conversion
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <Dialog open={fundDialogOpen} onOpenChange={setFundDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add funds to vault (Demo)</DialogTitle>
              <DialogDescription>
                Simulates an instant treasury top-up into the selected currency
                balance.
              </DialogDescription>
            </DialogHeader>
            <form
              className='space-y-4'
              onSubmit={(e) => {
                e.preventDefault()
                const amt = Number(fundAmount) || 0
                if (amt <= 0) return
                setBalances((prev) =>
                  prev.map((b) =>
                    b.code === fundCurrency
                      ? { ...b, balance: b.balance + amt }
                      : b
                  )
                )
                setFundDialogOpen(false)
                toast.success(
                  `Credited ${amt.toLocaleString('en-US')} ${fundCurrency} (demo).`
                )
              }}
            >
              <div className='space-y-3'>
                <div className='space-y-1.5'>
                  <Label htmlFor='fund-currency-select'>Currency account</Label>
                  <Select
                    value={fundCurrency}
                    onValueChange={(v) => setFundCurrency(v as CurrencyCode)}
                  >
                    <SelectTrigger id='fund-currency-select'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='USD'>USD Vault</SelectItem>
                      <SelectItem value='EUR'>EUR Treasury</SelectItem>
                      <SelectItem value='GBP'>GBP Account</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className='space-y-1.5'>
                  <Label htmlFor='fund-amount'>Amount</Label>
                  <Input
                    id='fund-amount'
                    type='number'
                    min={1}
                    value={fundAmount}
                    onChange={(e) => setFundAmount(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  type='button'
                  variant='outline'
                  onClick={() => setFundDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type='submit'>Confirm top-up</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <Dialog open={alertOpen} onOpenChange={setAlertOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create FX rate alert</DialogTitle>
              <DialogDescription className='sr-only'>
                Set a target exchange rate notification threshold.
              </DialogDescription>
            </DialogHeader>
            <form
              className='space-y-4'
              onSubmit={(e) => {
                e.preventDefault()
                const parsed = Number(targetRate)
                if (!Number.isFinite(parsed) || parsed <= 0) {
                  setAlertError('Enter a target rate greater than 0.')
                  return
                }
                const nextId = `fx-al-${alertSeqRef.current}`
                alertSeqRef.current += 1
                const pair = `${fromCurr}/${toCurr}`
                const formattedTarget = parsed.toFixed(4)
                setRateAlerts((prev) => [
                  { id: nextId, pair, target: formattedTarget },
                  ...prev,
                ])
                setAlertOpen(false)
                toast.success(`Alert set for ${pair} @ ${formattedTarget}.`)
              }}
            >
              <div className='space-y-2'>
                <Label htmlFor='fx-alert-target'>
                  Notify when 1 {fromCurr} reaches ({toCurr})
                </Label>
                <Input
                  id='fx-alert-target'
                  type='number'
                  step='0.0001'
                  min='0.0001'
                  value={targetRate}
                  onChange={(e) => {
                    setTargetRate(e.target.value)
                    setAlertError('')
                  }}
                />
                {alertError && (
                  <p className='text-xs font-medium text-destructive'>
                    {alertError}
                  </p>
                )}
              </div>
              <DialogFooter>
                <Button
                  type='button'
                  variant='outline'
                  onClick={() => setAlertOpen(false)}
                >
                  Cancel
                </Button>
                <Button type='submit'>Save alert</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}
