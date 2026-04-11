<template>
  <div v-if="composition" style="padding:24px;display:flex;flex-direction:column;gap:20px;">

    <!-- Header -->
    <div style="display:flex;align-items:center;gap:16px;">
      <button @click="router.push('/')">← Compositions</button>
      <h1 style="font-size:20px;font-weight:700;">{{ composition.title }}</h1>
    </div>

    <!-- Recording Timeline — stabiel boven het grid -->
    <div v-if="selectedVersion" style="border:2px solid #333;background:white;padding:20px;">
      <div style="font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#555;margin-bottom:12px;">
        Recording Timeline — {{ selectedVersion.label }}
      </div>

      <div style="position:relative;height:120px;border:1px solid #ccc;background:#fafafa;overflow:hidden;">

        <div v-if="timelinePoints.length < 2" style="padding:16px;color:#999;font-size:13px;">
          Geen tijdlijn beschikbaar voor deze versie.
        </div>

        <template v-else>

          <!-- Sectie markers en labels -->
          <template v-for="(point, i) in timelinePoints" :key="'m' + i">
            <div
              v-if="i > 0 && i < timelinePoints.length - 1"
              style="position:absolute;top:0;bottom:0;width:1px;background:#ddd;"
              :style="{ left: tlPct(point.measure) + '%' }"
            ></div>
            <div
              v-if="point.label"
              style="position:absolute;top:5px;font-size:10px;color:#888;white-space:nowrap;"
              :style="tlLabelStyle(tlPct(point.measure))"
            >
              {{ point.label }} <span style="color:#ccc;">({{ point.measure }})</span>
            </div>
          </template>

          <!-- Recording blokken per sessie -->
          <div
            v-for="(block, bi) in timelineBlocks"
            :key="'b' + bi"
            style="position:absolute;height:10px;border:1px solid;cursor:default;"
            :style="{
              left:        block.fromPct + '%',
              width:       Math.max(block.toPct - block.fromPct, 0.4) + '%',
              top:         (24 + block.row * 16) + 'px',
              background:  block.color + '55',
              borderColor: block.color
            }"
            :title="block.tooltip"
          ></div>

          <!-- Legenda -->
          <div style="position:absolute;bottom:5px;left:8px;display:flex;gap:10px;flex-wrap:wrap;">
            <div
              v-for="entry in timelineLegend"
              :key="entry.sessionId"
              style="display:flex;align-items:center;gap:4px;font-size:10px;color:#555;"
            >
              <span
                style="width:10px;height:10px;display:inline-block;border:1px solid;"
                :style="{ background: entry.color + '55', borderColor: entry.color }"
              ></span>
              {{ entry.title }} · {{ entry.date }}
            </div>
          </div>

        </template>
      </div>

      <p style="font-size:11px;color:#999;margin-top:6px;">
        Gekleurde blokken = opgenomen maatbereiken per gesloten sessie
      </p>
    </div>

    <!-- Versies + Sessies grid -->
    <div style="display:grid;grid-template-columns:1fr 2fr;gap:24px;align-items:start;">

      <!-- Versies -->
      <div style="border:2px solid #333;background:white;padding:20px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
          <h2 style="font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#555;">Versions</h2>
          <button v-if="canCreateComposition()" @click="showVersionModal = true">New Version</button>
        </div>
        <div
          v-for="version in sortedVersions"
          :key="version.id"
          style="border:2px solid #ccc;padding:12px;margin-bottom:8px;cursor:pointer;"
          :style="version.id == selectedVersionId ? 'border-color:#333;background:#f0f0f0;' : ''"
          @click="selectVersion(version.id)"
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
              <button
                v-if="canEnterSession(session)"
                @click="router.push('/active')"
                style="font-size:12px;border-color:#2a9d2a;color:#2a9d2a;"
              >
                Enter →
              </button>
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
          <div
            v-if="session.status === 'Closed' && expandedSessionId == session.id"
            style="margin-top:14px;border-top:1px solid #eee;padding-top:14px;display:flex;flex-direction:column;gap:16px;"
          >
            <!-- Recording kanalen -->
            <div>
              <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#555;margin-bottom:8px;">
                Recording Kanalen
                <span style="font-weight:400;text-transform:none;letter-spacing:0;color:#888;margin-left:6px;">
                  {{ armedCount(session) }} van {{ session.recordings?.length ?? 0 }} actief
                </span>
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

            <!-- Recording batches -->
            <div>
              <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#555;margin-bottom:8px;">
                Opnames
                <span v-if="batchesForSession(session.id).length > 0" style="font-weight:400;text-transform:none;letter-spacing:0;color:#888;margin-left:6px;">
                  {{ batchesForSession(session.id).length }} batch{{ batchesForSession(session.id).length !== 1 ? 'es' : '' }}
                  · {{ totalMeasuresRecorded(session.id) }} maten
                </span>
              </div>

              <div v-if="loadingBatchesFor === session.id" style="font-size:12px;color:#999;">Laden...</div>

              <div
                v-else-if="batchesForSession(session.id).length === 0"
                style="font-size:12px;color:#999;font-style:italic;"
              >
                Geen opnames gevonden voor deze sessie.
              </div>

              <div
                v-else
                v-for="batch in batchesForSession(session.id)"
                :key="batch.id"
                style="border:1px solid #ddd;padding:10px;margin-bottom:6px;background:#fafafa;"
              >
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                  <span style="font-size:12px;font-weight:700;">Maten {{ batch.fromMeasure }}–{{ batch.toMeasure }}</span>
                  <span style="font-size:11px;color:#888;">{{ batch.time ?? '' }}</span>
                </div>
                <div style="font-size:11px;color:#555;margin-bottom:6px;">
                  {{ batch.toMeasure - batch.fromMeasure }} maten opgenomen
                </div>
                <div v-if="batch.entries?.length" style="display:flex;flex-direction:column;gap:3px;">
                  <div
                    v-for="entry in batch.entries"
                    :key="entry.channel"
                    style="display:flex;gap:8px;font-size:11px;align-items:center;"
                  >
                    <span style="font-weight:700;color:#555;min-width:44px;">{{ entry.label ?? entry.channel }}</span>
                    <span>{{ entry.source || '—' }}</span>
                  </div>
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
        <input v-model="newVersionName" type="text" placeholder="bijv. april revisie" style="padding:10px;border:2px solid #333;font-size:14px;" />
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
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getCompositions, getRecordingBatchesBySession } from '../services/api.js'
import { useVersion } from '../composables/useVersion.js'
import { useSession } from '../composables/useSession.js'
import { useUser } from '../composables/useUser.js'

