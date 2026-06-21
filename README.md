# EventosVivos - Sistema de Gestión de Eventos y Reservaciones

Bienvenido a **EventosVivos**, una plataforma integral diseñada para la gestión de eventos, control de aforo, reservaciones de tickets y visualización de reportes de ocupación.

---

## 🚀 1. Instrucciones para Ejecutar el Proyecto Localmente

Para ejecutar el proyecto de forma local, necesitas tener en funcionamiento tanto el **Backend (API en .NET)** como el **Frontend (Angular)**.

### Prerrequisitos
- [Node.js](https://nodejs.org/) (v18.x o superior)
- [Angular CLI](https://angular.io/cli) (v22)
- [.NET SDK](https://dotnet.microsoft.com/) (v9.0)
- SQL Server (o la base de datos configurada en tu `appsettings.json` del backend)

### Paso 1: Levantar el Backend (API)
1. Abre una terminal y navega a la carpeta principal del backend:
   ```bash
   cd EV_BACK/EventosVivos/EventosVivos.Api
   ```
2. Restaura los paquetes y aplica las migraciones de Entity Framework (si aplica):
   ```bash
   dotnet restore
   dotnet ef database update
   ```
3. Ejecuta el proyecto:
   ```bash
   dotnet run
   ```
   > [!NOTE]
   > La API quedará escuchando generalmente en `https://localhost:7083` o `http://localhost:5032` (revisar `Properties/launchSettings.json`).

### Paso 2: Levantar el Frontend (Angular)
1. Abre una nueva terminal y navega a la carpeta principal del frontend:
   ```bash
   cd EV_FRONT/EventosVivos
   ```
2. Instala las dependencias de Node:
   ```bash
   npm install
   ```
3. Ejecuta el servidor de desarrollo de Angular:
   ```bash
   ng serve -o
   ```
   > [!TIP]
   > El flag `-o` abrirá automáticamente la aplicación en tu navegador predeterminado en `http://localhost:4200/`.

---

## 🏛️ 2. Arquitectura Elegida y Justificación

El proyecto ha sido diseñado dividiendo las responsabilidades claramente entre el cliente (Frontend) y el servidor (Backend), promoviendo la mantenibilidad, escalabilidad y testabilidad.

### Backend: Arquitectura Limpia (Clean Architecture)
El backend en .NET se estructuró siguiendo los principios de **Clean Architecture** (Arquitectura Limpia) y **Domain-Driven Design (DDD)**. 

**Capas:**
- **Dominio (`EventosVivos.Domain`):** Contiene la lógica de negocio central, entidades puras y las interfaces de los repositorios. Es independiente de cualquier otra capa o framework externo.
- **Aplicación (`EventosVivos.Application`):** Contiene los casos de uso, DTOs y servicios de orquestación. Interactúa con el dominio sin conocer detalles de la infraestructura.
- **Infraestructura (`EventosVivos.Infrastructure`):** Implementa el acceso a datos (Entity Framework Core), llamadas externas y configuraciones de la base de datos.
- **Presentación (`EventosVivos.Api`):** Los controladores REST (`Controllers`) que exponen los endpoints al mundo exterior.

**Justificación:**
Se eligió esta arquitectura porque asegura que la **Regla de Dependencia** apunte siempre hacia el interior (al Dominio). Esto hace que el núcleo del negocio sea independiente de las interfaces de usuario, frameworks y bases de datos. Permite probar la lógica de negocio de manera aislada y facilita la sustitución de tecnologías a futuro (por ejemplo, cambiar la base de datos) sin afectar las reglas de la aplicación. Además, favorece el trabajo en equipo concurrente al tener responsabilidades estrictamente separadas.

### Frontend: Arquitectura Basada en Componentes (Angular Standalone Components)
El frontend se construyó utilizando la última sintaxis de **Angular (v22+)** apoyándose en **Standalone Components** y el nuevo flujo de control de Angular (`@if`, `@for`).

**Estructura de la solución Frontend:**
Se implementó una separación lógica inspirada en **Hexagonal/DDD para Frontend**:
- **Core (`/core`):** Modelos de dominio de TypeScript (Interfaces y DTOs).
- **Infrastructure (`/infrastructure`):** Servicios de acceso a datos (`Repositories`), interceptores HTTP y comunicación con la API externa.
- **Presentation (`/presentation`):** Vistas (`Pages`/`Layouts`) y Componentes visuales (`UI/UX`) que no tienen lógica de negocio incrustada, sino que delegan acciones a la infraestructura.

**Justificación:**
Al no usar el patrón clásico pesado basado en `NgModules`, los componentes son mucho más livianos, perezosos (lazy-loaded) e independientes. Separar la comunicación con la API en `Repositories` dentro de una capa de infraestructura evita que los componentes UI se acoplen a clientes HTTP, lo que permite modificar cómo se obtienen los datos o mockear respuestas sin afectar las pantallas.

---

## 🛠️ 3. Tecnologías Utilizadas

### Frontend (Cliente UI)
- **Framework:** Angular 22 (Standalone Components, Control Flow).
- **Lenguaje:** TypeScript.
- **Estilos y Diseño:** TailwindCSS (para utilidades CSS y diseño responsivo) + Material Symbols Outlined (íconografía).
- **Notificaciones:** NgxToastr (para manejo global de notificaciones y alertas).
- **Programación Reactiva:** RxJS y Angular Signals.
- **Gráficos y Reportes:** Chart.js + ng2-charts (Doughnut charts) y html2canvas + jspdf (Exportación de reportes a PDF).

### Backend (Servidor API)
- **Framework:** ASP.NET Core 9.
- **Lenguaje:** C# 13.
- **ORM:** Entity Framework Core.
- **Base de Datos:** SQL Server.
- **Mapeo de Objetos:** (Automapper u objetos DTO manuales adaptados en el Service Layer).
- **Manejo de Errores:** Middleware / Interceptores globales para respuestas estándar y consistentes con códigos HTTP adecuados (400, 404, 500).
