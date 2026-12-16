import { useState } from 'react'
import { PackageCheck, RefreshCw, ShoppingBag, Star } from 'lucide-react'
import {
  Area,
  AreaChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { BarList } from '@/components/dashboard/bar-list'
import { ChartCard } from '@/components/dashboard/chart-card'
import { KpiCard } from '@/components/dashboard/kpi-card'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import { ECOM_PROMO_CODES, ECOM_WIDGET_FUNNEL } from './widgets-data'
import { WidgetsHeader } from './widgets-header'

const REV_SPARK = [
  { d: 'Mon', v: 4200 },
  { d: 'Tue', v: 5100 },
  { d: 'Wed', v: 4800 },
  { d: 'Thu', v: 6300 },
  { d: 'Fri', v: 7100 },
  { d: 'Sat', v: 6800 },
]

const CART_REASONS = [
  { name: 'Shipping cost', value: 44, fill: 'var(--chart-1)' },
  { name: 'Comparison browsing', value: 31, fill: 'var(--chart-2)' },
  { name: 'Payment declined', value: 15, fill: 'var(--chart-3)' },
  { name: 'Account friction', value: 10, fill: 'var(--chart-4)' },
]

export function EcommerceWidgetsGallery() {
  const [stockItems, setStockItems] = useState([
    { sku: 'VLM-WRK-204', name: 'Aluminum Laptop Stand', stock: 8 },
    { sku: 'VLM-LGT-515', name: 'Asymmetric Monitor Light', stock: 6 },
    { sku: 'VLM-PAD-805', name: 'Wool Felt Desk Mat', stock: 4 },
  ])

  return (
    <>
      <AppHeader />
      <Main className='space-y-4'>
        <WidgetsHeader active='ecommerce' />

        <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-4'>
          <KpiCard
            title='Net Checkout Revenue'
            value='$34,300'
            delta='+19.4% trailing 7 days'
            deltaTone='positive'
            icon={<ShoppingBag className='size-4' />}
          >
            <ResponsiveContainer width='100%' height={68}>
              <AreaChart data={REV_SPARK}>
                <Area
                  isAnimationActive={false}
                  type='monotone'
                  dataKey='v'
                  stroke='var(--primary)'
                  fill='var(--primary)'
                  fillOpacity={0.2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </KpiCard>

          <Card className='shadow-none'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Same-Day Dispatch SLA
              </CardTitle>
              <PackageCheck
                className='size-4 text-muted-foreground'
                aria-hidden='true'
              />
            </CardHeader>
            <CardContent className='space-y-2'>
              <div className='text-2xl font-bold tabular-nums'>96.4%</div>
              <Progress value={96} className='h-2' />
              <p className='text-xs text-muted-foreground'>
                214 of 222 orders shipped under 4h
              </p>
            </CardContent>
          </Card>

          <Card className='shadow-none'>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                Average Rating
              </CardTitle>
              <Star
                className='size-4 fill-amber-500 text-amber-500'
                aria-hidden='true'
              />
            </CardHeader>
            <CardContent className='space-y-2'>
              <div className='text-2xl font-bold tabular-nums'>4.84 / 5</div>
              <Progress value={Math.round((4.84 / 5) * 100)} className='h-2' />
              <p className='text-xs text-muted-foreground'>
                1,940 verified post-delivery ratings
              </p>
            </CardContent>
          </Card>

          <KpiCard
            title='Repeat Order Share'
            value='41.2%'
            delta='+3.8 pts MoM retention'
            deltaTone='positive'
            icon={<RefreshCw className='size-4' />}
          />
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <Card className='min-w-0 shadow-none lg:col-span-5'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Conversion Funnel
              </CardTitle>
            </CardHeader>
            <CardContent>
              <BarList items={ECOM_WIDGET_FUNNEL} />
            </CardContent>
          </Card>

          <div className='min-w-0 lg:col-span-7'>
            <ChartCard
              title='Cart Abandonment Drivers'
              description='Exit-intent classification across incomplete checkouts'
              caption='Donut chart breaking down cart abandonment reasons'
            >
              <div className='flex flex-col items-center gap-4 sm:flex-row'>
                <div className='h-[180px] w-full max-w-[190px]'>
                  <ResponsiveContainer width='100%' height={180}>
                    <PieChart>
                      <Pie
                        isAnimationActive={false}
                        data={CART_REASONS}
                        dataKey='value'
                        nameKey='name'
                        innerRadius={48}
                        outerRadius={74}
                        paddingAngle={3}
                      >
                        {CART_REASONS.map((c) => (
                          <Cell key={c.name} fill={c.fill} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--popover)',
                          borderColor: 'var(--border)',
                          borderRadius: 'var(--radius)',
                          color: 'var(--popover-foreground)',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <ul className='w-full space-y-2 text-xs'>
                  {CART_REASONS.map((c) => (
                    <li
                      key={c.name}
                      className='flex items-center justify-between gap-2'
                    >
                      <span className='flex items-center gap-2 text-muted-foreground'>
                        <span
                          className='size-2.5 rounded-full'
                          style={{ backgroundColor: c.fill }}
                          aria-hidden='true'
                        />
                        {c.name}
                      </span>
                      <span className='font-medium tabular-nums'>
                        {c.value}%
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </ChartCard>
          </div>
        </div>

        <div className='grid gap-4 lg:grid-cols-12'>
          <Card className='min-w-0 shadow-none lg:col-span-6'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Low Stock Alert Queue
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-2.5'>
              {stockItems.map((item) => (
                <div
                  key={item.sku}
                  className='flex items-center justify-between gap-2 rounded-md border p-3 text-xs'
                >
                  <div className='min-w-0'>
                    <div className='font-semibold'>{item.name}</div>
                    <div className='text-muted-foreground'>{item.sku}</div>
                  </div>
                  <div className='flex shrink-0 items-center gap-2'>
                    <StatusBadge
                      label={`${item.stock} left`}
                      tone={item.stock <= 10 ? 'warning' : 'success'}
                    />
                    <Button
                      type='button'
                      size='sm'
                      variant='outline'
                      aria-label={`Restock 25 units for ${item.name}`}
                      className='h-8 gap-1'
                      onClick={() => {
                        setStockItems((prev) =>
                          prev.map((row) =>
                            row.sku === item.sku
                              ? { ...row, stock: row.stock + 25 }
                              : row
                          )
                        )
                        toast.success(`Restocked +25 units for ${item.sku}.`)
                      }}
                    >
                      <RefreshCw className='size-3' aria-hidden='true' />
                      +25 PO
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className='min-w-0 shadow-none lg:col-span-6'>
            <CardHeader>
              <CardTitle className='text-base font-semibold'>
                Promo Code Leaderboard
              </CardTitle>
            </CardHeader>
            <CardContent className='px-0'>
              <div className='overflow-x-auto'>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className='ps-6'>Code</TableHead>
                      <TableHead>Discount</TableHead>
                      <TableHead className='text-end'>Uses</TableHead>
                      <TableHead className='pe-6 text-end'>Revenue</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {ECOM_PROMO_CODES.map((p) => (
                      <TableRow key={p.code}>
                        <TableCell className='ps-6 font-semibold'>
                          <span className='font-mono text-xs'>{p.code}</span>
                        </TableCell>
                        <TableCell>{p.avgOff}</TableCell>
                        <TableCell className='text-end tabular-nums'>
                          {p.uses}
                        </TableCell>
                        <TableCell className='pe-6 text-end font-semibold tabular-nums'>
                          {p.revenue}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      </Main>
    </>
  )
}
