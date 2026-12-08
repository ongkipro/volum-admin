import { Avatar, AvatarFallback } from '@/components/ui/avatar'

const recentSales = [
  {
    name: 'Olivia Martin',
    email: 'olivia.martin@example.com',
    initials: 'OM',
    amount: '+$1,999.00',
  },
  {
    name: 'Jackson Lee',
    email: 'jackson.lee@example.com',
    initials: 'JL',
    amount: '+$39.00',
  },
  {
    name: 'Isabella Nguyen',
    email: 'isabella.nguyen@example.com',
    initials: 'IN',
    amount: '+$299.00',
  },
  {
    name: 'William Kim',
    email: 'will@example.com',
    initials: 'WK',
    amount: '+$99.00',
  },
  {
    name: 'Sofia Davis',
    email: 'sofia.davis@example.com',
    initials: 'SD',
    amount: '+$39.00',
  },
] as const

export function RecentSales() {
  return (
    <div className='space-y-8'>
      {recentSales.map((sale) => (
        <div key={sale.email} className='flex items-center gap-4'>
          <Avatar className='h-9 w-9 border'>
            <AvatarFallback>{sale.initials}</AvatarFallback>
          </Avatar>
          <div className='flex flex-1 flex-wrap items-center justify-between gap-2'>
            <div className='space-y-1'>
              <p className='text-sm leading-none font-medium'>{sale.name}</p>
              <p className='text-sm text-muted-foreground'>{sale.email}</p>
            </div>
            <div className='font-medium tabular-nums'>{sale.amount}</div>
          </div>
        </div>
      ))}
    </div>
  )
}
