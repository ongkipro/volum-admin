import { useMemo, useRef, useState } from 'react'
import { differenceInCalendarDays, format } from 'date-fns'
import {
  Activity,
  CalendarClock,
  Download,
  MoreHorizontal,
  Plus,
  Stethoscope,
  Trash2,
  Users,
} from 'lucide-react'
import { type DateRange } from 'react-day-picker'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { toast } from 'sonner'
import { downloadCsv } from '@/lib/csv'
import { cn, getDisplayNameInitials } from '@/lib/utils'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DateRangePicker } from '@/components/dashboard/date-range-picker'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DataState } from '@/components/data-state'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'

const VISITS_BY_GENDER = [
  { month: 'Jan', female: 190, male: 150, child: 120 },
  { month: 'Feb', female: 265, male: 195, child: 185 },
  { month: 'Mar', female: 215, male: 170, child: 135 },
  { month: 'Apr', female: 180, male: 185, child: 175 },
  { month: 'May', female: 210, male: 125, child: 165 },
  { month: 'Jun', female: 220, male: 105, child: 115 },
  { month: 'Jul', female: 245, male: 140, child: 160 },
  { month: 'Aug', female: 230, male: 135, child: 190 },
  { month: 'Sep', female: 255, male: 155, child: 170 },
  { month: 'Oct', female: 270, male: 175, child: 185 },
  { month: 'Nov', female: 265, male: 195, child: 210 },
]

const DEPT_SHARE = [
  {
    name: 'Cardiology',
    value: 275,
    pct: '33%',
    bedsOccupied: 54,
    avgWaitMin: 12,
  },
  {
    name: 'Neurology',
    value: 200,
    pct: '24%',
    bedsOccupied: 42,
    avgWaitMin: 15,
  },
  {
    name: 'Oncology',
    value: 187,
    pct: '22%',
    bedsOccupied: 48,
    avgWaitMin: 14,
  },
  {
    name: 'Pediatrics',
    value: 173,
    pct: '21%',
    bedsOccupied: 54,
    avgWaitMin: 9,
  },
]

const PATIENT_SEGMENTS = [
  { label: 'Physical Therapy', count: '500 patients', pct: '78%', share: 20 },
  { label: 'Cardiac Care', count: '350 patients', pct: '48%', share: 16 },
  {
    label: 'Diabetes Management',
    count: '450 patients',
    pct: '84%',
    share: 18,
  },
  { label: 'Orthopedic Surgery', count: '280 patients', pct: '62%', share: 14 },
  { label: 'Mental Health', count: '320 patients', pct: '71%', share: 16 },
  { label: 'Respiratory Care', count: '240 patients', pct: '66%', share: 16 },
]

const APPOINTMENTS = [
  {
    id: 'APT-401',
    date: '2026-12-15',
    patient: 'Arjun Mehta',
    dept: 'Cardiology',
    doctor: 'Dr. R. Kusuma',
    time: '09:30 AM',
    status: 'checked-in' as const,
  },
  {
    id: 'APT-402',
    date: '2026-12-15',
    patient: 'Clara Lind',
    dept: 'Orthopedics',
    doctor: 'Dr. M. Park',
    time: '10:15 AM',
    status: 'scheduled' as const,
  },
  {
    id: 'APT-403',
    date: '2026-12-15',
    patient: 'Dewi Sartika',
    dept: 'Pediatrics',
    doctor: 'Dr. S. Almeida',
    time: '11:00 AM',
    status: 'in-consult' as const,
  },
  {
    id: 'APT-404',
    date: '2026-12-15',
    patient: 'Noah Brooks',
    dept: 'Emergency',
    doctor: 'Dr. T. Vance',
    time: '11:45 AM',
    status: 'scheduled' as const,
  },
  {
    id: 'APT-405',
    date: '2026-12-16',
    patient: 'Elena Rostova',
    dept: 'Cardiology',
    doctor: 'Dr. R. Kusuma',
    time: '09:00 AM',
    status: 'scheduled' as const,
  },
  {
    id: 'APT-406',
    date: '2026-12-16',
    patient: 'Budi Santoso',
    dept: 'Orthopedics',
    doctor: 'Dr. M. Park',
    time: '01:30 PM',
    status: 'scheduled' as const,
  },
]

