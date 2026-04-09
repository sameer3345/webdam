export function createVersionModel({ compositionId, label }) {
  if (!compositionId) throw new Error('compositionId is required')
  if (!label)         throw new Error('label is required')

  return {
    compositionId,
    label,
    createdAt: new Date().toISOString().split('T')[0],
    midiFiles: [],
    timeline:  []
  }
}
