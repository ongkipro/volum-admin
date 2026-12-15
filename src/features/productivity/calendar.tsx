import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  addDays,
  addMonths,
  addWeeks,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfWeek,
  subDays,
  subMonths,
  subWeeks,
} from 'date-fns'
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { DatePicker } from '@/components/date-picker'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  CALENDAR_COLOR_SWATCHES,
  INITIAL_CALENDAR_EVENTS,
  type CalendarEvent,
} from './productivity-data'

type CalendarViewMode = 'month' | 'week' | 'day' | 'agenda'

const DEMO_TODAY = new Date(2026, 11, 15)
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const HOURS = Array.from({ length: 12 }, (_, idx) => idx + 8)

function eventOccursOnDay(event: CalendarEvent, dayIso: string) {
  const end =
    event.endDate && event.endDate >= event.date ? event.endDate : event.date
  return dayIso >= event.date && dayIso <= end
}

function formatCompactTime(hhmm: string) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim())
  if (!match) return '9am'
  const h = Math.min(23, Math.max(0, Number(match[1])))
  const m = Math.min(59, Math.max(0, Number(match[2])))
  const period = h >= 12 ? 'pm' : 'am'
  const hour12 = h % 12 || 12
  return m === 0
    ? `${hour12}${period}`
    : `${hour12}:${String(m).padStart(2, '0')}${period}`
}

function formatHourSlot(hour: number) {
  return `${String(hour).padStart(2, '0')}:00`
}

function parseStartHour(hhmm: string) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim())
  if (!match) return 9
  return Math.min(23, Math.max(0, Number(match[1])))
}

