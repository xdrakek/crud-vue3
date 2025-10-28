/**
 * Servicio (Repository Pattern) para Audiencias
 * Maneja todas las operaciones CRUD con la API
 */

import apiClient from './apiClient'
import type { Audiencia, CreateAudienciaDTO, UpdateAudienciaDTO, PaginatedResponse, PaginationParams } from '@/types'

export class AudienciaService {
  private readonly baseUrl = '/audiencias'

  /**
   * Obtener audiencias con paginación
   */
  async findAllPaginated(params?: PaginationParams): Promise<PaginatedResponse<Audiencia>> {
    const response = await apiClient.get<PaginatedResponse<Audiencia>>(this.baseUrl, {
      params: {
        page: params?.page || 1,
        pageSize: params?.pageSize || 10,
        sortBy: params?.sortBy,
        sortOrder: params?.sortOrder,
        search: params?.search
      }
    })
    return response.data
  }

  /**
   * Obtener todas las audiencias (sin paginación - para compatibilidad)
   */
  async findAll(): Promise<Audiencia[]> {
    const response = await apiClient.get<Audiencia[]>(this.baseUrl, {
      params: { all: true }
    })
    return response.data
  }

  /**
   * Obtener una audiencia por ID
   */
  async findById(id: number): Promise<Audiencia> {
    const response = await apiClient.get<Audiencia>(`${this.baseUrl}/${id}`)
    return response.data
  }

  /**
   * Crear una nueva audiencia
   */
  async create(data: CreateAudienciaDTO): Promise<Audiencia> {
    const response = await apiClient.post<Audiencia>(this.baseUrl, data)
    return response.data
  }

  /**
   * Actualizar una audiencia existente
   */
  async update(id: number, data: UpdateAudienciaDTO): Promise<Audiencia> {
    const response = await apiClient.put<Audiencia>(`${this.baseUrl}/${id}`, data)
    return response.data
  }

  /**
   * Actualización parcial de una audiencia
   */
  async patch(id: number, data: Partial<Audiencia>): Promise<Audiencia> {
    const response = await apiClient.patch<Audiencia>(`${this.baseUrl}/${id}`, data)
    return response.data
  }

  /**
   * Eliminar una audiencia
   */
  async delete(id: number): Promise<void> {
    await apiClient.delete(`${this.baseUrl}/${id}`)
  }

  /**
   * Obtener audiencias por solicitud
   */
  async findBySolicitudId(solicitudId: number): Promise<Audiencia[]> {
    const response = await apiClient.get<Audiencia[]>(`${this.baseUrl}/solicitud/${solicitudId}`)
    return response.data
  }

  /**
   * Obtener audiencias finalizadas
   */
  async findFinalizadas(): Promise<Audiencia[]> {
    const response = await apiClient.get<Audiencia[]>(`${this.baseUrl}/finalizadas`)
    return response.data
  }

  /**
   * Obtener audiencias pendientes (no finalizadas)
   */
  async findPendientes(): Promise<Audiencia[]> {
    const response = await apiClient.get<Audiencia[]>(`${this.baseUrl}/pendientes`)
    return response.data
  }

  /**
   * Marcar una audiencia como finalizada
   */
  async marcarFinalizada(id: number): Promise<Audiencia> {
    const response = await apiClient.patch<Audiencia>(`${this.baseUrl}/${id}/finalizar`)
    return response.data
  }
}

// Exportar instancia singleton
export const audienciaService = new AudienciaService()
