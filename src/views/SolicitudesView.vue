<script setup lang="ts">
/**
 * Vista principal para el CRUD de Solicitudes con Paginación
 */

import { ref, onMounted } from 'vue'
import { useSolicitudStore } from '@/store'
import { useModal, useNotification } from '@/composables'
import SolicitudTable from '@/components/solicitud/SolicitudTable.vue'
import SolicitudForm from '@/components/solicitud/SolicitudForm.vue'
import BaseModal from '@/components/common/BaseModal.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import BasePagination from '@/components/common/BasePagination.vue'
import BaseSearch from '@/components/common/BaseSearch.vue'
import type { Solicitud, SolicitudFormData } from '@/types'

const solicitudStore = useSolicitudStore()
const { isOpen: isFormModalOpen, open: openFormModal, close: closeFormModal } = useModal()
const { isOpen: isDeleteModalOpen, open: openDeleteModal, close: closeDeleteModal, modalData: deleteModalData } = useModal()
const { success, error: notifyError } = useNotification()

const isEditing = ref(false)
const selectedSolicitud = ref<Solicitud | null>(null)
const usePagination = ref(true) // Toggle para activar/desactivar paginación

// Cargar solicitudes al montar
onMounted(async () => {
  if (usePagination.value) {
    await solicitudStore.fetchSolicitudesPaginated()
  } else {
    await solicitudStore.fetchSolicitudes()
  }
})

/**
 * Abrir modal para crear nueva solicitud
 */
const handleCreate = () => {
  isEditing.value = false
  selectedSolicitud.value = null
  openFormModal()
}

/**
 * Abrir modal para editar solicitud
 */
const handleEdit = (solicitud: Solicitud) => {
  isEditing.value = true
  selectedSolicitud.value = solicitud
  openFormModal()
}

/**
 * Ver detalles de una solicitud
 */
const handleView = (solicitud: Solicitud) => {
  // Por ahora solo mostramos el modal de edición en modo readonly
  // Podrías crear un modal específico de vista
  handleEdit(solicitud)
}

/**
 * Enviar formulario (crear o actualizar)
 */
const handleSubmit = async (data: SolicitudFormData) => {
  try {
    if (isEditing.value && selectedSolicitud.value?.id) {
      await solicitudStore.updateSolicitud(selectedSolicitud.value.id, data)
      success('Solicitud actualizada exitosamente')
    } else {
      await solicitudStore.createSolicitud(data)
      success('Solicitud creada exitosamente')
    }
    closeFormModal()
  } catch (err) {
    notifyError('Error al guardar la solicitud')
    console.error(err)
  }
}

/**
 * Abrir modal de confirmación de eliminación
 */
const handleDelete = (solicitud: Solicitud) => {
  openDeleteModal(solicitud)
}

/**
 * Confirmar eliminación
 */
const confirmDelete = async () => {
  if (deleteModalData.value?.id) {
    try {
      await solicitudStore.deleteSolicitud(deleteModalData.value.id)
      success('Solicitud eliminada exitosamente')
      closeDeleteModal()
    } catch (err) {
      notifyError('Error al eliminar la solicitud')
      console.error(err)
    }
  }
}

/**
 * Refrescar datos
 */
const refresh = async () => {
  if (usePagination.value) {
    await solicitudStore.fetchSolicitudesPaginated()
  } else {
    await solicitudStore.fetchSolicitudes()
  }
  success('Datos actualizados')
}

/**
 * Manejar búsqueda
 */
const handleSearch = async (query: string) => {
  if (usePagination.value) {
    await solicitudStore.search(query)
  }
}

/**
 * Manejar cambio de página
 */
const handlePageChange = async (page: number) => {
  await solicitudStore.goToPage(page)
}

/**
 * Manejar cambio de tamaño de página
 */
const handlePageSizeChange = async (pageSize: number) => {
  await solicitudStore.changePageSize(pageSize)
}
</script>

