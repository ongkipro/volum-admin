import type { CryptoSymbol } from './crypto-icons'

type CryptoCoin = {
  symbol: CryptoSymbol
  name: string
  price: number
  change24h: string
  networkFeeUsd: number
  settlementNote: string
  defaultTradeQty: string
}

export type CryptoWallet = {
  id: string
  name: string
  symbol: CryptoSymbol
  balance: number
  decimals: number
  address: string
  network: string
  change24h: string
}

export type CryptoActivityType = 'Buy' | 'Sell' | 'Send'

export type CryptoActivity = {
  id: string
  name: string
  symbol: CryptoSymbol
  type: CryptoActivityType
  timestamp: string
  quantity: string
  usdValue: number
}

export type PortfolioRange = '1M' | '2M' | '6M' | 'Max'

type PortfolioPoint = {
  date: string
  value: number
}

type PortfolioRangeSummary = {
  inUsd: number
  outUsd: number
  incomeUsd: number
  expensesUsd: number
  tradingFeesUsd: number
  realisedGainsUsd: number
}

type PortfolioRangeSeries = {
  changeLabel: string
  costBasis: number
  unrealizedGains: number
  yDomain: [number, number]
  yTicks: number[]
  summary: PortfolioRangeSummary
  points: PortfolioPoint[]
}

export const CRYPTO_COINS: CryptoCoin[] = [
  {
    symbol: 'BTC',
    name: 'Bitcoin',
    price: 46200,
    change24h: '+4.2%',
    networkFeeUsd: 1.2,
    settlementNote: 'Settles in about 10 minutes',
    defaultTradeQty: '0.0105',
  },
  {
    symbol: 'AVAX',
    name: 'Avalanche',
    price: 34.7,
    change24h: '+2.8%',
    networkFeeUsd: 0.15,
    settlementNote: 'Settles in about 10 seconds',
    defaultTradeQty: '10.00',
  },
  {
    symbol: 'ETH',
    name: 'Ethereum',
    price: 3049.92,
    change24h: '+5.4%',
    networkFeeUsd: 2.4,
    settlementNote: 'Settles in about 2 minutes',
    defaultTradeQty: '0.2500',
  },
  {
    symbol: 'SOL',
    name: 'Solana',
    price: 188.4,
    change24h: '+6.1%',
    networkFeeUsd: 0.01,
    settlementNote: 'Settles in about 5 seconds',
    defaultTradeQty: '2.50',
  },
  {
    symbol: 'USDT',
    name: 'Tether',
    price: 1,
    change24h: '0.0%',
    networkFeeUsd: 1.0,
    settlementNote: 'Settles in about 1 minute',
    defaultTradeQty: '500.00',
  },
  {
    symbol: 'XRP',
    name: 'XRP',
    price: 2.42,
    change24h: '+1.9%',
    networkFeeUsd: 0.01,
    settlementNote: 'Settles in about 5 seconds',
    defaultTradeQty: '200.00',
  },
  {
    symbol: 'DOGE',
    name: 'Dogecoin',
    price: 0.157,
    change24h: '-1.4%',
    networkFeeUsd: 0.1,
    settlementNote: 'Settles in about 1 minute',
    defaultTradeQty: '2500',
  },
]

export const INITIAL_WALLETS: CryptoWallet[] = [
  {
    id: 'wallet-btc',
    name: 'Bitcoin Wallet',
    symbol: 'BTC',
    balance: 4.434953,
    decimals: 6,
    address: 'bc1q8f4r...94kx',
    network: 'Bitcoin Mainnet',
    change24h: '+4.2%',
  },
  {
    id: 'wallet-eth',
    name: 'Ethereum Wallet',
    symbol: 'ETH',
    balance: 4.434953,
    decimals: 6,
    address: '0x74c2a1...e19a',
    network: 'Ethereum ERC-20',
    change24h: '+5.4%',
  },
  {
    id: 'wallet-avax',
    name: 'Avalanche Wallet',
    symbol: 'AVAX',
    balance: 3.434953,
    decimals: 6,
    address: '0x9b18f0...44cd',
    network: 'Avalanche C-Chain',
    change24h: '+2.8%',
  },
  {
    id: 'wallet-sol',
    name: 'Solana Wallet',
    symbol: 'SOL',
    balance: 12.5084,
    decimals: 6,
    address: '7xKXtg2C...9pLm',
    network: 'Solana Mainnet',
    change24h: '+6.1%',
  },
  {
    id: 'wallet-usdt',
    name: 'Tether Wallet',
    symbol: 'USDT',
    balance: 2500,
    decimals: 2,
    address: '0x74c2a1...e19a',
    network: 'Ethereum ERC-20',
    change24h: '0.0%',
  },
]

