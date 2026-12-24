# 004. Incidentes y citatorios separados

- **Estado:** aceptada, sin implementar (23 de diciembre de 2026).
- **Relacionadas:** [001. Identidad, accesos y tutores](001-identidad-accesos-tutores.md) y decisiones D1, D3 y D8 del [roadmap](../roadmap.md).

## Contexto

La escuela necesita registrar incidentes con detalle y citar a los tutores. Un incidente de violencia puede involucrar a varios alumnos, y revelar la identidad de otro menor puede provocar represalias.

El responsable del producto decidió que el tutor ve **solo lo relativo a su hijo, sin identificar a los demás**.

## Decisión

El incidente y el citatorio son **registros distintos**, no dos vistas del mismo registro.

| | Incidente | Citatorio |
|---|---|---|
| **Propósito** | Registro interno de la escuela | Comunicación dirigida a los tutores |
| **Contenido** | Qué ocurrió, con el detalle necesario | Motivo, fecha, hora y lugar |
| **Lo lee el personal de la escuela** | Sí | Sí |
| **Lo lee el tutor** | Nunca | Solo si es de su hijo |
| **Alumnos** | Uno o varios, todos involucrados por igual | Uno solo |
| **Relación** | Origina un citatorio por cada alumno involucrado | Puede existir sin incidente |

### Incidentes con varios alumnos

Si una pelea involucra a tres alumnos, se guarda **un solo incidente con los tres** y se genera un citatorio para los tutores de cada uno.

- Ningún alumno es el principal y el orden de selección no tiene significado. El incidente aparece en el historial de los tres.
- Los destinatarios se obtienen de la lista de involucrados: se cita a los tutores de todos.
- El mensaje puede ser el mismo para todos o distinto por alumno. Aunque el texto sea igual, cada alumno tiene su propio citatorio; así un tutor nunca lee una lista de destinatarios.

### Reglas que debe cumplir la implementación

1. Ninguna política concede a los tutores lectura sobre los incidentes.
2. El citatorio no copia automáticamente la descripción del incidente. El personal redacta el motivo y lo revisa antes de enviarlo.
3. Los permisos se aplican en la base mediante RLS, no ocultando campos en la app.
4. Cada registro guarda la cuenta que lo creó. Con una sola cuenta por escuela, esto identifica a la escuela, no a la persona.
5. El citatorio que recibe el tutor no expone a los demás involucrados ni a otros destinatarios.
6. Los tests automatizados comprueban que un tutor no puede leer incidentes ni citatorios de otros alumnos, y que una escuela no accede a los de otra.

## Por qué no un solo registro

RLS filtra filas, no columnas. El personal y los tutores usan el mismo rol de base de datos (`authenticated`), así que los permisos por columna tampoco los distinguen. Si el tutor pudiera leer la fila de un incidente, podría obtener también su detalle interno, aunque la app no lo mostrara.

## Alternativas descartadas

- **Un solo registro y ocultar campos en la app:** la protección dependería del cliente y se podría evitar consultando la API.
- **Un solo registro con una vista o función filtrada para tutores:** es viable, pero cada campo nuevo obligaría a recordar si debe excluirse. Un olvido expondría datos de un menor.
- **Un incidente por alumno:** repetiría la descripción del mismo hecho y las copias podrían contradecirse.
- **Un solo citatorio compartido por varios alumnos:** obligaría a filtrar destinatarios al leerlo y no permitiría mensajes distintos.

## Límites conocidos

- El sistema no puede impedir que alguien escriba el nombre de otro alumno en el motivo. La revisión previa al envío lo mitiga; conviene mostrar ahí un aviso, sobre todo cuando el mismo mensaje se envía a varios tutores.
- Una persona puede ser personal y tutor a la vez (decisión 001). En ese caso, puede leer los incidentes de la escuela por su acceso escolar, aunque involucren a su hijo.

## Pendiente de definir

- Qué ocurre si un alumno involucrado no tiene tutores vinculados.
- Cómo se corrige un incidente sin perder su historial.
- Cuánto tiempo se conservan los datos (bloque 15 del roadmap).
