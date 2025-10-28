<script setup lang="ts">
/**
 * Componente BaseSearch - Barra de búsqueda reutilizable con debounce
 */

import { ref, watch } from 'vue'

interface Props {
  modelValue: string
  placeholder?: string
  debounce?: number
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: 'Buscar...',
  debounce: 300,
  disabled: false
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
  search: [value: string]
}>()

const localValue = ref(props.modelValue)
let debounceTimer: ReturnType<typeof setTimeout> | null = null

// Sincronizar con modelValue externo
watch(() => props.modelValue, (newValue) => {
  localValue.value = newValue
})

/**
 * Manejar cambio de input con debounce
 */
const handleInput = (event: Event) => {
  const target = event.target as HTMLInputElement
  localValue.value = target.value
  emit('update:modelValue', localValue.value)

  // Limpiar timeout anterior
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }

  // Crear nuevo timeout
  debounceTimer = setTimeout(() => {
    emit('search', localValue.value)
  }, props.debounce)
}

/**
 * Limpiar búsqueda
 */
const clearSearch = () => {
  localValue.value = ''
  emit('update:modelValue', '')
  emit('search', '')
}
</script>

<template>
  <div class="search">
    <div class="search__container">
      <span class="search__icon">🔍</span>
      <input
        :value="localValue"
        type="text"
        :placeholder="placeholder"
        :disabled="disabled"
        class="search__input"
        @input="handleInput"
      />
      <button
        v-if="localValue"
        type="button"
        class="search__clear"
        @click="clearSearch"
      >
        ✕
      </button>
    </div>
  </div>
</template>

<style scoped>
.search {
  width: 100%;
  max-width: 400px;
}

.search__container {
  position: relative;
  display: flex;
  align-items: center;
}

.search__icon {
  position: absolute;
  left: 0.75rem;
  font-size: 1rem;
  opacity: 0.5;
  pointer-events: none;
}

.search__input {
  width: 100%;
  padding: 0.5rem 2.5rem 0.5rem 2.5rem;
  font-size: 1rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  transition: all 0.2s ease;
  font-family: inherit;
}

.search__input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.search__input:disabled {
  background-color: #f3f4f6;
  cursor: not-allowed;
  opacity: 0.6;
}

.search__clear {
  position: absolute;
  right: 0.5rem;
  width: 1.5rem;
  height: 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  border-radius: 0.25rem;
  transition: all 0.2s ease;
  font-size: 1rem;
}

.search__clear:hover {
  background-color: #f3f4f6;
  color: #111827;
}
</style>
