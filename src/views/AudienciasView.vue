<script setup lang="ts">
/**
 * Vista principal para el CRUD de Audiencias
 */

import { ref, onMounted } from 'vue'
import { useAudienciaStore } from '@/store'
import { useModal, useNotification } from '@/composables'
import AudienciaTable from '@/components/audiencia/AudienciaTable.vue'
import AudienciaForm from '@/components/audiencia/AudienciaForm.vue'
import BaseModal from '@/components/common/BaseModal.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import type { Audiencia, AudienciaFormData } from '@/types'

const audienciaStore = useAudienciaStore()
const { isOpen: isFormModalOpen, open: openFormModal, close: closeFormModal } = useModal()
const { isOpen: isDeleteModalOpen, open: openDeleteModal, close: closeDeleteModal, modalData: deleteModalData } = useModal()
const { success, error: notifyError } = useNotification()

const isEditing = ref(false)
const selectedAudiencia = ref<Audiencia | null>(null)

// Cargar audiencias al montar
onMounted(async () => {
  await audienciaStore.fetchAudiencias()
})

/**
 * Abrir modal para crear nueva audiencia
 */
const handleCreate = () => {
  isEditing.value = false
  selectedAudiencia.value = null
  openFormModal()
}

/**
 * Abrir modal para editar audiencia
 */
const handleEdit = (audiencia: Audiencia) => {
  isEditing.value = true
  selectedAudiencia.value = audiencia
  openFormModal()
}

/**
 * Ver detalles de una audiencia
 */
const handleView = (audiencia: Audiencia) => {
  handleEdit(audiencia)
}

/**
 * Enviar formulario (crear o actualizar)
 */
const handleSubmit = async (data: AudienciaFormData) => {
  try {
    if (isEditing.value && selectedAudiencia.value?.id) {
      await audienciaStore.updateAudiencia(selectedAudiencia.value.id, data)
      success('Audiencia actualizada exitosamente')
    } else {
      await audienciaStore.createAudiencia(data)
      success('Audiencia creada exitosamente')
    }
    closeFormModal()
  } catch (err) {
    notifyError('Error al guardar la audiencia')
    console.error(err)
  }
}

/**
 * Abrir modal de confirmación de eliminación
 */
const handleDelete = (audiencia: Audiencia) => {
  openDeleteModal(audiencia)
}

/**
 * Confirmar eliminación
 */
const confirmDelete = async () => {
  if (deleteModalData.value?.id) {
    try {
      await audienciaStore.deleteAudiencia(deleteModalData.value.id)
      success('Audiencia eliminada exitosamente')
      closeDeleteModal()
    } catch (err) {
      notifyError('Error al eliminar la audiencia')
      console.error(err)
    }
  }
}

/**
 * Finalizar una audiencia
 */
const handleFinalizar = async (audiencia: Audiencia) => {
  if (audiencia.id) {
    try {
      await audienciaStore.finalizarAudiencia(audiencia.id)
      success('Audiencia finalizada exitosamente')
    } catch (err) {
      notifyError('Error al finalizar la audiencia')
      console.error(err)
    }
  }
}

/**
 * Refrescar datos
 */
const refresh = async () => {
  await audienciaStore.fetchAudiencias()
  success('Datos actualizados')
}

/**
 * Formatear fecha
 */
const formatDate = (dateString?: string): string => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleDateString('es-MX')
}
</script>

<template>
  <div class="audiencias-view">
    <div class="audiencias-view__header">
      <h1 class="audiencias-view__title">Gestión de Audiencias</h1>
      <div class="audiencias-view__actions">
        <BaseButton variant="secondary" @click="refresh">
          Actualizar
        </BaseButton>
        <BaseButton variant="primary" @click="handleCreate">
          Nueva Audiencia
        </BaseButton>
      </div>
    </div>

    <div class="audiencias-view__stats">
      <div class="stat-card">
        <h3>Total</h3>
        <p>{{ audienciaStore.totalAudiencias }}</p>
      </div>
      <div class="stat-card stat-card--warning">
        <h3>Pendientes</h3>
        <p>{{ audienciaStore.audienciasPendientes.length }}</p>
      </div>
      <div class="stat-card stat-card--success">
        <h3>Finalizadas</h3>
        <p>{{ audienciaStore.audienciasFinalizadas.length }}</p>
      </div>
    </div>

    <div class="audiencias-view__content">
      <AudienciaTable
        :audiencias="audienciaStore.audiencias"
        :loading="audienciaStore.loading"
        @edit="handleEdit"
        @delete="handleDelete"
        @view="handleView"
        @finalizar="handleFinalizar"
      />
    </div>

    <!-- Modal de Formulario -->
    <BaseModal
      :is-open="isFormModalOpen"
      :title="isEditing ? 'Editar Audiencia' : 'Nueva Audiencia'"
      size="md"
      @close="closeFormModal"
    >
      <AudienciaForm
        :audiencia="selectedAudiencia"
        :loading="audienciaStore.loading"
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
        <p>¿Está seguro de que desea eliminar la audiencia del <strong>{{ formatDate(deleteModalData?.fecha) }}</strong>?</p>
        <p class="delete-modal__warning">Esta acción no se puede deshacer.</p>
      </div>
      <template #footer>
        <BaseButton variant="secondary" @click="closeDeleteModal">
          Cancelar
        </BaseButton>
        <BaseButton variant="danger" :loading="audienciaStore.loading" @click="confirmDelete">
          Eliminar
        </BaseButton>
      </template>
    </BaseModal>
  </div>
</template>

<style scoped>
.audiencias-view {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem;
}

.audiencias-view__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.audiencias-view__title {
  font-size: 2rem;
  font-weight: 700;
  color: #111827;
  margin: 0;
}

.audiencias-view__actions {
  display: flex;
  gap: 1rem;
}

.audiencias-view__stats {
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

.audiencias-view__content {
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
  .audiencias-view {
    padding: 1rem;
  }

  .audiencias-view__title {
    font-size: 1.5rem;
  }

  .audiencias-view__header {
    flex-direction: column;
    align-items: stretch;
  }

  .audiencias-view__actions {
    flex-direction: column;
  }
}
</style>
