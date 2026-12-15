import { describe, expect, it } from 'vitest'
import { isModuleEnabled } from './modules'

describe('isModuleEnabled', () => {
  it('returns true when moduleId is omitted or enabled by default', () => {
    expect(isModuleEnabled(undefined)).toBe(true)
    expect(isModuleEnabled('classic-dashboard')).toBe(true)
    expect(isModuleEnabled('ecommerce')).toBe(true)
    expect(isModuleEnabled('pos')).toBe(true)
    expect(isModuleEnabled('ai-apps')).toBe(true)
    expect(isModuleEnabled('widgets')).toBe(true)
  })

  it('respects explicit per-module boolean overrides for plug-and-play pruning', () => {
    const overrides = { pos: false, crypto: false, 'ai-apps': true }

    expect(isModuleEnabled('pos', overrides)).toBe(false)
    expect(isModuleEnabled('crypto', overrides)).toBe(false)
    expect(isModuleEnabled('ai-apps', overrides)).toBe(true)
    expect(isModuleEnabled('ecommerce', overrides)).toBe(true)
  })
})
