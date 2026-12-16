import { DollarSign } from 'lucide-react'
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from 'recharts'
import { KpiCard } from '@/components/dashboard/kpi-card'

const REVENUE_SERIES = [
  { month: 'Apr', revenue: 8400 },
  { month: 'May', revenue: 9600 },
  { month: 'Jun', revenue: 9100 },
  { month: 'Jul', revenue: 11200 },
  { month: 'Aug', revenue: 10850 },
  { month: 'Sep', revenue: 12900 },
  { month: 'Oct', revenue: 13800 },
  { month: 'Nov', revenue: 15231 },
]

export function RevenueSparkCard() {
  return (
    <KpiCard
      title='Total Revenue'
      subtitle='Revenue this month'
      value='$15,231.89'
      delta='+20.1% vs last month'
      deltaTone='positive'
      icon={<DollarSign className='size-4' />}
      className='h-full'
    >
      <figure className='m-0'>
        <figcaption className='sr-only'>
          Monthly revenue trend area chart from April through November
        </figcaption>
        <ResponsiveContainer width='100%' height={110}>
          <AreaChart
            data={REVENUE_SERIES}
            margin={{ top: 6, right: 14, left: 6, bottom: 0 }}
          >
            <defs>
              <linearGradient
                id='revenueSparkGradient'
                x1='0'
                y1='0'
                x2='0'
                y2='1'
              >
                <stop
                  offset='5%'
                  stopColor='var(--primary)'
                  stopOpacity={0.22}
                />
                <stop offset='95%' stopColor='var(--primary)' stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey='month'
              interval={0}
              padding={{ left: 6, right: 6 }}
              stroke='var(--muted-foreground)'
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              formatter={(value) => [
                `$${Number(value).toLocaleString('en-US')}`,
                'Revenue',
              ]}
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
              dataKey='revenue'
              stroke='var(--primary)'
              strokeWidth={2}
              fill='url(#revenueSparkGradient)'
            />
          </AreaChart>
        </ResponsiveContainer>
      </figure>
    </KpiCard>
  )
}
