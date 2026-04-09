export function createSessionModel({ versionId, compositionId, host, location, type, midiFileId, existingSessions }) {

  if (!versionId)     throw new Error('versionId is required')
  if (!compositionId) throw new Error('compositionId is required')
  if (!host)          throw new Error('host is required')
  if (!location)      throw new Error('location is required')
  if (!type)          throw new Error('type is required')

  // eslint-disable-next-line eqeqeq
  const count = existingSessions.filter(s => s.versionId == versionId).length
  const title = `Session ${String(count + 1).padStart(2, '0')}`
  const date = new Date().toISOString().split('T')[0]

  return {
    versionId,
    compositionId,
    title,
    date,
    status: 'Active',
    host,
    type,
    location,
    midiFileId: midiFileId ?? null,
    endedAt: null,
    recordings: [
      { id: 1, label: 'REC 1', source: '', armed: false },
      { id: 2, label: 'REC 2', source: '', armed: false },
      { id: 3, label: 'REC 3', source: '', armed: false },
      { id: 4, label: 'REC 4', source: '', armed: false }
    ]
  }
}