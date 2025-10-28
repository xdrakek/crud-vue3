<script setup lang="ts">
/**
 * Componente raíz de la aplicación
 */

import { RouterView, useRouter, useRoute } from 'vue-router'
import { useNotification } from '@/composables'

const router = useRouter()
const route = useRoute()
const { notifications, remove } = useNotification()

const isActiveRoute = (routeName: string): boolean => {
  return route.name === routeName
}
</script>

<template>
  <div class="app">
    <!-- Barra de navegación -->
    <nav class="app-nav">
      <div class="app-nav__container">
        <div class="app-nav__brand" @click="router.push('/')">
          <span class="app-nav__logo">📋</span>
          <span class="app-nav__title">Sistema de Audiencias</span>
        </div>
        <div class="app-nav__links">
          <button
            :class="['app-nav__link', { 'app-nav__link--active': isActiveRoute('home') }]"
            @click="router.push('/')"
          >
            Inicio
          </button>
          <button
            :class="['app-nav__link', { 'app-nav__link--active': isActiveRoute('solicitudes') }]"
            @click="router.push('/solicitudes')"
          >
            Solicitudes
          </button>
          <button
            :class="['app-nav__link', { 'app-nav__link--active': isActiveRoute('audiencias') }]"
            @click="router.push('/audiencias')"
          >
            Audiencias
          </button>
        </div>
      </div>
    </nav>

    <!-- Contenido principal -->
    <main class="app-main">
      <RouterView />
    </main>

    <!-- Sistema de notificaciones -->
    <div class="notifications">
      <TransitionGroup name="notification">
        <div
          v-for="notification in notifications"
          :key="notification.id"
          :class="['notification', `notification--${notification.type}`]"
          @click="remove(notification.id)"
        >
          <span class="notification__icon">
            {{ notification.type === 'success' ? '✓' : notification.type === 'error' ? '✕' : 'ℹ' }}
          </span>
          <span class="notification__message">{{ notification.message }}</span>
        </div>
      </TransitionGroup>
    </div>

    <!-- Footer -->
    <footer class="app-footer">
      <p>&copy; 2025 Sistema de Gestión de Audiencias. Todos los derechos reservados.</p>
    </footer>
  </div>
</template>

<style scoped>
.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #f9fafb;
}

/* Navegación */
.app-nav {
  background-color: white;
  border-bottom: 1px solid #e5e7eb;
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
}

.app-nav__container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 2rem;
}

.app-nav__brand {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  cursor: pointer;
  user-select: none;
}

.app-nav__logo {
  font-size: 1.75rem;
}

.app-nav__title {
  font-size: 1.25rem;
  font-weight: 700;
  color: #111827;
}

.app-nav__links {
  display: flex;
  gap: 0.5rem;
}

.app-nav__link {
  padding: 0.5rem 1rem;
  font-size: 1rem;
  font-weight: 500;
  color: #6b7280;
  background: none;
  border: none;
  border-radius: 0.375rem;
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: inherit;
}

.app-nav__link:hover {
  color: #111827;
  background-color: #f3f4f6;
}

.app-nav__link--active {
  color: #3b82f6;
  background-color: #dbeafe;
}

/* Contenido principal */
.app-main {
  flex: 1;
  padding: 2rem 0;
}

/* Sistema de notificaciones */
.notifications {
  position: fixed;
  top: 5rem;
  right: 1rem;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  max-width: 400px;
}

.notification {
  background-color: white;
  padding: 1rem;
  border-radius: 0.5rem;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  gap: 0.75rem;
  cursor: pointer;
  border-left: 4px solid;
  transition: all 0.3s ease;
}

.notification:hover {
  transform: translateX(-5px);
}

.notification--success {
  border-left-color: #10b981;
}

.notification--error {
  border-left-color: #ef4444;
}

.notification--warning {
  border-left-color: #f59e0b;
}

.notification--info {
  border-left-color: #3b82f6;
}

.notification__icon {
  width: 1.5rem;
  height: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-weight: 700;
  font-size: 0.875rem;
}

.notification--success .notification__icon {
  background-color: #d1fae5;
  color: #065f46;
}

.notification--error .notification__icon {
  background-color: #fee2e2;
  color: #991b1b;
}

.notification--warning .notification__icon {
  background-color: #fef3c7;
  color: #92400e;
}

.notification--info .notification__icon {
  background-color: #dbeafe;
  color: #1e40af;
}

.notification__message {
  flex: 1;
  font-size: 0.875rem;
  color: #374151;
}

/* Animaciones de notificaciones */
.notification-enter-active,
.notification-leave-active {
  transition: all 0.3s ease;
}

.notification-enter-from {
  opacity: 0;
  transform: translateX(100%);
}

.notification-leave-to {
  opacity: 0;
  transform: translateX(100%) scale(0.8);
}

/* Footer */
.app-footer {
  background-color: white;
  border-top: 1px solid #e5e7eb;
  padding: 1.5rem;
  text-align: center;
  color: #6b7280;
  font-size: 0.875rem;
  margin-top: auto;
}

.app-footer p {
  margin: 0;
}

/* Responsive */
@media (max-width: 768px) {
  .app-nav__container {
    flex-direction: column;
    gap: 1rem;
    padding: 1rem;
  }

  .app-nav__links {
    width: 100%;
    flex-direction: column;
  }

  .app-nav__link {
    width: 100%;
    text-align: center;
  }

  .app-main {
    padding: 1rem 0;
  }

  .notifications {
    left: 1rem;
    right: 1rem;
    max-width: none;
  }
}
</style>
