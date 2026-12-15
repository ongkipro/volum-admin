import { useMemo, useRef, useState } from 'react'
import { differenceInCalendarDays, format } from 'date-fns'
import {
  Activity,
  BedDouble,
  CalendarClock,
  Download,
  Plus,
  Stethoscope,
  Trash2,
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
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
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
import { BarList } from '@/components/dashboard/bar-list'
import { ChartCard } from '@/components/dashboard/chart-card'
import { DateRangePicker } from '@/components/dashboard/date-range-picker'
import { KpiCard } from '@/components/dashboard/kpi-card'
import { PageHeader } from '@/components/dashboard/page-header'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DataState } from '@/components/data-state'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'

const VISITS_SERIES = [
  { day: 'Mon', outpatient: 340, inpatient: 120 },
  { day: 'Tue', outpatient: 382, inpatient: 126 },
  { day: 'Wed', outpatient: 358, inpatient: 132 },
  { day: 'Thu', outpatient: 412, inpatient: 129 },
  { day: 'Fri', outpatient: 394, inpatient: 124 },
  { day: 'Sat', outpatient: 278, inpatient: 118 },
]

const DEPT_SHARE = [
  {
    name: 'Cardiology',
    value: 32,
    bedsOccupied: 54,
    avgWaitMin: 12,
    fill: 'var(--chart-1)',
  },
  {
    name: 'Pediatrics',
    value: 26,
    bedsOccupied: 42,
    avgWaitMin: 15,
    fill: 'var(--chart-2)',
  },
  {
    name: 'Orthopedics',
    value: 24,
    bedsOccupied: 48,
    avgWaitMin: 14,
    fill: 'var(--chart-3)',
  },
  {
    name: 'Emergency',
    value: 18,
    bedsOccupied: 54,
    avgWaitMin: 9,
    fill: 'var(--chart-4)',
  },
]

