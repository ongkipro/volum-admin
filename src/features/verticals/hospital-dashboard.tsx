import { useState } from 'react'
import { format } from 'date-fns'
import {
  Activity,
  BedDouble,
  CalendarClock,
  Download,
  Plus,
  Stethoscope,
} from 'lucide-react'
import {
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
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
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
  { name: 'Cardiology', value: 32, fill: 'var(--chart-1)' },
  { name: 'Pediatrics', value: 26, fill: 'var(--chart-2)' },
  { name: 'Orthopedics', value: 24, fill: 'var(--chart-3)' },
  { name: 'Emergency', value: 18, fill: 'var(--chart-4)' },
]

const APPOINTMENTS = [
  {
    id: 'APT-401',
    patient: 'Arjun Mehta',
    dept: 'Cardiology',
    doctor: 'Dr. R. Kusuma',
    time: '09:30 AM',
    status: 'checked-in' as const,
  },
  {
    id: 'APT-402',
    patient: 'Clara Lind',
    dept: 'Orthopedics',
    doctor: 'Dr. M. Park',
    time: '10:15 AM',
    status: 'scheduled' as const,
  },
  {
    id: 'APT-403',
    patient: 'Dewi Sartika',
    dept: 'Pediatrics',
    doctor: 'Dr. S. Almeida',
    time: '11:00 AM',
    status: 'in-consult' as const,
  },
  {
    id: 'APT-404',
    patient: 'Noah Brooks',
    dept: 'Emergency',
    doctor: 'Dr. T. Vance',
    time: '11:45 AM',
    status: 'scheduled' as const,
  },
]

export function HospitalManagementDashboard() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const [query, setQuery] = useState('')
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

  const filteredAppointments = APPOINTMENTS.filter(
    (a) =>
      a.patient.toLowerCase().includes(query.toLowerCase()) ||
      a.dept.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <>
      <AppHeader />

      <Main className='space-y-4'>
        <PageHeader
          title='Hospital Operations'
          description='Ward occupancy, outpatient throughput, clinical shifts, and scheduled consultations.'
          actions={
            <div className='flex flex-wrap items-center gap-2'>
              <DateRangePicker />
              <Button
                type='button'
                variant='outline'
                className='h-9 gap-1.5'
                onClick={() => {
                  downloadCsv(
                    'volum-hospital-appointments.csv',
                    ['id', 'patient', 'dept', 'doctor', 'time', 'status'],
                    filteredAppointments.map((a) => [
                      a.id,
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
                value='1,284'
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
                value='26'
                delta='Today across 6 OR suites'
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
              <div className='min-w-0 lg:col-span-7'>
                <ChartCard
                  title='Patient Visits'
                  description='Outpatient clinic vs inpatient admissions'
                  caption='Multi-line chart comparing daily outpatient and inpatient counts'
                >
                  <ResponsiveContainer width='100%' height={250}>
                    <LineChart data={VISITS_SERIES}>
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

              <div className='min-w-0 lg:col-span-5'>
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
            </div>

            <div className='grid gap-4 lg:grid-cols-12'>
              <Card className='min-w-0 shadow-none lg:col-span-4'>
                <CardHeader>
                  <CardTitle className='text-base font-semibold'>
                    Shift Calendar & Team Notes
                  </CardTitle>
                </CardHeader>
                <CardContent className='space-y-4'>
                  <Calendar
                    mode='single'
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    className='rounded-md border p-2'
                  />
                  <div className='flex gap-2'>
                    <Input
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      placeholder='Add nursing/shift note...'
                      aria-label='New team note'
                    />
                    <Button
                      type='button'
                      size='icon'
                      aria-label='Add note'
                      onClick={() => {
                        if (!noteInput.trim()) return
                        setNotes((prev) => [
                          {
                            id: `n-${Date.now()}`,
                            text: noteInput.trim(),
                            done: false,
                          },
                          ...prev,
                        ])
                        setNoteInput('')
                        toast.success('Added team shift note.')
                      }}
                    >
                      <Plus className='size-4' aria-hidden='true' />
                    </Button>
                  </div>
                  <div className='space-y-2'>
                    {notes.map((n) => (
                      <label
                        key={n.id}
                        className='flex cursor-pointer items-start gap-2 rounded-md border p-2.5 text-xs'
                      >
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
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className='min-w-0 shadow-none lg:col-span-8'>
                <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0'>
                  <div>
                    <CardTitle className='text-base font-semibold'>
                      Upcoming Appointments
                    </CardTitle>
                    <p className='text-xs text-muted-foreground'>
                      {selectedDate
                        ? `Schedule for ${format(selectedDate, 'MMM dd, yyyy')}`
                        : 'Select a shift date'}
                    </p>
                  </div>
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder='Filter patient or dept...'
                    aria-label='Filter hospital appointments'
                    className='h-8 w-52'
                  />
                </CardHeader>
                <CardContent className='px-0'>
                  {filteredAppointments.length === 0 ? (
                    <div className='px-6 pb-4'>
                      <DataState
                        variant='filtered-empty'
                        title='No matching appointments'
                        description='Clear the search filter to view scheduled clinicians.'
                        actionLabel='Reset filter'
                        onAction={() => setQuery('')}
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
            </div>
          </TabsContent>

          <TabsContent value='reports' className='space-y-4'>
            <Card className='shadow-none'>
              <CardHeader>
                <CardTitle className='text-base font-semibold'>
                  Specialty Capacity & Top Treatments
                </CardTitle>
              </CardHeader>
              <CardContent className='grid gap-3 md:grid-cols-4'>
                {DEPT_SHARE.map((d) => (
                  <div key={d.name} className='rounded-lg border p-4'>
                    <div className='text-xs text-muted-foreground'>
                      {d.name}
                    </div>
                    <div className='mt-1 text-2xl font-bold tabular-nums'>
                      {d.value}%
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value='activities'>
            <Card className='shadow-none'>
              <CardContent className='space-y-2 pt-6 text-sm'>
                <div className='rounded-md border p-3'>
                  08:00 AM · Morning ICU rounds completed cleanly across West
                  Wing.
                </div>
                <div className='rounded-md border p-3'>
                  09:15 AM · Pharmacy restocked automated dispensers for Ward
                  2A.
                </div>
                <div className='rounded-md border p-3'>
                  10:40 AM · Radiology Suite 2 safety checklist verified by
                  shift lead.
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </Main>
    </>
  )
}
