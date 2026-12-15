import { type SVGProps } from 'react'
import { Item, Root as Radio } from '@radix-ui/react-radio-group'
import {
  DISPLAY_FONT_LABELS,
  displayFonts,
  FONT_LABELS,
  fonts,
  type DisplayFont,
  type Font,
} from '@/config/fonts'
import {
  CHART_COLOR_PRESETS,
  type ChartColorKey,
  THEME_COLOR_KEYS,
  THEME_COLOR_PRESETS,
  THEME_RADII,
  THEME_SCALES,
  type ThemeColorKey,
  type ThemeRadiusKey,
  type ThemeScaleKey,
} from '@/config/theme-presets'
import { CircleCheck, Palette, RotateCcw, Shuffle } from 'lucide-react'
import { IconDir } from '@/assets/custom/icon-dir'
import { IconLayoutCompact } from '@/assets/custom/icon-layout-compact'
import { IconLayoutDefault } from '@/assets/custom/icon-layout-default'
import { IconLayoutFull } from '@/assets/custom/icon-layout-full'
import { IconSidebarFloating } from '@/assets/custom/icon-sidebar-floating'
import { IconSidebarInset } from '@/assets/custom/icon-sidebar-inset'
import { IconSidebarSidebar } from '@/assets/custom/icon-sidebar-sidebar'
import { IconThemeDark } from '@/assets/custom/icon-theme-dark'
import { IconThemeLight } from '@/assets/custom/icon-theme-light'
import { IconThemeSystem } from '@/assets/custom/icon-theme-system'
import { cn } from '@/lib/utils'
import { useDirection } from '@/context/direction-provider'
import { useFont } from '@/context/font-provider'
import {
  type Collapsible,
  type ContentLayout,
  useLayout,
} from '@/context/layout-provider'
import { useTheme } from '@/context/theme-provider'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useSidebar } from './ui/sidebar'