const PATIENT_PROCEDURES = [
  {
    id: 'PAT-810',
    patient: 'Arjun Mehta',
    email: 'arjun.mehta@mail.dev',
    avatar: '/images/avatars/avatar-6.jpg',
    procedure: 'Echocardiogram Test',
    dept: 'Cardiology',
    lastVisit: 'Dec 15, 2026',
  },
  {
    id: 'PAT-811',
    patient: 'Sofia Rahman',
    email: 'sofia.rahman@mail.dev',
    avatar: '/images/avatars/avatar-8.jpg',
    procedure: 'Knee Arthroscopy',
    dept: 'Orthopedics',
    lastVisit: 'Dec 14, 2026',
  },
  {
    id: 'PAT-812',
    patient: 'Liam Chen',
    email: 'liam.chen@mail.dev',
    avatar: '/images/avatars/avatar-7.jpg',
    procedure: 'Pediatric Screening',
    dept: 'Pediatrics',
    lastVisit: 'Dec 14, 2026',
  },
  {
    id: 'PAT-813',
    patient: 'Nadia Tan',
    email: 'nadia.tan@mail.dev',
    avatar: '/images/avatars/avatar-10.jpg',
    procedure: 'Cardiac Telemetry',
    dept: 'Cardiology',
    lastVisit: 'Dec 13, 2026',
  },
  {
    id: 'PAT-814',
    patient: 'Tariq Hassan',
    email: 'tariq.hassan@mail.dev',
    avatar: '/images/avatars/avatar-9.jpg',
    procedure: 'Pulmonary Spirometry',
    dept: 'Respiratory Care',
    lastVisit: 'Dec 12, 2026',
  },
]

const SHIFT_LOGS = [
  {
    id: 'log-1',
    category: 'Ward Ops',
    entry: '08:00 AM · Morning ICU rounds completed cleanly across West Wing.',
  },
  {
    id: 'log-2',
    category: 'Pharmacy',
    entry: '09:15 AM · Pharmacy restocked automated dispensers for Ward 2A.',
  },
  {
    id: 'log-3',
    category: 'Diagnostics',
    entry:
      '10:40 AM · Radiology Suite 2 safety checklist verified by shift lead.',
  },
  {
    id: 'log-4',
    category: 'Ward Ops',
    entry:
      '12:15 PM · Oxygen manifold telemetry inspected cleanly on East Wing.',
  },
]

const TOOLTIP_STYLE = {
  backgroundColor: 'var(--popover)',
  borderColor: 'var(--border)',
  borderRadius: 'var(--radius)',
  color: 'var(--popover-foreground)',
}

const DOT_TONES = [
  'bg-foreground',
  'bg-foreground/70',
  'bg-foreground/45',
  'bg-foreground/20',
  'bg-foreground/55',
  'bg-foreground/30',
]

