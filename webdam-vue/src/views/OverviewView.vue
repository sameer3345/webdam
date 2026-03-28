<template>
  <div class="overview-layout">

    <!-- Linker kolom: composities -->
    <div class="panel">
      <h2>Compositions</h2>
      <ul>
        <li
          v-for="composition in compositions"
          :key="composition.id"
          class="composition-item"
          :class="{ selected: composition.id === selectedCompositionId }"
          @click="selectedCompositionId = Number(composition.id)"
        >
          {{ composition.title }}
        </li>
      </ul>
    </div>

    <!-- Rechter kolom: sessies -->
    <div class="panel">
      <div class="panel-header">
        <h2>Sessions</h2>
        <button @click="showModal = true">New Session</button>
      </div>

      <ul>
        <li
          v-for="session in filteredSessions"
          :key="session.id"
          class="session-item"
        >
          <div>{{ session.title }}</div>
          <div>{{ session.date }} — Host: {{ session.host }}</div>
          <div>{{ session.status }}</div>
        </li>
      </ul>
    </div>

  </div>

    <!-- Modal -->
    <div v-if="showModal" class="modal-overlay">
    <div class="modal">
        <h3>Create New Session</h3>

        <label class="form-field">
        Location
        <input v-model="newLocation" type="text" placeholder="e.g. Zaal A" />
        </label>

        <label class="form-field">
        Type
        <select v-model="newType">
            <option value="Rehearsal">Rehearsal</option>
            <option value="Performance">Performance</option>
        </select>
        </label>

        <div class="modal-actions">
        <button @click="closeModal">Cancel</button>
        <button @click="handleCreateSession">Create Session</button>
        </div>
    </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { getCompositions } from '../services/api.js'
import { useSession } from '../composables/useSession.js'

const currentUser = 'sameer'

const { sessions, loadSessions, addSession } = useSession()

const compositions = ref([])
const selectedCompositionId = ref(null)

const showModal = ref(false)
const newLocation = ref('')
const newType = ref('Rehearsal')

// Data ophalen bij laden
onMounted(async () => {
  compositions.value = await getCompositions()
  await loadSessions()
  selectedCompositionId.value = Number(compositions.value[0].id)
})

// Sessies gefilterd op geselecteerde compositie
const filteredSessions = computed(() => {
  return sessions.value
    .filter(s => s.compositionId === selectedCompositionId.value)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
})

function closeModal() {
  showModal.value = false
  newLocation.value = ''
  newType.value = 'Rehearsal'
}

async function handleCreateSession() {
  try {
    await addSession({
      compositionId: selectedCompositionId.value,
      host: currentUser,
      location: newLocation.value,
      type: newType.value
    })
    closeModal()
  } catch (e) {
    alert(e.message)
  }
}
</script>

<style scoped>
.overview-layout {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 24px;
  padding: 24px;
  align-items: start;
}

.panel {
  border: 2px solid #333;
  background: white;
  padding: 20px;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.composition-item {
  border: 2px solid #333;
  padding: 14px 16px;
  margin-bottom: 10px;
  background: #fafafa;
  cursor: pointer;
  list-style: none;
}

.composition-item.selected {
  background: #e9e9e9;
}

.session-item {
  border: 2px solid #333;
  padding: 14px 16px;
  margin-bottom: 10px;
  background: #fafafa;
  list-style: none;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal {
  width: 420px;
  border: 2px solid #333;
  background: white;
  padding: 24px;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 14px;
}

.form-field input {
  padding: 10px;
  border: 2px solid #333;
  font-size: 14px;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}

button {
  border: 2px solid #333;
  background: white;
  padding: 10px 16px;
  cursor: pointer;
}
</style>