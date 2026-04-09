// src/composables/useUser.js
// ─────────────────────────────────────────────────────────────
// Composable voor gebruikersbeheer.
//
// Verantwoordelijkheid:
// - beheert de huidige ingelogde user (mock)
// - biedt helperfuncties voor toegangscontrole (niveau 1)
//
// In versie 2 wordt dit vervangen door echte authenticatie.
// Voor nu is de user hardcoded maar wisselbaar via switchUser().
// ─────────────────────────────────────────────────────────────

import { ref } from 'vue'

// Mock users — in versie 2 komen deze uit de backend
const MOCK_USERS = [
  { username: 'michel', role: 'admin'   },
  { username: 'sameer', role: 'monitor' },
  { username: 'alex',   role: 'monitor' }
]

// Gedeelde state — één instantie voor de hele app
const currentUser = ref(MOCK_USERS[1]) // standaard: sameer

export function useUser() {

  // Wissel van gebruiker (voor demo/testing)
  function switchUser(username) {
    const user = MOCK_USERS.find(u => u.username === username)
    if (!user) throw new Error(`Unknown user: ${username}`)
    currentUser.value = user
  }

  // ─── Toegangsregels (niveau 1 — frontend enforcement) ────────

  // Mag je een actieve sessie betreden?
  // Alleen de host van de sessie mag dit
  function canEnterSession(session) {
    return session.status === 'Active' &&
           session.host === currentUser.value.username
  }

  // Mag je een nieuwe sessie aanmaken?
  // Niet als je al een actieve sessie hebt
  function canCreateSession(sessions) {
    return !sessions.some(
      s => s.host === currentUser.value.username && s.status === 'Active'
    )
  }

  // Mag je een compositie aanmaken?
  // Alleen admin (Michel)
  function canCreateComposition() {
    return currentUser.value.role === 'admin'
  }

  // Mag je een versie aanmaken?
  // Elke ingelogde user
  function canCreateVersion() {
    return true
  }

  // Mag je een gesloten sessie bekijken?
  // Elke ingelogde user
  function canViewClosedSession() {
    return true
  }

  return {
    currentUser,
    switchUser,
    canEnterSession,
    canCreateSession,
    canCreateComposition,
    canCreateVersion,
    canViewClosedSession,
    MOCK_USERS
  }
}