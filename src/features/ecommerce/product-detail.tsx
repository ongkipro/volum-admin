import { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  ArrowLeft,
  CheckCircle2,
  Heart,
  Package,
  Pencil,
  ShoppingBag,
  Star,
  Tag,
} from 'lucide-react'
import { toast } from 'sonner'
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Textarea } from '@/components/ui/textarea'
import { KpiCard } from '@/components/dashboard/kpi-card'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  type EcommerceProduct,
  INITIAL_PRODUCTS,
  type ProductReview,
} from './ecommerce-data'

const GALLERY_VIEWS = [
  { label: 'Front elevation', angle: '0° Hero view' },
  { label: 'Studio detail', angle: '45° Material closeup' },
  { label: 'Included accessories', angle: 'In-the-box kit' },
  { label: 'Dimension spec', angle: 'Technical drawing' },
]

const COLOR_HEX_MAP: Record<string, string> = {
  'Obsidian Black': '#18181b',
  'Matte Black': '#27272a',
  'Silver Mist': '#cbd5e1',
  'Warm Sand': '#d6c3a5',
  Silver: '#cbd5e1',
  'Space Gray': '#52525b',
  Graphite: '#3f3f46',
  Chalk: '#f1f5f9',
  Slate: '#64748b',
  Cobalt: '#2563eb',
  Sage: '#4d7c0f',
}

