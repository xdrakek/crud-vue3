<script setup lang="ts">
/**
 * Componente SolicitudTable - Tabla para mostrar solicitudes
 */

import { computed } from 'vue'
import BaseTable from '@/components/common/BaseTable.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import { type Solicitud, EstatusSolicitud } from '@/types'

interface Props {
  solicitudes: Solicitud[]
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false
})

const emit = defineEmits<{
  edit: [solicitud: Solicitud]
  delete: [solicitud: Solicitud]
  view: [solicitud: Solicitud]
}>()

// Definir columnas de la tabla
const columns = [
  { key: 'folio', label: 'Folio', sortable: true },
  { key: 'estatus', label: 'Estatus', sortable: true },
  { key: 'observacion', label: 'Observación' },
  { key: 'createdAt', label: 'Fecha de Creación', sortable: true }
]

/**
 * Obtener clase CSS basada en el estatus
 */
const getEstatusClass = (estatus: EstatusSolicitud): string => {
  const classes: Record<EstatusSolicitud, string> = {
    [EstatusSolicitud.PENDIENTE]: 'badge badge--warning',
    [EstatusSolicitud.EN_REVISION]: 'badge badge--info',
    [EstatusSolicitud.APROBADA]: 'badge badge--success',
    [EstatusSolicitud.RECHAZADA]: 'badge badge--danger',
    [EstatusSolicitud.CANCELADA]: 'badge badge--secondary'
  }
  return classes[estatus] || 'badge badge--secondary'
}

/**
 * Formatear fecha
 */
const formatDate = (dateString?: string): string => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

/**
 * Truncar texto largo
 */
const truncateText = (text: string, maxLength: number = 50): string => {
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}
</script>

<template>
  <BaseTable
    :columns="columns"
    :data="solicitudes"
    :loading="loading"
    empty-message="No hay solicitudes disponibles"
  >
    <!-- Columna de Folio -->
    <template #cell-folio="{ row }">
      <strong>{{ row.folio }}</strong>
    </template>

    <!-- Columna de Estatus con badge -->
    <template #cell-estatus="{ row }">
      <span :class="getEstatusClass(row.estatus)">
        {{ row.estatus }}
      </span>
    </template>

    <!-- Columna de Observación con truncado -->
    <template #cell-observacion="{ row }">
      <span :title="row.observacion">
        {{ truncateText(row.observacion) }}
      </span>
    </template>

    <!-- Columna de Fecha -->
    <template #cell-createdAt="{ row }">
      {{ formatDate(row.createdAt) }}
    </template>

    <!-- Columna de Acciones -->
    <template #actions="{ row }">
      <div class="table-actions">
        <BaseButton
          size="sm"
          variant="primary"
          @click.stop="emit('view', row)"
        >
          Ver
        </BaseButton>
        <BaseButton
          size="sm"
          variant="secondary"
          @click.stop="emit('edit', row)"
        >
          Editar
        </BaseButton>
        <BaseButton
          size="sm"
          variant="danger"
          @click.stop="emit('delete', row)"
        >
          Eliminar
        </BaseButton>
      </div>
    </template>
  </BaseTable>
</template>

<style scoped>
.table-actions {
  display: flex;
  gap: 0.5rem;
  justify-content: flex-end;
}

.badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  font-size: 0.75rem;
  font-weight: 600;
  border-radius: 9999px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.badge--primary {
  background-color: #dbeafe;
  color: #1e40af;
}

.badge--secondary {
  background-color: #e5e7eb;
  color: #374151;
}

.badge--success {
  background-color: #d1fae5;
  color: #065f46;
}

.badge--danger {
  background-color: #fee2e2;
  color: #991b1b;
}

.badge--warning {
  background-color: #fef3c7;
  color: #92400e;
}

.badge--info {
  background-color: #dbeafe;
  color: #1e40af;
}

@media (max-width: 768px) {
  .table-actions {
    flex-direction: column;
  }
}
</style>
