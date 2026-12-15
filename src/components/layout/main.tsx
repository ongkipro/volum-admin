import { cn } from '@/lib/utils'
import { useOptionalLayout } from '@/context/layout-provider'

type MainProps = React.HTMLAttributes<HTMLElement> & {
  fixed?: boolean
  fluid?: boolean
  ref?: React.Ref<HTMLElement>
}

export function Main({ fixed, className, fluid, ...props }: MainProps) {
  const layout = useOptionalLayout()
  const isCentered = !fluid && layout?.contentLayout === 'centered'

  return (
    <main
      data-layout={fixed ? 'fixed' : 'auto'}
      data-content-layout={isCentered ? 'centered' : 'full'}
      className={cn(
        'px-3.5 py-4 pb-8 sm:px-4 sm:py-6 lg:px-6',

        // If layout is fixed, make the main container flex and grow
        fixed && 'flex grow flex-col overflow-hidden',

        // Constrain max width only when centered content layout is active
        isCentered &&
          '@7xl/content:mx-auto @7xl/content:w-full @7xl/content:max-w-7xl',
        className
      )}
      {...props}
    />
  )
}
