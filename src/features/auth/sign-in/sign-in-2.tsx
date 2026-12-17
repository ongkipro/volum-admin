import { Link, useSearch } from '@tanstack/react-router'
import { Logo } from '@/assets/logo'
import { cn } from '@/lib/utils'
import dashboardDark from './assets/dashboard-dark.png'
import dashboardLight from './assets/dashboard-light.png'
import { UserAuthForm } from './components/user-auth-form'

export function SignIn2() {
  const { redirect } = useSearch({ from: '/(auth)/sign-in-2' })

  return (
    <div className='relative container grid min-h-svh flex-col items-center justify-center lg:max-w-none lg:grid-cols-2 lg:px-0'>
      <div className='py-8 lg:p-8'>
        <div className='mx-auto mb-6 flex items-center justify-center'>
          <Logo className='me-2' />
          <span className='text-xl font-medium'>volum-admin</span>
        </div>
        <div className='mx-auto flex w-full max-w-sm flex-col justify-center space-y-2'>
          <div className='flex flex-col space-y-2 text-start'>
            <h1 className='text-lg font-semibold tracking-tight'>Sign in</h1>
            <p className='text-sm text-muted-foreground'>
              Enter your email and password below to log into{' '}
              <br className='max-sm:hidden' /> your account. Don't have an
              account?{' '}
              <Link
                to='/sign-up-2'
                className='text-nowrap underline underline-offset-4 hover:text-primary'
              >
                Sign Up
              </Link>
            </p>
          </div>
          <UserAuthForm
            redirectTo={redirect}
            dividerBgClassName='bg-background'
          />
          <p className='px-8 text-center text-sm text-muted-foreground'>
            By clicking sign in, you agree to our{' '}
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
            .
          </p>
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
