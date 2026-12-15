import { useState } from 'react'
import { Check } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  type BillingCycle,
  COMPARISON_ROWS,
  type PlanTierId,
  PRICING_PLANS,
} from './pricing-data'
import { PricingBenefits, PricingFaq, PricingHeader } from './pricing-shared'

export function TablePricing() {
  const [cycle, setCycle] = useState<BillingCycle>('monthly')
  const [currentPlan, setCurrentPlan] = useState<PlanTierId>('basic')
  const currentIdx = PRICING_PLANS.findIndex((p) => p.id === currentPlan)

  return (
    <>
      <AppHeader />

      <Main>
        <div className='space-y-8'>
          <PricingHeader
            title='Compare plans'
            subtitle='Side-by-side breakdown of quotas, security, and support.'
            cycle={cycle}
            onCycleChange={setCycle}
          />

          <Card className='min-w-0 overflow-hidden py-0 shadow-none'>
            <CardContent className='px-0'>
              <div className='overflow-x-auto'>
                <Table>
                  <TableHeader>
                    <TableRow className='hover:bg-transparent'>
                      <TableHead className='w-56 ps-6'>Features</TableHead>
                      {PRICING_PLANS.map((plan) => (
                        <TableHead key={plan.id} className='min-w-44'>
                          <div className='flex items-center gap-2 py-2'>
                            <span className='font-semibold'>{plan.name}</span>
                            {plan.id === currentPlan && (
                              <Badge variant='outline'>Current</Badge>
                            )}
                            {plan.popular && plan.id !== currentPlan && (
                              <Badge variant='secondary'>Popular</Badge>
                            )}
                          </div>
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className='ps-6 font-medium'>Price</TableCell>
                      {PRICING_PLANS.map((plan) => (
                        <TableCell key={plan.id}>
                          <div className='font-semibold tabular-nums'>
                            {cycle === 'monthly'
                              ? plan.monthlyPrice
                              : plan.yearlyPrice}
                            /month
                          </div>
                          <div className='text-xs text-muted-foreground'>
                            Billed {cycle}
                          </div>
                        </TableCell>
                      ))}
                    </TableRow>
                    {COMPARISON_ROWS.map((row) => (
                      <TableRow key={row.feature}>
                        <TableCell className='ps-6 font-medium'>
                          {row.feature}
                        </TableCell>
                        <TableCell>{row.basic}</TableCell>
                        <TableCell>{row.pro}</TableCell>
                        <TableCell>{row.enterprise}</TableCell>
                      </TableRow>
                    ))}
                    <TableRow className='hover:bg-transparent'>
                      <TableCell className='ps-6' />
                      {PRICING_PLANS.map((plan, idx) => {
                        const isCurrent = plan.id === currentPlan
                        const isDowngrade = idx < currentIdx
                        return (
                          <TableCell key={plan.id} className='py-4'>
                            <Button
                              type='button'
                              size='sm'
                              variant={isCurrent ? 'outline' : 'default'}
                              disabled={isCurrent}
                              onClick={() => {
                                setCurrentPlan(plan.id)
                                toast.success(
                                  `${isDowngrade ? 'Downgraded' : 'Upgraded'} workspace to ${plan.name}.`
                                )
                              }}
                              className='gap-1.5'
                            >
                              {isCurrent ? (
                                <>
                                  <Check
                                    className='size-3.5'
                                    aria-hidden='true'
                                  />
                                  Current plan
                                </>
                              ) : isDowngrade ? (
                                'Downgrade'
                              ) : (
                                'Upgrade'
                              )}
                            </Button>
                          </TableCell>
                        )
                      })}
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          <PricingBenefits />
          <PricingFaq />
        </div>
      </Main>
    </>
  )
}
