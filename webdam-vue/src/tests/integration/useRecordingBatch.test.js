import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useRecordingBatch } from '../../composables/useRecordingBatch.js'

vi.mock('../../services/api.js', () => ({
  getRecordingBatchesBySession: vi.fn(),
  createRecordingBatch: vi.fn(),
  deleteRecordingBatch: vi.fn()
}))

import { getRecordingBatchesBySession, createRecordingBatch, deleteRecordingBatch } from '../../services/api.js'

describe('useRecordingBatch', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('loadBatches populates batches from the API', async () => {
    getRecordingBatchesBySession.mockResolvedValue([
      { id: '1', sessionId: '101', fromMeasure: 1, toMeasure: 10 }
    ])

    const { batches, loadBatches } = useRecordingBatch()
    await loadBatches('101')

    expect(batches.value).toHaveLength(1)
    expect(batches.value[0].fromMeasure).toBe(1)
  })

  it('addBatch calls createRecordingBatch and reloads', async () => {
    getRecordingBatchesBySession.mockResolvedValue([])
    createRecordingBatch.mockResolvedValue({})

    const { addBatch } = useRecordingBatch()
    await addBatch({
      sessionId: '101',
      fromMeasure: 1,
      toMeasure: 10,
      armedRecordings: [{ label: 'REC 1', source: 'Viool' }]
    })

    expect(createRecordingBatch).toHaveBeenCalledOnce()
    expect(getRecordingBatchesBySession).toHaveBeenCalledWith('101')
  })

  it('removeBatch calls deleteRecordingBatch and reloads', async () => {
    getRecordingBatchesBySession.mockResolvedValue([])
    deleteRecordingBatch.mockResolvedValue({})

    const { removeBatch } = useRecordingBatch()
    await removeBatch({ batchId: '1', sessionId: '101' })

    expect(deleteRecordingBatch).toHaveBeenCalledWith('1')
    expect(getRecordingBatchesBySession).toHaveBeenCalledWith('101')
  })
})