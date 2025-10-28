# Sistema de Gestión de Audiencias

CRUD completo y escalable para la gestión de Solicitudes y Audiencias, construido con Vue 3, TypeScript y las mejores prácticas de 2025.

## Características

- **CRUD Completo**: Operaciones de Crear, Leer, Actualizar y Eliminar para Solicitudes y Audiencias
- **Arquitectura Escalable**: Estructura modular siguiendo patrones Repository y Service Layer
- **TypeScript**: Tipado fuerte para mayor robustez y autocompletado
- **Pinia**: Gestión de estado centralizada y reactiva
- **Vue Router**: Navegación SPA fluida
- **Componentes Reutilizables**: Biblioteca de componentes base (BaseButton, BaseInput, BaseModal, etc.)
- **Validación de Formularios**: Validación en tiempo real
- **Sistema de Notificaciones**: Feedback visual de operaciones
- **Responsive Design**: Interfaz adaptable a todos los dispositivos
- **Estilos Modernos**: CSS moderno con animaciones y transiciones

## Estructura del Proyecto

```
src/
├── components/
│   ├── common/          # Componentes base reutilizables
│   │   ├── BaseButton.vue
│   │   ├── BaseInput.vue
│   │   ├── BaseSelect.vue
│   │   ├── BaseTextarea.vue
│   │   ├── BaseModal.vue
│   │   └── BaseTable.vue
│   ├── solicitud/       # Componentes específicos de Solicitudes
│   │   ├── SolicitudForm.vue
│   │   └── SolicitudTable.vue
│   └── audiencia/       # Componentes específicos de Audiencias
│       ├── AudienciaForm.vue
│       └── AudienciaTable.vue
├── views/               # Vistas/Páginas principales
│   ├── HomeView.vue
│   ├── SolicitudesView.vue
│   └── AudienciasView.vue
├── store/               # Stores de Pinia
│   ├── solicitudStore.ts
│   └── audienciaStore.ts
├── services/            # Capa de servicios/repositorios
│   ├── apiClient.ts
│   ├── solicitudService.ts
│   └── audienciaService.ts
├── composables/         # Composables reutilizables
│   ├── useCrud.ts
│   ├── useModal.ts
│   ├── useConfirm.ts
│   └── useNotification.ts
├── types/               # Tipos TypeScript
│   ├── solicitud.ts
│   ├── audiencia.ts
│   └── index.ts
├── router/              # Configuración de rutas
│   └── index.ts
├── assets/              # Recursos estáticos
│   └── styles/
│       └── main.css
└── main.ts              # Punto de entrada
```

## Tecnologías Utilizadas

- **Vue 3.5**: Framework progresivo con Composition API
- **TypeScript 5.9**: Superset de JavaScript con tipado estático
- **Vite 7**: Build tool moderno y rápido
- **Pinia**: Store management oficial de Vue
- **Vue Router 4**: Enrutamiento para SPA
- **Axios**: Cliente HTTP para comunicación con API
- **VeeValidate & Zod**: Validación de formularios

## Instalación

1. Clona el repositorio:
```bash
git clone <url-del-repositorio>
cd Crud
```

2. Instala las dependencias:
```bash
npm install
```

3. Configura las variables de entorno:
```bash
cp .env.example .env
```

Edita el archivo `.env` con la URL de tu API:
```env
VITE_API_URL=http://localhost:3000/api
```

4. Inicia el servidor de desarrollo:
```bash
npm run dev
```

5. Abre tu navegador en `http://localhost:5173`

## Scripts Disponibles

- `npm run dev` - Inicia el servidor de desarrollo
- `npm run build` - Compila el proyecto para producción
- `npm run preview` - Vista previa del build de producción

## Modelos de Datos

### Solicitud
```typescript
interface Solicitud {
  id?: number
  folio: string
  estatus: EstatusSolicitud
  observacion: string
  createdAt?: string
  updatedAt?: string
}

enum EstatusSolicitud {
  PENDIENTE = 'PENDIENTE',
  EN_REVISION = 'EN_REVISION',
  APROBADA = 'APROBADA',
  RECHAZADA = 'RECHAZADA',
  CANCELADA = 'CANCELADA'
}
```

### Audiencia
```typescript
interface Audiencia {
  id?: number
  fecha: string
  finalizada: boolean
  solicitud_id: number
  solicitud?: Solicitud
  createdAt?: string
  updatedAt?: string
}
```

## Arquitectura y Patrones

### Repository Pattern
Abstracción de la capa de acceso a datos. Los servicios en `src/services/` encapsulan toda la lógica de comunicación con la API.

### Service Layer
Capa de lógica de negocio que interactúa con los repositorios. Los stores de Pinia actúan como esta capa.

### Composables
Funciones reutilizables que encapsulan lógica específica:
- `useCrud`: Lógica genérica para operaciones CRUD
- `useModal`: Gestión de estado de modales
- `useConfirm`: Diálogos de confirmación
- `useNotification`: Sistema de notificaciones

### Componentes Base
Componentes reutilizables que siguen el principio de responsabilidad única:
- Inputs, Selects, Textareas con validación
- Botones con variantes y estados
- Modales con slots personalizables
- Tablas con ordenamiento y acciones

## API Endpoints Esperados

El sistema espera los siguientes endpoints de API:

### Solicitudes
- `GET /api/solicitudes` - Obtener todas las solicitudes
- `GET /api/solicitudes/:id` - Obtener una solicitud por ID
- `POST /api/solicitudes` - Crear una nueva solicitud
- `PUT /api/solicitudes/:id` - Actualizar una solicitud
- `PATCH /api/solicitudes/:id` - Actualización parcial
- `DELETE /api/solicitudes/:id` - Eliminar una solicitud

### Audiencias
- `GET /api/audiencias` - Obtener todas las audiencias
- `GET /api/audiencias/:id` - Obtener una audiencia por ID
- `POST /api/audiencias` - Crear una nueva audiencia
- `PUT /api/audiencias/:id` - Actualizar una audiencia
- `PATCH /api/audiencias/:id/finalizar` - Marcar como finalizada
- `DELETE /api/audiencias/:id` - Eliminar una audiencia

## Mejores Prácticas Implementadas

1. **Separación de Responsabilidades**: Lógica de negocio separada de la presentación
2. **Tipado Fuerte**: TypeScript en todos los archivos
3. **Composición sobre Herencia**: Uso de composables
4. **DRY (Don't Repeat Yourself)**: Componentes y funciones reutilizables
5. **Estado Centralizado**: Pinia para gestión de estado global
6. **Validación Client-Side**: Validación antes de enviar a la API
7. **Manejo de Errores**: Interceptores de Axios y feedback al usuario
8. **Responsive Design**: Mobile-first approach
9. **Accesibilidad**: Semántica HTML correcta
10. **Código Autodocumentado**: Comentarios JSDoc y nombres descriptivos

## Personalización

### Agregar un Nuevo Modelo

1. Crear tipos en `src/types/`
2. Crear servicio en `src/services/`
3. Crear store en `src/store/`
4. Crear componentes en `src/components/`
5. Crear vista en `src/views/`
6. Agregar ruta en `src/router/index.ts`

### Modificar Estilos

Los estilos globales están en `src/assets/styles/main.css`. Los componentes usan CSS scoped para estilos específicos.

## Contribuir

Las contribuciones son bienvenidas. Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## Licencia

Este proyecto está bajo la licencia MIT.

## Contacto

Para preguntas o soporte, por favor abre un issue en el repositorio.
