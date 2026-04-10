<template>
  <div v-if="composition" style="padding:24px;display:flex;flex-direction:column;gap:20px;">

    <!-- Header -->
    <div style="display:flex;align-items:center;gap:16px;">
      <button @click="router.push('/')">← Compositions</button>
      <h1 style="font-size:20px;font-weight:700;">{{ composition.title }}</h1>
    </div>

    <div style="display:grid;grid-template-columns:1fr 2fr;gap:24px;align-items:start;">

      <!-- Versies -->
      <div style="border:2px solid #333;background:white;padding:20px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
          <h2 style="font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#555;">Versions</h2>
          <button @click="showVersionModal = true">New Version</button>
        </div>
        <div
          v-for="version in versions"
          :key="version.id"
          style="border:2px solid #ccc;padding:12px;margin-bottom:8px;cursor:pointer;"
          :style="version.id == selectedVersionId ? 'border-color:#333;background:#f0f0f0;' : ''"
          @click="selectedVersionId = version.id"
        >
          <div style="font-weight:600;margin-bottom:4px;">{{ version.label }}</div>
          <div style="font-size:12px;color:#555;margin-bottom:6px;">
            {{ version.midiFiles.length }} MIDI file{{ version.midiFiles.length !== 1 ? 's' : '' }}
            ·
            {{ sessionsForVersion(version.id).length }} session{{ sessionsForVersion(version.id).length !== 1 ? 's' : '' }}
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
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
      <div style="border:2px solid #333;background:white;padding:20px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:16px;">
          <div>
            <h2 style="font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#555;">Sessions</h2>
            <p v-if="selectedVersion" style="font-size:12px;color:#555;margin-top:2px;">{{ selectedVersion.label }}</p>
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;">
            <button
              :disabled="!selectedVersionId || !canCreateSession(allSessions)"
              @click="showSessionModal = true"
            >New Session</button>
            <span v-if="!canCreateSession(allSessions)" style="font-size:11px;color:#c0392b;">
              Je hebt al een actieve sessie
            </span>
          </div>
        </div>

        <p v-if="!selectedVersionId" style="color:#999;font-size:13px;">
          Select a version to view sessions.
        </p>

        <div
          v-for="session in selectedSessions"
          :key="session.id"
          style="border:2px solid #ccc;padding:14px;margin-bottom:10px;"
          :style="expandedSessionId == session.id ? 'border-color:#333;' : ''"
        >
          <!-- Sessie header rij -->
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <span style="font-weight:600;">{{ session.title }}</span>
            <div style="display:flex;align-items:center;gap:8px;">
              <span
                style="font-size:11px;font-weight:700;padding:2px 8px;border:1px solid #ccc;"
                :style="session.status === 'Active' ? 'border-color:#2a9d2a;color:#2a9d2a;' : 'color:#555;'"
              >
                {{ session.status }}
              </span>
              <!-- Enter knop — alleen voor eigen actieve sessie -->
              <button
                v-if="canEnterSession(session)"
                @click="router.push('/active')"
                style="font-size:12px;border-color:#2a9d2a;color:#2a9d2a;"
              >
                Enter →
              </button>
              <!-- Expand knop voor gesloten sessie -->
              <button
                v-if="session.status === 'Closed'"
                style="font-size:12px;"
                @click="toggleExpand(session.id)"
              >
                {{ expandedSessionId == session.id ? '▲ Verberg' : '▼ Details' }}
              </button>
            </div>
          </div>

          <!-- Sessie meta -->
          <div style="font-size:12px;color:#555;display:flex;gap:12px;flex-wrap:wrap;">
            <span>{{ session.date }}</span>
            <span>{{ session.type }}</span>
            <span>{{ session.location }}</span>
            <span>Host: {{ session.host }}</span>
            <span v-if="session.endedAt">Afgesloten: {{ session.endedAt }}</span>
          </div>

          <!-- MIDI bestand -->
          <div v-if="midiFilename(session.midiFileId)" style="margin-top:6px;">
            <span style="font-size:11px;border:1px solid #ddd;padding:2px 8px;color:#888;">
              {{ midiFilename(session.midiFileId) }}
            </span>
          </div>

          <!-- Expanded: gesloten sessie details -->
          <div v-if="session.status === 'Closed' && expandedSessionId == session.id"
            style="margin-top:14px;border-top:1px solid #eee;padding-top:14px;">
            <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#555;margin-bottom:8px;">
              Recording Kanalen
            </div>
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;">
              <div
                v-for="rec in session.recordings"
                :key="rec.id"
                style="border:1px solid #ccc;padding:8px;"
                :style="rec.armed ? 'border-color:#333;background:#f0f0f0;' : ''"
              >
                <div style="font-size:11px;font-weight:700;text-transform:uppercase;color:#555;margin-bottom:2px;">
                  {{ rec.label }}
                </div>
                <div style="font-size:12px;">{{ rec.source || '—' }}</div>
                <div v-if="rec.armed" style="font-size:10px;font-weight:700;background:#333;color:white;padding:1px 5px;display:inline-block;margin-top:4px;">
                  ARMED
                </div>
              </div>
            </div>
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
        <select v-model="newSessionType" style="padding:10px;border:2px solid #333;font-size:14px;font-family:inherit;">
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
import { getCompositions, getSessions } from '../services/api.js'
import { useVersion } from '../composables/useVersion.js'
import { useSession } from '../composables/useSession.js'
import { useUser } from '../composables/useUser.js'

