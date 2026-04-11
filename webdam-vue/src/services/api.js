const BASE_URL = 'http://localhost:3001'

// ─────────────────────────────────────────────────────────────
// ECHTE DATA — alles hieronder communiceert met json-server
// en wordt persistent opgeslagen in db.json
// ─────────────────────────────────────────────────────────────

// ─── Users ────────────────────────────────────────────────────
// POST/PATCH /users is buiten scope (versie 2 — gebruikersbeheer)

export async function getUsers() {
  const response = await fetch(`${BASE_URL}/users`)
  return response.json()
}

// ─── Compositions ─────────────────────────────────────────────
// POST /compositions is buiten scope (versie 2 — alleen Michel)

export async function getCompositions() {
  const response = await fetch(`${BASE_URL}/compositions`)
  return response.json()
}

// ─── Versions ─────────────────────────────────────────────────

export async function getVersionsByComposition(compositionId) {
  const response = await fetch(`${BASE_URL}/versions?compositionId=${compositionId}`)
  return response.json()
}

export async function getVersionById(id) {
  const response = await fetch(`${BASE_URL}/versions/${id}`)
  return response.json()
}

export async function createVersion(version) {
  const response = await fetch(`${BASE_URL}/versions`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(version)
  })
  return response.json()
}

// ─── Sessions ─────────────────────────────────────────────────

export async function getSessions() {
  const response = await fetch(`${BASE_URL}/sessions`)
  return response.json()
}

export async function getSessionsByVersion(versionId) {
  const response = await fetch(`${BASE_URL}/sessions?versionId=${versionId}`)
  return response.json()
}

export async function getSessionById(id) {
  const response = await fetch(`${BASE_URL}/sessions/${id}`)
  return response.json()
}

export async function createSession(session) {
  const response = await fetch(`${BASE_URL}/sessions`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(session)
  })
  return response.json()
}

export async function updateSession(id, data) {
  const response = await fetch(`${BASE_URL}/sessions/${id}`, {
    method:  'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(data)
  })
  return response.json()
}

// ─── Recording Batches ────────────────────────────────────────

export async function getRecordingBatchesBySession(sessionId) {
  const response = await fetch(`${BASE_URL}/recordingBatches?sessionId=${sessionId}`)
  return response.json()
}

export async function createRecordingBatch(batch) {
  const response = await fetch(`${BASE_URL}/recordingBatches`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(batch)
  })
  return response.json()
}

export async function deleteRecordingBatch(id) {
  const response = await fetch(`${BASE_URL}/recordingBatches/${id}`, {
    method: 'DELETE'
  })
  return response.json()
}

export async function createComposition(composition) {
  const response = await fetch(`${BASE_URL}/compositions`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(composition)
  })
  return response.json()
}

// ─────────────────────────────────────────────────────────────
// MOCK DATA — onderstaande waarden worden NIET opgeslagen
// Ze leven alleen in de frontend state tijdens een sessie
//
// - DAP status (status, currentMeasure, healthStatus, cpuLoad, serverConnected)
// - VU meter levels
// - Measure tick interval
//
// Deze worden gesimuleerd in ActiveView via lokale ref() state
// en verdwijnen zodra de pagina wordt verlaten.
// ─────────────────────────────────────────────────────────────