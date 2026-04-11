import { createDefaultRecordings } from './recording.js'

export function createSessionModel({ versionId, compositionId, host, location, type, midiFileId, existingSessions }) {
  if (!versionId)                        throw new Error('versionId is required')
  if (!compositionId)                    throw new Error('compositionId is required')
  if (!host)                             throw new Error('host is required')
  if (!location)                         throw new Error('location is required')
  if (!type)                             throw new Error('type is required')
  if (!Array.isArray(existingSessions))  throw new Error('existingSessions must be an array')

  const sessionsForVersion = existingSessions.filter(s => s.versionId == versionId)
  const sessionNumber = sessionsForVersion.length > 0
    ? Math.max(...sessionsForVersion.map(s => s.sessionNumber ?? 0)) + 1
    : 1

  const title = `Session ${String(sessionNumber).padStart(2, '0')}`
  const date  = new Date().toISOString().split('T')[0]

  return {
    versionId,
    compositionId,
    sessionNumber,
    title,
    date,
    status:     'Active',
    host,
    type,
    location,
    midiFileId: midiFileId ?? null,
    endedAt:    null,
    recordings: createDefaultRecordings()
  }
}