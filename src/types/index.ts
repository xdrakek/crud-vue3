/**
 * Exportación centralizada de todos los tipos
 */

export * from './solicitud'
export * from './audiencia'

// Tipos comunes para manejo de API
export interface ApiResponse<T> {
  data: T
  message?: string
  status: number
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

export interface PaginationParams {
  page?: number
  pageSize?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
  search?: string
}

export interface ApiError {
  message: string
  code?: string
  status: number
  errors?: Record<string, string[]>
}
