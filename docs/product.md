# Producto

## Propósito

Aplicación móvil para registrar la asistencia de alumnos en una escuela mediante pulseras NFC.

La primera aplicación está destinada al personal de la escuela y será utilizada en un dispositivo Android capaz de leer etiquetas NFC.

## Flujo principal

1. El personal de la escuela escanea una pulsera NFC.
2. La aplicación identifica la pulsera.
3. Se muestra el alumno asociado.
4. El personal registra una entrada o salida.
5. La aplicación proporciona confirmación visual, sonora y háptica.
6. El evento se almacena.
7. Si el dispositivo está offline, el evento deberá sincronizarse posteriormente.

## Alcance del MVP

El MVP debe permitir:

- registrar alumnos;
- asignar una pulsera NFC a un alumno;
- leer pulseras NFC desde Android;
- registrar eventos de entrada;
- registrar eventos de salida;
- evitar escaneos duplicados accidentales y aplicar la regla de asistencia diaria;
- registrar entradas y salidas manualmente cuando falla la lectura NFC;
- operar sin conexión a Internet durante la jornada escolar;
- sincronizar automáticamente asistencias pendientes cuando vuelva la conexión.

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

Una pulsera pertenece a un alumno.

Un alumno no es un usuario autenticado de la aplicación.

La pulsera identifica al alumno, que pertenece a una escuela y puede tener varios tutores. Un tutor puede vincularse con varios alumnos. En el acceso escolar previsto, quien se autentica es el personal con una cuenta compartida por escuela, no el tutor ni el alumno. El [roadmap](roadmap.md) resume las capacidades y sus pendientes; el acceso para tutores sigue fuera del MVP inicial.

## Restricciones importantes del producto

- Los eventos de asistencia son registros históricos y no deben sobrescribirse.
- El funcionamiento offline es un requisito central.
- La pérdida temporal de conexión no debe impedir registrar asistencias.
- La prevención de duplicados no debe depender exclusivamente del cliente.
- La aplicación utilizada por la escuela tiene prioridad sobre la aplicación para tutores.

## Fuera del alcance inicial del MVP

- panel administrativo complejo;
- API backend propia;
- microservicios;
- Redis;
- Kubernetes;
- infraestructura compleja;
- implementación de la aplicación para tutores.
