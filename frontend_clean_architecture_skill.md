# Frontend Clean Architecture Skill (Angular)

Esta guía documenta los principios, arquitectura y buenas prácticas a seguir en la aplicación Angular `EventosVivos` para asegurar escalabilidad, mantenibilidad y un código limpio.

## 1. Clean Architecture (Estructura de Directorios)
Toda la lógica debe separarse en capas bien definidas dentro de `src/app`. **Las capas internas no deben conocer ni depender de las capas externas.**

- **`core/domain/`** (Reglas de Negocio): 
  - Contiene Modelos, Entidades, Tipos y las **Interfaces** de los Repositorios.
  - *Regla:* NO debe tener dependencias de Angular (`@angular/*`) ni de librerías externas. Solo TypeScript puro.
- **`core/application/`** (Casos de Uso):
  - Contiene Servicios (`Use Cases`), orquestación de llamadas a repositorios, DTOs y manejo de estado.
  - *Regla:* Se comunica con `domain` e implementa la inyección de dependencias a través de interfaces, no implementaciones concretas.
- **`infrastructure/`** (Detalles Técnicos):
  - Contiene implementaciones de repositorios (ej. llamadas a API REST con `HttpClient`), almacenamiento local, WebSockets y adaptadores externos.
  - *Regla:* Aquí reside el código acoplado a la tecnología y frameworks externos.
- **`presentation/`** (Interfaz de Usuario):
  - Contiene Páginas (enrutables), Componentes presentacionales, Pipes, Directivas.
  - *Regla:* Los componentes NO deben contener lógica de negocio. Deben inyectar Casos de Uso (Application) para delegar la carga de datos y acciones.
- **`shared/`** (Transversales):
  - Utilidades, validadores puros, componentes visuales genéricos (ej. Botones) y las **Constantes**.

## 2. Patrón Repository
Desacopla la lógica de negocio de las fuentes de datos.
1. Define la interfaz `IRepository<T>` en `core/domain/interfaces/`.
2. Define interfaces específicas, ej: `IEventRepository extends IRepository<Event>`.
3. Implementa en `infrastructure/repositories/EventRepository.ts` inyectando `HttpClient`.
4. Los Casos de Uso (`core/application`) solo deben usar la Interfaz del dominio (`IEventRepository`), no la implementación de HTTP. Esto permite cambiar la fuente de datos (ej. a Firebase o LocalStorage) sin afectar el negocio.

## 3. Manejo de Constantes
**¡No dejes valores "quemados" (hardcoded)!**
Todas las rutas de API, mensajes de error, variables de estado por defecto y variables mágicas deben exportarse en el archivo centralizado:
- **Ruta:** `src/app/shared/constants/app.constants.ts`
- Se deben importar desde este archivo donde se necesiten.

## 4. Principios SOLID a Aplicar
- **S (Single Responsibility):** Un componente/servicio debe tener una única razón para cambiar. Divide clases enormes en múltiples servicios más pequeños y específicos (Casos de uso individuales).
- **O (Open/Closed):** Usa interfaces para extender comportamientos (ej. `IValidator`) sin modificar el código interno que las ejecuta.
- **L (Liskov Substitution):** Asegúrate de que cualquier implementación de `IRepository` devuelva siempre el tipo esperado en el dominio (como observables de los modelos correspondientes).
- **I (Interface Segregation):** No crees interfaces gigantes. Es mejor tener `IReadableRepository` e `IWritableRepository` si algunas entidades son solo de lectura.
- **D (Dependency Inversion):** Los componentes (Presentación) y los Casos de Uso (Aplicación) deben depender de abstracciones (Interfaces del Dominio), NUNCA de implementaciones concretas (HTTP Services de la Infraestructura). Utiliza el sistema de Providers de Angular para mapear la inyección (`{ provide: IEventRepository, useClass: EventHttpRepository }`).
