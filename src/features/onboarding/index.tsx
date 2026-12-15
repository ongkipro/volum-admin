import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Camera,
  Check,
  Code,
  Dumbbell,
  FileText,
  Gamepad2,
  HeartPulse,
  Megaphone,
  Music,
  Palette,
  PenLine,
  Pizza,
  Plane,
  Rocket,
  Shirt,
  Trophy,
  Wallet,
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { AppHeader } from '@/components/layout/app-header'
import { Main } from '@/components/layout/main'

const TOPICS = [
  { id: 'technology', label: 'Technology', icon: Code },
  { id: 'design', label: 'Design', icon: Palette },
  { id: 'marketing', label: 'Marketing', icon: Megaphone },
  { id: 'finance', label: 'Finance', icon: Wallet },
  { id: 'healthcare', label: 'Healthcare', icon: HeartPulse },
  { id: 'education', label: 'Education', icon: BookOpen },
  { id: 'sports', label: 'Sports', icon: Trophy },
  { id: 'travel', label: 'Travel', icon: Plane },
  { id: 'food', label: 'Food', icon: Pizza },
  { id: 'music', label: 'Music', icon: Music },
  { id: 'art', label: 'Art', icon: PenLine },
  { id: 'photography', label: 'Photography', icon: Camera },
  { id: 'writing', label: 'Writing', icon: FileText },
  { id: 'gaming', label: 'Gaming', icon: Gamepad2 },
  { id: 'fitness', label: 'Fitness', icon: Dumbbell },
  { id: 'fashion', label: 'Fashion', icon: Shirt },
]

const TEAM_SIZES = ['Just me', '2–10', '11–50', '50+']
const ROLES = [
  'Founder / Executive',
  'Product Manager',
  'Engineering',
  'Operations',
]
const STEP_LABELS = ['1. Interests', '2. Team & Workspace', '3. Launch']

