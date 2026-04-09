// src/composables/useRecordingBatch.js
// ─────────────────────────────────────────────────────────────
// Composable voor recording batch beheer.
//
// Verantwoordelijkheid:
// - beheert de batch state per sessie
// - coördineert de model laag en de service laag
// - herlaadt de state na elke schrijf- of verwijderactie
//
// Wordt aangeroepen vanuit ActiveView en ClosedView.
// ─────────────────────────────────────────────────────────────

import { ref } from 'vue'
import { getRecordingBatchesBySession, createRecordingBatch, deleteRecordingBatch } from '../services/api.js'
import { createRecordingBatchModel } from '../models/recordingBatch.js'

export function useRecordingBatch() {

  const batches = ref([])

  async function loadBatches(sessionId) {
    batches.value = await getRecordingBatchesBySession(sessionId)
  }

  async function addBatch({ sessionId, fromMeasure, toMeasure, armedRecordings }) {
    const batch = createRecordingBatchModel({
      sessionId,
      fromMeasure,
      toMeasure,
      armedRecordings
    })
    await createRecordingBatch(batch)
    await loadBatches(sessionId)
  }

  async function removeBatch({ batchId, sessionId }) {
    await deleteRecordingBatch(batchId)
    await loadBatches(sessionId)
  }

  return { batches, loadBatches, addBatch, removeBatch }
}