<template>
  <div class="overview-layout">
    <div class="panel">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
        <h2 style="margin:0;">Compositions</h2>
        <button v-if="canCreateComposition()" @click="showModal = true">New Composition</button>
      </div>
      <ul>
        <li
          v-for="composition in compositions"
          :key="composition.id"
          class="composition-item"
          @click="router.push('/composition/' + composition.id)"
        >
          {{ composition.title }}
        </li>
      </ul>
    </div>
  </div>

  <!-- Modal: New Composition -->
  <div v-if="showModal" style="position:fixed;inset:0;background:rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;">
    <div style="width:420px;border:2px solid #333;background:white;padding:24px;">
      <h3 style="font-weight:700;margin-bottom:20px;">New Composition</h3>
      <label style="display:flex;flex-direction:column;gap:6px;margin-bottom:14px;font-size:13px;">
        Title
        <input v-model="newTitle" type="text" placeholder="bijv. Book of Water" style="padding:10px;border:2px solid #333;font-size:14px;" />
      </label>
      <div style="display:flex;justify-content:flex-end;gap:10px;">
        <button @click="showModal = false">Cancel</button>
        <button @click="handleCreate">Create</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getCompositions, createComposition } from '../services/api.js'
import { useUser } from '../composables/useUser.js'

const router = useRouter()
const { canCreateComposition } = useUser()

const compositions = ref([])
const showModal    = ref(false)
const newTitle     = ref('')

onMounted(async () => {
  compositions.value = await getCompositions()
})

async function handleCreate() {
  if (!newTitle.value.trim()) { alert('Vul een titel in.'); return }
  await createComposition({ title: newTitle.value.trim() })
  compositions.value = await getCompositions()
  newTitle.value  = ''
  showModal.value = false
}
</script>

<style scoped>
.overview-layout {
  padding: 24px;
}

.panel {
  border: 2px solid #333;
  background: white;
  padding: 20px;
  max-width: 400px;
}

ul { list-style: none; }

.composition-item {
  border: 2px solid #333;
  padding: 14px 16px;
  margin-bottom: 10px;
  background: #fafafa;
  cursor: pointer;
}

.composition-item:hover {
  background: #f0f0f0;
}
</style>