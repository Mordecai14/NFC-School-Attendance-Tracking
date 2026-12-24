# Design

## Context

La motivación está en `proposal.md` y el comportamiento en `specs/`. Las reglas de separación entre incidente y citatorio vienen de `docs/decisions/004-incidentes-y-citatorios-separados.md`.

Lo que existe hoy y condiciona el diseño:

- Los servicios usan `fetch` directo contra Supabase con dependencias inyectadas (`url`, `key`, `getAccessToken`, `request`) y se prueban con `node:test` en `tests/*.test.mjs`.
- `register_student` ya resuelve un guardado atómico e idempotente: función `security definer`, comprobación de `school_access`, advisory lock por identificador y códigos `22023`, `23505` y `42501` que el cliente traduce a rechazos definitivos.
- `student_tutors` permite al personal leer los vínculos de los alumnos de su escuela. El alta desde la app **no crea vínculos**, así que muchos alumnos no tendrán tutores.
- `useStudentSearch` y `searchStudents` buscan alumnos en el dispositivo, pero la interfaz está dentro de `manual-search-modal.tsx` y solo permite elegir uno.
- La lectura NFC pertenece a la pantalla enfocada (`useFocusEffect` en `use-nfc-reader.ts`), por lo que una pestaña nueva la libera sin cambios.
- Personal y tutores comparten el rol `authenticated`; RLS distingue filas, no columnas.

## Goals / Non-Goals

**Goals:**
- Que un incidente con sus involucrados y citatorios se guarde completo o no se guarde.
- Que habilitar la lectura de citatorios a los tutores en la fase 2 no exponga el incidente ni obligue a rehacer el modelo.
- Reutilizar los patrones existentes de sesión, servicios, idempotencia y búsqueda.

**Non-Goals:**
- Políticas de lectura para tutores, entrega y confirmación de lectura: son de la fase 2.
- Definir cómo se corrige un incidente o cuánto tiempo se conserva; siguen pendientes en la decisión 004.
- Un motor de formularios o un gestor de estado genérico.

## Decisions

**1. Tres tablas, con el vínculo del lado interno.**

| Tabla | Contenido | La leerán los tutores |
|---|---|---|
| `incidents` | `id`, `school_id`, `type`, `description`, `occurred_at`, `reported_by` (opcional), `created_by`, `created_at` | Nunca |
| `incident_students` | `incident_id`, `student_id`, `school_id`, `summons_id`; PK (`incident_id`, `student_id`) y `summons_id` único y obligatorio | Nunca |
| `summonses` | `id`, `school_id`, `student_id`, `message`, `scheduled_at`, `location`, `created_by`, `created_at` | En la fase 2 |

El citatorio **no** guarda `incident_id`: la relación vive en `incident_students`. Así, cuando se habilite `summonses` a los tutores, la fila no revela a qué incidente pertenece ni permite que dos familias descubran que comparten uno. Alternativa descartada: `summonses.incident_id`, más directa, pero expondría ese identificador porque RLS no oculta columnas.

Las FK compuestas con `school_id` obligan a que incidente, alumno y citatorio sean de la misma escuela, igual que en `attendance`. Hay una sola FK por relación para evitar la ambigüedad `PGRST201` que ya apareció en el historial. Los borrados usan `ON DELETE RESTRICT`.

**2. `type` como texto con `CHECK`, no como enum.**
Valores: `physical_violence`, `bullying`, `medical`, `other`. Es el patrón de `attendance.source` y permite ampliar la lista con una migración simple. La etiqueta en español vive en la app.

**3. Una sola función de escritura: `report_incident`.**
Recibe el identificador del incidente, la escuela, los datos del incidente y una lista con `student_id`, `message`, `scheduled_at` y `location`. **La lista de involucrados y la de citatorios son la misma**, por lo que no puede haber un involucrado sin citatorio. Es `security definer` con `search_path` vacío, comprueba `school_access`, valida, inserta y devuelve los identificadores. `authenticated` solo recibe `SELECT` sobre las tablas; no hay `INSERT`, `UPDATE` ni `DELETE` directos.
Alternativa descartada: inserts separados desde el cliente; una caída de red dejaría un incidente sin citatorios.