<template>
  <div class="solicitudes-view">
    <div class="solicitudes-view__header">
      <h1 class="solicitudes-view__title">Gestión de Solicitudes</h1>
      <div class="solicitudes-view__actions">
        <BaseButton variant="secondary" @click="refresh">
          Actualizar
        </BaseButton>
        <BaseButton variant="primary" @click="handleCreate">
          Nueva Solicitud
        </BaseButton>
      </div>
    </div>

    <!-- Barra de búsqueda -->
    <div v-if="usePagination" class="solicitudes-view__search">
      <BaseSearch
        :model-value="solicitudStore.searchQuery"
        placeholder="Buscar por folio u observación..."
        @search="handleSearch"
      />
    </div>

    <div class="solicitudes-view__stats">
      <div class="stat-card">
        <h3>Total</h3>
        <p>{{ solicitudStore.totalSolicitudes }}</p>
      </div>
      <div class="stat-card stat-card--warning">
        <h3>Pendientes</h3>
        <p>{{ solicitudStore.solicitudesPendientes.length }}</p>
      </div>
      <div class="stat-card stat-card--success">
        <h3>Aprobadas</h3>
        <p>{{ solicitudStore.solicitudesAprobadas.length }}</p>
      </div>
      <div class="stat-card stat-card--danger">
        <h3>Rechazadas</h3>
        <p>{{ solicitudStore.solicitudesRechazadas.length }}</p>
      </div>
    </div>

    <div class="solicitudes-view__content">
      <SolicitudTable
        :solicitudes="solicitudStore.solicitudes"
        :loading="solicitudStore.loading"
        @edit="handleEdit"
        @delete="handleDelete"
        @view="handleView"
      />

      <!-- Paginación -->
      <BasePagination
        v-if="usePagination && solicitudStore.totalPages > 0"
        :current-page="solicitudStore.currentPage"
        :total-pages="solicitudStore.totalPages"
        :page-size="solicitudStore.pageSize"
        :total-items="solicitudStore.totalItems"
        :has-next-page="solicitudStore.hasNextPage"
        :has-previous-page="solicitudStore.hasPreviousPage"
        @page-change="handlePageChange"
        @page-size-change="handlePageSizeChange"
      />
    </div>

    <!-- Modal de Formulario -->
    <BaseModal
      :is-open="isFormModalOpen"
      :title="isEditing ? 'Editar Solicitud' : 'Nueva Solicitud'"
      size="md"
      @close="closeFormModal"
    >
      <SolicitudForm
        :solicitud="selectedSolicitud"
        :loading="solicitudStore.loading"
        @submit="handleSubmit"
        @cancel="closeFormModal"
      />
    </BaseModal>

    <!-- Modal de Confirmación de Eliminación -->
    <BaseModal
      :is-open="isDeleteModalOpen"
      title="Confirmar Eliminación"
      size="sm"
      @close="closeDeleteModal"
    >
      <div class="delete-modal">
        <p>¿Está seguro de que desea eliminar la solicitud con folio <strong>{{ deleteModalData?.folio }}</strong>?</p>
        <p class="delete-modal__warning">Esta acción no se puede deshacer.</p>
      </div>
      <template #footer>
        <BaseButton variant="secondary" @click="closeDeleteModal">
          Cancelar
        </BaseButton>
        <BaseButton variant="danger" :loading="solicitudStore.loading" @click="confirmDelete">
          Eliminar
        </BaseButton>
      </template>
    </BaseModal>
  </div>
</template>

<style scoped>
.solicitudes-view {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem;
}

.solicitudes-view__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.solicitudes-view__title {
  font-size: 2rem;
  font-weight: 700;
  color: #111827;
  margin: 0;
}

.solicitudes-view__actions {
  display: flex;
  gap: 1rem;
}

.solicitudes-view__search {
  margin-bottom: 2rem;
  display: flex;
  justify-content: center;
}

.solicitudes-view__stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
}

.stat-card {
  background-color: white;
  padding: 1.5rem;
  border-radius: 0.5rem;
  border: 2px solid #e5e7eb;
  text-align: center;
}

.stat-card h3 {
  font-size: 0.875rem;
  font-weight: 600;
  color: #6b7280;
  margin: 0 0 0.5rem 0;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.stat-card p {
  font-size: 2rem;
  font-weight: 700;
  color: #111827;
  margin: 0;
}

.stat-card--warning {
  border-color: #f59e0b;
}

.stat-card--warning p {
  color: #f59e0b;
}

.stat-card--success {
  border-color: #10b981;
}

.stat-card--success p {
  color: #10b981;
}

.stat-card--danger {
  border-color: #ef4444;
}

.stat-card--danger p {
  color: #ef4444;
}

.solicitudes-view__content {
  background-color: white;
  border-radius: 0.5rem;
}

.delete-modal {
  padding: 1rem 0;
}

.delete-modal p {
  margin-bottom: 1rem;
  color: #374151;
}

.delete-modal__warning {
  color: #ef4444;
  font-weight: 600;
}

@media (max-width: 768px) {
  .solicitudes-view {
    padding: 1rem;
  }

  .solicitudes-view__title {
    font-size: 1.5rem;
  }

  .solicitudes-view__header {
    flex-direction: column;
    align-items: stretch;
  }

  .solicitudes-view__actions {
    flex-direction: column;
  }
}
</style>
