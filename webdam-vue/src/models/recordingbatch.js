export function createRecordingBatchModel({ sessionId, fromMeasure, toMeasure, armedRecordings }) {
  if (!sessionId)                       throw new Error('sessionId is required')
  if (fromMeasure === undefined || fromMeasure === null) throw new Error('fromMeasure is required')
  if (toMeasure   === undefined || toMeasure   === null) throw new Error('toMeasure is required')
  if (!Array.isArray(armedRecordings))  throw new Error('armedRecordings must be an array')

  const time = new Date().toTimeString().slice(0, 8)

  const entries = armedRecordings.map((rec, i) => ({
    id:      i + 1,
    channel: rec.label,
    source:  rec.source || rec.label
  }))

  return {
    sessionId,
    time,
    fromMeasure,
    toMeasure,
    entries
  }
}