const TOP_TREATMENTS = [
  { label: 'Coronary Angiography', valueLabel: '142 cases', percent: 92 },
  { label: 'Orthopedic Arthroscopy', valueLabel: '118 cases', percent: 76 },
  { label: 'Pediatric Respiratory Panel', valueLabel: '94 cases', percent: 61 },
  { label: 'ER Trauma Triage', valueLabel: '78 cases', percent: 51 },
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
    procedure: 'Echocardiogram Stress Test',
    dept: 'Cardiology',
    attending: 'Dr. R. Kusuma',
    lastVisit: '2026-12-15',
    status: 'discharged' as const,
  },
  {
    id: 'PAT-811',
    patient: 'Sofia Rahman',
    procedure: 'Knee MRI Contrast Scan',
    dept: 'Orthopedics',
    attending: 'Dr. M. Park',
    lastVisit: '2026-12-14',
    status: 'observation' as const,
  },
  {
    id: 'PAT-812',
    patient: 'Liam Chen',
    procedure: 'Pediatric Immunizations Panel',
    dept: 'Pediatrics',
    attending: 'Dr. S. Almeida',
    lastVisit: '2026-12-14',
    status: 'discharged' as const,
  },
  {
    id: 'PAT-813',
    patient: 'Nadia Tan',
    procedure: 'Ambulatory Blood Pressure Telemetry',
    dept: 'Cardiology',
    attending: 'Dr. R. Kusuma',
    lastVisit: '2026-12-13',
    status: 'recovering' as const,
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

export function HospitalManagementDashboard() {
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: new Date(2026, 11, 1),
    to: new Date(2026, 11, 15),
  })
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
    new Date(2026, 11, 15)
  )
  const [filterByDate, setFilterByDate] = useState(true)
  const [query, setQuery] = useState('')
  const [procedureQuery, setProcedureQuery] = useState('')
  const [shiftCategory, setShiftCategory] = useState('all')
  const [notes, setNotes] = useState([
    {
      id: 'n-1',
      text: 'Ward 4B sanitization completed ahead of shift change',
      done: true,
    },
    {
      id: 'n-2',
      text: 'MRI Suite 2 scheduled calibration at 18:00',
      done: false,
    },
  ])
  const [noteInput, setNoteInput] = useState('')
  const [noteError, setNoteError] = useState('')
  const noteSeqRef = useRef(3)

  const scaleFactor = useMemo(() => {
    if (!dateRange?.from || !dateRange?.to) return 1
    const days = Math.max(
      1,
      differenceInCalendarDays(dateRange.to, dateRange.from) + 1
    )
    return Math.min(2, Math.max(0.45, Number((days / 15).toFixed(2))))
  }, [dateRange])

  const scaledVisits = useMemo(
    () =>
      VISITS_SERIES.map((v) => ({
        day: v.day,
        outpatient: Math.round(v.outpatient * scaleFactor),
        inpatient: Math.round(v.inpatient * scaleFactor),
      })),
    [scaleFactor]
  )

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
        <PageHeader
          title='Hospital Operations'
          description='Ward occupancy, outpatient throughput, treatments, procedures, and scheduled clinical shifts.'
          actions={
            <div className='flex flex-wrap items-center gap-2'>
              <DateRangePicker value={dateRange} onChange={setDateRange} />
              <Button
                type='button'
                variant='outline'
                className='h-9 gap-1.5'
                onClick={() => {
                  downloadCsv(
                    'volum-hospital-appointments.csv',
                    [
                      'id',
                      'date',
                      'patient',
                      'dept',
                      'doctor',
                      'time',
                      'status',
                    ],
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
          }
        />

        <Tabs defaultValue='overview' className='space-y-4'>
          <TabsList>
            <TabsTrigger value='overview'>Overview</TabsTrigger>
            <TabsTrigger value='reports'>Department Metrics</TabsTrigger>
            <TabsTrigger value='activities'>Shift Logs</TabsTrigger>
          </TabsList>

          <TabsContent value='overview' className='space-y-4'>
            <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
              <KpiCard
                title='Active Patients'
                value={Math.round(1284 * scaleFactor).toLocaleString('en-US')}
                delta='+6.4% weekly admissions'
                deltaTone='positive'
                icon={<Stethoscope className='size-4' />}
              />
              <KpiCard
                title='Bed Occupancy'
                value='84.2%'
                delta='198 of 235 beds assigned'
                deltaTone='neutral'
                icon={<BedDouble className='size-4' />}
              />
              <KpiCard
                title='Scheduled Surgeries'
                value={String(Math.round(26 * scaleFactor))}
                delta='Across 6 active OR suites'
                deltaTone='neutral'
                icon={<Activity className='size-4' />}
              />
              <KpiCard
                title='Median ER Wait'
                value='14 min'
                delta='-3 min vs target SLA'
                deltaTone='positive'
                icon={<CalendarClock className='size-4' />}
              />
            </div>

            <div className='grid gap-4 lg:grid-cols-12'>
              <div className='min-w-0 lg:col-span-5'>
                <ChartCard
                  title='Patient Visits'
                  description='Outpatient clinic vs inpatient admissions'
                  caption='Multi-line chart comparing daily outpatient and inpatient counts'
                >
                  <ResponsiveContainer width='100%' height={250}>
                    <LineChart data={scaledVisits}>
                      <CartesianGrid
                        vertical={false}
                        stroke='var(--border)'
                        strokeDasharray='3 3'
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
                        }}
                      />
                      <Line
                        isAnimationActive={false}
                        type='monotone'
                        dataKey='outpatient'
                        name='Outpatient'
                        stroke='var(--primary)'
                        strokeWidth={2}
                      />
                      <Line
                        isAnimationActive={false}
                        type='monotone'
                        dataKey='inpatient'
                        name='Inpatient'
                        stroke='var(--chart-2)'
                        strokeWidth={2}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartCard>
              </div>

              <div className='min-w-0 lg:col-span-4'>
                <ChartCard
                  title='Department Load'
                  description='Case volume share by specialty'
                  caption='Donut chart showing patient share across Cardiology, Pediatrics, Orthopedics, and Emergency'
                >
                  <div className='flex flex-col items-center gap-4 sm:flex-row'>
                    <div className='h-[190px] w-full max-w-[190px]'>
                      <ResponsiveContainer width='100%' height={190}>
                        <PieChart>
                          <Pie
                            isAnimationActive={false}
                            data={DEPT_SHARE}
                            dataKey='value'
                            nameKey='name'
                            innerRadius={50}
                            outerRadius={76}
                            paddingAngle={3}
                          >
                            {DEPT_SHARE.map((d) => (
                              <Cell key={d.name} fill={d.fill} />
                            ))}
                          </Pie>
                          <Tooltip
                            contentStyle={{
                              backgroundColor: 'var(--popover)',
                              borderColor: 'var(--border)',
                              borderRadius: 'var(--radius)',
                              color: 'var(--popover-foreground)',
                            }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <ul className='w-full space-y-2 text-xs'>
                      {DEPT_SHARE.map((d) => (
                        <li
                          key={d.name}
                          className='flex items-center justify-between gap-2'
                        >
                          <span className='flex items-center gap-2 text-muted-foreground'>
                            <span
                              className='size-2.5 rounded-full'
                              style={{ backgroundColor: d.fill }}
                              aria-hidden='true'
                            />
                            {d.name}
                          </span>
                          <span className='font-medium tabular-nums'>
                            {d.value}%
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </ChartCard>
              </div>

              <Card className='min-w-0 shadow-none lg:col-span-3'>
                <CardHeader>
                  <CardTitle className='text-base font-semibold'>
                    Top Treatment
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <BarList items={TOP_TREATMENTS} />
                </CardContent>
              </Card>
            </div>

            <div className='grid gap-4 lg:grid-cols-12'>
              <Card className='min-w-0 shadow-none lg:col-span-4'>
                <CardHeader>
                  <CardTitle className='text-base font-semibold'>
                    Shift Calendar &amp; Team Notes
                  </CardTitle>
                </CardHeader>
                <CardContent className='space-y-4'>
                  <Calendar
                    mode='single'
                    selected={selectedDate}
                    onSelect={(next) => {
                      setSelectedDate(next)
                      setFilterByDate(true)
                    }}
                    className='rounded-md border p-2'
                  />
                  <div className='space-y-1.5'>
                    <div className='flex gap-2'>
                      <Input
                        value={noteInput}
                        onChange={(e) => {
                          setNoteInput(e.target.value)
                          setNoteError('')
                        }}
                        placeholder='Add nursing/shift note...'
                        aria-label='New team note'
                      />
                      <Button
                        type='button'
                        size='icon'
                        aria-label='Add note'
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
                              done: false,
                            },
                            ...prev,
                          ])
                          setNoteInput('')
                          setNoteError('')
                          toast.success('Added team shift note.')
                        }}
                      >
                        <Plus className='size-4' aria-hidden='true' />
                      </Button>
                    </div>
                    {noteError && (
                      <p className='text-xs font-medium text-destructive'>
                        {noteError}
                      </p>
                    )}
                  </div>
                  <div className='space-y-2'>
                    {notes.map((n) => (
                      <div
                        key={n.id}
                        className='flex items-start justify-between gap-2 rounded-md border p-2.5 text-xs'
                      >
                        <label className='flex flex-1 cursor-pointer items-start gap-2'>
                          <Checkbox
                            checked={n.done}
                            onCheckedChange={(v) =>
                              setNotes((prev) =>
                                prev.map((row) =>
                                  row.id === n.id
                                    ? { ...row, done: Boolean(v) }
                                    : row
                                )
                              )
                            }
                            className='mt-0.5'
                          />
                          <span
                            className={n.done ? 'line-through opacity-60' : ''}
                          >
                            {n.text}
                          </span>
                        </label>
                        <Button
                          type='button'
                          size='icon'
                          variant='ghost'
                          className='size-6 shrink-0 text-muted-foreground hover:text-destructive'
                          aria-label={`Delete note ${n.text}`}
                          onClick={() => {
                            setNotes((prev) =>
                              prev.filter((row) => row.id !== n.id)
                            )
                            toast.info('Removed shift note.')
                          }}
                        >
                          <Trash2 className='size-3.5' />
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <div className='space-y-4 lg:col-span-8'>
                <Card className='min-w-0 shadow-none'>
                  <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0'>
                    <div>
                      <CardTitle className='text-base font-semibold'>
                        Upcoming Appointments
                      </CardTitle>
                      <p className='text-xs text-muted-foreground'>
                        {filterByDate && selectedDate
                          ? `Schedule for ${format(selectedDate, 'MMM dd, yyyy')}`
                          : 'Showing all clinical dates'}
                      </p>
                    </div>
                    <div className='flex flex-wrap items-center gap-2'>
                      <Button
                        type='button'
                        size='sm'
                        variant='outline'
                        className='h-8 text-xs'
                        onClick={() => setFilterByDate((v) => !v)}
                      >
                        {filterByDate ? 'Show all dates' : 'Filter by date'}
                      </Button>
                      <Input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder='Filter patient or dept...'
                        aria-label='Filter hospital appointments'
                        className='h-8 w-48'
                      />
                    </div>
                  </CardHeader>
                  <CardContent className='px-0'>
                    {filteredAppointments.length === 0 ? (
                      <div className='px-6 pb-4'>
                        <DataState
                          variant='filtered-empty'
                          title='No matching appointments'
                          description='Clear search filters or switch to all clinical dates.'
                          actionLabel='Reset filter'
                          onAction={() => {
                            setQuery('')
                            setFilterByDate(false)
                          }}
                        />
                      </div>
                    ) : (
                      <div className='overflow-x-auto'>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead className='ps-6'>Patient</TableHead>
                              <TableHead>Department</TableHead>
                              <TableHead>Clinician</TableHead>
                              <TableHead>Time</TableHead>
                              <TableHead className='pe-6'>Status</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {filteredAppointments.map((a) => (
                              <TableRow key={a.id}>
                                <TableCell className='ps-6 font-medium'>
                                  {a.patient}
                                </TableCell>
                                <TableCell>{a.dept}</TableCell>
                                <TableCell>{a.doctor}</TableCell>
                                <TableCell className='tabular-nums'>
                                  {a.time}
                                </TableCell>
                                <TableCell className='pe-6'>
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
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card className='min-w-0 shadow-none'>
                  <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0'>
                    <CardTitle className='text-base font-semibold'>
                      Patients with Last Procedure
                    </CardTitle>
                    <Input
                      value={procedureQuery}
                      onChange={(e) => setProcedureQuery(e.target.value)}
                      placeholder='Filter procedure or patient...'
                      aria-label='Filter patient procedures'
                      className='h-8 w-52 text-xs'
                    />
                  </CardHeader>
                  <CardContent className='px-0'>
                    {filteredProcedures.length === 0 ? (
                      <div className='px-6 pb-4'>
                        <DataState
                          variant='filtered-empty'
                          title='No matching clinical procedures'
                          description='Reset procedure search filter.'
                          actionLabel='Reset filter'
                          onAction={() => setProcedureQuery('')}
                        />
                      </div>
                    ) : (
                      <div className='overflow-x-auto'>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead className='ps-6'>Patient</TableHead>
                              <TableHead>Last Procedure</TableHead>
                              <TableHead>Department</TableHead>
                              <TableHead>Attending</TableHead>
                              <TableHead>Last Visit</TableHead>
                              <TableHead className='pe-6'>Status</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {filteredProcedures.map((p) => (
                              <TableRow key={p.id}>
                                <TableCell className='ps-6 font-medium'>
                                  {p.patient}
                                </TableCell>
                                <TableCell>{p.procedure}</TableCell>
                                <TableCell>{p.dept}</TableCell>
                                <TableCell>{p.attending}</TableCell>
                                <TableCell className='tabular-nums'>
                                  {p.lastVisit}
                                </TableCell>
                                <TableCell className='pe-6'>
                                  <StatusBadge
                                    label={p.status}
                                    tone={
                                      p.status === 'discharged'
                                        ? 'success'
                                        : 'processing'
                                    }
                                  />
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value='reports' className='space-y-4'>
            <div className='grid gap-4 lg:grid-cols-12'>
              <div className='min-w-0 lg:col-span-6'>
                <ChartCard
                  title='Specialty Bed Occupancy & Wait SLA'
                  description='Beds assigned and triage wait minutes by clinical unit'
                  caption='Bar chart comparing active beds occupied per specialty department'
                >
                  <ResponsiveContainer width='100%' height={220}>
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
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--popover)',
                          borderColor: 'var(--border)',
                          borderRadius: 'var(--radius)',
                          color: 'var(--popover-foreground)',
                        }}
                      />
                      <Bar
                        isAnimationActive={false}
                        dataKey='bedsOccupied'
                        name='Beds Occupied'
                        radius={[4, 4, 0, 0]}
                      >
                        {DEPT_SHARE.map((d) => (
                          <Cell key={d.name} fill={d.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </ChartCard>
              </div>

              <Card className='min-w-0 shadow-none lg:col-span-6'>
                <CardHeader>
                  <CardTitle className='text-base font-semibold'>
                    Specialty Capacity Breakdown
                  </CardTitle>
                </CardHeader>
                <CardContent className='px-0'>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className='ps-6'>Department</TableHead>
                        <TableHead className='text-end'>Case Share</TableHead>
                        <TableHead className='text-end'>
                          Occupied Beds
                        </TableHead>
                        <TableHead className='pe-6 text-end'>
                          Median Wait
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
                            {d.value}%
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
                      className='h-8 w-40 text-xs'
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
                    className='h-8 gap-1.5 text-xs'
                    onClick={() => {
                      downloadCsv(
                        'volum-hospital-shift-logs.csv',
                        ['id', 'category', 'entry'],
                        visibleLogs.map((l) => [l.id, l.category, l.entry])
                      )
                      toast.success('Exported clinical shift logs (CSV).')
                    }}
                  >
                    <Download className='size-3.5' />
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
