<script setup lang="ts">
/**
 * Componente AudienciaForm - Formulario para crear/editar audiencias
 */

import { ref, watch, onMounted } from 'vue'
import BaseInput from '@/components/common/BaseInput.vue'
import BaseSelect from '@/components/common/BaseSelect.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import { type Audiencia, type AudienciaFormData, type Solicitud } from '@/types'
import { useSolicitudStore } from '@/store'

interface Props {
  audiencia?: Audiencia | null
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  audiencia: null,
  loading: false
})

const emit = defineEmits<{
  submit: [data: AudienciaFormData]
  cancel: []
}>()

const solicitudStore = useSolicitudStore()

// Estado del formulario
const formData = ref<AudienciaFormData>({
  fecha: '',
  finalizada: false,
  solicitud_id: 0
})

// Errores de validación
const errors = ref<Record<string, string>>({})

// Cargar solicitudes al montar el componente
onMounted(async () => {
  if (solicitudStore.solicitudes.length === 0) {
    await solicitudStore.fetchSolicitudes()
  }
})

// Opciones para el select de solicitudes
const solicitudOptions = ref<Array<{ value: number; label: string }>>([])

watch(() => solicitudStore.solicitudes, (solicitudes) => {
  solicitudOptions.value = solicitudes.map(s => ({
    value: s.id!,
    label: `${s.folio} - ${s.estatus}`
  }))
}, { immediate: true })

// Opciones para finalizada
const finalizadaOptions = [
  { value: 'false', label: 'No' },
  { value: 'true', label: 'Sí' }
]

// Cargar datos de la audiencia si existe (modo edición)
watch(() => props.audiencia, (newValue) => {
  if (newValue) {
    formData.value = {
      fecha: newValue.fecha?.split('T')[0] || '', // Formato YYYY-MM-DD para input type="date"
      finalizada: newValue.finalizada,
      solicitud_id: newValue.solicitud_id
    }
  }
}, { immediate: true })

/**
 * Validar el formulario
 */
const validateForm = (): boolean => {
  errors.value = {}

  if (!formData.value.fecha) {
    errors.value.fecha = 'La fecha es requerida'
  } else {
    const fechaSeleccionada = new Date(formData.value.fecha)
    const hoy = new Date()
    hoy.setHours(0, 0, 0, 0)

    if (fechaSeleccionada < hoy) {
      errors.value.fecha = 'La fecha no puede ser anterior a hoy'
    }
  }

  if (!formData.value.solicitud_id || formData.value.solicitud_id === 0) {
    errors.value.solicitud_id = 'Debe seleccionar una solicitud'
  }

  return Object.keys(errors.value).length === 0
}

/**
 * Manejar el envío del formulario
 */
const handleSubmit = () => {
  if (validateForm()) {
    // Convertir fecha a ISO string para la API
    const dataToSubmit: AudienciaFormData = {
      ...formData.value,
      fecha: new Date(formData.value.fecha).toISOString()
    }
    emit('submit', dataToSubmit)
  }
}

/**
 * Manejar cambio en finalizada (convertir string a boolean)
 */
const handleFinalizadaChange = (value: string | number) => {
  const stringValue = String(value)
  formData.value.finalizada = stringValue === 'true'
}

/**
 * Resetear el formulario
 */
const resetForm = () => {
  formData.value = {
    fecha: '',
    finalizada: false,
    solicitud_id: 0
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
  <form class="audiencia-form" @submit.prevent="handleSubmit">
    <BaseInput
      v-model="formData.fecha"
      type="date"
      label="Fecha de la Audiencia"
      :error="errors.fecha"
      :disabled="loading"
      required
    />

    <BaseSelect
      v-model="formData.solicitud_id"
      label="Solicitud"
      :options="solicitudOptions"
      placeholder="Seleccione una solicitud"
      :error="errors.solicitud_id"
      :disabled="loading"
      required
    />

    <BaseSelect
      :model-value="formData.finalizada.toString()"
      label="¿Finalizada?"
      :options="finalizadaOptions"
      :disabled="loading"
      @update:model-value="handleFinalizadaChange"
    />

    <div class="audiencia-form__actions">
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
        {{ audiencia ? 'Actualizar' : 'Crear' }} Audiencia
      </BaseButton>
    </div>
  </form>
</template>

<style scoped>
.audiencia-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.audiencia-form__actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 1rem;
}

@media (max-width: 640px) {
  .audiencia-form__actions {
    flex-direction: column-reverse;
  }
}
</style>
