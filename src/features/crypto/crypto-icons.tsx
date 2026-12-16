import { useId } from 'react'
import { cn } from '@/lib/utils'

export type CryptoSymbol =
  | 'BTC'
  | 'ETH'
  | 'AVAX'
  | 'SOL'
  | 'USDT'
  | 'XRP'
  | 'DOGE'
  | 'TON'

type CryptoCoinIconProps = {
  symbol: CryptoSymbol
  className?: string
}

/**
 * Self-contained inline SVG coin marks aligned to light and dark admin surfaces.
 */
export function CryptoCoinIcon({ symbol, className }: CryptoCoinIconProps) {
  const uid = useId().replace(/:/g, '')
  const sharedClass = cn('size-8 shrink-0', className)

  switch (symbol) {
    case 'BTC':
      return (
        <svg
          viewBox='0 0 32 32'
          fill='none'
          aria-hidden='true'
          className={sharedClass}
        >
          <circle cx='16' cy='16' r='15' fill='#F7931A' />
          <path
            d='M21.8 14.3c.3-2-1.2-3.1-3.3-3.8l.7-2.7-1.7-.4-.7 2.6c-.4-.1-.9-.2-1.4-.3l.7-2.6-1.7-.4-.7 2.7c-.4-.1-.7-.2-1-.2l-2.3-.6-.4 1.8s1.2.3 1.2.3c.7.2.8.6.8 1l-.8 3.2c0 .1.1.1.2.1l-.2-.1-1.1 4.4c-.1.2-.3.5-.8.4 0 0-1.2-.3-1.2-.3l-.8 1.9 2.2.5c.4.1.8.2 1.2.3l-.7 2.8 1.7.4.7-2.7c.5.1.9.2 1.4.3l-.7 2.7 1.7.4.7-2.8c2.9.5 5 .3 5.9-2.3.7-2.1 0-3.3-1.6-4.1 1.1-.2 1.9-1 2.1-2.5Zm-3.8 5.3c-.5 2.1-4 1-5.1.7l.9-3.7c1.1.3 4.8.8 4.2 3Zm.5-5.3c-.5 1.9-3.4.9-4.3.7l.8-3.3c1 .2 4 .7 3.5 2.6Z'
            fill='#FFFFFF'
          />
        </svg>
      )

    case 'ETH':
      return (
        <svg
          viewBox='0 0 32 32'
          fill='none'
          aria-hidden='true'
          className={sharedClass}
        >
          <path d='M16 3L8.2 16.1L16 20.7V3Z' fill='#8C92B8' />
          <path d='M16 3V20.7L23.8 16.1L16 3Z' fill='#62688F' />
          <path d='M16 20.7L8.2 16.1L16 12.6V20.7Z' fill='#C1C6E0' />
          <path d='M16 20.7V12.6L23.8 16.1L16 20.7Z' fill='#454A75' />
          <path d='M16 22.3L8.2 17.7L16 29V22.3Z' fill='#8C92B8' />
          <path d='M16 22.3V29L23.8 17.7L16 22.3Z' fill='#454A75' />
        </svg>
      )

    case 'AVAX':
      return (
        <svg
          viewBox='0 0 32 32'
          fill='none'
          aria-hidden='true'
          className={sharedClass}
        >
          <circle cx='16' cy='16' r='15' fill='#E84142' />
          <path
            d='M16.1 8.5c-.4-.7-1-.7-1.4 0L7.8 20.6c-.4.7-.1 1.4.7 1.4h3.9c.6 0 1-.3 1.4-.9l4.2-7.5c.3-.6.3-1.2 0-1.8L16.1 8.5Z'
            fill='#FFFFFF'
          />
          <path
            d='M20.9 16.9c-.3-.6-.9-.6-1.3 0l-2.3 3.9c-.3.6 0 1.2.7 1.2h4.6c.7 0 1-.6.7-1.2l-2.4-3.9Z'
            fill='#FFFFFF'
          />
        </svg>
      )

    case 'SOL': {
      const gradId = `sol-grad-${uid}`
      return (
        <svg
          viewBox='0 0 32 32'
          fill='none'
          aria-hidden='true'
          className={sharedClass}
        >
          <defs>
            <linearGradient
              id={gradId}
              x1='5'
              y1='27'
              x2='27'
              y2='5'
              gradientUnits='userSpaceOnUse'
            >
              <stop offset='0%' stopColor='#00FFA3' />
              <stop offset='50%' stopColor='#03E1FF' />
              <stop offset='100%' stopColor='#DC1FFF' />
            </linearGradient>
          </defs>
          <path
            d='M8.5 10.6c.2-.2.5-.3.8-.3h17.2c.5 0 .7.6.4.9l-3.4 3.4c-.2.2-.5.3-.8.3H5.5c-.5 0-.7-.6-.4-.9l3.4-3.4Z'
            fill={`url(#${gradId})`}
          />
          <path
            d='M5.5 15.8c.2-.2.5-.3.8-.3h17.2c.5 0 .7.6.4.9l-3.4 3.4c-.2.2-.5.3-.8.3H2.5c-.5 0-.7-.6-.4-.9l3.4-3.4Z'
            transform='translate(3 0)'
            fill={`url(#${gradId})`}
          />
          <path
            d='M8.5 21.1c.2-.2.5-.3.8-.3h17.2c.5 0 .7.6.4.9l-3.4 3.4c-.2.2-.5.3-.8.3H5.5c-.5 0-.7-.6-.4-.9l3.4-3.4Z'
            fill={`url(#${gradId})`}
          />
        </svg>
      )
    }

    case 'USDT':
      return (
        <svg
          viewBox='0 0 32 32'
          fill='none'
          aria-hidden='true'
          className={sharedClass}
        >
          <circle cx='16' cy='16' r='15' fill='#26A17B' />
          <path
            d='M17.8 14.3v-2.1h4.8V9H9.4v3.2h4.8v2.1c-3.9.2-6.8 1-6.8 1.9s2.9 1.7 6.8 1.9v6.7h3.6v-6.7c3.9-.2 6.8-1 6.8-1.9s-2.9-1.7-6.8-1.9Zm0 3.2c-.1 0-.9.1-1.8.1-.8 0-1.5 0-1.8-.1-3.1-.1-5.4-.7-5.4-1.3s2.3-1.2 5.4-1.3v2.1c.3 0 1 .1 1.8.1 1 0 1.6-.1 1.8-.1v-2.1c3.1.1 5.4.7 5.4 1.3s-2.3 1.2-5.4 1.3Z'
            fill='#FFFFFF'
          />
        </svg>
      )

    case 'XRP':
      return (
        <svg
          viewBox='0 0 32 32'
          fill='none'
          aria-hidden='true'
          className={sharedClass}
        >
          <circle
            cx='16'
            cy='16'
            r='14.25'
            className='fill-muted stroke-border'
            strokeWidth='1.5'
          />
          <path
            d='M22.2 9.5h2.3l-4.8 4.7a5.3 5.3 0 0 1-7.4 0L7.5 9.5h2.3l3.7 3.6a3.6 3.6 0 0 0 5 0l3.7-3.6Zm-12.4 13H7.5l4.8-4.7a5.3 5.3 0 0 1 7.4 0l4.8 4.7h-2.3l-3.7-3.6a3.6 3.6 0 0 0-5 0l-3.7 3.6Z'
            fill='currentColor'
          />
        </svg>
      )

    case 'DOGE':
      return (
        <svg
          viewBox='0 0 32 32'
          fill='none'
          aria-hidden='true'
          className={sharedClass}
        >
          <circle cx='16' cy='16' r='15' fill='#C2A633' />
          <circle
            cx='16'
            cy='16'
            r='12.5'
            fill='#E1C14B'
            stroke='#F6ECD1'
            strokeWidth='1.2'
          />
          <path
            d='M12 10h4.2c3.8 0 6.3 2.4 6.3 6s-2.5 6-6.3 6H12V10Zm2.6 2.3v7.4h1.6c2.2 0 3.6-1.4 3.6-3.7s-1.4-3.7-3.6-3.7h-1.6Z'
            fill='#FFFFFF'
          />
          <rect x='9.5' y='14.8' width='8' height='2.2' rx='1' fill='#FFFFFF' />
        </svg>
      )

    case 'TON':
      return (
        <svg
          viewBox='0 0 32 32'
          fill='none'
          aria-hidden='true'
          className={sharedClass}
        >
          <circle cx='16' cy='16' r='15' fill='#0098EA' />
          <path
            d='M10.4 10.5h11.2c1.2 0 1.9 1.3 1.3 2.4L16.7 23.5c-.3.5-1.1.5-1.4 0L9.1 12.9c-.6-1.1.1-2.4 1.3-2.4Zm4.7 2.2H11l4.1 7.1v-7.1Zm1.8 0v7.1l4.1-7.1h-4.1Z'
            fill='#FFFFFF'
          />
        </svg>
      )
  }
}