**4. Idempotencia comparando lo guardado, sin tabla de recibos.**
El cliente genera el UUID del incidente. La función toma un advisory lock por ese UUID y, si ya existe, compara el contenido normalizado (alumnos ordenados por `student_id`) con lo guardado: igual devuelve los mismos identificadores; distinto se rechaza con `23505`. Esta comprobación va **antes** de validar las fechas, para que un reintento tardío no falle porque la cita ya pasó. Alternativa descartada: recibos con el payload, como en `register_student`; duplicarían información sensible.

**5. El intento vive en memoria, no en SecureStore.**
Asistencias y altas guardan un journal en el dispositivo. Aquí no: el contenido es sensible, el teléfono es compartido y SecureStore no está pensado para textos largos con varios citatorios. Un store a nivel de módulo conserva el borrador y el intento con su UUID mientras la app esté abierta, permite reintentar y se vacía cuando la sesión pasa a `signedOut`. El menú de sesión avisa antes si hay algo sin confirmar.
Costo aceptado: si Android cierra la app antes de confirmar, se pierde lo escrito. La lista de incidentes permite saber si alcanzó a guardarse.

**6. Fecha y hora con `@expo/ui/community/datetime-picker`.**
Ya está instalado y tiene variantes para Android, iOS y web. Lo elegido se interpreta como hora de la escuela, no del teléfono: los helpers de zona horaria de `attendance-history.ts` se mueven a `src/services/school-time.ts` y se agrega la conversión de hora local a instante. Se mantiene la constante `SCHOOL_TIME_ZONE` actual.

**7. Flujo en tres pasos dentro de una pestaña nueva.**

```text
Incidentes (lista) → Nuevo: 1. Incidente → 2. Citatorios → 3. Revisión → Guardado
                   → Detalle
```

Rutas en `src/app/incidents/` con un `Stack` propio: `index`, `new` y `[id]`. El paso 2 empieza en «Mismo citatorio para todos»; al personalizar, cada alumno parte de una copia del contenido común. El mensaje nunca se rellena con la descripción. La pantalla de escaneo sigue siendo la inicial.

**8. Extraer el buscador de alumnos.**
El cuerpo de `manual-search-modal.tsx` pasa a un componente compartido que recibe título, ayuda y acción al elegir. El modal de registro manual lo usa sin cambiar su comportamiento, y el formulario de incidentes lo usa para agregar alumnos y para filtrar la lista. Alternativa descartada: duplicarlo; son dos reglas de búsqueda que se separarían con el tiempo.

**9. Consulta por REST bajo RLS.**
Lista paginada por `occurred_at` descendente con los involucrados embebidos. El filtro por alumno usa un embed adicional con `!inner` solo para filtrar, de modo que el incidente siga mostrando a todos sus involucrados.

## Risks / Trade-offs

- [El personal cree que la familia ya fue avisada] → Los textos dicen «guardado», nunca «enviado», y la confirmación aclara que los tutores aún no reciben avisos. Un test fija ese texto.
- [Alguien escribe el nombre de otro alumno en el mensaje] → Recordatorio en la revisión, más visible cuando el mensaje es común. No se puede impedir del todo.
- [Un incidente con un error no se puede corregir] → La revisión previa lo reduce y en esta fase solo hay datos ficticios. Debe resolverse antes del piloto.
- [Una persona que es personal y tutor a la vez puede leer el incidente de su hijo] → Límite conocido de la decisión 004.
- [`security definer` omite RLS] → La función comprueba el acceso antes de leer o escribir, no recibe la cuenta como parámetro y tiene tests de otra escuela, tutor y anónimo.
- [El APK instalado podría no incluir el selector de fecha nativo] → Comprobarlo al empezar la interfaz; si falta, recompilar.
- [La zona horaria es una constante en la app y un campo en `schools`] → Se conserva el comportamiento actual; una escuela en otra zona requiere un cambio aparte.

## Migration Plan

1. Confirmar con el responsable el proyecto Supabase destino.
2. Ejecutar la migración y los tests SQL en una transacción revertida; después `supabase db push --dry-run` y, con autorización, aplicarla.
3. Publicar la app. Una versión anterior sigue funcionando porque ninguna tabla existente cambia.
4. Rollback: revertir la app. Las tablas nuevas pueden quedarse sin uso; si hay que retirarlas, se hace con una migración nueva y después de revisar si contienen datos.