export const INITIAL_ACTIVITIES: CryptoActivity[] = [
  {
    id: 'act-1',
    name: 'Ethereum',
    symbol: 'ETH',
    type: 'Buy',
    timestamp: 'Nov 28, 2024 · 11:34 PM',
    quantity: '1.2500',
    usdValue: 3812.4,
  },
  {
    id: 'act-2',
    name: 'Bitcoin',
    symbol: 'BTC',
    type: 'Buy',
    timestamp: 'Nov 12, 2024 · 11:34 PM',
    quantity: '0.0842',
    usdValue: 3980.93,
  },
  {
    id: 'act-3',
    name: 'Tether',
    symbol: 'USDT',
    type: 'Buy',
    timestamp: 'Nov 12, 2024 · 09:15 AM',
    quantity: '2,500.00',
    usdValue: 2500.0,
  },
  {
    id: 'act-4',
    name: 'Dogecoin',
    symbol: 'DOGE',
    type: 'Sell',
    timestamp: 'Nov 10, 2024 · 11:34 PM',
    quantity: '12,500',
    usdValue: 1962.5,
  },
  {
    id: 'act-5',
    name: 'Avalanche',
    symbol: 'AVAX',
    type: 'Send',
    timestamp: 'Oct 22, 2024 · 04:10 PM',
    quantity: '35.00',
    usdValue: 1214.5,
  },
  {
    id: 'act-6',
    name: 'Toncoin',
    symbol: 'TON',
    type: 'Sell',
    timestamp: 'Sep 04, 2024 · 11:34 PM',
    quantity: '420.00',
    usdValue: 2184.0,
  },
  {
    id: 'act-7',
    name: 'Solana',
    symbol: 'SOL',
    type: 'Buy',
    timestamp: 'Aug 18, 2024 · 02:18 PM',
    quantity: '12.5084',
    usdValue: 2356.58,
  },
  {
    id: 'act-8',
    name: 'Bitcoin',
    symbol: 'BTC',
    type: 'Send',
    timestamp: 'Aug 03, 2024 · 06:42 PM',
    quantity: '0.1500',
    usdValue: 6930.0,
  },
  {
    id: 'act-9',
    name: 'Ethereum',
    symbol: 'ETH',
    type: 'Buy',
    timestamp: 'Jul 21, 2024 · 10:05 AM',
    quantity: '0.8500',
    usdValue: 2592.43,
  },
]

export const OVERVIEW_SPARKLINE_DATA: PortfolioPoint[] = [
  { date: 'Oct 28', value: 39400 },
  { date: 'Oct 29', value: 39850 },
  { date: 'Oct 30', value: 40350 },
  { date: 'Oct 31', value: 40620 },
  { date: 'Nov 1', value: 40480 },
  { date: 'Nov 2', value: 41050 },
  { date: 'Nov 3', value: 41680 },
  { date: 'Nov 4', value: 42150 },
  { date: 'Nov 5', value: 41920 },
  { date: 'Nov 6', value: 41580 },
  { date: 'Nov 7', value: 41490 },
  { date: 'Nov 8', value: 41960 },
  { date: 'Nov 9', value: 42540 },
  { date: 'Nov 10', value: 42890 },
  { date: 'Nov 11', value: 43420 },
  { date: 'Nov 12', value: 44180 },
  { date: 'Nov 13', value: 44820 },
  { date: 'Nov 14', value: 45190 },
  { date: 'Nov 15', value: 45040 },
  { date: 'Nov 16', value: 44690 },
  { date: 'Nov 17', value: 44510 },
  { date: 'Nov 18', value: 44890 },
  { date: 'Nov 19', value: 44960 },
  { date: 'Nov 20', value: 44780 },
  { date: 'Nov 21', value: 45020 },
  { date: 'Nov 22', value: 45610 },
  { date: 'Nov 23', value: 46080 },
  { date: 'Nov 24', value: 46200 },
]

export const PORTFOLIO_RANGE_DATA: Record<
  PortfolioRange,
  PortfolioRangeSeries
