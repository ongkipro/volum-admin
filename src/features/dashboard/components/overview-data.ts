export const overviewData = [
  { name: 'Jan', total: 2400 },
  { name: 'Feb', total: 4850 },
  { name: 'Mar', total: 3620 },
  { name: 'Apr', total: 2980 },
  { name: 'May', total: 4120 },
  { name: 'Jun', total: 5490 },
  { name: 'Jul', total: 3150 },
  { name: 'Aug', total: 3780 },
  { name: 'Sep', total: 4640 },
  { name: 'Oct', total: 3920 },
  { name: 'Nov', total: 4380 },
  { name: 'Dec', total: 5120 },
] as const

export function buildOverviewCsv(
  rows: readonly { name: string; total: number }[] = overviewData
) {
  const lines = [
    'month,revenue_usd',
    ...rows.map((r) => `${r.name},${r.total}`),
  ]
  return `${lines.join('\n')}\n`
}
