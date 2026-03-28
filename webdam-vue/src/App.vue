<template>
  <div>
    <h1>WEBDAM</h1>
    <p>Composities geladen: {{ compositions.length }}</p>
    <ul>
      <li v-for="composition in compositions" :key="composition.id">
        {{ composition.title }}
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getCompositions } from './services/api.js'

const compositions = ref([])

onMounted(async () => {
  compositions.value = await getCompositions()
})
</script>