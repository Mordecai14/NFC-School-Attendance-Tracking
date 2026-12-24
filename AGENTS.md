# Plataforma de Seguridad Escolar

Plataforma para que las escuelas avisen y citen a madres, padres y tutores cuando ocurre un incidente con sus hijos, con foco en la violencia y la prevención del bullying. Tendrá dos aplicaciones:

- **App para escuelas:** incidentes, citatorios y registro de entradas y salidas mediante pulseras NFC. Es la única que existe hoy, y por ahora solo cubre asistencia.
- **App para papás:** consulta de citatorios, recordatorios y entradas y salidas de sus hijos. Todavía no existe.

## Tecnologías

- React Native
- Expo
- TypeScript

Las dependencias adicionales deben incorporarse únicamente cuando sean necesarias para una funcionalidad aprobada.

## Supabase

- Desarrollar directamente contra un proyecto de Supabase en la nube con datos ficticios; no exigir Docker ni levantar una base Supabase local.
- Conservar migraciones SQL versionadas en `supabase/migrations/`; usar la CLI para vincular el proyecto y revisar/aplicar migraciones remotas, no para iniciar servicios locales.
- Configurar Auth en el Dashboard del proyecto remoto; `supabase/config.toml` no aplica esos ajustes al servicio hospedado.
- Confirmar el proyecto destino antes de cualquier cambio remoto. No ejecutar `supabase db reset` en el proyecto en la nube ni usar datos reales antes de definir retención.
- Esta elección de entorno no elimina la futura persistencia offline de asistencias en el dispositivo.

## Principios de ingeniería

- Preferir soluciones simples antes que abstracciones prematuras.
- Mantener TypeScript en modo estricto.
- No agregar dependencias sin una necesidad concreta.
- No inventar requisitos de producto.
- Mantener la lógica de negocio separada de la interfaz de usuario (UI) cuando sea razonable.
- El registro de asistencias debe funcionar sin conexión.
- Los eventos de asistencia nunca deben descartarse silenciosamente.
- Preferir cambios pequeños y fáciles de revisar.

## Datos sensibles

- Tratar los incidentes como datos sensibles de menores: no incluirlos en logs, notificaciones, fixtures ni ejemplos con datos reales.
- Mantener separados el incidente y el citatorio. El tutor nunca lee el incidente y solo ve lo relativo a su hijo, sin identificar a otros alumnos ([decisión 004](docs/decisions/004-incidentes-y-citatorios-separados.md)).
- Aplicar los permisos en la base mediante RLS; ocultar datos en la UI no es una medida de protección.

## Documentación

- Escribir y actualizar la documentación del proyecto en español profesional y natural, conservando en inglés el vocabulario habitual de desarrollo. Esta regla también aplica a README, specs, planes, tasks, checklists y documentación generada.
- Mantener términos como feature, roadmap, bug/bugs, backlog, user story, sprint, stack, frontend, backend, layout, responsive, assets, schema/schemas, query/queries, dataset, build, deploy, preview, release, workflow, pipeline, job, CI/CD, setup, runtime, package manager, workspace, lockfile, script, test/tests, testing, check/checks, lint, fixture, mockup, refactor, rollback, handoff, commit, branch, push, pull request, hook, token, secrets y logs. Usarlos cuando aporten precisión, sin convertir la prosa completa al inglés ni forzar anglicismos en palabras comunes.
- Traducir las explicaciones, los títulos descriptivos y las instrucciones; por ejemplo: «Feature: Foundation reproducible», «Validación del build» y «Bugs pendientes».
- No traducir ni renombrar comandos, flags, rutas, archivos, identificadores, variables de entorno, valores de configuración, URLs, nombres de productos, IDs de requisitos/tasks ni marcadores de herramientas. Conservar los estados de los checkboxes y el significado de requisitos, decisiones y evidencias.
- Las instrucciones internas de herramientas pueden conservar su inglés original por compatibilidad; sus documentos generados deben respetar esta convención.
- Esta convención se refiere a documentación, no cambia automáticamente el idioma del código, los mensajes de UI ni el contenido público del sitio. Una traducción no autoriza cambios de alcance, arquitectura, estados de validación ni enmiendas a la constitución.

Usar:

- `docs/roadmap.md` para prioridades y orden aproximado de capacidades.
- `docs/product.md` para el contexto estable del producto.
- `docs/architecture.md` para la arquitectura actual del sistema.
- `docs/decisions/` para decisiones arquitectónicas.

No asumir que documentación desactualizada sigue siendo correcta.

Si la implementación y la documentación se contradicen, reportar el conflicto.

## Flujo de desarrollo personal

- Trabajar en incrementos pequeños que produzcan un resultado observable; usar el roadmap como dirección, no como una secuencia rígida de fases.
- Acordar el alcance del incremento una vez y avanzar hasta su validación sin pedir aprobación por cada task, archivo, función o decisión técnica reversible.
- Consultar únicamente si falta una decisión de producto que afecta el resultado, cambia materialmente la arquitectura, se amplía el alcance o hay una operación con riesgo de pérdida o exposición de datos. Las acciones de Git mantienen su autorización independiente.
- Mantener una sola fuente por tema; consolidar duplicados conservando requisitos, decisiones y evidencia. Registrar decisiones arquitectónicas materiales, no cada detalle de implementación.

## Validación

Antes de considerar terminado un incremento:

- Para cambios de código o dependencias, ejecutar lint, validación de TypeScript y los tests relevantes; no repetir toda la suite por cada edición intermedia.
- Para cambios solo documentales, revisar el diff, los enlaces o referencias afectados y el formato; no ejecutar checks de la app sin relación con el cambio.
- Validar visualmente los cambios de UI; agregar tests enfocados cuando haya lógica relevante. Si no se puede comprobar en dispositivo o emulador, indicarlo.
- Mantener tests automatizados de las reglas críticas de autorización, aislamiento por escuela y por tutor, preservación de eventos y sincronización cuando se modifiquen esas capacidades.
- No exigir suites amplias ni cobertura artificial para cambios triviales. Reportar los checks ejecutados, fallos, validaciones pendientes y desviaciones de alcance; no corregir bugs ajenos sin autorización.
- Cerrar con un resumen breve: qué funciona ahora, cómo comprobarlo y qué quedó pendiente. No presentar como validado lo que no se ejecutó.

## Git

No hacer commit, push, rebase ni modificar el historial de Git a menos que se solicite explícitamente.
