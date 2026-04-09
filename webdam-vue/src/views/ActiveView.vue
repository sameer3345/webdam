<template>
  <div v-if="!session" style="padding:40px;text-align:center;color:#555;">
    Geen actieve sessie. <RouterLink to="/">Terug naar overzicht</RouterLink>
  </div>

  <div v-else style="padding:24px;display:flex;flex-direction:column;gap:20px;">

    <!-- Header -->
    <div style="display:flex;justify-content:space-between;align-items:flex-start;">
      <div>
        <div style="font-size:18px;font-weight:700;margin-bottom:4px;">{{ session.title }}</div>
        <div style="font-size:13px;color:#555;">
          {{ session.type }} · {{ session.location }} · {{ session.date }} · Host: {{ session.host }}
        </div>
      </div>
      <button @click="endSession" style="border-color:#c0392b;color:#c0392b;">Sessie afsluiten</button>
    </div>

    <!-- Recording Inputs -->
    <div style="border:2px solid #333;background:white;padding:20px;">
      <h2 style="font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#555;margin-bottom:16px;">Recording Inputs</h2>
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

    <!-- DAP Monitor -->
    <div style="border:2px solid #333;background:white;padding:20px;">
      <h2 style="font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#555;margin-bottom:16px;">DAP Monitor</h2>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;">

        <div style="border:2px solid #333;padding:16px;background:#fafafa;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#555;margin-bottom:8px;">DAP Status</div>
          <div style="font-size:20px;font-weight:600;font-family:monospace;" :style="dap.status === 'running' ? 'color:#2a9d2a;' : 'color:#c0392b;'">
            {{ dap.status === 'running' ? 'Running' : 'Stopped' }}
          </div>
          <div style="display:flex;gap:8px;margin-top:10px;">
            <button @click="dap.status = 'running'">▶ Start</button>
            <button @click="dap.status = 'stopped'">■ Stop</button>
          </div>
        </div>

        <div style="border:2px solid #333;padding:16px;background:#fafafa;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#555;margin-bottom:8px;">Current Measure</div>
          <div style="font-size:20px;font-weight:600;font-family:monospace;">Maat {{ dap.currentMeasure }}</div>
        </div>

        <div style="border:2px solid #333;padding:16px;background:#fafafa;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#555;margin-bottom:8px;">Health Status</div>
          <div style="font-size:20px;font-weight:600;font-family:monospace;" :style="dap.healthStatus === 'OK' ? 'color:#2a9d2a;' : 'color:#e0820a;'">
            {{ dap.healthStatus }}
          </div>
          <div style="font-size:12px;color:#555;margin-top:4px;">CPU: {{ dap.cpuLoad }}%</div>
        </div>

        <div style="border:2px solid #333;padding:16px;background:#fafafa;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#555;margin-bottom:8px;">Server</div>
          <div style="display:flex;align-items:center;gap:6px;margin-top:4px;">
            <span style="width:8px;height:8px;border-radius:50%;display:inline-block;" :style="dap.serverConnected ? 'background:#2a9d2a;' : 'background:#c0392b;'"></span>
            <span style="font-size:13px;">{{ dap.serverConnected ? 'Verbonden' : 'Niet verbonden' }}</span>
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
import { getDapStatus } from '../services/api.js'

const router = useRouter()
const { sessions, loadSessions } = useSession()

const session = computed(() =>
  sessions.value.find(s => s.status === 'Active') ?? null
)

const dap = ref({
  status: 'running',
  currentMeasure: 42,
  healthStatus: 'OK',
  cpuLoad: 34,
  serverConnected: true
})

let measureInterval = null

onMounted(async () => {
  await loadSessions()
  try {
    const fetched = await getDapStatus()
    Object.assign(dap.value, fetched)
  } catch {
    // gebruik defaults
  }
  measureInterval = setInterval(() => {
    if (dap.value.status === 'running') dap.value.currentMeasure++
  }, 2000)
})

onUnmounted(() => {
  if (measureInterval) clearInterval(measureInterval)
})

function endSession() {
  if (!confirm('Sessie afsluiten?')) return
  router.push('/')
}
</script>