export function CalendarApp() {
  const nextIdRef = useRef(50)

  const [view, setView] = useState<CalendarViewMode>('month')
  const [anchorDate, setAnchorDate] = useState<Date>(DEMO_TODAY)
  const [events, setEvents] = useState<CalendarEvent[]>(INITIAL_CALENDAR_EVENTS)
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null)

  const [sheetOpen, setSheetOpen] = useState(false)
  const [editingEventId, setEditingEventId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [startDate, setStartDate] = useState<Date>(DEMO_TODAY)
  const [endDate, setEndDate] = useState<Date | undefined>(undefined)
  const [startTime, setStartTime] = useState('10:00')
  const [endTime, setEndTime] = useState('11:00')
  const [location, setLocation] = useState('Studio Room B')
  const [allDay, setAllDay] = useState(false)
  const [description, setDescription] = useState('')
  const [colorClass, setColorClass] = useState(CALENDAR_COLOR_SWATCHES[0].value)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return
      }
      const key = e.key.toLowerCase()
      if (key === 'm') setView('month')
      else if (key === 'w') setView('week')
      else if (key === 'd') setView('day')
      else if (key === 'a') setView('agenda')
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const monthDays = useMemo(() => {
    const monthStart = startOfMonth(anchorDate)
    const monthEnd = endOfMonth(anchorDate)
    return eachDayOfInterval({
      start: startOfWeek(monthStart, { weekStartsOn: 0 }),
      end: endOfWeek(monthEnd, { weekStartsOn: 0 }),
    })
  }, [anchorDate])

  const weekDays = useMemo(() => {
    const start = startOfWeek(anchorDate, { weekStartsOn: 0 })
    const end = endOfWeek(anchorDate, { weekStartsOn: 0 })
    return eachDayOfInterval({ start, end })
  }, [anchorDate])

  const headingLabel = useMemo(() => {
    if (view === 'month') return format(anchorDate, 'MMMM yyyy')
    if (view === 'week') {
      const s = weekDays[0]
      const e = weekDays[6]
      return `${format(s, 'MMM d')} – ${format(e, 'MMM d, yyyy')}`
    }
    if (view === 'day') return format(anchorDate, 'EEEE, MMM d, yyyy')
    return `${format(anchorDate, 'MMMM yyyy')} · Agenda`
  }, [anchorDate, view, weekDays])

  const navigateStep = useCallback(
    (dir: -1 | 1) => {
      setAnchorDate((prev) => {
        if (view === 'week') {
          return dir === 1 ? addWeeks(prev, 1) : subWeeks(prev, 1)
        }
        if (view === 'day') {
          return dir === 1 ? addDays(prev, 1) : subDays(prev, 1)
        }
        return dir === 1 ? addMonths(prev, 1) : subMonths(prev, 1)
      })
    },
    [view]
  )

  const openCreateSheet = useCallback((prefillDate: Date, hour?: number) => {
    setEditingEventId(null)
    setTitle('')
    setStartDate(prefillDate)
    setEndDate(undefined)
    if (typeof hour === 'number') {
      setStartTime(formatHourSlot(hour))
      setEndTime(formatHourSlot(Math.min(23, hour + 1)))
    } else {
      setStartTime('10:00')
      setEndTime('11:00')
    }
    setLocation('Studio Room B')
    setAllDay(false)
    setDescription('')
    setColorClass(CALENDAR_COLOR_SWATCHES[0].value)
    setSheetOpen(true)
  }, [])

  const openEditSheet = useCallback((event: CalendarEvent) => {
    setSelectedEvent(null)
    setEditingEventId(event.id)
    setTitle(event.title)
    setStartDate(parseISO(event.date))
    setEndDate(event.endDate ? parseISO(event.endDate) : undefined)
    setStartTime(event.startTime)
    setEndTime(event.endTime)
    setLocation(event.location)
    setAllDay(event.allDay)
    setDescription(event.description ?? '')
    setColorClass(event.colorClass)
    setSheetOpen(true)
  }, [])

  const handleSaveEvent = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    const dateIso = format(startDate, 'yyyy-MM-dd')
    const endIso = endDate ? format(endDate, 'yyyy-MM-dd') : undefined
    const normalizedEnd = endIso && endIso > dateIso ? endIso : undefined

    const normalizedStart = /^\d{2}:\d{2}$/.test(startTime)
      ? startTime
      : '09:00'
    const normalizedEndTime =
      /^\d{2}:\d{2}$/.test(endTime) && endTime > normalizedStart
        ? endTime
        : formatHourSlot(Math.min(23, parseStartHour(normalizedStart) + 1))

    if (editingEventId) {
      setEvents((prev) =>
        prev.map((item) =>
          item.id === editingEventId
            ? {
                ...item,
                title: title.trim(),
                date: dateIso,
                endDate: normalizedEnd,
                startTime: normalizedStart,
                endTime: normalizedEndTime,
                location: location.trim() || 'Remote',
                allDay,
                description: description.trim() || undefined,
                colorClass,
              }
            : item
        )
      )
      toast.success(`Updated "${title.trim()}".`)
    } else {
      nextIdRef.current += 1
      const newEvent: CalendarEvent = {
        id: `evt-${nextIdRef.current}`,
        title: title.trim(),
        date: dateIso,
        endDate: normalizedEnd,
        startTime: normalizedStart,
        endTime: normalizedEndTime,
        location: location.trim() || 'Remote',
        allDay,
        description: description.trim() || undefined,
        colorClass,
      }
      setEvents((prev) => [...prev, newEvent])
      toast.success(
        `Scheduled "${newEvent.title}" on ${format(startDate, 'MMM d')}.`
      )
    }
    setSheetOpen(false)
  }

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <div className='flex flex-wrap items-center gap-2'>
            <Button
              type='button'
              size='sm'
              variant='outline'
              onClick={() => setAnchorDate(DEMO_TODAY)}
            >
              Today
            </Button>
            <div className='flex items-center gap-1'>
              <Button
                type='button'
                size='icon'
                variant='ghost'
                aria-label='Previous'
                onClick={() => navigateStep(-1)}
                className='size-8'
              >
                <ChevronLeft className='size-4' aria-hidden='true' />
              </Button>
              <Button
                type='button'
                size='icon'
                variant='ghost'
                aria-label='Next'
                onClick={() => navigateStep(1)}
                className='size-8'
              >
                <ChevronRight className='size-4' aria-hidden='true' />
              </Button>
            </div>
            <h1 className='text-lg font-semibold tracking-tight sm:text-xl'>
              {headingLabel}
            </h1>
          </div>

          <div className='flex items-center gap-2'>
            <Select
              value={view}
              onValueChange={(v) => setView(v as CalendarViewMode)}
            >
              <SelectTrigger
                aria-label='Calendar view'
                className='h-9 w-32 text-xs font-medium sm:text-sm'
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent align='end'>
                <SelectItem value='month'>Month (M)</SelectItem>
                <SelectItem value='week'>Week (W)</SelectItem>
                <SelectItem value='day'>Day (D)</SelectItem>
                <SelectItem value='agenda'>Agenda (A)</SelectItem>
              </SelectContent>
            </Select>

            <Button
              type='button'
              onClick={() => openCreateSheet(anchorDate)}
              className='h-9 gap-1.5'
            >
              <Plus className='size-4' aria-hidden='true' />
              New event
            </Button>
          </div>
        </div>

        {view === 'month' && (
          <Card className='min-w-0 overflow-hidden py-0 shadow-none'>
            <CardContent className='p-0'>
              <div className='overflow-x-auto'>
                <div className='min-w-[700px]'>
                  <div className='grid grid-cols-7 border-b bg-muted/30 text-center text-xs font-medium text-muted-foreground'>
                    {WEEKDAYS.map((d) => (
                      <div key={d} className='px-2 py-2.5'>
                        {d}
                      </div>
                    ))}
                  </div>
                  <div className='grid grid-cols-7 divide-x divide-y'>
                    {monthDays.map((cellDate) => {
                      const cellIso = format(cellDate, 'yyyy-MM-dd')
                      const inCurrentMonth = isSameMonth(cellDate, anchorDate)
                      const isToday = isSameDay(cellDate, DEMO_TODAY)
                      const dayEvents = events.filter((ev) =>
                        eventOccursOnDay(ev, cellIso)
                      )
                      const visibleEvents = dayEvents.slice(0, 3)
                      const overflowCount =
                        dayEvents.length - visibleEvents.length

                      return (
                        <div
                          key={cellIso}
                          className={cn(
                            'flex min-h-28 flex-col justify-between p-1.5 text-xs',
                            !inCurrentMonth &&
                              'bg-muted/20 text-muted-foreground'
                          )}
                        >
                          <div>
                            <div className='mb-1 flex items-center justify-between'>
                              <button
                                type='button'
                                aria-label={`Create event on ${format(cellDate, 'MMM d, yyyy')}`}
                                onClick={() => openCreateSheet(cellDate)}
                                className={cn(
                                  'inline-flex size-6 items-center justify-center rounded-full text-xs font-medium tabular-nums transition-colors hover:bg-muted',
                                  isToday &&
                                    'bg-foreground font-semibold text-background hover:bg-foreground/90'
                                )}
                              >
                                {format(cellDate, 'd')}
                              </button>
                            </div>

                            <div className='space-y-1'>
                              {visibleEvents.map((ev) => {
                                const isMultiDay = Boolean(ev.endDate)
                                const isContinuation =
                                  isMultiDay && ev.date !== cellIso
                                return (
                                  <button
                                    key={`${ev.id}-${cellIso}`}
                                    type='button'
                                    onClick={() => setSelectedEvent(ev)}
                                    className={cn(
                                      'block w-full truncate rounded px-1.5 py-0.5 text-start text-[11px] font-medium transition-opacity hover:opacity-85',
                                      ev.colorClass
                                    )}
                                  >
                                    {isContinuation
                                      ? ev.title
                                      : ev.allDay
                                        ? ev.title
                                        : `${formatCompactTime(ev.startTime)} ${ev.title}`}
                                  </button>
                                )
                              })}
                            </div>
                          </div>

                          {overflowCount > 0 && (
                            <Popover>
                              <PopoverTrigger asChild>
                                <button
                                  type='button'
                                  className='mt-1 w-full rounded px-1.5 py-0.5 text-start text-[11px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground'
                                >
                                  + {overflowCount} more
                                </button>
                              </PopoverTrigger>
                              <PopoverContent
                                className='w-64 p-2'
                                align='start'
                              >
                                <p className='mb-2 px-1 text-xs font-semibold'>
                                  {format(cellDate, 'EEEE, MMM d')}
                                </p>
                                <div className='space-y-1'>
                                  {dayEvents.map((ev) => (
                                    <button
                                      key={`pop-${ev.id}-${cellIso}`}
                                      type='button'
                                      onClick={() => setSelectedEvent(ev)}
                                      className={cn(
                                        'block w-full truncate rounded px-2 py-1 text-start text-xs font-medium',
                                        ev.colorClass
                                      )}
                                    >
                                      {ev.allDay
                                        ? ev.title
                                        : `${formatCompactTime(ev.startTime)} ${ev.title}`}
                                    </button>
                                  ))}
                                </div>
                              </PopoverContent>
                            </Popover>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {view === 'week' && (
          <Card className='min-w-0 overflow-hidden py-0 shadow-none'>
            <CardContent className='p-0'>
              <div className='overflow-x-auto'>
                <div className='min-w-[740px]'>
                  <div className='grid grid-cols-[64px_repeat(7,minmax(0,1fr))] border-b bg-muted/30 text-xs font-medium'>
                    <div className='p-2 text-center text-muted-foreground'>
                      Time
                    </div>
                    {weekDays.map((day) => {
                      const isToday = isSameDay(day, DEMO_TODAY)
                      return (
                        <div
                          key={day.toISOString()}
                          className='border-s p-2 text-center'
                        >
                          <div className='text-[11px] text-muted-foreground'>
                            {format(day, 'EEE')}
                          </div>
                          <div
                            className={cn(
                              'mx-auto mt-0.5 inline-flex size-6 items-center justify-center rounded-full text-xs tabular-nums',
                              isToday && 'bg-foreground text-background'
                            )}
                          >
                            {format(day, 'd')}
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  <div className='grid grid-cols-[64px_repeat(7,minmax(0,1fr))] border-b bg-muted/15 text-[11px]'>
                    <div className='p-2 text-center text-muted-foreground'>
                      All day
                    </div>
                    {weekDays.map((day) => {
                      const iso = format(day, 'yyyy-MM-dd')
                      const allDayList = events.filter(
                        (ev) => ev.allDay && eventOccursOnDay(ev, iso)
                      )
                      return (
                        <div
                          key={`all-${iso}`}
                          className='space-y-1 border-s p-1'
                        >
                          {allDayList.map((ev) => (
                            <button
                              key={`wk-all-${ev.id}-${iso}`}
                              type='button'
                              onClick={() => setSelectedEvent(ev)}
                              className={cn(
                                'block w-full truncate rounded px-1.5 py-0.5 text-start font-medium',
                                ev.colorClass
                              )}
                            >
                              {ev.title}
                            </button>
                          ))}
                        </div>
                      )
                    })}
                  </div>

                  <div className='divide-y'>
                    {HOURS.map((hour) => (
                      <div
                        key={hour}
                        className='grid min-h-12 grid-cols-[64px_repeat(7,minmax(0,1fr))]'
                      >
                        <div className='p-1.5 text-end text-[11px] text-muted-foreground tabular-nums'>
                          {formatHourSlot(hour)}
                        </div>
                        {weekDays.map((day) => {
                          const iso = format(day, 'yyyy-MM-dd')
                          const slotEvents = events.filter(
                            (ev) =>
                              !ev.allDay &&
                              eventOccursOnDay(ev, iso) &&
                              parseStartHour(ev.startTime) === hour
                          )
                          return (
                            <div
                              key={`${iso}-${hour}`}
                              className='space-y-1 border-s p-1 hover:bg-muted/20'
                            >
                              {slotEvents.length === 0 ? (
                                <button
                                  type='button'
                                  aria-label={`Add event ${format(day, 'MMM d')} ${formatHourSlot(hour)}`}
                                  onClick={() => openCreateSheet(day, hour)}
                                  className='h-full min-h-8 w-full rounded opacity-0 transition-opacity hover:opacity-100'
                                >
                                  <span className='sr-only'>Add event</span>
                                </button>
                              ) : (
                                slotEvents.map((ev) => (
                                  <button
                                    key={`wk-${ev.id}-${iso}`}
                                    type='button'
                                    onClick={() => setSelectedEvent(ev)}
                                    className={cn(
                                      'block w-full truncate rounded px-1.5 py-1 text-start text-[11px] font-medium',
                                      ev.colorClass
                                    )}
                                  >
                                    {ev.startTime} {ev.title}
                                  </button>
                                ))
                              )}
                            </div>
                          )
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {view === 'day' && (
          <Card className='min-w-0 overflow-hidden py-0 shadow-none'>
            <CardContent className='p-0'>
              <div className='border-b bg-muted/20 px-4 py-2 text-xs font-medium text-muted-foreground'>
                All-day events
                <div className='mt-1.5 flex flex-wrap gap-1.5'>
                  {events
                    .filter(
                      (ev) =>
                        ev.allDay &&
                        eventOccursOnDay(ev, format(anchorDate, 'yyyy-MM-dd'))
                    )
                    .map((ev) => (
                      <button
                        key={`day-all-${ev.id}`}
                        type='button'
                        onClick={() => setSelectedEvent(ev)}
                        className={cn(
                          'rounded px-2 py-1 text-xs font-medium',
                          ev.colorClass
                        )}
                      >
                        {ev.title}
                      </button>
                    ))}
                </div>
              </div>
              <div className='divide-y'>
                {HOURS.map((hour) => {
                  const iso = format(anchorDate, 'yyyy-MM-dd')
                  const slotEvents = events.filter(
                    (ev) =>
                      !ev.allDay &&
                      eventOccursOnDay(ev, iso) &&
                      parseStartHour(ev.startTime) === hour
                  )
                  return (
                    <div key={`day-hr-${hour}`} className='flex min-h-14'>
                      <div className='w-20 shrink-0 border-e px-3 py-2 text-end text-xs text-muted-foreground tabular-nums'>
                        {formatHourSlot(hour)}
                      </div>
                      <div className='flex flex-1 flex-wrap items-center gap-2 p-2'>
                        {slotEvents.length === 0 ? (
                          <button
                            type='button'
                            onClick={() => openCreateSheet(anchorDate, hour)}
                            className='h-8 w-full rounded border border-dashed border-transparent text-start text-xs text-muted-foreground/0 transition-colors hover:border-border hover:px-2 hover:text-muted-foreground'
                          >
                            + Add at {formatHourSlot(hour)}
                          </button>
                        ) : (
                          slotEvents.map((ev) => (
                            <button
                              key={`day-${ev.id}`}
                              type='button'
                              onClick={() => setSelectedEvent(ev)}
                              className={cn(
                                'flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium',
                                ev.colorClass
                              )}
                            >
                              <span>
                                {ev.startTime}–{ev.endTime}
                              </span>
                              <span>·</span>
                              <span>{ev.title}</span>
                              <span className='opacity-75'>
                                ({ev.location})
                              </span>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {view === 'agenda' && (
          <Card className='shadow-none'>
            <CardContent className='divide-y pt-4'>
              {events
                .slice()
                .sort((a, b) => a.date.localeCompare(b.date))
                .map((ev) => (
                  <div
                    key={ev.id}
                    className='flex flex-wrap items-center justify-between gap-2 py-3 text-sm'
                  >
                    <div className='space-y-0.5'>
                      <div className='flex flex-wrap items-center gap-2'>
                        <span className='font-semibold'>{ev.title}</span>
                        <span
                          className={cn(
                            'rounded px-1.5 py-0.5 text-[11px] font-medium',
                            ev.colorClass
                          )}
                        >
                          {ev.endDate
                            ? `${format(parseISO(ev.date), 'MMM d')} – ${format(parseISO(ev.endDate), 'MMM d')}`
                            : format(parseISO(ev.date), 'MMM d, yyyy')}
                        </span>
                      </div>
                      <div className='flex flex-wrap items-center gap-2 text-xs text-muted-foreground'>
                        <span className='flex items-center gap-1'>
                          <Clock className='size-3' aria-hidden='true' />
                          {ev.allDay
                            ? 'All day'
                            : `${ev.startTime}–${ev.endTime}`}
                        </span>
                        <span>·</span>
                        <span className='flex items-center gap-1'>
                          <MapPin className='size-3' aria-hidden='true' />
                          {ev.location}
                        </span>
                      </div>
                    </div>
                    <div className='flex items-center gap-1'>
                      <Button
                        type='button'
                        size='icon'
                        variant='ghost'
                        aria-label={`Edit ${ev.title}`}
                        onClick={() => openEditSheet(ev)}
                      >
                        <Pencil className='size-4' aria-hidden='true' />
                      </Button>
                      <Button
                        type='button'
                        size='icon'
                        variant='ghost'
                        aria-label={`Remove ${ev.title}`}
                        onClick={() =>
                          setEvents((prev) =>
                            prev.filter((x) => x.id !== ev.id)
                          )
                        }
                      >
                        <Trash2 className='size-4' aria-hidden='true' />
                      </Button>
                    </div>
                  </div>
                ))}
            </CardContent>
          </Card>
        )}

        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetContent
            onOpenAutoFocus={(e) => e.preventDefault()}
            className='overflow-y-auto'
          >
            <SheetHeader>
              <SheetTitle>
                {editingEventId ? 'Edit Event' : 'New Event'}
              </SheetTitle>
              <SheetDescription>
                {editingEventId
                  ? 'Update details, date range, or color label.'
                  : 'Schedule an event on the interactive calendar.'}
              </SheetDescription>
            </SheetHeader>
            <form onSubmit={handleSaveEvent} className='mt-4 space-y-4'>
              <div className='space-y-1.5'>
                <Label htmlFor='cal-title'>Title</Label>
                <Input
                  id='cal-title'
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder='Release Readiness Check'
                  required
                />
              </div>

              <div className='space-y-3'>
                <div className='space-y-1.5'>
                  <Label>Start date</Label>
                  <DatePicker
                    selected={startDate}
                    onSelect={(d) => d && setStartDate(d)}
                    disableDate={() => false}
                  />
                </div>
                <div className='space-y-1.5'>
                  <Label>End date (optional)</Label>
                  <DatePicker
                    selected={endDate}
                    onSelect={setEndDate}
                    placeholder='Single day'
                    disableDate={() => false}
                  />
                </div>
              </div>

              <div className='grid grid-cols-2 gap-2'>
                <div className='space-y-1.5'>
                  <Label htmlFor='cal-start'>Start time</Label>
                  <Input
                    id='cal-start'
                    type='time'
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    disabled={allDay}
                  />
                </div>
                <div className='space-y-1.5'>
                  <Label htmlFor='cal-end'>End time</Label>
                  <Input
                    id='cal-end'
                    type='time'
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    disabled={allDay}
                  />
                </div>
              </div>

              <div className='flex items-center justify-between rounded-md border p-3'>
                <Label htmlFor='cal-all-day'>All-day event</Label>
                <Switch
                  id='cal-all-day'
                  checked={allDay}
                  onCheckedChange={setAllDay}
                />
              </div>

              <div className='space-y-1.5'>
                <Label htmlFor='cal-location'>Location</Label>
                <Input
                  id='cal-location'
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>

              <div className='space-y-1.5'>
                <Label htmlFor='cal-notes'>Notes</Label>
                <Textarea
                  id='cal-notes'
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder='Optional context or video link...'
                />
              </div>

              <div className='space-y-2'>
                <Label>Color tag</Label>
                <div className='flex flex-wrap gap-2'>
                  {CALENDAR_COLOR_SWATCHES.map((sw) => (
                    <button
                      key={sw.name}
                      type='button'
                      onClick={() => setColorClass(sw.value)}
                      className={cn(
                        'rounded-md px-2.5 py-1 text-xs font-medium',
                        sw.value,
                        colorClass === sw.value &&
                          'ring-2 ring-ring ring-offset-2'
                      )}
                    >
                      {sw.name}
                    </button>
                  ))}
                </div>
              </div>

              <SheetFooter>
                <Button type='submit' className='w-full'>
                  Save Event
                </Button>
              </SheetFooter>
            </form>
          </SheetContent>
        </Sheet>

        <Dialog
          open={Boolean(selectedEvent)}
          onOpenChange={() => setSelectedEvent(null)}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{selectedEvent?.title}</DialogTitle>
              <DialogDescription className='sr-only'>
                Review event schedule details, edit, or delete the selected
                entry.
              </DialogDescription>
            </DialogHeader>
            {selectedEvent && (
              <div className='space-y-2 text-sm text-muted-foreground'>
                <div>
                  Date:{' '}
                  {selectedEvent.endDate
                    ? `${format(parseISO(selectedEvent.date), 'MMM d')} – ${format(parseISO(selectedEvent.endDate), 'MMM d, yyyy')}`
                    : format(
                        parseISO(selectedEvent.date),
                        'EEEE, MMM d, yyyy'
                      )}{' '}
                  ·{' '}
                  {selectedEvent.allDay
                    ? 'All day'
                    : `${selectedEvent.startTime} – ${selectedEvent.endTime}`}
                </div>
                <div>Location: {selectedEvent.location}</div>
                {selectedEvent.description && (
                  <p className='pt-1 text-foreground'>
                    {selectedEvent.description}
                  </p>
                )}
              </div>
            )}
            <DialogFooter className='gap-2 sm:justify-between'>
              <Button
                type='button'
                variant='outline'
                onClick={() => selectedEvent && openEditSheet(selectedEvent)}
              >
                <Pencil className='me-1.5 size-4' aria-hidden='true' />
                Edit event
              </Button>
              <Button
                type='button'
                variant='destructive'
                onClick={() => {
                  if (!selectedEvent) return
                  setEvents((prev) =>
                    prev.filter((e) => e.id !== selectedEvent.id)
                  )
                  setSelectedEvent(null)
                  toast.info('Removed event.')
                }}
              >
                Delete event
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}
