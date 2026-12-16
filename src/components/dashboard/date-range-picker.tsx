import { useState } from 'react'
import {
  endOfMonth,
  endOfWeek,
  format,
  startOfDay,
  startOfMonth,
  startOfWeek,
  startOfYear,
  subDays,
  subMonths,
} from 'date-fns'
import { Calendar as CalendarIcon } from 'lucide-react'
import { type DateRange } from 'react-day-picker'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'

type DatePresetKey =
  | 'today'
  | 'yesterday'
  | 'this-week'
  | 'last-7-days'
  | 'last-28-days'
  | 'this-month'
  | 'last-month'
  | 'this-year'

type PresetOption = {
  id: DatePresetKey
  label: string
  getRange: (anchor: Date) => DateRange
}

const PRESET_OPTIONS: PresetOption[] = [
  {
    id: 'today',
    label: 'Today',
    getRange: (anchor) => {
      const day = startOfDay(anchor)
      return { from: day, to: day }
    },
  },
  {
    id: 'yesterday',
    label: 'Yesterday',
    getRange: (anchor) => {
      const day = startOfDay(subDays(anchor, 1))
      return { from: day, to: day }
    },
  },
  {
    id: 'this-week',
    label: 'This Week',
    getRange: (anchor) => ({
      from: startOfWeek(anchor),
      to: endOfWeek(anchor),
    }),
  },
  {
    id: 'last-7-days',
    label: 'Last 7 Days',
    getRange: (anchor) => ({
      from: startOfDay(subDays(anchor, 6)),
      to: startOfDay(anchor),
    }),
  },
  {
    id: 'last-28-days',
    label: 'Last 28 Days',
    getRange: (anchor) => ({
      from: startOfDay(subDays(anchor, 27)),
      to: startOfDay(anchor),
    }),
  },
  {
    id: 'this-month',
    label: 'This Month',
    getRange: (anchor) => ({
      from: startOfMonth(anchor),
      to: endOfMonth(anchor),
    }),
  },
  {
    id: 'last-month',
    label: 'Last Month',
    getRange: (anchor) => {
      const prev = subMonths(anchor, 1)
      return { from: startOfMonth(prev), to: endOfMonth(prev) }
    },
  },
  {
    id: 'this-year',
    label: 'This Year',
    getRange: (anchor) => ({
      from: startOfYear(anchor),
      to: startOfDay(anchor),
    }),
  },
]

const DEFAULT_ANCHOR = new Date(2026, 11, 15) // Dec 15, 2026 demo anchor

type DateRangePickerProps = {
  value?: DateRange
  onChange?: (range: DateRange | undefined) => void
  className?: string
  align?: 'start' | 'center' | 'end'
}

export function DateRangePicker(props: DateRangePickerProps) {
  const { value, onChange, className, align = 'end' } = props
  const isControlled = 'value' in props

  const [internalRange, setInternalRange] = useState<DateRange | undefined>(
    () => PRESET_OPTIONS[4].getRange(DEFAULT_ANCHOR)
  )
  const [activePreset, setActivePreset] = useState<DatePresetKey | null>(() =>
    isControlled ? null : 'last-28-days'
  )
  const [open, setOpen] = useState(false)

  const range = isControlled ? value : internalRange
  const effectivePreset = range?.from ? activePreset : null

  const updateRange = (
    nextRange: DateRange | undefined,
    presetId: DatePresetKey | null = null
  ) => {
    if (!isControlled) {
      setInternalRange(nextRange)
    }
    setActivePreset(presetId)
    onChange?.(nextRange)
  }

  const label =
    range?.from && range?.to
      ? `${format(range.from, 'dd MMM yyyy')} - ${format(range.to, 'dd MMM yyyy')}`
      : range?.from
        ? format(range.from, 'dd MMM yyyy')
        : 'Pick a date range'

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type='button'
          variant='outline'
          aria-label='Select date range'
          className={cn(
            'h-9 justify-start gap-2 px-2.5 font-normal sm:px-3',
            !range?.from && 'text-muted-foreground',
            className
          )}
        >
          <CalendarIcon className='size-4 shrink-0' aria-hidden='true' />
          <span className='hidden truncate text-sm tabular-nums sm:inline'>
            {label}
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className='max-h-[80svh] w-auto max-w-[calc(100vw-1.5rem)] overflow-y-auto p-0'
        align={align}
      >
        <div className='flex flex-col sm:flex-row'>
          <div className='flex flex-wrap gap-1 border-b p-2 sm:w-40 sm:flex-col sm:border-e sm:border-b-0'>
            {PRESET_OPTIONS.map((preset) => (
              <Button
                key={preset.id}
                type='button'
                size='sm'
                variant={effectivePreset === preset.id ? 'secondary' : 'ghost'}
                className='justify-start font-normal sm:w-full'
                onClick={() => {
                  updateRange(preset.getRange(DEFAULT_ANCHOR), preset.id)
                  setOpen(false)
                }}
              >
                {preset.label}
              </Button>
            ))}
            {isControlled && range?.from && (
              <Button
                type='button'
                size='sm'
                variant='ghost'
                className='justify-start font-normal text-muted-foreground sm:w-full'
                onClick={() => {
                  updateRange(undefined, null)
                  setOpen(false)
                }}
              >
                Clear
              </Button>
            )}
          </div>
          <Calendar
            mode='range'
            defaultMonth={range?.from ?? DEFAULT_ANCHOR}
            selected={range}
            onSelect={(next) => updateRange(next, null)}
            numberOfMonths={1}
          />
        </div>
      </PopoverContent>
    </Popover>
  )
}
