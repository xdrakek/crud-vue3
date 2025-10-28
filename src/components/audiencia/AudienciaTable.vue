<script setup lang="ts">
/**
 * Componente AudienciaTable - Tabla para mostrar audiencias
 */

import { computed } from 'vue'
import BaseTable from '@/components/common/BaseTable.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import { type Audiencia } from '@/types'

interface Props {
  audiencias: Audiencia[]
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false
})

const emit = defineEmits<{
  edit: [audiencia: Audiencia]
  delete: [audiencia: Audiencia]
  view: [audiencia: Audiencia]
  finalizar: [audiencia: Audiencia]
}>()

// Definir columnas de la tabla
const columns = [
  { key: 'fecha', label: 'Fecha', sortable: true },
  { key: 'solicitud', label: 'Solicitud', sortable: false },
  { key: 'finalizada', label: 'Estado', sortable: true },
  { key: 'createdAt', label: 'Creada el', sortable: true }
]

/**
 * Formatear fecha
 */
const formatDate = (dateString: string): string => {
  const date = new Date(dateString)
  return date.toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

/**
 * Formatear fecha y hora
 */
const formatDateTime = (dateString?: string): string => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleString('es-MX', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}
</script>

<template>
  <BaseTable
    :columns="columns"
    :data="audiencias"
    :loading="loading"
    empty-message="No hay audiencias disponibles"
  >
    <!-- Columna de Fecha -->
    <template #cell-fecha="{ row }">
      <strong>{{ formatDate(row.fecha) }}</strong>
    </template>

    <!-- Columna de Solicitud -->
    <template #cell-solicitud="{ row }">
      <span v-if="row.solicitud">
        {{ row.solicitud.folio }} - {{ row.solicitud.estatus }}
      </span>
      <span v-else class="text-muted">
        ID: {{ row.solicitud_id }}
      </span>
    </template>

    <!-- Columna de Estado (Finalizada) -->
    <template #cell-finalizada="{ row }">
      <span :class="row.finalizada ? 'badge badge--success' : 'badge badge--warning'">
        {{ row.finalizada ? 'Finalizada' : 'Pendiente' }}
      </span>
    </template>

    <!-- Columna de Fecha de Creación -->
    <template #cell-createdAt="{ row }">
      {{ formatDateTime(row.createdAt) }}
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
          v-if="!row.finalizada"
          size="sm"
          variant="success"
          @click.stop="emit('finalizar', row)"
        >
          Finalizar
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
  flex-wrap: wrap;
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

.badge--success {
  background-color: #d1fae5;
  color: #065f46;
}

.badge--warning {
  background-color: #fef3c7;
  color: #92400e;
}

.text-muted {
  color: #6b7280;
  font-style: italic;
}

@media (max-width: 768px) {
  .table-actions {
    flex-direction: column;
  }
}
</style>