const route  = useRoute()
const router = useRouter()

const { currentUser, canEnterSession, canCreateSession, canCreateComposition } = useUser()
const { versions, loadVersions, addVersion } = useVersion()
const { sessions: allSessions, loadSessions, addSession } = useSession()

const composition       = ref(null)
const selectedVersionId = ref(null)
const expandedSessionId = ref(null)

// batches gecacht per sessie: { [sessionId]: batch[] }
const batchCache        = ref({})
const loadingBatchesFor = ref(null)

// ─── Init ─────────────────────────────────────────────────────
onMounted(async () => {
  const id    = route.params.id  // geen Number() — db.json IDs zijn strings
  const comps = await getCompositions()
  composition.value = comps.find(c => c.id == id) ?? null

  await loadVersions(id)
  await loadSessions()

  if (versions.value.length > 0) {
    await selectVersion(sortedVersions.value[0].id)
  }
})

// ─── Versie selectie + eager batch loading voor timeline ──────
async function selectVersion(versionId) {
  selectedVersionId.value = versionId
  expandedSessionId.value = null

  // Laad batches voor alle gesloten sessies zodat de timeline direct klopt
  const closed = sessionsForVersion(versionId).filter(s => s.status === 'Closed')
  await Promise.all(
    closed
      .filter(s => !batchCache.value[s.id])
      .map(async s => {
        try {
          const batches = await getRecordingBatchesBySession(s.id)
          batchCache.value = { ...batchCache.value, [s.id]: batches }
        } catch {
          batchCache.value = { ...batchCache.value, [s.id]: [] }
        }
      })
  )
}

// Herlaad als sessies later binnenkomen (allSessions laadt async)
watch(
  () => sessionsForVersion(selectedVersionId.value).map(s => s.id).join(','),
  async (newVal, oldVal) => {
    if (newVal !== oldVal && selectedVersionId.value) {
      await selectVersion(selectedVersionId.value)
    }
  }
)

// ─── Computed helpers ─────────────────────────────────────────
const selectedVersion = computed(() =>
  versions.value.find(v => v.id == selectedVersionId.value) ?? null
)

const sortedVersions = computed(() =>
  [...versions.value].sort((a, b) => b.versionNumber - a.versionNumber)
)

function sessionsForVersion(versionId) {
  // eslint-disable-next-line eqeqeq
  return allSessions.value.filter(s => s.versionId == versionId)
}

const selectedSessions = computed(() =>
  sessionsForVersion(selectedVersionId.value)
    .sort((a, b) => {
      const dateDiff = new Date(b.date) - new Date(a.date)
      if (dateDiff !== 0) return dateDiff
      if (!a.endedAt) return -1
      if (!b.endedAt) return 1
      return new Date(b.endedAt) - new Date(a.endedAt)
    })
)

