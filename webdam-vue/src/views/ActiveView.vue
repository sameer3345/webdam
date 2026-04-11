<template>
  <div v-if="!session" style="padding:40px;text-align:center;color:#555;">
    Geen actieve sessie. <RouterLink to="/">Terug naar overzicht</RouterLink>
  </div>

  <div v-else style="padding:24px;display:flex;flex-direction:column;gap:20px;">

    <!-- Header -->
    <div style="display:flex;justify-content:space-between;align-items:flex-start;">
      <div>
        <button
          @click="router.push('/composition/' + session.compositionId)"
          style="margin-bottom:8px;font-size:12px;"
        >
          ← Terug naar compositie
        </button>
        <div style="font-size:18px;font-weight:700;margin-bottom:4px;">{{ session.title }}</div>
        <div style="font-size:13px;color:#555;">
          {{ session.type }} · {{ session.location }} · {{ session.date }} · Host: {{ session.host }}
        </div>
      </div>
      <button @click="handleEndSession" style="border-color:#c0392b;color:#c0392b;">
        Sessie afsluiten
      </button>
    </div>

    <!-- Recording Inputs -->
    <div style="border:2px solid #333;background:white;padding:20px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
        <h2 style="font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#555;">
          Recording Inputs
        </h2>
        <button style="font-size:12px;" @click="openAudioConfig">Configure</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;">
        <div
          v-for="rec in session.recordings"
          :key="rec.id"
          style="border:2px solid #ccc;padding:12px;"
          :style="rec.armed ? 'border-color:#333;background:#f0f0f0;' : ''"
        >
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#555;margin-bottom:4px;">
            {{ rec.label }}
          </div>
          <div style="font-size:13px;margin-bottom:6px;">{{ rec.source || '—' }}</div>
          <div v-if="rec.armed" style="font-size:10px;font-weight:700;background:#333;color:white;padding:2px 6px;display:inline-block;">
            ARMED
          </div>
        </div>
      </div>
    </div>

    <!-- Recording Monitor -->
    <div style="border:2px solid #333;background:white;padding:20px;">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:14px;">
        <div style="display:flex;align-items:center;gap:8px;font-size:14px;font-weight:700;">
          <span
            style="width:10px;height:10px;border-radius:50%;display:inline-block;"
            :style="dap.isRecording ? 'background:#c0392b;' : 'background:#ccc;'"
          ></span>
          <span :style="dap.isRecording ? 'color:#c0392b;' : 'color:#555;'">
            {{ dap.isRecording ? 'REC' : 'IDLE' }}
          </span>
        </div>
        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px;">
          <button @click="toggleRecordingEnabled">
            {{ dap.recordingEnabled ? 'Disable Recording' : 'Enable Recording' }}
          </button>
          <span style="font-size:12px;" :style="dap.recordingEnabled ? 'color:#2a9d2a;' : 'color:#999;'">
            {{ dap.recordingEnabled
              ? 'Recording enabled — synced with DAP start/stop'
              : 'Recording disabled — DAP commands ignored' }}
          </span>
          <span v-if="dap.recordingEnabled && !session.recordings.some(r => r.armed)"
            style="font-size:11px;color:#e0820a;">
            ⚠ Geen kanalen gearmeerd — opname wordt niet opgeslagen
          </span>
        </div>
      </div>

      <!-- Banner -->
      <div v-if="dap.isRecording" style="border:1px solid #999;background:#f5f5f5;padding:10px 14px;margin-bottom:12px;">
        <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#555;margin-bottom:4px;">
          Currently recording from
        </div>
        <div style="font-family:monospace;font-size:14px;">
          Measure {{ dap.recordingStartMeasure }} — {{ dap.currentMeasure - dap.recordingStartMeasure }} measures elapsed
        </div>
      </div>

      <!-- Recording log -->
      <div style="border:1px solid #ddd;background:#fafafa;font-family:monospace;font-size:12px;max-height:160px;overflow-y:auto;">
        <div v-if="savingBatchId" style="padding:10px 14px;border-bottom:1px solid #eee;color:#e0820a;">
          Pushing to DB...
        </div>
        <div v-if="batches.length === 0 && !savingBatchId" style="padding:16px;color:#999;font-style:italic;">
          Geen opnames in deze sessie
        </div>
        <div
          v-for="batch in [...batches].reverse()"
          :key="batch.id"
          style="padding:10px 14px;border-bottom:1px solid #eee;"
        >
          <div style="display:flex;justify-content:space-between;margin-bottom:2px;">
            <span style="font-weight:700;">{{ session.title }}</span>
            <span style="color:#999;">{{ batch.time }}</span>
          </div>
          <div style="color:#555;margin-bottom:2px;">
            {{ session.type }} · Tracks: {{ batch.entries.map(e => e.source).join(', ') || '—' }}
          </div>
          <div style="color:#2a9d2a;">
            Saved — M{{ batch.fromMeasure }}–{{ batch.toMeasure }}
            ({{ batch.toMeasure - batch.fromMeasure }} measures,
            {{ batch.entries.length }} track{{ batch.entries.length !== 1 ? 's' : '' }})
          </div>
        </div>
      </div>
    </div>

    <!-- DAP Monitor -->
    <div style="border:2px solid #333;background:white;padding:20px;">
      <h2 style="font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#555;margin-bottom:16px;">
        DAP Monitor
      </h2>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;">

        <div style="border:2px solid #333;padding:16px;background:#fafafa;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#555;margin-bottom:8px;">DAP Status</div>
          <div style="font-size:20px;font-weight:600;font-family:monospace;"
            :style="dap.status === 'running' ? 'color:#2a9d2a;' : 'color:#c0392b;'">
            {{ dap.status === 'running' ? 'Running' : 'Stopped' }}
          </div>
          <div style="display:flex;gap:8px;margin-top:10px;">
            <button @click="simulateDapCommand('start')">▶ Start</button>
            <button @click="simulateDapCommand('stop')">■ Stop</button>
          </div>
        </div>

        <div style="border:2px solid #333;padding:16px;background:#fafafa;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#555;margin-bottom:8px;">Current Measure</div>
          <div style="font-size:20px;font-weight:600;font-family:monospace;">Maat {{ dap.currentMeasure }}</div>
        </div>

        <div style="border:2px solid #333;padding:16px;background:#fafafa;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#555;margin-bottom:8px;">Health Status</div>
          <div style="font-size:20px;font-weight:600;font-family:monospace;"
            :style="dap.healthStatus === 'OK' ? 'color:#2a9d2a;' : 'color:#e0820a;'">
            {{ dap.healthStatus }}
          </div>
          <div style="font-size:12px;color:#555;margin-top:4px;">CPU: {{ dap.cpuLoad }}%</div>
        </div>

        <div style="border:2px solid #333;padding:16px;background:#fafafa;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#555;margin-bottom:8px;">Server</div>
          <div style="display:flex;align-items:center;gap:6px;margin-top:4px;">
            <span style="width:8px;height:8px;border-radius:50%;display:inline-block;"
              :style="dap.serverConnected ? 'background:#2a9d2a;' : 'background:#c0392b;'"></span>
            <span style="font-size:13px;">{{ dap.serverConnected ? 'Verbonden' : 'Niet verbonden' }}</span>
          </div>
        </div>

      </div>
    </div>

    <!-- Piece Timeline -->
    <div style="border:2px solid #333;background:white;padding:20px;">
      <h2 style="font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#555;margin-bottom:16px;">
        Piece Timeline
      </h2>
      <div style="position:relative;height:70px;border:1px solid #ccc;background:#fafafa;overflow:hidden;">
        <template v-if="timeline.length >= 2">
          <template v-for="(point, i) in timeline" :key="i">
            <div
              v-if="i > 0 && i < timeline.length - 1"
              style="position:absolute;top:0;bottom:0;width:1px;background:#999;"
              :style="{ left: toPercent(point.measure) + '%' }"
            ></div>
            <div
              v-if="point.label"
              style="position:absolute;bottom:6px;font-size:11px;color:#555;white-space:nowrap;"
              :style="labelStyle(toPercent(point.measure))"
            >
              {{ point.label }} ({{ point.measure }})
            </div>
          </template>
          <div
            style="position:absolute;top:0;bottom:0;width:2px;background:#c0392b;transform:translateX(-50%);"
            :style="{ left: playheadPct + '%' }"
          ></div>
          <div
            style="position:absolute;top:4px;font-size:10px;font-family:monospace;color:#c0392b;background:white;padding:0 2px;transform:translateX(-50%);"
            :style="{ left: playheadPct + '%' }"
          >
            M{{ dap.currentMeasure }}
          </div>
        </template>
        <div v-else style="padding:20px;color:#999;font-size:13px;">Geen tijdlijn beschikbaar</div>
      </div>
      <p style="font-size:11px;color:#999;margin-top:6px;">Mock MIDI timeline — rood = huidige maat (DAP positie)</p>
    </div>

    <!-- Audio Configuration — uitklapbaar -->
    <div ref="audioConfigRef" style="border:2px solid #333;background:white;padding:20px;">
      <button
        style="width:100%;display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;border:none;background:none;padding:0;cursor:pointer;color:#555;"
        @click="audioConfigOpen = !audioConfigOpen"
      >
        <span>Audio Configuration</span>
        <span>{{ audioConfigOpen ? '▲' : '▼' }}</span>
      </button>

      <div v-if="audioConfigOpen" style="margin-top:16px;">
        <p style="font-size:12px;color:#888;margin-bottom:14px;">
          Arm kanalen en stel bronlabels in. VU meters tonen gesimuleerd signaal.
        </p>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;">
          <div
            v-for="rec in session.recordings"
            :key="rec.id"
            style="border:2px solid #ccc;padding:12px;"
            :style="rec.armed ? 'border-color:#333;' : ''"
          >
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <span
                style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;"
                :style="rec.armed ? 'color:#333;' : 'color:#555;'"
              >{{ rec.label }}</span>
              <button
                style="font-size:11px;font-weight:700;padding:4px 10px;border:2px solid #ccc;"
                :style="rec.armed ? 'border-color:#333;background:#333;color:white;' : ''"
                @click="toggleArm(rec.id)"
              >{{ rec.armed ? 'ARMED' : 'ARM' }}</button>
            </div>
            <input
              style="width:100%;border:1px solid #ccc;padding:6px 8px;font-size:12px;font-family:inherit;margin-bottom:10px;"
              placeholder="Source name..."
              :value="rec.source"
              @input="updateSource(rec.id, $event.target.value)"
            />
            <div style="display:flex;flex-direction:row-reverse;align-items:flex-end;height:40px;gap:2px;">
              <div
                v-for="bar in 8"
                :key="bar"
                style="flex:1;transition:height 0.08s ease-out;min-height:1px;"
                :style="{
                  height: vuBarHeight(rec.id, bar - 1),
                  background: vuBarColor(rec.id, bar - 1)
                }"
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useSession } from '../composables/useSession.js'
import { useRecordingBatch } from '../composables/useRecordingBatch.js'
import { useUser } from '../composables/useUser.js'
import { updateSession, getVersionById } from '../services/api.js'

