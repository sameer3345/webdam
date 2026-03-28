import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

import { useSession } from './composables/useSession.js'

const { sessions, loadSessions, addSession } = useSession()

loadSessions().then(() => {
  console.log('Sessies geladen:', sessions.value.length)
})

createApp(App)
  .use(router)
  .mount('#app')