function ProductDetailContent({ product }: { product: EcommerceProduct }) {
  const [name, setName] = useState(product.name)
  const [price, setPrice] = useState(product.price)
  const [stock, setStock] = useState(product.stock)
  const [description, setDescription] = useState(product.description)
  const [activeSlide, setActiveSlide] = useState(0)
  const [selectedColor, setSelectedColor] = useState(product.colors[0] ?? '')
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] ?? '')
  const [inWishlist, setInWishlist] = useState(false)
  const [reviews, setReviews] = useState<ProductReview[]>(product.reviews)
  const [showAllReviews, setShowAllReviews] = useState(false)

  const [reviewOpen, setReviewOpen] = useState(false)
  const [author, setAuthor] = useState('')
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')

  const [editOpen, setEditOpen] = useState(false)
  const [draftName, setDraftName] = useState(product.name)
  const [draftPrice, setDraftPrice] = useState(String(product.price))
  const [draftStock, setDraftStock] = useState(String(product.stock))
  const [draftDesc, setDraftDesc] = useState(product.description)

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return product.rating
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0)
    return Number((sum / reviews.length).toFixed(1))
  }, [reviews, product.rating])

  const ratingHistogram = useMemo(() => {
    const counts: Record<number, number> = {
      5: 0,
      4: 0,
      3: 0,
      2: 0,
      1: 0,
    }
    for (const r of reviews) {
      const clamped = Math.min(5, Math.max(1, Math.round(r.rating)))
      counts[clamped] = (counts[clamped] ?? 0) + 1
    }
    const total = reviews.length
    return [5, 4, 3, 2, 1].map((stars) => ({
      stars,
      count: counts[stars],
      percent: total === 0 ? 0 : Math.round((counts[stars] / total) * 100),
    }))
  }, [reviews])

  const keyFeatures = [
    `Precision-finished ${product.category.toLowerCase()} engineering with 2-year workspace warranty`,
    `Available across ${product.colors.length} color finish(es) and ${product.sizes.length} sizing option(s)`,
    `Verified warehouse fulfillment (SKU ${product.sku}) with automated low-stock alerts`,
  ]

  const visibleReviews = showAllReviews ? reviews : reviews.slice(0, 2)

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault()
    if (!author.trim() || !comment.trim()) return
    setReviews((prev) => [
      {
        id: `rev-${Date.now()}`,
        author: author.trim(),
        rating: Math.min(5, Math.max(1, rating)),
        date: '2026-12-15',
        comment: comment.trim(),
      },
      ...prev,
    ])
    setAuthor('')
    setComment('')
    setReviewOpen(false)
    toast.success('Added product review (demo state).')
  }

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault()
    const cleanName = draftName.trim()
    const parsedPrice = Number(draftPrice)
    const parsedStock = Math.max(0, Math.round(Number(draftStock)))
    if (!cleanName || Number.isNaN(parsedPrice) || parsedPrice <= 0) return
    setName(cleanName)
    setPrice(parsedPrice)
    setStock(Number.isNaN(parsedStock) ? stock : parsedStock)
    setDescription(draftDesc.trim() || description)
    setEditOpen(false)
    toast.success(`Updated product ${product.sku} (demo).`)
  }

  return (
    <Main className='space-y-4'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <Button asChild variant='ghost' size='sm' className='gap-1.5'>
          <Link to='/ecommerce/products'>
            <ArrowLeft className='size-4' aria-hidden='true' />
            Back to products
          </Link>
        </Button>
        <div className='flex items-center gap-2'>
          <StatusBadge
            label={product.status}
            tone={product.status === 'active' ? 'success' : 'warning'}
          />
          <Button
            type='button'
            size='sm'
            variant='outline'
            onClick={() => {
              setDraftName(name)
              setDraftPrice(String(price))
              setDraftStock(String(stock))
              setDraftDesc(description)
              setEditOpen(true)
            }}
            className='gap-1.5'
          >
            <Pencil className='size-3.5' aria-hidden='true' />
            Edit
          </Button>
        </div>
      </div>

      <div className='grid gap-4 sm:grid-cols-2 xl:grid-cols-4'>
        <KpiCard
          title='Unit price'
          value={`$${price}`}
          delta={
            product.compareAtPrice
              ? `Was $${product.compareAtPrice}`
              : 'Standard list price'
          }
          icon={<Tag className='size-4' />}
        />
        <KpiCard
          title='Units sold'
          value={String(product.unitsSold)}
          delta='Last 90 days'
          deltaTone='positive'
          icon={<ShoppingBag className='size-4' />}
        />
        <KpiCard
          title='Available stock'
          value={String(stock)}
          delta={stock <= 10 ? 'Low threshold alert' : 'Healthy buffer'}
          deltaTone={stock <= 10 ? 'negative' : 'positive'}
          icon={<Package className='size-4' />}
        />
        <KpiCard
          title='Customer rating'
          value={`${averageRating.toFixed(1)} / 5`}
          delta={`${reviews.length} verified reviews`}
          deltaTone='positive'
          icon={<Star className='size-4' />}
        />
      </div>

      <div className='grid gap-4 lg:grid-cols-12'>
        <Card className='min-w-0 shadow-none lg:col-span-5'>
          <CardContent className='space-y-3 pt-6'>
            <div className='relative aspect-square overflow-hidden rounded-lg border bg-muted/20'>
              <img
                src={createDummyImage({
                  title: name,
                  subtitle: `${GALLERY_VIEWS[activeSlide].label} · ${selectedColor}`,
                  accent: COLOR_HEX_MAP[selectedColor],
                  variant: 'product',
                  width: 520,
                  height: 520,
                })}
                alt={`${name} — ${GALLERY_VIEWS[activeSlide].label}`}
                className='size-full object-cover'
              />
              <Badge
                variant='secondary'
                className='absolute start-3 top-3 border bg-background/90 backdrop-blur-xs'
              >
                {product.sku}
              </Badge>
              <span className='sr-only'>
                {GALLERY_VIEWS[activeSlide].angle}
              </span>
            </div>
            <div className='grid grid-cols-4 gap-2'>
              {GALLERY_VIEWS.map((view, idx) => (
                <button
                  key={view.label}
                  type='button'
                  onClick={() => setActiveSlide(idx)}
                  aria-label={`View gallery slide ${idx + 1}: ${view.label}`}
                  className={cn(
                    'flex flex-col items-center gap-1 rounded-md border px-2 py-2 text-xs transition-colors',
                    activeSlide === idx
                      ? 'border-primary bg-primary/10 font-medium text-primary'
                      : 'bg-background text-muted-foreground hover:bg-muted/50'
                  )}
                >
                  <img
                    src={createDummyImage({
                      title: view.label,
                      subtitle: view.angle,
                      accent: COLOR_HEX_MAP[selectedColor],
                      variant: 'product',
                      width: 240,
                      height: 240,
                    })}
                    alt=''
                    aria-hidden='true'
                    className='size-7 rounded object-cover'
                  />
                  <span>0{idx + 1}</span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className='min-w-0 shadow-none lg:col-span-7'>
          <CardHeader>
            <div className='flex flex-wrap items-center gap-2'>
              <Badge variant='secondary'>{product.category}</Badge>
              <span className='text-xs text-muted-foreground'>
                SKU {product.sku}
              </span>
            </div>
            <CardTitle className='text-xl font-bold'>
              <h1>{name}</h1>
            </CardTitle>
            <CardDescription className='text-sm leading-relaxed'>
              {description}
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-5'>
            <div className='space-y-2'>
              <Label className='text-xs font-medium text-muted-foreground uppercase'>
                Finish / Color
              </Label>
              <div className='flex flex-wrap gap-2'>
                {product.colors.map((color) => (
                  <Button
                    key={color}
                    type='button'
                    size='sm'
                    variant={selectedColor === color ? 'default' : 'outline'}
                    onClick={() => setSelectedColor(color)}
                    className='gap-2'
                  >
                    <span
                      aria-hidden='true'
                      className='size-3 rounded-full border border-black/15'
                      style={{
                        backgroundColor: COLOR_HEX_MAP[color] ?? '#94a3b8',
                      }}
                    />
                    {color}
                  </Button>
                ))}
              </div>
            </div>

            <div className='space-y-2'>
              <Label className='text-xs font-medium text-muted-foreground uppercase'>
                Size / Spec
              </Label>
              <div className='flex flex-wrap gap-2'>
                {product.sizes.map((size) => (
                  <Button
                    key={size}
                    type='button'
                    size='sm'
                    variant={selectedSize === size ? 'default' : 'outline'}
                    onClick={() => setSelectedSize(size)}
                  >
                    {size}
                  </Button>
                ))}
              </div>
            </div>

            <div className='flex flex-wrap items-center gap-2'>
              <Button
                type='button'
                className='gap-2'
                onClick={() =>
                  toast.success(
                    `Added ${name} (${selectedColor}, ${selectedSize}) to draft order.`
                  )
                }
              >
                <ShoppingBag className='size-4' aria-hidden='true' />
                Add to cart
              </Button>
              <Button
                type='button'
                variant='outline'
                aria-pressed={inWishlist}
                className='gap-2'
                onClick={() => {
                  setInWishlist((v) => !v)
                  toast.success(
                    inWishlist
                      ? 'Removed from wishlist.'
                      : 'Saved to workspace wishlist.'
                  )
                }}
              >
                <Heart
                  className={cn(
                    'size-4',
                    inWishlist && 'fill-current text-rose-500'
                  )}
                  aria-hidden='true'
                />
                {inWishlist ? 'Wishlisted' : 'Wishlist'}
              </Button>
            </div>

            <div className='grid gap-4 border-t pt-4 sm:grid-cols-2'>
              <div className='space-y-2'>
                <h2 className='text-xs font-semibold text-muted-foreground uppercase'>
                  Product details
                </h2>
                <dl className='space-y-1.5 text-xs'>
                  <div className='flex justify-between gap-2'>
                    <dt className='text-muted-foreground'>Category</dt>
                    <dd className='font-medium'>{product.category}</dd>
                  </div>
                  <div className='flex justify-between gap-2'>
                    <dt className='text-muted-foreground'>SKU code</dt>
                    <dd className='font-medium tabular-nums'>{product.sku}</dd>
                  </div>
                  <div className='flex justify-between gap-2'>
                    <dt className='text-muted-foreground'>Inventory</dt>
                    <dd className='font-medium tabular-nums'>{stock} units</dd>
                  </div>
                  <div className='flex justify-between gap-2'>
                    <dt className='text-muted-foreground'>Selected variant</dt>
                    <dd className='font-medium'>
                      {selectedColor} · {selectedSize}
                    </dd>
                  </div>
                </dl>
              </div>
              <div className='space-y-2'>
                <h2 className='text-xs font-semibold text-muted-foreground uppercase'>
                  Key features
                </h2>
                <ul className='space-y-1.5 text-xs text-muted-foreground'>
                  {keyFeatures.map((feat) => (
                    <li key={feat} className='flex items-start gap-1.5'>
                      <CheckCircle2
                        className='mt-0.5 size-3.5 shrink-0 text-emerald-600'
                        aria-hidden='true'
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className='shadow-none'>
        <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0'>
          <div>
            <CardTitle className='text-base font-semibold'>Reviews</CardTitle>
            <CardDescription className='text-xs'>
              Feedback and rating breakdown for {product.sku}
            </CardDescription>
          </div>
          <Button
            type='button'
            size='sm'
            variant='outline'
            onClick={() => setReviewOpen(true)}
          >
            Submit Review
          </Button>
        </CardHeader>
        <CardContent className='grid gap-6 lg:grid-cols-12'>
          <div className='space-y-2 lg:col-span-4'>
            <div className='flex items-baseline gap-2'>
              <span className='text-3xl font-bold tabular-nums'>
                {averageRating.toFixed(1)}
              </span>
              <span className='text-xs text-muted-foreground'>out of 5.0</span>
            </div>
            <div className='space-y-2 pt-1'>
              {ratingHistogram.map((row) => (
                <div
                  key={row.stars}
                  className='grid grid-cols-[44px_1fr_34px] items-center gap-2 text-xs'
                >
                  <span className='text-muted-foreground'>
                    {row.stars} star
                  </span>
                  <Progress value={row.percent} className='h-2' />
                  <span className='text-end text-muted-foreground tabular-nums'>
                    {row.percent}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className='space-y-3 lg:col-span-8'>
            {visibleReviews.length === 0 ? (
              <p className='text-sm text-muted-foreground'>
                No reviews logged yet for this item.
              </p>
            ) : (
              visibleReviews.map((rev) => (
                <div
                  key={rev.id}
                  className='rounded-lg border bg-muted/20 p-3.5 text-sm'
                >
                  <div className='flex items-center justify-between gap-2'>
                    <span className='font-medium'>{rev.author}</span>
                    <span className='text-xs text-muted-foreground'>
                      {rev.date}
                    </span>
                  </div>
                  <div className='my-1 flex items-center gap-0.5 text-amber-500'>
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className='size-3.5 fill-current'
                        aria-hidden='true'
                      />
                    ))}
                  </div>
                  <p className='text-xs leading-relaxed text-muted-foreground'>
                    {rev.comment}
                  </p>
                </div>
              ))
            )}
            {reviews.length > 2 && (
              <Button
                type='button'
                variant='outline'
                size='sm'
                onClick={() => setShowAllReviews((s) => !s)}
              >
                {showAllReviews
                  ? 'Show fewer'
                  : `Load more (${reviews.length - 2} more)`}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit product details</DialogTitle>
            <DialogDescription>
              Update catalog fields for {product.sku} in local demo state.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveEdit} className='space-y-3'>
            <div className='space-y-1.5'>
              <Label htmlFor='edit-product-name'>Product name</Label>
              <Input
                id='edit-product-name'
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                required
              />
            </div>
            <div className='grid grid-cols-2 gap-3'>
              <div className='space-y-1.5'>
                <Label htmlFor='edit-product-price'>Unit price ($)</Label>
                <Input
                  id='edit-product-price'
                  type='number'
                  min={1}
                  step='0.01'
                  value={draftPrice}
                  onChange={(e) => setDraftPrice(e.target.value)}
                  required
                />
              </div>
              <div className='space-y-1.5'>
                <Label htmlFor='edit-product-stock'>Stock units</Label>
                <Input
                  id='edit-product-stock'
                  type='number'
                  min={0}
                  value={draftStock}
                  onChange={(e) => setDraftStock(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className='space-y-1.5'>
              <Label htmlFor='edit-product-desc'>Description</Label>
              <Textarea
                id='edit-product-desc'
                value={draftDesc}
                onChange={(e) => setDraftDesc(e.target.value)}
                className='min-h-20'
              />
            </div>
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setEditOpen(false)}
              >
                Cancel
              </Button>
              <Button type='submit'>Save changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add product review</DialogTitle>
            <DialogDescription>
              Appends a demo customer review for {name}.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitReview} className='space-y-4'>
            <div className='space-y-1.5'>
              <Label htmlFor='review-author'>Reviewer name</Label>
              <Input
                id='review-author'
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder='Nadia Kusuma'
                required
              />
            </div>
            <div className='space-y-1.5'>
              <Label htmlFor='review-rating'>Rating (1-5)</Label>
              <Input
                id='review-rating'
                type='number'
                min={1}
                max={5}
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
              />
            </div>
            <div className='space-y-1.5'>
              <Label htmlFor='review-comment'>Comment</Label>
              <Textarea
                id='review-comment'
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder='Write product feedback...'
                required
              />
            </div>
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setReviewOpen(false)}
              >
                Cancel
              </Button>
              <Button type='submit'>Post review</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </Main>
  )
}

export function ProductDetail({ productId }: { productId: string }) {
  const product =
    INITIAL_PRODUCTS.find((p) => p.id === productId) ?? INITIAL_PRODUCTS[0]

  return (
    <>
      <AppHeader />
      <ProductDetailContent key={product.id} product={product} />
    </>
  )
}
