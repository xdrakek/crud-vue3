/**
 * Store de Pinia para Solicitudes
 * Maneja el estado global, acciones y getters relacionados con solicitudes
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { solicitudService } from '@/services'
import type { Solicitud, CreateSolicitudDTO, UpdateSolicitudDTO, ApiError, PaginationParams } from '@/types'
import { EstatusSolicitud } from '@/types'

export const useSolicitudStore = defineStore('solicitud', () => {
  // Estado
  const solicitudes = ref<Solicitud[]>([])
  const solicitudActual = ref<Solicitud | null>(null)
  const loading = ref(false)
  const error = ref<ApiError | null>(null)

  // Estado de paginación
  const currentPage = ref(1)
  const pageSize = ref(10)
  const totalItems = ref(0)
  const totalPages = ref(0)
  const hasNextPage = ref(false)
  const hasPreviousPage = ref(false)
  const sortBy = ref<string>('')
  const sortOrder = ref<'asc' | 'desc'>('asc')
  const searchQuery = ref('')

  // Getters (computed)
  const solicitudesPendientes = computed(() =>
    solicitudes.value.filter(s => s.estatus === EstatusSolicitud.PENDIENTE)
  )

  const solicitudesAprobadas = computed(() =>
    solicitudes.value.filter(s => s.estatus === EstatusSolicitud.APROBADA)
  )

  const solicitudesRechazadas = computed(() =>
    solicitudes.value.filter(s => s.estatus === EstatusSolicitud.RECHAZADA)
  )

  const totalSolicitudes = computed(() => totalItems.value || solicitudes.value.length)

  /**
   * Obtener solicitudes con paginación
   */
  const fetchSolicitudesPaginated = async (params?: PaginationParams) => {
    loading.value = true
    error.value = null
    try {
      // Actualizar parámetros de paginación si se proporcionan
      if (params?.page) currentPage.value = params.page
      if (params?.pageSize) pageSize.value = params.pageSize
      if (params?.sortBy) sortBy.value = params.sortBy
      if (params?.sortOrder) sortOrder.value = params.sortOrder
      if (params?.search !== undefined) searchQuery.value = params.search

      const response = await solicitudService.findAllPaginated({
        page: currentPage.value,
        pageSize: pageSize.value,
        sortBy: sortBy.value || undefined,
        sortOrder: sortOrder.value,
        search: searchQuery.value || undefined
      })

      solicitudes.value = response.data
      totalItems.value = response.total
      totalPages.value = response.totalPages
      hasNextPage.value = response.hasNextPage
      hasPreviousPage.value = response.hasPreviousPage
    } catch (e) {
      error.value = e as ApiError
      console.error('Error al obtener solicitudes paginadas:', e)
    } finally {
      loading.value = false
    }
  }

  /**
   * Obtener todas las solicitudes (sin paginación)
   */
  const fetchSolicitudes = async () => {
    loading.value = true
    error.value = null
    try {
      solicitudes.value = await solicitudService.findAll()
      totalItems.value = solicitudes.value.length
    } catch (e) {
      error.value = e as ApiError
      console.error('Error al obtener solicitudes:', e)
    } finally {
      loading.value = false
    }
  }

  /**
   * Ir a la página siguiente
   */
  const nextPage = async () => {
    if (hasNextPage.value) {
      await fetchSolicitudesPaginated({ page: currentPage.value + 1 })
    }
  }

  /**
   * Ir a la página anterior
   */
  const previousPage = async () => {
    if (hasPreviousPage.value) {
      await fetchSolicitudesPaginated({ page: currentPage.value - 1 })
    }
  }

  /**
   * Ir a una página específica
   */
  const goToPage = async (page: number) => {
    if (page >= 1 && page <= totalPages.value) {
      await fetchSolicitudesPaginated({ page })
    }
  }

  /**
   * Cambiar tamaño de página
   */
  const changePageSize = async (size: number) => {
    pageSize.value = size
    currentPage.value = 1 // Resetear a la primera página
    await fetchSolicitudesPaginated()
  }

  /**
   * Aplicar búsqueda
   */
  const search = async (query: string) => {
    searchQuery.value = query
    currentPage.value = 1 // Resetear a la primera página
    await fetchSolicitudesPaginated()
  }

  /**
   * Ordenar por campo
   */
  const sortByField = async (field: string, order: 'asc' | 'desc' = 'asc') => {
    sortBy.value = field
    sortOrder.value = order
    await fetchSolicitudesPaginated()
  }

  /**
   * Obtener una solicitud por ID
   */
  const fetchSolicitudById = async (id: number) => {
    loading.value = true
    error.value = null
    try {
      solicitudActual.value = await solicitudService.findById(id)
      return solicitudActual.value
    } catch (e) {
      error.value = e as ApiError
      console.error('Error al obtener solicitud:', e)
      return null
    } finally {
      loading.value = false
    }
  }

  /**
   * Crear una nueva solicitud
   */
  const createSolicitud = async (data: CreateSolicitudDTO) => {
    loading.value = true
    error.value = null
    try {
      const nuevaSolicitud = await solicitudService.create(data)
      solicitudes.value.push(nuevaSolicitud)
      return nuevaSolicitud
    } catch (e) {
      error.value = e as ApiError
      console.error('Error al crear solicitud:', e)
      throw e
    } finally {
      loading.value = false
    }
  }

  /**
   * Actualizar una solicitud existente
   */
  const updateSolicitud = async (id: number, data: UpdateSolicitudDTO) => {
    loading.value = true
    error.value = null
    try {
      const solicitudActualizada = await solicitudService.update(id, data)
      const index = solicitudes.value.findIndex(s => s.id === id)
      if (index !== -1) {
        solicitudes.value[index] = solicitudActualizada
      }
      if (solicitudActual.value?.id === id) {
        solicitudActual.value = solicitudActualizada
      }
      return solicitudActualizada
    } catch (e) {
      error.value = e as ApiError
      console.error('Error al actualizar solicitud:', e)
      throw e
    } finally {
      loading.value = false
    }
  }

  /**
   * Eliminar una solicitud
   */
  const deleteSolicitud = async (id: number) => {
    loading.value = true
    error.value = null
    try {
      await solicitudService.delete(id)
      solicitudes.value = solicitudes.value.filter(s => s.id !== id)
      if (solicitudActual.value?.id === id) {
        solicitudActual.value = null
      }
    } catch (e) {
      error.value = e as ApiError
      console.error('Error al eliminar solicitud:', e)
      throw e
    } finally {
      loading.value = false
    }
  }

  /**
   * Buscar solicitudes por folio
   */
  const searchByFolio = async (folio: string) => {
    loading.value = true
    error.value = null
    try {
      return await solicitudService.findByFolio(folio)
    } catch (e) {
      error.value = e as ApiError
      console.error('Error al buscar por folio:', e)
      return []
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
    solicitudes.value = []
    solicitudActual.value = null
    loading.value = false
    error.value = null
  }

  return {
    // Estado
    solicitudes,
    solicitudActual,
    loading,
    error,
    // Estado de paginación
    currentPage,
    pageSize,
    totalItems,
    totalPages,
    hasNextPage,
    hasPreviousPage,
    sortBy,
    sortOrder,
    searchQuery,
    // Getters
    solicitudesPendientes,
    solicitudesAprobadas,
    solicitudesRechazadas,
    totalSolicitudes,
    // Acciones
    fetchSolicitudes,
    fetchSolicitudesPaginated,
    fetchSolicitudById,
    createSolicitud,
    updateSolicitud,
    deleteSolicitud,
    searchByFolio,
    // Acciones de paginación
    nextPage,
    previousPage,
    goToPage,
    changePageSize,
    search,
    sortByField,
    clearError,
    reset
  }
})
