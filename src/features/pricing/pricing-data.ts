export type BillingCycle = 'monthly' | 'yearly'
export type PlanTierId = 'basic' | 'pro' | 'enterprise'

type PricingPlan = {
  id: PlanTierId
  name: string
  description: string
  monthlyPrice: string
  yearlyPrice: string
  popular?: boolean
  features: string[]
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'basic',
    name: 'Basic',
    description: 'Essential features for individuals and small sandboxes.',
    monthlyPrice: '$9.99',
    yearlyPrice: '$7.99',
    features: [
      'Up to 3 team members',
      '15 GB workspace storage',
      '10,000 API requests / month',
      'Standard email support',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    description: 'Advanced analytics and collaboration for growing teams.',
    monthlyPrice: '$19.99',
    yearlyPrice: '$15.99',
    popular: true,
    features: [
      'Up to 15 team members',
      '100 GB workspace storage',
      '250,000 API requests / month',
      'Custom theme & chart presets',
      'Priority support',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    description: 'Comprehensive controls for multi-workspace organizations.',
    monthlyPrice: '$49.99',
    yearlyPrice: '$39.99',
    features: [
      'Unlimited team members',
      '1 TB workspace storage',
      'Unlimited API requests',
      'SSO & audit log exports',
      'Dedicated SLA manager',
    ],
  },
]

export const COMPARISON_ROWS: {
  feature: string
  basic: string
  pro: string
  enterprise: string
}[] = [
  {
    feature: 'Team seats',
    basic: 'Up to 3',
    pro: 'Up to 15',
    enterprise: 'Unlimited',
  },
  {
    feature: 'Storage quota',
    basic: '15 GB',
    pro: '100 GB',
    enterprise: '1 TB',
  },
  {
    feature: 'Monthly API calls',
    basic: '10,000',
    pro: '250,000',
    enterprise: 'Unlimited',
  },
  {
    feature: 'Custom branding & presets',
    basic: 'Standard',
    pro: 'Full presets',
    enterprise: 'Full + White-label',
  },
  {
    feature: 'Audit log retention',
    basic: '7 days',
    pro: '90 days',
    enterprise: '365 days',
  },
  {
    feature: 'SSO & SAML',
    basic: '—',
    pro: 'Optional add-on',
    enterprise: 'Included',
  },
  {
    feature: 'Support',
    basic: 'Email',
    pro: 'Priority',
    enterprise: 'Dedicated SLA',
  },
]
