import { useEffect, useRef, useState } from 'react'
import { z } from 'zod'
import { useFieldArray, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, ImagePlus, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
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
  description: z.string().min(10, 'Add at least 10 characters.'),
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
    previewUrl: '/images/notes/laptop.jpg',
  },
]

export function ProductCreate() {
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>(INITIAL_MEDIA)
  const [failedPreviewIds, setFailedPreviewIds] = useState<Set<string>>(
    () => new Set()
  )
  const objectUrlsRef = useRef<Set<string>>(new Set())
  const mediaSeqRef = useRef(1)
  const [urlDialogOpen, setUrlDialogOpen] = useState(false)
  const [newUrl, setNewUrl] = useState('')
  const [categories, setCategories] = useState([
    'Audio',
    'Workspace',
    'Peripherals',
    'Carry',
  ])
  const [catDialogOpen, setCatDialogOpen] = useState(false)
  const [newCat, setNewCat] = useState('')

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
      status: 'active',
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
            <div className='sticky top-14 z-10 flex flex-wrap items-center justify-between gap-3 border-b bg-background/95 py-3 backdrop-blur-sm'>
              <div className='flex items-center gap-2'>
                <Button asChild type='button' variant='ghost' size='sm'>
                  <Link to='/ecommerce/products'>
                    <ArrowLeft className='size-4' aria-hidden='true' />
                    Back
                  </Link>
                </Button>
                <h1 className='text-lg font-semibold'>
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

            <div className='grid gap-6 lg:grid-cols-12'>
              <div className='space-y-6 lg:col-span-8'>
                <Card className='shadow-none'>
                  <CardHeader>
                    <CardTitle className='text-base font-semibold'>
                      Product details
                    </CardTitle>
                    <CardDescription className='text-xs'>
                      Title, identifiers, and customer-facing copy.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className='space-y-4'>
                    <FormField
                      control={form.control}
                      name='name'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Product name</FormLabel>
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
                          <FormLabel>Description</FormLabel>
                          <FormControl>
                            <Textarea
                              className='min-h-24'
                              placeholder='Describe materials, dimensions, and compatibility...'
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </CardContent>
                </Card>

                <Card className='shadow-none'>
                  <CardHeader className='flex flex-row items-center justify-between space-y-0'>
                    <div>
                      <CardTitle className='text-base font-semibold'>
                        Product images
                      </CardTitle>
                      <CardDescription className='text-xs'>
                        Select local assets or attach hosted media URLs.
                      </CardDescription>
                    </div>
                    <Button
                      type='button'
                      size='sm'
                      variant='outline'
                      onClick={() => setUrlDialogOpen(true)}
                      className='gap-1.5'
                    >
                      <ImagePlus className='size-3.5' aria-hidden='true' />
                      Add from URL
                    </Button>
                  </CardHeader>
                  <CardContent className='space-y-3'>
                    <div className='rounded-lg border border-dashed bg-muted/20 p-4 text-center'>
                      <p className='mb-2 text-xs text-muted-foreground'>
                        Drag images here or select multiple assets (PNG, JPG,
                        WebP)
                      </p>
                      <Input
                        type='file'
                        aria-label='Upload product images'
                        multiple
                        accept='image/*'
                        onChange={(e) => {
                          const files = Array.from(e.target.files ?? [])
                          if (files.length > 0) {
                            const nextAssets: MediaAsset[] = files.map((f) => {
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
                            toast.success(
                              `Attached ${files.length} file(s) with image preview.`
                            )
                          }
                          e.target.value = ''
                        }}
                      />
                    </div>
                    <div className='grid grid-cols-2 gap-2.5 sm:grid-cols-3'>
                      {mediaAssets.map((asset) => (
                        <div
                          key={asset.id}
                          className='group relative flex flex-col justify-between gap-2 rounded-md border bg-muted/20 p-2.5 text-xs'
                        >
                          {failedPreviewIds.has(asset.id) ? (
                            <div className='flex h-20 items-center justify-center rounded bg-gradient-to-br from-primary/10 via-muted to-muted/40'>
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
                              className='h-20 w-full rounded border object-cover'
                            />
                          )}
                          <div className='flex items-center justify-between gap-1'>
                            <span className='truncate' title={asset.label}>
                              {asset.label}
                            </span>
                            <Button
                              type='button'
                              size='icon'
                              variant='ghost'
                              aria-label={`Remove media ${asset.label}`}
                              className='size-6 shrink-0'
                              onClick={() => {
                                if (asset.isObjectUrl) {
                                  URL.revokeObjectURL(asset.previewUrl)
                                  objectUrlsRef.current.delete(asset.previewUrl)
                                }
                                setMediaAssets((prev) =>
                                  prev.filter((item) => item.id !== asset.id)
                                )
                              }}
                            >
                              <Trash2 className='size-3.5' aria-hidden='true' />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className='shadow-none'>
                  <CardHeader className='flex flex-row items-center justify-between space-y-0'>
                    <div>
                      <CardTitle className='text-base font-semibold'>
                        Variants
                      </CardTitle>
                      <CardDescription className='text-xs'>
                        Options such as Finish, Size, or Edition.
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
                      className='gap-1.5'
                    >
                      <Plus className='size-3.5' aria-hidden='true' />
                      Add variant
                    </Button>
                  </CardHeader>
                  <CardContent className='space-y-3'>
                    {fields.map((item, idx) => (
                      <div
                        key={item.id}
                        className='grid items-end gap-2 sm:grid-cols-[1fr_1fr_120px_auto]'
                      >
                        <FormField
                          control={form.control}
                          name={`variants.${idx}.option`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className='text-xs'>Option</FormLabel>
                              <Select
                                value={field.value}
                                onValueChange={field.onChange}
                              >
                                <FormControl>
                                  <SelectTrigger
                                    aria-label={`Variant ${idx + 1} option`}
                                  >
                                    <SelectValue placeholder='Select an option' />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value='Color'>Color</SelectItem>
                                  <SelectItem value='Size'>Size</SelectItem>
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
                              <FormLabel className='text-xs'>Value</FormLabel>
                              <FormControl>
                                <Input {...field} />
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
                              <FormLabel className='text-xs'>Price</FormLabel>
                              <FormControl>
                                <Input {...field} />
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
                        >
                          <Trash2 className='size-4' aria-hidden='true' />
                        </Button>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>

              <div className='space-y-6 lg:col-span-4'>
                <Card className='shadow-none'>
                  <CardHeader>
                    <CardTitle className='text-base font-semibold'>
                      Pricing
                    </CardTitle>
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
                          <FormLabel>Compare-at price</FormLabel>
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
                        <FormItem className='flex items-center justify-between space-y-0 rounded-md border p-3'>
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
                      Status & Organization
                    </CardTitle>
                  </CardHeader>
                  <CardContent className='space-y-4'>
                    <FormField
                      control={form.control}
                      name='status'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Status</FormLabel>
                          <Select
                            value={field.value}
                            onValueChange={field.onChange}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value='active'>Active</SelectItem>
                              <SelectItem value='draft'>Draft</SelectItem>
                              <SelectItem value='archived'>Archived</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name='category'
                      render={({ field }) => (
                        <FormItem>
                          <div className='flex items-center justify-between'>
                            <FormLabel>Category</FormLabel>
                            <Button
                              type='button'
                              variant='link'
                              size='sm'
                              className='h-auto p-0 text-xs'
                              onClick={() => setCatDialogOpen(true)}
                            >
                              + New category
                            </Button>
                          </div>
                          <Select
                            value={field.value}
                            onValueChange={field.onChange}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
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
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name='subCategory'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Sub-category</FormLabel>
                          <Select
                            value={field.value ?? 'Desk gear'}
                            onValueChange={field.onChange}
                          >
                            <FormControl>
                              <SelectTrigger aria-label='Sub-category'>
                                <SelectValue placeholder='Select a sub category' />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value='Desk gear'>
                                Desk gear
                              </SelectItem>
                              <SelectItem value='Wireless audio'>
                                Wireless audio
                              </SelectItem>
                              <SelectItem value='Cables & power'>
                                Cables &amp; power
                              </SelectItem>
                              <SelectItem value='Stands & mounts'>
                                Stands &amp; mounts
                              </SelectItem>
                              <SelectItem value='Sleeves & bags'>
                                Sleeves &amp; bags
                              </SelectItem>
                            </SelectContent>
                          </Select>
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
      </Main>
    </>
  )
}
