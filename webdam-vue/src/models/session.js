export function createSessionModel({ compositionId, host, location, type, existingSessions }) {

  if (!compositionId) throw new Error('compositionId is required')
  if (!host)          throw new Error('host is required')
  if (!location)      throw new Error('location is required')
  if (!type)          throw new Error('type is required')

  const count = existingSessions.filter(s => s.compositionId === compositionId).length
  const sessionNumber = String(count + 1).padStart(2, '0')
  const title = `Session ${sessionNumber}`

  // Datum automatisch op vandaag
  const date = new Date().toISOString().split('T')[0]

  return {
    compositionId,
    title,
    date,
    status: 'Active',
    host,
    type,
    location,
    endedAt: null,
    recordings: [
      { id: 1, label: 'REC 1', source: '', armed: false },
      { id: 2, label: 'REC 2', source: '', armed: false },
      { id: 3, label: 'REC 3', source: '', armed: false },
      { id: 4, label: 'REC 4', source: '', armed: false }
    ]
  }
}