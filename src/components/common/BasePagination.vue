<script setup lang="ts">
/**
 * Componente BasePagination - Componente de paginación reutilizable
 */

import { computed } from 'vue'

interface Props {
  currentPage: number
  totalPages: number
  pageSize: number
  totalItems: number
  hasNextPage: boolean
  hasPreviousPage: boolean
  pageSizeOptions?: number[]
  showPageSizeSelector?: boolean
  maxVisiblePages?: number
}

const props = withDefaults(defineProps<Props>(), {
  pageSizeOptions: () => [10, 25, 50, 100],
  showPageSizeSelector: true,
  maxVisiblePages: 5
})

const emit = defineEmits<{
  'page-change': [page: number]
  'page-size-change': [pageSize: number]
}>()

/**
 * Calcular páginas visibles
 */
const visiblePages = computed(() => {
  const pages: number[] = []
  const half = Math.floor(props.maxVisiblePages / 2)
  let start = Math.max(1, props.currentPage - half)
  let end = Math.min(props.totalPages, start + props.maxVisiblePages - 1)

  // Ajustar si estamos cerca del final
  if (end - start + 1 < props.maxVisiblePages) {
    start = Math.max(1, end - props.maxVisiblePages + 1)
  }

  for (let i = start; i <= end; i++) {
    pages.push(i)
  }

  return pages
})

/**
 * Información de paginación
 */
const paginationInfo = computed(() => {
  const start = (props.currentPage - 1) * props.pageSize + 1
  const end = Math.min(props.currentPage * props.pageSize, props.totalItems)
  return `Mostrando ${start} - ${end} de ${props.totalItems} registros`
})

/**
 * Manejar cambio de página
 */
const goToPage = (page: number) => {
  if (page >= 1 && page <= props.totalPages && page !== props.currentPage) {
    emit('page-change', page)
  }
}

/**
 * Manejar cambio de tamaño de página
 */
const handlePageSizeChange = (event: Event) => {
  const target = event.target as HTMLSelectElement
  emit('page-size-change', Number(target.value))
}
</script>

<template>
  <div class="pagination">
    <div class="pagination__info">
      <span class="pagination__text">{{ paginationInfo }}</span>
      <div v-if="showPageSizeSelector" class="pagination__size-selector">
        <label for="pageSize">Registros por página:</label>
        <select
          id="pageSize"
          :value="pageSize"
          class="pagination__select"
          @change="handlePageSizeChange"
        >
          <option
            v-for="option in pageSizeOptions"
            :key="option"
            :value="option"
          >
            {{ option }}
          </option>
        </select>
      </div>
    </div>

    <div class="pagination__controls">
      <!-- Botón Primera Página -->
      <button
        class="pagination__button"
        :disabled="!hasPreviousPage"
        @click="goToPage(1)"
      >
        <span>«</span>
      </button>

      <!-- Botón Anterior -->
      <button
        class="pagination__button"
        :disabled="!hasPreviousPage"
        @click="goToPage(currentPage - 1)"
      >
        <span>‹</span>
      </button>

      <!-- Páginas -->
      <button
        v-for="page in visiblePages"
        :key="page"
        :class="[
          'pagination__button',
          'pagination__button--page',
          { 'pagination__button--active': page === currentPage }
        ]"
        @click="goToPage(page)"
      >
        {{ page }}
      </button>

      <!-- Botón Siguiente -->
      <button
        class="pagination__button"
        :disabled="!hasNextPage"
        @click="goToPage(currentPage + 1)"
      >
        <span>›</span>
      </button>

      <!-- Botón Última Página -->
      <button
        class="pagination__button"
        :disabled="!hasNextPage"
        @click="goToPage(totalPages)"
      >
        <span>»</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.pagination {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  align-items: center;
  padding: 1.5rem;
  background-color: white;
  border-top: 1px solid #e5e7eb;
}

.pagination__info {
  display: flex;
  align-items: center;
  gap: 2rem;
  flex-wrap: wrap;
  justify-content: center;
}

.pagination__text {
  font-size: 0.875rem;
  color: #6b7280;
}

.pagination__size-selector {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: #6b7280;
}

.pagination__select {
  padding: 0.375rem 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.pagination__select:hover {
  border-color: #9ca3af;
}

.pagination__select:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.pagination__controls {
  display: flex;
  gap: 0.25rem;
}

.pagination__button {
  min-width: 2.5rem;
  height: 2.5rem;
  padding: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #d1d5db;
  background-color: white;
  color: #374151;
  font-size: 0.875rem;
  border-radius: 0.375rem;
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: inherit;
}

.pagination__button:hover:not(:disabled) {
  background-color: #f3f4f6;
  border-color: #9ca3af;
}

.pagination__button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination__button--page {
  font-weight: 500;
}

.pagination__button--active {
  background-color: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

.pagination__button--active:hover {
  background-color: #2563eb;
}

@media (max-width: 640px) {
  .pagination {
    padding: 1rem;
  }

  .pagination__info {
    flex-direction: column;
    gap: 0.75rem;
  }

  .pagination__controls {
    flex-wrap: wrap;
    justify-content: center;
  }

  .pagination__button {
    min-width: 2rem;
    height: 2rem;
    font-size: 0.75rem;
  }
}
</style>
