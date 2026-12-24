# Tasks

## 1. Base de datos

- [ ] 1.1 Escribir `supabase/tests/incidents.sql` con fixtures revertidas para dos escuelas, un tutor, una cuenta sin escuela y alumnos activos e inactivos; cubrir guardado con uno y tres alumnos, reintento idéntico y tardío, mismo ID con otro contenido, alumno repetido, inactivo o de otra escuela, tipo inválido, fechas inválidas y citatorio incompleto; verificar que falla contra el schema actual porque los objetos no existen
- [ ] 1.2 Agregar a esa suite el aislamiento: otra escuela, tutor de un involucrado, cuenta sin escuela y anónimo no leen ninguna de las tres tablas ni ejecutan la función sobre una escuela ajena, y una cuenta escolar no puede insertar, modificar ni borrar directamente; verificar que falla por el mismo motivo
- [ ] 1.3 Crear la migración `supabase/migrations/<timestamp>_incident_summons.sql` con `incidents`, `incident_students`, `summonses`, sus FK por escuela, índices, RLS, permisos y `report_incident`; verificar que 1.1 y 1.2 pasan con la migración dentro de una transacción revertida, tras confirmar con el responsable el proyecto destino
- [ ] 1.4 Aplicar la migración con autorización expresa, después de un `--dry-run`; verificar que pasan `incidents.sql`, `attendance.sql`, `register_student.sql` y `school_access_tutors.sql`, y documentar el schema en `docs/architecture.md`

## 2. Servicios del cliente

- [ ] 2.1 Mover los helpers de zona horaria de `attendance-history.ts` a `src/services/school-time.ts` y agregar la conversión de hora de la escuela a instante; verificar con `tests/school-time.test.mjs`, incluido un teléfono en otra zona, y que `tests/attendance-history.test.mjs` pasa sin cambios
- [ ] 2.2 Crear `src/services/incident-report.ts` con la validación del borrador, los tipos, el contenido común o por alumno y la llamada a `report_incident`; verificar con `tests/incident-report.test.mjs` cada dato faltante, el alumno repetido, la personalización de uno sin afectar a otros y que la descripción nunca llega al mensaje
- [ ] 2.3 Agregar el store en memoria con borrador, envío, reintento con el mismo UUID y vaciado al cerrar sesión; verificar en el mismo test la respuesta perdida, el doble envío, el rechazo definitivo frente al resultado incierto y que no usa almacenamiento ni logs
- [ ] 2.4 Crear `src/services/incident-history.ts` con lista paginada, filtro por alumno, detalle y consulta de involucrados sin tutores; verificar con `tests/incident-history.test.mjs` respuestas inválidas, vacío frente a error, paginación y que «no comprobable» no se convierte en «sin tutores»

## 3. Registro desde la app

- [ ] 3.1 Extraer el buscador de `manual-search-modal.tsx` a un componente compartido; verificar que `tests/student-search.test.mjs` y `tests/scan-screen.test.mjs` pasan y que el registro manual conserva sus textos y comportamiento
- [ ] 3.2 Agregar la pestaña Incidentes y el `Stack` de `src/app/incidents/`; verificar con `pnpm exec tsc --noEmit` y comprobando que al entrar se libera la lectura NFC y al volver al escaneo se recupera
- [ ] 3.3 Construir el paso 1 (tipo, descripción, fecha y hora, quién reporta y selección de alumnos sin destacar a ninguno); verificar que indica cada dato faltante y que el selector de fecha abre en Android, o recompilar el build si no lo incluye
- [ ] 3.4 Construir el paso 2 (mismo citatorio o uno por alumno) y el paso 3 (revisión, recordatorio de privacidad y aviso de alumnos sin tutores); verificar que se puede volver a corregir sin perder lo escrito
- [ ] 3.5 Mostrar guardando, sin confirmar con reintento, rechazado y guardado, con la aclaración de que los tutores aún no reciben avisos; verificar con un test que los textos no dicen «enviado», «recibido» ni «leído»
- [ ] 3.6 Avisar en el menú de sesión si hay un incidente sin confirmar antes de cerrar; verificar en `tests/session-menu.test.mjs` que cancelar lo conserva, aceptar lo descarta y las asistencias pendientes no se tocan

## 4. Consulta desde la app

- [ ] 4.1 Construir la lista con tipo, fecha e involucrados, carga de más resultados y estados vacío y de error; verificar que un incidente recién guardado aparece al volver
- [ ] 4.2 Agregar el filtro por alumno con el buscador compartido; verificar contra Supabase que un incidente con tres alumnos aparece al filtrar por cada uno y muestra a los tres
- [ ] 4.3 Construir el detalle con los datos del incidente, «reportado por» como dato informado y el citatorio de cada alumno; verificar que las fechas coinciden con las elegidas en hora de la escuela

## 5. Comprobación integral

- [ ] 5.1 Ejecutar `pnpm lint`, `pnpm exec tsc --noEmit` y `node --test tests/*.test.mjs`; reportar aparte el fallo de lint preexistente en `src/hooks/use-color-scheme.web.ts:11`
- [ ] 5.2 Pedir una verificación independiente de solo lectura de los permisos y la función, por tratarse de datos sensibles; verificar que no quedan blockers abiertos
- [ ] 5.3 Probar en un Android con datos ficticios: tres alumnos con el mismo citatorio, tres con citatorios distintos, guardado sin conexión con reintento y cierre de sesión con un borrador; registrar el resultado en `docs/bitacora.md` y señalar lo que no se pueda comprobar
- [ ] 5.4 Actualizar los bloques 12 y 13 de `docs/roadmap.md` y el estado de la decisión 004 según la evidencia; verificar revisando el diff y los enlaces

## Workflow follow-up

- Archivar el change y sincronizar las specs cuando el responsable lo apruebe.
