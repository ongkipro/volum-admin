import { useEffect, useRef, useState } from 'react'
import { z } from 'zod'
import { useFieldArray, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, X } from 'lucide-react'
import { toast } from 'sonner'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { SettingsCard, SettingsRow } from '@/components/settings/settings-card'

const profileFormSchema = z.object({
  username: z
    .string('Please enter your username.')
    .min(2, 'Username must be at least 2 characters.')
    .max(30, 'Username must not be longer than 30 characters.'),
  email: z.email({
    error: (iss) =>
      iss.input === undefined
        ? 'Please select an email to display.'
        : undefined,
  }),
  bio: z.string().min(4, 'Bio must be at least 4 characters.').max(160),
  urls: z
    .array(
      z.object({
        value: z.url('Please enter a valid URL.'),
      })
    )
    .max(5),
})

type ProfileFormValues = z.infer<typeof profileFormSchema>

const defaultValues: ProfileFormValues = {
  username: 'tobybelhome',
  email: 'toby@volum.dev',
  bio: 'Design systems engineer building reusable admin patterns with shadcn and React.',
  urls: [
    { value: 'https://volum.dev' },
    { value: 'https://github.com/ongkipro' },
  ],
}

const AVATAR_TONES = [
  'bg-primary text-primary-foreground',
  'bg-emerald-600 text-white',
  'bg-blue-600 text-white',
  'bg-amber-600 text-white',
]

