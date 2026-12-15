import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { overviewData } from './overview-data'

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

export function Overview() {
  return (
    <figure className='m-0'>
      <figcaption className='sr-only'>
        Monthly revenue bar chart from January through December
      </figcaption>
      <ResponsiveContainer width='100%' height={350}>
        <BarChart data={[...overviewData]}>
          <XAxis
            dataKey='name'
            stroke='var(--muted-foreground)'
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            direction='ltr'
            stroke='var(--muted-foreground)'
            fontSize={12}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => currencyFormatter.format(Number(value))}
          />
          <Tooltip
            cursor={{ fill: 'var(--muted)', opacity: 0.4 }}
            formatter={(value) => [
              currencyFormatter.format(Number(value)),
              'Revenue',
            ]}
            contentStyle={{
              backgroundColor: 'var(--popover)',
              borderColor: 'var(--border)',
              borderRadius: 'var(--radius)',
              color: 'var(--popover-foreground)',
            }}
          />
          <Bar
            isAnimationActive={false}
            dataKey='total'
            fill='currentColor'
            radius={[4, 4, 0, 0]}
            className='fill-primary'
          />
        </BarChart>
      </ResponsiveContainer>
    </figure>
  )
}
