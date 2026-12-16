import { Users } from 'lucide-react'
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from 'recharts'
import { KpiCard } from '@/components/dashboard/kpi-card'

const SUBSCRIPTIONS_SERIES = [
  { month: 'Apr', subscribers: 320 },
  { month: 'May', subscribers: 510 },
  { month: 'Jun', subscribers: 420 },
  { month: 'Jul', subscribers: 590 },
  { month: 'Aug', subscribers: 470 },
  { month: 'Sep', subscribers: 640 },
  { month: 'Oct', subscribers: 780 },
  { month: 'Nov', subscribers: 1120 },
]

export function SubscriptionsCard() {
  return (
    <KpiCard
      title='Subscriptions'
      subtitle='New subscribers this month'
      value='+4,850'
      delta='+18.1% vs last month'
      deltaTone='positive'
      icon={<Users className='size-4' />}
      className='h-full'
    >
      <figure className='m-0'>
        <figcaption className='sr-only'>
          Monthly new subscriptions bar chart from April through November
        </figcaption>
        <ResponsiveContainer width='100%' height={110}>
          <BarChart data={SUBSCRIPTIONS_SERIES} margin={{ top: 4, bottom: 0 }}>
            <XAxis
              dataKey='month'
              stroke='var(--muted-foreground)'
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              cursor={{ fill: 'var(--muted)', opacity: 0.35 }}
              contentStyle={{
                backgroundColor: 'var(--popover)',
                borderColor: 'var(--border)',
                borderRadius: 'var(--radius)',
                color: 'var(--popover-foreground)',
                fontSize: '12px',
              }}
            />
            <Bar
              isAnimationActive={false}
              dataKey='subscribers'
              radius={[4, 4, 4, 4]}
            >
              {SUBSCRIPTIONS_SERIES.map((entry, idx) => (
                <Cell
                  key={entry.month}
                  fill={
                    idx === SUBSCRIPTIONS_SERIES.length - 1
                      ? 'var(--primary)'
                      : 'var(--chart-1)'
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </figure>
    </KpiCard>
  )
}
