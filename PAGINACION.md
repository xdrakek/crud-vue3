# Guía de Implementación de Paginación

Este documento explica cómo funciona la paginación en el sistema y cómo adaptarla a tu backend.

## Resumen de Cambios

Se ha implementado un sistema completo de paginación que incluye:

- ✅ Paginación del lado del servidor
- ✅ Búsqueda en tiempo real con debounce
- ✅ Ordenamiento por columnas
- ✅ Cambio dinámico de tamaño de página
- ✅ Navegación entre páginas
- ✅ Componentes reutilizables

## Estructura de la Paginación

### 1. Tipos TypeScript

```typescript
// src/types/index.ts
export interface PaginatedResponse<T> {
  data: T[]              // Los registros de la página actual
  total: number          // Total de registros en la BD
  page: number           // Página actual
  pageSize: number       // Tamaño de la página
  totalPages: number     // Total de páginas
  hasNextPage: boolean   // Si hay página siguiente
  hasPreviousPage: boolean // Si hay página anterior
}

export interface PaginationParams {
  page?: number          // Número de página (empieza en 1)
  pageSize?: number      // Registros por página
  sortBy?: string        // Campo por el que ordenar
  sortOrder?: 'asc' | 'desc' // Orden ascendente o descendente
  search?: string        // Término de búsqueda
}
```

### 2. Endpoints de API Esperados

Tu backend debe implementar los siguientes endpoints:

#### Solicitudes
```
GET /api/solicitudes?page=1&pageSize=10&sortBy=folio&sortOrder=asc&search=ABC
```

**Respuesta esperada:**
```json
{
  "data": [
    {
      "id": 1,
      "folio": "ABC-001",
      "estatus": "PENDIENTE",
      "observacion": "Solicitud de audiencia",
      "createdAt": "2025-01-15T10:00:00Z",
      "updatedAt": "2025-01-15T10:00:00Z"
    }
  ],
  "total": 156,
  "page": 1,
  "pageSize": 10,
  "totalPages": 16,
  "hasNextPage": true,
  "hasPreviousPage": false
}
```

#### Audiencias
```
GET /api/audiencias?page=1&pageSize=10&sortBy=fecha&sortOrder=desc&search=
```

**Respuesta esperada:**
```json
{
  "data": [
    {
      "id": 1,
      "fecha": "2025-01-20T14:00:00Z",
      "finalizada": false,
      "solicitud_id": 5,
      "solicitud": {
        "id": 5,
        "folio": "ABC-005",
        "estatus": "APROBADA"
      },
      "createdAt": "2025-01-15T10:00:00Z",
      "updatedAt": "2025-01-15T10:00:00Z"
    }
  ],
  "total": 89,
  "page": 1,
  "pageSize": 10,
  "totalPages": 9,
  "hasNextPage": true,
  "hasPreviousPage": false
}
```

### 3. Parámetros de Query

El frontend enviará los siguientes parámetros:

| Parámetro | Tipo | Descripción | Ejemplo |
|-----------|------|-------------|---------|
| `page` | number | Número de página (base 1) | `1` |
| `pageSize` | number | Registros por página | `10` |
| `sortBy` | string | Campo de ordenamiento | `"folio"` |
| `sortOrder` | string | Dirección del orden | `"asc"` o `"desc"` |
| `search` | string | Término de búsqueda | `"ABC"` |

## Implementación en el Backend

### Ejemplo con Node.js + Express + Prisma

```javascript
// routes/solicitudes.js
router.get('/solicitudes', async (req, res) => {
  const {
    page = 1,
    pageSize = 10,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    search = ''
  } = req.query;

  const skip = (parseInt(page) - 1) * parseInt(pageSize);
  const take = parseInt(pageSize);

  // Construir filtro de búsqueda
  const where = search ? {
    OR: [
      { folio: { contains: search, mode: 'insensitive' } },
      { observacion: { contains: search, mode: 'insensitive' } }
    ]
  } : {};

  // Consultar datos
  const [data, total] = await Promise.all([
    prisma.solicitud.findMany({
      where,
      skip,
      take,
      orderBy: { [sortBy]: sortOrder }
    }),
    prisma.solicitud.count({ where })
  ]);

  const totalPages = Math.ceil(total / take);
  const currentPage = parseInt(page);

  res.json({
    data,
    total,
    page: currentPage,
    pageSize: take,
    totalPages,
    hasNextPage: currentPage < totalPages,
    hasPreviousPage: currentPage > 1
  });
});
```

### Ejemplo con Laravel

```php
// app/Http/Controllers/SolicitudController.php
public function index(Request $request)
{
    $page = $request->input('page', 1);
    $pageSize = $request->input('pageSize', 10);
    $sortBy = $request->input('sortBy', 'created_at');
    $sortOrder = $request->input('sortOrder', 'desc');
    $search = $request->input('search', '');

    $query = Solicitud::query();

    // Aplicar búsqueda
    if ($search) {
        $query->where(function ($q) use ($search) {
            $q->where('folio', 'like', "%{$search}%")
              ->orWhere('observacion', 'like', "%{$search}%");
        });
    }

    // Obtener total
    $total = $query->count();

    // Aplicar ordenamiento y paginación
    $data = $query->orderBy($sortBy, $sortOrder)
                  ->skip(($page - 1) * $pageSize)
                  ->take($pageSize)
                  ->get();

    $totalPages = ceil($total / $pageSize);

    return response()->json([
        'data' => $data,
        'total' => $total,
        'page' => (int)$page,
        'pageSize' => (int)$pageSize,
        'totalPages' => $totalPages,
        'hasNextPage' => $page < $totalPages,
        'hasPreviousPage' => $page > 1
    ]);
}
```

