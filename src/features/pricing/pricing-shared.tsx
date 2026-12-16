import { ChevronDown, ShieldCheck, Unlock, Users } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { type BillingCycle } from './pricing-data'

const BENEFITS = [
  {
    title: 'Built for teams',
    desc: 'Shared workspaces, granular roles, and predictable permission boundaries.',
    icon: Users,
  },
  {
    title: 'Secure by default',
    desc: 'Encrypted credentials in transit and at rest with scoped API tokens.',
    icon: ShieldCheck,
  },
  {
    title: 'No lock-in',
    desc: 'Upgrade, downgrade, or export your data cleanly whenever you choose.',
    icon: Unlock,
  },
]

const FAQS = [
  {
    q: 'What payment methods do you accept?',
    a: 'All major credit cards, PayPal, Apple Pay, and annual wire transfers for Enterprise plans.',
  },
  {
    q: 'How does yearly billing work?',
    a: 'Annual plans are billed once per year at a 20% discount compared to monthly billing.',
  },
  {
    q: 'Can I change or cancel my plan at any time?',
    a: 'Yes. Plan upgrades take effect immediately and downgrades apply at the end of the current cycle.',
  },
  {
    q: 'Do you offer a free trial?',
    a: 'Every new workspace receives a 14-day Pro preview without requiring a credit card upfront.',
  },
  {
    q: 'What happens if I reach my storage limit?',
    a: 'Existing files remain accessible; you can upgrade your tier or archive older exports at any time.',
  },
  {
    q: 'Do you offer refunds?',
    a: 'Full refunds are available within 14 days of initial purchase if the plan does not fit your workflow.',
  },
]

export function PricingHeader({
  title,
  subtitle,
  cycle,
  onCycleChange,
}: {
  title: string
  subtitle: string
  cycle: BillingCycle
  onCycleChange: (cycle: BillingCycle) => void
}) {
  return (
    <div className='mb-6 flex flex-wrap items-end justify-between gap-4'>
      <div className='space-y-1'>
        <h1 className='text-2xl font-bold tracking-[-0.02em]'>{title}</h1>
        <p className='text-sm text-muted-foreground'>{subtitle}</p>
      </div>
      <Tabs
        value={cycle}
        onValueChange={(v) => onCycleChange(v as BillingCycle)}
      >
        <TabsList>
          <TabsTrigger value='monthly' className='h-8'>
            Monthly
          </TabsTrigger>
          <TabsTrigger value='yearly' className='h-8 gap-1.5'>
            Yearly
            <Badge variant='secondary' className='px-1.5 py-0 text-xs'>
              -20%
            </Badge>
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  )
}

export function PricingBenefits() {
  return (
    <section className='space-y-3'>
      <h2 className='text-lg font-semibold'>Why teams choose us</h2>
      <div className='grid gap-4 md:grid-cols-3'>
        {BENEFITS.map((item) => {
          const Icon = item.icon
          return (
            <Card key={item.title} className='gap-2 shadow-none'>
              <CardHeader className='flex flex-row items-center gap-2.5 space-y-0 pb-0'>
                <div className='flex size-8 items-center justify-center rounded-md border bg-muted/40'>
                  <Icon className='size-4' aria-hidden='true' />
                </div>
                <CardTitle className='text-base font-semibold'>
                  {item.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className='text-xs leading-relaxed'>
                  {item.desc}
                </CardDescription>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </section>
  )
}

export function PricingFaq() {
  return (
    <Card className='gap-4 shadow-none'>
      <CardHeader className='pb-0'>
        <CardTitle className='text-base font-semibold'>
          Frequently asked questions
        </CardTitle>
        <CardDescription className='text-xs'>
          Billing, trials, and plan changes.
        </CardDescription>
      </CardHeader>
      <CardContent className='divide-y'>
        {FAQS.map((faq) => (
          <Collapsible key={faq.q} className='group py-3 first:pt-0 last:pb-0'>
            <CollapsibleTrigger className='flex w-full items-center justify-between gap-4 text-start text-sm font-medium'>
              <span>{faq.q}</span>
              <ChevronDown
                className='size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180'
                aria-hidden='true'
              />
            </CollapsibleTrigger>
            <CollapsibleContent className='pt-2 text-xs leading-relaxed text-muted-foreground'>
              {faq.a}
            </CollapsibleContent>
          </Collapsible>
        ))}
      </CardContent>
    </Card>
  )
}
