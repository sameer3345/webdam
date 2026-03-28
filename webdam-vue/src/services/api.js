const BASE_URL = 'http://localhost:3001'

///// FETCH

export async function getCompositions() {
  const response = await fetch(`${BASE_URL}/compositions`)
  return response.json()
}

export async function getSessions() {
  const response = await fetch(`${BASE_URL}/sessions`)
  return response.json()
}

export async function getSessionsByComposition(compositionId) {
  const response = await fetch(`${BASE_URL}/sessions?compositionId=${compositionId}`)
  return response.json()
}

export async function getSessionById(id) {
  const response = await fetch(`${BASE_URL}/sessions/${id}`)
  return response.json()
}

export async function updateSession(id, data) {
  const response = await fetch(`${BASE_URL}/sessions/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  return response.json()
}

export async function getDapStatus() {
  const response = await fetch(`${BASE_URL}/dap/1`)
  return response.json()
}

/////// POST

export async function createSession(session) {
  const response = await fetch(`${BASE_URL}/sessions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(session)
  })
  return response.json()
}