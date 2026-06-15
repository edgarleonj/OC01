# ProyectoFlow - Gestor de Proyectos Kanban

## Concepto y Visión

ProyectoFlow es una aplicación de gestión de proyectos con interfaz Kanban elegante y funcional. La experiencia transmite profesionalismo con toques de calidez, usando un esquema de colores neutros con acentos vibrantes que facilitan la identificación rápida de estados. La interfaz prioriza la productividad: cada interacción es directa y sin fricción.

## Lenguaje de Diseño

### Dirección Estética
Minimalismo funcional con personalidad. Inspirado en herramientas como Linear y Notion, pero con identidad propia: espacios generosos, jerarquía clara, y micro-interacciones que dan vida a la interfaz.

### Paleta de Colores
```
--bg-primary: #f8f9fb        (fondo principal, muy claro)
--bg-secondary: #ffffff      (tarjetas, superficies elevadas)
--bg-tertiary: #f1f3f6       (columnas, áreas de contenido)
--border: #e2e5eb            (bordes sutiles)
--text-primary: #1a1d26      (texto principal)
--text-secondary: #6b7280    (texto secundario, placeholders)
--accent-blue: #3b82f6       (estado: Por hacer)
--accent-amber: #f59e0b      (estado: En progreso)
--accent-emerald: #10b981    (estado: Hecho)
--accent-purple: #8b5cf6     (estado: Bloqueado)
--danger: #ef4444            (eliminar, acciones destructivas)
```

### Tipografía
- **Títulos**: `Inter`, peso 600-700, sans-serif fallback
- **Cuerpo**: `Inter`, peso 400-500
- **Monospace**: `JetBrains Mono` para fechas/IDs si es necesario

### Sistema Espacial
- Base unit: 4px
- Espaciado tarjetas: 12px
- Padding interno tarjetas: 16px
- Gaps entre columnas: 24px
- Border radius: 8px (tarjetas), 12px (contenedores), 6px (botones)

### Filosofía de Movimiento
- Transiciones suaves de 200-300ms con ease-out
- Drag & drop con sombras elevadas y escala sutil (1.02)
- Hover states con elevación de sombra
- Feedback táctil en todas las interacciones

## Estructura y Layout

### Arquitectura de Página
```
┌─────────────────────────────────────────────────────────────┐
│  Header: Logo + Nombre proyecto + Acciones                  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐    │
│  │ Por Hacer│  │En Progreso│  │  Hecho   │  │ Bloqueado│    │
│  │          │  │          │  │          │  │          │    │
│  │  [card]  │  │  [card]  │  │  [card]  │  │  [card]  │    │
│  │  [card]  │  │  [card]  │  │          │  │          │    │
│  │  [card]  │  │          │  │          │  │          │    │
│  │          │  │          │  │          │  │          │    │
│  │ + Nueva  │  │ + Nueva  │  │ + Nueva  │  │ + Nueva  │    │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Estrategia Responsive
- Desktop (>1024px): 4 columnas visibles, layout completo
- Tablet (768-1024px): Scroll horizontal entre columnas
- Mobile (<768px): Una columna visible con navegación por tabs

## Features e Interacciones

### Gestión de Tareas
- **Crear tarea**: Click en "+ Nueva tarea" abre modal con título (requerido), descripción (opcional), fecha límite (opcional)
- **Editar tarea**: Click en la tarjeta abre modal de edición con los mismos campos
- **Eliminar tarea**: Botón en modal de edición, con confirmación
- **Mover tarea**: Drag & drop entre columnas, o menú contextual con opciones de estado

### Drag & Drop
- Al iniciar drag: elevación de sombra, opacidad 0.9, escala 1.02
- Zona de drop: highlight con borde de color del estado
- Drop válido: animación de placement suave
- Drop inválido: retorno animado a posición original

### Persistencia
- Todos los cambios se guardan automáticamente en localStorage
- Clave: `proyectoflow_data`
- Estructura: `{ projects: [...], tasks: [...], lastUpdated: timestamp }`

### Estados de Tarea
| Estado | Color | Descripción |
|--------|-------|-------------|
| Por Hacer | blue | Tareas pendientes de inicio |
| En Progreso | amber | Tareas activamente trabajando |
| Hecho | emerald | Tareas completadas |
| Bloqueado | purple | Tareas bloqueadas por dependencias |

## Inventario de Componentes

### Header
- Logo/icono a la izquierda
- Nombre de la aplicación "ProyectoFlow"
- Botón "Nuevo Proyecto" a la derecha
- Estados: default, con proyecto activo

### Columna Kanban
- Título con icono de estado y contador de tareas
- Lista de tarjetas con scroll vertical
- Botón "+ Nueva tarea" al fondo
- Estados: vacía (con mensaje motivacional), con tareas, drag-over

### Tarjeta de Tarea
- Título de tarea (obligatorio)
- Descripción truncada a 2 líneas si existe
- Fecha límite si existe (con warning si está próxima)
- Indicador de estado visual (borde izquierdo de color)
- Estados: default, hover (shadow elevada), dragging, editing

### Modal de Tarea
- Overlay oscuro con blur de fondo
- Card centrada con formulario
- Campo título con placeholder "Nombre de la tarea"
- Campo descripción textarea
- Campo fecha límite con input date
- Botones: Cancelar (secundario), Guardar (primario)
- Si es edición: botón Eliminar (danger) a la izquierda
- Estados: creando nuevo, editando existente, confirmando eliminación

### Selector de Proyecto
- Dropdown en header con proyectos existentes
- Opción "Crear nuevo proyecto" al final
- Estados: cerrado, abierto, creando

## Enfoque Técnico

### Stack
- **Framework**: Astro (static site con islands para interactividad)
- **Estilos**: Tailwind CSS
- **Interactividad**: Vanilla JS con Web APIs (drag & drop, localStorage)
- **Iconos**: Inline SVG para mantener dependencias mínimas

### Arquitectura de Componentes
```
/
├── src/
│   ├── layouts/
│   │   └── Layout.astro
│   ├── components/
│   │   ├── Header.astro
│   │   ├── KanbanBoard.astro
│   │   ├── KanbanColumn.astro
│   │   ├── TaskCard.astro
│   │   ├── TaskModal.astro
│   │   └── ProjectSelector.astro
│   ├── scripts/
│   │   └── kanban.js
│   └── styles/
│       └── global.css
├── public/
│   └── favicon.svg
├── astro.config.mjs
├── tailwind.config.mjs
└── package.json
```

### Modelo de Datos
```javascript
// Proyecto
{
  id: string,          // UUID
  name: string,
  createdAt: timestamp
}

// Tarea
{
  id: string,          // UUID
  projectId: string,
  title: string,
  description: string,
  status: 'todo' | 'in-progress' | 'done' | 'blocked',
  dueDate: string | null,  // ISO date
  createdAt: timestamp,
  updatedAt: timestamp
}
```

### API de Datos (localStorage)
```javascript
// Funciones de storage
getProjects() → Project[]
getProject(id) → Project | null
createProject(name) → Project
deleteProject(id) → void

getTasks(projectId) → Task[]
getTask(id) → Task | null
createTask(data) → Task
updateTask(id, data) → Task
deleteTask(id) → void
moveTask(id, newStatus) → Task
```