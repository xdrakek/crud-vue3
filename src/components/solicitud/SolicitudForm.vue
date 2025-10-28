<script setup lang="ts">
/**
 * Componente SolicitudForm - Formulario para crear/editar solicitudes
 */

import { ref, watch } from 'vue'
import BaseInput from '@/components/common/BaseInput.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import BaseTextarea from '@/components/common/BaseTextarea.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import { EstatusSolicitud, type Solicitud, type SolicitudFormData } from '@/types'

interface Props {
  solicitud?: Solicitud | null
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  solicitud: null,
  loading: false
})

const emit = defineEmits<{
  submit: [data: SolicitudFormData]
  cancel: []
}>()

// Estado del formulario
const formData = ref<SolicitudFormData>({
  folio: '',
  estatus: EstatusSolicitud.PENDIENTE,
  observacion: ''
})

// Errores de validación
const errors = ref<Record<string, string>>({})

// Opciones para el select de estatus
const estatusOptions = [
  { value: EstatusSolicitud.PENDIENTE, label: 'Pendiente' },
  { value: EstatusSolicitud.EN_REVISION, label: 'En Revisión' },
  { value: EstatusSolicitud.APROBADA, label: 'Aprobada' },
  { value: EstatusSolicitud.RECHAZADA, label: 'Rechazada' },
  { value: EstatusSolicitud.CANCELADA, label: 'Cancelada' }
]

// Cargar datos de la solicitud si existe (modo edición)
watch(() => props.solicitud, (newValue) => {
  if (newValue) {
    formData.value = {
      folio: newValue.folio,
      estatus: newValue.estatus,
      observacion: newValue.observacion
    }
  }
}, { immediate: true })

/**
 * Validar el formulario
 */
const validateForm = (): boolean => {
  errors.value = {}

  if (!formData.value.folio.trim()) {
    errors.value.folio = 'El folio es requerido'
  } else if (formData.value.folio.trim().length < 3) {
    errors.value.folio = 'El folio debe tener al menos 3 caracteres'
  }

  if (!formData.value.estatus) {
    errors.value.estatus = 'El estatus es requerido'
  }

  if (!formData.value.observacion.trim()) {
    errors.value.observacion = 'La observación es requerida'
  } else if (formData.value.observacion.trim().length < 10) {
    errors.value.observacion = 'La observación debe tener al menos 10 caracteres'
  }

  return Object.keys(errors.value).length === 0
}

/**
 * Manejar el envío del formulario
 */
const handleSubmit = () => {
  if (validateForm()) {
    emit('submit', formData.value)
  }
}

/**
 * Resetear el formulario
 */
const resetForm = () => {
  formData.value = {
    folio: '',
    estatus: EstatusSolicitud.PENDIENTE,
    observacion: ''
  }
  errors.value = {}
}

// Exponer métodos para uso externo
defineExpose({
  resetForm,
  validateForm
})
</script>

<template>
  <form class="solicitud-form" @submit.prevent="handleSubmit">
    <BaseInput
      v-model="formData.folio"
      label="Folio"
      placeholder="Ingrese el folio de la solicitud"
      :error="errors.folio"
      :disabled="loading"
      required
    />

    <BaseSelect
      v-model="formData.estatus"
      label="Estatus"
      :options="estatusOptions"
      :error="errors.estatus"
      :disabled="loading"
      required
    />

    <BaseTextarea
      v-model="formData.observacion"
      label="Observación"
      placeholder="Ingrese observaciones sobre la solicitud"
      :error="errors.observacion"
      :disabled="loading"
      :rows="5"
      required
    />

    <div class="solicitud-form__actions">
      <BaseButton
        type="button"
        variant="secondary"
        :disabled="loading"
        @click="emit('cancel')"
      >
        Cancelar
      </BaseButton>
      <BaseButton
        type="submit"
        variant="primary"
        :loading="loading"
        :disabled="loading"
      >
        {{ solicitud ? 'Actualizar' : 'Crear' }} Solicitud
      </BaseButton>
    </div>
  </form>
</template>

<style scoped>
.solicitud-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.solicitud-form__actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 1rem;
}

@media (max-width: 640px) {
  .solicitud-form__actions {
    flex-direction: column-reverse;
  }
}
</style>
