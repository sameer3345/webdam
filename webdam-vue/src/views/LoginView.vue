<template>
  <div style="min-height:100vh;display:flex;align-items:center;justify-content:center;background:#f5f5f5;">
    <div style="width:480px;">

      <!-- Header -->
      <div style="text-align:center;margin-bottom:40px;">
        <div style="font-size:13px;font-weight:700;letter-spacing:0.15em;text-transform:uppercase;color:#333;margin-bottom:8px;">
          WEBDAM
        </div>
        <div style="font-size:12px;color:#999;">
          Selecteer een gebruiker om in te loggen
        </div>
      </div>

      <!-- Gebruikerskaarten -->
      <div style="display:flex;flex-direction:column;gap:12px;">
        <div
          v-for="user in MOCK_USERS"
          :key="user.username"
          style="border:2px solid #ccc;background:white;padding:20px 24px;cursor:pointer;display:flex;align-items:center;justify-content:space-between;"
          @click="handleLogin(user.username)"
          @mouseenter="hovered = user.username"
          @mouseleave="hovered = null"
          :style="hovered === user.username ? 'border-color:#333;' : ''"
        >
          <div>
            <div style="font-weight:700;font-size:15px;margin-bottom:4px;">{{ user.username }}</div>
            <div style="font-size:12px;color:#888;text-transform:uppercase;letter-spacing:0.08em;">{{ user.role }}</div>
          </div>
          <div style="font-size:12px;color:#aaa;">
            Inloggen →
          </div>
        </div>
      </div>

      <!-- Mock disclaimer -->
      <div style="text-align:center;margin-top:24px;font-size:11px;color:#bbb;">
        Dit is een mock login — geen wachtwoord vereist
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUser } from '../composables/useUser.js'

const router = useRouter()
const { switchUser, MOCK_USERS } = useUser()

const hovered = ref(null)

function handleLogin(username) {
  switchUser(username)
  router.push('/')
}
</script>