import { useMemo, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  ArrowUpRight,
  ChevronRight,
  Download,
  Eye,
  HardDrive,
  MoreHorizontal,
  Pencil,
  Trash2,
  Upload,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { toast } from 'sonner'
import { downloadRawCsv } from '@/lib/csv'
import { createDummyImage } from '@/lib/dummy-image'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DataState } from '@/components/data-state'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  INITIAL_RECENT_UPLOADED_FILES,
  KPI_CATEGORY_ORDER,
  MONTHLY_FILE_TRANSFERS,
  type RecentUploadedFile,
  STORAGE_BAR_ORDER,
  STORAGE_BREAKDOWN_ORDER,
  STORAGE_CAPACITY_GB,
  STORAGE_CATEGORIES,
  UPLOAD_ACTIVITY_BY_PERIOD,
  type UploadActivityPeriod,
} from './file-manager-data'
import { DashboardFileIcon } from './file-type-badge'
import {
  FILE_CATEGORY_STYLES,
  type FileCategoryId,
  formatByteSize,
  inferFileCategory,
} from './file-type-utils'

function describeArc(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number
) {
  const startRad = (startDeg * Math.PI) / 180
  const endRad = (endDeg * Math.PI) / 180
  const x1 = cx + r * Math.cos(startRad)
  const y1 = cy + r * Math.sin(startRad)
  const x2 = cx + r * Math.cos(endRad)
  const y2 = cy + r * Math.sin(endRad)
  const largeArcFlag = Math.abs(endDeg - startDeg) > 180 ? 1 : 0
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArcFlag} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`
}

function getPreviewVariant(category: FileCategoryId) {
  if (category === 'videos') return 'video' as const
  if (category === 'images') return 'design' as const
  if (category === 'others') return 'archive' as const
  return 'document' as const
}

const GAUGE_START_DEG = 135
const GAUGE_END_DEG = 405
const GAUGE_RADIUS = 68
const GAUGE_ARC_LENGTH =
  ((GAUGE_END_DEG - GAUGE_START_DEG) / 360) * (2 * Math.PI * GAUGE_RADIUS)
const GAUGE_PATH = describeArc(
  90,
  92,
  GAUGE_RADIUS,
  GAUGE_START_DEG,
  GAUGE_END_DEG
)

export function FileManagerDashboard() {
  const [files, setFiles] = useState<RecentUploadedFile[]>(
    INITIAL_RECENT_UPLOADED_FILES
  )
  const [activeCategory, setActiveCategory] = useState<FileCategoryId | null>(
    null
  )
  const [uploadPeriod, setUploadPeriod] = useState<UploadActivityPeriod>('12m')
  const [uploadOpen, setUploadOpen] = useState(false)
  const [previewFile, setPreviewFile] = useState<RecentUploadedFile | null>(
    null
  )
  const [renameTarget, setRenameTarget] = useState<RecentUploadedFile | null>(
    null
  )
  const [renameValue, setRenameValue] = useState('')
  const [uploadNameInput, setUploadNameInput] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const uploadSeqRef = useRef(INITIAL_RECENT_UPLOADED_FILES.length + 1)

  const usedGb = useMemo(
    () =>
      Object.values(STORAGE_CATEGORIES).reduce((sum, item) => sum + item.gb, 0),
    []
  )
  const freeGb = STORAGE_CAPACITY_GB - usedGb
  const usedPct = Math.round((usedGb / STORAGE_CAPACITY_GB) * 100)
  const gaugeOffset =
    GAUGE_ARC_LENGTH * (1 - Math.min(1, usedGb / STORAGE_CAPACITY_GB))

  const visibleFiles = useMemo(() => {
    if (!activeCategory) return files
    return files.filter((file) => file.category === activeCategory)
  }, [activeCategory, files])

  const appendUploadedFile = (name: string, sizeLabel: string) => {
    const cleanName = name.trim()
    if (!cleanName) return
    const nextId = `recent-${uploadSeqRef.current}`
    uploadSeqRef.current += 1
    setFiles((prev) => [
      {
        id: nextId,
        name: cleanName,
        size: sizeLabel,
        uploadDate: 'Aug 20, 2026',
        category: inferFileCategory(cleanName),
      },
      ...prev,
    ])
    toast.success(`Uploaded "${cleanName}" (demo).`)
    setUploadOpen(false)
    setUploadNameInput('')
  }

  const handleFilePicked = (event: React.ChangeEvent<HTMLInputElement>) => {
    const picked = event.target.files?.[0]
    event.target.value = ''
    if (!picked) return
    appendUploadedFile(picked.name, formatByteSize(picked.size))
  }

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <div className='flex items-center justify-between gap-4'>
          <h1 className='text-lg font-semibold tracking-tight sm:text-xl'>
            File Manager
          </h1>
          <Button
            type='button'
            className='h-9 gap-1.5'
            onClick={() => setUploadOpen(true)}
          >
            <Upload className='size-4' aria-hidden='true' />
            <span>Upload</span>
          </Button>
        </div>

        <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
          {KPI_CATEGORY_ORDER.map((categoryId) => {
            const style = FILE_CATEGORY_STYLES[categoryId]
            const stat = STORAGE_CATEGORIES[categoryId]
            const Icon = style.icon
            const isSelected = activeCategory === categoryId

            return (
              <Card
                key={categoryId}
                className={cn(
                  'gap-3 py-4 shadow-none transition-colors',
                  isSelected && 'border-primary/40 ring-1 ring-primary/30'
                )}
              >
                <CardContent className='flex flex-col gap-3 px-5'>
                  <div className='flex items-center justify-between gap-2'>
                    <span className='text-sm font-medium text-muted-foreground'>
                      {style.label}
                    </span>
                    <span
                      className={cn(
                        'flex size-9 shrink-0 items-center justify-center rounded-full',
                        style.softBadgeClass
                      )}
                      aria-hidden='true'
                    >
                      <Icon className='size-4' />
                    </span>
                  </div>

                  <div className='flex items-baseline gap-1.5'>
                    <span className='text-2xl font-bold tracking-tight tabular-nums'>
                      {stat.files.toLocaleString()}
                    </span>
                    <span className='text-xs text-muted-foreground'>files</span>
                  </div>

                  <div className='flex items-end justify-between gap-2 text-xs text-muted-foreground'>
                    <span className='tabular-nums'>
                      {stat.gb} GB · {stat.sharePct}% of used storage
                    </span>
                    <button
                      type='button'
                      onClick={() =>
                        setActiveCategory((prev) =>
                          prev === categoryId ? null : categoryId
                        )
                      }
                      aria-label={`View more ${style.label}`}
                      aria-pressed={isSelected}
                      className='inline-flex shrink-0 items-center gap-1 font-medium text-foreground transition-colors hover:text-primary'
                    >
                      <span>View more</span>
                      <ArrowUpRight className='size-3.5' aria-hidden='true' />
                    </button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <Card className='gap-4 py-4 shadow-none'>
          <CardHeader className='flex flex-row flex-wrap items-start justify-between gap-2 space-y-0 px-5'>
            <div className='space-y-1'>
              <CardTitle className='text-base font-semibold'>Storage</CardTitle>
              <CardDescription className='text-xs tabular-nums'>
                {usedGb.toLocaleString()} GB used of 2 TB ({usedPct}%)
              </CardDescription>
            </div>
            <div className='text-xs tabular-nums'>
              <span className='font-semibold text-foreground'>
                {freeGb.toLocaleString()} GB
              </span>{' '}
              <span className='text-muted-foreground'>free</span>
            </div>
          </CardHeader>
          <CardContent className='space-y-3 px-5'>
            <div
              className='flex h-2.5 w-full items-stretch gap-1 overflow-hidden rounded-full'
              role='img'
              aria-label={`Storage breakdown: ${usedGb.toLocaleString()} GB used of 2 TB across Videos, Audio, Documents, Others, and Photos`}
            >
              {STORAGE_BAR_ORDER.map((categoryId) => {
                const stat = STORAGE_CATEGORIES[categoryId]
                const style = FILE_CATEGORY_STYLES[categoryId]
                const widthPct = (stat.gb / STORAGE_CAPACITY_GB) * 100
                return (
                  <div
                    key={categoryId}
                    style={{ width: `${widthPct.toFixed(2)}%` }}
                    title={`${style.segmentLabel}: ${stat.gb} GB`}
                    className={cn('h-full rounded-full', style.barClass)}
                  />
                )
              })}
              <div
                className='h-full flex-1 rounded-full bg-muted'
                title={`Free space: ${freeGb} GB`}
              />
            </div>

            <div className='flex flex-wrap items-center gap-x-5 gap-y-2 text-xs'>
              {STORAGE_BAR_ORDER.map((categoryId) => {
                const stat = STORAGE_CATEGORIES[categoryId]
                const style = FILE_CATEGORY_STYLES[categoryId]
                return (
                  <div key={categoryId} className='flex items-center gap-1.5'>
                    <span
                      className={cn(
                        'size-2 shrink-0 rounded-full',
                        style.dotClass
                      )}
                      aria-hidden='true'
                    />
                    <span className='text-muted-foreground'>
                      {style.segmentLabel}
                    </span>
                    <span className='font-medium tabular-nums'>
                      {stat.gb} GB
                    </span>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        <div className='grid gap-4 lg:grid-cols-2'>
          <Card className='min-w-0 gap-3 py-4 shadow-none'>
            <CardHeader className='flex flex-row flex-wrap items-start justify-between gap-2 space-y-0 px-5'>
              <div className='space-y-1'>
                <CardTitle className='text-base font-semibold'>
                  Monthly File Transfer
                </CardTitle>
                <CardDescription className='text-xs'>
                  Transfers by device, last 12 months
                </CardDescription>
              </div>
              <div className='flex items-center gap-4 text-xs'>
                <span className='inline-flex items-center gap-1.5'>
                  <span
                    className='size-2 rounded-full bg-primary'
                    aria-hidden='true'
                  />
                  <span>Desktop</span>
                </span>
                <span className='inline-flex items-center gap-1.5 text-muted-foreground'>
                  <span
                    className='size-2 rounded-full bg-primary/30'
                    aria-hidden='true'
                  />
                  <span>Mobile</span>
                </span>
              </div>
            </CardHeader>
            <CardContent className='px-5'>
              <div className='min-w-0'>
                <ResponsiveContainer width='100%' height={250}>
                  <BarChart
                    data={MONTHLY_FILE_TRANSFERS}
                    margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                  >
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
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--popover)',
                        borderColor: 'var(--border)',
                        borderRadius: 'var(--radius)',
                        color: 'var(--popover-foreground)',
                        fontSize: '12px',
                      }}
                    />
                    <Bar
                      isAnimationActive={false}
                      dataKey='desktop'
                      name='Desktop'
                      fill='var(--primary)'
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      isAnimationActive={false}
                      dataKey='mobile'
                      name='Mobile'
                      fill='var(--primary)'
                      fillOpacity={0.3}
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className='min-w-0 gap-3 py-4 shadow-none'>
            <CardHeader className='flex flex-row flex-wrap items-start justify-between gap-2 space-y-0 px-5'>
              <div className='space-y-1'>
                <CardTitle className='text-base font-semibold'>
                  User Upload Activity
                </CardTitle>
                <CardDescription className='text-xs'>
                  Files uploaded by users
                </CardDescription>
              </div>
              <Tabs
                value={uploadPeriod}
                onValueChange={(value) =>
                  setUploadPeriod(value as UploadActivityPeriod)
                }
              >
                <TabsList className='h-8'>
                  <TabsTrigger value='12m' className='px-2.5 text-xs'>
                    12 Months
                  </TabsTrigger>
                  <TabsTrigger value='30d' className='px-2.5 text-xs'>
                    30 Days
                  </TabsTrigger>
                  <TabsTrigger value='7d' className='px-2.5 text-xs'>
                    7 Days
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </CardHeader>
            <CardContent className='px-5'>
              <div className='min-w-0'>
                <ResponsiveContainer width='100%' height={250}>
                  <AreaChart
                    data={UPLOAD_ACTIVITY_BY_PERIOD[uploadPeriod]}
                    margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id='fm-upload-activity-fill'
                        x1='0'
                        y1='0'
                        x2='0'
                        y2='1'
                      >
                        <stop
                          offset='5%'
                          stopColor='var(--primary)'
                          stopOpacity={0.28}
                        />
                        <stop
                          offset='95%'
                          stopColor='var(--primary)'
                          stopOpacity={0.02}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      vertical={false}
                      stroke='var(--border)'
                      strokeDasharray='3 3'
                    />
                    <XAxis
                      dataKey='label'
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
                    <Area
                      isAnimationActive={false}
                      type='monotone'
                      dataKey='uploads'
                      name='Uploads'
                      stroke='var(--primary)'
                      fill='url(#fm-upload-activity-fill)'
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className='grid gap-4 xl:grid-cols-3'>
          <Card className='min-w-0 gap-0 overflow-hidden py-0 shadow-none xl:col-span-2'>
            <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0 border-b px-5 py-4'>
              <div className='flex flex-wrap items-center gap-2'>
                <CardTitle className='text-base font-semibold'>
                  Recently Uploaded Files
                </CardTitle>
                {activeCategory && (
                  <Badge variant='secondary' className='gap-1.5 font-normal'>
                    <span>{FILE_CATEGORY_STYLES[activeCategory].label}</span>
                    <button
                      type='button'
                      onClick={() => setActiveCategory(null)}
                      aria-label='Clear category filter'
                      className='text-muted-foreground hover:text-foreground'
                    >
                      ×
                    </button>
                  </Badge>
                )}
              </div>
              <Button asChild variant='outline' size='sm' className='h-8 gap-1'>
                <Link to='/apps/file-manager'>
                  <span>View all</span>
                  <ChevronRight className='size-3.5' aria-hidden='true' />
                </Link>
              </Button>
            </CardHeader>

            <CardContent className='p-0'>
              {visibleFiles.length === 0 ? (
                <div className='p-6'>
                  <DataState
                    variant='filtered-empty'
                    title='No matching uploaded files'
                    description='Clear the active category filter or upload a new file.'
                    actionLabel='Show all files'
                    onAction={() => setActiveCategory(null)}
                  />
                </div>
              ) : (
                <div className='overflow-x-auto'>
                  <Table>
                    <TableHeader className='bg-muted/40'>
                      <TableRow>
                        <TableHead className='ps-5'>Name</TableHead>
                        <TableHead>Size</TableHead>
                        <TableHead>Upload Date</TableHead>
                        <TableHead className='w-12 pe-5 text-end'>
                          <span className='sr-only'>Actions</span>
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {visibleFiles.map((file) => (
                        <TableRow key={file.id}>
                          <TableCell className='ps-5 font-medium'>
                            <div className='flex items-center gap-3'>
                              <DashboardFileIcon
                                name={file.name}
                                category={file.category}
                              />
                              <button
                                type='button'
                                onClick={() => setPreviewFile(file)}
                                className='truncate text-start font-medium hover:text-primary hover:underline'
                              >
                                {file.name}
                              </button>
                            </div>
                          </TableCell>
                          <TableCell className='text-muted-foreground tabular-nums'>
                            {file.size}
                          </TableCell>
                          <TableCell className='text-muted-foreground tabular-nums'>
                            {file.uploadDate}
                          </TableCell>
                          <TableCell className='pe-5 text-end'>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  type='button'
                                  variant='ghost'
                                  size='icon'
                                  className='size-8'
                                  aria-label={`Actions for ${file.name}`}
                                >
                                  <MoreHorizontal
                                    className='size-4'
                                    aria-hidden='true'
                                  />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align='end'>
                                <DropdownMenuItem
                                  onClick={() => setPreviewFile(file)}
                                >
                                  <Eye className='size-4' />
                                  Preview
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => {
                                    downloadRawCsv(
                                      `${file.name}.meta.txt`,
                                      `File: ${file.name}\nCategory: ${FILE_CATEGORY_STYLES[file.category].label}\nSize: ${file.size}\nUploaded: ${file.uploadDate}\n`
                                    )
                                    toast.success(
                                      `Downloaded "${file.name}" metadata.`
                                    )
                                  }}
                                >
                                  <Download className='size-4' />
                                  Download
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => {
                                    setRenameTarget(file)
                                    setRenameValue(file.name)
                                  }}
                                >
                                  <Pencil className='size-4' />
                                  Rename
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                  variant='destructive'
                                  onClick={() => {
                                    setFiles((prev) =>
                                      prev.filter((item) => item.id !== file.id)
                                    )
                                    toast.info(`Removed "${file.name}".`)
                                  }}
                                >
                                  <Trash2 className='size-4' />
                                  Delete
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

          <Card className='min-w-0 gap-3 py-4 shadow-none'>
            <CardHeader className='space-y-0.5 px-5'>
              <CardTitle className='text-base font-semibold'>
                Storage usage
              </CardTitle>
              <CardDescription className='text-xs'>
                By file type
              </CardDescription>
            </CardHeader>
            <CardContent className='flex flex-col gap-4 px-5'>
              <div className='relative mx-auto flex h-40 w-44 items-center justify-center'>
                <svg
                  viewBox='0 0 180 156'
                  className='size-full overflow-visible'
                  role='img'
                  aria-label={`Storage usage gauge: ${usedGb.toLocaleString()} GB used of 2 TB`}
                >
                  <path
                    d={GAUGE_PATH}
                    fill='none'
                    stroke='var(--muted)'
                    strokeWidth={12}
                    strokeLinecap='round'
                  />
                  <path
                    d={GAUGE_PATH}
                    fill='none'
                    stroke='var(--primary)'
                    strokeWidth={12}
                    strokeLinecap='round'
                    strokeDasharray={GAUGE_ARC_LENGTH}
                    strokeDashoffset={gaugeOffset}
                  />
                </svg>
                <div className='pointer-events-none absolute inset-0 flex flex-col items-center justify-center pt-2 text-center'>
                  <span
                    className='mb-1.5 flex size-8 items-center justify-center rounded-full bg-muted text-muted-foreground'
                    aria-hidden='true'
                  >
                    <HardDrive className='size-4' />
                  </span>
                  <span className='text-xl font-bold tracking-tight tabular-nums'>
                    {usedGb.toLocaleString()} GB
                  </span>
                  <span className='text-xs text-muted-foreground'>of 2 TB</span>
                </div>
              </div>

              <div className='divide-y'>
                {STORAGE_BREAKDOWN_ORDER.map((categoryId) => {
                  const style = FILE_CATEGORY_STYLES[categoryId]
                  const stat = STORAGE_CATEGORIES[categoryId]
                  const Icon = style.icon
                  return (
                    <div
                      key={categoryId}
                      className='flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1'
                    >
                      <div className='flex min-w-0 items-center gap-3'>
                        <span
                          className={cn(
                            'flex size-9 shrink-0 items-center justify-center rounded-lg border border-border/50',
                            style.softBadgeClass
                          )}
                          aria-hidden='true'
                        >
                          <Icon className='size-4' />
                        </span>
                        <div className='min-w-0'>
                          <p className='truncate text-sm font-medium'>
                            {style.label}
                          </p>
                          <p className='text-xs text-muted-foreground tabular-nums'>
                            {stat.files.toLocaleString()} files · {stat.gb} GB
                          </p>
                        </div>
                      </div>
                      <span className='shrink-0 text-sm font-medium tabular-nums'>
                        {stat.sharePct}%
                      </span>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </Main>

      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent className='sm:max-w-md'>
          <DialogHeader>
            <DialogTitle>Upload file</DialogTitle>
            <DialogDescription>
              Pick a local file or add a demo asset to your recent uploads list.
            </DialogDescription>
          </DialogHeader>
          <div className='space-y-4'>
            <div className='space-y-1.5'>
              <Label htmlFor='fm-demo-upload-name'>Demo filename</Label>
              <Input
                id='fm-demo-upload-name'
                value={uploadNameInput}
                onChange={(e) => setUploadNameInput(e.target.value)}
                placeholder='e.g. q4-product-brief.pdf'
              />
            </div>

            <div className='flex items-center justify-between rounded-lg border border-dashed p-3 text-xs text-muted-foreground'>
              <span>Or choose a file from your computer</span>
              <input
                ref={fileInputRef}
                type='file'
                className='hidden'
                onChange={handleFilePicked}
              />
              <Button
                type='button'
                variant='outline'
                size='sm'
                onClick={() => fileInputRef.current?.click()}
              >
                Browse file
              </Button>
            </div>
          </div>
          <DialogFooter>
            <Button
              type='button'
              variant='outline'
              onClick={() => setUploadOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type='button'
              disabled={!uploadNameInput.trim()}
              onClick={() => appendUploadedFile(uploadNameInput, '3.84 MB')}
            >
              Add upload
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(previewFile)}
        onOpenChange={(open) => {
          if (!open) setPreviewFile(null)
        }}
      >
        <DialogContent className='sm:max-w-md'>
          {previewFile && (
            <>
              <DialogHeader>
                <DialogTitle>{previewFile.name}</DialogTitle>
                <DialogDescription>
                  {FILE_CATEGORY_STYLES[previewFile.category].label} ·{' '}
                  {previewFile.size} · Uploaded {previewFile.uploadDate}
                </DialogDescription>
              </DialogHeader>
              <img
                src={createDummyImage({
                  title: previewFile.name,
                  subtitle: `${FILE_CATEGORY_STYLES[previewFile.category].label} · ${previewFile.size}`,
                  variant: getPreviewVariant(previewFile.category),
                  width: 560,
                  height: 300,
                })}
                alt={previewFile.name}
                className='h-48 w-full rounded-lg border object-cover'
              />
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(renameTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setRenameTarget(null)
            setRenameValue('')
          }
        }}
      >
        <DialogContent className='sm:max-w-sm'>
          <DialogHeader>
            <DialogTitle>Rename file</DialogTitle>
            <DialogDescription>
              Update the filename for this recent upload entry.
            </DialogDescription>
          </DialogHeader>
          <div className='space-y-1.5'>
            <Label htmlFor='fm-rename-recent-input'>File name</Label>
            <Input
              id='fm-rename-recent-input'
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button
              type='button'
              variant='outline'
              onClick={() => setRenameTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type='button'
              onClick={() => {
                if (!renameTarget || !renameValue.trim()) return
                const nextName = renameValue.trim()
                setFiles((prev) =>
                  prev.map((row) =>
                    row.id === renameTarget.id
                      ? {
                          ...row,
                          name: nextName,
                          category: inferFileCategory(nextName),
                        }
                      : row
                  )
                )
                toast.success(`Renamed file to "${nextName}".`)
                setRenameTarget(null)
              }}
            >
              Save name
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
