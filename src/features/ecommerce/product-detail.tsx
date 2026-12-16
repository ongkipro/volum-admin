import { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Pencil,
  ShoppingCart,
  Star,
  Trash2,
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
import { Progress } from '@/components/ui/progress'
import { Textarea } from '@/components/ui/textarea'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  type EcommerceProduct,
  INITIAL_PRODUCTS,
  type ProductReview,
  getProductGallery,
} from './ecommerce-data'

const GALLERY_ANGLES = [
  'Hero studio elevation',
  'Alternate studio view',
  'Workspace pairing view',
  'Detail & finish view',
]

const COLOR_HEX_MAP: Record<string, string> = {
  'Obsidian Black': '#18181b',
  Obsidian: '#18181b',
  'Matte Black': '#27272a',
  'Silver Mist': '#cbd5e1',
  'Anodized Silver': '#d4d4d8',
  'Warm Sand': '#d6c3a5',
  Sandstone: '#d6c3a5',
  Silver: '#cbd5e1',
  'Space Gray': '#52525b',
  'Heather Gray': '#9ca3af',
  Graphite: '#3f3f46',
  Chalk: '#f1f5f9',
  Slate: '#64748b',
  Charcoal: '#334155',
  Olive: '#4d7c0f',
  Navy: '#1e3a8a',
  Cobalt: '#2563eb',
  Sage: '#4d7c0f',
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase()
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
  const [reviewTitle, setReviewTitle] = useState('')
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')

  const [editOpen, setEditOpen] = useState(false)
  const [draftName, setDraftName] = useState(product.name)
  const [draftPrice, setDraftPrice] = useState(String(product.price))
  const [draftStock, setDraftStock] = useState(String(product.stock))
  const [draftDesc, setDraftDesc] = useState(product.description)

  const gallery = useMemo(() => getProductGallery(product.sku), [product.sku])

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
    `Precision-finished ${product.category.toLowerCase()} hardware with 2-year warranty`,
    `Available in ${product.colors.length} color finish(es) and ${product.sizes.length} sizing option(s)`,
    `Verified warehouse fulfillment (SKU ${product.sku}) with live stock alerts`,
    'Includes protective studio sleeve and quick-start documentation',
  ]

  const visibleReviews = showAllReviews ? reviews : reviews.slice(0, 2)
  const totalRevenue = price * product.unitsSold

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault()
    if (!author.trim() || !comment.trim()) return
    setReviews((prev) => [
      {
        id: `rev-${Date.now()}`,
        author: author.trim(),
        rating: Math.min(5, Math.max(1, rating)),
        date: 'Dec 15, 2026',
        title: reviewTitle.trim() || 'Verified buyer review',
        comment: comment.trim(),
      },
      ...prev,
    ])
    setAuthor('')
    setReviewTitle('')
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
    <Main className='space-y-6'>
      <div className='flex flex-wrap items-start justify-between gap-4'>
        <div className='flex items-start gap-3'>
          <Button
            asChild
            variant='outline'
            size='icon'
            className='mt-0.5 size-9 shrink-0'
          >
            <Link to='/ecommerce/products' aria-label='Back to products'>
              <ChevronLeft className='size-4' aria-hidden='true' />
            </Link>
          </Button>
          <div className='space-y-1'>
            <h1 className='text-xl font-bold tracking-tight sm:text-2xl'>
              {name}
            </h1>
            <p className='text-sm text-muted-foreground'>
              {product.brand} · Published {product.publishedAt} · SKU{' '}
              {product.sku}
            </p>
          </div>
        </div>

        <div className='flex items-center gap-2'>
          <Button
            type='button'
            size='icon'
            variant='outline'
            aria-label='Delete product'
            className='size-9'
            onClick={() =>
              toast.info(
                `Archive or delete workflow for ${product.sku} (demo).`
              )
            }
          >
            <Trash2 className='size-4' aria-hidden='true' />
          </Button>
          <Button
            type='button'
            size='sm'
            onClick={() => {
              setDraftName(name)
              setDraftPrice(String(price))
              setDraftStock(String(stock))
              setDraftDesc(description)
              setEditOpen(true)
            }}
            className='h-9 gap-1.5 px-3.5'
          >
            <Pencil className='size-3.5' aria-hidden='true' />
            Edit
          </Button>
        </div>
      </div>

      <div className='grid items-start gap-6 lg:grid-cols-12'>
        <div className='space-y-3 lg:sticky lg:top-20 lg:col-span-5'>
          <div className='relative aspect-square overflow-hidden rounded-xl border bg-muted/20'>
            <img
              src={gallery[activeSlide]}
              alt={`${name} — ${GALLERY_ANGLES[activeSlide] ?? 'Studio view'}`}
              className='size-full object-cover'
            />
            <Button
              type='button'
              size='icon'
              variant='secondary'
              aria-label='Previous image'
              className='absolute start-3 top-1/2 size-8 -translate-y-1/2 rounded-full bg-background/85 shadow-xs backdrop-blur-xs hover:bg-background'
              onClick={() =>
                setActiveSlide((i) => (i - 1 + gallery.length) % gallery.length)
              }
            >
              <ChevronLeft className='size-4' aria-hidden='true' />
            </Button>
            <Button
              type='button'
              size='icon'
              variant='secondary'
              aria-label='Next image'
              className='absolute end-3 top-1/2 size-8 -translate-y-1/2 rounded-full bg-background/85 shadow-xs backdrop-blur-xs hover:bg-background'
              onClick={() => setActiveSlide((i) => (i + 1) % gallery.length)}
            >
              <ChevronRight className='size-4' aria-hidden='true' />
            </Button>
            {selectedColor && (
              <span className='absolute start-3 bottom-3 rounded-full border bg-background/85 px-2.5 py-0.5 text-xs font-medium backdrop-blur-xs'>
                {selectedColor}
              </span>
            )}
          </div>

          <div className='grid grid-cols-4 gap-3'>
            {gallery.map((src, idx) => (
              <button
                key={`${src}-${idx}`}
                type='button'
                onClick={() => setActiveSlide(idx)}
                aria-label={`View gallery image ${idx + 1}`}
                className={cn(
                  'aspect-square overflow-hidden rounded-lg border bg-muted/20 transition-all',
                  activeSlide === idx
                    ? 'ring-2 ring-foreground ring-offset-2 ring-offset-background'
                    : 'opacity-80 hover:opacity-100'
                )}
              >
                <img
                  src={src}
                  alt=''
                  aria-hidden='true'
                  className='size-full object-cover'
                />
              </button>
            ))}
          </div>
        </div>

        <div className='space-y-5 lg:col-span-7'>
          <Card className='gap-0 overflow-hidden py-0 shadow-none'>
            <div className='grid grid-cols-2 lg:grid-cols-4'>
              <div className='space-y-1 border-e border-b p-4 sm:p-5 lg:border-b-0'>
                <p className='text-xs text-muted-foreground'>Price</p>
                <p className='text-xl font-bold tracking-tight tabular-nums sm:text-2xl'>
                  ${price.toFixed(2)}
                </p>
              </div>
              <div className='space-y-1 border-b p-4 sm:p-5 lg:border-e lg:border-b-0'>
                <p className='text-xs text-muted-foreground'>Orders</p>
                <p className='text-xl font-bold tracking-tight tabular-nums sm:text-2xl'>
                  {product.unitsSold}
                </p>
              </div>
              <div className='space-y-1 border-e p-4 sm:p-5'>
                <p className='text-xs text-muted-foreground'>Available stock</p>
                <p className='text-xl font-bold tracking-tight tabular-nums sm:text-2xl'>
                  {stock}
                </p>
              </div>
              <div className='space-y-1 p-4 sm:p-5'>
                <p className='text-xs text-muted-foreground'>Total revenue</p>
                <p className='text-xl font-bold tracking-tight tabular-nums sm:text-2xl'>
                  $
                  {totalRevenue.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
              </div>
            </div>
          </Card>

          <Card className='shadow-none'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Product details
              </CardTitle>
              <CardDescription className='text-xs'>
                {product.category}
              </CardDescription>
            </CardHeader>
            <CardContent className='space-y-6'>
              <div className='grid gap-6 xl:grid-cols-12'>
                <div className='space-y-4 xl:col-span-7'>
                  <div className='space-y-1.5'>
                    <h2 className='text-sm font-semibold'>Description</h2>
                    <p className='text-sm leading-relaxed text-muted-foreground'>
                      {description}
                    </p>
                  </div>

                  <div className='space-y-2'>
                    <h2 className='text-sm font-semibold'>Key features</h2>
                    <ul className='space-y-1.5 text-sm text-muted-foreground'>
                      {keyFeatures.map((feat) => (
                        <li key={feat} className='flex items-start gap-2'>
                          <Check
                            className='mt-0.5 size-4 shrink-0 text-muted-foreground'
                            aria-hidden='true'
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className='xl:col-span-5'>
                  <dl className='divide-y overflow-hidden rounded-lg border text-sm'>
                    <div className='flex items-center justify-between gap-3 px-3.5 py-2.5'>
                      <dt className='text-muted-foreground'>Category</dt>
                      <dd className='font-medium'>{product.category}</dd>
                    </div>
                    <div className='flex items-center justify-between gap-3 px-3.5 py-2.5'>
                      <dt className='text-muted-foreground'>SKU</dt>
                      <dd className='font-medium tabular-nums'>
                        {product.sku}
                      </dd>
                    </div>
                    <div className='flex items-center justify-between gap-3 px-3.5 py-2.5'>
                      <dt className='text-muted-foreground'>Brand</dt>
                      <dd className='font-medium'>{product.brand}</dd>
                    </div>
                    <div className='flex items-center justify-between gap-3 px-3.5 py-2.5'>
                      <dt className='text-muted-foreground'>Weight</dt>
                      <dd className='font-medium tabular-nums'>
                        {product.weight}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>

              <div className='grid gap-5 border-t pt-5 sm:grid-cols-2'>
                <div className='space-y-2.5'>
                  <Label className='text-sm font-semibold'>
                    Color:{' '}
                    <span className='font-normal text-muted-foreground'>
                      {selectedColor}
                    </span>
                  </Label>
                  <div className='flex flex-wrap items-center gap-2.5'>
                    {product.colors.map((color) => {
                      const active = selectedColor === color
                      return (
                        <button
                          key={color}
                          type='button'
                          aria-label={color}
                          aria-pressed={active}
                          title={color}
                          onClick={() => setSelectedColor(color)}
                          className={cn(
                            'size-8 rounded-full border p-0.5 transition-all',
                            active
                              ? 'ring-2 ring-foreground ring-offset-2 ring-offset-background'
                              : 'hover:scale-105'
                          )}
                        >
                          <span
                            aria-hidden='true'
                            className='block size-full rounded-full border border-black/15 dark:border-white/15'
                            style={{
                              backgroundColor:
                                COLOR_HEX_MAP[color] ?? '#94a3b8',
                            }}
                          />
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className='space-y-2.5'>
                  <Label className='text-sm font-semibold'>Size</Label>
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
              </div>

              <div className='flex flex-wrap items-center gap-2.5'>
                <Button
                  type='button'
                  className='h-9 gap-2'
                  onClick={() =>
                    toast.success(
                      `Added ${name} (${selectedColor}, ${selectedSize}) to draft order.`
                    )
                  }
                >
                  <ShoppingCart className='size-4' aria-hidden='true' />
                  Add to cart
                </Button>
                <Button
                  type='button'
                  variant='outline'
                  aria-pressed={inWishlist}
                  className='h-9 gap-2'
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
            </CardContent>
          </Card>

          <Card className='shadow-none'>
            <CardHeader className='flex flex-row flex-wrap items-start justify-between gap-2 space-y-0'>
              <div>
                <CardTitle className='text-base font-semibold'>
                  Reviews
                </CardTitle>
                <CardDescription className='text-xs'>
                  {reviews.length} customer reviews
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
            <CardContent className='grid gap-6 xl:grid-cols-12'>
              <div className='space-y-4 xl:col-span-8'>
                {visibleReviews.length === 0 ? (
                  <p className='text-sm text-muted-foreground'>
                    No reviews logged yet for this item.
                  </p>
                ) : (
                  <div className='divide-y'>
                    {visibleReviews.map((rev) => (
                      <div
                        key={rev.id}
                        className='space-y-2 py-4 first:pt-0 last:pb-0'
                      >
                        <div className='flex items-start justify-between gap-3'>
                          <div className='flex items-center gap-2.5'>
                            <span
                              aria-hidden='true'
                              className='flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-foreground'
                            >
                              {getInitials(rev.author)}
                            </span>
                            <div>
                              <p className='text-sm font-medium'>
                                {rev.author}
                              </p>
                              <div className='mt-0.5 flex items-center gap-0.5 text-amber-400'>
                                {Array.from({ length: 5 }).map((_, idx) => (
                                  <Star
                                    key={idx}
                                    className={cn(
                                      'size-3.5',
                                      idx < rev.rating
                                        ? 'fill-amber-400 text-amber-400'
                                        : 'text-muted-foreground/30'
                                    )}
                                    aria-hidden='true'
                                  />
                                ))}
                              </div>
                            </div>
                          </div>
                          <span className='text-xs text-muted-foreground'>
                            {rev.date}
                          </span>
                        </div>
                        {rev.title && (
                          <p className='text-sm font-semibold'>{rev.title}</p>
                        )}
                        <p className='text-sm leading-relaxed text-muted-foreground'>
                          {rev.comment}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
                {reviews.length > 2 && (
                  <div className='flex justify-center pt-1'>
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
                  </div>
                )}
              </div>

              <div className='xl:col-span-4'>
                <div className='space-y-4 rounded-xl border bg-muted/20 p-4'>
                  <div className='space-y-1'>
                    <div className='flex items-center justify-between gap-2'>
                      <span className='text-3xl font-bold tracking-tight tabular-nums'>
                        {averageRating.toFixed(1)}
                      </span>
                      <div className='flex items-center gap-0.5 text-amber-400'>
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className='size-4 fill-amber-400 text-amber-400'
                            aria-hidden='true'
                          />
                        ))}
                      </div>
                    </div>
                    <p className='text-xs text-muted-foreground'>
                      Based on {reviews.length} reviews
                    </p>
                  </div>

                  <div className='space-y-2.5'>
                    {ratingHistogram.map((row) => (
                      <div
                        key={row.stars}
                        className='flex items-center gap-2.5 text-xs'
                      >
                        <span className='w-3 font-medium tabular-nums'>
                          {row.stars}
                        </span>
                        <Progress value={row.percent} className='h-2 flex-1' />
                        <span className='w-9 text-end text-muted-foreground tabular-nums'>
                          {row.percent}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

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
              <Label htmlFor='review-title'>Review headline</Label>
              <Input
                id='review-title'
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                placeholder='Exceeded my expectations'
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
