/**
 * Tipos y enums para el módulo de Solicitudes
 */

export const EstatusSolicitud = {
  PENDIENTE: 'PENDIENTE',
  EN_REVISION: 'EN_REVISION',
  APROBADA: 'APROBADA',
  RECHAZADA: 'RECHAZADA',
  CANCELADA: 'CANCELADA'
} as const

export type EstatusSolicitud = typeof EstatusSolicitud[keyof typeof EstatusSolicitud]

export interface Solicitud {
  id?: number
  folio: string
  estatus: EstatusSolicitud
  observacion: string
  createdAt?: string
  updatedAt?: string
}

export interface SolicitudFormData {
  folio: string
  estatus: EstatusSolicitud
  observacion: string
}

export type CreateSolicitudDTO = Omit<Solicitud, 'id' | 'createdAt' | 'updatedAt'>
export type UpdateSolicitudDTO = Partial<CreateSolicitudDTO>
