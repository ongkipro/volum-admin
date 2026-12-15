import { useState } from 'react'
import { CreditCard, Lock, Smartphone, Wallet } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

type MethodKind = 'card' | 'paypal' | 'apple'

const MONTHS = [
  '01',
  '02',
  '03',
  '04',
  '05',
  '06',
  '07',
  '08',
  '09',
  '10',
  '11',
  '12',
]
const YEARS = [
  '2026',
  '2027',
  '2028',
  '2029',
  '2030',
  '2031',
  '2032',
  '2033',
  '2034',
]

export function PaymentMethodCard() {
  const [method, setMethod] = useState<MethodKind>('card')
  const [cardName, setCardName] = useState('')
  const [city, setCity] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  const [expMonth, setExpMonth] = useState('')
  const [expYear, setExpYear] = useState('')
  const [cvc, setCvc] = useState('')
  const [paypalEmail, setPaypalEmail] = useState('')
  const [paypalCountry, setPaypalCountry] = useState('US')
  const [appleEmail, setAppleEmail] = useState('')
  const [isDefault, setIsDefault] = useState(true)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (method === 'card') {
      if (!cardName.trim() || !cardNumber.trim() || !expMonth || !expYear) {
        toast.error('Please fill in all required card fields.')
        return
      }
      toast.success(
        `Saved card for ${cardName.trim()}${isDefault ? ' as default payment method' : ''}.`
      )
      return
    }

    if (method === 'paypal') {
      if (!paypalEmail.trim()) {
        toast.error('Please enter your PayPal email address.')
        return
      }
      toast.success(
        `Connected PayPal (${paypalEmail.trim()})${isDefault ? ' as default' : ''}.`
      )
      return
    }

    if (!appleEmail.trim()) {
      toast.error('Please enter your Apple ID email.')
      return
    }
    toast.success(
      `Enabled Apple Pay for ${appleEmail.trim()}${isDefault ? ' as default' : ''}.`
    )
  }

  return (
    <Card className='h-full gap-4 shadow-none'>
      <CardHeader className='space-y-1 pb-0'>
        <CardTitle className='text-base font-semibold'>
          Payment Method
        </CardTitle>
        <CardDescription className='text-xs'>
          Add a new payment method to your account
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className='space-y-4'>
          <RadioGroup
            value={method}
            onValueChange={(val) => setMethod(val as MethodKind)}
            className='grid grid-cols-3 gap-2.5'
            aria-label='Payment method type'
          >
            {[
              { value: 'card' as const, label: 'Card', icon: CreditCard },
              { value: 'paypal' as const, label: 'PayPal', icon: Wallet },
              { value: 'apple' as const, label: 'Apple Pay', icon: Smartphone },
            ].map((item) => {
              const Icon = item.icon
              const checked = method === item.value
              return (
                <Label
                  key={item.value}
                  htmlFor={`pm-${item.value}`}
                  className={cn(
                    'flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-md border p-3 text-xs font-medium transition-colors',
                    checked
                      ? 'border-primary bg-primary/5 text-foreground'
                      : 'border-input text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                  )}
                >
                  <RadioGroupItem
                    id={`pm-${item.value}`}
                    value={item.value}
                    className='sr-only'
                  />
                  <Icon className='size-4' aria-hidden='true' />
                  <span>{item.label}</span>
                </Label>
              )
            })}
          </RadioGroup>

          {method === 'card' && (
            <div className='space-y-3'>
              <div className='space-y-1.5'>
                <Label htmlFor='pm-card-name'>Name on the card</Label>
                <Input
                  id='pm-card-name'
                  placeholder='Toby Belhome'
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                />
              </div>
              <div className='space-y-1.5'>
                <Label htmlFor='pm-card-city'>City</Label>
                <Input
                  id='pm-card-city'
                  placeholder='San Francisco'
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>
              <div className='space-y-1.5'>
                <Label htmlFor='pm-card-number'>Card number</Label>
                <Input
                  id='pm-card-number'
                  placeholder='1234 5678 9012 3456'
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  inputMode='numeric'
                />
              </div>
              <div className='grid grid-cols-1 gap-2 sm:grid-cols-3'>
                <div className='space-y-1.5'>
                  <Label htmlFor='pm-exp-month'>Expires</Label>
                  <Select value={expMonth} onValueChange={setExpMonth}>
                    <SelectTrigger id='pm-exp-month' className='w-full'>
                      <SelectValue placeholder='Month' />
                    </SelectTrigger>
                    <SelectContent>
                      {MONTHS.map((m) => (
                        <SelectItem key={m} value={m}>
                          {m}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className='space-y-1.5'>
                  <Label htmlFor='pm-exp-year'>Year</Label>
                  <Select value={expYear} onValueChange={setExpYear}>
                    <SelectTrigger id='pm-exp-year' className='w-full'>
                      <SelectValue placeholder='Year' />
                    </SelectTrigger>
                    <SelectContent>
                      {YEARS.map((y) => (
                        <SelectItem key={y} value={y}>
                          {y}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className='space-y-1.5'>
                  <Label htmlFor='pm-cvc'>CVC</Label>
                  <Input
                    id='pm-cvc'
                    placeholder='CVC'
                    maxLength={4}
                    value={cvc}
                    onChange={(e) => setCvc(e.target.value)}
                    inputMode='numeric'
                  />
                </div>
              </div>
            </div>
          )}

          {method === 'paypal' && (
            <div className='space-y-3'>
              <div className='space-y-1.5'>
                <Label htmlFor='pm-paypal-email'>PayPal email</Label>
                <Input
                  id='pm-paypal-email'
                  type='email'
                  placeholder='billing@volum.dev'
                  value={paypalEmail}
                  onChange={(e) => setPaypalEmail(e.target.value)}
                />
              </div>
              <div className='space-y-1.5'>
                <Label htmlFor='pm-paypal-country'>Billing country</Label>
                <Select value={paypalCountry} onValueChange={setPaypalCountry}>
                  <SelectTrigger id='pm-paypal-country' className='w-full'>
                    <SelectValue placeholder='Select country' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='US'>United States</SelectItem>
                    <SelectItem value='ID'>Indonesia</SelectItem>
                    <SelectItem value='SG'>Singapore</SelectItem>
                    <SelectItem value='GB'>United Kingdom</SelectItem>
                    <SelectItem value='DE'>Germany</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {method === 'apple' && (
            <div className='space-y-3'>
              <div className='space-y-1.5'>
                <Label htmlFor='pm-apple-email'>Apple ID email</Label>
                <Input
                  id='pm-apple-email'
                  type='email'
                  placeholder='toby@icloud.com'
                  value={appleEmail}
                  onChange={(e) => setAppleEmail(e.target.value)}
                />
              </div>
              <div className='flex items-start gap-2 rounded-md border bg-muted/40 p-3 text-xs text-muted-foreground'>
                <Lock className='mt-0.5 size-3.5 shrink-0' aria-hidden='true' />
                <span>
                  Touch ID or Face ID confirmation will be prompted on your
                  registered Apple device.
                </span>
              </div>
            </div>
          )}

          <div className='flex items-center gap-2 pt-1'>
            <Checkbox
              id='pm-default'
              checked={isDefault}
              onCheckedChange={(checked) => setIsDefault(Boolean(checked))}
            />
            <Label htmlFor='pm-default' className='text-xs font-normal'>
              Set as default payment method
            </Label>
          </div>

          <Button type='submit' className='w-full'>
            Continue
          </Button>
          <p className='text-center text-xs text-muted-foreground'>
            Payment details are demo-only and never transmitted to a gateway.
          </p>
        </form>
      </CardContent>
    </Card>
  )
}
