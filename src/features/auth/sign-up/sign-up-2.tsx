import { useState } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from '@tanstack/react-router'
import { Loader2, UserPlus } from 'lucide-react'
import { toast } from 'sonner'
import { IconGithub, IconGoogle } from '@/assets/brand-icons'
import { Logo } from '@/assets/logo'
import { cn, sleep } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/password-input'
import dashboardDark from '../sign-in/assets/dashboard-dark.png'
import dashboardLight from '../sign-in/assets/dashboard-light.png'

const signUp2Schema = z
  .object({
    firstName: z.string().min(1, 'Please enter your first name.'),
    lastName: z.string().min(1, 'Please enter your last name.'),
    email: z.email({
      error: (iss) =>
        iss.input === '' ? 'Please enter your email.' : undefined,
    }),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters long.')
      .regex(/[a-zA-Z]/, 'Password must include a letter.')
      .regex(/\d/, 'Password must include a number.'),
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
    acceptTerms: z.boolean().refine((v) => v, {
      message: 'Please accept the Terms of Service and Privacy Policy.',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match.",
    path: ['confirmPassword'],
  })

export function SignUp2() {
  const [isLoading, setIsLoading] = useState(false)

  const form = useForm<z.infer<typeof signUp2Schema>>({
    resolver: zodResolver(signUp2Schema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
    },
  })

  function onSubmit(data: z.infer<typeof signUp2Schema>) {
    setIsLoading(true)
    toast.promise(sleep(1200), {
      loading: 'Creating workspace account...',
      success: () => {
        setIsLoading(false)
        form.reset()
        return `Demo account prepared for ${data.firstName} ${data.lastName} (${data.email}).`
      },
      error: () => {
        setIsLoading(false)
        return 'Error'
      },
    })
  }

  return (
    <div className='relative container grid min-h-svh flex-col items-center justify-center lg:max-w-none lg:grid-cols-2 lg:px-0'>
      <div className='py-8 lg:p-8'>
        <div className='mx-auto mb-6 flex items-center justify-center'>
          <Logo className='me-2' />
          <span className='text-xl font-medium'>volum-admin</span>
        </div>

        <div className='mx-auto flex w-full max-w-sm flex-col justify-center space-y-4'>
          <div className='flex flex-col space-y-1 text-start'>
            <h1 className='text-lg font-semibold tracking-tight'>
              Create an account
            </h1>
            <p className='text-sm text-muted-foreground'>
              Enter your details to get started. Already have an account?{' '}
              <Link
                to='/sign-in-2'
                className='text-nowrap underline underline-offset-4 hover:text-primary'
              >
                Sign in
              </Link>
            </p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className='grid gap-3'>
              <div className='grid grid-cols-2 gap-3'>
                <FormField
                  control={form.control}
                  name='firstName'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>First name</FormLabel>
                      <FormControl>
                        <Input placeholder='Toby' {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name='lastName'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Last name</FormLabel>
                      <FormControl>
                        <Input placeholder='Belhome' {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name='email'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input placeholder='you@example.com' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='password'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <PasswordInput placeholder='********' {...field} />
                    </FormControl>
                    <FormDescription className='text-xs'>
                      At least 8 characters, with a letter and a number.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='confirmPassword'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirm password</FormLabel>
                    <FormControl>
                      <PasswordInput placeholder='********' {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name='acceptTerms'
                render={({ field }) => (
                  <FormItem className='flex flex-row items-start gap-2.5 space-y-0 pt-1'>
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={(checked) =>
                          field.onChange(Boolean(checked))
                        }
                      />
                    </FormControl>
                    <div className='space-y-1 leading-snug'>
                      <FormLabel className='text-xs font-normal'>
                        I agree to the{' '}
                        <Link
                          to='/terms'
                          className='underline underline-offset-4 hover:text-primary'
                        >
                          Terms of Service
                        </Link>{' '}
                        and{' '}
                        <Link
                          to='/privacy'
                          className='underline underline-offset-4 hover:text-primary'
                        >
                          Privacy Policy
                        </Link>
                      </FormLabel>
                      <FormMessage />
                    </div>
                  </FormItem>
                )}
              />

              <Button type='submit' className='mt-1' disabled={isLoading}>
                {isLoading ? (
                  <Loader2 className='animate-spin' aria-hidden='true' />
                ) : (
                  <UserPlus aria-hidden='true' />
                )}
                Create account
              </Button>

              <div className='relative my-2'>
                <div className='absolute inset-0 flex items-center'>
                  <span className='w-full border-t' />
                </div>
                <div className='relative flex justify-center text-xs uppercase'>
                  <span className='bg-background px-2 text-muted-foreground'>
                    Or continue with
                  </span>
                </div>
              </div>

              <div className='grid grid-cols-2 gap-2'>
                <Button
                  variant='outline'
                  className='w-full'
                  type='button'
                  disabled={isLoading}
                  onClick={() =>
                    toast.info('Google sign-up flow runs in demo mode.')
                  }
                >
                  <IconGoogle className='h-4 w-4' aria-hidden='true' /> Google
                </Button>
                <Button
                  variant='outline'
                  className='w-full'
                  type='button'
                  disabled={isLoading}
                  onClick={() =>
                    toast.info('GitHub sign-up flow runs in demo mode.')
                  }
                >
                  <IconGithub className='h-4 w-4' aria-hidden='true' /> GitHub
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>

      <div
        className={cn(
          'relative h-full overflow-hidden bg-muted max-lg:hidden',
          '[&>img]:object-top-left rtl:[&>img]:object-top-right',
          '[&>img]:absolute [&>img]:start-20 [&>img]:top-[15%] [&>img]:h-full [&>img]:w-full [&>img]:object-cover [&>img]:select-none'
        )}
      >
        <img
          src={dashboardLight}
          className='dark:hidden'
          width={1440}
          height={1000}
          alt='volum-admin dashboard preview'
        />
        <img
          src={dashboardDark}
          className='hidden dark:block'
          width={1440}
          height={1000}
          alt='volum-admin dashboard preview'
        />
      </div>
    </div>
  )
}
