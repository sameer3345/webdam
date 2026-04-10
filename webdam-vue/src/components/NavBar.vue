<template>
  <nav class="navbar">
    <div class="navbar-brand" @click="router.push('/')" style="cursor:pointer;">WEBDAM</div>

    <div v-if="activeSession" class="session-pill" @click="goToActive">
      <span class="dot active"></span>
      {{ activeSession.title }} (actief)
    </div>
    <div v-else class="session-pill muted">
      <span class="dot inactive"></span>
      Geen actieve sessie
    </div>

    <div class="user-pill" @click="router.push('/login')" style="cursor:pointer;">
      {{ currentUser.username }} · {{ currentUser.role }} ↗
    </div>
  </nav>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useSession } from '../composables/useSession.js'
import { useUser } from '../composables/useUser.js'

const router = useRouter()
const { sessions, loadSessions } = useSession()
const { currentUser } = useUser()

loadSessions()

// Alleen de actieve sessie van de ingelogde gebruiker tonen
const activeSession = computed(() =>
  sessions.value.find(
    s => s.status === 'Active' && s.host === currentUser.value.username
  ) ?? null
)

function goToActive() {
  router.push('/active')
}
</script>

<style scoped>
.navbar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 24px;
  height: 52px;
  border-bottom: 2px solid #333;
  background: white;
}

.navbar-brand {
  font-weight: 700;
  font-size: 15px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.session-pill {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  border: 1px solid #333;
  padding: 6px 14px;
  cursor: pointer;
}

.session-pill.muted {
  color: #999;
  border-color: #ccc;
  cursor: default;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.dot.active   { background: #2a9d2a; }
.dot.inactive { background: #ccc; }

.user-pill {
  font-size: 13px;
  border: 1px solid #333;
  padding: 6px 14px;
}
</style>