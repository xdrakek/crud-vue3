# Guía completa: Implementación de un CRUD escalable y mantenible en Vue 3 con Composition API y script setup (2025)

## Resumen Ejecutivo
Esta guía provee los fundamentos y prácticas modernas para implementar un sistema CRUD (Crear, Leer, Actualizar, Eliminar) en Vue 3, empleando la Composition API con la sintaxis `<script setup>`, arquitectura organizada y tipado fuerte con TypeScript. Cubriendo desde la estructura del proyecto y patrones como Repository y Service Layer, hasta ejemplos prácticos y recomendaciones de testing con herramientas actuales (Vite, Pinia, Vitest), el propósito es dotar al desarrollador de una solución sostenible, modular y productiva basada en los estándares de 2025[4][56][13][8][41][32].

## Índice
- Arquitectura Sugerida y Estructura de Carpetas
- Mejores Prácticas en Vue 3 + TypeScript (2025)
- Patrones de Diseño: Repository y Service Layer
- Uso de Composables para lógica CRUD
- Manejo de Estado: Pinia, Vuex, Estado Reactivo
- Integración con APIs REST/GraphQL
- Componentes Reutilizables: Formularios, Tablas, Modales
- Testing: Unitario e Integración con Vitest
- Herramientas y Librerías Recomendadas (2025)
- Ejemplo Práctico Completo: CRUD de Usuarios

---

## Arquitectura Sugerida y Organización de Carpetas

### Estructura escalable recomendada

```
src/
│
├── components/
│   ├── common/       # BaseButton, BaseModal, Alert
│   ├── forms/        # UserForm, TaskForm
│   └── tables/       # UserTable, TaskTable
│
├── views/            # Páginas principales (Home, Users, Dashboard)
├── composables/      # useUserCrud, useFetch
├── services/         # apiClient, userService, taskService
├── store/            # Pinia stores, userStore, taskStore
├── router/           # Configuración de rutas con Vue Router
├── types/            # Modelos y tipos TypeScript
├── utils/            # validadores, helpers
├── assets/           # estilos, imágenes
└── tests/            # Pruebas unitarias/integración
```

**Claves:**
- Separar lógica por dominio o feature.
- Los composables encapsulan lógica reutilizable e independiente de la UI.
- Los servicios gestionan la comunicación con APIs.
- Stores centralizan el estado global.
- Colocar los tests junto al código o en carpeta separada, pero con convención consistente[56][13][4][8].

---

## Mejores Prácticas en Vue 3 con script setup y TypeScript (2025)

- Usar `<script setup>` para componentes SFC por su sintaxis concisa, mejor rendimiento y tipado[7][55].
- Tipar fuertemente los props, emit y datos reactivos con TypeScript[13][2].
- Extraer la lógica en composables con prefijo `useXyz` para reutilización (siguiendo el principio de responsabilidad única)[8][14][39].
- Separar el manejo visual (UI) de la lógica de negocio.[13][8]
- Mantener los componentes enfocados y atomizados (Atomic Design para proyectos medianos-grandes)[56].
- Utilizar Pinia como store principal (Vuex está en mantenimiento)[6][15][53].
- Estructura modular y feature-based para proyectos grandes.[56][38]
- Validación y manejo de errores vía funciones reactivas centralizadas en composables[22][28].

---

## Patrones de Diseño para CRUD en Vue 3

### Repository Pattern
- Abstracción de acceso a datos (persistence layer) separada de la lógica de negocio.
- Facilidad para cambiar fuente de datos (API, local).
- Facilita testeo y mantenibilidad[40][43].

```typescript
// userRepository.ts
export class UserRepository {
  async findAll(): Promise<User[]> {
    return apiClient.get('/users');
  }
  async findById(id: number): Promise<User> {
    return apiClient.get(`/users/${id}`);
  }
  async create(data: User): Promise<User> {
    return apiClient.post('/users', data);
  }
  async update(id: number, data: User): Promise<User> {
    return apiClient.put(`/users/${id}`, data);
  }
  async delete(id: number): Promise<void> {
    return apiClient.delete(`/users/${id}`);
  }
}
```

