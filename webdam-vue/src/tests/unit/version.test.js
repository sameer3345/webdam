import { describe, it, expect } from 'vitest'
import { createVersionModel } from '../../models/version.js'

const validInput = {
  compositionId: 1,
  label: 'v1.0'
}

describe('createVersionModel', () => {
  it('returns a valid version object', () => {
    const version = createVersionModel(validInput)
    expect(version.label).toBe('v1.0')
    expect(version.compositionId).toBe(1)
    expect(version.midiFiles).toEqual([])
    expect(version.timeline).toEqual([])
  })

  it('sets createdAt to todays date', () => {
    const version = createVersionModel(validInput)
    const today = new Date().toISOString().split('T')[0]
    expect(version.createdAt).toBe(today)
  })

  it('casts compositionId to a number', () => {
    const version = createVersionModel({ ...validInput, compositionId: '2' })
    expect(version.compositionId).toBe(2)
  })

  it('throws if compositionId is missing', () => {
    const { compositionId, ...rest } = validInput
    expect(() => createVersionModel(rest)).toThrow('compositionId is required')
  })

  it('throws if label is missing', () => {
    const { label, ...rest } = validInput
    expect(() => createVersionModel(rest)).toThrow('label is required')
  })
})