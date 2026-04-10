import { describe, it, expect } from 'vitest'
import { createSessionModel } from '../../models/session.js'

const validInput = {
  versionId: 1,
  compositionId: 1,
  host: 'sameer',
  location: 'Studio A',
  type: 'Rehearsal',
  midiFileId: null,
  existingSessions: []
}

describe('createSessionModel', () => {
  it('returns a valid session object', () => {
    const session = createSessionModel(validInput)
    expect(session.status).toBe('Active')
    expect(session.host).toBe('sameer')
    expect(session.endedAt).toBeNull()
    expect(session.recordings).toBeDefined()
  })

  it('generates title Session 01 when no existing sessions', () => {
    const session = createSessionModel(validInput)
    expect(session.title).toBe('Session 01')
  })

  it('generates correct title based on existing session count', () => {
    const input = {
      ...validInput,
      existingSessions: [{ versionId: 1 }, { versionId: 1 }]
    }
    const session = createSessionModel(input)
    expect(session.title).toBe('Session 03')
  })

  it('throws if versionId is missing', () => {
    const { versionId, ...rest } = validInput
    expect(() => createSessionModel(rest)).toThrow('versionId is required')
  })

  it('throws if host is missing', () => {
    const { host, ...rest } = validInput
    expect(() => createSessionModel(rest)).toThrow('host is required')
  })
})