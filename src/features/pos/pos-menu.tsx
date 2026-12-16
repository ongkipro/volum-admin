import { useMemo, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  CheckCircle2,
  Minus,
  Plus,
  ReceiptText,
  Search,
  ShoppingBag,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { DataState } from '@/components/data-state'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  getPosItemImage,
  INITIAL_POS_MENU,
  INITIAL_POS_TABLES,
  type PosCategory,
  type PosMenuItem,
} from './pos-data'

type CartEntry = { item: PosMenuItem; qty: number }

type ReceiptSummary = {
  receiptNo: string
  serviceType: 'Dine-in' | 'Takeaway'
  tableLabel?: string
  payMethod: 'Card' | 'Cash' | 'QRIS'
  items: CartEntry[]
  subtotal: number
  tax: number
  discount: number
  tip: number
  total: number
  note?: string
}

const CATEGORIES: PosCategory[] = ['All', 'Coffee', 'Bakery', 'Meals', 'Drinks']

export function PosMenuApp() {
  const [menu, setMenu] = useState<PosMenuItem[]>(INITIAL_POS_MENU)
  const [category, setCategory] = useState<PosCategory>('All')
  const [query, setQuery] = useState('')
  const [cart, setCart] = useState<CartEntry[]>([])
  const [serviceType, setServiceType] = useState<'Dine-in' | 'Takeaway'>(
    'Dine-in'
  )
  const [selectedTable, setSelectedTable] = useState(
    INITIAL_POS_TABLES[0]?.label ?? 'T-01'
  )
  const [payMethod, setPayMethod] = useState<'Card' | 'Cash' | 'QRIS'>('Card')
  const [discountAmount, setDiscountAmount] = useState<number>(0)
  const [tipRate, setTipRate] = useState<number>(0)
  const [kitchenNote, setKitchenNote] = useState('')
  const [receipt, setReceipt] = useState<ReceiptSummary | null>(null)
  const [receiptSeq, setReceiptSeq] = useState(1001)

  const [addOpen, setAddOpen] = useState(false)
  const [newName, setNewName] = useState('')
  const [newCategory, setNewCategory] =
    useState<Exclude<PosCategory, 'All'>>('Drinks')
  const [newPrice, setNewPrice] = useState('6.50')
  const menuSeqRef = useRef(100)

  const categoryCounts = useMemo(() => {
    const counts: Record<PosCategory, number> = {
      All: menu.length,
      Coffee: 0,
      Bakery: 0,
      Meals: 0,
      Drinks: 0,
    }
    for (const item of menu) {
      counts[item.category] += 1
    }
    return counts
  }, [menu])

  const filteredMenu = useMemo(() => {
    const q = query.trim().toLowerCase()
    return menu.filter(
      (m) =>
        (category === 'All' || m.category === category) &&
        (!q ||
          m.name.toLowerCase().includes(q) ||
          m.sku.toLowerCase().includes(q))
    )
  }, [menu, category, query])

  const addToCart = (item: PosMenuItem) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.item.id === item.id)
      if (existing) {
        return prev.map((c) =>
          c.item.id === item.id ? { ...c, qty: c.qty + 1 } : c
        )
      }
      return [...prev, { item, qty: 1 }]
    })
  }

  const updateQty = (id: string, delta: -1 | 1) => {
    setCart((prev) =>
      prev
        .map((c) => (c.item.id === id ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0)
    )
  }

  const itemCount = cart.reduce((acc, c) => acc + c.qty, 0)
  const subtotal = cart.reduce((acc, c) => acc + c.item.price * c.qty, 0)
  const tax = subtotal * 0.1
  const tip = subtotal * tipRate
  const appliedDiscount = Math.min(subtotal, discountAmount)
  const total = Math.max(0, subtotal + tax + tip - appliedDiscount)

  const handleCheckout = () => {
    if (cart.length === 0) return
    const nextReceipt: ReceiptSummary = {
      receiptNo: `POS-${receiptSeq}`,
      serviceType,
      tableLabel: serviceType === 'Dine-in' ? selectedTable : undefined,
      payMethod,
      items: cart,
      subtotal,
      tax,
      discount: appliedDiscount,
      tip,
      total,
      note: kitchenNote.trim() || undefined,
    }
    setReceiptSeq((s) => s + 1)
    setReceipt(nextReceipt)
    toast.success(
      `Charged $${total.toFixed(2)} via ${payMethod} (demo receipt).`
    )
    setCart([])
    setDiscountAmount(0)
    setTipRate(0)
    setKitchenNote('')
  }

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <div className='grid gap-5 lg:grid-cols-12'>
          <div className='min-w-0 space-y-4 lg:col-span-8 xl:col-span-9'>
            <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
              <h1 className='text-2xl font-bold tracking-tight'>
                Point of Sale
              </h1>
              <div className='flex flex-wrap items-center gap-2'>
                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  className='h-9 gap-1.5'
                  onClick={() => setAddOpen(true)}
                >
                  <Plus className='size-4' aria-hidden='true' />
                  Add Product
                </Button>
                <Button asChild variant='outline' size='sm' className='h-9'>
                  <Link to='/apps/pos/tables' className='gap-1.5'>
                    <UtensilsCrossed className='size-4' aria-hidden='true' />
                    Tables
                  </Link>
                </Button>
                <div className='relative w-full sm:w-52'>
                  <Search
                    className='pointer-events-none absolute start-2.5 top-2.5 size-4 text-muted-foreground'
                    aria-hidden='true'
                  />
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder='Search menu...'
                    aria-label='Search POS menu'
                    className='h-9 ps-8'
                  />
                </div>
              </div>
            </div>

            <div className='flex flex-wrap gap-2'>
              {CATEGORIES.map((cat) => (
                <Button
                  key={cat}
                  type='button'
                  size='sm'
                  variant={category === cat ? 'default' : 'outline'}
                  onClick={() => setCategory(cat)}
                  className='h-8 gap-1.5 rounded-full px-3.5 text-xs'
                >
                  <span>{cat}</span>
                  <span
                    className={
                      category === cat
                        ? 'text-primary-foreground/80 tabular-nums'
                        : 'text-muted-foreground tabular-nums'
                    }
                  >
                    {categoryCounts[cat]}
                  </span>
                </Button>
              ))}
            </div>

            {filteredMenu.length === 0 ? (
              <DataState
                variant='filtered-empty'
                title='No menu items found'
                description='Try clearing the search query or switching POS categories.'
                actionLabel='Show all menu items'
                onAction={() => {
                  setCategory('All')
                  setQuery('')
                }}
              />
            ) : (
              <div className='grid grid-cols-2 gap-3.5 sm:grid-cols-3 xl:grid-cols-4'>
                {filteredMenu.map((item) => (
                  <button
                    key={item.id}
                    type='button'
                    onClick={() => addToCart(item)}
                    className='group flex flex-col justify-between overflow-hidden rounded-xl border bg-card text-start transition-colors hover:border-foreground/40 hover:bg-muted/20'
                  >
                    <div className='aspect-[4/3] w-full overflow-hidden bg-muted'>
                      <img
                        src={getPosItemImage(item)}
                        alt={item.name}
                        width={320}
                        height={240}
                        className='size-full object-cover transition-transform duration-300 group-hover:scale-105'
                      />
                    </div>
                    <div className='flex w-full items-center justify-between gap-2 p-3'>
                      <div className='min-w-0 flex-1'>
                        <div className='truncate text-sm font-medium'>
                          {item.name}
                        </div>
                        <div className='mt-0.5 text-xs text-muted-foreground tabular-nums'>
                          ${item.price.toFixed(2)}
                        </div>
                      </div>
                      <span
                        aria-hidden='true'
                        className='inline-flex size-8 shrink-0 items-center justify-center rounded-full border bg-background text-muted-foreground transition-colors group-hover:border-foreground group-hover:text-foreground'
                      >
                        <Plus className='size-4' />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <Card
            id='pos-current-order'
            role='region'
            aria-label='Current order'
            className='flex h-fit flex-col justify-between shadow-none lg:sticky lg:top-4 lg:col-span-4 xl:col-span-3'
          >
            <CardHeader className='space-y-3 border-b pb-3'>
              <div className='flex items-start justify-between gap-2'>
                <div>
                  <CardTitle className='text-base font-semibold'>
                    Current order
                  </CardTitle>
                  <p className='text-xs text-muted-foreground tabular-nums'>
                    {itemCount === 0
                      ? 'No items yet'
                      : `${itemCount} ${itemCount === 1 ? 'item' : 'items'} added`}
                  </p>
                </div>
                <ReceiptText
                  className='size-4 text-muted-foreground'
                  aria-hidden='true'
                />
              </div>
              <div className='grid grid-cols-2 gap-1.5'>
                {(['Dine-in', 'Takeaway'] as const).map((mode) => (
                  <Button
                    key={mode}
                    type='button'
                    size='sm'
                    variant={serviceType === mode ? 'default' : 'outline'}
                    onClick={() => setServiceType(mode)}
                    className='h-8 text-xs'
                  >
                    {mode}
                  </Button>
                ))}
              </div>
              {serviceType === 'Dine-in' && (
                <Select value={selectedTable} onValueChange={setSelectedTable}>
                  <SelectTrigger
                    aria-label='Assign table'
                    className='h-8 text-xs'
                  >
                    <SelectValue placeholder='Select table' />
                  </SelectTrigger>
                  <SelectContent>
                    {INITIAL_POS_TABLES.map((tbl) => (
                      <SelectItem key={tbl.id} value={tbl.label}>
                        {tbl.label} · {tbl.floor} ({tbl.seats} seats)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </CardHeader>

            <CardContent className='space-y-3 pt-4'>
              {cart.length === 0 ? (
                <div className='flex flex-col items-center justify-center py-10 text-center'>
                  <span
                    aria-hidden='true'
                    className='mb-3 flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground'
                  >
                    <ShoppingBag className='size-5' />
                  </span>
                  <p className='text-sm font-medium'>Your cart is empty</p>
                  <p className='mt-1 text-xs text-muted-foreground'>
                    Select menu items on the left to start an order.
                  </p>
                </div>
              ) : (
                <ul className='divide-y'>
                  {cart.map(({ item, qty }) => (
                    <li
                      key={item.id}
                      className='flex items-center justify-between gap-2 py-2.5 text-sm'
                    >
                      <div className='min-w-0'>
                        <div className='truncate font-medium'>{item.name}</div>
                        <div className='text-xs text-muted-foreground tabular-nums'>
                          ${(item.price * qty).toFixed(2)}
                        </div>
                      </div>
                      <div className='flex items-center gap-1'>
                        <Button
                          type='button'
                          size='icon'
                          variant='outline'
                          aria-label={`Decrease quantity for ${item.name}`}
                          className='size-8'
                          onClick={() => updateQty(item.id, -1)}
                        >
                          <Minus className='size-3' aria-hidden='true' />
                        </Button>
                        <span className='w-6 text-center text-xs font-semibold tabular-nums'>
                          {qty}
                        </span>
                        <Button
                          type='button'
                          size='icon'
                          variant='outline'
                          aria-label={`Increase quantity for ${item.name}`}
                          className='size-8'
                          onClick={() => updateQty(item.id, 1)}
                        >
                          <Plus className='size-3' aria-hidden='true' />
                        </Button>
                        <Button
                          type='button'
                          size='icon'
                          variant='ghost'
                          aria-label={`Remove ${item.name}`}
                          className='size-8 text-destructive'
                          onClick={() =>
                            setCart((prev) =>
                              prev.filter((c) => c.item.id !== item.id)
                            )
                          }
                        >
                          <Trash2 className='size-3.5' aria-hidden='true' />
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              <div className='space-y-2 border-t pt-3'>
                <div className='flex items-center justify-between gap-2'>
                  <span className='text-xs text-muted-foreground'>Tip</span>
                  <div className='flex gap-1'>
                    {[0, 0.1, 0.15].map((rate) => (
                      <Button
                        key={rate}
                        type='button'
                        size='sm'
                        variant={tipRate === rate ? 'secondary' : 'outline'}
                        className='h-8 px-2.5 text-xs'
                        onClick={() => setTipRate(rate)}
                      >
                        {rate === 0 ? 'None' : `${Math.round(rate * 100)}%`}
                      </Button>
                    ))}
                  </div>
                </div>
                <div className='flex items-center justify-between gap-2'>
                  <span className='text-xs text-muted-foreground'>
                    Discount
                  </span>
                  <div className='flex gap-1'>
                    {[0, 2, 5].map((disc) => (
                      <Button
                        key={disc}
                        type='button'
                        size='sm'
                        variant={
                          discountAmount === disc ? 'secondary' : 'outline'
                        }
                        className='h-8 px-2.5 text-xs'
                        onClick={() => setDiscountAmount(disc)}
                      >
                        {disc === 0 ? '$0' : `-$${disc}`}
                      </Button>
                    ))}
                  </div>
                </div>
                <Input
                  value={kitchenNote}
                  onChange={(e) => setKitchenNote(e.target.value)}
                  placeholder='Kitchen note (e.g. extra hot)...'
                  aria-label='Kitchen note'
                  className='h-8 text-xs'
                />
              </div>

              <div className='space-y-1.5 border-t pt-3 text-sm'>
                <div className='flex justify-between text-muted-foreground'>
                  <span>Subtotal</span>
                  <span className='tabular-nums'>${subtotal.toFixed(2)}</span>
                </div>
                <div className='flex justify-between text-muted-foreground'>
                  <span>Tax (10%)</span>
                  <span className='tabular-nums'>${tax.toFixed(2)}</span>
                </div>
                {tip > 0 && (
                  <div className='flex justify-between text-muted-foreground'>
                    <span>Tip</span>
                    <span className='tabular-nums'>${tip.toFixed(2)}</span>
                  </div>
                )}
                {appliedDiscount > 0 && (
                  <div className='flex justify-between text-emerald-600 dark:text-emerald-400'>
                    <span>Discount</span>
                    <span className='tabular-nums'>
                      -${appliedDiscount.toFixed(2)}
                    </span>
                  </div>
                )}
                <div className='flex justify-between border-t pt-2 text-base font-bold'>
                  <span>Total</span>
                  <span className='tabular-nums'>${total.toFixed(2)}</span>
                </div>
              </div>

              <div className='grid grid-cols-3 gap-1.5 pt-1'>
                {(['Card', 'Cash', 'QRIS'] as const).map((method) => (
                  <Button
                    key={method}
                    type='button'
                    size='sm'
                    variant={payMethod === method ? 'secondary' : 'outline'}
                    className='h-8 text-xs'
                    onClick={() => setPayMethod(method)}
                  >
                    {method}
                  </Button>
                ))}
              </div>
            </CardContent>

            <CardFooter className='border-t pt-4'>
              <Button
                type='button'
                className='h-9 w-full'
                disabled={cart.length === 0}
                onClick={handleCheckout}
              >
                Place Order
              </Button>
            </CardFooter>
          </Card>
        </div>

        {cart.length > 0 && (
          <div className='sticky bottom-3 z-20 flex items-center justify-between gap-3 rounded-xl border bg-background/95 px-4 py-3 shadow-sm backdrop-blur-sm lg:hidden'>
            <div className='min-w-0'>
              <div className='text-xs text-muted-foreground'>
                {itemCount} {itemCount === 1 ? 'item' : 'items'} in ticket
              </div>
              <div className='text-base font-bold tabular-nums'>
                ${total.toFixed(2)}
              </div>
            </div>
            <Button
              type='button'
              size='sm'
              className='h-8'
              onClick={() =>
                document
                  .getElementById('pos-current-order')
                  ?.scrollIntoView({ behavior: 'smooth' })
              }
            >
              View Order
            </Button>
          </div>
        )}

        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add menu item</DialogTitle>
              <DialogDescription className='sr-only'>
                Append a demo item to the POS register grid.
              </DialogDescription>
            </DialogHeader>
            <form
              className='space-y-4'
              onSubmit={(e) => {
                e.preventDefault()
                if (!newName.trim()) return
                const parsedPrice = Math.max(0.5, Number(newPrice) || 5)
                const nextId = `pos-${menuSeqRef.current}`
                menuSeqRef.current += 1
                setMenu((prev) => [
                  ...prev,
                  {
                    id: nextId,
                    name: newName.trim(),
                    category: newCategory,
                    price: parsedPrice,
                    sku: `NEW-${prev.length + 1}`,
                  },
                ])
                setNewName('')
                setNewPrice('6.50')
                setAddOpen(false)
              }}
            >
              <div className='space-y-3'>
                <div className='space-y-1.5'>
                  <Label htmlFor='pos-item-name'>Item name</Label>
                  <Input
                    id='pos-item-name'
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder='Espresso Tonic'
                    required
                  />
                </div>
                <div className='grid grid-cols-2 gap-3'>
                  <div className='space-y-1.5'>
                    <Label htmlFor='pos-item-cat'>Category</Label>
                    <Select
                      value={newCategory}
                      onValueChange={(v) =>
                        setNewCategory(v as Exclude<PosCategory, 'All'>)
                      }
                    >
                      <SelectTrigger id='pos-item-cat'>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='Coffee'>Coffee</SelectItem>
                        <SelectItem value='Bakery'>Bakery</SelectItem>
                        <SelectItem value='Meals'>Meals</SelectItem>
                        <SelectItem value='Drinks'>Drinks</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className='space-y-1.5'>
                    <Label htmlFor='pos-item-price'>Price (USD)</Label>
                    <Input
                      id='pos-item-price'
                      type='number'
                      min='0.5'
                      step='0.25'
                      value={newPrice}
                      onChange={(e) => setNewPrice(e.target.value)}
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
                <Button type='submit' disabled={!newName.trim()}>
                  Add item
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <Dialog
          open={Boolean(receipt)}
          onOpenChange={(open) => {
            if (!open) setReceipt(null)
          }}
        >
          <DialogContent className='sm:max-w-sm'>
            {receipt && (
              <>
                <DialogHeader>
                  <DialogTitle className='flex items-center gap-2'>
                    <CheckCircle2
                      className='size-5 text-emerald-500'
                      aria-hidden='true'
                    />
                    Receipt {receipt.receiptNo}
                  </DialogTitle>
                  <DialogDescription>
                    {receipt.serviceType}
                    {receipt.tableLabel ? ` · ${receipt.tableLabel}` : ''} ·
                    Paid via {receipt.payMethod}
                  </DialogDescription>
                </DialogHeader>
                <div className='space-y-2 border-y py-3 text-xs'>
                  {receipt.items.map(({ item, qty }) => (
                    <div key={item.id} className='flex justify-between'>
                      <span>
                        {qty}x {item.name}
                      </span>
                      <span className='tabular-nums'>
                        ${(item.price * qty).toFixed(2)}
                      </span>
                    </div>
                  ))}
                  {receipt.note && (
                    <p className='pt-1 text-muted-foreground italic'>
                      Note: {receipt.note}
                    </p>
                  )}
                </div>
                <div className='space-y-1.5 text-xs'>
                  <div className='flex justify-between text-muted-foreground'>
                    <span>Subtotal</span>
                    <span className='tabular-nums'>
                      ${receipt.subtotal.toFixed(2)}
                    </span>
                  </div>
                  <div className='flex justify-between text-muted-foreground'>
                    <span>Tax (10%)</span>
                    <span className='tabular-nums'>
                      ${receipt.tax.toFixed(2)}
                    </span>
                  </div>
                  {receipt.discount > 0 && (
                    <div className='flex justify-between text-emerald-600 dark:text-emerald-400'>
                      <span>Discount</span>
                      <span className='tabular-nums'>
                        -${receipt.discount.toFixed(2)}
                      </span>
                    </div>
                  )}
                  {receipt.tip > 0 && (
                    <div className='flex justify-between text-muted-foreground'>
                      <span>Tip</span>
                      <span className='tabular-nums'>
                        ${receipt.tip.toFixed(2)}
                      </span>
                    </div>
                  )}
                  <div className='flex justify-between border-t pt-2 text-sm font-bold'>
                    <span>Total paid</span>
                    <span className='tabular-nums'>
                      ${receipt.total.toFixed(2)}
                    </span>
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    type='button'
                    className='w-full'
                    onClick={() => setReceipt(null)}
                  >
                    Start new ticket
                  </Button>
                </DialogFooter>
              </>
            )}
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}