> = {
  '1M': {
    changeLabel: '+11.63%',
    costBasis: 38950,
    unrealizedGains: 7250,
    yDomain: [40500, 46500],
    yTicks: [40500, 42000, 43500, 45000, 46500],
    summary: {
      inUsd: 6250,
      outUsd: 3810,
      incomeUsd: 42,
      expensesUsd: 18,
      tradingFeesUsd: 36,
      realisedGainsUsd: 1240,
    },
    points: [
      { date: 'Oct 27', value: 41390 },
      { date: 'Oct 28', value: 41640 },
      { date: 'Oct 29', value: 41890 },
      { date: 'Oct 30', value: 42060 },
      { date: 'Oct 31', value: 42310 },
      { date: 'Nov 1', value: 42940 },
      { date: 'Nov 2', value: 42620 },
      { date: 'Nov 3', value: 42790 },
      { date: 'Nov 4', value: 42510 },
      { date: 'Nov 5', value: 42680 },
      { date: 'Nov 6', value: 42490 },
      { date: 'Nov 7', value: 42840 },
      { date: 'Nov 8', value: 43120 },
      { date: 'Nov 9', value: 43260 },
      { date: 'Nov 10', value: 43680 },
      { date: 'Nov 11', value: 44140 },
      { date: 'Nov 12', value: 44420 },
      { date: 'Nov 13', value: 44760 },
      { date: 'Nov 14', value: 44910 },
      { date: 'Nov 15', value: 44880 },
      { date: 'Nov 16', value: 44540 },
      { date: 'Nov 17', value: 44780 },
      { date: 'Nov 18', value: 44890 },
      { date: 'Nov 19', value: 44790 },
      { date: 'Nov 20', value: 45060 },
      { date: 'Nov 21', value: 45320 },
      { date: 'Nov 22', value: 45840 },
      { date: 'Nov 23', value: 46140 },
      { date: 'Nov 24', value: 46200 },
    ],
  },
  '2M': {
    changeLabel: '+8.56%',
    costBasis: 38950,
    unrealizedGains: 7250,
    yDomain: [40500, 46500],
    yTicks: [40500, 42000, 43500, 45000, 46500],
    summary: {
      inUsd: 11400,
      outUsd: 7920,
      incomeUsd: 85,
      expensesUsd: 31,
      tradingFeesUsd: 74,
      realisedGainsUsd: 2610,
    },
    points: [
      { date: 'Sep 29', value: 42560 },
      { date: 'Oct 1', value: 42780 },
      { date: 'Oct 3', value: 42210 },
      { date: 'Oct 5', value: 41950 },
      { date: 'Oct 6', value: 42420 },
      { date: 'Oct 8', value: 42890 },
      { date: 'Oct 10', value: 43180 },
      { date: 'Oct 12', value: 42650 },
      { date: 'Oct 13', value: 42140 },
      { date: 'Oct 15', value: 41680 },
      { date: 'Oct 17', value: 41420 },
      { date: 'Oct 19', value: 41890 },
      { date: 'Oct 20', value: 42120 },
      { date: 'Oct 22', value: 41750 },
      { date: 'Oct 24', value: 41480 },
      { date: 'Oct 26', value: 41290 },
      { date: 'Oct 27', value: 41390 },
      { date: 'Oct 29', value: 41980 },
      { date: 'Oct 31', value: 42410 },
      { date: 'Nov 3', value: 42890 },
      { date: 'Nov 5', value: 42640 },
      { date: 'Nov 7', value: 42910 },
      { date: 'Nov 10', value: 43740 },
      { date: 'Nov 12', value: 44490 },
      { date: 'Nov 14', value: 44940 },
      { date: 'Nov 16', value: 44580 },
      { date: 'Nov 18', value: 44960 },
      { date: 'Nov 20', value: 45190 },
      { date: 'Nov 22', value: 45880 },
      { date: 'Nov 24', value: 46200 },
    ],
  },
  '6M': {
    changeLabel: '+13.67%',
    costBasis: 38950,
    unrealizedGains: 7250,
    yDomain: [37500, 47500],
    yTicks: [37500, 40000, 42500, 45000, 47500],
    summary: {
      inUsd: 28900,
      outUsd: 19350,
      incomeUsd: 260,
      expensesUsd: 94,
      tradingFeesUsd: 212,
      realisedGainsUsd: 6480,
    },
    points: [
      { date: 'Jun 12', value: 40640 },
      { date: 'Jun 17', value: 41120 },
      { date: 'Jun 22', value: 39850 },
      { date: 'Jun 27', value: 39420 },
      { date: 'Jul 2', value: 40180 },
      { date: 'Jul 7', value: 40890 },
      { date: 'Jul 12', value: 41650 },
      { date: 'Jul 17', value: 42490 },
      { date: 'Jul 22', value: 42140 },
      { date: 'Jul 27', value: 43050 },
      { date: 'Aug 2', value: 42520 },
      { date: 'Aug 7', value: 41280 },
      { date: 'Aug 12', value: 40840 },
      { date: 'Aug 17', value: 41390 },
      { date: 'Aug 22', value: 41920 },
      { date: 'Aug 27', value: 42650 },
      { date: 'Sep 2', value: 41780 },
      { date: 'Sep 7', value: 41120 },
      { date: 'Sep 12', value: 41690 },
      { date: 'Sep 17', value: 42410 },
      { date: 'Sep 23', value: 43120 },
      { date: 'Sep 28', value: 42680 },
      { date: 'Oct 4', value: 42240 },
      { date: 'Oct 9', value: 43080 },
      { date: 'Oct 14', value: 41890 },
      { date: 'Oct 19', value: 42060 },
      { date: 'Oct 24', value: 41490 },
      { date: 'Oct 29', value: 42040 },
      { date: 'Nov 3', value: 42820 },
      { date: 'Nov 8', value: 43260 },
      { date: 'Nov 12', value: 44450 },
      { date: 'Nov 15', value: 44910 },
      { date: 'Nov 18', value: 44870 },
      { date: 'Nov 20', value: 45120 },
      { date: 'Nov 22', value: 45840 },
      { date: 'Nov 24', value: 46200 },
    ],
  },
  Max: {
    changeLabel: '+49.13%',
    costBasis: 38950,
    unrealizedGains: 7250,
    yDomain: [30000, 50000],
    yTicks: [30000, 35000, 40000, 45000, 50000],
    summary: {
      inUsd: 62556,
      outUsd: 41039,
      incomeUsd: 512,
      expensesUsd: 188,
      tradingFeesUsd: 431,
      realisedGainsUsd: 11688,
    },
    points: [
      { date: 'Jan 1', value: 30980 },
      { date: 'Jan 9', value: 31640 },
      { date: 'Jan 16', value: 31290 },
      { date: 'Jan 24', value: 30850 },
      { date: 'Feb 1', value: 31920 },
      { date: 'Feb 8', value: 32840 },
      { date: 'Feb 16', value: 33910 },
      { date: 'Feb 24', value: 35120 },
      { date: 'Mar 3', value: 36480 },
      { date: 'Mar 12', value: 37920 },
      { date: 'Mar 21', value: 36850 },
      { date: 'Mar 29', value: 38140 },
      { date: 'Apr 6', value: 37420 },
      { date: 'Apr 14', value: 36180 },
      { date: 'Apr 22', value: 38490 },
      { date: 'May 2', value: 39820 },
      { date: 'May 10', value: 41250 },
      { date: 'May 18', value: 42190 },
      { date: 'May 26', value: 41680 },
      { date: 'Jun 4', value: 42340 },
      { date: 'Jun 12', value: 40640 },
      { date: 'Jun 20', value: 39950 },
      { date: 'Jun 29', value: 40480 },
      { date: 'Jul 8', value: 41520 },
      { date: 'Jul 16', value: 42640 },
      { date: 'Jul 24', value: 42910 },
      { date: 'Aug 2', value: 43840 },
      { date: 'Aug 10', value: 42490 },
      { date: 'Aug 18', value: 41620 },
      { date: 'Aug 26', value: 42780 },
      { date: 'Sep 2', value: 41790 },
      { date: 'Sep 10', value: 41340 },
      { date: 'Sep 18', value: 42180 },
      { date: 'Sep 26', value: 42760 },
      { date: 'Oct 5', value: 41950 },
      { date: 'Oct 13', value: 42140 },
      { date: 'Oct 20', value: 41890 },
      { date: 'Oct 27', value: 41390 },
      { date: 'Nov 1', value: 42940 },
      { date: 'Nov 5', value: 42680 },
      { date: 'Nov 9', value: 43260 },
      { date: 'Nov 12', value: 44420 },
      { date: 'Nov 15', value: 44880 },
      { date: 'Nov 18', value: 44890 },
      { date: 'Nov 20', value: 45060 },
      { date: 'Nov 22', value: 45840 },
      { date: 'Nov 23', value: 46140 },
      { date: 'Nov 24', value: 46200 },
    ],
  },
}

export function formatUsd(value: number, decimals = 0): string {
  return `$${value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`
}

export function formatAxisK(value: number): string {
  const k = value / 1000
  const label = Number.isInteger(k) ? String(k) : k.toFixed(1)
  return `$${label}K`
}

export function formatWalletBalance(balance: number, decimals: number): string {
  return balance.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}
