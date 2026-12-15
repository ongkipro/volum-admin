import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  ArrowLeft,
  Check,
  Copy,
  Package,
  Pencil,
  Printer,
  Truck,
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
} from './ecommerce-data'

const PIPELINE: OrderStatus[] = ['pending', 'packed', 'shipped', 'delivered']

function OrderDetailContent({
  initialOrder,
}: {
  initialOrder: EcommerceOrder
}) {
  const [status, setStatus] = useState<OrderStatus>(initialOrder.orderStatus)
  const [address, setAddress] = useState(initialOrder.address)
  const [note, setNote] = useState(initialOrder.note)
  const [editOpen, setEditOpen] = useState(false)
  const [draftAddress, setDraftAddress] = useState(initialOrder.address)
  const [draftNote, setDraftNote] = useState(initialOrder.note)

  const currentStepIdx = Math.max(0, PIPELINE.indexOf(status))
  const subtotal = initialOrder.items.reduce(
    (acc, item) => acc + item.qty * item.unitPrice,
    0
  )

  const advanceStage = () => {
    const nextIdx = currentStepIdx + 1
    if (nextIdx >= PIPELINE.length) return
    const nextStatus = PIPELINE[nextIdx]
    setStatus(nextStatus)
    toast.success(`Updated order ${initialOrder.id} status to ${nextStatus}.`)
  }

  const copyText = async (value: string, label: string) => {
    await navigator.clipboard?.writeText(value)
    toast.success(`Copied ${label}.`)
  }

  return (
    <Main className='space-y-4'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <div className='flex items-center gap-3'>
          <Button asChild variant='ghost' size='sm' className='gap-1.5'>
            <Link to='/ecommerce/orders'>
              <ArrowLeft className='size-4' aria-hidden='true' />
              Orders
            </Link>
          </Button>
          <h1 className='text-xl font-bold tracking-[-0.02em]'>
            {initialOrder.id}
          </h1>
          <StatusBadge
            label={status}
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
        <div className='flex flex-wrap items-center gap-2'>
          <Button
            type='button'
            variant='outline'
            size='sm'
            onClick={() => window.print()}
            className='gap-1.5'
          >
            <Printer className='size-4' aria-hidden='true' />
            Print
          </Button>
          <Button
            type='button'
            variant='outline'
            size='sm'
            onClick={() => {
              setDraftAddress(address)
              setDraftNote(note)
              setEditOpen(true)
            }}
            className='gap-1.5'
          >
            <Pencil className='size-4' aria-hidden='true' />
            Edit
          </Button>
          {status !== 'delivered' && status !== 'cancelled' && (
            <Button
              type='button'
              size='sm'
              onClick={advanceStage}
              className='gap-1.5'
            >
              <Truck className='size-4' aria-hidden='true' />
              Advance fulfillment
            </Button>
          )}
        </div>
      </div>

      <Card className='shadow-none'>
        <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0'>
          <div>
            <CardTitle className='text-base font-semibold'>
              Delivery status
            </CardTitle>
            <CardDescription className='text-xs'>
              Tracking ID: {initialOrder.trackingId}
            </CardDescription>
          </div>
          <Button
            type='button'
            size='sm'
            variant='ghost'
            onClick={() => copyText(initialOrder.trackingId, 'tracking ID')}
            className='gap-1.5'
          >
            <Copy className='size-3.5' aria-hidden='true' />
            Copy tracking
          </Button>
        </CardHeader>
        <CardContent>
          <ol className='grid gap-3 sm:grid-cols-4'>
            {PIPELINE.map((step, idx) => {
              const done = status !== 'cancelled' && idx <= currentStepIdx
              return (
                <li
                  key={step}
                  className={cn(
                    'flex items-center gap-2.5 rounded-md border p-3 text-sm capitalize',
                    done
                      ? 'border-primary/40 bg-primary/5 font-medium'
                      : 'text-muted-foreground'
                  )}
                >
                  <span
                    className={cn(
                      'flex size-6 shrink-0 items-center justify-center rounded-full text-xs',
                      done
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    )}
                  >
                    {done ? (
                      <Check className='size-3.5' aria-hidden='true' />
                    ) : (
                      idx + 1
                    )}
                  </span>
                  {step}
                </li>
              )
            })}
          </ol>
        </CardContent>
      </Card>

      <div className='grid gap-4 lg:grid-cols-12'>
        <Card className='min-w-0 shadow-none lg:col-span-8'>
          <CardHeader>
            <CardTitle className='text-base font-semibold'>
              Order items
            </CardTitle>
          </CardHeader>
          <CardContent className='px-0'>
            <div className='overflow-x-auto'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className='ps-6'>Item</TableHead>
                    <TableHead className='text-end'>Qty</TableHead>
                    <TableHead className='text-end'>Unit</TableHead>
                    <TableHead className='pe-6 text-end'>Line</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {initialOrder.items.map((item) => (
                    <TableRow key={item.sku}>
                      <TableCell className='ps-6'>
                        <div className='flex items-center gap-3'>
                          <div className='flex size-9 shrink-0 items-center justify-center rounded-md border bg-muted/40'>
                            <Package
                              className='size-4 text-muted-foreground'
                              aria-hidden='true'
                            />
                          </div>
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
                      <TableCell className='pe-6 text-end font-medium tabular-nums'>
                        ${(item.qty * item.unitPrice).toFixed(2)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <div className='space-y-4 lg:col-span-4'>
          <Card className='shadow-none'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Order summary
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-2 text-sm'>
              <div className='flex justify-between text-muted-foreground'>
                <span>Subtotal</span>
                <span className='tabular-nums'>${subtotal.toFixed(2)}</span>
              </div>
              <div className='flex justify-between text-muted-foreground'>
                <span>Shipping</span>
                <span className='tabular-nums'>
                  ${initialOrder.shipping.toFixed(2)}
                </span>
              </div>
              <div className='flex justify-between text-muted-foreground'>
                <span>Tax</span>
                <span className='tabular-nums'>
                  ${initialOrder.tax.toFixed(2)}
                </span>
              </div>
              <div className='flex justify-between border-t pt-2 font-semibold'>
                <span>Total</span>
                <span className='tabular-nums'>
                  ${initialOrder.total.toFixed(2)}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card className='shadow-none'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Customer
              </CardTitle>
              <CardDescription className='text-xs'>{address}</CardDescription>
            </CardHeader>
            <CardContent className='space-y-3 text-sm'>
              <div>
                <p className='font-medium'>{initialOrder.customer}</p>
                <p className='truncate text-xs text-muted-foreground'>
                  {initialOrder.email} · {initialOrder.phone}
                </p>
              </div>
              <div className='flex flex-wrap gap-2'>
                <Button
                  type='button'
                  size='sm'
                  variant='outline'
                  onClick={() => copyText(initialOrder.email, 'email')}
                  className='gap-1.5 text-xs'
                >
                  <Copy className='size-3' aria-hidden='true' />
                  Copy email
                </Button>
                <Button
                  type='button'
                  size='sm'
                  variant='outline'
                  onClick={() => copyText(initialOrder.phone, 'phone')}
                  className='gap-1.5 text-xs'
                >
                  <Copy className='size-3' aria-hidden='true' />
                  Copy phone
                </Button>
              </div>
              <div className='rounded-md bg-muted/40 p-2.5 text-xs text-muted-foreground'>
                {note || 'No fulfillment notes attached.'}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit order details</DialogTitle>
            <DialogDescription>
              Update shipping destination and courier instructions for{' '}
              {initialOrder.id}.
            </DialogDescription>
          </DialogHeader>
          <div className='space-y-3'>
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
