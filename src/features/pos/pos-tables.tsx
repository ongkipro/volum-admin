import { useMemo, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Plus, Users } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
import { Progress } from '@/components/ui/progress'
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
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageHeader } from '@/components/dashboard/page-header'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  INITIAL_POS_TABLES,
  type PosFloorTable,
  type PosFloorZone,
  type PosTableStatus,
} from './pos-data'

const ZONES: PosFloorZone[] = [
  'Main Floor',
  'Second Floor',
  'Patio',
  'Bar Counter',
]

export function PosTablesApp() {
  const [tables, setTables] = useState<PosFloorTable[]>(INITIAL_POS_TABLES)
  const [floor, setFloor] = useState<'all' | PosFloorZone>('all')
  const [addOpen, setAddOpen] = useState(false)
  const [newLabel, setNewLabel] = useState('')
  const [newZone, setNewZone] = useState<PosFloorZone>('Main Floor')
  const [newSeats, setNewSeats] = useState('4')
  const [detailTable, setDetailTable] = useState<PosFloorTable | null>(null)
  const [draftGuest, setDraftGuest] = useState('')
  const [draftStatus, setDraftStatus] = useState<PosTableStatus>('available')
  const tableSeqRef = useRef(20)

  const visible = useMemo(
    () => tables.filter((t) => floor === 'all' || t.floor === floor),
    [tables, floor]
  )

  const occupancy = useMemo(() => {
    const occupied = tables.filter((t) => t.status === 'occupied').length
    const reserved = tables.filter((t) => t.status === 'reserved').length
    const available = tables.length - occupied - reserved
    const rate = tables.length
      ? Math.round(((occupied + reserved) / tables.length) * 100)
      : 0
    return { occupied, reserved, available, rate }
  }, [tables])

  const cycleStatus = (table: PosFloorTable) => {
    const order: PosTableStatus[] = ['available', 'reserved', 'occupied']
    const next = order[(order.indexOf(table.status) + 1) % order.length]
    setTables((prev) =>
      prev.map((t) => (t.id === table.id ? { ...t, status: next } : t))
    )
    toast.success(`Table ${table.label} set to ${next}.`)
  }

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <PageHeader
          title='POS Floor Tables'
          description='Monitor dining room seating, open checks, and table turns by floor zone.'
          actions={
            <div className='flex gap-2'>
              <Button asChild size='sm' variant='outline'>
                <Link to='/apps/pos'>Open register</Link>
              </Button>
              <Button
                type='button'
                size='sm'
                onClick={() => {
                  setNewZone(floor === 'all' ? 'Main Floor' : floor)
                  setAddOpen(true)
                }}
                className='gap-1.5'
              >
                <Plus className='size-4' aria-hidden='true' />
                Add table
              </Button>
            </div>
          }
        />

        <Card className='shadow-none'>
          <CardContent className='space-y-2.5 pt-4'>
            <div className='flex flex-wrap items-center justify-between gap-2 text-xs'>
              <span className='font-medium'>
                Floor capacity utilization ({occupancy.rate}%)
              </span>
              <span className='text-muted-foreground tabular-nums'>
                {occupancy.available} available · {occupancy.reserved} reserved
                · {occupancy.occupied} occupied
              </span>
            </div>
            <Progress value={occupancy.rate} />
          </CardContent>
        </Card>

        <Tabs
          value={floor}
          onValueChange={(v) => setFloor(v as 'all' | PosFloorZone)}
          className='space-y-4'
        >
          <TabsList className='flex h-auto flex-wrap justify-start gap-1'>
            <TabsTrigger value='all'>All Floors ({tables.length})</TabsTrigger>
            {ZONES.map((zone) => (
              <TabsTrigger key={zone} value={zone}>
                {zone}
              </TabsTrigger>
            ))}
          </TabsList>

          <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
            {visible.map((table) => (
              <Card key={table.id} className='shadow-none'>
                <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
                  <button
                    type='button'
                    onClick={() => {
                      setDetailTable(table)
                      setDraftGuest(table.guest ?? '')
                      setDraftStatus(table.status)
                    }}
                    className='text-start hover:text-primary'
                  >
                    <CardTitle className='text-base font-bold'>
                      {table.label}
                    </CardTitle>
                  </button>
                  <StatusBadge
                    label={table.status}
                    tone={
                      table.status === 'available'
                        ? 'success'
                        : table.status === 'reserved'
                          ? 'warning'
                          : 'processing'
                    }
                  />
                </CardHeader>
                <CardContent className='space-y-3 text-xs'>
                  <div className='flex items-center justify-between text-muted-foreground'>
                    <span>{table.floor}</span>
                    <span className='flex items-center gap-1'>
                      <Users className='size-3.5' aria-hidden='true' />
                      {table.seats} seats
                    </span>
                  </div>
                  <div className='min-h-8 text-xs'>
                    {table.guest ? (
                      <div className='font-medium'>
                        {table.guest}
                        {table.ticketTotal
                          ? ` · $${table.ticketTotal.toFixed(2)}`
                          : ''}
                      </div>
                    ) : (
                      <span className='text-muted-foreground'>
                        Ready to seat
                      </span>
                    )}
                  </div>
                  <div className='flex gap-2'>
                    <Button
                      type='button'
                      size='sm'
                      variant='outline'
                      className='flex-1'
                      onClick={() => cycleStatus(table)}
                    >
                      Cycle status
                    </Button>
                    <Button
                      type='button'
                      size='sm'
                      variant='ghost'
                      onClick={() => {
                        setDetailTable(table)
                        setDraftGuest(table.guest ?? '')
                        setDraftStatus(table.status)
                      }}
                    >
                      Edit
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </Tabs>

        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add floor table</DialogTitle>
              <DialogDescription className='sr-only'>
                Create a named table card on the active dining floor.
              </DialogDescription>
            </DialogHeader>
            <form
              className='space-y-4'
              onSubmit={(e) => {
                e.preventDefault()
                if (!newLabel.trim()) return
                const nextId = `t-${tableSeqRef.current}`
                tableSeqRef.current += 1
                setTables((prev) => [
                  ...prev,
                  {
                    id: nextId,
                    label: newLabel.trim(),
                    floor: newZone,
                    seats: Math.max(1, Number(newSeats) || 4),
                    status: 'available',
                  },
                ])
                setNewLabel('')
                setNewSeats('4')
                setAddOpen(false)
              }}
            >
              <div className='space-y-3'>
                <div className='space-y-1.5'>
                  <Label htmlFor='pos-tbl-label'>Table code</Label>
                  <Input
                    id='pos-tbl-label'
                    value={newLabel}
                    onChange={(e) => setNewLabel(e.target.value)}
                    placeholder='T-09'
                    required
                  />
                </div>
                <div className='grid grid-cols-2 gap-3'>
                  <div className='space-y-1.5'>
                    <Label htmlFor='pos-tbl-zone'>Floor zone</Label>
                    <Select
                      value={newZone}
                      onValueChange={(v) => setNewZone(v as PosFloorZone)}
                    >
                      <SelectTrigger id='pos-tbl-zone'>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {ZONES.map((z) => (
                          <SelectItem key={z} value={z}>
                            {z}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className='space-y-1.5'>
                    <Label htmlFor='pos-tbl-seats'>Seat count</Label>
                    <Input
                      id='pos-tbl-seats'
                      type='number'
                      min={1}
                      value={newSeats}
                      onChange={(e) => setNewSeats(e.target.value)}
                    />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button
                  type='button'
                  variant='outline'
                  onClick={() => setAddOpen(false)}
                >
                  Cancel
                </Button>
                <Button type='submit' disabled={!newLabel.trim()}>
                  Save table
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <Sheet
          open={Boolean(detailTable)}
          onOpenChange={(open) => {
            if (!open) setDetailTable(null)
          }}
        >
          <SheetContent className='sm:max-w-sm'>
            {detailTable && (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  setTables((prev) =>
                    prev.map((t) =>
                      t.id === detailTable.id
                        ? {
                            ...t,
                            status: draftStatus,
                            guest: draftGuest.trim() || undefined,
                          }
                        : t
                    )
                  )
                  toast.success(`Updated table ${detailTable.label}.`)
                  setDetailTable(null)
                }}
              >
                <SheetHeader>
                  <SheetTitle>Table {detailTable.label}</SheetTitle>
                  <SheetDescription>
                    {detailTable.floor} · {detailTable.seats} seats
                  </SheetDescription>
                </SheetHeader>
                <div className='space-y-4 py-4'>
                  <div className='space-y-1.5'>
                    <Label htmlFor='pos-detail-status'>Status</Label>
                    <Select
                      value={draftStatus}
                      onValueChange={(v) => setDraftStatus(v as PosTableStatus)}
                    >
                      <SelectTrigger id='pos-detail-status'>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='available'>Available</SelectItem>
                        <SelectItem value='reserved'>Reserved</SelectItem>
                        <SelectItem value='occupied'>Occupied</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className='space-y-1.5'>
                    <Label htmlFor='pos-detail-guest'>Guest / Party</Label>
                    <Input
                      id='pos-detail-guest'
                      value={draftGuest}
                      onChange={(e) => setDraftGuest(e.target.value)}
                      placeholder='Party name or reservation time'
                    />
                  </div>
                </div>
                <SheetFooter>
                  <Button
                    type='button'
                    variant='outline'
                    onClick={() => setDetailTable(null)}
                  >
                    Cancel
                  </Button>
                  <Button type='submit'>Update table</Button>
                </SheetFooter>
              </form>
            )}
          </SheetContent>
        </Sheet>
      </Main>
    </>
  )
}
