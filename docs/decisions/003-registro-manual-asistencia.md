# 003. Registro manual de asistencia

- **Estado:** aceptada y aplicada en el proyecto de desarrollo (12 de noviembre de 2026).
- **Migración:** `supabase/migrations/20261112090000_manual_attendance.sql`.
- **Relacionada:** [002. Regla de asistencia diaria](002-regla-asistencia-diaria.md).

## Contexto

Si la lectura NFC falla (pulsera dañada, olvidada o que no responde, o NFC del teléfono con problemas), el maestro no podía registrar al alumno. La asistencia no debe quedar sin registrar por un fallo del hardware.

El alta de alumnos y pulseras ya existe en la pestaña Registro y no cambia. Esta decisión solo cubre registrar una **entrada o salida** de un alumno que ya existe, sin usar su pulsera.

## Decisión

### Registro manual como origen explícito

- Se agrega `attendance.source` (`bracelet` por defecto, o `manual`). Un evento manual **no tiene pulsera**: la restricción `attendance_manual_without_bracelet` obliga a `bracelet_id` nulo cuando el origen es manual.
- Se eligió un origen explícito en lugar de aceptar eventos sin pulsera de forma implícita: así un evento incompleto de pulsera sigue rechazándose y los eventos manuales quedan identificables para auditoría.
- Solo se registra la asistencia. No se vincula, reasigna ni modifica ninguna pulsera.

### Guardas

- `source = 'bracelet'`: la validación queda idéntica a la anterior (pulsera y dispositivo obligatorios, alumno, pulsera y dispositivo activos de la misma escuela).
- `source = 'manual'`: se exige un dispositivo activo y un alumno activo, ambos de la misma escuela del evento, y `bracelet_id` nulo. Es la única guarda relajada: no se comprueba pulsera.
- Un origen distinto de los dos valores se rechaza (`23514`).
- La regla de asistencia diaria (decisión 002) y la inmutabilidad no cambian: un movimiento manual cuenta como cualquier otro para el par entrada/salida del día, y requiere la misma confirmación para reingresos o salidas adicionales.

### Contrato de la RPC

`record_attendance` pasa a recibir `event_source text default 'bracelet'` (noveno parámetro) y se elimina la firma anterior para evitar sobrecargas ambiguas. El origen forma parte de la comparación de payload: reutilizar un `event_id` con otro origen se rechaza (`22023`). El cliente solo envía `event_source` cuando es `manual`, por lo que sigue siendo compatible con la firma previa.

### Flujo en la app

1. En la pantalla de escaneo, el botón **«¿La pulsera no responde? Registrar manualmente»** está siempre disponible cuando se puede escanear, también con NFC no disponible. Se usa el modo vigente (entrada o salida).
2. El maestro busca al alumno (ver más abajo) y lo elige.
3. Un **modal de confirmación muestra los datos del alumno** (nombre completo, grado, grupo y matrícula), el tipo de movimiento y que es manual y sin pulsera. Solo al pulsar **Aceptar** se registra; **Cancelar** (o el botón Atrás) no registra nada.
4. Después sigue el mismo flujo que un escaneo: aviso de duplicado, alerta de confirmación de la regla diaria, tarjeta del último registro y lista de lecturas recientes, donde el movimiento aparece etiquetado como «Manual».

### Búsqueda del alumno

Un campo principal y dos filtros opcionales:

