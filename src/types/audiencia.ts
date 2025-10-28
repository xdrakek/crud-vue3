/**
 * Tipos para el módulo de Audiencias
 */

import type { Solicitud } from './solicitud'

export interface Audiencia {
  id?: number
  fecha: string // ISO 8601 date string
  finalizada: boolean
  solicitud_id: number
  solicitud?: Solicitud // Relación opcional con Solicitud
  createdAt?: string
  updatedAt?: string
}

export interface AudienciaFormData {
  fecha: string
  finalizada: boolean
  solicitud_id: number
}

export type CreateAudienciaDTO = Omit<Audiencia, 'id' | 'solicitud' | 'createdAt' | 'updatedAt'>
export type UpdateAudienciaDTO = Partial<CreateAudienciaDTO>
