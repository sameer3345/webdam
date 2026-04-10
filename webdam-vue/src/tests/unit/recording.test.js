import { describe, it, expect } from 'vitest'
import { createRecordingModel, createDefaultRecordings } from '../../models/recording.js'

describe('createRecordingModel', () => {
  it('returns a valid recording object', () => {
    const recording = createRecordingModel({ id: 1, label: 'REC 1' })
    expect(recording.id).toBe(1)
    expect(recording.label).toBe('REC 1')
    expect(recording.source).toBe('')
    expect(recording.armed).toBe(false)
  })

  it('throws if id is missing', () => {
    expect(() => createRecordingModel({ label: 'REC 1' })).toThrow('id is required')
  })

  it('throws if label is missing', () => {
    expect(() => createRecordingModel({ id: 1 })).toThrow('label is required')
  })
})

describe('createDefaultRecordings', () => {
  it('returns 4 recordings', () => {
    const recordings = createDefaultRecordings()
    expect(recordings).toHaveLength(4)
  })

  it('all recordings are unarmed by default', () => {
    const recordings = createDefaultRecordings()
    recordings.forEach(r => expect(r.armed).toBe(false))
  })

  it('recordings are labeled REC 1 through REC 4', () => {
    const recordings = createDefaultRecordings()
    expect(recordings[0].label).toBe('REC 1')
    expect(recordings[3].label).toBe('REC 4')
  })
})