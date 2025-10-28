/**
 * Configuración de Vue Router
 */

import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import SolicitudesView from '@/views/SolicitudesView.vue'
import AudienciasView from '@/views/AudienciasView.vue'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
    meta: {
      title: 'Inicio'
    }
  },
  {
    path: '/solicitudes',
    name: 'solicitudes',
    component: SolicitudesView,
    meta: {
      title: 'Solicitudes'
    }
  },
  {
    path: '/audiencias',
    name: 'audiencias',
    component: AudienciasView,
    meta: {
      title: 'Audiencias'
    }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    redirect: '/'
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

// Guard de navegación global para actualizar el título
router.beforeEach((to, from, next) => {
  const title = to.meta.title as string
  if (title) {
    document.title = `${title} | Sistema de Audiencias`
  }
  next()
})

export default router
