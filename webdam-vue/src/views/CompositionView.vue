<template>
  <div style="padding:24px;">

    <!-- Header -->
    <div style="display:flex;align-items:center;gap:16px;margin-bottom:20px;">
      <button @click="router.push('/')">← Compositions</button>
      <h1 style="font-size:20px;font-weight:700;">{{ composition?.title }}</h1>
    </div>

    <div style="display:grid;grid-template-columns:1fr 2fr;gap:24px;">

      <!-- Versies -->
      <div style="border:2px solid #333;padding:20px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
          <h2>Versions</h2>
          <button @click="showVersionModal = true">New Version</button>
        </div>
        <div
          v-for="version in versions"
          :key="version.id"
          style="border:2px solid #ccc;padding:12px;margin-bottom:8px;cursor:pointer;"
          :style="version.id === selectedVersionId ? 'border-color:#333;background:#f0f0f0;' : ''"
          @click="selectedVersionId = version.id"
        >
          <div style="font-weight:600;">{{ version.label }}</div>
          <div style="font-size:12px;color:#555;margin-top:4px;">
            {{ version.midiFiles.length }} MIDI file(s) ·
            {{ sessionsForVersion(version.id).length }} session(s)
          </div>
          <div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap;">
            <span
              v-for="midi in version.midiFiles"
              :key="midi.id"
              style="font-size:11px;border:1px solid #999;padding:2px 8px;color:#555;"
            >
              {{ midi.filename }}
            </span>
          </div>
        </div>
      </div>

      <!-- Sessies -->
      <div style="border:2px solid #333;padding:20px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
          <h2>Sessions</h2>
          <button @click="showSessionModal = true" :disabled="!selectedVersionId">New Session</button>
        </div>

        <p v-if="!selectedVersionId" style="color:#999;font-size:13px;">Select a version to view sessions.</p>

        <div
          v-for="session in selectedSessions"
          :key="session.id"
          style="border:2px solid #ccc;padding:12px;margin-bottom:8px;cursor:pointer;"
          @click="openSession(session)"
        >
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <span style="font-weight:600;">{{ session.title }}</span>
            <span
              style="font-size:11px;font-weight:700;padding:2px 8px;border:1px solid #ccc;"
              :style="session.status === 'Active' ? 'border-color:#2a9d2a;color:#2a9d2a;' : 'color:#555;'"
            >
              {{ session.status }}
            </span>
          </div>
          <div style="font-size:12px;color:#555;">
            {{ session.date }} · {{ session.type }} · {{ session.location }} · Host: {{ session.host }}
          </div>
        </div>
      </div>

    </div>
  </div>

  <!-- Modal: New Version -->
  <div v-if="showVersionModal" style="position:fixed;inset:0;background:rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;">
    <div style="width:420px;border:2px solid #333;background:white;padding:24px;">
      <h3 style="font-weight:700;margin-bottom:20px;">New Version</h3>
      <label style="display:flex;flex-direction:column;gap:6px;margin-bottom:14px;font-size:13px;">
        Label
        <input v-model="newVersionLabel" type="text" placeholder="bijv. v4 — mei revisie" style="padding:10px;border:2px solid #333;font-size:14px;" />
      </label>
      <div style="display:flex;justify-content:flex-end;gap:10px;">
        <button @click="showVersionModal = false">Cancel</button>
        <button @click="handleCreateVersion">Create Version</button>
      </div>
    </div>
  </div>

  <!-- Modal: New Session -->
  <div v-if="showSessionModal" style="position:fixed;inset:0;background:rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;">
    <div style="width:420px;border:2px solid #333;background:white;padding:24px;">
      <h3 style="font-weight:700;margin-bottom:20px;">New Session</h3>
      <div style="font-size:13px;margin-bottom:14px;">
        Version: <strong>{{ selectedVersion?.label }}</strong>
      </div>
      <label style="display:flex;flex-direction:column;gap:6px;margin-bottom:14px;font-size:13px;">
        Type
        <select v-model="newSessionType" style="padding:10px;border:2px solid #333;font-size:14px;">
          <option value="Repetitie">Repetitie</option>
          <option value="Opvoering">Opvoering</option>
        </select>
      </label>
      <label style="display:flex;flex-direction:column;gap:6px;margin-bottom:14px;font-size:13px;">
        Location
        <input v-model="newSessionLocation" type="text" placeholder="bijv. Zaal A" style="padding:10px;border:2px solid #333;font-size:14px;" />
      </label>
      <div style="display:flex;justify-content:flex-end;gap:10px;">
        <button @click="showSessionModal = false">Cancel</button>
        <button @click="handleCreateSession">Create Session</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getCompositions, getVersionsByComposition, getSessions, createVersion, createSession } from '../services/api.js'

const route = useRoute()
const router = useRouter()

const composition = ref(null)
const versions = ref([])
const allSessions = ref([])
const selectedVersionId = ref(null)

onMounted(async () => {
  const id = Number(route.params.id)
  const comps = await getCompositions()
  composition.value = comps.find(c => c.id === id) ?? null
  versions.value = await getVersionsByComposition(id)
  allSessions.value = await getSessions()
  if (versions.value.length > 0) {
    selectedVersionId.value = versions.value[0].id
  }
})

const selectedVersion = computed(() =>
  // eslint-disable-next-line eqeqeq
  versions.value.find(v => v.id == selectedVersionId.value) ?? null
)

function sessionsForVersion(versionId) {
  // eslint-disable-next-line eqeqeq
  return allSessions.value.filter(s => s.versionId == versionId)
}

const selectedSessions = computed(() =>
  sessionsForVersion(selectedVersionId.value)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
)

function openSession(session) {
  if (session.status === 'Active') router.push('/active')
  if (session.status === 'Closed') router.push('/closed/' + session.id)
}

// ─── New Version ──────────────────────────────────────────────
const showVersionModal = ref(false)
const newVersionLabel = ref('')

async function handleCreateVersion() {
  if (!newVersionLabel.value.trim()) { alert('Vul een label in.'); return }
  await createVersion({
    compositionId: Number(route.params.id),
    label: newVersionLabel.value.trim(),
    createdAt: new Date().toISOString().slice(0, 10),
    midiFiles: [],
    timeline: []
  })
  versions.value = await getVersionsByComposition(Number(route.params.id))
  newVersionLabel.value = ''
  showVersionModal.value = false
}

// ─── New Session ──────────────────────────────────────────────
const showSessionModal = ref(false)
const newSessionType = ref('Repetitie')
const newSessionLocation = ref('')

import { createSessionModel } from '../models/session.js'

async function handleCreateSession() {
  if (!newSessionLocation.value.trim()) { alert('Vul een locatie in.'); return }
  const session = createSessionModel({
    versionId: selectedVersionId.value,
    compositionId: Number(route.params.id),
    host: 'sameer',
    type: newSessionType.value,
    location: newSessionLocation.value.trim(),
    midiFileId: selectedVersion.value?.midiFiles[0]?.id ?? null,
    existingSessions: allSessions.value
  })
  await createSession(session)
  allSessions.value = await getSessions()
  newSessionLocation.value = ''
  showSessionModal.value = false
}
</script>