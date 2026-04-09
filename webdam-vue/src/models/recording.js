export function createRecordingModel({ id, label }) {
  if (!id)    throw new Error('id is required')
  if (!label) throw new Error('label is required')

  return {
    id,
    label,
    source: '',
    armed:  false
  }
}

export function createDefaultRecordings() {
  return [
    createRecordingModel({ id: 1, label: 'REC 1' }),
    createRecordingModel({ id: 2, label: 'REC 2' }),
    createRecordingModel({ id: 3, label: 'REC 3' }),
    createRecordingModel({ id: 4, label: 'REC 4' })
  ]
}