const route  = useRoute()
const router = useRouter()

const { currentUser, canEnterSession, canCreateSession } = useUser()
const { versions, loadVersions, addVersion } = useVersion()
const { sessions: allSessions, loadSessions, addSession } = useSession()

const composition      = ref(null)
const selectedVersionId = ref(null)
const expandedSessionId = ref(null)


onMounted(async () => {
  const id    = Number(route.params.id)
  const comps = await getCompositions()
  console.log('id:', id, typeof id)
  console.log('comps:', comps)
  console.log('gevonden:', comps.find(c => c.id === id))
  composition.value = comps.find(c => c.id = id) ?? null

  await loadVersions(id)
  await loadSessions()

  if (versions.value.length > 0) {
    selectedVersionId.value = versions.value[0].id
  }
})

const selectedVersion = computed(() =>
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

function midiFilename(midiFileId) {
  for (const v of versions.value) {
    const midi = v.midiFiles?.find(m => m.id === midiFileId)
    if (midi) return midi.filename
  }
  return null
}

function toggleExpand(sessionId) {
  // eslint-disable-next-line eqeqeq
  expandedSessionId.value = expandedSessionId.value == sessionId ? null : sessionId
}

// ─── New Version ──────────────────────────────────────────────
const showVersionModal = ref(false)
const newVersionLabel  = ref('')

async function handleCreateVersion() {
  if (!newVersionLabel.value.trim()) { alert('Vul een label in.'); return }
  await addVersion({
    compositionId: Number(route.params.id),
    label: newVersionLabel.value.trim()
  })
  newVersionLabel.value  = ''
  showVersionModal.value = false
}

// ─── New Session ──────────────────────────────────────────────
const showSessionModal   = ref(false)
const newSessionType     = ref('Repetitie')
const newSessionLocation = ref('')

async function handleCreateSession() {
  if (!newSessionLocation.value.trim()) { alert('Vul een locatie in.'); return }
  await addSession({
    versionId:     selectedVersionId.value,
    compositionId: Number(route.params.id),
    type:          newSessionType.value,
    location:      newSessionLocation.value.trim(),
    midiFileId:    selectedVersion.value?.midiFiles[0]?.id ?? null
  })
  newSessionLocation.value = ''
  showSessionModal.value   = false
}
</script>