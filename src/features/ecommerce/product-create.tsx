import { useEffect, useRef, useState } from 'react'
import { z } from 'zod'
import { useFieldArray, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from '@tanstack/react-router'
import {
  ChevronLeft,
  Image as ImageIcon,
  ImagePlus,
  PlusCircle,
  Trash2,
  Upload,
} from 'lucide-react'
import { toast } from 'sonner'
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
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'

const isPositiveAmount = (val: string) => {
  const num = Number(val)
  return Number.isFinite(num) && num > 0
}

const productCreateSchema = z.object({
  name: z.string().min(2, 'Product name is required.'),
  sku: z.string().min(2, 'SKU is required.'),
  barcode: z.string().optional(),
  description: z.string().optional(),
  basePrice: z
    .string()
    .min(1, 'Base price is required.')
    .refine(isPositiveAmount, 'Enter a valid positive price.'),
  discountedPrice: z
    .string()
    .optional()
    .refine(
      (v) => !v || isPositiveAmount(v),
      'Enter a valid positive compare-at price.'
    ),
  chargeTax: z.boolean(),
  inStock: z.boolean(),
  status: z.enum(['active', 'draft', 'archived']),
  category: z.string().min(1, 'Select a category.'),
  subCategory: z.string().optional(),
  variants: z.array(
    z.object({
      option: z.string().min(1, 'Option required'),
      value: z.string().min(1, 'Value required'),
      price: z
        .string()
        .min(1, 'Price required')
        .refine(isPositiveAmount, 'Valid price required'),
    })
  ),
})

type ProductCreateValues = z.infer<typeof productCreateSchema>

type MediaAsset = {
  id: string
  label: string
  previewUrl: string
  isObjectUrl?: boolean
}

const INITIAL_MEDIA: MediaAsset[] = [
  {
    id: 'media-default-1',
    label: 'studio-hero.jpg',
    previewUrl: '/images/products/headphones.jpg',
  },
]

const STATUS_DOT: Record<ProductCreateValues['status'], string> = {
  draft: 'bg-amber-500',
  active: 'bg-emerald-500',
  archived: 'bg-zinc-400',
}

export function ProductCreate() {
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>(INITIAL_MEDIA)
  const [failedPreviewIds, setFailedPreviewIds] = useState<Set<string>>(
    () => new Set()
  )
  const [dragActive, setDragActive] = useState(false)
  const objectUrlsRef = useRef<Set<string>>(new Set())
  const fileInputRef = useRef<HTMLInputElement>(null)
  const mediaSeqRef = useRef(1)

  const [urlDialogOpen, setUrlDialogOpen] = useState(false)
  const [newUrl, setNewUrl] = useState('')
  const [categories, setCategories] = useState([
    'Audio',
    'Workspace',
    'Peripherals',
    'Carry',
    'Accessories',
  ])
  const [catDialogOpen, setCatDialogOpen] = useState(false)
  const [newCat, setNewCat] = useState('')

  const [subCategories, setSubCategories] = useState([
    'Desk gear',
    'Wireless audio',
    'Cables & power',
    'Stands & mounts',
    'Sleeves & bags',
  ])
  const [subCatDialogOpen, setSubCatDialogOpen] = useState(false)
  const [newSubCat, setNewSubCat] = useState('')

  useEffect(() => {
    const urls = objectUrlsRef.current
    return () => {
      for (const u of urls) {
        URL.revokeObjectURL(u)
      }
      urls.clear()
    }
  }, [])

  const revokeAllObjectUrls = () => {
    for (const u of objectUrlsRef.current) {
      URL.revokeObjectURL(u)
    }
    objectUrlsRef.current.clear()
  }

  const form = useForm<ProductCreateValues>({
    resolver: zodResolver(productCreateSchema),
    defaultValues: {
      name: '',
      sku: 'VLM-NEW-100',
      barcode: '8901234567890',
      description: '',
      basePrice: '129.00',
      discountedPrice: '',
      chargeTax: true,
      inStock: true,
      status: 'draft',
      category: 'Workspace',
      subCategory: 'Desk gear',
      variants: [{ option: 'Color', value: 'Matte Black', price: '129.00' }],
    },
  })

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'variants',
  })

  const productName = useWatch({ control: form.control, name: 'name' })

  const attachFiles = (incoming: File[]) => {
    const images = incoming.filter((f) => f.type.startsWith('image/'))
    if (images.length === 0) return
    const availableSlots = Math.max(0, 6 - mediaAssets.length)
    if (availableSlots === 0) {
      toast.info('Maximum of 6 product images reached.')
      return
    }
    const accepted = images.slice(0, availableSlots)
    const nextAssets: MediaAsset[] = accepted.map((f) => {
      mediaSeqRef.current += 1
      const objectUrl = URL.createObjectURL(f)
      objectUrlsRef.current.add(objectUrl)
      return {
        id: `media-${mediaSeqRef.current}`,
        label: f.name,
        previewUrl: objectUrl,
        isObjectUrl: true,
      }
    })
    setMediaAssets((prev) => [...prev, ...nextAssets])
    toast.success(`Attached ${accepted.length} file(s) with image preview.`)
  }

  const handlePublish = (values: ProductCreateValues) => {
    toast.success(
      `Published "${values.name}" (${values.sku}) with ${values.variants.length} variant(s) (demo).`
    )
  }

  return (
    <>
      <AppHeader />

      <Main>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handlePublish)}
            className='space-y-6'
          >
            <div className='flex flex-wrap items-center justify-between gap-3'>
              <div className='flex items-center gap-3'>
                <Button
                  asChild
                  type='button'
                  variant='outline'
                  size='icon'
                  className='size-9 shrink-0'
                >
                  <Link to='/ecommerce/products' aria-label='Back to products'>
                    <ChevronLeft className='size-4' aria-hidden='true' />
                  </Link>
                </Button>
                <h1 className='text-xl font-bold tracking-tight sm:text-2xl'>
                  {productName.trim() || 'Add product'}
                </h1>
              </div>
              <div className='flex flex-wrap items-center gap-2'>
                <Button
                  type='button'
                  variant='ghost'
                  onClick={() => {
                    form.reset()
                    revokeAllObjectUrls()
                    setMediaAssets(INITIAL_MEDIA)
                    setFailedPreviewIds(new Set())
                    toast.info('Discarded unsaved product changes.')
                  }}
                >
                  Discard
                </Button>
                <Button
                  type='button'
                  variant='outline'
                  onClick={() => {
                    form.setValue('status', 'draft')
                    toast.success('Saved product as draft (demo).')
                  }}
                >
                  Save draft
                </Button>
                <Button type='submit'>Publish</Button>
              </div>
            </div>

            <div className='grid items-start gap-5 lg:grid-cols-12'>
              <div className='space-y-5 lg:col-span-8'>
                <Card className='shadow-none'>
                  <CardHeader>
                    <CardTitle className='text-base font-semibold'>
                      Product details
                    </CardTitle>
                    <CardDescription className='text-xs'>
                      Name, identifiers and description
                    </CardDescription>
                  </CardHeader>
                  <CardContent className='space-y-4'>
                    <FormField
                      control={form.control}
                      name='name'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Name</FormLabel>
                          <FormControl>
                            <Input
                              placeholder='e.g. Ergonomic Aluminum Monitor Arm'
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className='grid gap-4 sm:grid-cols-2'>
                      <FormField
                        control={form.control}
                        name='sku'
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>SKU</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name='barcode'
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Barcode</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={form.control}
                      name='description'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description (Optional)</FormLabel>
                          <FormControl>
                            <Textarea
                              className='min-h-24'
                              placeholder='Describe materials, dimensions, and compatibility...'
                              {...field}
                            />
                          </FormControl>
                          <FormDescription className='text-xs'>
                            Set a description to the product for better
                            visibility.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>

                <Card className='shadow-none'>
                  <CardHeader className='flex flex-row flex-wrap items-start justify-between gap-2 space-y-0'>
                    <div>
                      <CardTitle className='text-base font-semibold'>
                        Product images
                      </CardTitle>
                      <CardDescription className='text-xs'>
                        Up to 6 images, the first one is the cover
                      </CardDescription>
                    </div>
                    <Button
                      type='button'
                      size='sm'
                      variant='outline'
                      onClick={() => setUrlDialogOpen(true)}
                      className='h-8 gap-1.5 text-xs'
                    >
                      <ImagePlus className='size-3.5' aria-hidden='true' />
                      Add media from URL
                    </Button>
                  </CardHeader>
                  <CardContent className='space-y-4'>
                    <div
                      onDragOver={(e) => {
                        e.preventDefault()
                        setDragActive(true)
                      }}
                      onDragLeave={() => setDragActive(false)}
                      onDrop={(e) => {
                        e.preventDefault()
                        setDragActive(false)
                        attachFiles(Array.from(e.dataTransfer.files))
                      }}
                      className={cn(
                        'rounded-xl border border-dashed px-6 py-8 text-center transition-colors',
                        dragActive
                          ? 'border-primary bg-primary/5'
                          : 'bg-muted/10'
                      )}
                    >
                      <input
                        ref={fileInputRef}
                        type='file'
                        aria-label='Upload product images'
                        multiple
                        accept='image/*'
                        className='sr-only'
                        onChange={(e) => {
                          attachFiles(Array.from(e.target.files ?? []))
                          e.target.value = ''
                        }}
                      />
                      <div className='mx-auto mb-3 flex size-10 items-center justify-center rounded-full border bg-background shadow-2xs'>
                        <ImageIcon
                          className='size-4 text-muted-foreground'
                          aria-hidden='true'
                        />
                      </div>
                      <p className='text-sm font-medium'>
                        Drop your images here
                      </p>
                      <p className='mt-1 text-xs text-muted-foreground'>
                        PNG or JPG (max. 5MB)
                      </p>
                      <Button
                        type='button'
                        size='sm'
                        variant='outline'
                        onClick={() => fileInputRef.current?.click()}
                        className='mt-4 h-8 gap-1.5 text-xs'
                      >
                        <Upload className='size-3.5' aria-hidden='true' />
                        Select images
                      </Button>
                    </div>

                    {mediaAssets.length > 0 && (
                      <div className='grid grid-cols-2 gap-3 sm:grid-cols-3'>
                        {mediaAssets.map((asset, idx) => (
                          <div
                            key={asset.id}
                            className='group relative flex flex-col justify-between gap-2 rounded-lg border bg-muted/20 p-2 text-xs'
                          >
                            <div className='relative aspect-[4/3] overflow-hidden rounded-md border bg-background'>
                              {failedPreviewIds.has(asset.id) ? (
                                <div className='flex size-full items-center justify-center bg-muted/40'>
                                  <ImagePlus
                                    className='size-5 text-muted-foreground'
                                    aria-hidden='true'
                                  />
                                </div>
                              ) : (
                                <img
                                  src={asset.previewUrl}
                                  alt={asset.label}
                                  onError={() =>
                                    setFailedPreviewIds((prev) => {
                                      const next = new Set(prev)
                                      next.add(asset.id)
                                      return next
                                    })
                                  }
                                  className='size-full object-cover'
                                />
                              )}
                              {idx === 0 && (
                                <Badge
                                  variant='secondary'
                                  className='absolute start-1.5 top-1.5 border bg-background/90 px-1.5 py-0 text-xs backdrop-blur-xs'
                                >
                                  Cover
                                </Badge>
                              )}
                            </div>
                            <div className='flex items-center justify-between gap-1 px-0.5'>
                              <span
                                className='truncate text-muted-foreground'
                                title={asset.label}
                              >
                                {asset.label}
                              </span>
                              <Button
                                type='button'
                                size='icon'
                                variant='ghost'
                                aria-label={`Remove media ${asset.label}`}
                                className='size-8 shrink-0 text-muted-foreground hover:text-destructive'
                                onClick={() => {
                                  if (asset.isObjectUrl) {
                                    URL.revokeObjectURL(asset.previewUrl)
                                    objectUrlsRef.current.delete(
                                      asset.previewUrl
                                    )
                                  }
                                  setMediaAssets((prev) =>
                                    prev.filter((item) => item.id !== asset.id)
                                  )
                                }}
                              >
                                <Trash2
                                  className='size-3.5'
                                  aria-hidden='true'
                                />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card className='shadow-none'>
                  <CardHeader className='flex flex-row flex-wrap items-start justify-between gap-2 space-y-0'>
                    <div>
                      <CardTitle className='text-base font-semibold'>
                        Variants
                      </CardTitle>
                      <CardDescription className='text-xs'>
                        Size, color and other options
                      </CardDescription>
                    </div>
                    <Button
                      type='button'
                      size='sm'
                      variant='outline'
                      onClick={() =>
                        append({
                          option: 'Size',
                          value: 'Large',
                          price: '129.00',
                        })
                      }
                      className='h-8 gap-1.5 text-xs'
                    >
                      <PlusCircle className='size-3.5' aria-hidden='true' />
                      Add variant
                    </Button>
                  </CardHeader>
                  <CardContent className='space-y-3'>
                    <div className='hidden gap-2 text-xs font-medium text-muted-foreground sm:grid sm:grid-cols-[1fr_1fr_120px_36px]'>
                      <span>Options</span>
                      <span>Value</span>
                      <span>Price</span>
                      <span className='sr-only'>Remove</span>
                    </div>

                    {fields.map((item, idx) => (
                      <div
                        key={item.id}
                        className='grid items-start gap-2 sm:grid-cols-[1fr_1fr_120px_36px]'
                      >
                        <FormField
                          control={form.control}
                          name={`variants.${idx}.option`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className='text-xs sm:hidden'>
                                Options
                              </FormLabel>
                              <Select
                                value={field.value}
                                onValueChange={field.onChange}
                              >
                                <FormControl>
                                  <SelectTrigger
                                    aria-label={`Variant ${idx + 1} option`}
                                    className='w-full'
                                  >
                                    <SelectValue placeholder='Select an option' />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value='Color'>Color</SelectItem>
                                  <SelectItem value='Size'>Size</SelectItem>
                                  <SelectItem value='Weight'>Weight</SelectItem>
                                  <SelectItem value='Edition'>
                                    Edition
                                  </SelectItem>
                                  <SelectItem value='Material'>
                                    Material
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`variants.${idx}.value`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className='text-xs sm:hidden'>
                                Value
                              </FormLabel>
                              <FormControl>
                                <Input
                                  aria-label={`Variant ${idx + 1} value`}
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name={`variants.${idx}.price`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className='text-xs sm:hidden'>
                                Price
                              </FormLabel>
                              <FormControl>
                                <Input
                                  aria-label={`Variant ${idx + 1} price`}
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <Button
                          type='button'
                          size='icon'
                          variant='ghost'
                          aria-label={`Remove variant ${idx + 1}`}
                          disabled={fields.length <= 1}
                          onClick={() => remove(idx)}
                          className='mt-auto size-9 text-muted-foreground hover:text-destructive'
                        >
                          <Trash2 className='size-4' aria-hidden='true' />
                        </Button>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>

              <div className='space-y-5 lg:col-span-4'>
                <Card className='shadow-none'>
                  <CardHeader>
                    <CardTitle className='text-base font-semibold'>
                      Pricing
                    </CardTitle>
                    <CardDescription className='text-xs'>
                      Prices in USD
                    </CardDescription>
                  </CardHeader>
                  <CardContent className='space-y-4'>
                    <FormField
                      control={form.control}
                      name='basePrice'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Base price (USD)</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name='discountedPrice'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Discounted price</FormLabel>
                          <FormControl>
                            <Input placeholder='Optional' {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name='chargeTax'
                      render={({ field }) => (
                        <FormItem className='flex items-center gap-2 space-y-0'>
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={(v) =>
                                field.onChange(Boolean(v))
                              }
                            />
                          </FormControl>
                          <FormLabel className='font-normal'>
                            Charge tax on this product
                          </FormLabel>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name='inStock'
                      render={({ field }) => (
                        <FormItem className='flex items-center justify-between space-y-0 border-t pt-4'>
                          <FormLabel className='font-normal'>
                            In stock
                          </FormLabel>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>

                <Card className='shadow-none'>
                  <CardHeader>
                    <CardTitle className='text-base font-semibold'>
                      Status
                    </CardTitle>
                    <CardDescription className='text-xs'>
                      Visibility in your store
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <FormField
                      control={form.control}
                      name='status'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className='sr-only'>Status</FormLabel>
                          <Select
                            value={field.value}
                            onValueChange={field.onChange}
                          >
                            <FormControl>
                              <SelectTrigger
                                aria-label='Product status'
                                className='w-full'
                              >
                                <div className='flex items-center gap-2'>
                                  <span
                                    aria-hidden='true'
                                    className={cn(
                                      'size-2 rounded-full',
                                      STATUS_DOT[field.value]
                                    )}
                                  />
                                  <SelectValue />
                                </div>
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value='draft'>Draft</SelectItem>
                              <SelectItem value='active'>Active</SelectItem>
                              <SelectItem value='archived'>Archived</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>

                <Card className='shadow-none'>
                  <CardHeader>
                    <CardTitle className='text-base font-semibold'>
                      Categories
                    </CardTitle>
                    <CardDescription className='text-xs'>
                      Used for filters and navigation
                    </CardDescription>
                  </CardHeader>
                  <CardContent className='space-y-3'>
                    <FormField
                      control={form.control}
                      name='category'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className='sr-only'>Category</FormLabel>
                          <div className='flex items-center gap-2'>
                            <Select
                              value={field.value}
                              onValueChange={field.onChange}
                            >
                              <FormControl>
                                <SelectTrigger
                                  aria-label='Category'
                                  className='flex-1'
                                >
                                  <SelectValue placeholder='Select a category' />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {categories.map((c) => (
                                  <SelectItem key={c} value={c}>
                                    {c}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <Button
                              type='button'
                              variant='outline'
                              size='icon'
                              aria-label='Add category'
                              className='size-9 shrink-0'
                              onClick={() => setCatDialogOpen(true)}
                            >
                              <PlusCircle
                                className='size-4'
                                aria-hidden='true'
                              />
                            </Button>
                          </div>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name='subCategory'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className='sr-only'>
                            Sub-category
                          </FormLabel>
                          <div className='flex items-center gap-2'>
                            <Select
                              value={field.value ?? 'Desk gear'}
                              onValueChange={field.onChange}
                            >
                              <FormControl>
                                <SelectTrigger
                                  aria-label='Sub-category'
                                  className='flex-1'
                                >
                                  <SelectValue placeholder='Select a sub category' />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {subCategories.map((sub) => (
                                  <SelectItem key={sub} value={sub}>
                                    {sub}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <Button
                              type='button'
                              variant='outline'
                              size='icon'
                              aria-label='Add sub-category'
                              className='size-9 shrink-0'
                              onClick={() => setSubCatDialogOpen(true)}
                            >
                              <PlusCircle
                                className='size-4'
                                aria-hidden='true'
                              />
                            </Button>
                          </div>
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>
              </div>
            </div>
          </form>
        </Form>

        <Dialog open={urlDialogOpen} onOpenChange={setUrlDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add media from URL</DialogTitle>
              <DialogDescription className='sr-only'>
                Attach an external image URL to the product media gallery.
              </DialogDescription>
            </DialogHeader>
            <div className='space-y-2'>
              <Label htmlFor='media-url-input'>Image URL</Label>
              <Input
                id='media-url-input'
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder='https://cdn.example.com/product.png'
              />
            </div>
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setUrlDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type='button'
                onClick={() => {
                  const clean = newUrl.trim()
                  if (!clean) return
                  mediaSeqRef.current += 1
                  setMediaAssets((prev) => [
                    ...prev,
                    {
                      id: `media-${mediaSeqRef.current}`,
                      label: clean,
                      previewUrl: clean,
                    },
                  ])
                  setNewUrl('')
                  setUrlDialogOpen(false)
                }}
              >
                Attach URL
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={catDialogOpen} onOpenChange={setCatDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add category</DialogTitle>
              <DialogDescription className='sr-only'>
                Create a new catalog category option for this product.
              </DialogDescription>
            </DialogHeader>
            <div className='space-y-2'>
              <Label htmlFor='new-category-input'>Category name</Label>
              <Input
                id='new-category-input'
                value={newCat}
                onChange={(e) => setNewCat(e.target.value)}
                placeholder='e.g. Studio Monitors'
              />
            </div>
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setCatDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type='button'
                onClick={() => {
                  const trimmed = newCat.trim()
                  if (!trimmed) return
                  setCategories((prev) =>
                    prev.includes(trimmed) ? prev : [...prev, trimmed]
                  )
                  form.setValue('category', trimmed)
                  setNewCat('')
                  setCatDialogOpen(false)
                }}
              >
                Add category
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={subCatDialogOpen} onOpenChange={setSubCatDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add sub-category</DialogTitle>
              <DialogDescription className='sr-only'>
                Create a new catalog sub-category option for this product.
              </DialogDescription>
            </DialogHeader>
            <div className='space-y-2'>
              <Label htmlFor='new-subcategory-input'>Sub-category name</Label>
              <Input
                id='new-subcategory-input'
                value={newSubCat}
                onChange={(e) => setNewSubCat(e.target.value)}
                placeholder='e.g. USB-C Hubs'
              />
            </div>
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setSubCatDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type='button'
                onClick={() => {
                  const trimmed = newSubCat.trim()
                  if (!trimmed) return
                  setSubCategories((prev) =>
                    prev.includes(trimmed) ? prev : [...prev, trimmed]
                  )
                  form.setValue('subCategory', trimmed)
                  setNewSubCat('')
                  setSubCatDialogOpen(false)
                }}
              >
                Add sub-category
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}
