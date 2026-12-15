import { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  ArrowUpDown,
  Copy,
  Filter,
  MoreHorizontal,
  PackageCheck,
  Percent,
  Plus,
  ShoppingCart,
  SlidersHorizontal,
  Star,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'
import { createDummyImage } from '@/lib/dummy-image'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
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
import { KpiCard } from '@/components/dashboard/kpi-card'
import { PageHeader } from '@/components/dashboard/page-header'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DataState } from '@/components/data-state'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  type EcommerceProduct,
  INITIAL_PRODUCTS,
  type ProductStatus,
} from './ecommerce-data'

type SortField = 'name' | 'category' | 'price' | 'stock' | 'rating' | 'status'

const STATUS_TONE: Record<ProductStatus, 'success' | 'warning' | 'neutral'> = {
  active: 'success',
  draft: 'warning',
  archived: 'neutral',
}

export function ProductsList() {
  const [products, setProducts] = useState<EcommerceProduct[]>(INITIAL_PRODUCTS)
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState<'all' | ProductStatus>('all')
  const [sortField, setSortField] = useState<SortField>('price')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(6)
  const [showCols, setShowCols] = useState({
    category: true,
    stock: true,
    rating: true,
    status: true,
  })

  const categories = useMemo(
    () => Array.from(new Set(products.map((p) => p.category))),
    [products]
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return [...products]
      .filter((p) => {
        const matchesQuery =
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
        const matchesCat =
          categoryFilter === 'all' || p.category === categoryFilter
        const matchesStatus =
          statusFilter === 'all' || p.status === statusFilter
        return matchesQuery && matchesCat && matchesStatus
      })
      .sort((a, b) => {
        const av = a[sortField]
        const bv = b[sortField]
        const diff =
          typeof av === 'number' && typeof bv === 'number'
            ? av - bv
            : String(av).localeCompare(String(bv))
        return sortDir === 'asc' ? diff : -diff
      })
  }, [products, query, categoryFilter, statusFilter, sortField, sortDir])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const pageRows = filtered.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  )

  const activeFilterCount =
    (categoryFilter !== 'all' ? 1 : 0) + (statusFilter !== 'all' ? 1 : 0)

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortDir(field === 'name' || field === 'category' ? 'asc' : 'desc')
    }
  }

  const toggleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(pageRows.map((p) => p.id)))
    } else {
      setSelectedIds(new Set())
    }
  }

  const toggleRow = (id: string, checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (checked) next.add(id)
      else next.delete(id)
      return next
    })
  }

  const deleteProduct = (id: string, name: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id))
    setSelectedIds((prev) => {
      const next = new Set(prev)
      next.delete(id)
      return next
    })
    toast.success(`Removed "${name}" from demo catalog.`)
  }

  const duplicateProduct = (product: EcommerceProduct) => {
    const copy: EcommerceProduct = {
      ...product,
      id: `prod-${Date.now()}`,
      sku: `${product.sku}-COPY`,
      name: `${product.name} (Copy)`,
      status: 'draft',
    }
    setProducts((prev) => [copy, ...prev])
    toast.success(`Duplicated "${product.name}" as draft.`)
  }

  const bulkDeleteSelected = () => {
    const count = selectedIds.size
    setProducts((prev) => prev.filter((p) => !selectedIds.has(p.id)))
    setSelectedIds(new Set())
    toast.success(`Deleted ${count} selected products (demo).`)
  }

  const resetFilters = () => {
    setQuery('')
    setCategoryFilter('all')
    setStatusFilter('all')
    setPage(1)
  }

  return (
    <>
      <AppHeader />

      <Main className='space-y-4'>
        <PageHeader
          title='Products'
          description='Manage SKUs, stock thresholds, pricing, and storefront visibility.'
          actions={
            <Button asChild className='h-9 gap-1.5'>
              <Link to='/ecommerce/products/create'>
                <Plus className='size-4' aria-hidden='true' />
                Add product
              </Link>
            </Button>
          }
        />

        <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
          <KpiCard
            title='Total sales'
            value='$412,680'
            delta='+16.4% vs last period'
            deltaTone='positive'
            icon={<PackageCheck className='size-4' />}
          />
          <KpiCard
            title='Number of sales'
            value='2,781'
            delta='+214 orders this week'
            deltaTone='positive'
            icon={<ShoppingCart className='size-4' />}
          />
          <KpiCard
            title='Affiliate revenue'
            value='$38,420'
            delta='9.3% partner share'
            deltaTone='neutral'
            icon={<Percent className='size-4' />}
          />
          <KpiCard
            title='Discounts issued'
            value='$14,190'
            delta='-2.1% promo burn'
            deltaTone='positive'
            icon={<Percent className='size-4' />}
          />
        </div>

        <Card className='min-w-0 shadow-none'>
          <CardContent className='space-y-4 pt-6'>
            <div className='flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between'>
              <div className='flex flex-wrap items-center gap-2'>
                <Input
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value)
                    setPage(1)
                  }}
                  placeholder='Search name, SKU, category...'
                  aria-label='Search products'
                  className='h-9 w-full sm:w-64'
                />
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      type='button'
                      size='sm'
                      variant='outline'
                      className='h-9 gap-1.5'
                    >
                      <Filter className='size-3.5' aria-hidden='true' />
                      Filters
                      {activeFilterCount > 0 && (
                        <Badge variant='secondary' className='ms-1 px-1.5'>
                          {activeFilterCount}
                        </Badge>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent align='start' className='w-64 space-y-3'>
                    <div className='space-y-1.5'>
                      <Label
                        htmlFor='prod-filter-cat'
                        className='text-xs font-medium'
                      >
                        Category
                      </Label>
                      <Select
                        value={categoryFilter}
                        onValueChange={(v) => {
                          setCategoryFilter(v)
                          setPage(1)
                        }}
                      >
                        <SelectTrigger
                          id='prod-filter-cat'
                          aria-label='Filter by category'
                          className='h-8 w-full'
                        >
                          <SelectValue placeholder='Category' />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value='all'>All categories</SelectItem>
                          {categories.map((cat) => (
                            <SelectItem key={cat} value={cat}>
                              {cat}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className='space-y-1.5'>
                      <Label
                        htmlFor='prod-filter-status'
                        className='text-xs font-medium'
                      >
                        Status
                      </Label>
                      <Select
                        value={statusFilter}
                        onValueChange={(v) => {
                          setStatusFilter(v as 'all' | ProductStatus)
                          setPage(1)
                        }}
                      >
                        <SelectTrigger
                          id='prod-filter-status'
                          aria-label='Filter by status'
                          className='h-8 w-full'
                        >
                          <SelectValue placeholder='Status' />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value='all'>All status</SelectItem>
                          <SelectItem value='active'>Active</SelectItem>
                          <SelectItem value='draft'>Draft</SelectItem>
                          <SelectItem value='archived'>Archived</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    {activeFilterCount > 0 && (
                      <Button
                        type='button'
                        size='sm'
                        variant='ghost'
                        className='h-7 w-full text-xs'
                        onClick={resetFilters}
                      >
                        Clear filters
                      </Button>
                    )}
                  </PopoverContent>
                </Popover>
              </div>

              <div className='flex items-center gap-2'>
                {selectedIds.size > 0 && (
                  <Button
                    type='button'
                    size='sm'
                    variant='destructive'
                    onClick={bulkDeleteSelected}
                    className='h-9 gap-1.5'
                  >
                    <Trash2 className='size-3.5' aria-hidden='true' />
                    Delete ({selectedIds.size})
                  </Button>
                )}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      type='button'
                      size='sm'
                      variant='outline'
                      className='h-9 gap-1.5'
                    >
                      <SlidersHorizontal
                        className='size-3.5'
                        aria-hidden='true'
                      />
                      Columns
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align='end'>
                    <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {(
                      [
                        ['category', 'Category'],
                        ['stock', 'Stock'],
                        ['rating', 'Rating'],
                        ['status', 'Status'],
                      ] as const
                    ).map(([key, label]) => (
                      <DropdownMenuCheckboxItem
                        key={key}
                        checked={showCols[key]}
                        onCheckedChange={(checked) =>
                          setShowCols((prev) => ({ ...prev, [key]: checked }))
                        }
                      >
                        {label}
                      </DropdownMenuCheckboxItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            {pageRows.length === 0 ? (
              <DataState
                variant='filtered-empty'
                title='No matching products'
                description='Clear search filters or add a new SKU to the catalog.'
                actionLabel='Reset filters'
                onAction={resetFilters}
              />
            ) : (
              <div className='overflow-x-auto rounded-md border'>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className='w-10 ps-4'>
                        <Checkbox
                          aria-label='Select all visible products'
                          checked={
                            pageRows.length > 0 &&
                            pageRows.every((r) => selectedIds.has(r.id))
                          }
                          onCheckedChange={(v) => toggleSelectAll(Boolean(v))}
                        />
                      </TableHead>
                      <TableHead
                        aria-sort={
                          sortField === 'name'
                            ? sortDir === 'asc'
                              ? 'ascending'
                              : 'descending'
                            : 'none'
                        }
                      >
                        <Button
                          type='button'
                          variant='ghost'
                          size='sm'
                          className='-ms-2 h-8 px-2'
                          onClick={() => toggleSort('name')}
                        >
                          Product
                          <ArrowUpDown
                            className='ms-1 size-3.5'
                            aria-hidden='true'
                          />
                        </Button>
                      </TableHead>
                      {showCols.category && (
                        <TableHead
                          aria-sort={
                            sortField === 'category'
                              ? sortDir === 'asc'
                                ? 'ascending'
                                : 'descending'
                              : 'none'
                          }
                        >
                          <Button
                            type='button'
                            variant='ghost'
                            size='sm'
                            className='-ms-2 h-8 px-2'
                            onClick={() => toggleSort('category')}
                          >
                            Category
                            <ArrowUpDown
                              className='ms-1 size-3.5'
                              aria-hidden='true'
                            />
                          </Button>
                        </TableHead>
                      )}
                      <TableHead
                        className='text-end'
                        aria-sort={
                          sortField === 'price'
                            ? sortDir === 'asc'
                              ? 'ascending'
                              : 'descending'
                            : 'none'
                        }
                      >
                        <Button
                          type='button'
                          variant='ghost'
                          size='sm'
                          className='-me-2 h-8 px-2'
                          onClick={() => toggleSort('price')}
                        >
                          Price
                          <ArrowUpDown
                            className='ms-1 size-3.5'
                            aria-hidden='true'
                          />
                        </Button>
                      </TableHead>
                      {showCols.stock && (
                        <TableHead
                          className='text-end'
                          aria-sort={
                            sortField === 'stock'
                              ? sortDir === 'asc'
                                ? 'ascending'
                                : 'descending'
                              : 'none'
                          }
                        >
                          <Button
                            type='button'
                            variant='ghost'
                            size='sm'
                            className='-me-2 h-8 px-2'
                            onClick={() => toggleSort('stock')}
                          >
                            Stock
                            <ArrowUpDown
                              className='ms-1 size-3.5'
                              aria-hidden='true'
                            />
                          </Button>
                        </TableHead>
                      )}
                      {showCols.rating && (
                        <TableHead
                          className='text-end'
                          aria-sort={
                            sortField === 'rating'
                              ? sortDir === 'asc'
                                ? 'ascending'
                                : 'descending'
                              : 'none'
                          }
                        >
                          <Button
                            type='button'
                            variant='ghost'
                            size='sm'
                            className='-me-2 h-8 px-2'
                            onClick={() => toggleSort('rating')}
                          >
                            Rating
                            <ArrowUpDown
                              className='ms-1 size-3.5'
                              aria-hidden='true'
                            />
                          </Button>
                        </TableHead>
                      )}
                      {showCols.status && (
                        <TableHead
                          aria-sort={
                            sortField === 'status'
                              ? sortDir === 'asc'
                                ? 'ascending'
                                : 'descending'
                              : 'none'
                          }
                        >
                          <Button
                            type='button'
                            variant='ghost'
                            size='sm'
                            className='-ms-2 h-8 px-2'
                            onClick={() => toggleSort('status')}
                          >
                            Status
                            <ArrowUpDown
                              className='ms-1 size-3.5'
                              aria-hidden='true'
                            />
                          </Button>
                        </TableHead>
                      )}
                      <TableHead className='w-12 pe-4 text-end'>
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pageRows.map((product) => (
                      <TableRow key={product.id}>
                        <TableCell className='ps-4'>
                          <Checkbox
                            aria-label={`Select ${product.name}`}
                            checked={selectedIds.has(product.id)}
                            onCheckedChange={(v) =>
                              toggleRow(product.id, Boolean(v))
                            }
                          />
                        </TableCell>
                        <TableCell>
                          <div className='flex items-center gap-3'>
                            <img
                              src={createDummyImage({
                                title: product.name,
                                subtitle: product.sku,
                                variant: 'product',
                                width: 320,
                                height: 320,
                              })}
                              alt={product.name}
                              className='size-9 shrink-0 rounded-md border object-cover'
                            />
                            <div className='min-w-0'>
                              <Link
                                to='/ecommerce/products/$productId'
                                params={{ productId: product.id }}
                                className='font-medium hover:underline'
                              >
                                {product.name}
                              </Link>
                              <div className='text-xs text-muted-foreground'>
                                {product.sku}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        {showCols.category && (
                          <TableCell>{product.category}</TableCell>
                        )}
                        <TableCell className='text-end font-medium tabular-nums'>
                          ${product.price.toFixed(2)}
                        </TableCell>
                        {showCols.stock && (
                          <TableCell className='text-end tabular-nums'>
                            <div className='inline-flex items-center gap-1.5'>
                              <span>{product.stock}</span>
                              {product.stock > 0 && product.stock <= 10 && (
                                <Badge
                                  variant='outline'
                                  className='border-amber-500/40 px-1.5 py-0 text-[10px] text-amber-700 dark:text-amber-400'
                                >
                                  Low
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                        )}
                        {showCols.rating && (
                          <TableCell className='text-end tabular-nums'>
                            <span className='inline-flex items-center gap-1'>
                              <Star
                                className='size-3.5 fill-amber-500 text-amber-500'
                                aria-hidden='true'
                              />
                              {product.rating.toFixed(1)}
                            </span>
                          </TableCell>
                        )}
                        {showCols.status && (
                          <TableCell>
                            <StatusBadge
                              label={product.status}
                              tone={STATUS_TONE[product.status]}
                            />
                          </TableCell>
                        )}
                        <TableCell className='pe-4 text-end'>
                          <DropdownMenu modal={false}>
                            <DropdownMenuTrigger asChild>
                              <Button
                                type='button'
                                size='icon'
                                variant='ghost'
                                aria-label={`Actions for ${product.name}`}
                                className='size-8'
                              >
                                <MoreHorizontal
                                  className='size-4'
                                  aria-hidden='true'
                                />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align='end'>
                              <DropdownMenuItem asChild>
                                <Link
                                  to='/ecommerce/products/$productId'
                                  params={{ productId: product.id }}
                                >
                                  View details
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onSelect={() => duplicateProduct(product)}
                              >
                                Duplicate SKU
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onSelect={async () => {
                                  await navigator.clipboard?.writeText(
                                    product.sku
                                  )
                                  toast.success(`Copied SKU ${product.sku}`)
                                }}
                              >
                                <Copy className='size-3.5' aria-hidden='true' />
                                Copy SKU
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className='text-destructive focus:text-destructive'
                                onSelect={() =>
                                  deleteProduct(product.id, product.name)
                                }
                              >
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

            <div className='flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground'>
              <div className='flex items-center gap-2'>
                <span>
                  Showing {(safePage - 1) * pageSize + 1}–
                  {Math.min(safePage * pageSize, filtered.length)} of{' '}
                  {filtered.length} products
                </span>
                <Select
                  value={String(pageSize)}
                  onValueChange={(v) => {
                    setPageSize(Number(v))
                    setPage(1)
                  }}
                >
                  <SelectTrigger
                    aria-label='Rows per page'
                    className='h-7 w-16 text-xs'
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='6'>6</SelectItem>
                    <SelectItem value='10'>10</SelectItem>
                    <SelectItem value='20'>20</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className='flex items-center gap-1'>
                <Button
                  type='button'
                  size='sm'
                  variant='outline'
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (num) => (
                    <Button
                      key={num}
                      type='button'
                      size='sm'
                      variant={num === safePage ? 'default' : 'outline'}
                      onClick={() => setPage(num)}
                      className='size-8 p-0 tabular-nums'
                    >
                      {num}
                    </Button>
                  )
                )}
                <Button
                  type='button'
                  size='sm'
                  variant='outline'
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </Main>
    </>
  )
}
