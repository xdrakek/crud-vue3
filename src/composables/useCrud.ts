/**
 * Composable genérico para operaciones CRUD
 * Proporciona lógica reutilizable para cualquier entidad
 */

import { ref } from 'vue'
import type { ApiError } from '@/types'

export interface CrudService<T, CreateDTO, UpdateDTO> {
  findAll: () => Promise<T[]>
  findById: (id: number) => Promise<T>
  create: (data: CreateDTO) => Promise<T>
  update: (id: number, data: UpdateDTO) => Promise<T>
  delete: (id: number) => Promise<void>
}

export function useCrud<T extends { id?: number }, CreateDTO, UpdateDTO>(
  service: CrudService<T, CreateDTO, UpdateDTO>
) {
  const items = ref<T[]>([])
  const currentItem = ref<T | null>(null)
  const loading = ref(false)
  const error = ref<ApiError | null>(null)

  /**
   * Obtener todos los items
   */
  const fetchAll = async () => {
    loading.value = true
    error.value = null
    try {
      items.value = await service.findAll()
    } catch (e) {
      error.value = e as ApiError
      console.error('Error al obtener items:', e)
    } finally {
      loading.value = false
    }
  }

  /**
   * Obtener un item por ID
   */
  const fetchById = async (id: number) => {
    loading.value = true
    error.value = null
    try {
      currentItem.value = await service.findById(id)
      return currentItem.value
    } catch (e) {
      error.value = e as ApiError
      console.error('Error al obtener item:', e)
      return null
    } finally {
      loading.value = false
    }
  }

  /**
   * Crear un nuevo item
   */
  const create = async (data: CreateDTO) => {
    loading.value = true
    error.value = null
    try {
      const newItem = await service.create(data)
      items.value.push(newItem as any)
      return newItem
    } catch (e) {
      error.value = e as ApiError
      console.error('Error al crear item:', e)
      throw e
    } finally {
      loading.value = false
    }
  }

  /**
   * Actualizar un item existente
   */
  const update = async (id: number, data: UpdateDTO) => {
    loading.value = true
    error.value = null
    try {
      const updatedItem = await service.update(id, data)
      const index = items.value.findIndex(item => item.id === id)
      if (index !== -1) {
        items.value[index] = updatedItem as any
      }
      if (currentItem.value?.id === id) {
        currentItem.value = updatedItem as any
      }
      return updatedItem
    } catch (e) {
      error.value = e as ApiError
      console.error('Error al actualizar item:', e)
      throw e
    } finally {
      loading.value = false
    }
  }

  /**
   * Eliminar un item
   */
  const remove = async (id: number) => {
    loading.value = true
    error.value = null
    try {
      await service.delete(id)
      items.value = items.value.filter(item => item.id !== id)
      if (currentItem.value?.id === id) {
        currentItem.value = null
      }
    } catch (e) {
      error.value = e as ApiError
      console.error('Error al eliminar item:', e)
      throw e
    } finally {
      loading.value = false
    }
  }

  /**
   * Limpiar el error
   */
  const clearError = () => {
    error.value = null
  }

  /**
   * Resetear el estado
   */
  const reset = () => {
    items.value = []
    currentItem.value = null
    loading.value = false
    error.value = null
  }

  return {
    items,
    currentItem,
    loading,
    error,
    fetchAll,
    fetchById,
    create,
    update,
    remove,
    clearError,
    reset
  }
}
