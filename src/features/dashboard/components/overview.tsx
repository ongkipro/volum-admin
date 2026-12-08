import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

export const overviewData = [
  { name: 'Jan', total: 2400 },
  { name: 'Feb', total: 4850 },
  { name: 'Mar', total: 3620 },
  { name: 'Apr', total: 2980 },
  { name: 'May', total: 4120 },
  { name: 'Jun', total: 5490 },
  { name: 'Jul', total: 3150 },
  { name: 'Aug', total: 3780 },
  { name: 'Sep', total: 4640 },
  { name: 'Oct', total: 3920 },
  { name: 'Nov', total: 4380 },
  { name: 'Dec', total: 5120 },
] as const

export function buildOverviewCsv(
  rows: readonly { name: string; total: number }[] = overviewData
) {
  const lines = [
    'month,revenue_usd',
    ...rows.map((r) => `${r.name},${r.total}`),
  ]
  return `${lines.join('\n')}\n`
}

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
