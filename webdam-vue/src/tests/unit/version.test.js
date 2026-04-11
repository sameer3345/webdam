import { describe, it, expect } from 'vitest'
import { createVersionModel } from '../../models/version.js'

const validInput = {
  compositionId: 1,
  name: 'april revisie',
  existingVersions: []
}

describe('createVersionModel', () => {
  it('returns a valid version object', () => {
    const version = createVersionModel(validInput)
    expect(version.label).toBe('v1 — april revisie')
    expect(version.versionNumber).toBe(1)
    expect(version.name).toBe('april revisie')
    expect(version.compositionId).toBe(1)
    expect(version.midiFiles).toHaveLength(1)
    expect(version.midiFiles[0].isMock).toBe(true)
    expect(version.timeline).toHaveLength(7)
  })

  it('sets createdAt to todays date', () => {
    const version = createVersionModel(validInput)
    const today = new Date().toISOString().split('T')[0]
    expect(version.createdAt).toBe(today)
  })

  it('calculates version number based on existing versions', () => {
    const input = {
      ...validInput,
      existingVersions: [
        { versionNumber: 1 },
        { versionNumber: 2 }
      ]
    }
    const version = createVersionModel(input)
    expect(version.versionNumber).toBe(3)
    expect(version.label).toBe('v3 — april revisie')
  })

  it('casts compositionId to a number', () => {
    const version = createVersionModel({ ...validInput, compositionId: '2' })
    expect(version.compositionId).toBe(2)
  })

  it('throws if compositionId is missing', () => {
    const { compositionId, ...rest } = validInput
    expect(() => createVersionModel(rest)).toThrow('compositionId is required')
  })

  it('throws if name is missing', () => {
    const { name, ...rest } = validInput
    expect(() => createVersionModel(rest)).toThrow('name is required')
  })

  it('throws if existingVersions is not an array', () => {
    expect(() => createVersionModel({ ...validInput, existingVersions: null }))
      .toThrow('existingVersions must be an array')
  })
})