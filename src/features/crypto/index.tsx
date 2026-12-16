import { useMemo, useRef, useState } from 'react'
import { ArrowUp, ChevronRight, Copy, Download, Search } from 'lucide-react'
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
import { downloadCsv } from '@/lib/csv'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
  CRYPTO_COINS,
  type CryptoActivity,
  type CryptoActivityType,
  type CryptoWallet,
  INITIAL_ACTIVITIES,
  INITIAL_WALLETS,
  OVERVIEW_SPARKLINE_DATA,
  PORTFOLIO_RANGE_DATA,
  type PortfolioRange,
  formatAxisK,
  formatUsd,
  formatWalletBalance,
} from './crypto-data'
import { CryptoCoinIcon, type CryptoSymbol } from './crypto-icons'

const ACTIVITY_DOT_CLASS: Record<CryptoActivityType, string> = {
  Buy: 'bg-emerald-500',
  Sell: 'bg-red-500',
  Send: 'bg-sky-500',
}

function formatTradeQuantity(value: number, symbol: CryptoSymbol): string {
  const maxDecimals =
    symbol === 'USDT' || symbol === 'DOGE' ? 2 : value >= 100 ? 2 : 4
  return value.toLocaleString('en-US', {
    minimumFractionDigits: symbol === 'BTC' || symbol === 'ETH' ? 4 : 2,
    maximumFractionDigits: Math.max(maxDecimals, 4),
  })
}

function formatCalculatedCoinAmount(value: number, price: number): string {
  const decimals = price >= 1000 ? 6 : price >= 10 ? 4 : 2
  return value.toFixed(decimals)
}

function parsePositiveDecimal(raw: string): number {
  const cleaned = raw.replace(/,/g, '').trim()
  if (!cleaned) return NaN
  const parsed = Number(cleaned)
  return Number.isFinite(parsed) ? parsed : NaN
}

function ActivityStatusPill({ type }: { type: CryptoActivityType }) {
  return (
    <span className='inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-xs leading-none font-medium'>
      <span
        className={cn('size-1.5 rounded-full', ACTIVITY_DOT_CLASS[type])}
        aria-hidden='true'
      />
      {type}
    </span>
  )
}

function ActivityRow({ activity }: { activity: CryptoActivity }) {
  return (
    <li className='flex items-center gap-3 py-3 first:pt-0 last:pb-0'>
      <CryptoCoinIcon symbol={activity.symbol} className='size-8' />
      <div className='min-w-0 flex-1 space-y-0.5'>
        <p className='flex flex-wrap items-center gap-1.5 text-sm font-medium'>
          <span>{activity.name}</span>
          <ActivityStatusPill type={activity.type} />
        </p>
        <p className='truncate text-xs text-muted-foreground'>
          {activity.timestamp}
        </p>
      </div>
      <div className='shrink-0 text-end'>
        <p className='text-sm font-medium tabular-nums'>
          {activity.quantity}{' '}
          <span className='text-xs font-normal text-muted-foreground'>
            {activity.symbol}
          </span>
        </p>
        <p className='text-xs text-muted-foreground tabular-nums'>
          {formatUsd(activity.usdValue, 2)}
        </p>
      </div>
    </li>
  )
}

