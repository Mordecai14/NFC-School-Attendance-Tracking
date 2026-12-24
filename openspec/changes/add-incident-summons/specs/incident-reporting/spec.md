# Spec Delta

## Purpose

Permite que el personal escolar deje constancia de incidentes con uno o varios alumnos involucrados y los consulte después, manteniendo esa información dentro de su escuela y fuera del alcance de los tutores.

## ADDED Requirements

### Requirement: Registro de un incidente
El sistema SHALL permitir que el personal con acceso escolar registre un incidente con tipo, descripción, fecha y hora en que ocurrió y al menos un alumno activo de su escuela.

#### Scenario: Incidente con un alumno
- **WHEN** el personal completa los datos, selecciona a un alumno y confirma
- **THEN** el incidente queda guardado en su escuela con ese alumno como involucrado

#### Scenario: Datos incompletos
- **WHEN** falta el tipo, la descripción, la fecha y hora o no hay ningún alumno seleccionado
- **THEN** la app no guarda nada e indica qué falta

#### Scenario: Fecha futura
- **WHEN** la fecha y hora del incidente son posteriores al momento actual
- **THEN** el incidente se rechaza y la app indica que la fecha no es válida

#### Scenario: Alumno de otra escuela o inactivo
- **WHEN** la solicitud incluye a un alumno inactivo o de otra escuela
- **THEN** el backend rechaza la solicitud completa y no guarda ninguna parte

### Requirement: Tipo de incidente
El sistema SHALL exigir exactamente un tipo por incidente: violencia física, bullying o acoso, médico u otro.

#### Scenario: Selección del tipo
- **WHEN** el personal registra un incidente
- **THEN** puede elegir uno de los cuatro tipos y el elegido se muestra después en la lista y en el detalle

#### Scenario: Tipo desconocido
- **WHEN** la solicitud contiene un tipo que no pertenece a la lista
- **THEN** el backend la rechaza sin guardar nada

### Requirement: Varios alumnos involucrados por igual
El sistema SHALL guardar un solo incidente aunque involucre a varios alumnos, y SHALL tratar a todos como involucrados sin distinguir uno principal ni dar significado al orden de selección.

#### Scenario: Pelea entre tres alumnos
- **WHEN** el personal selecciona a tres alumnos y guarda
- **THEN** existe un único incidente con los tres como involucrados

#### Scenario: Orden de selección distinto
- **WHEN** los mismos alumnos se seleccionan en otro orden
- **THEN** el incidente resultante es equivalente y ninguno aparece destacado como principal

#### Scenario: Alumno repetido
- **WHEN** se intenta seleccionar a un alumno que ya está en la lista
- **THEN** la lista lo conserva una sola vez

### Requirement: Autoría del registro
El sistema SHALL guardar la cuenta autenticada que registró el incidente, obtenida de la identidad verificada, y SHALL permitir anotar opcionalmente el nombre de quien reporta como dato informativo.

#### Scenario: Cuenta de la escuela
- **WHEN** se guarda un incidente
- **THEN** queda asociado a la cuenta autenticada, sin que la app pueda indicar una distinta

#### Scenario: Nombre de quien reporta
- **WHEN** el personal escribe el nombre de quien reporta
- **THEN** el detalle lo muestra como dato informado, no como identidad verificada

### Requirement: Guardado sin duplicados
El sistema SHALL guardar una sola vez cada incidente aunque la solicitud se repita, y SHALL conservar el contenido mientras la app siga abierta hasta conocer el resultado.

#### Scenario: Respuesta perdida
- **WHEN** el incidente se guarda pero la respuesta no llega y el personal reintenta
- **THEN** la app confirma el incidente ya guardado, sin crear otro ni repetir citatorios

#### Scenario: Sin conexión
- **WHEN** no hay conexión al guardar
- **THEN** la app indica que el incidente no está confirmado, conserva lo escrito y permite reintentar

#### Scenario: Doble envío
- **WHEN** el personal pulsa guardar mientras hay un guardado en curso
- **THEN** la app no envía una segunda solicitud

#### Scenario: Mismo identificador con otro contenido
- **WHEN** llega una solicitud con el identificador de un incidente guardado y contenido diferente
- **THEN** el backend la rechaza y el incidente original no cambia

### Requirement: Datos sensibles en el dispositivo
El sistema SHALL NOT escribir en el almacenamiento del dispositivo ni en logs el contenido de los incidentes, y SHALL descartar de la memoria lo no guardado al terminar la sesión.

#### Scenario: Cierre de sesión con un incidente sin confirmar
- **WHEN** el personal cierra sesión con un incidente a medio escribir o sin confirmar
- **THEN** la app avisa que se perderá y, si acepta, la siguiente sesión no puede verlo

#### Scenario: App cerrada antes de confirmar
- **WHEN** la app se cierra sin haber recibido la confirmación
- **THEN** el contenido no queda en el dispositivo y el personal puede consultar la lista para saber si se guardó

### Requirement: Consulta de incidentes
El sistema SHALL permitir que el personal consulte los incidentes de su escuela del más reciente al más antiguo, los filtre por alumno y abra su detalle.

#### Scenario: Lista reciente
- **WHEN** el personal abre la sección Incidentes
- **THEN** ve los incidentes de su escuela con tipo, fecha y alumnos involucrados

#### Scenario: Historial desde cualquier involucrado
- **WHEN** el personal filtra por cualquiera de los tres alumnos de un mismo incidente
- **THEN** ese incidente aparece en los tres casos, con todos sus involucrados

#### Scenario: Sin incidentes o sin conexión
- **WHEN** no hay incidentes o la consulta falla
- **THEN** la app distingue «sin incidentes» de «no se pudo cargar» y en el segundo caso permite reintentar

### Requirement: Aislamiento de los incidentes
El sistema SHALL limitar en la base la lectura y el registro de incidentes al personal con acceso a la escuela correspondiente, y SHALL NOT conceder a los tutores ninguna lectura sobre ellos.

#### Scenario: Personal de otra escuela
- **WHEN** una cuenta de otra escuela consulta incidentes o intenta registrar uno en una escuela ajena
- **THEN** no obtiene ningún registro y la escritura se rechaza

#### Scenario: Tutor de un alumno involucrado
- **WHEN** un tutor sin acceso escolar consulta los incidentes o la lista de involucrados
- **THEN** no obtiene ningún registro, aunque su hijo esté involucrado

#### Scenario: Acceso anónimo
- **WHEN** se consulta o registra sin una sesión válida
- **THEN** la solicitud se rechaza

### Requirement: Incidentes conservados
El sistema SHALL impedir que la app modifique o borre incidentes guardados y sus alumnos involucrados.

#### Scenario: Intento de modificación
- **WHEN** una cuenta escolar intenta modificar o borrar un incidente o a sus involucrados
- **THEN** la base rechaza la operación y el registro no cambia