- **Nombre o matrícula**, con un mínimo de 2 caracteres.
  - No distingue mayúsculas ni acentos. Todas las palabras escritas deben aparecer en nombre y apellidos, en cualquier orden y como fragmento (`luna val` encuentra a *Valentina Luna*).
  - **Tolera errores de escritura.** La normalización ignora la `h`, y trata `v`=`b`, `z`=`s`, `ce/ci`=`se/si`, `qu`/`c`=`k`, `ll`=`y` y letras dobles como una. Además se acepta una distancia de edición (inserciones, omisiones, sustituciones e intercambio de dos letras adyacentes) que depende de la longitud de la palabra escrita: 1 a 3 letras, solo coincidencia exacta o por inicio; 4 a 6 letras, un error; 7 o más, hasta dos. Se compara con la palabra completa y con su inicio, para que funcione mientras se escribe. Ejemplos: `juieta` → *Julieta*, `sofya` → *Sofía*, `joakin` → *Joaquín*, `jaun` → *Juan*, `mendosa` → *Mendoza*.
  - Una matrícula escrita exactamente va primero. **La matrícula nunca se busca de forma aproximada**: un error en un número identificaría a otro alumno.
  - Se ordena por menos errores y, a igualdad, por apellido; una coincidencia por inicio de palabra va antes que un fragmento a mitad de palabra (`ana` en *Ana* antes que en *Mariana*). Si hay más de 20 coincidencias, la lista indica «Mostrando 20 de N». Si ningún resultado es exacto, la lista lo indica («Coincidencias aproximadas: confirma que es el alumno correcto»).
- **Grado y grupo** como filtros opcionales (chips construidos con los valores existentes). La comparación ignora símbolos y espacios (`1°` = `1`).

Resultados: solo alumnos activos de la escuela, máximo 20, con nombre completo, grado, grupo y matrícula para distinguir homónimos. No se busca por UID de pulsera ni por tutor.

**Dónde se busca:** en el cliente, sobre la lista de alumnos activos descargada una vez al abrir la búsqueda (paginada de 1.000 en 1.000, con tope de 5.000). Si se supera el tope, falla de forma visible; nunca se muestra una lista incompleta. Se descartó una RPC con `unaccent`/`pg_trgm` por ahora: exige instalar extensiones y las funciones puras del cliente cubren una escuela típica. Si una escuela supera el tope, la búsqueda deberá migrar al servidor sin cambiar la interfaz.

## Supuestos

1. Un evento manual no identifica al maestro: la cuenta escolar es compartida, igual que en los eventos de pulsera. Tampoco se guarda el motivo del fallo.
2. La búsqueda necesita conexión la primera vez que se abre, igual que el registro (que necesita consultar el dispositivo). No añade capacidad offline.
3. La pantalla de Historial no muestra todavía el origen del evento.

## Alternativas descartadas

- **Vincular la pulsera leída al alumno al registrar:** modifica asignaciones (un alumno solo puede tener una pulsera activa) y es un cambio más delicado; queda como posible mejora aparte.
- **Eventos sin pulsera implícitos (solo `bracelet_id` nulo):** no distinguen un evento manual de un dato incompleto y obligarían a relajar la guarda para todos.
- **Búsqueda exacta:** un solo error de escritura devolvería «sin resultados» y empujaría al maestro a abandonar el registro.

## Consecuencias

- Una app anterior contra la base nueva sigue funcionando para pulseras; no puede crear eventos manuales.
- Los eventos manuales son un riesgo de uso indebido mayor que los de pulsera (no hay un objeto físico que lo respalde); por eso quedan marcados en la base y solo se pueden crear desde una cuenta con acceso a la escuela. Una auditoría por usuario o un motivo obligatorio serían requisitos nuevos.

## Pruebas

- `supabase/tests/attendance.sql`: evento manual válido sin pulsera; rechazo con pulsera, alumno inactivo, alumno o dispositivo de otra escuela, dispositivo inactivo o ausente y origen inválido; los eventos de pulsera siguen exigiendo pulsera; idempotencia y payload distinto por origen; interacción con la regla diaria (duplicado `AT001`, reingreso `AT002`); el historial no cambia al rechazarse un evento.
- `tests/student-search.test.mjs`: mayúsculas, acentos, orden de palabras, tolerancia a errores, umbrales por longitud, matrícula exacta, filtros, límite de 20, paginación y tope.
- `tests/attendance.test.mjs`, `tests/attendance-scanner.test.mjs` y `tests/scan-screen.test.mjs`: journal con origen manual y compatibilidad con journals anteriores, `registerManual`, botón siempre disponible, modal de confirmación (Aceptar y Cancelar) y etiqueta «Manual».
