export function createVersionModel({ compositionId, name, existingVersions }) {
  if (!compositionId)                   throw new Error('compositionId is required')
  if (!name)                            throw new Error('name is required')
  if (!Array.isArray(existingVersions)) throw new Error('existingVersions must be an array')

  const versionNumber = existingVersions.length > 0
    ? Math.max(...existingVersions.map(v => v.versionNumber)) + 1
    : 1

  const label = `v${versionNumber} \u2014 ${name}`

  const mockMidiFile = {
    id: Date.now(),
    filename: `mock_v${versionNumber}_${name.toLowerCase().replace(/\s+/g, '_')}.mid`,
    uploadedAt: new Date().toISOString().split('T')[0],
    isMock: true
  }

  const mockTimeline = [
    { measure: 1,   label: 'Intro' },
    { measure: 16,  label: 'A' },
    { measure: 40,  label: 'B' },
    { measure: 64,  label: 'C' },
    { measure: 88,  label: "A'" },
    { measure: 108, label: 'Outro' },
    { measure: 120, label: '' }
  ]

  return {
    compositionId: Number(compositionId),
    versionNumber,
    name,
    label,
    createdAt: new Date().toISOString().split('T')[0],
    midiFiles: [mockMidiFile],
    timeline:  mockTimeline
  }
}