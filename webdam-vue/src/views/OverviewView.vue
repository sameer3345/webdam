<template>
  <div class="overview-layout">
    <div class="panel">
      <h2>Compositions</h2>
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
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getCompositions } from '../services/api.js'

const router = useRouter()
const compositions = ref([])

onMounted(async () => {
  compositions.value = await getCompositions()
})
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