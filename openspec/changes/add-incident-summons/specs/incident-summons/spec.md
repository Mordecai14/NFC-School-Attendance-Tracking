# Spec Delta

## Purpose

Permite que la escuela prepare un citatorio para los tutores de cada alumno involucrado en un incidente, con contenido común o individual y sin exponer información de otros alumnos.

## ADDED Requirements

### Requirement: Un citatorio por alumno involucrado
El sistema SHALL crear exactamente un citatorio por cada alumno involucrado al guardar un incidente, en la misma operación, y SHALL NOT permitir que se excluya a un involucrado.

#### Scenario: Incidente con tres alumnos
- **WHEN** se guarda un incidente con tres alumnos
- **THEN** existen tres citatorios, uno por alumno, dirigidos a los tutores de cada uno

#### Scenario: Falta el citatorio de un involucrado
- **WHEN** la solicitud no incluye el citatorio de alguno de los involucrados
- **THEN** el backend la rechaza y no guarda el incidente ni los demás citatorios

#### Scenario: Fallo parcial
- **WHEN** uno de los citatorios no se puede guardar
- **THEN** no queda guardado el incidente ni ningún citatorio

### Requirement: Contenido del citatorio
El sistema SHALL exigir en cada citatorio un mensaje, un lugar y una fecha y hora posteriores al momento de guardarlo, interpretadas en la zona horaria de la escuela.

#### Scenario: Citatorio completo
- **WHEN** el personal escribe el mensaje y elige lugar, fecha y hora futuras
- **THEN** el citatorio se guarda y su detalle muestra esos mismos datos

#### Scenario: Cita en el pasado
- **WHEN** la fecha y hora de la cita ya pasaron
- **THEN** no se guarda nada y la app indica que la cita debe ser futura

#### Scenario: Teléfono en otra zona horaria
- **WHEN** el teléfono está configurado en una zona distinta y el personal elige las 10:00
- **THEN** la cita queda a las 10:00 de la escuela

### Requirement: Contenido común o individual
El sistema SHALL permitir usar el mismo citatorio para todos los involucrados o personalizar el mensaje, la fecha, la hora y el lugar de cada alumno.

#### Scenario: Mismo citatorio para todos
- **WHEN** el personal elige usar el mismo contenido
- **THEN** lo escribe una vez y cada alumno recibe su propio citatorio con ese contenido

#### Scenario: Citatorio distinto por alumno
- **WHEN** el personal elige personalizar por alumno
- **THEN** puede cambiar el contenido de uno sin afectar a los demás, por ejemplo para citar a cada familia a una hora distinta

### Requirement: Mensaje independiente del incidente
El sistema SHALL NOT copiar la descripción interna del incidente en el mensaje del citatorio.

#### Scenario: Preparación del citatorio
- **WHEN** el personal pasa de describir el incidente a preparar el citatorio
- **THEN** el mensaje aparece vacío y la descripción interna no se usa como sugerencia

### Requirement: Revisión antes de guardar
El sistema SHALL mostrar los alumnos, el contenido de cada citatorio y un recordatorio de no identificar a otros alumnos antes de permitir el guardado.

#### Scenario: Revisión con varios alumnos
- **WHEN** el personal termina de preparar los citatorios
- **THEN** ve qué contenido corresponde a cada alumno y el recordatorio, y puede volver a corregir sin perder lo escrito

### Requirement: Aviso de alumno sin tutores
El sistema SHALL indicar en la revisión qué involucrados no tienen tutores vinculados, sin impedir que el incidente se guarde.

#### Scenario: Involucrado sin tutores
- **WHEN** un alumno involucrado no tiene ningún tutor vinculado
- **THEN** la revisión advierte que nadie podrá recibir su citatorio en la app y que hay que avisar por otro medio

#### Scenario: Vínculos no comprobables
- **WHEN** no se puede consultar si hay tutores vinculados
- **THEN** la app indica que no pudo comprobarlo, sin afirmar que los hay o que faltan

### Requirement: Estado de entrega honesto
El sistema SHALL mostrar los citatorios como guardados y SHALL NOT indicar que fueron enviados, recibidos o leídos mientras no exista la entrega a los tutores.

#### Scenario: Confirmación del guardado
- **WHEN** el incidente y sus citatorios se guardan
- **THEN** la app confirma cuántos citatorios quedaron guardados y aclara que los tutores todavía no reciben avisos

### Requirement: Aislamiento de los citatorios
El sistema SHALL limitar en la base la lectura de los citatorios al personal con acceso a la escuela correspondiente, y SHALL impedir que la app los cree fuera de un incidente, los modifique o los borre.

#### Scenario: Personal de otra escuela
- **WHEN** una cuenta de otra escuela consulta los citatorios
- **THEN** no obtiene ningún registro

#### Scenario: Tutor antes de la fase 2
- **WHEN** un tutor sin acceso escolar consulta los citatorios
- **THEN** no obtiene ningún registro, porque la lectura para tutores aún no está habilitada

#### Scenario: Escritura directa
- **WHEN** una cuenta escolar intenta crear, modificar o borrar un citatorio directamente
- **THEN** la base rechaza la operación
