// src/composables/useVersion.js
// ─────────────────────────────────────────────────────────────
// Composable voor versiebeheer.
//
// Verantwoordelijkheid:
// - beheert de versie state per compositie
// - coördineert de model laag en de service laag
// - herlaadt de state na elke schrijfactie
//
// Wordt aangeroepen vanuit CompositionView.
// ─────────────────────────────────────────────────────────────

import { ref } from 'vue'
import { getVersionsByComposition, createVersion } from '../services/api.js'
import { createVersionModel } from '../models/version.js'

export function useVersion() {

  const versions = ref([])

  async function loadVersions(compositionId) {
    versions.value = await getVersionsByComposition(compositionId)
  }

  async function addVersion({ compositionId, name }) {
    console.log('addVersion called with:', { compositionId, name })
    const version = createVersionModel({
      compositionId,
      name,
      existingVersions: versions.value
    })
    await createVersion(version)
    await loadVersions(compositionId)
  }

  return { versions, loadVersions, addVersion }
}