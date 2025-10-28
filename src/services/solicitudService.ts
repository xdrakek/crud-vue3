/**
 * Servicio (Repository Pattern) para Solicitudes
 * Maneja todas las operaciones CRUD con la API
 */

import apiClient from './apiClient'
import type { Solicitud, CreateSolicitudDTO, UpdateSolicitudDTO, PaginatedResponse, PaginationParams } from '@/types'

export class SolicitudService {
  private readonly baseUrl = '/solicitudes'

  /**
   * Obtener solicitudes con paginación
   */
  async findAllPaginated(params?: PaginationParams): Promise<PaginatedResponse<Solicitud>> {
    const response = await apiClient.get<PaginatedResponse<Solicitud>>(this.baseUrl, {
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
   * Obtener todas las solicitudes (sin paginación - para compatibilidad)
   */
  async findAll(): Promise<Solicitud[]> {
    const response = await apiClient.get<Solicitud[]>(this.baseUrl, {
      params: { all: true }
    })
    return response.data
  }

  /**
   * Obtener una solicitud por ID
   */
  async findById(id: number): Promise<Solicitud> {
    const response = await apiClient.get<Solicitud>(`${this.baseUrl}/${id}`)
    return response.data
  }

  /**
   * Crear una nueva solicitud
   */
  async create(data: CreateSolicitudDTO): Promise<Solicitud> {
    const response = await apiClient.post<Solicitud>(this.baseUrl, data)
    return response.data
  }

  /**
   * Actualizar una solicitud existente
   */
  async update(id: number, data: UpdateSolicitudDTO): Promise<Solicitud> {
    const response = await apiClient.put<Solicitud>(`${this.baseUrl}/${id}`, data)
    return response.data
  }

  /**
   * Actualización parcial de una solicitud
   */
  async patch(id: number, data: Partial<Solicitud>): Promise<Solicitud> {
    const response = await apiClient.patch<Solicitud>(`${this.baseUrl}/${id}`, data)
    return response.data
  }

  /**
   * Eliminar una solicitud
   */
  async delete(id: number): Promise<void> {
    await apiClient.delete(`${this.baseUrl}/${id}`)
  }

  /**
   * Buscar solicitudes por folio
   */
  async findByFolio(folio: string): Promise<Solicitud[]> {
    const response = await apiClient.get<Solicitud[]>(`${this.baseUrl}/folio/${folio}`)
    return response.data
  }

  /**
   * Obtener solicitudes por estatus
   */
  async findByEstatus(estatus: string): Promise<Solicitud[]> {
    const response = await apiClient.get<Solicitud[]>(`${this.baseUrl}/estatus/${estatus}`)
    return response.data
  }
}

// Exportar instancia singleton
export const solicitudService = new SolicitudService()
