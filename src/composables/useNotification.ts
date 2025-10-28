/**
 * Composable para notificaciones/toasts
 * Proporciona sistema de notificaciones simple
 */

import { ref } from 'vue'

export type NotificationType = 'success' | 'error' | 'warning' | 'info'

export interface Notification {
  id: number
  type: NotificationType
  message: string
  duration?: number
}

const notifications = ref<Notification[]>([])
let notificationId = 0

export function useNotification() {
  /**
   * Mostrar una notificación
   */
  const notify = (
    message: string,
    type: NotificationType = 'info',
    duration: number = 3000
  ) => {
    const id = ++notificationId
    const notification: Notification = {
      id,
      type,
      message,
      duration
    }

    notifications.value.push(notification)

    // Auto-remover después del duration
    if (duration > 0) {
      setTimeout(() => {
        remove(id)
      }, duration)
    }

    return id
  }

  /**
   * Remover una notificación
   */
  const remove = (id: number) => {
    const index = notifications.value.findIndex(n => n.id === id)
    if (index !== -1) {
      notifications.value.splice(index, 1)
    }
  }

  /**
   * Limpiar todas las notificaciones
   */
  const clear = () => {
    notifications.value = []
  }

  // Métodos de ayuda para tipos específicos
  const success = (message: string, duration?: number) => {
    return notify(message, 'success', duration)
  }

  const error = (message: string, duration?: number) => {
    return notify(message, 'error', duration)
  }

  const warning = (message: string, duration?: number) => {
    return notify(message, 'warning', duration)
  }

  const info = (message: string, duration?: number) => {
    return notify(message, 'info', duration)
  }

  return {
    notifications,
    notify,
    remove,
    clear,
    success,
    error,
    warning,
    info
  }
}
