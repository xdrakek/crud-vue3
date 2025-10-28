<script setup lang="ts" generic="T extends Record<string, any>">
/**
 * Componente BaseTable - Tabla reutilizable y responsive
 */

interface Column {
  key: string
  label: string
  sortable?: boolean
  width?: string
}

interface Props {
  columns: Column[]
  data: T[]
  loading?: boolean
  emptyMessage?: string
  striped?: boolean
  hoverable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  emptyMessage: 'No hay datos disponibles',
  striped: true,
  hoverable: true
})

const emit = defineEmits<{
  rowClick: [row: T]
  sort: [key: string]
}>()
</script>

<template>
  <div class="base-table-container">
    <table :class="['base-table', { 'base-table--striped': striped, 'base-table--hoverable': hoverable }]">
      <thead class="base-table__head">
        <tr>
          <th
            v-for="column in columns"
            :key="column.key"
            :style="{ width: column.width }"
            :class="{ 'base-table__head-cell--sortable': column.sortable }"
            @click="column.sortable && emit('sort', column.key)"
          >
            {{ column.label }}
            <span v-if="column.sortable" class="base-table__sort-icon">⇅</span>
          </th>
          <th v-if="$slots.actions" class="base-table__actions-header">
            Acciones
          </th>
        </tr>
      </thead>
      <tbody class="base-table__body">
        <tr v-if="loading">
          <td :colspan="columns.length + ($slots.actions ? 1 : 0)" class="base-table__loading">
            <div class="base-table__spinner"></div>
            Cargando...
          </td>
        </tr>
        <tr v-else-if="data.length === 0">
          <td :colspan="columns.length + ($slots.actions ? 1 : 0)" class="base-table__empty">
            {{ emptyMessage }}
          </td>
        </tr>
        <tr
          v-else
          v-for="(row, index) in data"
          :key="index"
          @click="emit('rowClick', row)"
        >
          <td v-for="column in columns" :key="column.key">
            <slot :name="`cell-${column.key}`" :row="row" :value="row[column.key]">
              {{ row[column.key] }}
            </slot>
          </td>
          <td v-if="$slots.actions" class="base-table__actions">
            <slot name="actions" :row="row" />
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.base-table-container {
  width: 100%;
  overflow-x: auto;
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
}

.base-table {
  width: 100%;
  border-collapse: collapse;
  background-color: white;
}

.base-table__head {
  background-color: #f9fafb;
  border-bottom: 2px solid #e5e7eb;
}

.base-table__head th {
  padding: 0.75rem 1rem;
  text-align: left;
  font-size: 0.875rem;
  font-weight: 600;
  color: #374151;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.base-table__head-cell--sortable {
  cursor: pointer;
  user-select: none;
  transition: background-color 0.2s ease;
}

.base-table__head-cell--sortable:hover {
  background-color: #f3f4f6;
}

.base-table__sort-icon {
  margin-left: 0.5rem;
  opacity: 0.5;
}

.base-table__body td {
  padding: 0.75rem 1rem;
  font-size: 0.875rem;
  color: #111827;
  border-bottom: 1px solid #e5e7eb;
}

.base-table--striped .base-table__body tr:nth-child(even) {
  background-color: #f9fafb;
}

.base-table--hoverable .base-table__body tr {
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.base-table--hoverable .base-table__body tr:hover {
  background-color: #f3f4f6;
}

.base-table__actions {
  text-align: right;
  white-space: nowrap;
}

.base-table__actions-header {
  text-align: right;
}

.base-table__loading,
.base-table__empty {
  text-align: center;
  padding: 2rem;
  color: #6b7280;
}

.base-table__spinner {
  display: inline-block;
  width: 1.5rem;
  height: 1.5rem;
  border: 2px solid #e5e7eb;
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
  margin-right: 0.5rem;
  vertical-align: middle;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 768px) {
  .base-table__head th,
  .base-table__body td {
    padding: 0.5rem;
    font-size: 0.75rem;
  }
}
</style>