export function CryptoDashboard() {
  const coinAmountInputRef = useRef<HTMLInputElement>(null)
  const activitySeqRef = useRef(INITIAL_ACTIVITIES.length + 1)

  const [portfolioBalance, setPortfolioBalance] = useState(46200)
  const [transactionsCount, setTransactionsCount] = useState(150)
  const [wallets, setWallets] = useState<CryptoWallet[]>(INITIAL_WALLETS)
  const [activities, setActivities] =
    useState<CryptoActivity[]>(INITIAL_ACTIVITIES)

  const [side, setSide] = useState<'buy' | 'sell'>('buy')
  const [selectedCoin, setSelectedCoin] = useState<CryptoSymbol>('BTC')
  const [coinAmount, setCoinAmount] = useState('0.0105')
  const [usdAmount, setUsdAmount] = useState('485.10')
  const [orderError, setOrderError] = useState('')

  const [range, setRange] = useState<PortfolioRange>('1M')
  const [walletsOpen, setWalletsOpen] = useState(false)
  const [activitiesOpen, setActivitiesOpen] = useState(false)
  const [activityQuery, setActivityQuery] = useState('')
  const [activityFilter, setActivityFilter] = useState<
    'All' | CryptoActivityType
  >('All')

  const activeCoin = useMemo(
    () =>
      CRYPTO_COINS.find((c) => c.symbol === selectedCoin) ?? CRYPTO_COINS[0],
    [selectedCoin]
  )
  const rangeData = PORTFOLIO_RANGE_DATA[range]

  const breakdownItems = useMemo(
    () => [
      { label: 'In', value: rangeData.summary.inUsd },
      { label: 'Out', value: rangeData.summary.outUsd },
      { label: 'Income', value: rangeData.summary.incomeUsd },
      { label: 'Expenses', value: rangeData.summary.expensesUsd },
      { label: 'Trading fees', value: rangeData.summary.tradingFeesUsd },
      { label: 'Realised gains', value: rangeData.summary.realisedGainsUsd },
    ],
    [rangeData]
  )

  const filteredActivities = useMemo(() => {
    const query = activityQuery.trim().toLowerCase()
    return activities.filter((item) => {
      if (activityFilter !== 'All' && item.type !== activityFilter) {
        return false
      }
      if (!query) return true
      return (
        item.name.toLowerCase().includes(query) ||
        item.symbol.toLowerCase().includes(query) ||
        item.type.toLowerCase().includes(query)
      )
    })
  }, [activities, activityFilter, activityQuery])

  const handleSelectCoin = (symbol: CryptoSymbol, focusInput = false) => {
    setSelectedCoin(symbol)
    setOrderError('')
    const nextCoin =
      CRYPTO_COINS.find((c) => c.symbol === symbol) ?? CRYPTO_COINS[0]
    const numericUsd = parsePositiveDecimal(usdAmount)
    if (Number.isFinite(numericUsd) && numericUsd > 0) {
      setCoinAmount(
        formatCalculatedCoinAmount(numericUsd / nextCoin.price, nextCoin.price)
      )
    } else {
      setCoinAmount(nextCoin.defaultTradeQty)
      setUsdAmount(
        (Number(nextCoin.defaultTradeQty) * nextCoin.price).toFixed(2)
      )
    }
    if (focusInput) {
      requestAnimationFrame(() => coinAmountInputRef.current?.focus())
    }
  }

  const handleCoinAmountChange = (nextRaw: string) => {
    setCoinAmount(nextRaw)
    setOrderError('')
    const numeric = parsePositiveDecimal(nextRaw)
    if (Number.isFinite(numeric) && numeric >= 0) {
      setUsdAmount((numeric * activeCoin.price).toFixed(2))
    }
  }

  const handleUsdAmountChange = (nextRaw: string) => {
    setUsdAmount(nextRaw)
    setOrderError('')
    const numeric = parsePositiveDecimal(nextRaw)
    if (Number.isFinite(numeric) && numeric >= 0) {
      setCoinAmount(
        formatCalculatedCoinAmount(numeric / activeCoin.price, activeCoin.price)
      )
    }
  }

  const handleQuickBuy = () => {
    setSide('buy')
    setOrderError('')
    coinAmountInputRef.current?.focus()
  }

  const handleOrderSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const qty = parsePositiveDecimal(coinAmount)
    const usd = parsePositiveDecimal(usdAmount)

    if (
      !Number.isFinite(qty) ||
      qty <= 0 ||
      !Number.isFinite(usd) ||
      usd <= 0
    ) {
      setOrderError('Enter an order amount greater than 0.')
      return
    }

    const matchingWallet = wallets.find((w) => w.symbol === activeCoin.symbol)
    if (side === 'sell' && matchingWallet && qty > matchingWallet.balance) {
      setOrderError(
        `Insufficient ${activeCoin.symbol} balance (${formatWalletBalance(
          matchingWallet.balance,
          matchingWallet.decimals
        )} ${activeCoin.symbol} available).`
      )
      return
    }

    if (matchingWallet) {
      setWallets((prev) =>
        prev.map((w) =>
          w.symbol === activeCoin.symbol
            ? {
                ...w,
                balance:
                  side === 'buy'
                    ? w.balance + qty
                    : Math.max(0, w.balance - qty),
              }
            : w
        )
      )
    }

    setPortfolioBalance((prev) =>
      side === 'buy'
        ? Math.round(prev + usd)
        : Math.max(0, Math.round(prev - usd))
    )
    setTransactionsCount((prev) => prev + 1)

    const formattedQty = formatTradeQuantity(qty, activeCoin.symbol)
    const nextActivity: CryptoActivity = {
      id: `act-${activitySeqRef.current}`,
      name: activeCoin.name,
      symbol: activeCoin.symbol,
      type: side === 'buy' ? 'Buy' : 'Sell',
      timestamp: 'Just now · Demo trade',
      quantity: formattedQty,
      usdValue: usd,
    }
    activitySeqRef.current += 1

    setActivities((prev) => [nextActivity, ...prev])
    toast.success(
      `${side === 'buy' ? 'Bought' : 'Offered'} ${formattedQty} ${activeCoin.symbol} (${formatUsd(usd, 2)}) (demo).`
    )
  }

  const handleExport = () => {
    downloadCsv(
      'volum-crypto-portfolio.csv',
      ['wallet', 'symbol', 'balance', 'estimated_usd', 'network', 'change_24h'],
      wallets.map((w) => {
        const coin = CRYPTO_COINS.find((c) => c.symbol === w.symbol)
        const estimatedUsd = coin ? (w.balance * coin.price).toFixed(2) : '0.00'
        return [
          w.name,
          w.symbol,
          formatWalletBalance(w.balance, w.decimals),
          estimatedUsd,
          w.network,
          w.change24h,
        ]
      })
    )
    toast.success('Exported crypto portfolio (CSV).')
  }

  const handleCopyAddress = async (address: string) => {
    try {
      await navigator.clipboard?.writeText(address)
      toast.success(`Copied ${address}`)
    } catch {
      toast.success(`Address ready: ${address}`)
    }
  }

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <div className='flex flex-row items-center justify-between gap-2'>
          <h1 className='text-lg font-semibold tracking-tight sm:text-xl'>
            Crypto Dashboard
          </h1>
          <Button
            type='button'
            size='sm'
            onClick={handleExport}
            aria-label='Export crypto portfolio'
            className='h-8 gap-1.5 px-2.5'
          >
            <Download className='size-4' aria-hidden='true' />
            <span className='hidden sm:inline'>Export</span>
          </Button>
        </div>

        <div className='space-y-4'>
          <div className='grid gap-4 lg:grid-cols-2 xl:grid-cols-6'>
            <Card className='h-full min-w-0 gap-3 overflow-hidden py-4 pb-0 shadow-none lg:col-span-2 xl:col-span-2'>
              <CardHeader className='flex flex-row items-center justify-between gap-2 space-y-0 px-4 pb-0'>
                <div className='min-w-0 space-y-0.5'>
                  <CardTitle className='text-sm font-semibold'>
                    Overview
                  </CardTitle>
                  <CardDescription className='text-xs'>
                    Your crypto portfolio
                  </CardDescription>
                </div>
                <CardAction className='row-span-1 self-center'>
                  <Button
                    type='button'
                    size='sm'
                    onClick={handleQuickBuy}
                    className='h-8 gap-1 px-2.5'
                  >
                    Buy
                    <ChevronRight className='size-4' aria-hidden='true' />
                  </Button>
                </CardAction>
              </CardHeader>

              <CardContent className='flex flex-1 flex-col gap-4 p-0'>
                <div className='space-y-0.5 px-4'>
                  <p className='text-3xl font-bold tracking-tight tabular-nums'>
                    {formatUsd(portfolioBalance)}
                  </p>
                  <p className='text-xs text-muted-foreground'>
                    <span className='font-medium text-emerald-600 dark:text-emerald-400'>
                      +11.6%
                    </span>{' '}
                    current balance vs last month
                  </p>
                </div>

                <figure className='m-0 min-h-[124px] w-full min-w-0 flex-1'>
                  <figcaption className='sr-only'>
                    Sparkline area chart showing crypto portfolio balance
                    progression
                  </figcaption>
                  <div className='h-[124px] w-full min-w-0'>
                    <ResponsiveContainer width='100%' height={124}>
                      <AreaChart
                        data={OVERVIEW_SPARKLINE_DATA}
                        margin={{ top: 4, right: 0, bottom: 0, left: 0 }}
                      >
                        <defs>
                          <linearGradient
                            id='crypto-overview-fill'
                            x1='0'
                            y1='0'
                            x2='0'
                            y2='1'
                          >
                            <stop
                              offset='0%'
                              stopColor='var(--primary)'
                              stopOpacity={0.14}
                            />
                            <stop
                              offset='100%'
                              stopColor='var(--primary)'
                              stopOpacity={0}
                            />
                          </linearGradient>
                        </defs>
                        <YAxis domain={[38800, 46800]} hide />
                        <Tooltip
                          formatter={(value) => [
                            formatUsd(Number(value)),
                            'Balance',
                          ]}
                          labelFormatter={(label) => String(label)}
                          contentStyle={{
                            backgroundColor: 'var(--popover)',
                            borderColor: 'var(--border)',
                            borderRadius: 'var(--radius)',
                            color: 'var(--popover-foreground)',
                            fontSize: '12px',
                          }}
                        />
                        <Area
                          isAnimationActive={false}
                          type='monotone'
                          dataKey='value'
                          stroke='var(--primary)'
                          strokeWidth={1.5}
                          fill='url(#crypto-overview-fill)'
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </figure>

                <dl className='grid grid-cols-3 border-t'>
                  <div className='space-y-0.5 border-e px-4 py-3.5'>
                    <dt className='text-xs text-muted-foreground'>
                      Transactions
                    </dt>
                    <dd className='text-lg font-bold tracking-tight tabular-nums'>
                      {transactionsCount}
                    </dd>
                  </div>
                  <div className='space-y-0.5 border-e px-4 py-3.5'>
                    <dt className='text-xs text-muted-foreground'>Wallets</dt>
                    <dd className='text-lg font-bold tracking-tight tabular-nums'>
                      {wallets.length}
                    </dd>
                  </div>
                  <div className='space-y-0.5 px-4 py-3.5'>
                    <dt className='text-xs text-muted-foreground'>USDT</dt>
                    <dd className='flex flex-wrap items-baseline gap-x-1.5'>
                      <span className='text-lg font-bold tracking-tight tabular-nums'>
                        4,620,910
                      </span>
                      <span className='text-xs font-medium text-emerald-600 dark:text-emerald-400'>
                        +12%
                      </span>
                    </dd>
                  </div>
                </dl>
              </CardContent>
            </Card>

            <Card className='h-full min-w-0 gap-3 py-4 shadow-none xl:col-span-2'>
              <CardHeader className='flex flex-row items-center justify-between gap-2 space-y-0 px-4 pb-0'>
                <div className='min-w-0 space-y-0.5'>
                  <CardTitle className='text-sm font-semibold'>
                    Digital Wallets
                  </CardTitle>
                  <CardDescription className='text-xs'>
                    {wallets.length} connected wallets
                  </CardDescription>
                </div>
                <CardAction className='row-span-1 self-center'>
                  <Button
                    type='button'
                    variant='outline'
                    size='sm'
                    onClick={() => setWalletsOpen(true)}
                    className='h-8 gap-1 px-2.5'
                  >
                    View all
                    <ChevronRight className='size-4' aria-hidden='true' />
                  </Button>
                </CardAction>
              </CardHeader>

              <CardContent className='flex-1 px-4'>
                <ul className='divide-y'>
                  {wallets.map((wallet) => {
                    const isSelected = selectedCoin === wallet.symbol
                    return (
                      <li key={wallet.id}>
                        <button
                          type='button'
                          aria-pressed={isSelected}
                          onClick={() => handleSelectCoin(wallet.symbol)}
                          className={cn(
                            '-mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-md px-2 py-3 text-start transition-colors hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                            isSelected && 'bg-muted/50'
                          )}
                        >
                          <CryptoCoinIcon
                            symbol={wallet.symbol}
                            className='size-8'
                          />
                          <span className='min-w-0 truncate text-sm font-medium'>
                            {wallet.name}
                          </span>
                          <span className='ms-auto shrink-0 text-sm font-medium tabular-nums'>
                            {formatWalletBalance(
                              wallet.balance,
                              wallet.decimals
                            )}{' '}
                            <span className='text-xs font-normal text-muted-foreground'>
                              {wallet.symbol}
                            </span>
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </CardContent>
            </Card>

            <Card className='h-full min-w-0 gap-3 py-4 shadow-none xl:col-span-2'>
              <CardHeader className='flex flex-col-reverse gap-0.5 space-y-0 px-4 pb-0'>
                <CardDescription className='text-xs'>Trading</CardDescription>
                <CardTitle className='text-2xl font-bold tracking-tight tabular-nums'>
                  {formatUsd(portfolioBalance)}
                </CardTitle>
              </CardHeader>

              <CardContent className='flex-1 px-4'>
                <Tabs
                  value={side}
                  onValueChange={(value) => {
                    setSide(value as 'buy' | 'sell')
                    setOrderError('')
                  }}
                >
                  <TabsList className='mb-3 grid h-9 w-full grid-cols-2'>
                    <TabsTrigger value='buy'>Buy</TabsTrigger>
                    <TabsTrigger value='sell'>Sell</TabsTrigger>
                  </TabsList>
                </Tabs>

                <form onSubmit={handleOrderSubmit} className='space-y-4'>
                  <div className='space-y-1.5'>
                    <Label htmlFor='crypto-coin-select'>Coin</Label>
                    <Select
                      value={selectedCoin}
                      onValueChange={(value) =>
                        handleSelectCoin(value as CryptoSymbol)
                      }
                    >
                      <SelectTrigger
                        id='crypto-coin-select'
                        aria-label='Coin'
                        className='w-full'
                      >
                        <SelectValue>
                          <span className='flex items-center gap-2'>
                            <CryptoCoinIcon
                              symbol={activeCoin.symbol}
                              className='size-5'
                            />
                            <span>
                              {activeCoin.name}/{activeCoin.symbol}
                            </span>
                          </span>
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {CRYPTO_COINS.map((item) => (
                          <SelectItem key={item.symbol} value={item.symbol}>
                            <span className='flex items-center gap-2'>
                              <CryptoCoinIcon
                                symbol={item.symbol}
                                className='size-4'
                              />
                              <span>
                                {item.name}/{item.symbol}
                              </span>
                            </span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
                    <div className='space-y-1.5'>
                      <Label htmlFor='crypto-coin-amount'>
                        Amount ({activeCoin.symbol})
                      </Label>
                      <Input
                        ref={coinAmountInputRef}
                        id='crypto-coin-amount'
                        type='text'
                        inputMode='decimal'
                        value={coinAmount}
                        onChange={(e) => handleCoinAmountChange(e.target.value)}
                        aria-invalid={Boolean(orderError)}
                      />
                    </div>
                    <div className='space-y-1.5'>
                      <Label htmlFor='crypto-usd-amount'>Amount (USD)</Label>
                      <Input
                        id='crypto-usd-amount'
                        type='text'
                        inputMode='decimal'
                        value={usdAmount}
                        onChange={(e) => handleUsdAmountChange(e.target.value)}
                        aria-invalid={Boolean(orderError)}
                      />
                    </div>
                  </div>

                  {orderError && (
                    <p
                      role='alert'
                      className='text-xs font-medium text-destructive'
                    >
                      {orderError}
                    </p>
                  )}

                  <div className='space-y-2 pt-1'>
                    <Button type='submit' className='h-9 w-full'>
                      {side === 'buy' ? 'Make Payment' : 'Place Offer'}
                    </Button>
                    <p className='text-center text-xs text-muted-foreground tabular-nums'>
                      Network fee ≈ ${activeCoin.networkFeeUsd.toFixed(2)} ·{' '}
                      {activeCoin.settlementNote}
                    </p>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>

          <div className='grid gap-4 xl:grid-cols-3'>
            <Card className='h-full min-w-0 gap-3 py-4 shadow-none xl:col-span-1'>
              <CardHeader className='flex flex-row items-center justify-between gap-2 space-y-0 px-4 pb-0'>
                <div className='min-w-0 space-y-0.5'>
                  <CardTitle className='text-sm font-semibold'>
                    Recent Activities
                  </CardTitle>
                  <CardDescription className='text-xs'>
                    Latest transactions across wallets
                  </CardDescription>
                </div>
                <CardAction className='row-span-1 self-center'>
                  <Button
                    type='button'
                    variant='outline'
                    size='sm'
                    onClick={() => setActivitiesOpen(true)}
                    className='h-8 gap-1 px-2.5'
                  >
                    View all
                    <ChevronRight className='size-4' aria-hidden='true' />
                  </Button>
                </CardAction>
              </CardHeader>

              <CardContent className='flex-1 px-4'>
                <ul className='divide-y'>
                  {activities.slice(0, 6).map((activity) => (
                    <ActivityRow key={activity.id} activity={activity} />
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card className='h-full min-w-0 gap-3 overflow-hidden py-4 pb-0 shadow-none xl:col-span-2'>
              <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0 px-4 pb-0'>
                <div className='min-w-0 space-y-0.5'>
                  <CardTitle className='text-sm font-semibold'>
                    Portfolio Value
                  </CardTitle>
                  <CardDescription className='text-xs'>
                    Total value across all wallets
                  </CardDescription>
                </div>
                <CardAction className='row-span-1 self-center'>
                  <Tabs
                    value={range}
                    onValueChange={(value) => setRange(value as PortfolioRange)}
                  >
                    <TabsList className='h-8'>
                      <TabsTrigger value='1M' className='px-2.5 text-xs'>
                        1M
                      </TabsTrigger>
                      <TabsTrigger value='2M' className='px-2.5 text-xs'>
                        2M
                      </TabsTrigger>
                      <TabsTrigger value='6M' className='px-2.5 text-xs'>
                        6M
                      </TabsTrigger>
                      <TabsTrigger value='Max' className='px-2.5 text-xs'>
                        Max
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>
                </CardAction>
              </CardHeader>

              <CardContent className='flex flex-1 flex-col p-0'>
                <div className='flex flex-1 flex-col gap-4 px-4 pb-4'>
                  <div className='space-y-1'>
                    <div className='flex items-baseline gap-2'>
                      <span className='text-3xl font-bold tracking-tight tabular-nums'>
                        {formatUsd(portfolioBalance)}
                      </span>
                      <span className='inline-flex items-center gap-0.5 text-xs font-medium text-emerald-600 tabular-nums dark:text-emerald-400'>
                        <ArrowUp className='size-3' aria-hidden='true' />
                        {rangeData.changeLabel}
                      </span>
                    </div>
                    <p className='text-xs text-muted-foreground tabular-nums'>
                      Cost basis{' '}
                      <span className='font-medium text-foreground'>
                        {formatUsd(rangeData.costBasis)}
                      </span>
                      <span className='mx-1.5'>·</span>Unrealized gains{' '}
                      <span className='font-medium text-emerald-600 dark:text-emerald-400'>
                        +{formatUsd(rangeData.unrealizedGains)}
                      </span>
                    </p>
                  </div>

                  <figure className='m-0 flex min-h-[225px] w-full min-w-0 flex-1 flex-col'>
                    <figcaption className='sr-only'>
                      Area chart tracking crypto portfolio valuation across{' '}
                      {range} period
                    </figcaption>
                    <div className='h-[225px] w-full min-w-0'>
                      <ResponsiveContainer width='100%' height={225}>
                        <AreaChart
                          data={rangeData.points}
                          margin={{ top: 8, right: 0, bottom: 0, left: 4 }}
                        >
                          <defs>
                            <linearGradient
                              id='crypto-portfolio-fill'
                              x1='0'
                              y1='0'
                              x2='0'
                              y2='1'
                            >
                              <stop
                                offset='0%'
                                stopColor='var(--primary)'
                                stopOpacity={0.14}
                              />
                              <stop
                                offset='100%'
                                stopColor='var(--primary)'
                                stopOpacity={0}
                              />
                            </linearGradient>
                          </defs>
                          <CartesianGrid
                            vertical={false}
                            stroke='var(--border)'
                            strokeOpacity={0.6}
                          />
                          <XAxis
                            dataKey='date'
                            stroke='var(--muted-foreground)'
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                            tickMargin={8}
                            minTickGap={28}
                          />
                          <YAxis
                            orientation='right'
                            stroke='var(--muted-foreground)'
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                            tickMargin={6}
                            domain={rangeData.yDomain}
                            ticks={rangeData.yTicks}
                            tickFormatter={formatAxisK}
                            width={52}
                          />
                          <Tooltip
                            formatter={(value) => [
                              formatUsd(Number(value)),
                              'Portfolio',
                            ]}
                            labelFormatter={(label) => String(label)}
                            contentStyle={{
                              backgroundColor: 'var(--popover)',
                              borderColor: 'var(--border)',
                              borderRadius: 'var(--radius)',
                              color: 'var(--popover-foreground)',
                              fontSize: '12px',
                            }}
                          />
                          <Area
                            isAnimationActive={false}
                            type='linear'
                            dataKey='value'
                            stroke='var(--primary)'
                            strokeWidth={1.5}
                            fill='url(#crypto-portfolio-fill)'
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </figure>
                </div>

                <dl className='grid grid-cols-3 border-t md:grid-cols-6'>
                  {breakdownItems.map((item, idx) => {
                    const borderClass =
                      idx < 2
                        ? 'border-e border-b md:border-b-0'
                        : idx === 2
                          ? 'border-b md:border-b-0 md:border-e'
                          : idx < 5
                            ? 'border-e'
                            : ''
                    return (
                      <div
                        key={item.label}
                        className={cn('space-y-1 px-4 py-3.5', borderClass)}
                      >
                        <dt className='text-xs text-muted-foreground'>
                          {item.label}
                        </dt>
                        <dd className='text-lg font-bold tracking-tight tabular-nums'>
                          {formatUsd(item.value)}
                        </dd>
                      </div>
                    )
                  })}
                </dl>
              </CardContent>
            </Card>
          </div>
        </div>
      </Main>

      <Dialog open={walletsOpen} onOpenChange={setWalletsOpen}>
        <DialogContent className='sm:max-w-lg'>
          <DialogHeader>
            <DialogTitle>All Digital Wallets</DialogTitle>
            <DialogDescription>
              Connected custody wallets with demo balances and instant trade
              selection.
            </DialogDescription>
          </DialogHeader>
          <ul className='divide-y'>
            {wallets.map((wallet) => {
              const coinMeta = CRYPTO_COINS.find(
                (c) => c.symbol === wallet.symbol
              )
              const estUsd = coinMeta ? wallet.balance * coinMeta.price : 0
              return (
                <li
                  key={wallet.id}
                  className='flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0'
                >
                  <div className='flex min-w-0 items-center gap-3'>
                    <CryptoCoinIcon symbol={wallet.symbol} className='size-8' />
                    <div className='min-w-0 space-y-0.5'>
                      <p className='text-sm font-medium'>{wallet.name}</p>
                      <div className='flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground'>
                        <span>{wallet.network}</span>
                        <span aria-hidden='true'>·</span>
                        <button
                          type='button'
                          onClick={() => handleCopyAddress(wallet.address)}
                          aria-label={`Copy ${wallet.name} address`}
                          className='inline-flex items-center gap-1 rounded px-1 py-0.5 font-mono text-xs hover:bg-muted hover:text-foreground'
                        >
                          {wallet.address}
                          <Copy className='size-3' aria-hidden='true' />
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className='ms-auto flex items-center gap-3'>
                    <div className='text-end'>
                      <p className='text-sm font-medium tabular-nums'>
                        {formatWalletBalance(wallet.balance, wallet.decimals)}{' '}
                        {wallet.symbol}
                      </p>
                      <p className='text-xs text-muted-foreground tabular-nums'>
                        {formatUsd(estUsd, 2)} · {wallet.change24h}
                      </p>
                    </div>
                    <Button
                      type='button'
                      size='sm'
                      variant='outline'
                      onClick={() => {
                        setWalletsOpen(false)
                        handleSelectCoin(wallet.symbol, true)
                      }}
                    >
                      Trade
                    </Button>
                  </div>
                </li>
              )
            })}
          </ul>
        </DialogContent>
      </Dialog>

      <Dialog open={activitiesOpen} onOpenChange={setActivitiesOpen}>
        <DialogContent className='sm:max-w-lg'>
          <DialogHeader>
            <DialogTitle>All Recent Activities</DialogTitle>
            <DialogDescription>
              Full demo transaction history across connected crypto wallets.
            </DialogDescription>
          </DialogHeader>

          <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
            <div className='relative flex-1'>
              <Search
                className='pointer-events-none absolute start-2.5 top-2.5 size-4 text-muted-foreground'
                aria-hidden='true'
              />
              <Input
                value={activityQuery}
                onChange={(e) => setActivityQuery(e.target.value)}
                placeholder='Search asset or type...'
                aria-label='Search crypto activities'
                className='ps-8'
              />
            </div>
            <Button
              type='button'
              size='sm'
              variant='outline'
              onClick={() => {
                downloadCsv(
                  'volum-crypto-activities.csv',
                  [
                    'asset',
                    'symbol',
                    'type',
                    'timestamp',
                    'quantity',
                    'usd_value',
                  ],
                  filteredActivities.map((a) => [
                    a.name,
                    a.symbol,
                    a.type,
                    a.timestamp,
                    a.quantity,
                    a.usdValue.toFixed(2),
                  ])
                )
                toast.success('Exported filtered activities (CSV).')
              }}
            >
              <Download className='me-1.5 size-3.5' aria-hidden='true' />
              Export CSV
            </Button>
          </div>

          <Tabs
            value={activityFilter}
            onValueChange={(value) =>
              setActivityFilter(value as 'All' | CryptoActivityType)
            }
          >
            <TabsList className='grid w-full grid-cols-4'>
              <TabsTrigger value='All'>All</TabsTrigger>
              <TabsTrigger value='Buy'>Buy</TabsTrigger>
              <TabsTrigger value='Sell'>Sell</TabsTrigger>
              <TabsTrigger value='Send'>Send</TabsTrigger>
            </TabsList>
          </Tabs>

          {filteredActivities.length === 0 ? (
            <div className='rounded-lg border border-dashed py-8 text-center text-sm text-muted-foreground'>
              No matching transactions found.
            </div>
          ) : (
            <ul className='max-h-[340px] divide-y overflow-y-auto pe-1'>
              {filteredActivities.map((activity) => (
                <ActivityRow key={activity.id} activity={activity} />
              ))}
            </ul>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
