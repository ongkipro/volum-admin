import { useRef, useState } from 'react'
import { format } from 'date-fns'
import { Link } from '@tanstack/react-router'
import {
  ArrowLeftRight,
  BellPlus,
  Plus,
  RefreshCw,
  ShieldAlert,
  Wallet,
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
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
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
import { ChartCard } from '@/components/dashboard/chart-card'
import { PageHeader } from '@/components/dashboard/page-header'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  CURRENCY_BALANCES,
  type CurrencyCode,
  FX_HISTORY,
  FX_RATES,
  type FxRangeKey,
  INITIAL_TRANSACTIONS,
} from './payment-data'

export function PaymentDashboard() {
  const [bannerVisible, setBannerVisible] = useState(true)
  const [balances, setBalances] = useState(CURRENCY_BALANCES)
  const [txTab, setTxTab] = useState<'latest' | 'upcoming'>('latest')
  const [fxRange, setFxRange] = useState<FxRangeKey>('7D')
  const [fromCurr, setFromCurr] = useState<CurrencyCode>('EUR')
  const [toCurr, setToCurr] = useState<CurrencyCode>('USD')
  const [amountInput, setAmountInput] = useState('2500')
  const [alertOpen, setAlertOpen] = useState(false)
  const [targetRate, setTargetRate] = useState('1.10')
  const [alertError, setAlertError] = useState('')
  const [rateAlerts, setRateAlerts] = useState<
    { id: string; pair: string; target: string }[]
  >([])
  const alertSeqRef = useRef(1)
  const [refreshStep, setRefreshStep] = useState(0)
  const [lastUpdated, setLastUpdated] = useState('14:30:00')
  const [fundDialogOpen, setFundDialogOpen] = useState(false)
  const [fundCurrency, setFundCurrency] = useState<CurrencyCode>('USD')
  const [fundAmount, setFundAmount] = useState('1000')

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
  const fxSeries = FX_HISTORY[fxRange].map((pt) => ({
    ...pt,
    rate: Number(((pt.rate / FX_RATES.EUR.USD) * spotRate).toFixed(4)),
  }))

  const visibleTx = INITIAL_TRANSACTIONS.filter((t) => t.category === txTab)

  const swapCurrencies = () => {
    setFromCurr(toCurr)
    setToCurr(fromCurr)
  }

  const handleConvert = () => {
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
    toast.success(
      `Converted ${numericAmount.toLocaleString('en-US')} ${fromCurr} → ${convertedValue.toFixed(2)} ${toCurr} at ${spotRate.toFixed(4)} (demo).`
    )
  }

  return (
    <>
      <AppHeader />

      <Main className='space-y-4'>
        <PageHeader
          title='Payments & Balances'
          description='Multi-currency treasury accounts, scheduled transfers, and live FX conversion.'
          actions={
            <Button
              type='button'
              onClick={() => setFundDialogOpen(true)}
              className='h-9 gap-1.5'
            >
              <Plus className='size-4' aria-hidden='true' />
              Add funds
            </Button>
          }
        />

        {bannerVisible && (
          <Alert>
            <ShieldAlert className='size-4' aria-hidden='true' />
            <div className='flex w-full flex-wrap items-center justify-between gap-3'>
              <div className='min-w-0 flex-1'>
                <AlertTitle>Treasury verification reminder (Demo)</AlertTitle>
                <AlertDescription className='text-xs'>
                  Complete SEPA beneficiary verification before December 31 to
                  maintain instant settlement limits.
                </AlertDescription>
              </div>
              <div className='flex shrink-0 items-center gap-1.5'>
                <Button
                  type='button'
                  size='sm'
                  variant='outline'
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
                  className='size-7'
                  onClick={() => setBannerVisible(false)}
                >
                  <X className='size-4' aria-hidden='true' />
                </Button>
              </div>
            </div>
          </Alert>
        )}

        <div className='grid gap-4 md:grid-cols-3'>
          {balances.map((acc) => (
            <Card key={acc.code} className='shadow-none'>
              <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                <div>
                  <CardTitle className='text-sm font-medium'>
                    {acc.code} · {acc.label}
                  </CardTitle>
                  <CardDescription className='text-xs'>
                    Account ••{acc.ibanLast4}
                  </CardDescription>
                </div>
                <Wallet
                  className='size-4 text-muted-foreground'
                  aria-hidden='true'
                />
              </CardHeader>
              <CardContent className='space-y-1'>
                <div className='text-2xl font-bold tracking-tight tabular-nums'>
                  {acc.symbol}
                  {acc.balance.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </div>
                <p className='text-xs text-muted-foreground'>{acc.change}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <Card className='min-w-0 shadow-none lg:col-span-6'>
            <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0'>
              <CardTitle className='text-base font-semibold'>
                Transactions
              </CardTitle>
              <div className='flex items-center gap-2'>
                <Tabs
                  value={txTab}
                  onValueChange={(v) => setTxTab(v as 'latest' | 'upcoming')}
                >
                  <TabsList className='h-8'>
                    <TabsTrigger value='latest' className='text-xs'>
                      Latest
                    </TabsTrigger>
                    <TabsTrigger value='upcoming' className='text-xs'>
                      Upcoming
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
                <Button asChild size='sm' variant='outline' className='h-8'>
                  <Link to='/dashboards/payment/transactions'>View all</Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent className='divide-y'>
              {visibleTx.map((tx) => (
                <div
                  key={tx.id}
                  className='flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0'
                >
                  <div className='min-w-0'>
                    <p className='truncate text-sm font-medium'>
                      {tx.counterparty}
                    </p>
                    <p className='text-xs text-muted-foreground'>
                      {tx.date} · {tx.method}
                    </p>
                  </div>
                  <div className='flex shrink-0 items-center gap-2.5'>
                    <StatusBadge
                      label={tx.status}
                      tone={
                        tx.status === 'settled'
                          ? 'success'
                          : tx.status === 'failed'
                            ? 'failed'
                            : tx.status === 'scheduled'
                              ? 'neutral'
                              : 'processing'
                      }
                    />
                    <span className='text-end text-sm font-semibold whitespace-nowrap tabular-nums'>
                      {tx.direction === 'in' ? '+' : '-'}
                      {tx.amount.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                      })}{' '}
                      {tx.currency}
                    </span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className='min-w-0 lg:col-span-6'>
            <ChartCard
              title='Exchange Rates & FX Converter'
              description={`${fromCurr}/${toCurr} trailing spot benchmark and quick conversion`}
              caption='Area chart showing selected currency pair exchange rate trend alongside conversion controls'
              action={
                <Tabs
                  value={fxRange}
                  onValueChange={(v) => setFxRange(v as FxRangeKey)}
                >
                  <TabsList className='h-8'>
                    <TabsTrigger value='7D' className='text-xs'>
                      7D
                    </TabsTrigger>
                    <TabsTrigger value='30D' className='text-xs'>
                      30D
                    </TabsTrigger>
                    <TabsTrigger value='90D' className='text-xs'>
                      90D
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              }
            >
              <div className='space-y-4'>
                <ResponsiveContainer width='100%' height={180}>
                  <AreaChart data={fxSeries}>
                    <CartesianGrid
                      vertical={false}
                      stroke='var(--border)'
                      strokeDasharray='3 3'
                    />
                    <XAxis
                      dataKey='label'
                      stroke='var(--muted-foreground)'
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      domain={['dataMin - 0.005', 'dataMax + 0.005']}
                      stroke='var(--muted-foreground)'
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => Number(v).toFixed(3)}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--popover)',
                        borderColor: 'var(--border)',
                        borderRadius: 'var(--radius)',
                        color: 'var(--popover-foreground)',
                      }}
                    />
                    <Area
                      isAnimationActive={false}
                      type='monotone'
                      dataKey='rate'
                      stroke='var(--primary)'
                      fill='var(--primary)'
                      fillOpacity={0.18}
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>

                <div className='rounded-lg border bg-muted/20 p-3.5'>
                  <div className='grid items-end gap-2 sm:grid-cols-[1fr_auto_1fr]'>
                    <div className='space-y-1'>
                      <Label htmlFor='fx-amount' className='text-xs'>
                        From ({fromCurr})
                      </Label>
                      <div className='flex gap-1.5'>
                        <Input
                          id='fx-amount'
                          type='number'
                          min={0}
                          value={amountInput}
                          onChange={(e) => setAmountInput(e.target.value)}
                          className='h-9 tabular-nums'
                        />
                        <Select
                          value={fromCurr}
                          onValueChange={(v) => setFromCurr(v as CurrencyCode)}
                        >
                          <SelectTrigger
                            aria-label='Source currency'
                            className='h-9 w-24'
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value='EUR'>EUR</SelectItem>
                            <SelectItem value='USD'>USD</SelectItem>
                            <SelectItem value='GBP'>GBP</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <Button
                      type='button'
                      size='icon'
                      variant='outline'
                      aria-label='Swap currencies'
                      onClick={swapCurrencies}
                      className='h-9 w-9 shrink-0'
                    >
                      <ArrowLeftRight className='size-4' aria-hidden='true' />
                    </Button>

                    <div className='space-y-1'>
                      <Label htmlFor='fx-output' className='text-xs'>
                        To ({toCurr})
                      </Label>
                      <div className='flex gap-1.5'>
                        <Input
                          id='fx-output'
                          readOnly
                          value={convertedValue.toFixed(2)}
                          className='h-9 bg-background tabular-nums'
                        />
                        <Select
                          value={toCurr}
                          onValueChange={(v) => setToCurr(v as CurrencyCode)}
                        >
                          <SelectTrigger
                            aria-label='Target currency'
                            className='h-9 w-24'
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value='USD'>USD</SelectItem>
                            <SelectItem value='EUR'>EUR</SelectItem>
                            <SelectItem value='GBP'>GBP</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  <div className='mt-3 flex flex-wrap items-center justify-between gap-2'>
                    <div className='flex flex-wrap items-center gap-2 text-xs text-muted-foreground tabular-nums'>
                      <span>
                        1 {fromCurr} = {spotRate.toFixed(4)} {toCurr}
                      </span>
                      <span className='text-[11px]'>
                        · Updated {lastUpdated}
                      </span>
                    </div>
                    <div className='flex items-center gap-1.5'>
                      <Button
                        type='button'
                        size='sm'
                        variant='ghost'
                        onClick={() => {
                          setRefreshStep((s) => s + 1)
                          setLastUpdated(format(new Date(), 'HH:mm:ss'))
                          toast.info('Spot rates refreshed.')
                        }}
                        className='h-8 gap-1'
                      >
                        <RefreshCw className='size-3.5' aria-hidden='true' />
                        Refresh
                      </Button>
                      <Button
                        type='button'
                        size='sm'
                        variant='outline'
                        onClick={() => {
                          setAlertError('')
                          setTargetRate(spotRate.toFixed(4))
                          setAlertOpen(true)
                        }}
                        className='h-8 gap-1'
                      >
                        <BellPlus className='size-3.5' aria-hidden='true' />
                        Rate alert
                      </Button>
                      <Button
                        type='button'
                        size='sm'
                        onClick={handleConvert}
                        disabled={fromCurr === toCurr || numericAmount <= 0}
                        className='h-8'
                      >
                        Convert
                      </Button>
                    </div>
                  </div>
                  {rateAlerts.length > 0 && (
                    <div className='mt-2.5 flex flex-wrap items-center gap-1.5 border-t pt-2.5'>
                      <span className='text-[11px] text-muted-foreground'>
                        Active alerts:
                      </span>
                      {rateAlerts.map((alertItem) => (
                        <Badge
                          key={alertItem.id}
                          variant='secondary'
                          className='gap-1 text-[11px]'
                        >
                          {alertItem.pair} @ {alertItem.target}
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
                            <X className='size-3' />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </ChartCard>
          </div>
        </div>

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
