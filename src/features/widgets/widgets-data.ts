export const FITNESS_HEART_RATE = [
  { time: '06:00', bpm: 62 },
  { time: '09:00', bpm: 78 },
  { time: '12:00', bpm: 134 },
  { time: '15:00', bpm: 84 },
  { time: '18:00', bpm: 148 },
  { time: '21:00', bpm: 68 },
]

export const FITNESS_WEEKLY_DISTANCE = [
  { day: 'Mon', km: 5.2 },
  { day: 'Tue', km: 7.4 },
  { day: 'Wed', km: 4.1 },
  { day: 'Thu', km: 8.6 },
  { day: 'Fri', km: 6.3 },
  { day: 'Sat', km: 11.2 },
  { day: 'Sun', km: 5.8 },
]

export const FITNESS_WEIGHT_SERIES = [
  { wk: 'W1', kg: 73.4 },
  { wk: 'W2', kg: 72.9 },
  { wk: 'W3', kg: 72.5 },
  { wk: 'W4', kg: 71.8 },
]

type DailyActivityDay = {
  id: string
  dayLabel: string
  dateNum: string
  steps: number
  stepsGoal: number
  calories: number
  caloriesGoal: number
  waterLiters: number
  waterGoal: number
  mindfulnessMin: number
  mindfulnessGoal: number
  hourly: { hr: string; active: number }[]
}

export const FITNESS_DAILY_ACTIVITY: DailyActivityDay[] = [
  {
    id: 'mon-23',
    dayLabel: 'Mon',
    dateNum: '23',
    steps: 8240,
    stepsGoal: 10000,
    calories: 510,
    caloriesGoal: 600,
    waterLiters: 2.5,
    waterGoal: 3.0,
    mindfulnessMin: 12,
    mindfulnessGoal: 15,
    hourly: [
      { hr: '6a', active: 28 },
      { hr: '9a', active: 18 },
      { hr: '12p', active: 35 },
      { hr: '3p', active: 22 },
      { hr: '6p', active: 44 },
    ],
  },
  {
    id: 'tue-24',
    dayLabel: 'Tue',
    dateNum: '24',
    steps: 6830,
    stepsGoal: 10000,
    calories: 410,
    caloriesGoal: 600,
    waterLiters: 2.2,
    waterGoal: 3.0,
    mindfulnessMin: 8,
    mindfulnessGoal: 15,
    hourly: [
      { hr: '6a', active: 32 },
      { hr: '9a', active: 14 },
      { hr: '12p', active: 24 },
      { hr: '3p', active: 19 },
      { hr: '6p', active: 36 },
    ],
  },
  {
    id: 'wed-25',
    dayLabel: 'Wed',
    dateNum: '25',
    steps: 9410,
    stepsGoal: 10000,
    calories: 560,
    caloriesGoal: 600,
    waterLiters: 2.8,
    waterGoal: 3.0,
    mindfulnessMin: 15,
    mindfulnessGoal: 15,
    hourly: [
      { hr: '6a', active: 40 },
      { hr: '9a', active: 20 },
      { hr: '12p', active: 30 },
      { hr: '3p', active: 26 },
      { hr: '6p', active: 48 },
    ],
  },
  {
    id: 'thu-26',
    dayLabel: 'Thu',
    dateNum: '26',
    steps: 7190,
    stepsGoal: 10000,
    calories: 440,
    caloriesGoal: 600,
    waterLiters: 2.0,
    waterGoal: 3.0,
    mindfulnessMin: 10,
    mindfulnessGoal: 15,
    hourly: [
      { hr: '6a', active: 24 },
      { hr: '9a', active: 16 },
      { hr: '12p', active: 28 },
      { hr: '3p', active: 22 },
      { hr: '6p', active: 34 },
    ],
  },
  {
    id: 'fri-27',
    dayLabel: 'Fri',
    dateNum: '27',
    steps: 10420,
    stepsGoal: 10000,
    calories: 615,
    caloriesGoal: 600,
    waterLiters: 3.0,
    waterGoal: 3.0,
    mindfulnessMin: 15,
    mindfulnessGoal: 15,
    hourly: [
      { hr: '6a', active: 46 },
      { hr: '9a', active: 22 },
      { hr: '12p', active: 34 },
      { hr: '3p', active: 28 },
      { hr: '6p', active: 52 },
    ],
  },
  {
    id: 'sat-28',
    dayLabel: 'Sat',
    dateNum: '28',
    steps: 11200,
    stepsGoal: 10000,
    calories: 640,
    caloriesGoal: 600,
    waterLiters: 2.9,
    waterGoal: 3.0,
    mindfulnessMin: 15,
    mindfulnessGoal: 15,
    hourly: [
      { hr: '6a', active: 38 },
      { hr: '9a', active: 42 },
      { hr: '12p', active: 30 },
      { hr: '3p', active: 26 },
      { hr: '6p', active: 36 },
    ],
  },
  {
    id: 'sun-29',
    dayLabel: 'Sun',
    dateNum: '29',
    steps: 5600,
    stepsGoal: 10000,
    calories: 320,
    caloriesGoal: 600,
    waterLiters: 1.9,
    waterGoal: 3.0,
    mindfulnessMin: 15,
    mindfulnessGoal: 15,
    hourly: [
      { hr: '6a', active: 18 },
      { hr: '9a', active: 22 },
      { hr: '12p', active: 26 },
      { hr: '3p', active: 14 },
      { hr: '6p', active: 24 },
    ],
  },
]

export const ECOM_WIDGET_FUNNEL = [
  { label: 'Product Views', valueLabel: '48,200', percent: 100 },
  {
    label: 'Added to Cart',
    valueLabel: '12,840',
    percent: 27,
    sublabel: '26.6%',
  },
  {
    label: 'Checkout Started',
    valueLabel: '6,410',
    percent: 13,
    sublabel: '13.3%',
  },
  {
    label: 'Order Completed',
    valueLabel: '4,180',
    percent: 9,
    sublabel: '8.7%',
  },
]

export const ECOM_PROMO_CODES = [
  { code: 'HOLIDAY20', uses: 642, revenue: '$41,280', avgOff: '20%' },
  { code: 'VIPSHIP', uses: 318, revenue: '$26,410', avgOff: 'Free Ship' },
  { code: 'WELCOME10', uses: 495, revenue: '$18,920', avgOff: '10%' },
]

export const ANALYTICS_TRAFFIC_PIE = [
  { name: 'Organic', value: 46, fill: 'var(--chart-1)' },
  { name: 'Direct', value: 28, fill: 'var(--chart-2)' },
  { name: 'Social', value: 16, fill: 'var(--chart-3)' },
  { name: 'Email', value: 10, fill: 'var(--chart-4)' },
]

export const ANALYTICS_COHORTS = [
  { cohort: 'Nov W1', w0: '100%', w1: '64%', w2: '52%', w3: '46%', w4: '42%' },
  { cohort: 'Nov W2', w0: '100%', w1: '68%', w2: '56%', w3: '49%', w4: '—' },
  { cohort: 'Nov W3', w0: '100%', w1: '71%', w2: '59%', w3: '—', w4: '—' },
  { cohort: 'Nov W4', w0: '100%', w1: '73%', w2: '—', w3: '—', w4: '—' },
]
