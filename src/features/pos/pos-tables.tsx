import { useMemo, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Armchair, ChevronLeft, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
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
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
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
    return { occupied, reserved, available }
  }, [tables])

  const openEditor = (table: PosFloorTable) => {
    setDetailTable(table)
    setDraftGuest(table.guest ?? '')
    setDraftStatus(table.status)
  }

  return (
    <>
      <AppHeader />
      <Main className='space-y-5'>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <div className='flex items-center gap-3'>
            <Button
              asChild
              size='icon'
              variant='outline'
              className='size-9'
              aria-label='Back to Point of Sale register'
            >
              <Link to='/apps/pos'>
                <ChevronLeft className='size-4' aria-hidden='true' />
              </Link>
            </Button>
            <div>
              <h1 className='text-2xl font-bold tracking-tight'>Tables</h1>
              <p className='text-xs text-muted-foreground tabular-nums'>
                {occupancy.available} available · {occupancy.reserved} reserved
                · {occupancy.occupied} occupied
              </p>
            </div>
          </div>
          <Button
            type='button'
            size='sm'
            className='h-9 gap-1.5'
            onClick={() => {
              setNewZone(floor === 'all' ? 'Main Floor' : floor)
              setAddOpen(true)
            }}
          >
            <Plus className='size-4' aria-hidden='true' />
            Add Table
          </Button>
        </div>

        <Tabs
          value={floor}
          onValueChange={(v) => setFloor(v as 'all' | PosFloorZone)}
          className='space-y-4'
        >
          <TabsList className='inline-flex h-auto max-w-full flex-wrap justify-start gap-1 rounded-lg bg-muted/60 p-1'>
            <TabsTrigger value='all' className='h-8 px-3 text-xs'>
              All ({tables.length})
            </TabsTrigger>
            {ZONES.map((zone) => (
              <TabsTrigger key={zone} value={zone} className='h-8 px-3 text-xs'>
                {zone}
              </TabsTrigger>
            ))}
          </TabsList>

          <div className='grid min-w-0 gap-3.5 sm:grid-cols-2 lg:grid-cols-3'>
            {visible.map((table) => (
              <button
                key={table.id}
                type='button'
                onClick={() => openEditor(table)}
                className='flex w-full min-w-0 items-center justify-between gap-3 rounded-xl border bg-card p-4 text-start transition-colors hover:border-foreground/30 hover:bg-muted/20'
              >
                <div className='flex min-w-0 items-center gap-3'>
                  <span
                    aria-hidden='true'
                    className='flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground'
                  >
                    <Armchair className='size-4' />
                  </span>
                  <div className='min-w-0'>
                    <div className='truncate text-sm font-semibold'>
                      {table.label}
                    </div>
                    <div className='truncate text-xs text-muted-foreground'>
                      {table.floor} · {table.seats} seats
                      {table.guest ? ` · ${table.guest}` : ''}
                    </div>
                  </div>
                </div>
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
              </button>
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
