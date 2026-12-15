import { useState } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { CaretSortIcon, CheckIcon } from '@radix-ui/react-icons'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { DatePicker } from '@/components/date-picker'
import { PasswordInput } from '@/components/password-input'
import { SettingsCard, SettingsRow } from '@/components/settings/settings-card'

const languages = [
  { label: 'English', value: 'en' },
  { label: 'Indonesian', value: 'id' },
  { label: 'French', value: 'fr' },
  { label: 'German', value: 'de' },
  { label: 'Spanish', value: 'es' },
  { label: 'Portuguese', value: 'pt' },
  { label: 'Japanese', value: 'ja' },
  { label: 'Korean', value: 'ko' },
  { label: 'Chinese', value: 'zh' },
] as const

const accountFormSchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters.')
    .max(30, 'Name must not be longer than 30 characters.'),
  dob: z.date('Please select your date of birth.'),
  language: z.string('Please select a language.'),
})

type AccountFormValues = z.infer<typeof accountFormSchema>

const defaultAccountValues: AccountFormValues = {
  name: 'Toby Belhome',
  dob: new Date(1991, 3, 18),
  language: 'en',
}

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password.'),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters.')
      .regex(
        /(?=.*[A-Za-z])(?=.*\d)/,
        'New password must contain at least one letter and one number.'
      ),
    confirmPassword: z.string().min(1, 'Confirm your new password.'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  })

type PasswordFormValues = z.infer<typeof passwordSchema>

export function AccountForm() {
  const [langOpen, setLangOpen] = useState(false)
  const accountForm = useForm<AccountFormValues>({
    resolver: zodResolver(accountFormSchema),
    defaultValues: defaultAccountValues,
  })

  const passwordForm = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  })

  const onSaveAccount = (data: AccountFormValues) => {
    accountForm.reset(data)
    toast.success('Account details updated.')
  }

  const onSavePassword = () => {
    passwordForm.reset()
    toast.success('Password updated (demo).')
  }

  return (
    <div className='space-y-6'>
      <Form {...accountForm}>
        <form
          id='settings-account-form'
          onSubmit={accountForm.handleSubmit(onSaveAccount)}
        >
          <SettingsCard
            title='Account'
            description='Personal details used on invoices and in emails.'
            formId='settings-account-form'
            isDirty={accountForm.formState.isDirty}
            onReset={() => accountForm.reset()}
          >
            <SettingsRow
              label='Full name'
              description='Displayed on receipts, workspace mentions, and exports.'
              htmlFor='account-full-name'
            >
              <FormField
                control={accountForm.control}
                name='name'
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        id='account-full-name'
                        placeholder='Your name'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </SettingsRow>

            <SettingsRow
              label='Date of birth'
              description='Used for identity verification and compliance checks.'
            >
              <FormField
                control={accountForm.control}
                name='dob'
                render={({ field }) => (
                  <FormItem>
                    <DatePicker
                      selected={field.value}
                      onSelect={field.onChange}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
            </SettingsRow>

            <SettingsRow
              label='Language'
              description='Default language used for notifications and exports.'
            >
              <FormField
                control={accountForm.control}
                name='language'
                render={({ field }) => (
                  <FormItem>
                    <Popover open={langOpen} onOpenChange={setLangOpen}>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            type='button'
                            variant='outline'
                            role='combobox'
                            aria-expanded={langOpen}
                            aria-label='Select language'
                            className={cn(
                              'w-full justify-between font-normal sm:w-60',
                              !field.value && 'text-muted-foreground'
                            )}
                          >
                            {field.value
                              ? languages.find((l) => l.value === field.value)
                                  ?.label
                              : 'Select language'}
                            <CaretSortIcon className='ms-2 size-4 shrink-0 opacity-50' />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className='w-60 p-0'>
                        <Command>
                          <CommandInput placeholder='Search language...' />
                          <CommandEmpty>No language found.</CommandEmpty>
                          <CommandGroup>
                            <CommandList>
                              {languages.map((language) => (
                                <CommandItem
                                  value={language.label}
                                  key={language.value}
                                  onSelect={() => {
                                    accountForm.setValue(
                                      'language',
                                      language.value,
                                      { shouldDirty: true }
                                    )
                                    setLangOpen(false)
                                  }}
                                >
                                  <CheckIcon
                                    className={cn(
                                      'size-4',
                                      language.value === field.value
                                        ? 'opacity-100'
                                        : 'opacity-0'
                                    )}
                                  />
                                  {language.label}
                                </CommandItem>
                              ))}
                            </CommandList>
                          </CommandGroup>
                        </Command>
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </SettingsRow>
          </SettingsCard>
        </form>
      </Form>

      <Form {...passwordForm}>
        <form
          id='settings-password-form'
          onSubmit={passwordForm.handleSubmit(onSavePassword)}
        >
          <SettingsCard
            title='Password'
            description='Use a strong password you do not use anywhere else.'
            formId='settings-password-form'
            submitLabel='Update password'
            hint='Minimum 8 characters with letters and numbers.'
            isDirty={passwordForm.formState.isDirty}
            onReset={() => passwordForm.reset()}
          >
            <SettingsRow
              label='Current password'
              htmlFor='account-current-password'
            >
              <FormField
                control={passwordForm.control}
                name='currentPassword'
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <PasswordInput
                        id='account-current-password'
                        autoComplete='current-password'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </SettingsRow>

            <SettingsRow label='New password' htmlFor='account-new-password'>
              <FormField
                control={passwordForm.control}
                name='newPassword'
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <PasswordInput
                        id='account-new-password'
                        autoComplete='new-password'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </SettingsRow>

            <SettingsRow
              label='Confirm password'
              htmlFor='account-confirm-password'
            >
              <FormField
                control={passwordForm.control}
                name='confirmPassword'
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <PasswordInput
                        id='account-confirm-password'
                        autoComplete='new-password'
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </SettingsRow>
          </SettingsCard>
        </form>
      </Form>
    </div>
  )
}
