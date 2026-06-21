# Documentación del Frontend - EventosVivos

Esta documentación detalla la arquitectura, estructura de directorios, decisiones técnicas y flujos principales de la aplicación cliente (Frontend) de **EventosVivos**.

---

## 🏗️ 1. Arquitectura y Patrones de Diseño

La aplicación está construida con **Angular 22**, utilizando estrictamente **Standalone Components** y el nuevo flujo de control (`@if`, `@for`). Se ha diseñado bajo los principios de **Arquitectura Hexagonal (Puertos y Adaptadores)** adaptada al Frontend, también conocida como **Domain-Driven Design (DDD) para Frontend**.

El objetivo principal de esta arquitectura es **desacoplar la interfaz de usuario (UI) de la lógica de acceso a datos y las reglas de dominio**, logrando componentes altamente testeables y mantenibles.

La solución se divide en 3 capas principales:

1. **Core (Dominio):** Contiene los modelos de datos (Interfaces), Tipos, Enums y las "Interfaces de Repositorios" (Contratos). Es la capa más pura y no conoce de Angular HTTP ni de la UI.
2. **Infrastructure (Infraestructura):** Implementa los repositorios (comunicación real con la API REST mediante `HttpClient`), interceptores HTTP y mapeo de datos.
3. **Presentation (Presentación):** Contiene la Interfaz de Usuario (UI). Páginas, Layouts, modales y componentes visuales. Solo interactúa con el *Core* (para modelos) y pide datos a través de la inyección de repositorios.

---

## 📂 2. Estructura de Directorios

```text
src/
└── app/
    ├── core/                           # Capa de Dominio
    │   └── domain/
    │       ├── interfaces/             # Contratos de repositorios (ej. IEventRepository)
    │       ├── models/                 # Interfaces de TypeScript (Event, Booking)
    │       └── types/                  # DTOs para peticiones y respuestas (PagedResultDto)
    │
    ├── infrastructure/                 # Capa de Infraestructura
    │   ├── interceptors/               # Interceptores globales (ej. error.interceptor.ts)
    │   └── repositories/               # Implementación de acceso a la API REST
    │
    └── presentation/                   # Capa de Presentación (UI)
        ├── layout/                     # Plantilla maestra (Sidebar, Topbar)
        ├── dashboard/                  # Vista de Resumen (KPIs, eventos recientes)
        ├── events/                     # Módulo de Eventos
        │   ├── directory/              # Lista paginada y filtrada de eventos
        │   └── create-event/           # Formulario reactivo para nuevos eventos
        ├── bookings/                   # Módulo de Reservaciones
        └── reports/                    # Vista de Gráficos y Exportación PDF
```

---

## 🧩 3. Componentes Principales (Presentation)

- **LayoutComponent:** Proporciona el cascarón de navegación. Utiliza el enrutador (`<router-outlet>`) para inyectar las vistas secundarias. Maneja la selección visual del menú lateral.
- **DashboardComponent:** Página de inicio. Consulta múltiples repositorios para armar una vista rápida de métricas e ingresos.
- **EventsDirectoryComponent:** Muestra el catálogo de eventos. Implementa filtrado en tiempo real, scroll infinito / paginación, y utiliza `Signals` de Angular para una reactividad óptima de la UI.
- **CreateEventComponent:** Un modal robusto con validaciones de formulario reactivo (`ReactiveFormsModule`). Enruta la lógica de negocio validando fechas, precios mínimos y aforos lógicos antes de llamar al repositorio.
- **BookingsComponent:** Tabla de gestión de reservas. Permite crear nuevas reservas (evaluando aforo localmente de manera visual) y autorizar pagos pendientes.
- **ReportsComponent:** Se integra fuertemente con `Chart.js` para renderizar el porcentaje de ocupación (Gráfico Doughnut). Permite exportar la vista a PDF utilizando `html2canvas` y `jsPDF`.

---

## 📡 4. Manejo de Estado y Reactividad

La aplicación abandona el uso intensivo de observables puros de RxJS en las vistas y opta por el uso de **Angular Signals (`signal`, `computed`)**.

- **Ventaja de Signals:** Permite que Angular sepa exactamente qué fragmento de la UI debe actualizarse cuando un estado muta, eliminando la necesidad de `Zone.js` para la detección de cambios globales y mejorando drásticamente el rendimiento (`ChangeDetectionStrategy.OnPush` implícito).
- Todos los componentes almacenan su estado local (ej. listas de eventos, modales abiertos, spinners de carga) en variables `signal`.

---

## 🛡️ 5. Manejo de Errores e Interceptores

Todo el manejo de errores de la API está centralizado a través de un interceptor de Angular funcional: `error.interceptor.ts`.

- **Error 400 (Bad Request):** Intercepta errores de validación de negocio provenientes de la API (por ejemplo, cruces de horarios, aforos superados) y muestra notificaciones "toast" dinámicas utilizando `ngx-toastr` de forma automática, sin que cada componente deba capturar el error.
- **Error 404 / 500:** Notifica rutas no encontradas o caídas críticas del servidor de manera unificada.

---

## 🎨 6. Estilos y Diseño (TailwindCSS)

Toda la aplicación utiliza **TailwindCSS** como motor principal de estilos. 
- Se ha prescindido de librerías de UI pesadas (como Angular Material o Bootstrap) en favor de un diseño completamente a medida basado en un sistema de diseño propio (Design System).
- **Colores:** Se utilizan variables personalizadas en `tailwind.config.js` (`primary`, `surface`, `on-surface`) que permiten implementar modo oscuro o cambios de tema centralizados.
- **Responsive:** Diseño Mobile-First gracias a los breakpoints de Tailwind (`md:`, `lg:`).
- **Íconos:** Material Symbols Outlined, integrados limpiamente sin dependencias complejas.

---

## 🚦 7. Enrutamiento (Routing)

La navegación se gestiona mediante `provideRouter` en `app.config.ts`.
El flujo principal delega las sub-rutas al `LayoutComponent`:

- `/` -> Redirige a `/dashboard`
- `/dashboard` -> Tablero Principal
- `/events` -> Directorio de Eventos
- `/bookings` -> Gestión de Reservaciones
- `/reports` -> Reporte Gráfico de Ocupación

Al ser componentes _Standalone_, las rutas se cargan directamente apuntando al archivo del componente, favoreciendo un empaquetado rápido.