export function ProfileForm() {
  const [avatarToneIdx, setAvatarToneIdx] = useState(0)
  const [avatarVisible, setAvatarVisible] = useState(true)
  const [avatarSrc, setAvatarSrc] = useState<string | null>(null)
  const [avatarDirty, setAvatarDirty] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const objectUrlRef = useRef<string | null>(null)

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current)
      }
    }
  }, [])

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues,
    mode: 'onChange',
  })

  const { fields, append, remove } = useFieldArray({
    name: 'urls',
    control: form.control,
  })

  const bioValue =
    useWatch({
      control: form.control,
      name: 'bio',
    }) ?? ''

  const onSubmit = (data: ProfileFormValues) => {
    form.reset(data)
    setAvatarDirty(false)
    toast.success('Profile preferences saved.')
  }

  return (
    <Form {...form}>
      <form id='settings-profile-form' onSubmit={form.handleSubmit(onSubmit)}>
        <SettingsCard
          title='Profile'
          description='This is how other people see you across the dashboard.'
          formId='settings-profile-form'
          hint='Your username can be changed once every 30 days.'
          isDirty={form.formState.isDirty || avatarDirty}
          onReset={() => {
            if (objectUrlRef.current) {
              URL.revokeObjectURL(objectUrlRef.current)
              objectUrlRef.current = null
            }
            if (fileRef.current) fileRef.current.value = ''
            setAvatarToneIdx(0)
            setAvatarVisible(true)
            setAvatarSrc(null)
            setAvatarDirty(false)
            form.reset()
          }}
        >
          <SettingsRow
            label='Avatar'
            description='PNG, JPG or GIF, up to 2 MB.'
          >
            <div className='flex items-center gap-3'>
              <input
                ref={fileRef}
                type='file'
                accept='image/*'
                aria-label='Upload avatar image'
                className='hidden'
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (!file) return
                  if (file.size > 2 * 1024 * 1024) {
                    toast.error('Avatar must be 2 MB or smaller.')
                    e.target.value = ''
                    return
                  }
                  if (objectUrlRef.current) {
                    URL.revokeObjectURL(objectUrlRef.current)
                  }
                  const nextUrl = URL.createObjectURL(file)
                  objectUrlRef.current = nextUrl
                  setAvatarVisible(true)
                  setAvatarSrc(nextUrl)
                  setAvatarDirty(true)
                  e.target.value = ''
                  toast.success(`Uploaded avatar "${file.name}".`)
                }}
              />
              <Avatar className='size-12 border'>
                {avatarVisible && avatarSrc && (
                  <AvatarImage src={avatarSrc} alt='Profile avatar' />
                )}
                <AvatarFallback
                  className={
                    avatarVisible
                      ? AVATAR_TONES[avatarToneIdx]
                      : 'bg-muted text-muted-foreground'
                  }
                >
                  {avatarVisible ? 'TB' : '--'}
                </AvatarFallback>
              </Avatar>
              <Button
                type='button'
                variant='outline'
                size='sm'
                onClick={() => {
                  if (fileRef.current) {
                    fileRef.current.click()
                    return
                  }
                  setAvatarVisible(true)
                  setAvatarToneIdx((i) => (i + 1) % AVATAR_TONES.length)
                  setAvatarDirty(true)
                  toast.success('Updated avatar preview.')
                }}
              >
                Change
              </Button>
              <Button
                type='button'
                variant='ghost'
                size='sm'
                disabled={!avatarVisible}
                onClick={() => {
                  if (objectUrlRef.current) {
                    URL.revokeObjectURL(objectUrlRef.current)
                    objectUrlRef.current = null
                  }
                  if (fileRef.current) fileRef.current.value = ''
                  setAvatarVisible(false)
                  setAvatarSrc(null)
                  setAvatarDirty(true)
                  toast.info('Removed avatar preview.')
                }}
              >
                Remove
              </Button>
            </div>
          </SettingsRow>

          <SettingsRow
            label='Username'
            description='Your public handle across team comments and activity logs.'
            htmlFor='profile-username'
          >
            <FormField
              control={form.control}
              name='username'
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <div className='flex items-center overflow-hidden rounded-md border border-input focus-within:ring-2 focus-within:ring-ring/50'>
                      <span className='border-e bg-muted/50 px-3 py-2 text-sm text-muted-foreground'>
                        volum.dev/
                      </span>
                      <Input
                        id='profile-username'
                        className='border-0 shadow-none focus-visible:ring-0'
                        placeholder='demo_admin'
                        {...field}
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </SettingsRow>

          <SettingsRow
            label='Public email'
            description='Only verified addresses can be shown on your profile.'
            htmlFor='profile-email'
          >
            <FormField
              control={form.control}
              name='email'
              render={({ field }) => (
                <FormItem>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger id='profile-email' className='w-full'>
                        <SelectValue placeholder='Select a verified email' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value='toby@volum.dev'>
                        toby@volum.dev
                      </SelectItem>
                      <SelectItem value='hello@volum.dev'>
                        hello@volum.dev
                      </SelectItem>
                      <SelectItem value='support@volum.dev'>
                        support@volum.dev
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </SettingsRow>

          <SettingsRow
            label='Bio'
            description='A short introduction shown on your profile card.'
            htmlFor='profile-bio'
          >
            <FormField
              control={form.control}
              name='bio'
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Textarea
                      id='profile-bio'
                      placeholder='Tell us a little bit about yourself'
                      className='resize-none'
                      rows={3}
                      maxLength={160}
                      {...field}
                    />
                  </FormControl>
                  <div className='flex items-center justify-between text-xs text-muted-foreground'>
                    <FormMessage />
                    <span className='ms-auto tabular-nums'>
                      {bioValue.length}/160
                    </span>
                  </div>
                </FormItem>
              )}
            />
          </SettingsRow>

          <SettingsRow
            label='Links'
            description='Your website, blog or social profiles. Up to 5 links.'
          >
            <div className='space-y-2.5'>
              {fields.map((item, index) => (
                <FormField
                  key={item.id}
                  control={form.control}
                  name={`urls.${index}.value`}
                  render={({ field }) => (
                    <FormItem>
                      <div className='flex items-center gap-2'>
                        <FormControl>
                          <Input
                            type='url'
                            placeholder='https://'
                            aria-label={`Link ${index + 1}`}
                            {...field}
                          />
                        </FormControl>
                        <Button
                          type='button'
                          variant='ghost'
                          size='icon'
                          aria-label={`Remove link ${index + 1}`}
                          className='size-9 shrink-0'
                          onClick={() => remove(index)}
                        >
                          <X className='size-4' aria-hidden='true' />
                        </Button>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}
              {fields.length < 5 && (
                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  className='gap-1.5'
                  onClick={() => append({ value: '' })}
                >
                  <Plus className='size-3.5' aria-hidden='true' />
                  Add link
                </Button>
              )}
            </div>
          </SettingsRow>
        </SettingsCard>
      </form>
    </Form>
  )
}