function midiFilename(midiFileId) {
  for (const v of versions.value) {
    const midi = v.midiFiles?.find(m => m.id === midiFileId)
    if (midi) return midi.filename
  }
  return null
}

// ─── Expand / collapse ────────────────────────────────────────
async function toggleExpand(sessionId) {
  // eslint-disable-next-line eqeqeq
  if (expandedSessionId.value == sessionId) {
    expandedSessionId.value = null
    return
  }
  expandedSessionId.value = sessionId

  if (!batchCache.value[sessionId]) {
    loadingBatchesFor.value = sessionId
    try {
      const batches = await getRecordingBatchesBySession(sessionId)
      batchCache.value = { ...batchCache.value, [sessionId]: batches }
    } catch {
      batchCache.value = { ...batchCache.value, [sessionId]: [] }
    } finally {
      loadingBatchesFor.value = null
    }
  }
}

function batchesForSession(sessionId) {
  return batchCache.value[sessionId] ?? []
}

function armedCount(session) {
  return session.recordings?.filter(r => r.armed).length ?? 0
}

function totalMeasuresRecorded(sessionId) {
  return batchesForSession(sessionId).reduce((sum, b) => sum + (b.toMeasure - b.fromMeasure), 0)
}

// ─── Timeline ─────────────────────────────────────────────────
const TIMELINE_COLORS = ['#2a9d2a', '#2a6da5', '#a52a2a', '#a5832a', '#6a2aa5']

const timelinePoints = computed(() =>
  selectedVersion.value?.timeline ?? []
)

const timelineTotalMeasures = computed(() => {
  const pts = timelinePoints.value
  return pts.length >= 2 ? pts[pts.length - 1].measure : 1
})

function tlPct(measure) {
  return ((measure - 1) / (timelineTotalMeasures.value - 1)) * 100
}

function tlLabelStyle(pct) {
  if (pct < 5)  return { left: '4px', transform: 'none' }
  if (pct > 88) return { right: '4px', left: 'auto', transform: 'none' }
  return { left: pct + '%', transform: 'translateX(-50%)' }
}

const timelineBlocks = computed(() => {
  if (timelinePoints.value.length < 2) return []

  const closedSessions = sessionsForVersion(selectedVersionId.value)
    .filter(s => s.status === 'Closed')

  const rows   = []
  const blocks = []

  closedSessions.forEach((session, si) => {
    const color   = TIMELINE_COLORS[si % TIMELINE_COLORS.length]
    const batches = batchesForSession(session.id)

    batches.forEach(b => {
      const fromPct = tlPct(b.fromMeasure)
      const toPct   = tlPct(b.toMeasure)

      let row = rows.findIndex(rowEnd => rowEnd <= fromPct)
      if (row === -1) { rows.push(toPct); row = rows.length - 1 }
      else rows[row] = toPct

      blocks.push({
        fromPct,
        toPct,
        row,
        color,
        tooltip: `${session.title} · ${session.date} · M${b.fromMeasure}–${b.toMeasure}`
      })
    })
  })

  return blocks
})

const timelineLegend = computed(() => 
  sessionsForVersion(selectedVersionId.value)
    .filter(s => s.status === 'Closed' && batchesForSession(s.id).length > 0)
    .map((session, si) => ({
      sessionId: session.id,
      title:     session.title,
      date:      session.date,
      color:     TIMELINE_COLORS[si % TIMELINE_COLORS.length]
    }))
)

// ─── New Version ──────────────────────────────────────────────
const showVersionModal = ref(false)
const newVersionName = ref('')

async function handleCreateVersion() {
  console.log('name:', newVersionName.value)
  if (!newVersionName.value.trim()) { alert('Vul een naam in.'); return }
  await addVersion({
    compositionId: route.params.id,
    name: newVersionName.value.trim()
  })
  newVersionName.value   = ''
  showVersionModal.value = false

  if (sortedVersions.value.length > 0) {
    await selectVersion(sortedVersions.value[0].id)
  }
}

// ─── New Session ──────────────────────────────────────────────
const showSessionModal   = ref(false)
const newSessionType     = ref('Repetitie')
const newSessionLocation = ref('')

async function handleCreateSession() {
  if (!newSessionLocation.value.trim()) { alert('Vul een locatie in.'); return }
  await addSession({
    versionId:     selectedVersionId.value,
    compositionId: route.params.id,
    type:          newSessionType.value,
    location:      newSessionLocation.value.trim(),
    midiFileId:    selectedVersion.value?.midiFiles[0]?.id ?? null
  })
  newSessionLocation.value = ''
  showSessionModal.value   = false
}
</script>