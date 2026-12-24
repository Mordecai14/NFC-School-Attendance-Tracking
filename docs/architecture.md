# Arquitectura

## Estado actual

El proyecto actualmente es **una sola aplicación**, la de escuelas, construida con React Native, Expo y TypeScript. Cubre el inicio de sesión del personal, el alta de alumnos y el registro de entradas y salidas con conexión.

Los incidentes, los citatorios, las notificaciones y la app para papás **todavía no existen** en el código ni en el schema. Lo previsto está en [Dirección planeada](#dirección-planeada).

La CLI de Supabase está vinculada al proyecto de desarrollo confirmado en la nube, sin Docker ni stack local. La base ya tenía tablas escolares y RLS antes de vincularla; una migración incremental corrigió permisos de perfil y restricciones de pulseras. La app consulta al alumno por el UID de su pulsera mediante `student_by_bracelet`, que exige una sesión con acceso escolar.

El personal inicia sesión con email y contraseña en una pantalla de login (spec `staff-authentication` de OpenSpec, change `add-supabase-login`): la sesión se restaura al reabrir la app, el access token se renueva con el refresh token y se puede cerrar sesión desde el menú de la pantalla de escaneo. Se retiró el login automático de desarrollo y sus variables `NFC_DEV_*`. Falta documentar la evidencia de la validación en dispositivo. El avance general está en el [roadmap](roadmap.md).

La lectura NFC en Android está implementada y validada con pulseras reales. La [bitácora](bitacora.md) conserva la evidencia y sus límites.

Todavía no se ha implementado una capa de persistencia offline. Existe una protección parcial: la app conserva en el dispositivo un solo registro de asistencia y un solo alta de alumno pendientes, con reintento manual.

## Schema actual de Supabase

Modelo de identidad y accesos de la migración `20261110040000_separate_school_access_tutors.sql`, aplicada en el proyecto de desarrollo confirmado el 10 de noviembre de 2026, con los cambios de asistencia posteriores. Se validaron la preservación de datos y los permisos mediante tests SQL antes y después de aplicarla. Que el modelo admita tutores no significa que exista su app ni que todas las políticas del sistema estén validadas. Esta sección no contiene registros ni credenciales.

### Tablas y relaciones

Todas las tablas siguientes están en `public`. Los campos `id` son UUID; salvo `profiles.id`, se generan por defecto. Las tablas de relaciones usan una PK compuesta, sin `id` adicional. `created_at`, donde existe, tiene por defecto la hora de inserción; las tablas con `updated_at` lo actualizan mediante un trigger.

| Tabla | Contenido y relaciones | Campos adicionales |
|---|---|---|
| `schools` | Escuela; `id` es la PK y `slug` es único. | `name`, `slug`, `timezone` (obligatoria, por defecto `America/Mexico_City`; define el día escolar), `created_at`, `updated_at`. |
| `profiles` | Identidad común; `id` referencia `auth.users.id`. No contiene escuela ni rol exclusivo. | `full_name`, `created_at`, `updated_at`. |
| `school_access` | Acceso del personal; PK (`profile_id`, `school_id`), con FK a `profiles` y `schools`. Una identidad puede tener varios accesos. | Sin datos de identidad duplicados. |
| `student_tutors` | Vínculos familiares; PK (`student_id`, `tutor_id`), con FK a `students` y `profiles`. Permite varios tutores por alumno y alumnos de distintas escuelas por tutor. | Sin escuela propia: se deriva del alumno. |
| `students` | Alumno; `school_id` es obligatorio y referencia `schools`. Los tutores se relacionan mediante `student_tutors`. | `first_name`, `last_name`, `grade`, `group_name`, `student_number`, `active`, `created_at`, `updated_at`. Los tres campos de grado, grupo y número son opcionales. |
| `bracelets` | Pulsera; `school_id` es obligatorio y `student_id` es opcional. Una FK compuesta exige que el alumno asignado pertenezca a la misma escuela. | `uid` único, `active`, `assigned_at` opcional, `created_at`, `updated_at`. |
| `devices` | Dispositivo asociado a una escuela mediante `school_id`. | `name`, `platform`, `device_identifier` opcional, `active`, `created_at`, `updated_at`. La pareja `school_id`/`device_identifier` es única cuando se informa el identificador. |
| `attendance` | Evento con `school_id` y `student_id` obligatorios. `bracelet_id` y `device_id` son opcionales en la tabla, pero un trigger exige el dispositivo siempre y la pulsera cuando el origen es `bracelet`. Cada uno referencia su tabla correspondiente con FK compuestas por escuela. | `type` (`entry` o `exit`), `occurred_at`, `confirmed_repeat` (excepción confirmada de la regla diaria), `source` (`bracelet` o `manual`; un evento manual no tiene pulsera), `created_at`. |

`active` es obligatorio y por defecto es `true` en alumnos, pulseras y dispositivos. El índice parcial de `bracelets` permite varias pulseras históricas para un alumno, pero solo una activa asignada. La unicidad del UID se aplica también a las históricas.

### Acceso y límites conocidos

- Las ocho tablas tienen RLS habilitado. Los helpers privados `has_school_access`, `is_student_tutor` y `can_view_profile` comprueban vínculos de la identidad autenticada, sin aceptar una identidad arbitraria del cliente. El personal accede a sus escuelas; los tutores solo leen alumnos y asistencias vinculados. Tener ambos vínculos no concede escritura escolar sobre los hijos de otra escuela.
- **Consulta por pulsera:** `student_by_bracelet` usa los permisos de quien la llama y RLS; exige acceso escolar y solo devuelve alumnos y pulseras activos. La migración `20261110060000_authenticated_student_lookup.sql` la introdujo y eliminó la consulta anónima temporal `development_student_by_bracelet`.
- **Alta de alumnos:** `register_student` comprueba el acceso a la escuela y guarda alumno, pulsera y recibo en una sola transacción, con reintentos idempotentes. `bracelet_exists` informa al personal si un UID ya está registrado en cualquier escuela, sin revelar de quién es.
- La actualización propia de `profiles` sigue limitada a `full_name`. La escuela no puede editar el perfil compartido de un tutor. El personal puede leer perfiles de colegas de sus escuelas y tutores de sus alumnos; el tutor solo lee su propio perfil.
- `school_access` y `student_tutors` se administran mediante operaciones privilegiadas; el cliente no puede insertar, actualizar ni borrar vínculos. Esto evita autoasignarse acceso escolar o vincularse con otros alumnos. La administración de vínculos en UI no forma parte de este incremento.
- `supabase/tests/school_bracelets.sql` comprueba, con fixtures revertidas, el aislamiento de lectura de alumnos y pulseras entre dos escuelas, el usuario sin escuela, la ausencia del permiso de lectura anónima, los cambios de perfil y las restricciones de pulseras. No cubre todas las políticas ni los demás recursos.
- `supabase/tests/authenticated_student_lookup.sql` comprueba el aislamiento entre escuelas, el rechazo de tutores sin acceso escolar y de cuentas sin asignación, las pulseras y alumnos inactivos, y que la consulta anónima ya no exista.
- `supabase/tests/school_access_tutors.sql` comprueba tutores compartidos entre escuelas, varios tutores por alumno, identidad simultáneamente escolar y tutor, aislamiento de lectura y escritura, perfiles compartidos y prevención de autoasignación. `school_access_migration.sql` comparó filas y vínculos durante esa migración; ya no pasa contra el schema actual porque consulta elementos retirados.
- `supabase/tests/school_access_independent.sql` conserva los probes adicionales de rechazo de escrituras y hashes de datos invariantes. Por instrucción del responsable, la aplicación y los cuatro conjuntos de tests SQL se ejecutaron desde la sesión principal autorizada. No se presenta esta validación como ejecución de un verificador independiente.
- La migración traslada los accesos `role = 'school'` y todos los `students.tutor_id` existentes antes de retirar esas columnas. El enum anterior permanece sin usarse como fuente de autorización. La [decisión arquitectónica](decisions/001-identidad-accesos-tutores.md) explica el alcance y la recuperación.
- La integridad de `attendance` se resolvió en `20261110070000_record_attendance.sql`: FK compuestas que fuerzan la misma escuela, `ON DELETE RESTRICT` para preservar el historial y un trigger que rechaza `UPDATE` y `DELETE`.
- **Regla de asistencia diaria** (`20261112080000_daily_attendance_rule.sql`, [decisión 002](decisions/002-regla-asistencia-diaria.md)): el trigger `attendance_validate_rule` compara cada evento nuevo con el último del alumno en su día local y rechaza duplicados (`AT001`) o exige confirmación (`AT002`). `record_attendance` recibe `event_confirmed` y un `event_id` ya guardado devuelve su recibo sin reevaluar la regla. Un advisory lock por alumno y día serializa la concurrencia. `supabase/tests/attendance.sql` cubre las reglas, la zona horaria, la idempotencia y los `insert` directos.
- **Registro manual** (`20261112090000_manual_attendance.sql`, [decisión 003](decisions/003-registro-manual-asistencia.md)): `attendance.source` distingue los eventos de pulsera de los manuales. Para el origen `manual`, `attendance_validate_insert` no exige pulsera (la restricción `attendance_manual_without_bracelet` obliga a que sea nula) pero sí un alumno y un dispositivo activos de la misma escuela; para `bracelet` la validación no cambió. `record_attendance` recibe `event_source` y lo incluye en la comparación de payload. La búsqueda del alumno corre en el cliente sobre la lista de alumnos activos (tolerante a errores de escritura, con tope de 5.000).
- El schema remoto preexistía a las migraciones del repositorio. La migración actual es **incremental**, no un baseline reproducible desde una base vacía. Falta versionar una referencia inicial revisada sin reemplazar datos ni alterar por rutina el historial remoto.

El acceso escolar autentica al personal y deriva la escuela de la identidad verificada en la base (`school_access`), no de filtros de interfaz ni de `user_metadata`. El alta de cuentas es administrativa, sin signup público. La app guarda en Expo SecureStore el refresh token, el `userId` y el correo de la cuenta autenticada, que la pantalla de escaneo muestra para identificar la sesión; el access token vive en memoria. Las sesiones guardadas antes de conservar el correo siguen siendo válidas, pero no pueden mostrarlo. Si la renovación falla por falta de red la sesión se conserva; solo un rechazo de Supabase la cierra. Cerrar sesión no toca las asistencias pendientes del dispositivo. La clave service-role no debe estar en la app.

Por decisión de producto se empieza con **una cuenta por escuela**; las cuentas de maestros llegarán más adelante. `school_access` ya admite varias cuentas por escuela, pero no distingue roles.

El modelo permite tutores compartibles entre escuelas, con acceso escolar a los vínculos filtrado por la escuela del alumno. Esto no implementa una app de tutores. Se configuraron contraseñas para las seis identidades de prueba y se verificó el login de la cuenta escolar original; no se debe asumir que los cuatro fixtures, sin correo confirmado ni identidades de proveedor, puedan iniciar sesión. La recuperación de contraseña sigue pendiente.

## Dirección planeada

Nada de esta sección está implementado. El orden y los estados están en el [roadmap](roadmap.md).

```mermaid
flowchart LR
    subgraph Escuela["App para escuelas"]
        I["Incidente"]
        C["Citatorio"]
        E["Entrada o salida"]
    end
    subgraph Nube["Supabase"]
        DI["Incidentes"]
        DC["Citatorios"]
        DA["Asistencias"]
    end
    subgraph Papas["App para papás"]
        VC["Citatorios y recordatorios"]
        VA["Entradas y salidas"]
        CAL["Calendario del teléfono"]
    end
    I --> DI
    C --> DC
    E --> DA
    DC -->|"notificación"| VC
    DA --> VA
    VC --> CAL
```

Los incidentes no tienen ningún camino hacia la app para papás.

| Tema | Dirección | Estado de la decisión |
|---|---|---|
| **Incidentes y citatorios** | Registros separados; el tutor nunca lee el incidente | Aceptada: [004](decisions/004-incidentes-y-citatorios-separados.md) |
| **Acceso de tutores** | Partir de `profiles` y `student_tutors`, que ya limitan la lectura a los hijos vinculados | Modelo aceptado: [001](decisions/001-identidad-accesos-tutores.md); falta definir cómo se crea el vínculo (D4) |
| **Organización de las dos apps** | Compartir base de datos y reglas de acceso | Pendiente: cómo se organiza el código |
| **Notificaciones** | Enviarlas desde un componente de servidor, sin credenciales de envío en la app | Pendiente: servicio y plataformas (D5) |
| **Asistencia offline** | Cola local persistente y sincronización con Supabase | Requisito vigente, pospuesto (D7) |

## Prioridades arquitectónicas

1. Protección de los datos de menores, sobre todo los de incidentes.
2. Entrega confiable de los citatorios al tutor correcto.
3. Confiabilidad del registro de asistencias, también sin conexión.
4. Arquitectura simple.
5. Límites claros entre dominios y responsabilidades.
6. Lógica de negocio fácil de probar.

## Restricciones

No introducir servicios backend ni infraestructura de forma prematura. El envío de notificaciones necesitará un componente mínimo de servidor; se decidirá antes de la fase 2 y no justifica una API propia.

Para nuevos datos de desarrollo usar únicamente datos ficticios; la naturaleza de los registros que ya existían no se ha comprobado. La elección de Supabase en la nube no reemplaza la persistencia local futura de asistencias en el dispositivo; son responsabilidades distintas.
