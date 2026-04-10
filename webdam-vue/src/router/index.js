import { createRouter, createWebHistory } from 'vue-router'
import OverviewView from '../views/OverviewView.vue'
import CompositionView from '../views/CompositionView.vue'
import ActiveView from '../views/ActiveView.vue'
import ClosedView from '../views/ClosedView.vue'
import LoginView from '../views/LoginView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login',               component: LoginView },
    { path: '/',                    component: OverviewView },
    { path: '/composition/:id',     component: CompositionView },
    { path: '/active',              component: ActiveView },
    { path: '/closed/:id',          component: ClosedView }
  ]
})

export default router