/**
 * Composable para diálogos de confirmación
 * Proporciona lógica para confirmar acciones destructivas
 */

import { ref } from 'vue'

export interface ConfirmOptions {
  title?: string
  message: string
  confirmText?: string
  cancelText?: string
  type?: 'info' | 'warning' | 'danger' | 'success'
}

export function useConfirm() {
  const isOpen = ref(false)
  const options = ref<ConfirmOptions>({
    title: 'Confirmar acción',
    message: '¿Está seguro de realizar esta acción?',
    confirmText: 'Confirmar',
    cancelText: 'Cancelar',
    type: 'warning'
  })

  let resolvePromise: ((value: boolean) => void) | null = null

  /**
   * Mostrar diálogo de confirmación
   */
  const confirm = (customOptions: ConfirmOptions): Promise<boolean> => {
    options.value = { ...options.value, ...customOptions }
    isOpen.value = true

    return new Promise((resolve) => {
      resolvePromise = resolve
    })
  }

  /**
   * Confirmar la acción
   */
  const handleConfirm = () => {
    if (resolvePromise) {
      resolvePromise(true)
    }
    isOpen.value = false
  }

  /**
   * Cancelar la acción
   */
  const handleCancel = () => {
    if (resolvePromise) {
      resolvePromise(false)
    }
    isOpen.value = false
  }

  return {
    isOpen,
    options,
    confirm,
    handleConfirm,
    handleCancel
  }
}
