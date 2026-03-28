// src/composables/useSession.js
// ─────────────────────────────────────────────────────────────
// Composable voor sessiebeheer.
//
// Verantwoordelijkheid:
// - beheert de sessie state (ref)
// - coördineert de model laag en de service laag
// - herlaadt de state na elke schrijfactie
//
// Wordt aangeroepen vanuit views en components.
// Weet niets van de UI zelf.
// ─────────────────────────────────────────────────────────────

import { ref } from 'vue'
import { getSessions, createSession } from '../services/api.js'
import { createSessionModel } from '../models/session.js'

export function useSession() {

  // Reactieve lijst van alle sessies
  const sessions = ref([])

  // Haal alle sessies op van json-server
  async function loadSessions() {
    sessions.value = await getSessions()
  }

    async function addSession({ compositionId, host, location, type }) {
    const session = createSessionModel({
        compositionId,
        host,
        location,
        type,
        existingSessions: sessions.value
    })
    await createSession(session)
    await loadSessions()
    }

  return { sessions, loadSessions, addSession }
}