import { describe, it, expect } from 'vitest'
import { createRecordingBatchModel } from '../../models/recordingbatch.js'

const validInput = {
  sessionId: 1,
  fromMeasure: 1,
  toMeasure: 32,
  armedRecordings: [
    { label: 'REC 1', source: 'Violin' },
    { label: 'REC 2', source: 'Cello' }
  ]
}

describe('createRecordingBatchModel', () => {
  it('returns a valid recording batch object', () => {
    const batch = createRecordingBatchModel(validInput)
    expect(batch.sessionId).toBe(1)
    expect(batch.fromMeasure).toBe(1)
    expect(batch.toMeasure).toBe(32)
    expect(batch.entries).toHaveLength(2)
  })

  it('maps armed recordings to entries correctly', () => {
    const batch = createRecordingBatchModel(validInput)
    expect(batch.entries[0].channel).toBe('REC 1')
    expect(batch.entries[0].source).toBe('Violin')
  })

  it('falls back to label if source is missing', () => {
    const input = {
      ...validInput,
      armedRecordings: [{ label: 'REC 1' }]
    }
    const batch = createRecordingBatchModel(input)
    expect(batch.entries[0].source).toBe('REC 1')
  })

  it('throws if sessionId is missing', () => {
    const { sessionId, ...rest } = validInput
    expect(() => createRecordingBatchModel(rest)).toThrow('sessionId is required')
  })

  it('throws if fromMeasure is missing', () => {
    const { fromMeasure, ...rest } = validInput
    expect(() => createRecordingBatchModel(rest)).toThrow('fromMeasure is required')
  })

  it('throws if armedRecordings is not an array', () => {
    expect(() => createRecordingBatchModel({ ...validInput, armedRecordings: null }))
      .toThrow('armedRecordings must be an array')
  })
})