### Service Layer
- Encapsula lógica de negocio (validaciones, reglas, aggregates), interactúa con uno o más repositorios.
- Interfaz consumida por componentes/pages/composables.

```typescript
// userService.ts
export class UserService {
  constructor(private repo: UserRepository) {}
  async registerUser(data: User) {
    // validaciones, procesamiento...
    return this.repo.create(data);
  }
  // ... otras operaciones
}
```

---

## Composables para lógica CRUD

- Encapsulan lógica de datos, estado de carga y error, desacoplados de la UI.[10][5][8][39]
- Ejemplo: `useUserCrud.ts`

```typescript
import { ref, computed } from 'vue'
import { UserService } from '@/services/userService'

export function useUserCrud() {
  const users = ref<User[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const service = new UserService(new UserRepository())

  const fetchUsers = async () => {
    loading.value = true
    error.value = null
    try {
      users.value = await service.repo.findAll()
    } catch (e) {
      error.value = e.message
    } finally {
      loading.value = false
    }
  }

  // Otros métodos CRUD similares...
  return { users, loading, error, fetchUsers /* ... */ }
}
```

---

## Manejo de Estado: Pinia vs Vuex vs Estado Local

| Opción      | Ventajas (2025)                   | Desventajas   | Ejemplo Uso      |
|-------------|------------------------------------|---------------|------------------|
| Pinia       | Oficial, simple, modular, TS nativo| Ecosistema joven| CRUD global      |
| Vuex        | Legado, robusto, maduro            | Modo mantenimiento | Migraciones necesarias|
| Local       | Simple, enfoques reactivos         | No compartido | Filtros locales   |

**Recomendación:** Usar Pinia para la mayoría de proyectos CRUD por su integración, rendimiento y simplificación[6][15][53].

```typescript
// store/userStore.ts
import { defineStore } from 'pinia'
export const useUserStore = defineStore('user', {
  state: () => ({ users: [], loading: false, error: null }),
  actions: {
    async fetchUsers() { /* ... */ }
    async createUser(data) { /* ... */ }
    // updateUser, deleteUser
  }
})
```

---

## Integración con APIs REST y GraphQL

- Usar Axios/Fetxh o TanStack Vue Query para manejo de solicitudes, estados reactivos y errores.
- Centralizar config y lógica en `/services/apiClient.ts`.

```typescript
// services/apiClient.ts
import axios from 'axios'
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { 'Content-Type': 'application/json' }
})
```

**Manejo de errores:**
- Utilizar interceptores, catch centralizado, y estados reactivos para mostrar errores en la UI[22][28].

```typescript
try {
  const response = await apiClient.get('/users')
  users.value = response.data
  error.value = null
} catch (e) {
  error.value = e.message
}
```

---

## Componentes Reutilizables: Diseño y Modularidad

- Crear componentes base (`BaseButton`, `BaseInput`, `BaseModal`) en `/components/common/` para reutilización y estilos consistentes[55][45][51].
- Formularios y tablas pueden componer estos elementos y recibir props/slots para funcionalidad personalizada.

```vue
<!-- BaseInput.vue -->
<template>
  <input :value="modelValue" @input="$emit('update:modelValue', $event.target.value)">
</template>
<script setup lang="ts">
defineProps<{ modelValue: string }>()
</script>
```

**Organizar por entidad/dominio (feature):**
```
components/
  User/
    UserForm.vue
    UserTable.vue
    UserModal.vue
```

---

## Testing: Unitario y de Integración con Vitest

- Prueba composables como funciones independientes o envueltos en un componente para activar hooks del ciclo de vida[23][26][32].
- Tests deben estar cerca del código bajo prueba o en carpeta dedicada, siguiendo convenciones.

```typescript
import { describe, it, expect } from 'vitest'
import { useUserCrud } from '@/composables/useUserCrud'
describe('useUserCrud', () => {
  it('fetches users', async () => {
    const { users, fetchUsers } = useUserCrud()
    await fetchUsers()
    expect(users.value.length).toBeGreaterThan(0)
  })
})
```

---

## Herramientas y Librerías Modernas (2025)