### Ejemplo con Django REST Framework

```python
# views.py
from rest_framework.decorators import api_view
from rest_framework.response import Response
from django.core.paginator import Paginator
from .models import Solicitud
from .serializers import SolicitudSerializer

@api_view(['GET'])
def solicitud_list(request):
    page = int(request.GET.get('page', 1))
    page_size = int(request.GET.get('pageSize', 10))
    sort_by = request.GET.get('sortBy', 'created_at')
    sort_order = request.GET.get('sortOrder', 'desc')
    search = request.GET.get('search', '')

    # Construir queryset
    queryset = Solicitud.objects.all()

    # Aplicar búsqueda
    if search:
        queryset = queryset.filter(
            Q(folio__icontains=search) |
            Q(observacion__icontains=search)
        )

    # Aplicar ordenamiento
    order_field = f"-{sort_by}" if sort_order == 'desc' else sort_by
    queryset = queryset.order_by(order_field)

    # Paginar
    paginator = Paginator(queryset, page_size)
    page_obj = paginator.get_page(page)

    serializer = SolicitudSerializer(page_obj, many=True)

    return Response({
        'data': serializer.data,
        'total': paginator.count,
        'page': page,
        'pageSize': page_size,
        'totalPages': paginator.num_pages,
        'hasNextPage': page_obj.has_next(),
        'hasPreviousPage': page_obj.has_previous()
    })
```

## Uso en el Frontend

### Activar/Desactivar Paginación

En [SolicitudesView.vue](src/views/SolicitudesView.vue:24):

```vue
<script setup lang="ts">
// Cambiar a true para usar paginación, false para cargar todos los registros
const usePagination = ref(true)
</script>
```

### Métodos Disponibles en el Store

```typescript
// Obtener datos con paginación
await solicitudStore.fetchSolicitudesPaginated()

// Ir a página siguiente
await solicitudStore.nextPage()

// Ir a página anterior
await solicitudStore.previousPage()

// Ir a página específica
await solicitudStore.goToPage(3)

// Cambiar tamaño de página
await solicitudStore.changePageSize(25)

// Buscar
await solicitudStore.search('ABC')

// Ordenar
await solicitudStore.sortByField('folio', 'asc')
```

### Estado de Paginación Disponible

```typescript
solicitudStore.currentPage      // Página actual
solicitudStore.pageSize         // Tamaño de página
solicitudStore.totalItems       // Total de registros
solicitudStore.totalPages       // Total de páginas
solicitudStore.hasNextPage      // Booleano si hay siguiente
solicitudStore.hasPreviousPage  // Booleano si hay anterior
solicitudStore.searchQuery      // Término de búsqueda actual
```

## Componentes Incluidos

### BasePagination
Componente de paginación reutilizable con:
- Navegación entre páginas
- Selector de tamaño de página
- Información de registros mostrados
- Diseño responsive

### BaseSearch
Componente de búsqueda con:
- Debounce configurable (300ms por defecto)
- Botón de limpiar
- Placeholder personalizable

## Migración desde Sin Paginación

Si ya tienes código funcionando sin paginación:

1. **Mantén ambos métodos**: El store mantiene tanto `fetchSolicitudes()` como `fetchSolicitudesPaginated()`
2. **Usa el toggle**: Controla con `usePagination` qué método usar
3. **Gradual**: Puedes migrar módulo por módulo

## Ventajas de la Paginación

1. **Performance**: Solo se cargan los registros necesarios
2. **UX Mejorada**: Navegación más rápida y fluida
3. **Escalabilidad**: Funciona con miles de registros
4. **Búsqueda Eficiente**: Búsqueda del lado del servidor
5. **Menor Consumo**: Menos memoria y ancho de banda

## Notas Importantes

- Los parámetros de búsqueda se resetean al cambiar de página
- La página se resetea a 1 al cambiar el tamaño de página o buscar
- Todos los componentes son compatibles hacia atrás
- La paginación es opcional y puede desactivarse por vista

## Troubleshooting

### El backend no devuelve el formato esperado
Ajusta el servicio para transformar la respuesta:

```typescript
// src/services/solicitudService.ts
async findAllPaginated(params?: PaginationParams): Promise<PaginatedResponse<Solicitud>> {
  const response = await apiClient.get<any>(this.baseUrl, { params })

  // Transformar si tu backend usa nombres diferentes
  return {
    data: response.data.items,           // Si usa "items" en vez de "data"
    total: response.data.count,          // Si usa "count" en vez de "total"
    page: response.data.currentPage,     // Etc.
    pageSize: response.data.perPage,
    totalPages: response.data.pages,
    hasNextPage: response.data.hasMore,
    hasPreviousPage: response.data.page > 1
  }
}
```

### La búsqueda no funciona
Verifica que tu backend esté filtrando correctamente con el parámetro `search`.

### Los números de página son incorrectos
Asegúrate de que tu backend use paginación base-1 (la primera página es 1, no 0).