const router = useRouter()
const { sessions, loadSessions } = useSession()
const { batches, loadBatches, addBatch } = useRecordingBatch()
const { currentUser } = useUser()
const audioConfigRef = ref(null)

// ─── Session ──────────────────────────────────────────────────
const session = computed(() =>
  sessions.value.find(
    s => s.status === 'Active' && s.host === currentUser.value.username
  ) ?? null
)

// ─── DAP state (mock) ─────────────────────────────────────────
const dap = ref({
  status:                'running',
  currentMeasure:        42,
  healthStatus:          'OK',
  cpuLoad:               34,
  serverConnected:       true,
  isRecording:           false,
  recordingEnabled:      false,
  recordingStartMeasure: 0
})

const savingBatchId = ref(null)

// ─── Timeline ─────────────────────────────────────────────────
const timeline = ref([])

onMounted(async () => {
  await loadSessions()
  if (session.value) {
    await loadBatches(session.value.id)
    try {
      const version  = await getVersionById(session.value.versionId)
      timeline.value = version.timeline ?? []
    } catch {
      timeline.value = []
    }
  }
  startMeasureTick()
  startVU()
})

onUnmounted(() => {
  stopMeasureTick()
  stopVU()
})

// ─── DAP simulatie ────────────────────────────────────────────
let measureInterval = null

