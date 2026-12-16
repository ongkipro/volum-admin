import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  Check,
  ChevronLeft,
  Copy,
  CreditCard,
  Pencil,
  Printer,
  Truck,
  XCircle,
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
import { Textarea } from '@/components/ui/textarea'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  type EcommerceOrder,
  INITIAL_ORDERS,
  type OrderStatus,
  formatOrderDate,
  getProductThumbnail,
} from './ecommerce-data'

const PIPELINE: OrderStatus[] = ['pending', 'packed', 'shipped', 'delivered']

const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Pending',
  packed: 'Packed',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

function getCompletedStageIndex(status: OrderStatus): number {
  if (status === 'delivered') return 3
  if (status === 'shipped') return 1
  if (status === 'packed' || status === 'pending') return 0
  return -1
}

function OrderDetailContent({
  initialOrder,
}: {
  initialOrder: EcommerceOrder
}) {
  const [status, setStatus] = useState<OrderStatus>(initialOrder.orderStatus)
  const [address, setAddress] = useState(initialOrder.address)
  const [note, setNote] = useState(initialOrder.note)

  const [editOpen, setEditOpen] = useState(false)
  const [draftStatus, setDraftStatus] = useState<OrderStatus>(
    initialOrder.orderStatus
  )
  const [draftAddress, setDraftAddress] = useState(initialOrder.address)
  const [draftNote, setDraftNote] = useState(initialOrder.note)

  const totalItemCount = initialOrder.items.reduce(
    (sum, item) => sum + item.qty,
    0
  )
  const subtotal = initialOrder.items.reduce(
    (acc, item) => acc + item.qty * item.unitPrice,
    0
  )
  const total = Math.max(
    0,
    subtotal - initialOrder.discount + initialOrder.shipping + initialOrder.tax
  )

  const completedIdx = getCompletedStageIndex(status)

  const timelineSteps = [
    {
      label: 'Processing',
      date: initialOrder.timeline.processing,
    },
    {
      label: 'Shipped',
      date: initialOrder.timeline.shipped,
    },
    {
      label: 'Out for delivery',
      date: initialOrder.timeline.outForDelivery,
    },
    {
      label: 'Delivered',
      date: initialOrder.timeline.delivered,
    },
  ]

  const advanceStage = () => {
    const idx = PIPELINE.indexOf(status)
    if (idx === -1 || idx >= PIPELINE.length - 1) return
    const nextStatus = PIPELINE[idx + 1]
    setStatus(nextStatus)
    toast.success(
      `Updated order ${initialOrder.id} status to ${STATUS_LABEL[nextStatus]}.`
    )
  }

  const copyText = async (value: string, label: string) => {
    await navigator.clipboard?.writeText(value)
    toast.success(`Copied ${label}.`)
  }

  return (
    <Main className='space-y-4'>
      <div className='flex flex-wrap items-start justify-between gap-3'>
        <div className='flex items-start gap-3'>
          <Button
            asChild
            variant='outline'
            size='icon'
            className='size-9 shrink-0 rounded-lg'
          >
            <Link to='/ecommerce/orders' aria-label='Back to orders'>
              <ChevronLeft className='size-4' aria-hidden='true' />
            </Link>
          </Button>
          <div className='space-y-0.5'>
            <div className='flex flex-wrap items-center gap-2.5'>
              <h1 className='text-lg font-semibold tracking-tight sm:text-xl'>
                Order {initialOrder.id}
              </h1>
              <StatusBadge
                label={STATUS_LABEL[status]}
                tone={
                  status === 'delivered'
                    ? 'success'
                    : status === 'cancelled'
                      ? 'failed'
                      : status === 'pending'
                        ? 'warning'
                        : 'processing'
                }
              />
            </div>
            <p className='text-xs text-muted-foreground tabular-nums'>
              Placed on {formatOrderDate(initialOrder.date)} · {totalItemCount}{' '}
              {totalItemCount === 1 ? 'item' : 'items'}
            </p>
          </div>
        </div>

        <div className='flex flex-wrap items-center gap-2'>
          <Button
            type='button'
            variant='outline'
            size='sm'
            onClick={() => window.print()}
            className='h-9 gap-1.5'
          >
            <Printer className='size-4' aria-hidden='true' />
            <span>Print</span>
          </Button>
          {status !== 'delivered' && status !== 'cancelled' && (
            <Button
              type='button'
              variant='outline'
              size='sm'
              onClick={advanceStage}
              className='h-9 gap-1.5'
            >
              <Truck className='size-4' aria-hidden='true' />
              <span>Advance status</span>
            </Button>
          )}
          <Button
            type='button'
            size='sm'
            onClick={() => {
              setDraftStatus(status)
              setDraftAddress(address)
              setDraftNote(note)
              setEditOpen(true)
            }}
            className='h-9 gap-1.5'
          >
            <Pencil className='size-4' aria-hidden='true' />
            <span>Edit</span>
          </Button>
        </div>
      </div>

      <div className='grid items-start gap-4 lg:grid-cols-12'>
        <div className='min-w-0 space-y-4 lg:col-span-8'>
          <Card className='gap-4 py-5 shadow-none'>
            <CardHeader className='flex flex-row flex-wrap items-start justify-between gap-2 space-y-0 px-5'>
              <div className='space-y-1'>
                <CardTitle className='text-base font-semibold'>
                  Delivery status
                </CardTitle>
                <div className='flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground tabular-nums'>
                  <span>Tracking number {initialOrder.trackingId}</span>
                  <button
                    type='button'
                    onClick={() =>
                      copyText(initialOrder.trackingId, 'tracking number')
                    }
                    aria-label='Copy tracking number'
                    className='inline-flex rounded p-0.5 text-muted-foreground hover:text-foreground'
                  >
                    <Copy className='size-3.5' aria-hidden='true' />
                  </button>
                </div>
              </div>
            </CardHeader>

            <CardContent className='px-5'>
              {status === 'cancelled' ? (
                <div className='flex items-center gap-2.5 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive'>
                  <XCircle className='size-4 shrink-0' aria-hidden='true' />
                  <span>
                    Order cancelled — shipment halted and settlement voided or
                    refunded.
                  </span>
                </div>
              ) : (
                <ol
                  aria-label='Delivery status timeline'
                  className='relative grid grid-cols-4 gap-2 pt-1'
                >
                  <div
                    aria-hidden='true'
                    className='absolute top-4.5 right-[12.5%] left-[12.5%] h-0.5 bg-border'
                  >
                    <div
                      className='h-full bg-primary transition-all duration-300'
                      style={{
                        width: `${(Math.max(0, completedIdx) / 3) * 100}%`,
                      }}
                    />
                  </div>

                  {timelineSteps.map((step, idx) => {
                    const done = idx <= completedIdx
                    return (
                      <li
                        key={step.label}
                        className='relative z-10 flex flex-col items-center gap-1.5 text-center'
                      >
                        <span
                          className={cn(
                            'flex size-7 items-center justify-center rounded-full border-2 transition-colors',
                            done
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-border bg-background text-muted-foreground'
                          )}
                        >
                          {done && (
                            <Check className='size-3.5' aria-hidden='true' />
                          )}
                        </span>
                        <span
                          className={cn(
                            'text-xs leading-tight font-medium sm:text-sm',
                            done ? 'text-foreground' : 'text-muted-foreground'
                          )}
                        >
                          {step.label}
                        </span>
                        <span className='text-xs text-muted-foreground tabular-nums'>
                          {step.date}
                        </span>
                      </li>
                    )
                  })}
                </ol>
              )}
            </CardContent>
          </Card>

          <Card className='min-w-0 gap-0 overflow-hidden py-0 shadow-none'>
            <CardHeader className='border-b px-5 py-4'>
              <CardTitle className='text-base font-semibold'>
                Order items
              </CardTitle>
              <CardDescription className='text-xs tabular-nums'>
                {initialOrder.items.length}{' '}
                {initialOrder.items.length === 1 ? 'product' : 'products'}
              </CardDescription>
            </CardHeader>
            <CardContent className='p-0'>
              <div className='overflow-x-auto'>
                <Table>
                  <TableHeader className='bg-muted/30'>
                    <TableRow>
                      <TableHead className='ps-5'>Product</TableHead>
                      <TableHead className='text-end'>Qty</TableHead>
                      <TableHead className='text-end'>Price</TableHead>
                      <TableHead className='pe-5 text-end'>Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {initialOrder.items.map((item) => (
                      <TableRow key={item.sku}>
                        <TableCell className='ps-5'>
                          <div className='flex items-center gap-3'>
                            <img
                              src={getProductThumbnail(item.sku)}
                              alt={item.name}
                              className='size-11 shrink-0 rounded-lg border bg-muted/30 object-cover'
                            />
                            <div className='min-w-0'>
                              <div className='font-medium'>{item.name}</div>
                              <div className='text-xs text-muted-foreground'>
                                {item.sku}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className='text-end tabular-nums'>
                          {item.qty}
                        </TableCell>
                        <TableCell className='text-end tabular-nums'>
                          ${item.unitPrice.toFixed(2)}
                        </TableCell>
                        <TableCell className='pe-5 text-end font-semibold tabular-nums'>
                          ${(item.qty * item.unitPrice).toFixed(2)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className='min-w-0 space-y-4 lg:col-span-4'>
          <Card className='gap-4 py-5 shadow-none'>
            <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0 px-5'>
              <CardTitle className='text-base font-semibold'>
                Order summary
              </CardTitle>
              <span className='inline-flex items-center gap-1.5 text-xs text-muted-foreground'>
                <CreditCard className='size-3.5' aria-hidden='true' />
                <span>{initialOrder.paymentMethod}</span>
              </span>
            </CardHeader>
            <CardContent className='space-y-2.5 px-5 text-sm'>
              <div className='flex items-center justify-between text-muted-foreground'>
                <span>
                  Subtotal ({totalItemCount}{' '}
                  {totalItemCount === 1 ? 'item' : 'items'})
                </span>
                <span className='font-medium text-foreground tabular-nums'>
                  ${subtotal.toFixed(2)}
                </span>
              </div>
              {initialOrder.discount > 0 && (
                <div className='flex items-center justify-between text-muted-foreground'>
                  <span>Discount</span>
                  <span className='font-medium text-emerald-600 tabular-nums dark:text-emerald-400'>
                    -${initialOrder.discount.toFixed(2)}
                  </span>
                </div>
              )}
              <div className='flex items-center justify-between text-muted-foreground'>
                <span>Shipping</span>
                <span className='font-medium text-foreground tabular-nums'>
                  ${initialOrder.shipping.toFixed(2)}
                </span>
              </div>
              <div className='flex items-center justify-between text-muted-foreground'>
                <span>Tax</span>
                <span className='font-medium text-foreground tabular-nums'>
                  ${initialOrder.tax.toFixed(2)}
                </span>
              </div>
              <div className='flex items-center justify-between border-t pt-3 font-semibold'>
                <span>Total</span>
                <span className='text-lg font-bold tracking-tight tabular-nums'>
                  ${total.toFixed(2)}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className='gap-3 py-5 shadow-none'>
            <CardHeader className='space-y-0.5 px-5'>
              <CardTitle className='text-base font-semibold'>
                Customer
              </CardTitle>
              <CardDescription className='text-xs'>
                Contact and shipping details
              </CardDescription>
            </CardHeader>
            <CardContent className='divide-y px-5 text-sm'>
              <div className='flex items-center justify-between gap-3 py-3 first:pt-1'>
                <span className='text-muted-foreground'>Name</span>
                <span className='text-end font-medium'>
                  {initialOrder.customer}
                </span>
              </div>
              <div className='flex items-center justify-between gap-3 py-3'>
                <span className='text-muted-foreground'>Email</span>
                <div className='flex min-w-0 items-center justify-end gap-1.5'>
                  <span className='truncate font-medium'>
                    {initialOrder.email}
                  </span>
                  <Button
                    type='button'
                    size='icon'
                    variant='ghost'
                    aria-label='Copy email'
                    onClick={() => copyText(initialOrder.email, 'email')}
                    className='size-8 shrink-0 text-muted-foreground hover:text-foreground'
                  >
                    <Copy className='size-3.5' aria-hidden='true' />
                  </Button>
                </div>
              </div>
              <div className='flex items-center justify-between gap-3 py-3'>
                <span className='text-muted-foreground'>Phone</span>
                <div className='flex items-center justify-end gap-1.5'>
                  <span className='font-medium tabular-nums'>
                    {initialOrder.phone}
                  </span>
                  <Button
                    type='button'
                    size='icon'
                    variant='ghost'
                    aria-label='Copy phone'
                    onClick={() => copyText(initialOrder.phone, 'phone')}
                    className='size-8 shrink-0 text-muted-foreground hover:text-foreground'
                  >
                    <Copy className='size-3.5' aria-hidden='true' />
                  </Button>
                </div>
              </div>
              <div className='flex items-start justify-between gap-3 py-3 last:pb-1'>
                <span className='shrink-0 text-muted-foreground'>Address</span>
                <span className='max-w-[65%] text-end font-medium'>
                  {address}
                </span>
              </div>
              {note && (
                <div className='py-3 last:pb-1'>
                  <p className='text-xs text-muted-foreground'>Note: {note}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit order details</DialogTitle>
            <DialogDescription>
              Update fulfillment status, shipping destination, and courier
              instructions for {initialOrder.id}.
            </DialogDescription>
          </DialogHeader>
          <div className='space-y-3'>
            <div className='space-y-1.5'>
              <Label htmlFor='edit-order-status'>Order status</Label>
              <Select
                value={draftStatus}
                onValueChange={(v) => setDraftStatus(v as OrderStatus)}
              >
                <SelectTrigger id='edit-order-status'>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='pending'>Pending</SelectItem>
                  <SelectItem value='packed'>Packed</SelectItem>
                  <SelectItem value='shipped'>Shipped</SelectItem>
                  <SelectItem value='delivered'>Delivered</SelectItem>
                  <SelectItem value='cancelled'>Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className='space-y-1.5'>
              <Label htmlFor='edit-order-address'>Shipping address</Label>
              <Input
                id='edit-order-address'
                value={draftAddress}
                onChange={(e) => setDraftAddress(e.target.value)}
              />
            </div>
            <div className='space-y-1.5'>
              <Label htmlFor='edit-order-note'>Fulfillment note</Label>
              <Textarea
                id='edit-order-note'
                value={draftNote}
                onChange={(e) => setDraftNote(e.target.value)}
                className='min-h-24'
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type='button'
              variant='outline'
              onClick={() => setEditOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type='button'
              onClick={() => {
                setStatus(draftStatus)
                setAddress(draftAddress.trim() || address)
                setNote(draftNote)
                setEditOpen(false)
                toast.success('Updated order details (demo).')
              }}
            >
              Save changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Main>
  )
}

export function OrderDetail({ orderId }: { orderId: string }) {
  const initialOrder =
    INITIAL_ORDERS.find((o) => o.id === orderId) ?? INITIAL_ORDERS[0]

  return (
    <>
      <AppHeader />
      <OrderDetailContent key={initialOrder.id} initialOrder={initialOrder} />
    </>
  )
}
