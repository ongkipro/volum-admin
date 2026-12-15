import { describe, expect, it } from 'vitest'
import { buildOverviewCsv, overviewData } from './overview-data'

describe('buildOverviewCsv', () => {
  it('serializes overview revenue rows with a CSV header', () => {
    const csv = buildOverviewCsv()
    const lines = csv.trim().split('\n')

    expect(lines[0]).toBe('month,revenue_usd')
    expect(lines).toHaveLength(overviewData.length + 1)
    expect(lines[1]).toBe(`Jan,${overviewData[0].total}`)
    expect(lines[lines.length - 1]).toBe(
      `Dec,${overviewData[overviewData.length - 1].total}`
    )
  })
})
