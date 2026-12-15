import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Switch } from '@/components/ui/switch'
import { SettingsCard, SettingsRow } from '@/components/settings/settings-card'

const notificationsFormSchema = z.object({
  type: z.enum(['all', 'mentions', 'none']),
  mobile: z.boolean(),
  communication_emails: z.boolean(),
  marketing_emails: z.boolean(),
  social_emails: z.boolean(),
  security_emails: z.boolean(),
})

type NotificationsFormValues = z.infer<typeof notificationsFormSchema>

const defaultValues: NotificationsFormValues = {
  type: 'mentions',
  mobile: true,
  communication_emails: true,
  marketing_emails: false,
  social_emails: true,
  security_emails: true,
}

export function NotificationsForm() {
  const form = useForm<NotificationsFormValues>({
    resolver: zodResolver(notificationsFormSchema),
    defaultValues,
  })

  const onSubmit = (data: NotificationsFormValues) => {
    form.reset(data)
    toast.success('Notification preferences updated.')
  }

  return (
    <Form {...form}>
      <form
        id='settings-notifications-form'
        onSubmit={form.handleSubmit(onSubmit)}
      >
        <SettingsCard
          title='Notifications'
          description='Choose what you hear about and where.'
          formId='settings-notifications-form'
          isDirty={form.formState.isDirty}
          onReset={() => form.reset()}
        >
          <SettingsRow
            label='Notify me about'
            description='Control which events trigger in-app notifications.'
          >
            <FormField
              control={form.control}
              name='type'
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      value={field.value}
                      className='flex flex-col gap-2.5'
                    >
                      <FormItem className='flex items-center gap-2.5 space-y-0'>
                        <FormControl>
                          <RadioGroupItem value='all' />
                        </FormControl>
                        <FormLabel className='font-normal'>
                          All new messages
                        </FormLabel>
                      </FormItem>
                      <FormItem className='flex items-center gap-2.5 space-y-0'>
                        <FormControl>
                          <RadioGroupItem value='mentions' />
                        </FormControl>
                        <FormLabel className='font-normal'>
                          Direct messages and mentions
                        </FormLabel>
                      </FormItem>
                      <FormItem className='flex items-center gap-2.5 space-y-0'>
                        <FormControl>
                          <RadioGroupItem value='none' />
                        </FormControl>
                        <FormLabel className='font-normal'>Nothing</FormLabel>
                      </FormItem>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </SettingsRow>

          <SettingsRow
            label='Mobile push notifications'
            description='Receive push notifications on signed-in mobile devices.'
            htmlFor='notif-mobile'
          >
            <FormField
              control={form.control}
              name='mobile'
              render={({ field }) => (
                <FormItem className='flex items-center justify-end'>
                  <FormControl>
                    <Switch
                      id='notif-mobile'
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </SettingsRow>

          <SettingsRow
            label='Communication emails'
            description='Receive emails about account activity and receipts.'
            htmlFor='notif-communication'
          >
            <FormField
              control={form.control}
              name='communication_emails'
              render={({ field }) => (
                <FormItem className='flex items-center justify-end'>
                  <FormControl>
                    <Switch
                      id='notif-communication'
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </SettingsRow>

          <SettingsRow
            label='Marketing emails'
            description='Receive emails about new templates, guides, and updates.'
            htmlFor='notif-marketing'
          >
            <FormField
              control={form.control}
              name='marketing_emails'
              render={({ field }) => (
                <FormItem className='flex items-center justify-end'>
                  <FormControl>
                    <Switch
                      id='notif-marketing'
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </SettingsRow>

          <SettingsRow
            label='Social emails'
            description='Receive emails for team invites and workspace mentions.'
            htmlFor='notif-social'
          >
            <FormField
              control={form.control}
              name='social_emails'
              render={({ field }) => (
                <FormItem className='flex items-center justify-end'>
                  <FormControl>
                    <Switch
                      id='notif-social'
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </SettingsRow>

          <SettingsRow
            label='Security emails'
            description='Critical sign-in and password alerts (always enabled).'
            htmlFor='notif-security'
          >
            <FormField
              control={form.control}
              name='security_emails'
              render={({ field }) => (
                <FormItem className='flex items-center justify-end'>
                  <FormControl>
                    <Switch
                      id='notif-security'
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      disabled
                      aria-readonly
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </SettingsRow>
        </SettingsCard>
      </form>
    </Form>
  )
}
