/**
 * Store de Pinia para Audiencias
 * Maneja el estado global, acciones y getters relacionados con audiencias
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { audienciaService } from '@/services'
import type { Audiencia, CreateAudienciaDTO, UpdateAudienciaDTO, ApiError } from '@/types'

export const useAudienciaStore = defineStore('audiencia', () => {
  // Estado
  const audiencias = ref<Audiencia[]>([])
  const audienciaActual = ref<Audiencia | null>(null)
  const loading = ref(false)
  const error = ref<ApiError | null>(null)

  // Getters (computed)
  const audienciasFinalizadas = computed(() =>
    audiencias.value.filter(a => a.finalizada)
  )

  const audienciasPendientes = computed(() =>
    audiencias.value.filter(a => !a.finalizada)
  )

  const totalAudiencias = computed(() => audiencias.value.length)

  /**
   * Obtener todas las audiencias
   */
  const fetchAudiencias = async () => {
    loading.value = true
    error.value = null
    try {
      audiencias.value = await audienciaService.findAll()
    } catch (e) {
      error.value = e as ApiError
      console.error('Error al obtener audiencias:', e)
    } finally {
      loading.value = false
    }
  }

  /**
   * Obtener una audiencia por ID
   */
  const fetchAudienciaById = async (id: number) => {
    loading.value = true
    error.value = null
    try {
      audienciaActual.value = await audienciaService.findById(id)
      return audienciaActual.value
    } catch (e) {
      error.value = e as ApiError
      console.error('Error al obtener audiencia:', e)
      return null
    } finally {
      loading.value = false
    }
  }

  /**
   * Obtener audiencias por solicitud
   */
  const fetchAudienciasBySolicitud = async (solicitudId: number) => {
    loading.value = true
    error.value = null
    try {
      return await audienciaService.findBySolicitudId(solicitudId)
    } catch (e) {
      error.value = e as ApiError
      console.error('Error al obtener audiencias por solicitud:', e)
      return []
    } finally {
      loading.value = false
    }
  }

  /**
   * Crear una nueva audiencia
   */
  const createAudiencia = async (data: CreateAudienciaDTO) => {
    loading.value = true
    error.value = null
    try {
      const nuevaAudiencia = await audienciaService.create(data)
      audiencias.value.push(nuevaAudiencia)
      return nuevaAudiencia
    } catch (e) {
      error.value = e as ApiError
      console.error('Error al crear audiencia:', e)
      throw e
    } finally {
      loading.value = false
    }
  }

  /**
   * Actualizar una audiencia existente
   */
  const updateAudiencia = async (id: number, data: UpdateAudienciaDTO) => {
    loading.value = true
    error.value = null
    try {
      const audienciaActualizada = await audienciaService.update(id, data)
      const index = audiencias.value.findIndex(a => a.id === id)
      if (index !== -1) {
        audiencias.value[index] = audienciaActualizada
      }
      if (audienciaActual.value?.id === id) {
        audienciaActual.value = audienciaActualizada
      }
      return audienciaActualizada
    } catch (e) {
      error.value = e as ApiError
      console.error('Error al actualizar audiencia:', e)
      throw e
    } finally {
      loading.value = false
    }
  }

  /**
   * Eliminar una audiencia
   */
  const deleteAudiencia = async (id: number) => {
    loading.value = true
    error.value = null
    try {
      await audienciaService.delete(id)
      audiencias.value = audiencias.value.filter(a => a.id !== id)
      if (audienciaActual.value?.id === id) {
        audienciaActual.value = null
      }
    } catch (e) {
      error.value = e as ApiError
      console.error('Error al eliminar audiencia:', e)
      throw e
    } finally {
      loading.value = false
    }
  }

  /**
   * Marcar una audiencia como finalizada
   */
  const finalizarAudiencia = async (id: number) => {
    loading.value = true
    error.value = null
    try {
      const audienciaActualizada = await audienciaService.marcarFinalizada(id)
      const index = audiencias.value.findIndex(a => a.id === id)
      if (index !== -1) {
        audiencias.value[index] = audienciaActualizada
      }
      return audienciaActualizada
    } catch (e) {
      error.value = e as ApiError
      console.error('Error al finalizar audiencia:', e)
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
   * Resetear el store
   */
  const reset = () => {
    audiencias.value = []
    audienciaActual.value = null
    loading.value = false
    error.value = null
  }

  return {
    // Estado
    audiencias,
    audienciaActual,
    loading,
    error,
    // Getters
    audienciasFinalizadas,
    audienciasPendientes,
    totalAudiencias,
    // Acciones
    fetchAudiencias,
    fetchAudienciaById,
    fetchAudienciasBySolicitud,
    createAudiencia,
    updateAudiencia,
    deleteAudiencia,
    finalizarAudiencia,
    clearError,
    reset
  }
})
