import { Link } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { Logo } from '@/assets/logo'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'

type LegalSection = {
  heading: string
  body: string
}

type LegalDocumentProps = {
  title: string
  summary: string
  siblingLink: {
    to: '/terms' | '/privacy'
    label: string
  }
  sections: LegalSection[]
}

export function LegalDocument({
  title,
  summary,
  siblingLink,
  sections,
}: LegalDocumentProps) {
  return (
    <div className='min-h-svh bg-background px-4 py-8 sm:py-12'>
      <div className='mx-auto flex w-full max-w-2xl flex-col gap-6'>
        <Link
          to='/'
          className='inline-flex items-center gap-2 self-start text-foreground transition-opacity hover:opacity-80'
        >
          <Logo className='size-6' />
          <span className='text-base font-medium'>volum-admin</span>
        </Link>

        <main>
          <Card className='gap-6'>
            <CardHeader className='space-y-2'>
              <h1 className='text-2xl font-bold tracking-[-0.02em]'>{title}</h1>
              <p className='text-sm text-muted-foreground'>{summary}</p>
            </CardHeader>

            <CardContent className='space-y-6'>
              <div
                role='note'
                className='rounded-md border bg-muted/50 px-4 py-3 text-sm text-muted-foreground'
              >
                Reference template only. Replace this document with
                organization-approved legal copy before deploying an operational
                application.
              </div>

              <div className='space-y-5'>
                {sections.map((section) => (
                  <section key={section.heading} className='space-y-1.5'>
                    <h2 className='text-base font-semibold'>
                      {section.heading}
                    </h2>
                    <p className='text-sm leading-6 text-muted-foreground'>
                      {section.body}
                    </p>
                  </section>
                ))}
              </div>
            </CardContent>

            <CardFooter className='flex flex-wrap items-center justify-between gap-3 border-t pt-6'>
              <div className='flex flex-wrap items-center gap-2'>
                <Button variant='outline' size='sm' asChild>
                  <Link to='/sign-in'>
                    <ArrowLeft className='size-4' />
                    Back to Sign in
                  </Link>
                </Button>
                <Button variant='ghost' size='sm' asChild>
                  <Link to='/'>Dashboard</Link>
                </Button>
              </div>
              <Link
                to={siblingLink.to}
                className='text-sm text-muted-foreground underline underline-offset-4 hover:text-primary'
              >
                {siblingLink.label}
              </Link>
            </CardFooter>
          </Card>
        </main>
      </div>
    </div>
  )
}
