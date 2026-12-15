import { useMemo, useState } from 'react'
import { Copy, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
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
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { PageHeader } from '@/components/dashboard/page-header'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { DataState } from '@/components/data-state'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import { type CampaignStage, INITIAL_CAMPAIGNS } from './affiliate-data'

export function AffiliateCampaigns() {
  const [campaigns, setCampaigns] = useState(INITIAL_CAMPAIGNS)
  const [stage, setStage] = useState<'all' | CampaignStage>('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [sortBy, setSortBy] = useState<'brand' | 'cookie' | 'epc'>('epc')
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
    return campaigns
      .filter((c) => {
        const matchesStage = stage === 'all' || c.stage === stage
        const matchesCategory =
          categoryFilter === 'all' || c.category === categoryFilter
        const matchesQuery =
          !q ||
          c.brand.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q)
        return matchesStage && matchesCategory && matchesQuery
      })
      .sort((a, b) => {
        if (sortBy === 'brand') return a.brand.localeCompare(b.brand)
        if (sortBy === 'cookie') return b.cookieDays - a.cookieDays
        const numA = Number(a.epc.replace(/[^0-9.]/g, '')) || 0
        const numB = Number(b.epc.replace(/[^0-9.]/g, '')) || 0
        return numB - numA
      })
  }, [campaigns, stage, categoryFilter, sortBy, query])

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
        <PageHeader
          title='Affiliate Campaigns'
          description='Browse partner offers, manage joined brands, or request private terms.'
          actions={
            <Button
              type='button'
              onClick={() => setRequestOpen(true)}
              className='h-9 gap-1.5'
            >
              <Plus className='size-4' aria-hidden='true' />
              Request brand
            </Button>
          }
        />

        <div className='flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between'>
          <Tabs
            value={stage}
            onValueChange={(v) => setStage(v as 'all' | CampaignStage)}
          >
            <TabsList className='w-full justify-start overflow-x-auto sm:w-auto'>
              <TabsTrigger value='all'>All ({counts.all})</TabsTrigger>
              <TabsTrigger value='joined'>Joined ({counts.joined})</TabsTrigger>
              <TabsTrigger value='marketplace'>
                Marketplace ({counts.marketplace})
              </TabsTrigger>
              <TabsTrigger value='pending'>
                Pending ({counts.pending})
              </TabsTrigger>
              <TabsTrigger value='paused'>Paused ({counts.paused})</TabsTrigger>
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
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger
                aria-label='Filter campaign category'
                className='h-9 w-36'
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
            <Select
              value={sortBy}
              onValueChange={(v) => setSortBy(v as 'brand' | 'cookie' | 'epc')}
            >
              <SelectTrigger aria-label='Sort campaigns' className='h-9 w-32'>
                <SelectValue placeholder='Sort by' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='epc'>Highest EPC</SelectItem>
                <SelectItem value='cookie'>Longest Cookie</SelectItem>
                <SelectItem value='brand'>Brand A–Z</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <Card className='shadow-none'>
            <CardContent className='pt-6'>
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
            </CardContent>
          </Card>
        ) : (
          <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
            {filtered.map((item) => (
              <Card
                key={item.id}
                className='flex flex-col justify-between shadow-none'
              >
                <CardHeader className='space-y-1.5'>
                  <div className='flex items-center justify-between gap-2'>
                    <Badge variant='secondary'>{item.category}</Badge>
                    <StatusBadge
                      label={item.stage}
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
                  <CardTitle className='text-base font-semibold'>
                    {item.brand}
                  </CardTitle>
                  <CardDescription className='text-xs'>
                    Commission: {item.commission}
                  </CardDescription>
                </CardHeader>
                <CardContent className='grid grid-cols-2 gap-2 text-xs'>
                  <div className='rounded-md border p-2.5'>
                    <span className='text-muted-foreground'>Cookie window</span>
                    <div className='mt-0.5 font-semibold tabular-nums'>
                      {item.cookieDays} days
                    </div>
                  </div>
                  <div className='rounded-md border p-2.5'>
                    <span className='text-muted-foreground'>Avg. EPC</span>
                    <div className='mt-0.5 font-semibold tabular-nums'>
                      {item.epc}
                    </div>
                  </div>
                </CardContent>
                <CardFooter className='gap-2'>
                  <Button
                    type='button'
                    size='sm'
                    variant='outline'
                    onClick={() => setDetailCampaign(item)}
                  >
                    Details
                  </Button>
                  {item.stage === 'joined' ? (
                    <Button
                      type='button'
                      size='sm'
                      variant='outline'
                      className='flex-1'
                      onClick={() => updateStage(item.id, 'paused', item.brand)}
                    >
                      Pause campaign
                    </Button>
                  ) : (
                    <Button
                      type='button'
                      size='sm'
                      className='flex-1'
                      onClick={() => updateStage(item.id, 'joined', item.brand)}
                    >
                      {item.stage === 'paused'
                        ? 'Resume campaign'
                        : 'Join campaign'}
                    </Button>
                  )}
                </CardFooter>
              </Card>
            ))}
          </div>
        )}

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
                <div className='flex items-center justify-between gap-2 rounded-md border p-2.5'>
                  <span className='text-muted-foreground'>Landing URL</span>
                  <Button
                    type='button'
                    variant='ghost'
                    size='sm'
                    className='h-7 gap-1.5 font-mono text-[11px]'
                    onClick={async () => {
                      const landingUrl = `https://partner.volum.dev/${detailCampaign.id.toLowerCase()}`
                      try {
                        await navigator.clipboard?.writeText(landingUrl)
                      } catch {
                        // Clipboard fallback handled by toast notice
                      }
                      toast.success(`Copied ${landingUrl} to clipboard.`)
                    }}
                  >
                    https://partner.volum.dev/{detailCampaign.id.toLowerCase()}
                    <Copy className='size-3' aria-hidden='true' />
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
              <DialogTitle>Request partner brand</DialogTitle>
              <DialogDescription className='sr-only'>
                Submit a new merchant brand request to the affiliate queue.
              </DialogDescription>
            </DialogHeader>
            <form
              className='space-y-4'
              onSubmit={(e) => {
                e.preventDefault()
                if (!brandName.trim()) return
                setCampaigns((prev) => [
                  {
                    id: `CMP-${prev.length + 10}`,
                    brand: brandName.trim(),
                    category: categoryName.trim() || 'General',
                    commission: '15% Pending',
                    cookieDays: 30,
                    epc: '—',
                    stage: 'pending',
                  },
                  ...prev,
                ])
                setBrandName('')
                setRequestOpen(false)
                toast.success('Submitted brand partnership request (demo).')
              }}
            >
              <div className='space-y-3'>
                <div className='space-y-1.5'>
                  <Label htmlFor='brand-name'>Brand / Merchant name</Label>
                  <Input
                    id='brand-name'
                    value={brandName}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder='Keychron Hardware'
                    required
                  />
                </div>
                <div className='space-y-1.5'>
                  <Label htmlFor='brand-cat'>Category</Label>
                  <Input
                    id='brand-cat'
                    value={categoryName}
                    onChange={(e) => setCategoryName(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  type='button'
                  variant='outline'
                  onClick={() => setRequestOpen(false)}
                >
                  Cancel
                </Button>
                <Button type='submit' disabled={!brandName.trim()}>
                  Submit request
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </Main>
    </>
  )
}
