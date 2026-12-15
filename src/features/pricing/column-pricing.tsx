import { useState } from 'react'
import { Check } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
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
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import {
  type BillingCycle,
  type PlanTierId,
  PRICING_PLANS,
} from './pricing-data'
import { PricingBenefits, PricingFaq, PricingHeader } from './pricing-shared'

export function ColumnPricing() {
  const [cycle, setCycle] = useState<BillingCycle>('monthly')
  const [currentPlan, setCurrentPlan] = useState<PlanTierId>('basic')

  const currentIdx = PRICING_PLANS.findIndex((p) => p.id === currentPlan)

  return (
    <>
      <AppHeader />

      <Main>
        <div className='space-y-8'>
          <PricingHeader
            title='Choose your plan'
            subtitle='Transparent pricing built to scale with your workspace.'
            cycle={cycle}
            onCycleChange={setCycle}
          />

          <div className='grid gap-4 lg:grid-cols-3'>
            {PRICING_PLANS.map((plan, idx) => {
              const isCurrent = plan.id === currentPlan
              const isDowngrade = idx < currentIdx
              const actionLabel = isDowngrade
                ? `Downgrade to ${plan.name}`
                : `Upgrade to ${plan.name}`
              const price =
                cycle === 'monthly' ? plan.monthlyPrice : plan.yearlyPrice

              return (
                <Card
                  key={plan.id}
                  className={cn(
                    'flex flex-col justify-between shadow-none',
                    plan.popular && 'border-primary'
                  )}
                >
                  <div>
                    <CardHeader className='space-y-1.5'>
                      <div className='flex items-center justify-between gap-2'>
                        <CardTitle className='text-lg'>{plan.name}</CardTitle>
                        {plan.popular && (
                          <Badge variant='default'>Popular</Badge>
                        )}
                      </div>
                      <CardDescription className='text-xs'>
                        {plan.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className='space-y-4'>
                      <div className='flex items-baseline gap-1'>
                        <span className='text-3xl font-bold tabular-nums'>
                          {price}
                        </span>
                        <span className='text-xs text-muted-foreground'>
                          / month{cycle === 'yearly' ? ', billed yearly' : ''}
                        </span>
                      </div>
                      <ul className='space-y-2 text-sm'>
                        {plan.features.map((feat) => (
                          <li key={feat} className='flex items-center gap-2'>
                            <Check
                              className='size-4 shrink-0 text-primary'
                              aria-hidden='true'
                            />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </div>
                  <CardFooter>
                    <Button
                      type='button'
                      className='w-full'
                      variant={isCurrent ? 'outline' : 'default'}
                      disabled={isCurrent}
                      onClick={() => {
                        setCurrentPlan(plan.id)
                        toast.success(`Switched active plan to ${plan.name}.`)
                      }}
                    >
                      {isCurrent ? (
                        <>
                          <Check className='size-4' aria-hidden='true' />
                          Current plan
                        </>
                      ) : (
                        actionLabel
                      )}
                    </Button>
                  </CardFooter>
                </Card>
              )
            })}
          </div>

          <PricingBenefits />
          <PricingFaq />
        </div>
      </Main>
    </>
  )
}
