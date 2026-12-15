import { Copy, Download, FolderUp } from 'lucide-react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { toast } from 'sonner'
import { downloadCsv } from '@/lib/csv'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const ACTIVITY_MINUTES = [
  { day: 'Mon', current: 340, average: 280 },
  { day: 'Tue', current: 390, average: 265 },
  { day: 'Wed', current: 290, average: 295 },
  { day: 'Thu', current: 420, average: 310 },
  { day: 'Fri', current: 315, average: 275 },
  { day: 'Sat', current: 380, average: 260 },
  { day: 'Sun', current: 294, average: 270 },
]

export function ActivityMinutesCard() {
  const handleExportCsv = () => {
    downloadCsv(
      'volum-activity-minutes-demo.csv',
      ['day', 'this_week_min', 'average_min'],
      ACTIVITY_MINUTES.map((r) => [r.day, r.current, r.average])
    )
    toast.success('Exported weekly activity minutes (CSV).')
  }

  const handleCopySummary = async () => {
    const summary = 'This week: 2,429 min | Weekly average: 1,955 min'
    try {
      await navigator.clipboard.writeText(summary)
      toast.success('Activity summary copied to clipboard.')
    } catch {
      toast.info(summary)
    }
  }

  return (
    <Card className='flex h-full flex-col justify-between gap-4 shadow-none'>
      <CardHeader className='flex flex-row items-start justify-between gap-4 space-y-0 pb-0'>
        <div className='space-y-1'>
          <CardTitle className='text-base font-semibold'>
            Exercise Minutes
          </CardTitle>
          <CardDescription className='text-xs'>
            Your weekly activity is ahead of your trailing average.
          </CardDescription>
        </div>
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button
              type='button'
              variant='outline'
              size='sm'
              className='h-8 shrink-0 gap-1.5'
            >
              <FolderUp className='size-3.5' aria-hidden='true' />
              Export
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end'>
            <DropdownMenuItem onSelect={handleExportCsv}>
              <Download className='size-4' aria-hidden='true' />
              Export CSV
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={handleCopySummary}>
              <Copy className='size-4' aria-hidden='true' />
              Copy summary
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>

      <CardContent className='space-y-4'>
        <div className='flex flex-wrap items-center gap-6'>
          <div className='space-y-0.5'>
            <div className='flex items-center gap-1.5 text-xs text-muted-foreground'>
              <span
                className='inline-block size-2 rounded-full bg-primary'
                aria-hidden='true'
              />
              This week
            </div>
            <p className='text-xl font-bold tabular-nums'>
              2,429{' '}
              <span className='text-xs font-normal text-muted-foreground'>
                min
              </span>
            </p>
          </div>
          <div className='space-y-0.5'>
            <div className='flex items-center gap-1.5 text-xs text-muted-foreground'>
              <span
                className='inline-block size-2 rounded-full bg-muted-foreground/60'
                aria-hidden='true'
              />
              Average
            </div>
            <p className='text-xl font-bold tabular-nums'>
              1,955{' '}
              <span className='text-xs font-normal text-muted-foreground'>
                min
              </span>
            </p>
          </div>
        </div>

        <figure className='m-0'>
          <figcaption className='sr-only'>
            Daily activity minutes compared against baseline average from Monday
            to Sunday
          </figcaption>
          <ResponsiveContainer width='100%' height={210}>
            <LineChart
              data={ACTIVITY_MINUTES}
              margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray='3 3'
                vertical={false}
                stroke='var(--border)'
              />
              <XAxis
                dataKey='day'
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
                  fontSize: '12px',
                }}
              />
              <Line
                isAnimationActive={false}
                type='monotone'
                dataKey='current'
                name='This week'
                stroke='var(--primary)'
                strokeWidth={2}
                dot={{ r: 3, fill: 'var(--primary)' }}
                activeDot={{ r: 5 }}
              />
              <Line
                isAnimationActive={false}
                type='monotone'
                dataKey='average'
                name='Average'
                stroke='var(--chart-2)'
                strokeWidth={2}
                strokeDasharray='4 4'
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </figure>
      </CardContent>
    </Card>
  )
}
