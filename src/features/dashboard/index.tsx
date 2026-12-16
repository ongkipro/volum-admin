import { useState } from 'react'
import { Download } from 'lucide-react'
import { type DateRange } from 'react-day-picker'
import { toast } from 'sonner'
import { downloadRawCsv } from '@/lib/csv'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DateRangePicker } from '@/components/dashboard/date-range-picker'
import { PageHeader } from '@/components/dashboard/page-header'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import { ActivityMinutesCard } from './components/activity-minutes-card'
import { Analytics } from './components/analytics'
import { LatestPaymentsCard } from './components/latest-payments-card'
import { buildOverviewCsv } from './components/overview-data'
import { PaymentMethodCard } from './components/payment-method-card'
import { QuickChatCard } from './components/quick-chat-card'
import { RevenueSparkCard } from './components/revenue-spark-card'
import { SubscriptionsCard } from './components/subscriptions-card'
import { TeamMembersCard } from './components/team-members-card'

export function Dashboard() {
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined)

  const handleDownloadOverview = () => {
    downloadRawCsv('volum-admin-overview-demo.csv', buildOverviewCsv())
    toast.success('Exported demo overview report (CSV).')
  }

  return (
    <>
      <AppHeader />

      <Main>
        <PageHeader
          title='Dashboard'
          actions={
            <>
              <DateRangePicker
                value={dateRange}
                onChange={(range) => {
                  setDateRange(range)
                  if (range?.from) {
                    toast.info('Applied workspace reporting window (demo).')
                  }
                }}
              />
              <Button
                type='button'
                onClick={handleDownloadOverview}
                className='h-9 gap-2'
              >
                <Download className='size-4' aria-hidden='true' />
                Export
              </Button>
            </>
          }
        />

        <Tabs defaultValue='overview' className='space-y-4'>
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <TabsList>
              <TabsTrigger value='overview' className='h-8'>
                Overview
              </TabsTrigger>
              <TabsTrigger value='analytics' className='h-8'>
                Analytics
              </TabsTrigger>
            </TabsList>
            {dateRange?.from && (
              <div className='flex items-center gap-1.5'>
                <Badge variant='secondary' className='text-xs'>
                  Filtered: {dateRange.from.toLocaleDateString('en-US')}
                  {dateRange.to
                    ? ` – ${dateRange.to.toLocaleDateString('en-US')}`
                    : ''}
                </Badge>
                <Button
                  type='button'
                  variant='ghost'
                  size='sm'
                  className='h-8 px-2 text-xs'
                  onClick={() => setDateRange(undefined)}
                >
                  Clear
                </Button>
              </div>
            )}
          </div>

          <TabsContent value='overview' className='space-y-4'>
            <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
              <div className='min-w-0'>
                <TeamMembersCard />
              </div>
              <div className='min-w-0'>
                <SubscriptionsCard />
              </div>
              <div className='min-w-0 md:col-span-2 xl:col-span-1'>
                <RevenueSparkCard />
              </div>
            </div>

            <div className='grid gap-4 lg:grid-cols-12'>
              <div className='min-w-0 lg:col-span-4'>
                <QuickChatCard />
              </div>
              <div className='min-w-0 lg:col-span-8'>
                <ActivityMinutesCard />
              </div>
            </div>

            <div className='grid gap-4 lg:grid-cols-12'>
              <div className='min-w-0 lg:col-span-8'>
                <LatestPaymentsCard
                  dateRange={dateRange}
                  onClearDateRange={() => setDateRange(undefined)}
                />
              </div>
              <div className='min-w-0 lg:col-span-4'>
                <PaymentMethodCard />
              </div>
            </div>
          </TabsContent>

          <TabsContent value='analytics' className='space-y-4'>
            <Analytics />
          </TabsContent>
        </Tabs>
      </Main>
    </>
  )
}