function startMeasureTick() {
  stopMeasureTick()
  measureInterval = setInterval(() => {
    if (dap.value.status === 'running') dap.value.currentMeasure++
  }, 2000)
}

function stopMeasureTick() {
  if (measureInterval) { clearInterval(measureInterval); measureInterval = null }
}

async function simulateDapCommand(command) {
  if (command === 'start') {
    dap.value.status = 'running'
    if (dap.value.recordingEnabled && !dap.value.isRecording) {
      dap.value.isRecording           = true
      dap.value.recordingStartMeasure = dap.value.currentMeasure
    }
  }
  if (command === 'stop') {
    dap.value.status = 'stopped'
    if (dap.value.isRecording) {
      dap.value.isRecording = false
      const armed = session.value?.recordings.filter(r => r.armed) ?? []
      if (armed.length > 0 && session.value) {
        savingBatchId.value = Date.now()
        await addBatch({
          sessionId:       session.value.id,
          fromMeasure:     dap.value.recordingStartMeasure,
          toMeasure:       dap.value.currentMeasure,
          armedRecordings: armed
        })
        savingBatchId.value = null
      }
    }
  }
}

function toggleRecordingEnabled() {
  dap.value.recordingEnabled = !dap.value.recordingEnabled
  if (!dap.value.recordingEnabled && dap.value.isRecording) {
    dap.value.isRecording = false
  }
}

