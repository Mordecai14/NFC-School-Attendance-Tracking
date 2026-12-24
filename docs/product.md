# Producto

## Propósito

Plataforma de seguridad escolar para que las escuelas, sobre todo públicas, avisen y citen a madres, padres y tutores cuando ocurre un incidente con sus hijos.

El foco principal es la violencia y la prevención del bullying. También cubre incidentes médicos y de otro tipo. El registro de entradas y salidas con pulseras NFC complementa ese propósito.

El [roadmap](roadmap.md) indica qué está construido, qué sigue y qué decisiones están pendientes.

## Aplicaciones

| | App para escuelas | App para papás |
|---|---|---|
| **Usuarios** | Personal escolar | Madres, padres y tutores |
| **Permite** | Registrar incidentes, enviar citatorios y registrar entradas y salidas | Recibir citatorios y recordatorios, y consultar entradas y salidas de sus hijos |
| **Dispositivo** | Android con NFC para leer pulseras | Por definir |

La app para papás es de consulta: no registra asistencia, no crea incidentes ni modifica datos escolares.

## Flujos principales

### Incidente y citatorio

1. El personal registra un incidente, elige su tipo y selecciona a uno o varios alumnos.
2. Prepara el citatorio con motivo, fecha, hora y lugar. Puede usar el mismo mensaje para todos o uno distinto por alumno.
3. Se envía a los tutores de todos los alumnos involucrados, que reciben una notificación.
4. Cada tutor consulta en su app el citatorio de su hijo.
5. Puede agregar la cita a su calendario o crear un recordatorio.

**Ejemplo:** una pelea involucra a tres alumnos. La escuela registra un solo incidente, selecciona a los tres y se envía un citatorio a los tutores de cada uno. No importa a quién se seleccionó primero: los tres son involucrados por igual.

### Entrada y salida

1. El personal elige entrada o salida y escanea una pulsera NFC.
2. La aplicación identifica la pulsera y muestra el alumno asociado.
3. El movimiento se registra con confirmación visual, sonora y háptica.
4. Si el dispositivo está offline, el evento deberá sincronizarse posteriormente.
5. El tutor puede consultar el movimiento cuando llega al servidor.

## Alcance de la primera versión

**App para escuelas**

- registrar incidentes de violencia física, bullying o acoso, médicos o de otro tipo, con uno o varios alumnos;
- enviar citatorios a los tutores de todos los alumnos involucrados;
- registrar alumnos y asignarles una pulsera NFC;
- registrar entradas y salidas con NFC, o manualmente cuando falla la lectura;
- evitar escaneos duplicados accidentales y aplicar la regla de asistencia diaria;
- registrar asistencia sin conexión y sincronizarla cuando vuelva internet.

**App para papás**

- ver únicamente la información de los hijos vinculados;
- recibir citatorios y recordatorios como notificación;
- agregar citas al calendario y a recordatorios;
- consultar entradas y salidas.

## Cuentas y acceso

| Etapa | Cuentas de la escuela | Qué se puede saber |
|---|---|---|
| **Primero** | Una cuenta por escuela | Qué escuela realizó cada acción, no qué persona |
| **Más adelante** | La cuenta de la escuela y una por maestro | Qué maestro realizó cada acción |

Los tutores tienen su propio acceso y solo ven a sus hijos. Los alumnos no son usuarios autenticados de la aplicación.

## Regla de asistencia diaria

Cada alumno tiene **un solo par entrada/salida por día escolar**, definido por la fecha local en la zona horaria de la escuela. El servidor aplica la regla comparando el movimiento nuevo con el último del día:

- La primera entrada y la primera salida del día se registran sin preguntas.
- Repetir el mismo tipo de movimiento seguido (entrada tras entrada, salida tras salida) se rechaza como duplicado y no se guarda.
- Una **salida y un reingreso por motivos personales o ajenos** (por ejemplo, un tutor recoge al alumno para una cita médica y luego regresa) son válidos: el personal ve una alerta y debe aceptarla. Al aceptar se registra el movimiento adicional, marcado como excepción confirmada. Al cancelar no se guarda nada.
- Una salida sin entrada previa ese día se permite.

El motivo de la excepción no se registra. El detalle y las alternativas descartadas están en [la decisión 002](decisions/002-regla-asistencia-diaria.md).

## Registro manual cuando falla el NFC

Si la pulsera no se puede leer (dañada, olvidada, sin respuesta o NFC del teléfono con problemas), el maestro puede registrar la entrada o salida **manualmente** desde la pantalla de escaneo:

- Busca al alumno por nombre, apellido o matrícula, con filtros opcionales de grado y grupo. La búsqueda tolera errores de escritura (`juieta` encuentra a *Julieta*), pero la matrícula debe escribirse exacta.
- Un modal muestra los datos del alumno (nombre, grado, grupo, matrícula) y el movimiento que se va a registrar. Solo se registra al pulsar **Aceptar**.
- El movimiento queda marcado como manual y sin pulsera, y sigue la misma regla de asistencia diaria.
- Solo se registra la asistencia: no se asigna ni modifica ninguna pulsera.

El detalle está en [la decisión 003](decisions/003-registro-manual-asistencia.md).

## Modelo de dominio

- Un alumno pertenece a una escuela y puede tener varios tutores.
- Un tutor puede vincularse con varios alumnos, incluso de distintas escuelas.
- Una pulsera pertenece a un alumno y sirve para identificarlo.
- Un incidente tiene un tipo y uno o varios alumnos involucrados, sin uno principal.
- Un citatorio se dirige a los tutores de un solo alumno y puede originarse en un incidente. Un incidente con varios alumnos origina un citatorio por cada uno.

Los incidentes y citatorios todavía no existen en el schema; su detalle se definirá al implementarlos.

## Restricciones importantes del producto

- Los datos de incidentes son sensibles: cada escuela accede solo a los suyos y cada tutor solo a lo relativo a sus hijos.
- Si un incidente involucra a varios alumnos, el tutor no ve la identidad de los demás ([decisión 004](decisions/004-incidentes-y-citatorios-separados.md)).
- Una notificación puede tardar o no llegar. En una emergencia, la app no sustituye la llamada telefónica ni a los servicios de emergencia.
- No se usan datos reales de menores hasta definir privacidad y retención.
- Los eventos de asistencia son registros históricos y no deben sobrescribirse.
- El registro de asistencias debe funcionar sin conexión; la pérdida temporal de internet no debe impedirlo.
- La prevención de duplicados no debe depender exclusivamente del cliente.

## Fuera del alcance inicial

- cuentas individuales para maestros, previstas para más adelante;
- panel administrativo complejo;
- API backend propia;
- microservicios;
- Redis;
- Kubernetes;
- infraestructura compleja.
