/**
 * Composable para manejo de modales
 * Proporciona lógica reutilizable para abrir/cerrar modales y gestionar su estado
 */

import { ref } from 'vue'

export function useModal() {
  const isOpen = ref(false)
  const modalData = ref<any>(null)

  /**
   * Abrir el modal
   */
  const open = (data?: any) => {
    modalData.value = data
    isOpen.value = true
  }

  /**
   * Cerrar el modal
   */
  const close = () => {
    isOpen.value = false
    modalData.value = null
  }

  /**
   * Toggle del modal
   */
  const toggle = () => {
    isOpen.value = !isOpen.value
    if (!isOpen.value) {
      modalData.value = null
    }
  }

  return {
    isOpen,
    modalData,
    open,
    close,
    toggle
  }
}