export function ConfigDrawer() {
  const { setOpen } = useSidebar()
  const { resetDir } = useDirection()
  const { resetAppearance, randomizeTheme } = useTheme()
  const { resetFont, resetDisplayFont } = useFont()
  const { resetLayout } = useLayout()

  const handleReset = () => {
    setOpen(true)
    resetDir()
    resetAppearance()
    resetFont()
    resetDisplayFont()
    resetLayout()
  }

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          size='icon'
          variant='ghost'
          aria-label='Open theme settings'
          className='rounded-full'
        >
          <Palette className='size-4' aria-hidden='true' />
        </Button>
      </SheetTrigger>
      <SheetContent className='flex flex-col'>
        <SheetHeader className='pb-0 text-start'>
          <SheetTitle>Theme Settings</SheetTitle>
          <SheetDescription>
            Adjust the appearance, colors, typography, and layout.
          </SheetDescription>
        </SheetHeader>
        <div className='space-y-5 overflow-y-auto px-4 pb-4'>
          <ThemeColorConfig />
          <ChartColorConfig />
          <TypographyConfig />
          <div className='grid grid-cols-1 gap-4'>
            <ScaleConfig />
            <RadiusConfig />
          </div>
          <ThemeConfig />
          <ContentLayoutConfig />
          <SidebarConfig />
          <LayoutConfig />
          <DirConfig />
        </div>
        <SheetFooter className='flex-row gap-2 border-t pt-4'>
          <Button
            type='button'
            variant='outline'
            className='flex-1'
            onClick={randomizeTheme}
            aria-label='Randomize theme settings'
          >
            <Shuffle className='size-4' aria-hidden='true' />
            Random
          </Button>
          <Button
            type='button'
            variant='destructive'
            className='flex-1'
            onClick={handleReset}
            aria-label='Reset all settings to default values'
          >
            Reset
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

function SectionTitle({
  title,
  showReset = false,
  onReset,
  resetAriaLabel,
  className,
}: {
  title: string
  showReset?: boolean
  onReset?: () => void
  /** Shown on the small per-section reset (RotateCcw) for accessibility and tests. */
  resetAriaLabel?: string
  className?: string
}) {
  return (
    <div
      className={cn(
        'mb-2 flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase',
        className
      )}
    >
      {title}
      {showReset && onReset && (
        <Button
          type='button'
          size='icon'
          variant='secondary'
          className='size-4 rounded-full'
          onClick={onReset}
          aria-label={resetAriaLabel}
        >
          <RotateCcw className='size-3' />
        </Button>
      )}
    </div>
  )
}

function PillRadioGroup<T extends string>({
  value,
  onValueChange,
  ariaLabel,
  options,
  columns = 3,
}: {
  value: T
  onValueChange: (val: T) => void
  ariaLabel: string
  options: { value: T; label: string; ariaLabel: string }[]
  columns?: 2 | 3 | 5
}) {
  const gridCols =
    columns === 5
      ? 'grid-cols-5'
      : columns === 2
        ? 'grid-cols-2'
        : 'grid-cols-3'

  return (
    <Radio
      value={value}
      onValueChange={(val) => onValueChange(val as T)}
      aria-label={ariaLabel}
      className={cn('grid w-full gap-2', gridCols)}
    >
      {options.map((opt) => (
        <Item
          key={opt.value}
          value={opt.value}
          aria-label={opt.ariaLabel}
          className={cn(
            'flex h-8 items-center justify-center rounded-md border border-input bg-background px-2 text-xs font-medium transition-colors outline-none',
            'hover:bg-accent hover:text-accent-foreground',
            'data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground',
            'focus-visible:ring-2 focus-visible:ring-ring'
          )}
        >
          {opt.label}
        </Item>
      ))}
    </Radio>
  )
}

function ThemeColorConfig() {
  const { themeColor, defaultThemeColor, setThemeColor } = useTheme()
  return (
    <div>
      <SectionTitle
        title='Theme Color'
        showReset={themeColor !== defaultThemeColor}
        onReset={() => setThemeColor(defaultThemeColor)}
        resetAriaLabel='Reset theme color to default'
      />
      <Select
        value={themeColor}
        onValueChange={(val) => setThemeColor(val as ThemeColorKey)}
      >
        <SelectTrigger className='w-full' aria-label='Select theme color'>
          <SelectValue placeholder='Select theme color' />
        </SelectTrigger>
        <SelectContent>
          {THEME_COLOR_KEYS.map((key) => {
            const preset = THEME_COLOR_PRESETS[key]
            return (
              <SelectItem key={key} value={key}>
                <span className='flex items-center gap-2'>
                  <span
                    className='inline-block size-3 rounded-full border border-border/60'
                    style={{ backgroundColor: preset.swatch }}
                    aria-hidden='true'
                  />
                  {preset.label}
                </span>
              </SelectItem>
            )
          })}
        </SelectContent>
      </Select>
    </div>
  )
}

function ChartColorConfig() {
  const { chartColor, defaultChartColor, setChartColor } = useTheme()
  return (
    <div>
      <SectionTitle
        title='Chart Colors'
        showReset={chartColor !== defaultChartColor}
        onReset={() => setChartColor(defaultChartColor)}
        resetAriaLabel='Reset chart colors to default'
      />
      <Select
        value={chartColor}
        onValueChange={(val) => setChartColor(val as ChartColorKey)}
      >
        <SelectTrigger className='w-full' aria-label='Select chart colors'>
          <SelectValue placeholder='Select chart colors' />
        </SelectTrigger>
        <SelectContent>
          {THEME_COLOR_KEYS.map((key) => {
            const preset = CHART_COLOR_PRESETS[key]
            return (
              <SelectItem key={key} value={key}>
                <span className='flex items-center gap-2'>
                  <span
                    className='inline-block size-3 rounded-full border border-border/60'
                    style={{ backgroundColor: preset.swatch }}
                    aria-hidden='true'
                  />
                  {preset.label}
                </span>
              </SelectItem>
            )
          })}
        </SelectContent>
      </Select>
    </div>
  )
}

function TypographyConfig() {
  const {
    font,
    defaultFont,
    setFont,
    resetFont,
    displayFont,
    defaultDisplayFont,
    setDisplayFont,
    resetDisplayFont,
  } = useFont()

  const isDirty = font !== defaultFont || displayFont !== defaultDisplayFont

  return (
    <div>
      <SectionTitle
        title='Typography'
        showReset={isDirty}
        onReset={() => {
          resetFont()
          resetDisplayFont()
        }}
        resetAriaLabel='Reset typography to default'
      />
      <div className='grid grid-cols-2 gap-2'>
        <Select value={font} onValueChange={(v) => setFont(v as Font)}>
          <SelectTrigger className='w-full' aria-label='Select body font'>
            <SelectValue placeholder='Body font' />
          </SelectTrigger>
          <SelectContent>
            {fonts.map((item) => (
              <SelectItem key={item} value={item}>
                {FONT_LABELS[item]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={displayFont}
          onValueChange={(v) => setDisplayFont(v as DisplayFont)}
        >
          <SelectTrigger className='w-full' aria-label='Select display font'>
            <SelectValue placeholder='Display font' />
          </SelectTrigger>
          <SelectContent>
            {displayFonts.map((item) => (
              <SelectItem key={item} value={item}>
                {DISPLAY_FONT_LABELS[item]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}

function ScaleConfig() {
  const { scale, defaultScale, setScale } = useTheme()
  return (
    <div>
      <SectionTitle
        title='Scale'
        showReset={scale !== defaultScale}
        onReset={() => setScale(defaultScale)}
        resetAriaLabel='Reset scale to default'
      />
      <PillRadioGroup<ThemeScaleKey>
        value={scale}
        onValueChange={setScale}
        ariaLabel='Select interface scale'
        columns={3}
        options={[
          {
            value: 'xs',
            label: THEME_SCALES.xs.label,
            ariaLabel: 'Select scale xs',
          },
          {
            value: 'default',
            label: THEME_SCALES.default.label,
            ariaLabel: 'Select scale default',
          },
          {
            value: 'lg',
            label: THEME_SCALES.lg.label,
            ariaLabel: 'Select scale lg',
          },
        ]}
      />
    </div>
  )
}

function RadiusConfig() {
  const { radius, defaultRadius, setRadius } = useTheme()
  return (
    <div>
      <SectionTitle
        title='Radius'
        showReset={radius !== defaultRadius}
        onReset={() => setRadius(defaultRadius)}
        resetAriaLabel='Reset radius to default'
      />
      <PillRadioGroup<ThemeRadiusKey>
        value={radius}
        onValueChange={setRadius}
        ariaLabel='Select border radius'
        columns={5}
        options={[
          {
            value: 'none',
            label: THEME_RADII.none.label,
            ariaLabel: 'Select radius 0',
          },
          {
            value: 'sm',
            label: THEME_RADII.sm.label,
            ariaLabel: 'Select radius sm',
          },
          {
            value: 'md',
            label: THEME_RADII.md.label,
            ariaLabel: 'Select radius md',
          },
          {
            value: 'lg',
            label: THEME_RADII.lg.label,
            ariaLabel: 'Select radius lg',
          },
          {
            value: 'xl',
            label: THEME_RADII.xl.label,
            ariaLabel: 'Select radius xl',
          },
        ]}
      />
    </div>
  )
}

function ContentLayoutConfig() {
  const { contentLayout, defaultContentLayout, setContentLayout } = useLayout()
  return (
    <div className='max-md:hidden'>
      <SectionTitle
        title='Content Layout'
        showReset={contentLayout !== defaultContentLayout}
        onReset={() => setContentLayout(defaultContentLayout)}
        resetAriaLabel='Reset content layout to default'
      />
      <PillRadioGroup<ContentLayout>
        value={contentLayout}
        onValueChange={setContentLayout}
        ariaLabel='Select content width mode'
        columns={2}
        options={[
          {
            value: 'full',
            label: 'Full',
            ariaLabel: 'Select content layout full',
          },
          {
            value: 'centered',
            label: 'Centered',
            ariaLabel: 'Select content layout centered',
          },
        ]}
      />
    </div>
  )
}

function RadioGroupItem({
  item,
  isTheme = false,
}: {
  item: {
    value: string
    label: string
    icon: (props: SVGProps<SVGSVGElement>) => React.ReactElement
  }
  isTheme?: boolean
}) {
  return (
    <Item
      value={item.value}
      className={cn('group outline-none', 'transition duration-200 ease-in')}
      aria-label={`Select ${item.label.toLowerCase()}`}
      aria-describedby={`${item.value}-description`}
    >
      <div
        className={cn(
          'relative rounded-[6px] ring-[1px] ring-border',
          'group-data-[state=checked]:shadow-sm group-data-[state=checked]:ring-primary',
          'group-focus-visible:ring-2'
        )}
        role='img'
        aria-hidden='false'
        aria-label={`${item.label} option preview`}
      >
        <CircleCheck
          className={cn(
            'size-6 fill-primary stroke-primary-foreground',
            'group-data-[state=unchecked]:hidden',
            'absolute top-0 right-0 translate-x-1/2 -translate-y-1/2'
          )}
          aria-hidden='true'
        />
        <item.icon
          className={cn(
            !isTheme &&
              'fill-primary stroke-primary group-data-[state=unchecked]:fill-muted-foreground group-data-[state=unchecked]:stroke-muted-foreground'
          )}
          aria-hidden='true'
        />
      </div>
      <div
        className='mt-1 text-xs'
        id={`${item.value}-description`}
        aria-live='polite'
      >
        {item.label}
      </div>
    </Item>
  )
}

function ThemeConfig() {
  const { defaultTheme, theme, setTheme } = useTheme()
  return (
    <div>
      <SectionTitle
        title='Theme'
        showReset={theme !== defaultTheme}
        onReset={() => setTheme(defaultTheme)}
        resetAriaLabel='Reset theme preference to default'
      />
      <Radio
        value={theme}
        onValueChange={setTheme}
        className='grid w-full max-w-md grid-cols-3 gap-4'
        aria-label='Select theme preference'
        aria-describedby='theme-description'
      >
        {[
          {
            value: 'system',
            label: 'System',
            icon: IconThemeSystem,
          },
          {
            value: 'light',
            label: 'Light',
            icon: IconThemeLight,
          },
          {
            value: 'dark',
            label: 'Dark',
            icon: IconThemeDark,
          },
        ].map((item) => (
          <RadioGroupItem key={item.value} item={item} isTheme />
        ))}
      </Radio>
      <div id='theme-description' className='sr-only'>
        Choose between system preference, light mode, or dark mode
      </div>
    </div>
  )
}

function SidebarConfig() {
  const { defaultVariant, variant, setVariant } = useLayout()
  return (
    <div className='max-md:hidden'>
      <SectionTitle
        title='Sidebar'
        showReset={defaultVariant !== variant}
        onReset={() => setVariant(defaultVariant)}
        resetAriaLabel='Reset sidebar style to default'
      />
      <Radio
        value={variant}
        onValueChange={setVariant}
        className='grid w-full max-w-md grid-cols-3 gap-4'
        aria-label='Select sidebar style'
        aria-describedby='sidebar-description'
      >
        {[
          {
            value: 'inset',
            label: 'Inset',
            icon: IconSidebarInset,
          },
          {
            value: 'floating',
            label: 'Floating',
            icon: IconSidebarFloating,
          },
          {
            value: 'sidebar',
            label: 'Sidebar',
            icon: IconSidebarSidebar,
          },
        ].map((item) => (
          <RadioGroupItem key={item.value} item={item} />
        ))}
      </Radio>
      <div id='sidebar-description' className='sr-only'>
        Choose between inset, floating, or standard sidebar layout
      </div>
    </div>
  )
}

function LayoutConfig() {
  const { open, setOpen } = useSidebar()
  const { defaultCollapsible, collapsible, setCollapsible } = useLayout()

  const radioState = open ? 'default' : collapsible

  return (
    <div className='max-md:hidden'>
      <SectionTitle
        title='Layout'
        showReset={radioState !== 'default'}
        onReset={() => {
          setOpen(true)
          setCollapsible(defaultCollapsible)
        }}
        resetAriaLabel='Reset layout options to default'
      />
      <Radio
        value={radioState}
        onValueChange={(v) => {
          if (v === 'default') {
            setOpen(true)
            return
          }
          setOpen(false)
          setCollapsible(v as Collapsible)
        }}
        className='grid w-full max-w-md grid-cols-3 gap-4'
        aria-label='Select layout style'
        aria-describedby='layout-description'
      >
        {[
          {
            value: 'default',
            label: 'Default',
            icon: IconLayoutDefault,
          },
          {
            value: 'icon',
            label: 'Compact',
            icon: IconLayoutCompact,
          },
          {
            value: 'offcanvas',
            label: 'Full layout',
            icon: IconLayoutFull,
          },
        ].map((item) => (
          <RadioGroupItem key={item.value} item={item} />
        ))}
      </Radio>
      <div id='layout-description' className='sr-only'>
        Choose between default expanded, compact icon-only, or full layout mode
      </div>
    </div>
  )
}

function DirConfig() {
  const { defaultDir, dir, setDir } = useDirection()
  return (
    <div>
      <SectionTitle
        title='Direction'
        showReset={defaultDir !== dir}
        onReset={() => setDir(defaultDir)}
        resetAriaLabel='Reset text direction to default'
      />
      <Radio
        value={dir}
        onValueChange={setDir}
        className='grid w-full max-w-md grid-cols-3 gap-4'
        aria-label='Select site direction'
        aria-describedby='direction-description'
      >
        {[
          {
            value: 'ltr',
            label: 'Left to Right',
            icon: (props: SVGProps<SVGSVGElement>) => (
              <IconDir dir='ltr' {...props} />
            ),
          },
          {
            value: 'rtl',
            label: 'Right to Left',
            icon: (props: SVGProps<SVGSVGElement>) => (
              <IconDir dir='rtl' {...props} />
            ),
          },
        ].map((item) => (
          <RadioGroupItem key={item.value} item={item} />
        ))}
      </Radio>
      <div id='direction-description' className='sr-only'>
        Choose between left-to-right or right-to-left site direction
      </div>
    </div>
  )
}
