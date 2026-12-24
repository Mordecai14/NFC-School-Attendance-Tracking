# Proposal

## Why

El core del producto son los incidentes escolares, sobre todo la violencia y el bullying, pero hoy la app escolar solo registra asistencia: la escuela no tiene dónde dejar constancia de un incidente ni cómo preparar el citatorio de cada familia. Es la fase 1 del roadmap (bloques 12 y 13) y la base que necesita la app para papás.

## What Changes

- Nueva sección **Incidentes** en la app escolar para registrar y consultar incidentes.
- Un incidente es **un solo registro con uno o varios alumnos**, todos involucrados por igual. No hay alumno principal y el orden de selección no tiene significado.
- El personal elige el tipo: **violencia física, bullying o acoso, médico u otro**.
- Al guardar el incidente se crea **un citatorio por cada alumno involucrado**, en la misma operación: se guarda todo o nada. No se puede excluir a un involucrado.
- El citatorio (mensaje, fecha, hora y lugar) puede ser igual para todos o distinto por alumno.
- Antes de guardar, una pantalla de revisión muestra los destinatarios y el contenido, recuerda no nombrar a otros alumnos y avisa si un involucrado no tiene tutores vinculados.
- Consulta de incidentes recientes, por alumno y en detalle, con sus citatorios.
- Los permisos se aplican en la base: cada escuela accede solo a lo suyo y los tutores no pueden leer incidentes ni citatorios.

**En esta fase los tutores todavía no reciben nada.** El citatorio queda guardado y listo, pero la app para papás y las notificaciones son la fase 2. La app escolar lo dice de forma explícita para que nadie suponga que una familia fue avisada.

## Capabilities

### New Capabilities
- `incident-reporting`: registro de incidentes con tipo y uno o varios alumnos involucrados, su consulta posterior y el aislamiento de esa información entre escuelas y frente a los tutores.
- `incident-summons`: citatorios que se originan en un incidente, uno por alumno involucrado, con contenido común o individual, revisión previa y estado de entrega honesto.

### Modified Capabilities

## Impact

- **Supabase:** una migración nueva con tres tablas (`incidents`, `incident_students`, `summonses`), sus políticas RLS y una función para guardar todo en una transacción. No modifica tablas ni datos existentes. Aplicarla en la nube requiere confirmar antes el proyecto destino.
- **App:** pestaña nueva en `src/app/_layout.tsx`, pantallas en `src/app/incidents/`, servicios y hooks propios. Se reutilizan la sesión y la búsqueda de alumnos; `manual-search-modal.tsx` se refactoriza para compartir el buscador, sin cambiar el registro manual.
- **Dependencias:** ninguna nueva. El selector de fecha y hora sale de `@expo/ui`, ya instalado.
- **Documentación:** `docs/roadmap.md`, `docs/architecture.md`, `docs/bitacora.md` y la decisión 004.

**Fuera de alcance:** app para papás, notificaciones, vínculo de tutores desde la app, editar, reprogramar o cancelar, citatorios sin incidente, fotos o archivos adjuntos, cuentas de maestros y registro de incidentes sin conexión.