// ─── Timeline helpers ─────────────────────────────────────────
const totalMeasures = computed(() => {
  if (timeline.value.length < 2) return 1
  return timeline.value[timeline.value.length - 1].measure
})

function toPercent(measure) {
  return ((measure - 1) / (totalMeasures.value - 1)) * 100
}

const playheadPct = computed(() =>
  Math.min(toPercent(dap.value.currentMeasure), 100)
)

function labelStyle(pct) {
  if (pct < 5)  return { left: '4px', transform: 'none' }
  if (pct > 90) return { right: '4px', left: 'auto', transform: 'none' }
  return { left: pct + '%', transform: 'translateX(-50%)' }
}

// ─── Audio config ─────────────────────────────────────────────
const audioConfigOpen = ref(false)

function toggleArm(recId) {
  if (!session.value) return
  const rec = session.value.recordings.find(r => r.id === recId)
  if (rec) rec.armed = !rec.armed
}

function updateSource(recId, value) {
  if (!session.value) return
  const rec = session.value.recordings.find(r => r.id === recId)
  if (rec) rec.source = value
}

function openAudioConfig() {
  audioConfigOpen.value = true
  setTimeout(() => {
    audioConfigRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, 50)
}

// ─── VU meters ────────────────────────────────────────────────
const vuLevels = ref([0, 0, 0, 0])
let vuInterval  = null

function startVU() {
  stopVU()
  vuInterval = setInterval(() => {
    if (!session.value) return
    session.value.recordings.forEach((rec, i) => {
      if (!rec.armed) {
        vuLevels.value[i] = Math.max(0, vuLevels.value[i] - 0.15)
      } else {
        const target = Math.random() * 0.85 + 0.05
        vuLevels.value[i] = vuLevels.value[i] * 0.5 + target * 0.5
      }
    })
  }, 80)
}

function stopVU() {
  if (vuInterval) { clearInterval(vuInterval); vuInterval = null }
}

function vuBarHeight(recId, barIndex) {
  const i = session.value?.recordings.findIndex(r => r.id === recId) ?? -1
  if (i === -1) return '10%'
  const level     = vuLevels.value[i] ?? 0
  const threshold = (barIndex + 1) / 8
  if (level >= threshold) return '100%'
  if (level > threshold - 1/8) return `${((level - (threshold - 1/8)) * 8 * 100).toFixed(0)}%`
  return '10%'
}

function vuBarColor(recId, barIndex) {
  const i = session.value?.recordings.findIndex(r => r.id === recId) ?? -1
  if (i === -1) return '#ddd'
  const level     = vuLevels.value[i] ?? 0
  const threshold = (barIndex + 1) / 8
  if (level >= threshold) return barIndex >= 6 ? '#555' : '#888'
  return '#ddd'
}

// ─── Sessie afsluiten ─────────────────────────────────────────
async function handleEndSession() {
  if (!confirm('Sessie afsluiten?')) return
  const endedAt = new Date().toISOString().slice(0, 16).replace('T', ' ')
  await updateSession(session.value.id, { status: 'Closed', endedAt })
  stopMeasureTick()
  stopVU()
  router.push('/composition/' + session.value.compositionId)
}
</script>