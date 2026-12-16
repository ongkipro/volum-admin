import { useMemo, useState } from 'react'
import { Copy, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { getDisplayNameInitials } from '@/lib/utils'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DataState } from '@/components/data-state'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import { type CampaignStage, INITIAL_CAMPAIGNS } from './affiliate-data'

function sparkToPath(points: number[]): string {
  const min = Math.min(...points)
  const max = Math.max(...points)
  const span = Math.max(1, max - min)
  return points
    .map((val, idx) => {
      const x = Math.round((idx / Math.max(1, points.length - 1)) * 72 + 2)
      const y = Math.round(24 - ((val - min) / span) * 18)
      return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`
    })
    .join(' ')
}

export function AffiliateCampaigns() {
  const [campaigns, setCampaigns] = useState(INITIAL_CAMPAIGNS)
  const [stage, setStage] = useState<'all' | CampaignStage>('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [requestOpen, setRequestOpen] = useState(false)
  const [detailCampaign, setDetailCampaign] = useState<
    (typeof INITIAL_CAMPAIGNS)[number] | null
  >(null)
  const [brandName, setBrandName] = useState('')
  const [categoryName, setCategoryName] = useState('SaaS')

  const categories = useMemo(
    () => Array.from(new Set(campaigns.map((c) => c.category))),
    [campaigns]
  )

  const counts = useMemo(
    () => ({
      all: campaigns.length,
      joined: campaigns.filter((c) => c.stage === 'joined').length,
      marketplace: campaigns.filter((c) => c.stage === 'marketplace').length,
      pending: campaigns.filter((c) => c.stage === 'pending').length,
      paused: campaigns.filter((c) => c.stage === 'paused').length,
    }),
    [campaigns]
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return campaigns.filter((c) => {
      const matchesStage = stage === 'all' || c.stage === stage
      const matchesCategory =
        categoryFilter === 'all' || c.category === categoryFilter
      const matchesQuery =
        !q ||
        c.brand.toLowerCase().includes(q) ||
        c.tagline.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
      return matchesStage && matchesCategory && matchesQuery
    })
  }, [campaigns, stage, categoryFilter, query])

  const updateStage = (id: string, nextStage: CampaignStage, label: string) => {
    setCampaigns((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, stage: nextStage } : item
      )
    )
    toast.success(`${label} moved to ${nextStage}.`)
  }

  return (
    <>
      <AppHeader />

      <Main className='space-y-4'>
        <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
          <div>
            <h1 className='text-2xl font-bold tracking-tight'>Campaigns</h1>
            <p className='text-xs text-muted-foreground'>
              Join brand programs and see what each partner offer earns you.
            </p>
          </div>
          <Button
            type='button'
            variant='outline'
            onClick={() => setRequestOpen(true)}
            className='h-9 gap-1.5 self-start sm:self-auto'
          >
            <Plus className='size-4' aria-hidden='true' />
            Request a brand
          </Button>
        </div>

        <Card className='py-0 shadow-none'>
          <div className='grid divide-y sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4'>
            <div className='space-y-1 p-4'>
              <div className='text-xs text-muted-foreground'>
                Joined campaigns
              </div>
              <div className='text-2xl font-bold tabular-nums'>
                {counts.joined}{' '}
                <span className='text-base font-normal text-muted-foreground'>
                  / {counts.all}
                </span>
              </div>
              <div className='text-xs text-muted-foreground'>
                {counts.joined} with active links
              </div>
            </div>
            <div className='space-y-1 p-4'>
              <div className='text-xs text-muted-foreground'>
                Commission this month
              </div>
              <div className='text-2xl font-bold tabular-nums'>$10,150</div>
              <div className='text-xs font-medium text-emerald-600 dark:text-emerald-400'>
                +35.1% vs same days last month
              </div>
            </div>
            <div className='space-y-1 p-4'>
              <div className='text-xs text-muted-foreground'>Best EPC</div>
              <div className='text-2xl font-bold tabular-nums'>$3.40</div>
              <div className='text-xs text-muted-foreground'>
                Top SaaS monitoring offer
              </div>
            </div>
            <div className='space-y-1 p-4'>
              <div className='text-xs text-muted-foreground'>
                Available to join
              </div>
              <div className='text-2xl font-bold tabular-nums'>
                {counts.marketplace}
              </div>
              <div className='text-xs text-muted-foreground'>
                Up to 25% recurring commission
              </div>
            </div>
          </div>
        </Card>

        <Card className='min-w-0 shadow-none'>
          <CardHeader className='min-w-0 space-y-4'>
            <div className='min-w-0'>
              <CardTitle className='text-base font-semibold'>
                Campaigns
              </CardTitle>
              <CardDescription className='text-xs'>
                Brands you promote and programs open to new partners.
              </CardDescription>
            </div>
            <div className='flex min-w-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between'>
              <Tabs
                className='max-w-full min-w-0'
                value={stage}
                onValueChange={(v) => setStage(v as 'all' | CampaignStage)}
              >
                <TabsList className='w-full max-w-full justify-start overflow-x-auto sm:w-auto'>
                  <TabsTrigger value='all' className='text-xs'>
                    All {counts.all}
                  </TabsTrigger>
                  <TabsTrigger value='joined' className='text-xs'>
                    Joined {counts.joined}
                  </TabsTrigger>
                  <TabsTrigger value='marketplace' className='text-xs'>
                    Marketplace {counts.marketplace}
                  </TabsTrigger>
                  <TabsTrigger value='pending' className='text-xs'>
                    Pending {counts.pending}
                  </TabsTrigger>
                  <TabsTrigger value='paused' className='text-xs'>
                    Paused {counts.paused}
                  </TabsTrigger>
                </TabsList>
              </Tabs>

              <div className='flex flex-wrap items-center gap-2'>
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder='Search brands or products...'
                  aria-label='Search affiliate campaigns'
                  className='h-9 w-full sm:w-56'
                />
                <Select
                  value={categoryFilter}
                  onValueChange={setCategoryFilter}
                >
                  <SelectTrigger
                    aria-label='Filter campaign category'
                    className='h-9 w-full sm:w-40'
                  >
                    <SelectValue placeholder='All categories' />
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
            </div>
          </CardHeader>

          <CardContent>
            {filtered.length === 0 ? (
              <DataState
                variant='filtered-empty'
                title='No matching campaigns'
                description='Try switching tabs or clearing your campaign search filter.'
                actionLabel='Show all'
                onAction={() => {
                  setStage('all')
                  setCategoryFilter('all')
                  setQuery('')
                }}
              />
            ) : (
              <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
                {filtered.map((item) => (
                  <Card
                    key={item.id}
                    className='flex min-w-0 flex-col justify-between shadow-none'
                  >
                    <CardContent className='flex h-full flex-col justify-between space-y-4 pt-5'>
                      <div className='space-y-3'>
                        <div className='flex items-start justify-between gap-2'>
                          <div className='flex min-w-0 items-center gap-2.5'>
                            <div className='flex size-9 shrink-0 items-center justify-center rounded-md border bg-muted/50 text-xs font-semibold'>
                              {getDisplayNameInitials(item.brand)}
                            </div>
                            <div className='min-w-0'>
                              <div className='truncate text-sm font-semibold'>
                                {item.brand}
                              </div>
                              <div className='truncate text-xs text-muted-foreground'>
                                {item.tagline} · {item.category}
                              </div>
                            </div>
                          </div>
                          <StatusBadge
                            label={
                              item.stage.charAt(0).toUpperCase() +
                              item.stage.slice(1)
                            }
                            tone={
                              item.stage === 'joined'
                                ? 'success'
                                : item.stage === 'marketplace'
                                  ? 'processing'
                                  : item.stage === 'pending'
                                    ? 'warning'
                                    : 'neutral'
                            }
                          />
                        </div>

                        <div className='flex flex-wrap items-center gap-1.5'>
                          <Badge variant='secondary' className='font-medium'>
                            {item.commission}
                          </Badge>
                          <Badge variant='outline' className='font-normal'>
                            {item.cookieDays}-day cookie
                          </Badge>
                          {item.recurring && (
                            <Badge variant='outline' className='font-normal'>
                              Recurring
                            </Badge>
                          )}
                        </div>

                        <div className='flex items-end justify-between gap-2'>
                          <div>
                            <div className='text-xs text-muted-foreground'>
                              Commission, all time
                            </div>
                            <div className='text-2xl font-bold tracking-tight tabular-nums'>
                              $
                              {item.allTimeCommission.toLocaleString('en-US', {
                                minimumFractionDigits: 2,
                              })}
                            </div>
                          </div>
                          <svg
                            viewBox='0 0 76 28'
                            aria-hidden='true'
                            className='h-7 w-20 shrink-0'
                          >
                            <path
                              d={sparkToPath(item.spark)}
                              fill='none'
                              stroke='var(--foreground)'
                              strokeWidth='1.75'
                              strokeLinecap='round'
                              strokeLinejoin='round'
                            />
                          </svg>
                        </div>

                        <div className='grid grid-cols-4 divide-x rounded-lg border text-center'>
                          <div className='p-2'>
                            <div className='text-xs text-muted-foreground'>
                              Clicks
                            </div>
                            <div className='mt-0.5 text-xs font-semibold tabular-nums'>
                              {item.clicks.toLocaleString('en-US')}
                            </div>
                          </div>
                          <div className='p-2'>
                            <div className='text-xs text-muted-foreground'>
                              Sales
                            </div>
                            <div className='mt-0.5 text-xs font-semibold tabular-nums'>
                              {item.sales}
                            </div>
                          </div>
                          <div className='p-2'>
                            <div className='text-xs text-muted-foreground'>
                              CR
                            </div>
                            <div className='mt-0.5 text-xs font-semibold tabular-nums'>
                              {item.cr}
                            </div>
                          </div>
                          <div className='p-2'>
                            <div className='text-xs text-muted-foreground'>
                              EPC
                            </div>
                            <div className='mt-0.5 text-xs font-semibold tabular-nums'>
                              {item.epc}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className='flex items-center gap-2'>
                        <Button
                          type='button'
                          size='sm'
                          variant='outline'
                          className='h-8 flex-1'
                          onClick={() => setDetailCampaign(item)}
                        >
                          Details
                        </Button>
                        {item.stage === 'joined' ? (
                          <Button
                            type='button'
                            size='sm'
                            variant='default'
                            className='h-8 flex-1'
                            onClick={() =>
                              updateStage(item.id, 'paused', item.brand)
                            }
                          >
                            Pause campaign
                          </Button>
                        ) : (
                          <Button
                            type='button'
                            size='sm'
                            className='h-8 flex-1'
                            onClick={() =>
                              updateStage(item.id, 'joined', item.brand)
                            }
                          >
                            {item.stage === 'paused'
                              ? 'Resume campaign'
                              : 'Join campaign'}
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Dialog
          open={Boolean(detailCampaign)}
          onOpenChange={() => setDetailCampaign(null)}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{detailCampaign?.brand}</DialogTitle>
              <DialogDescription>
                Partner program terms, creative kit availability, and referral
                landing URL.
              </DialogDescription>
            </DialogHeader>
            {detailCampaign && (
              <div className='space-y-3 text-xs'>
                <div className='flex justify-between rounded-md border p-2.5'>
                  <span className='text-muted-foreground'>Commission rate</span>
                  <span className='font-semibold'>
                    {detailCampaign.commission}
                  </span>
                </div>
                <div className='flex justify-between rounded-md border p-2.5'>
                  <span className='text-muted-foreground'>
                    Attribution cookie
                  </span>
                  <span className='font-semibold tabular-nums'>
                    {detailCampaign.cookieDays} days
                  </span>
                </div>
                <div className='flex items-center justify-between gap-2 rounded-md border bg-muted/40 p-2.5'>
                  <code className='truncate'>
                    https://go.volum.dev/brand/{detailCampaign.id.toLowerCase()}
                  </code>
                  <Button
                    type='button'
                    size='sm'
                    variant='outline'
                    className='h-8 gap-1'
                    onClick={async () => {
                      await navigator.clipboard?.writeText(
                        `https://go.volum.dev/brand/${detailCampaign.id.toLowerCase()}`
                      )
                      toast.success(
                        `Copied landing link for ${detailCampaign.brand}.`
                      )
                    }}
                  >
                    <Copy className='size-3.5' aria-hidden='true' />
                    Copy
                  </Button>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setDetailCampaign(null)}
              >
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={requestOpen} onOpenChange={setRequestOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Request brand invitation</DialogTitle>
              <DialogDescription>
                Propose a new merchant partnership or private commission tier.
              </DialogDescription>
            </DialogHeader>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                const clean = brandName.trim()
                if (!clean) return
                setCampaigns((prev) => [
                  {
                    id: `CMP-${prev.length + 10}`,
                    brand: clean,
                    tagline: 'Partner onboarding request',
                    category: categoryName,
                    commission: '15% RevShare',
                    cookieDays: 30,
                    epc: '$1.50',
                    clicks: 0,
                    sales: 0,
                    cr: '0.0%',
                    allTimeCommission: 0,
                    spark: [10, 12, 14, 15, 16, 18, 19, 20],
                    stage: 'pending',
                  },
                  ...prev,
                ])
                setBrandName('')
                setRequestOpen(false)
                toast.success(`Submitted partnership request for ${clean}.`)
              }}
              className='space-y-4'
            >
              <div className='space-y-1.5'>
                <Label htmlFor='aff-brand-name'>Brand name</Label>
                <Input
                  id='aff-brand-name'
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder='Peak Design Accessories'
                  required
                />
              </div>
              <div className='space-y-1.5'>
                <Label htmlFor='aff-brand-cat'>Category</Label>
                <Input
                  id='aff-brand-cat'
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                />
              </div>
              <DialogFooter>
                <Button
                  type='button'
                  variant='outline'
                  onClick={() => setRequestOpen(false)}
                >
                  Cancel
                </Button>
                <Button type='submit'>Submit request</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}