export function HospitalManagementDashboard() {
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: new Date(2026, 11, 1),
    to: new Date(2026, 11, 15),
  })
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
    new Date(2026, 11, 15)
  )
  const [yearFilter, setYearFilter] = useState('2026')
  const [filterByDate, setFilterByDate] = useState(true)
  const [query, setQuery] = useState('')
  const [procedureQuery, setProcedureQuery] = useState('')
  const [shiftCategory, setShiftCategory] = useState('all')
  const [notes, setNotes] = useState([
    {
      id: 'n-1',
      text: 'Ward 4B sanitization completed ahead of shift change',
      date: 'Dec 15',
      done: true,
    },
    {
      id: 'n-2',
      text: 'MRI Suite 2 scheduled calibration at 18:00',
      date: 'Dec 15',
      done: false,
    },
    {
      id: 'n-3',
      text: 'Pharmacy automated unit temperature check verified',
      date: 'Dec 14',
      done: false,
    },
  ])
  const [noteInput, setNoteInput] = useState('')
  const [noteError, setNoteError] = useState('')
  const noteSeqRef = useRef(4)

  const scaleFactor = useMemo(() => {
    if (!dateRange?.from || !dateRange?.to) return 1
    const days = Math.max(
      1,
      differenceInCalendarDays(dateRange.to, dateRange.from) + 1
    )
    return Math.min(2, Math.max(0.45, Number((days / 15).toFixed(2))))
  }, [dateRange])

  const scaledVisits = useMemo(() => {
    const yearBump = yearFilter === '2025' ? 0.9 : 1
    return VISITS_BY_GENDER.map((v) => ({
      month: v.month,
      female: Math.round(v.female * scaleFactor * yearBump),
      male: Math.round(v.male * scaleFactor * yearBump),
      child: Math.round(v.child * scaleFactor * yearBump),
    }))
  }, [scaleFactor, yearFilter])

  const selectedIso = selectedDate ? format(selectedDate, 'yyyy-MM-dd') : null

  const filteredAppointments = useMemo(() => {
    const q = query.trim().toLowerCase()
    return APPOINTMENTS.filter((a) => {
      if (filterByDate && selectedIso && a.date !== selectedIso) return false
      if (
        q &&
        !`${a.patient} ${a.dept} ${a.doctor}`.toLowerCase().includes(q)
      ) {
        return false
      }
      return true
    })
  }, [query, filterByDate, selectedIso])

  const filteredProcedures = useMemo(() => {
    const q = procedureQuery.trim().toLowerCase()
    if (!q) return PATIENT_PROCEDURES
    return PATIENT_PROCEDURES.filter(
      (p) =>
        p.patient.toLowerCase().includes(q) ||
        p.procedure.toLowerCase().includes(q) ||
        p.dept.toLowerCase().includes(q)
    )
  }, [procedureQuery])

  const visibleLogs = useMemo(
    () =>
      shiftCategory === 'all'
        ? SHIFT_LOGS
        : SHIFT_LOGS.filter((l) => l.category === shiftCategory),
    [shiftCategory]
  )

  return (
    <>
      <AppHeader />

      <Main className='space-y-4'>
        <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>
              Hospital Management
            </h1>
            <p className='text-xs text-muted-foreground'>
              Ward occupancy, patient visit trends, shift notes, and scheduled
              appointments.
            </p>
          </div>
          <div className='flex flex-wrap items-center gap-2'>
            <DateRangePicker value={dateRange} onChange={setDateRange} />
            <Button
              type='button'
              className='h-9 gap-1.5'
              onClick={() => {
                downloadCsv(
                  'volum-hospital-appointments.csv',
                  ['id', 'date', 'patient', 'dept', 'doctor', 'time', 'status'],
                  filteredAppointments.map((a) => [
                    a.id,
                    a.date,
                    a.patient,
                    a.dept,
                    a.doctor,
                    a.time,
                    a.status,
                  ])
                )
                toast.success('Exported hospital appointments (CSV).')
              }}
            >
              <Download className='size-4' aria-hidden='true' />
              Export
            </Button>
          </div>
        </div>

        <Tabs defaultValue='overview' className='space-y-4'>
          <TabsList className='h-9'>
            <TabsTrigger value='overview' className='h-8 text-xs'>
              Overview
            </TabsTrigger>
            <TabsTrigger value='reports' className='h-8 text-xs'>
              Reports
            </TabsTrigger>
            <TabsTrigger value='activities' className='h-8 text-xs'>
              Shift Logs
            </TabsTrigger>
          </TabsList>

          <TabsContent value='overview' className='space-y-4'>
            <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
              {[
                {
                  label: 'Total appointments',
                  val: Math.round(2350 * scaleFactor).toLocaleString('en-US'),
                  delta: '+20.1% vs last month',
                  positive: true,
                  icon: CalendarClock,
                },
                {
                  label: 'New patients',
                  val: Math.round(145 * scaleFactor).toLocaleString('en-US'),
                  delta: '+18.4% vs last month',
                  positive: true,
                  icon: Users,
                },
                {
                  label: 'Operations',
                  val: String(Math.round(89 * scaleFactor)),
                  delta: '-4.2% vs last month',
                  positive: false,
                  icon: Stethoscope,
                },
                {
                  label: 'Total revenue',
                  val: `$${Math.round(9583 * scaleFactor).toLocaleString('en-US')}`,
                  delta: '+14.8% vs last month',
                  positive: true,
                  icon: Activity,
                },
              ].map((kpi) => {
                const Icon = kpi.icon
                return (
                  <Card key={kpi.label} className='shadow-none'>
                    <CardContent className='space-y-1.5 pt-5'>
                      <div className='flex items-center gap-1.5 text-xs text-muted-foreground'>
                        <Icon className='size-3.5' aria-hidden='true' />
                        {kpi.label}
                      </div>
                      <div className='text-2xl font-bold tabular-nums'>
                        {kpi.val}
                      </div>
                      <div
                        className={cn(
                          'text-xs font-medium',
                          kpi.positive
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        )}
                      >
                        {kpi.delta}
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>

            <div className='grid gap-4 lg:grid-cols-12'>
              <Card className='min-w-0 shadow-none lg:col-span-8'>
                <CardHeader className='flex flex-row items-start justify-between space-y-0 pb-2'>
                  <div>
                    <CardTitle className='text-base font-semibold'>
                      Patient Visits by Gender
                    </CardTitle>
                    <CardDescription className='text-xs'>
                      Monthly outpatient &amp; inpatient visits
                    </CardDescription>
                  </div>
                  <Select value={yearFilter} onValueChange={setYearFilter}>
                    <SelectTrigger
                      aria-label='Filter hospital year'
                      className='h-9 w-24'
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='2026'>2026</SelectItem>
                      <SelectItem value='2025'>2025</SelectItem>
                    </SelectContent>
                  </Select>
                </CardHeader>
                <CardContent className='space-y-4'>
                  <div className='flex flex-wrap items-center gap-6 text-xs'>
                    <div>
                      <span className='inline-flex items-center gap-1.5 text-muted-foreground'>
                        <span
                          className='size-2 rounded-full bg-foreground'
                          aria-hidden='true'
                        />
                        Female
                      </span>
                      <div className='mt-0.5 text-lg font-bold tabular-nums'>
                        2,610
                      </div>
                    </div>
                    <div>
                      <span className='inline-flex items-center gap-1.5 text-muted-foreground'>
                        <span
                          className='size-2 rounded-full bg-foreground/60'
                          aria-hidden='true'
                        />
                        Male
                      </span>
                      <div className='mt-0.5 text-lg font-bold tabular-nums'>
                        1,840
                      </div>
                    </div>
                    <div>
                      <span className='inline-flex items-center gap-1.5 text-muted-foreground'>
                        <span
                          className='size-2 rounded-full bg-foreground/30'
                          aria-hidden='true'
                        />
                        Child
                      </span>
                      <div className='mt-0.5 text-lg font-bold tabular-nums'>
                        1,847
                      </div>
                    </div>
                  </div>
                  <div className='h-56 w-full'>
                    <ResponsiveContainer width='100%' height='100%'>
                      <LineChart data={scaledVisits}>
                        <CartesianGrid
                          vertical={false}
                          stroke='var(--border)'
                          strokeDasharray='3 3'
                        />
                        <XAxis
                          dataKey='month'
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
                        <Tooltip contentStyle={TOOLTIP_STYLE} />
                        <Line
                          isAnimationActive={false}
                          type='monotone'
                          dataKey='female'
                          name='Female'
                          stroke='var(--foreground)'
                          strokeWidth={2}
                          dot={false}
                        />
                        <Line
                          isAnimationActive={false}
                          type='monotone'
                          dataKey='male'
                          name='Male'
                          stroke='var(--foreground)'
                          strokeOpacity={0.55}
                          strokeWidth={1.75}
                          dot={false}
                        />
                        <Line
                          isAnimationActive={false}
                          type='monotone'
                          dataKey='child'
                          name='Child'
                          stroke='var(--foreground)'
                          strokeOpacity={0.3}
                          strokeWidth={1.5}
                          dot={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card className='min-w-0 shadow-none lg:col-span-4'>
                <CardHeader className='pb-2'>
                  <CardTitle className='text-base font-semibold'>
                    Patients by Department
                  </CardTitle>
                  <CardDescription className='text-xs'>
                    Share of active admissions this month
                  </CardDescription>
                </CardHeader>
                <CardContent className='space-y-4'>
                  <div className='relative mx-auto h-40 w-full max-w-44'>
                    <ResponsiveContainer width='100%' height='100%'>
                      <PieChart>
                        <Pie
                          data={DEPT_SHARE}
                          dataKey='value'
                          nameKey='name'
                          innerRadius={48}
                          outerRadius={66}
                          paddingAngle={3}
                          isAnimationActive={false}
                        >
                          {DEPT_SHARE.map((entry, idx) => (
                            <Cell
                              key={entry.name}
                              fill='var(--foreground)'
                              fillOpacity={[0.92, 0.7, 0.45, 0.22][idx % 4]}
                            />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={TOOLTIP_STYLE} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className='pointer-events-none absolute inset-0 flex flex-col items-center justify-center'>
                      <span className='text-lg font-bold tabular-nums'>
                        835
                      </span>
                      <span className='text-xs text-muted-foreground'>
                        patients
                      </span>
                    </div>
                  </div>
                  <div className='divide-y text-xs'>
                    {DEPT_SHARE.map((dept, idx) => (
                      <div
                        key={dept.name}
                        className='flex items-center justify-between py-2 first:pt-0 last:pb-0'
                      >
                        <span className='inline-flex items-center gap-2'>
                          <span
                            className={cn(
                              'size-2 rounded-full',
                              DOT_TONES[idx % 4]
                            )}
                            aria-hidden='true'
                          />
                          {dept.name}
                        </span>
                        <span className='tabular-nums'>
                          <span className='me-2 text-muted-foreground'>
                            {dept.pct}
                          </span>
                          <strong className='text-foreground'>
                            {dept.value}
                          </strong>
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className='grid gap-4 lg:grid-cols-12'>
              <Card className='min-w-0 shadow-none lg:col-span-4'>
                <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                  <CardTitle className='text-base font-semibold'>
                    Ward Calendar
                  </CardTitle>
                  <Button
                    type='button'
                    size='sm'
                    variant={filterByDate ? 'default' : 'outline'}
                    className='h-8 text-xs'
                    onClick={() => setFilterByDate((prev) => !prev)}
                  >
                    {filterByDate ? 'Day filter' : 'All days'}
                  </Button>
                </CardHeader>
                <CardContent className='space-y-3'>
                  <Calendar
                    mode='single'
                    selected={selectedDate}
                    onSelect={(next) => {
                      setSelectedDate(next)
                      setFilterByDate(true)
                    }}
                    className='mx-auto w-fit rounded-md border p-2'
                  />
                  <div className='rounded-md border bg-muted/30 p-2.5 text-center text-xs text-muted-foreground'>
                    {filteredAppointments.length} appointment(s) scheduled for{' '}
                    {selectedIso ?? 'selected date'}
                  </div>
                </CardContent>
              </Card>

              <Card className='min-w-0 shadow-none lg:col-span-4'>
                <CardHeader className='pb-3'>
                  <CardTitle className='text-base font-semibold'>
                    Notes
                  </CardTitle>
                  <CardDescription className='text-xs'>
                    {notes.length} notes for the shift team
                  </CardDescription>
                </CardHeader>
                <CardContent className='space-y-3'>
                  <div className='divide-y'>
                    {notes.map((n) => (
                      <div
                        key={n.id}
                        className='flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0'
                      >
                        <label className='flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-xs'>
                          <Checkbox
                            checked={n.done}
                            onCheckedChange={(checked) =>
                              setNotes((prev) =>
                                prev.map((row) =>
                                  row.id === n.id
                                    ? { ...row, done: Boolean(checked) }
                                    : row
                                )
                              )
                            }
                          />
                          <span
                            className={cn(
                              'truncate',
                              n.done && 'line-through opacity-60'
                            )}
                          >
                            {n.text}
                          </span>
                        </label>
                        <div className='flex shrink-0 items-center gap-1'>
                          <span className='text-xs text-muted-foreground'>
                            {n.date}
                          </span>
                          <Button
                            type='button'
                            size='icon'
                            variant='ghost'
                            aria-label={`Delete note ${n.text}`}
                            onClick={() =>
                              setNotes((prev) =>
                                prev.filter((row) => row.id !== n.id)
                              )
                            }
                            className='size-8 text-muted-foreground'
                          >
                            <Trash2 className='size-3.5' aria-hidden='true' />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className='space-y-1.5 border-t pt-3'>
                    <div className='flex gap-2'>
                      <Input
                        value={noteInput}
                        onChange={(e) => {
                          setNoteInput(e.target.value)
                          setNoteError('')
                        }}
                        placeholder='Add a new note...'
                        aria-label='New team note'
                        className='h-9'
                      />
                      <Button
                        type='button'
                        size='sm'
                        aria-label='Add note'
                        className='h-9 gap-1'
                        onClick={() => {
                          if (!noteInput.trim()) {
                            setNoteError('Enter a shift note before saving.')
                            return
                          }
                          const nextId = `n-${noteSeqRef.current}`
                          noteSeqRef.current += 1
                          setNotes((prev) => [
                            {
                              id: nextId,
                              text: noteInput.trim(),
                              date: 'Today',
                              done: false,
                            },
                            ...prev,
                          ])
                          setNoteInput('')
                          setNoteError('')
                          toast.success('Added team shift note.')
                        }}
                      >
                        <Plus className='size-3.5' aria-hidden='true' />
                        Add
                      </Button>
                    </div>
                    {noteError && (
                      <p className='text-xs font-medium text-destructive'>
                        {noteError}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card className='min-w-0 shadow-none lg:col-span-4'>
                <CardHeader className='pb-2'>
                  <CardTitle className='text-base font-semibold'>
                    Total Patients
                  </CardTitle>
                  <CardDescription className='text-xs'>
                    Patients treated vs last month
                  </CardDescription>
                </CardHeader>
                <CardContent className='space-y-4'>
                  <div className='flex items-baseline gap-2'>
                    <span className='text-2xl font-bold tabular-nums'>
                      3,278
                    </span>
                    <span className='text-xs font-medium text-emerald-600 dark:text-emerald-400'>
                      +178
                    </span>
                  </div>
                  <div className='flex h-2 w-full gap-1 overflow-hidden rounded-full'>
                    {PATIENT_SEGMENTS.map((seg, idx) => (
                      <span
                        key={seg.label}
                        className={cn('rounded-full', DOT_TONES[idx])}
                        style={{ width: `${seg.share}%` }}
                      />
                    ))}
                  </div>
                  <div className='space-y-2.5 text-xs'>
                    {PATIENT_SEGMENTS.map((seg, idx) => (
                      <div
                        key={seg.label}
                        className='flex items-center justify-between gap-2'
                      >
                        <span className='inline-flex items-center gap-2 font-medium'>
                          <span
                            className={cn(
                              'size-2 rounded-full',
                              DOT_TONES[idx]
                            )}
                            aria-hidden='true'
                          />
                          {seg.label}
                        </span>
                        <span className='tabular-nums'>
                          <span className='me-2 text-muted-foreground'>
                            {seg.count}
                          </span>
                          <strong className='text-foreground'>{seg.pct}</strong>
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className='grid gap-4 lg:grid-cols-12'>
              <Card className='min-w-0 shadow-none lg:col-span-7'>
                <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0 pb-3'>
                  <div>
                    <CardTitle className='text-base font-semibold'>
                      Upcoming Appointments
                    </CardTitle>
                    <CardDescription className='text-xs'>
                      Next 7 days scheduled consultations
                    </CardDescription>
                  </div>
                  <div className='flex flex-wrap items-center gap-2'>
                    <Input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder='Search patient or doctor...'
                      aria-label='Search hospital appointments'
                      className='h-9 w-48'
                    />
                    <Button
                      type='button'
                      size='sm'
                      variant='outline'
                      className='h-9 text-xs'
                      onClick={() => setFilterByDate((p) => !p)}
                    >
                      {filterByDate ? 'Show all' : 'Today only'}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className='px-0'>
                  {filteredAppointments.length === 0 ? (
                    <div className='px-6 pb-4'>
                      <DataState
                        variant='filtered-empty'
                        title='No appointments on selected date'
                        description='Switch to Show all dates or clear search.'
                        actionLabel='Show all'
                        onAction={() => {
                          setFilterByDate(false)
                          setQuery('')
                        }}
                      />
                    </div>
                  ) : (
                    <div className='overflow-x-auto border-t'>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className='ps-5'>Patient</TableHead>
                            <TableHead>Time</TableHead>
                            <TableHead>Doctor</TableHead>
                            <TableHead>Department</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className='pe-5 text-end'>
                              Action
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredAppointments.map((a) => (
                            <TableRow key={a.id}>
                              <TableCell className='ps-5'>
                                <div className='font-medium'>{a.patient}</div>
                                <div className='text-xs text-muted-foreground tabular-nums'>
                                  {a.date}
                                </div>
                              </TableCell>
                              <TableCell className='tabular-nums'>
                                {a.time}
                              </TableCell>
                              <TableCell>{a.doctor}</TableCell>
                              <TableCell>{a.dept}</TableCell>
                              <TableCell>
                                <StatusBadge
                                  label={a.status}
                                  tone={
                                    a.status === 'checked-in'
                                      ? 'success'
                                      : a.status === 'in-consult'
                                        ? 'processing'
                                        : 'neutral'
                                  }
                                />
                              </TableCell>
                              <TableCell className='pe-5 text-end'>
                                <DropdownMenu modal={false}>
                                  <DropdownMenuTrigger asChild>
                                    <Button
                                      type='button'
                                      size='icon'
                                      variant='ghost'
                                      className='size-8'
                                      aria-label={`Actions for ${a.patient}`}
                                    >
                                      <MoreHorizontal
                                        className='size-4'
                                        aria-hidden='true'
                                      />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align='end'>
                                    <DropdownMenuItem
                                      onSelect={() =>
                                        toast.success(
                                          `Checked in ${a.patient} (${a.id}).`
                                        )
                                      }
                                    >
                                      Confirm check-in
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className='min-w-0 shadow-none lg:col-span-5'>
                <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0 pb-3'>
                  <div>
                    <CardTitle className='text-base font-semibold'>
                      Patients with Last Procedure
                    </CardTitle>
                    <CardDescription className='text-xs'>
                      Most recent clinical procedures
                    </CardDescription>
                  </div>
                  <Input
                    value={procedureQuery}
                    onChange={(e) => setProcedureQuery(e.target.value)}
                    placeholder='Filter procedure...'
                    aria-label='Filter patient procedures'
                    className='h-9 w-40'
                  />
                </CardHeader>
                <CardContent className='divide-y'>
                  {filteredProcedures.length === 0 ? (
                    <DataState
                      variant='filtered-empty'
                      title='No matching procedures'
                      description='Reset procedure filter to inspect all patients.'
                      actionLabel='Reset'
                      onAction={() => setProcedureQuery('')}
                    />
                  ) : (
                    filteredProcedures.map((p) => (
                      <div
                        key={p.id}
                        className='flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0'
                      >
                        <div className='flex min-w-0 items-center gap-2.5'>
                          <Avatar className='size-8 shrink-0'>
                            <AvatarImage src={p.avatar} alt={p.patient} />
                            <AvatarFallback>
                              {getDisplayNameInitials(p.patient)}
                            </AvatarFallback>
                          </Avatar>
                          <div className='min-w-0'>
                            <div className='truncate text-sm font-medium'>
                              {p.patient}
                            </div>
                            <div className='truncate text-xs text-muted-foreground'>
                              {p.email}
                            </div>
                          </div>
                        </div>
                        <div className='shrink-0 text-end'>
                          <div className='text-sm font-medium'>
                            {p.procedure}
                          </div>
                          <div className='text-xs text-muted-foreground'>
                            {p.lastVisit}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value='reports' className='space-y-4'>
            <div className='grid gap-4 lg:grid-cols-2'>
              <Card className='shadow-none'>
                <CardHeader>
                  <CardTitle className='text-base font-semibold'>
                    Specialty Census &amp; Throughput
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className='h-60 w-full'>
                    <ResponsiveContainer width='100%' height='100%'>
                      <BarChart data={DEPT_SHARE}>
                        <CartesianGrid
                          vertical={false}
                          stroke='var(--border)'
                          strokeDasharray='3 3'
                        />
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
                        <Tooltip contentStyle={TOOLTIP_STYLE} />
                        <Bar
                          isAnimationActive={false}
                          dataKey='value'
                          name='Admissions'
                          fill='var(--foreground)'
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card className='shadow-none'>
                <CardHeader>
                  <CardTitle className='text-base font-semibold'>
                    Departmental Bed Capacity &amp; Wait Time
                  </CardTitle>
                </CardHeader>
                <CardContent className='px-0'>
                  <div className='overflow-x-auto border-t'>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className='ps-6'>Specialty</TableHead>
                          <TableHead className='text-end'>Share</TableHead>
                          <TableHead className='text-end'>
                            Occupied Beds
                          </TableHead>
                          <TableHead className='pe-6 text-end'>
                            Avg. Triage
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {DEPT_SHARE.map((d) => (
                          <TableRow key={d.name}>
                            <TableCell className='ps-6 font-medium'>
                              {d.name}
                            </TableCell>
                            <TableCell className='text-end tabular-nums'>
                              {d.pct}
                            </TableCell>
                            <TableCell className='text-end tabular-nums'>
                              {d.bedsOccupied}
                            </TableCell>
                            <TableCell className='pe-6 text-end tabular-nums'>
                              {d.avgWaitMin} min
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value='activities' className='space-y-4'>
            <Card className='shadow-none'>
              <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0'>
                <CardTitle className='text-base font-semibold'>
                  Clinical Shift Handoff Logs
                </CardTitle>
                <div className='flex flex-wrap items-center gap-2'>
                  <Select
                    value={shiftCategory}
                    onValueChange={setShiftCategory}
                  >
                    <SelectTrigger
                      aria-label='Filter shift log category'
                      className='h-9 w-40'
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='all'>All units</SelectItem>
                      <SelectItem value='Ward Ops'>Ward Ops</SelectItem>
                      <SelectItem value='Pharmacy'>Pharmacy</SelectItem>
                      <SelectItem value='Diagnostics'>Diagnostics</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    type='button'
                    size='sm'
                    variant='outline'
                    className='h-9 gap-1.5'
                    onClick={() => {
                      downloadCsv(
                        'volum-hospital-shift-logs.csv',
                        ['id', 'category', 'entry'],
                        visibleLogs.map((l) => [l.id, l.category, l.entry])
                      )
                      toast.success('Exported clinical shift logs (CSV).')
                    }}
                  >
                    <Download className='size-3.5' aria-hidden='true' />
                    Export logs
                  </Button>
                </div>
              </CardHeader>
              <CardContent className='space-y-2 text-sm'>
                {visibleLogs.map((log) => (
                  <div
                    key={log.id}
                    className='flex flex-wrap items-center justify-between gap-2 rounded-md border p-3'
                  >
                    <span>{log.entry}</span>
                    <Badge variant='secondary'>{log.category}</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </Main>
    </>
  )
}