export function OnboardingFlow() {
  const navigate = useNavigate()
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [selectedTopics, setSelectedTopics] = useState<string[]>([])
  const [workspaceName, setWorkspaceName] = useState('Volum Operations')
  const [teamSize, setTeamSize] = useState('2–10')
  const [primaryRole, setPrimaryRole] = useState(ROLES[1])

  const toggleTopic = (id: string) => {
    setSelectedTopics((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const stepProgress = step === 1 ? 33 : step === 2 ? 67 : 100

  return (
    <>
      <AppHeader />

      <Main>
        <h1 className='sr-only'>Workspace onboarding</h1>
        <div className='mx-auto max-w-2xl space-y-6 py-4'>
          <div className='space-y-3'>
            <div className='grid grid-cols-3 gap-2'>
              {STEP_LABELS.map((label, idx) => {
                const target = (idx + 1) as 1 | 2 | 3
                const completed = target < step
                const active = target === step
                return (
                  <button
                    key={label}
                    type='button'
                    disabled={target > step}
                    aria-current={active ? 'step' : undefined}
                    onClick={() => {
                      if (target < step) setStep(target)
                    }}
                    className={cn(
                      'rounded-md border px-2.5 py-2 text-start text-xs font-medium transition-colors',
                      active
                        ? 'border-primary bg-primary/10 text-primary'
                        : completed
                          ? 'border-border bg-card text-foreground hover:bg-accent'
                          : 'border-dashed text-muted-foreground opacity-70'
                    )}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
            <div className='flex items-center justify-between text-xs text-muted-foreground'>
              <span>Step {step} of 3</span>
              <span>{stepProgress}% complete</span>
            </div>
            <Progress value={stepProgress} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (step === 1 && selectedTopics.length > 0) setStep(2)
              else if (step === 2 && workspaceName.trim()) setStep(3)
            }}
          >
            <Card className='shadow-none'>
              {step === 1 && (
                <>
                  <CardHeader>
                    <h2 className='text-xl leading-none font-semibold tracking-tight'>
                      What sparks your interest?
                    </h2>
                    <CardDescription>
                      Pick at least one topic so we can tailor starter modules.
                      You can change these later.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className='grid grid-cols-2 gap-2.5 sm:grid-cols-4'>
                      {TOPICS.map((topic) => {
                        const Icon = topic.icon
                        const active = selectedTopics.includes(topic.id)
                        return (
                          <button
                            key={topic.id}
                            type='button'
                            aria-pressed={active}
                            onClick={() => toggleTopic(topic.id)}
                            className={cn(
                              'flex flex-col items-start gap-2 rounded-lg border p-3 text-start text-sm transition-colors',
                              active
                                ? 'border-primary bg-primary/5 font-medium text-foreground'
                                : 'border-border text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                            )}
                          >
                            <Icon className='size-4' aria-hidden='true' />
                            <span>{topic.label}</span>
                          </button>
                        )
                      })}
                    </div>
                  </CardContent>
                </>
              )}

              {step === 2 && (
                <>
                  <CardHeader>
                    <h2 className='text-xl leading-none font-semibold tracking-tight'>
                      Tell us about your team
                    </h2>
                    <CardDescription>
                      Configure your default workspace identity and seat range.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className='space-y-5'>
                    <div className='space-y-2'>
                      <Label htmlFor='onboarding-workspace'>
                        Workspace name
                      </Label>
                      <Input
                        id='onboarding-workspace'
                        value={workspaceName}
                        onChange={(e) => setWorkspaceName(e.target.value)}
                        placeholder='e.g. Volum Operations'
                      />
                    </div>
                    <div className='space-y-2'>
                      <Label htmlFor='onboarding-role'>Primary role</Label>
                      <Select
                        value={primaryRole}
                        onValueChange={setPrimaryRole}
                      >
                        <SelectTrigger id='onboarding-role'>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {ROLES.map((r) => (
                            <SelectItem key={r} value={r}>
                              {r}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className='space-y-2'>
                      <Label>Team size</Label>
                      <div className='grid grid-cols-2 gap-2.5 sm:grid-cols-4'>
                        {TEAM_SIZES.map((size) => {
                          const selected = teamSize === size
                          return (
                            <button
                              key={size}
                              type='button'
                              aria-pressed={selected}
                              onClick={() => setTeamSize(size)}
                              className={cn(
                                'rounded-lg border px-3 py-3 text-center text-sm font-medium transition-colors',
                                selected
                                  ? 'border-primary bg-primary text-primary-foreground'
                                  : 'border-border hover:bg-accent'
                              )}
                            >
                              {size}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  </CardContent>
                </>
              )}

              {step === 3 && (
                <>
                  <CardHeader>
                    <h2 className='flex items-center gap-2 text-xl leading-none font-semibold tracking-tight'>
                      <Rocket className='size-5' aria-hidden='true' />
                      Ready to launch
                    </h2>
                    <CardDescription>
                      Review your workspace setup before entering the dashboard.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className='space-y-4'>
                    <div className='rounded-lg border bg-muted/30 p-4 text-sm'>
                      <p className='font-semibold'>
                        {workspaceName.trim() || 'Volum Workspace'}
                      </p>
                      <p className='mt-0.5 text-xs text-muted-foreground'>
                        Team size: {teamSize} · Role: {primaryRole}
                      </p>
                    </div>
                    <div className='space-y-2'>
                      <p className='text-xs font-medium text-muted-foreground'>
                        Selected interests ({selectedTopics.length})
                      </p>
                      <div className='flex flex-wrap gap-1.5'>
                        {selectedTopics.map((id) => {
                          const topic = TOPICS.find((t) => t.id === id)
                          return (
                            <Badge
                              key={id}
                              variant='secondary'
                              className='gap-1'
                            >
                              <Check className='size-3' aria-hidden='true' />
                              {topic?.label ?? id}
                            </Badge>
                          )
                        })}
                      </div>
                    </div>
                  </CardContent>
                </>
              )}

              <CardFooter className='flex items-center justify-between border-t pt-4'>
                <Button
                  type='button'
                  variant='outline'
                  disabled={step === 1}
                  onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
                  className='gap-1.5'
                >
                  <ArrowLeft className='size-4' aria-hidden='true' />
                  Back
                </Button>

                {step < 3 ? (
                  <Button
                    type='submit'
                    disabled={
                      (step === 1 && selectedTopics.length === 0) ||
                      (step === 2 && !workspaceName.trim())
                    }
                    className='gap-1.5'
                  >
                    Continue
                    <ArrowRight className='size-4' aria-hidden='true' />
                  </Button>
                ) : (
                  <Button
                    type='button'
                    onClick={() => {
                      toast.success(
                        `Workspace "${workspaceName.trim()}" initialized (demo).`
                      )
                      navigate({ to: '/' })
                    }}
                    className='gap-1.5'
                  >
                    Launch workspace
                    <ArrowRight className='size-4' aria-hidden='true' />
                  </Button>
                )}
              </CardFooter>
            </Card>
          </form>
        </div>
      </Main>
    </>
  )
}
