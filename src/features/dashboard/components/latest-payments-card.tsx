import { useMemo, useState } from 'react'
import { endOfDay, startOfDay } from 'date-fns'
import { Link } from '@tanstack/react-router'
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Ellipsis,
  Eye,
  Mail,
} from 'lucide-react'
import { type DateRange } from 'react-day-picker'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  StatusBadge,
  type StatusTone,
} from '@/components/dashboard/status-badge'

type PaymentStatus = 'success' | 'processing' | 'failed'

type PaymentRecord = {
  id: string
  customer: string
  email: string
  amount: number
  status: PaymentStatus
  date: string
  method: string
}

const PAYMENTS: PaymentRecord[] = [
  {
    id: 'PAY-1001',
    customer: 'Kenneth Thompson',
    email: 'ken99@yahoo.com',
    amount: 316,
    status: 'success',
    date: 'Dec 15, 2026',
    method: 'Visa •••• 0392',
  },
  {
    id: 'PAY-1002',
    customer: 'Abraham Lincoln',
    email: 'abe45@gmail.com',
    amount: 242,
    status: 'success',
    date: 'Dec 14, 2026',
    method: 'Mastercard •••• 8461',
  },
  {
    id: 'PAY-1003',
    customer: 'Monserrat Rodriguez',
    email: 'monserrat44@gmail.com',
    amount: 837,
    status: 'processing',
    date: 'Dec 14, 2026',
    method: 'PayPal',
  },
  {
    id: 'PAY-1004',
    customer: 'Silas Johnson',
    email: 'silas22@gmail.com',
    amount: 874,
    status: 'success',
    date: 'Dec 13, 2026',
    method: 'Visa •••• 4419',
  },
  {
    id: 'PAY-1005',
    customer: 'Carmella DeVito',
    email: 'carmella@hotmail.com',
    amount: 721,
    status: 'failed',
    date: 'Dec 12, 2026',
    method: 'Amex •••• 9012',
  },
  {
    id: 'PAY-1006',
    customer: 'Maria Garcia',
    email: 'maria@gmail.com',
    amount: 529,
    status: 'success',
    date: 'Dec 11, 2026',
    method: 'Apple Pay',
  },
  {
    id: 'PAY-1007',
    customer: 'James Wilson',
    email: 'james34@outlook.com',
    amount: 438,
    status: 'processing',
    date: 'Dec 10, 2026',
    method: 'Visa •••• 7731',
  },
  {
    id: 'PAY-1008',
    customer: 'Sarah Jones',
    email: 'sarah.j@yahoo.com',
    amount: 692,
    status: 'success',
    date: 'Dec 09, 2026',
    method: 'PayPal',
  },
  {
    id: 'PAY-1009',
    customer: 'Liam Johnson',
    email: 'liam.j@example.com',
    amount: 185,
    status: 'success',
    date: 'Dec 08, 2026',
    method: 'Visa •••• 1120',
  },
  {
    id: 'PAY-1010',
    customer: 'Sofia Almeida',
    email: 'sofia@buildwell.co',
    amount: 1240,
    status: 'success',
    date: 'Dec 07, 2026',
    method: 'Wire Transfer',
  },
  {
    id: 'PAY-1011',
    customer: 'Noah Patel',
    email: 'noah.patel@volum.dev',
    amount: 96,
    status: 'processing',
    date: 'Dec 06, 2026',
    method: 'Apple Pay',
  },
  {
    id: 'PAY-1012',
    customer: 'Maya Chen',
    email: 'maya.chen@studio.io',
    amount: 612,
    status: 'success',
    date: 'Dec 05, 2026',
    method: 'Mastercard •••• 5521',
  },
  {
    id: 'PAY-1013',
    customer: 'Lucas Ferreira',
    email: 'lucas@ferreira.pt',
    amount: 389,
    status: 'failed',
    date: 'Dec 04, 2026',
    method: 'Visa •••• 3012',
  },
  {
    id: 'PAY-1014',
    customer: 'Ayu Pratama',
    email: 'ayu.p@nusantara.id',
    amount: 540,
    status: 'success',
    date: 'Dec 03, 2026',
    method: 'Visa •••• 9940',
  },
  {
    id: 'PAY-1015',
    customer: 'Camille Laurent',
    email: 'camille@atelier.fr',
    amount: 775,
    status: 'success',
    date: 'Dec 02, 2026',
    method: 'PayPal',
  },
  {
    id: 'PAY-1016',
    customer: 'Wei Zhang',
    email: 'wei.z@pacific.sg',
    amount: 460,
    status: 'processing',
    date: 'Dec 01, 2026',
    method: 'Mastercard •••• 6208',
  },
]

