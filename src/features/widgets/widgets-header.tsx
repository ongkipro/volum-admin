import { Link } from '@tanstack/react-router'
import { cn } from '@/lib/utils'

type WidgetCategory = 'fitness' | 'ecommerce' | 'analytics'

const WIDGET_LINKS: { id: WidgetCategory; label: string; to: string }[] = [
  { id: 'fitness', label: 'Fitness', to: '/widgets/fitness' },
  { id: 'ecommerce', label: 'E-commerce', to: '/widgets/ecommerce' },
  { id: 'analytics', label: 'Analytics', to: '/widgets/analytics' },
]

export function WidgetsHeader({ active }: { active: WidgetCategory }) {
  return (
    <div className='flex flex-wrap items-start justify-between gap-4'>
      <div>
        <h1 className='text-2xl font-bold tracking-[-0.02em]'>Widgets</h1>
        <p className='text-sm text-muted-foreground'>
          Ready-made cards you can drop into any dashboard.
        </p>
      </div>

      <nav
        aria-label='Widget categories'
        className='inline-flex flex-wrap items-center gap-1 rounded-lg border bg-muted/40 p-1'
      >
        {WIDGET_LINKS.map((item) => {
          const isActive = item.id === active
          return (
            <Link
              key={item.id}
              to={item.to}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'rounded-md px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm',
                isActive
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {item.label}
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
