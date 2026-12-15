import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  DISPLAY_FONT_LABELS,
  displayFonts,
  FONT_LABELS,
  fonts,
} from '@/config/fonts'
import { THEME_COLOR_KEYS, THEME_COLOR_PRESETS } from '@/config/theme-presets'
import { toast } from 'sonner'
import { useFont } from '@/context/font-provider'
import { useTheme } from '@/context/theme-provider'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { SettingsCard, SettingsRow } from '@/components/settings/settings-card'

const appearanceFormSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']),
  themeColor: z.enum(THEME_COLOR_KEYS),
  font: z.enum(fonts),
  displayFont: z.enum(displayFonts),
})

type AppearanceFormValues = z.infer<typeof appearanceFormSchema>

export function AppearanceForm() {
  const { font, setFont, displayFont, setDisplayFont } = useFont()
  const { theme, setTheme, themeColor, setThemeColor } = useTheme()

  const form = useForm<AppearanceFormValues>({
    resolver: zodResolver(appearanceFormSchema),
    values: {
      theme,
      themeColor,
      font,
      displayFont,
    },
  })

  function onSubmit(data: AppearanceFormValues) {
    setTheme(data.theme)
    setThemeColor(data.themeColor)
    setFont(data.font)
    setDisplayFont(data.displayFont)
    form.reset(data)
    toast.success('Appearance preferences updated.')
  }

  return (
    <Form {...form}>
      <form
        id='settings-appearance-form'
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <SettingsCard
          title='Appearance'
          description='Customize how the dashboard looks on this device.'
          formId='settings-appearance-form'
          isDirty={form.formState.isDirty}
          onReset={() => form.reset()}
        >
          <SettingsRow
            label='Color schema'
            description='Select light, dark, or match your operating system.'
          >
            <FormField
              control={form.control}
              name='theme'
              render={({ field }) => (
                <FormItem>
                  <FormMessage />
                  <RadioGroup
                    onValueChange={field.onChange}
                    value={field.value}
                    className='grid max-w-lg grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4'
                  >
                    <FormItem>
                      <FormLabel className='block cursor-pointer [&:has([data-state=checked])>div]:border-primary'>
                        <FormControl>
                          <RadioGroupItem value='light' className='sr-only' />
                        </FormControl>
                        <div className='rounded-md border-2 border-muted p-1 hover:border-accent'>
                          <div className='space-y-2 rounded-sm bg-[#ecedef] p-2'>
                            <div className='space-y-1.5 rounded-md bg-white p-2 shadow-xs'>
                              <div className='h-2 w-14 rounded-lg bg-[#ecedef]' />
                              <div className='h-2 w-20 rounded-lg bg-[#ecedef]' />
                            </div>
                            <div className='flex items-center gap-2 rounded-md bg-white p-2 shadow-xs'>
                              <div className='size-3 rounded-full bg-[#ecedef]' />
                              <div className='h-2 w-16 rounded-lg bg-[#ecedef]' />
                            </div>
                          </div>
                        </div>
                        <span className='block pt-1.5 text-center text-xs font-medium'>
                          Light
                        </span>
                      </FormLabel>
                    </FormItem>

                    <FormItem>
                      <FormLabel className='block cursor-pointer [&:has([data-state=checked])>div]:border-primary'>
                        <FormControl>
                          <RadioGroupItem value='dark' className='sr-only' />
                        </FormControl>
                        <div className='rounded-md border-2 border-muted p-1 hover:border-accent'>
                          <div className='space-y-2 rounded-sm bg-zinc-950 p-2'>
                            <div className='space-y-1.5 rounded-md bg-zinc-800 p-2 shadow-xs'>
                              <div className='h-2 w-14 rounded-lg bg-zinc-500' />
                              <div className='h-2 w-20 rounded-lg bg-zinc-500' />
                            </div>
                            <div className='flex items-center gap-2 rounded-md bg-zinc-800 p-2 shadow-xs'>
                              <div className='size-3 rounded-full bg-zinc-500' />
                              <div className='h-2 w-16 rounded-lg bg-zinc-500' />
                            </div>
                          </div>
                        </div>
                        <span className='block pt-1.5 text-center text-xs font-medium'>
                          Dark
                        </span>
                      </FormLabel>
                    </FormItem>

                    <FormItem>
                      <FormLabel className='block cursor-pointer [&:has([data-state=checked])>div]:border-primary'>
                        <FormControl>
                          <RadioGroupItem value='system' className='sr-only' />
                        </FormControl>
                        <div className='rounded-md border-2 border-muted p-1 hover:border-accent'>
                          <div className='grid grid-cols-2 gap-1 rounded-sm bg-zinc-200 p-2 dark:bg-zinc-900'>
                            <div className='space-y-1.5 rounded-md bg-white p-2'>
                              <div className='h-2 w-8 rounded-lg bg-zinc-200' />
                              <div className='h-2 w-10 rounded-lg bg-zinc-200' />
                            </div>
                            <div className='space-y-1.5 rounded-md bg-zinc-800 p-2'>
                              <div className='h-2 w-8 rounded-lg bg-zinc-500' />
                              <div className='h-2 w-10 rounded-lg bg-zinc-500' />
                            </div>
                          </div>
                        </div>
                        <span className='block pt-1.5 text-center text-xs font-medium'>
                          System
                        </span>
                      </FormLabel>
                    </FormItem>
                  </RadioGroup>
                </FormItem>
              )}
            />
          </SettingsRow>

          <SettingsRow
            label='Theme color'
            description='Accent palette applied to primary buttons and focus rings.'
            htmlFor='appearance-theme-color'
          >
            <FormField
              control={form.control}
              name='themeColor'
              render={({ field }) => (
                <FormItem>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger
                        id='appearance-theme-color'
                        className='w-full sm:w-60'
                      >
                        <SelectValue placeholder='Select color' />
                      </SelectTrigger>
                    </FormControl>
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
                  <FormMessage />
                </FormItem>
              )}
            />
          </SettingsRow>

          <SettingsRow
            label='Body font'
            description='Primary typeface used for body text and tables.'
            htmlFor='appearance-font'
          >
            <FormField
              control={form.control}
              name='font'
              render={({ field }) => (
                <FormItem>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger
                        id='appearance-font'
                        className='w-full sm:w-60'
                      >
                        <SelectValue placeholder='Select body font' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {fonts.map((item) => (
                        <SelectItem key={item} value={item}>
                          {FONT_LABELS[item]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </SettingsRow>

          <SettingsRow
            label='Display font'
            description='Heading typeface applied to h1–h3 titles.'
            htmlFor='appearance-display-font'
          >
            <FormField
              control={form.control}
              name='displayFont'
              render={({ field }) => (
                <FormItem>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger
                        id='appearance-display-font'
                        className='w-full sm:w-60'
                      >
                        <SelectValue placeholder='Select display font' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {displayFonts.map((item) => (
                        <SelectItem key={item} value={item}>
                          {DISPLAY_FONT_LABELS[item]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </SettingsRow>
        </SettingsCard>
      </form>
    </Form>
  )
}
