import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

const data = [
  { name: 'Mon', clicks: 420, uniques: 310 },
  { name: 'Tue', clicks: 560, uniques: 390 },
  { name: 'Wed', clicks: 495, uniques: 350 },
  { name: 'Thu', clicks: 710, uniques: 485 },
  { name: 'Fri', clicks: 640, uniques: 430 },
  { name: 'Sat', clicks: 380, uniques: 270 },
  { name: 'Sun', clicks: 455, uniques: 325 },
]

export function AnalyticsChart() {
  return (
    <figure className='m-0'>
      <figcaption className='sr-only'>
        Weekly clicks and unique visitors area chart from Monday through Sunday
      </figcaption>
      <ResponsiveContainer width='100%' height={300}>
        <AreaChart data={data}>
          <XAxis
            dataKey='name'
            stroke='var(--muted-foreground)'
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke='var(--muted-foreground)'
            fontSize={12}
            tickLine={false}
            axisLine={false}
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
            dataKey='clicks'
            name='Clicks'
            stroke='currentColor'
            className='text-primary'
            fill='currentColor'
            fillOpacity={0.15}
          />
          <Area
            isAnimationActive={false}
            type='monotone'
            dataKey='uniques'
            name='Unique visitors'
            stroke='currentColor'
            className='text-muted-foreground'
            fill='currentColor'
            fillOpacity={0.1}
          />
        </AreaChart>
      </ResponsiveContainer>
    </figure>
  )
}