const PAGE_SIZE = 8

const STATUS_TONE: Record<PaymentStatus, StatusTone> = {
  success: 'success',
  processing: 'processing',
  failed: 'failed',
}

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
})

type LatestPaymentsCardProps = {
  dateRange?: DateRange
  onClearDateRange?: () => void
}

export function LatestPaymentsCard({
  dateRange,
  onClearDateRange,
}: LatestPaymentsCardProps = {}) {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const [selectedPayment, setSelectedPayment] = useState<PaymentRecord | null>(
    null
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return PAYMENTS.filter((p) => {
      if (dateRange?.from) {
        const d = new Date(p.date)
        const min = startOfDay(dateRange.from)
        const max = endOfDay(dateRange.to ?? dateRange.from)
        if (d < min || d > max) return false
      }
      if (!q) return true
      return (
        p.customer.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        p.status.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q)
      )
    })
  }, [dateRange, query])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount - 1)
  const pageRows = filtered.slice(
    currentPage * PAGE_SIZE,
    (currentPage + 1) * PAGE_SIZE
  )
  const startIdx = filtered.length === 0 ? 0 : currentPage * PAGE_SIZE + 1
  const endIdx = currentPage * PAGE_SIZE + pageRows.length

  return (
    <>
      <Card className='flex h-full min-w-0 flex-col justify-between gap-4 shadow-none'>
        <CardHeader className='flex flex-col flex-wrap gap-3 space-y-0 pb-0 lg:flex-row lg:items-center lg:justify-between'>
          <div className='min-w-0 space-y-1'>
            <CardTitle className='text-base font-semibold'>
              Latest Payments
            </CardTitle>
            <CardDescription className='text-xs'>
              See recent payments from your customers here.
            </CardDescription>
          </div>
          <div className='flex min-w-0 items-center gap-2'>
            <Input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setPage(0)
              }}
              placeholder='Filter payments...'
              aria-label='Filter payments'
              className='h-8 min-w-0 flex-1 lg:w-48 lg:flex-none'
            />
            <Button
              variant='outline'
              size='sm'
              asChild
              className='h-8 shrink-0 gap-1'
            >
              <Link to='/dashboards/payment/transactions'>
                View all
                <ChevronRight className='size-3.5' aria-hidden='true' />
              </Link>
            </Button>
          </div>
        </CardHeader>

        <CardContent className='px-0'>
          <div className='overflow-x-auto'>
            <Table>
              <TableHeader>
                <TableRow className='hover:bg-transparent'>
                  <TableHead className='ps-6'>Customer</TableHead>
                  <TableHead className='hidden sm:table-cell'>Email</TableHead>
                  <TableHead className='text-end'>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className='w-12 pe-6 text-end'>
                    <span className='sr-only'>Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageRows.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className='h-32 text-center text-sm text-muted-foreground'
                    >
                      <div className='space-y-2'>
                        <p>
                          {query.trim()
                            ? `No payments match “${query}”.`
                            : 'No payments recorded in the selected date range.'}
                        </p>
                        <Button
                          type='button'
                          variant='outline'
                          size='sm'
                          onClick={() => {
                            setQuery('')
                            setPage(0)
                            onClearDateRange?.()
                          }}
                        >
                          Clear filter
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  pageRows.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className='ps-6 font-medium'>
                        <div className='min-w-0'>
                          <div className='truncate'>{row.customer}</div>
                          <div className='block truncate text-xs font-normal text-muted-foreground sm:hidden'>
                            {row.email}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className='hidden text-muted-foreground sm:table-cell'>
                        {row.email}
                      </TableCell>
                      <TableCell className='text-end font-medium tabular-nums'>
                        {currency.format(row.amount)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          label={row.status}
                          tone={STATUS_TONE[row.status]}
                        />
                      </TableCell>
                      <TableCell className='pe-6 text-end'>
                        <DropdownMenu modal={false}>
                          <DropdownMenuTrigger asChild>
                            <Button
                              type='button'
                              variant='ghost'
                              size='icon'
                              className='size-8'
                              aria-label={`Open menu for ${row.customer}`}
                            >
                              <Ellipsis className='size-4' aria-hidden='true' />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align='end'>
                            <DropdownMenuItem
                              onSelect={() => setSelectedPayment(row)}
                            >
                              <Eye className='size-4' aria-hidden='true' />
                              View details
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onSelect={() =>
                                toast.success(
                                  `Downloaded receipt for ${row.id}.`
                                )
                              }
                            >
                              <Download className='size-4' aria-hidden='true' />
                              Download receipt
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onSelect={() =>
                                toast.info(
                                  `Opened email draft for ${row.email}.`
                                )
                              }
                            >
                              <Mail className='size-4' aria-hidden='true' />
                              Contact customer
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>

        <CardFooter className='flex items-center justify-between pt-0'>
          <p className='text-xs text-muted-foreground tabular-nums'>
            {startIdx} - {endIdx} of {filtered.length} payments
          </p>
          <div className='flex items-center gap-1.5'>
            <Button
              type='button'
              variant='outline'
              size='icon'
              className='size-8'
              aria-label='Previous page'
              disabled={currentPage === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
            >
              <ChevronLeft className='size-4' aria-hidden='true' />
            </Button>
            <Button
              type='button'
              variant='outline'
              size='icon'
              className='size-8'
              aria-label='Next page'
              disabled={currentPage >= pageCount - 1}
              onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
            >
              <ChevronRight className='size-4' aria-hidden='true' />
            </Button>
          </div>
        </CardFooter>
      </Card>

      <Dialog
        open={Boolean(selectedPayment)}
        onOpenChange={(open) => {
          if (!open) setSelectedPayment(null)
        }}
      >
        <DialogContent className='sm:max-w-md'>
          <DialogHeader>
            <DialogTitle>Payment {selectedPayment?.id}</DialogTitle>
            <DialogDescription>
              Transaction record from {selectedPayment?.date}
            </DialogDescription>
          </DialogHeader>
          {selectedPayment && (
            <dl className='grid grid-cols-2 gap-3 text-sm'>
              <div>
                <dt className='text-xs text-muted-foreground'>Customer</dt>
                <dd className='font-medium'>{selectedPayment.customer}</dd>
              </div>
              <div>
                <dt className='text-xs text-muted-foreground'>Email</dt>
                <dd className='truncate font-medium'>
                  {selectedPayment.email}
                </dd>
              </div>
              <div>
                <dt className='text-xs text-muted-foreground'>Amount</dt>
                <dd className='font-semibold tabular-nums'>
                  {currency.format(selectedPayment.amount)}
                </dd>
              </div>
              <div>
                <dt className='text-xs text-muted-foreground'>Status</dt>
                <dd className='mt-0.5'>
                  <StatusBadge
                    label={selectedPayment.status}
                    tone={STATUS_TONE[selectedPayment.status]}
                  />
                </dd>
              </div>
              <div className='col-span-2'>
                <dt className='text-xs text-muted-foreground'>Method</dt>
                <dd className='font-medium'>{selectedPayment.method}</dd>
              </div>
            </dl>
          )}
          <DialogFooter>
            <Button
              type='button'
              variant='outline'
              onClick={() => setSelectedPayment(null)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