- **Vite:** Build tool, hot-reload, optimización[44][54][47][53].
- **Vue Router 4+:** Navegación y rutas reactivo[41][50].
- **Pinia:** Estado global modular y reactivo.
- **TypeScript:** Tipado fuerte y autocompletado.
- **Axios/TanStack Query:** Manejo de HTTP robusto.
- **Vitest/Jest:** Testing unitario e integración moderno.
- **VeeValidate/Zod:** Validación robusta en formularios[47][45].
- **Storybook:** Documentación y pruebas visuales de componentes[47].

---

## Ejemplo Práctico: CRUD de Usuarios en Vue 3 (Composition API)

### Modelo y tipos
```typescript
// types/user.ts
export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}
```

### Servicio de API
```typescript
// services/userService.ts
import { apiClient } from './apiClient';
import { User } from '@/types/user';
export const userService = {
  async getAll(): Promise<User[]> { return apiClient.get('/users').then(res => res.data) },
  async create(data: User): Promise<User> { return apiClient.post('/users', data).then(res => res.data) },
  async update(id: number, data: User): Promise<User> { return apiClient.put(`/users/${id}`, data).then(res => res.data) },
  async delete(id: number): Promise<void> { return apiClient.delete(`/users/${id}`) },
}
```

### Composable CRUD
```typescript
// composables/useUserCrud.ts
import { ref } from 'vue';
import { userService } from '@/services/userService';
import type { User } from '@/types/user';
export function useUserCrud() {
  const users = ref<User[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const fetchUsers = async () => {
    loading.value = true;
    error.value = null;
    try { users.value = await userService.getAll(); } catch (e: any) { error.value = e.message } finally { loading.value = false }
  }

  // Otros métodos: createUser, updateUser, deleteUser... igual
  return { users, loading, error, fetchUsers }
}
```

### Store con Pinia
```typescript
// store/userStore.ts
import { defineStore } from 'pinia';
import { userService } from '@/services/userService';
import type { User } from '@/types/user';
export const useUserStore = defineStore('user', {
  state: () => ({ users: [] as User[], loading: false, error: null }),
  actions: {
    async fetchUsers() { /* igual que en composable */ },
    async createUser(data: User) { /* ... */ }
    // updateUser, deleteUser
  },
})
```

### Componente de lista de usuarios
```vue
<!-- components/UserList.vue -->
<script setup lang="ts">
import { useUserStore } from '@/store/userStore'
import { onMounted } from 'vue'
const userStore = useUserStore()
onMounted(() => userStore.fetchUsers())
</script>
<template>
  <div>
    <table>
      <thead><tr><th>Nombre</th><th>Email</th><th>Rol</th><th>Acciones</th></tr></thead>
      <tbody>
        <tr v-for="user in userStore.users" :key="user.id">
          <td>{{ user.name }}</td>
          <td>{{ user.email }}</td>
          <td>{{ user.role }}</td>
          <td><button @click="userStore.deleteUser(user.id)">Eliminar</button></td>
        </tr>
      </tbody>
    </table>
    <div v-if="userStore.loading">Cargando usuarios...</div>
    <div v-if="userStore.error">Error: {{ userStore.error }}</div>
  </div>
</template>
```

### Ejemplo de Testing con Vitest
```typescript
// tests/composables/useUserCrud.test.ts
import { describe, it, expect } from 'vitest'
import { useUserCrud } from '@/composables/useUserCrud'
describe('useUserCrud', () => {
  it('fetches users', async () => {
    const { users, fetchUsers } = useUserCrud()
    await fetchUsers()
    expect(users.value.length).toBeGreaterThan(0)
  })
})
```

---

## Conclusión

Aplicando esta guía, podrás construir un CRUD profesional en Vue 3, modular y mantenible. La clave está en estructurar y desacoplar la lógica, emplear tipado fuerte, aplicar los patrones Repository, Service Layer y composables para escalabilidad, y mantener buenas prácticas de testing y documentación. Actualízate constantemente con las tendencias y herramientas punteras de la comunidad Vue para asegurar la calidad y longevidad de tus aplicaciones[56][13][4][8][41][32].
