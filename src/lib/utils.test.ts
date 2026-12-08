import { describe, expect, it } from 'vitest'
import {
  getDisplayNameInitials,
  getPageNumbers,
  getSafeRedirectPath,
} from './utils'

describe('getPageNumbers', () => {
  it('returns all pages when total is at most 5', () => {
    expect(getPageNumbers(1, 3)).toEqual([1, 2, 3])
    expect(getPageNumbers(3, 5)).toEqual([1, 2, 3, 4, 5])
  })

  it('shows ellipsis near the beginning', () => {
    expect(getPageNumbers(1, 10)).toEqual([1, 2, 3, 4, '...', 10])
    expect(getPageNumbers(3, 10)).toEqual([1, 2, 3, 4, '...', 10])
  })

  it('shows ellipsis near the end', () => {
    expect(getPageNumbers(10, 10)).toEqual([1, '...', 7, 8, 9, 10])
    expect(getPageNumbers(9, 10)).toEqual([1, '...', 7, 8, 9, 10])
  })

  it('shows ellipsis on both side in the middle', () => {
    expect(getPageNumbers(5, 10)).toEqual([1, '...', 4, 5, 6, '...', 10])
  })

  it('handles current page greater than total pages', () => {
    expect(getPageNumbers(6, 5)).toEqual([1, 2, 3, 4, 5])
    expect(getPageNumbers(11, 10)).toEqual([1, '...', 7, 8, 9, 10])
  })
})

describe('getDisplayNameInitials', () => {
  it('uses first and last word initials for multi-word names', () => {
    expect(getDisplayNameInitials('Demo Admin')).toBe('DA')
    expect(getDisplayNameInitials('  Alya   Putri   Pratama ')).toBe('AP')
  })

  it('uses first two characters for single-word names', () => {
    expect(getDisplayNameInitials('Volum')).toBe('VO')
    expect(getDisplayNameInitials('A')).toBe('A')
  })

  it('returns ? when display name is blank', () => {
    expect(getDisplayNameInitials('   ')).toBe('?')
  })
})

describe('getSafeRedirectPath', () => {
  it('allows relative same-origin paths with query strings', () => {
    expect(getSafeRedirectPath('/settings?tab=profile')).toBe(
      '/settings?tab=profile'
    )
    expect(getSafeRedirectPath('/users')).toBe('/users')
  })

  it('rejects external URLs, protocol-relative URLs, and scripts', () => {
    expect(getSafeRedirectPath('https://example.com')).toBe('/')
    expect(getSafeRedirectPath('//example.com')).toBe('/')
    expect(getSafeRedirectPath('javascript:alert(1)')).toBe('/')
    expect(getSafeRedirectPath('   ')).toBe('/')
    expect(getSafeRedirectPath(undefined, '/tasks')).toBe('/tasks')
  })
})
