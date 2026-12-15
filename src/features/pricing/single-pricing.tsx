import { useState } from 'react'
import { Check } from 'lucide-react'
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
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'
import { type BillingCycle, PRICING_PLANS } from './pricing-data'
import { PricingBenefits, PricingFaq, PricingHeader } from './pricing-shared'

export function SinglePricing() {
  const [cycle, setCycle] = useState<BillingCycle>('monthly')
  const [upgraded, setUpgraded] = useState(false)
  const proPlan = PRICING_PLANS[1]
  const price = cycle === 'monthly' ? proPlan.monthlyPrice : proPlan.yearlyPrice

  return (
    <>
      <AppHeader />

      <Main>
        <div className='space-y-8'>
          <PricingHeader
            title='Upgrade to Pro'
            subtitle='Unlock full presets, 100 GB storage, and priority team support.'
            cycle={cycle}
            onCycleChange={setCycle}
          />

          <Card className='overflow-hidden py-0 shadow-none'>
            <div className='grid gap-6 md:grid-cols-12'>
              <div className='py-6 md:col-span-7'>
                <CardHeader>
                  <div className='flex items-center gap-2'>
                    <CardTitle className='text-xl'>Pro plan</CardTitle>
                    <Badge variant='secondary'>Recommended</Badge>
                  </div>
                  <CardDescription>{proPlan.description}</CardDescription>
                </CardHeader>
                <CardContent className='pt-4'>
                  <ul className='grid gap-2.5 text-sm sm:grid-cols-2'>
                    {proPlan.features.map((feat) => (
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
              <div className='flex flex-col justify-between border-t bg-muted/20 md:col-span-5 md:border-s md:border-t-0'>
                <CardContent className='pt-6'>
                  <p className='text-xs font-medium text-muted-foreground uppercase'>
                    {cycle} billing
                  </p>
                  <div className='mt-2 flex items-baseline gap-1'>
                    <span className='text-4xl font-bold tabular-nums'>
                      {price}
                    </span>
                    <span className='text-xs text-muted-foreground'>
                      / month
                    </span>
                  </div>
                  <p className='mt-2 text-xs text-muted-foreground'>
                    Includes 14-day risk-free guarantee. Cancel anytime from
                    Settings → Billing.
                  </p>
                </CardContent>
                <CardFooter className='pb-6'>
                  <Button
                    type='button'
                    className='w-full'
                    disabled={upgraded}
                    onClick={() => {
                      setUpgraded(true)
                      toast.success('Upgraded workspace to Pro plan (demo).')
                    }}
                  >
                    {upgraded ? 'Pro plan active' : 'Upgrade to Pro'}
                  </Button>
                </CardFooter>
              </div>
            </div>
          </Card>

          <PricingBenefits />
          <PricingFaq />
        </div>
      </Main>
    </>
  )
}
