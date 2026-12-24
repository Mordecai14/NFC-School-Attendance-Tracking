# Roadmap — Seguridad escolar

Una plataforma para que las escuelas, sobre todo públicas, **avisen y citen a madres, padres y tutores cuando ocurre un incidente** con sus hijos. El foco principal es la violencia y la prevención del bullying; también cubre incidentes médicos y de otro tipo.

El registro de entradas y salidas con pulsera NFC sigue siendo parte del producto, pero deja de ser su centro.

> **Cambio de rumbo (23 de diciembre de 2026).** Antes, la meta era controlar la asistencia y la app para tutores era una segunda entrega. Ahora, el core son los incidentes y los citatorios, y la app para papás forma parte de la primera versión.

## De un vistazo

| | App para escuelas | App para papás |
|---|---|---|
| **Quién la usa** | Personal escolar y maestros | Madres, padres y tutores |
| **Core** | Registrar incidentes y enviar citatorios | Recibir citatorios y recordatorios como notificación |
| **Complemento** | Registrar entradas y salidas con NFC o manualmente | Ver entradas y salidas de sus hijos |
| **En el teléfono** | Lectura NFC en Android | Agregar la cita al calendario y a recordatorios |
| **Lo que no hace** | — | Registrar asistencia, crear incidentes o modificar datos escolares |
| **Estado** | 🟡 Asistencia online lista; incidentes sin empezar | ⬜ Sin empezar |

```mermaid
flowchart LR
    A["Incidente en la escuela"] --> B["El personal lo registra"]
    B --> C["Envía un citatorio"]
    C --> D["Notificación al tutor"]
    D --> E["Consulta el citatorio"]
    E --> F["Lo agrega a su calendario"]
    F --> G["Acude a la escuela"]
```

**Meta de la primera versión:** una escuela registra un incidente, cita al tutor correcto y este recibe el aviso en su teléfono con la fecha lista para guardar en su calendario.

## Plan por fases

**Leyenda:** ✅ terminado y comprobado · 🟡 parcial o con validación pendiente · ⬜ pendiente

| Fase | Resultado observable | Bloques | Estado |
|---|---|---|---|
| **0. Base escolar** | El personal inicia sesión, registra alumnos y toma asistencia con conexión | 01–05 | 🟡 Casi completa |
| **1. Incidentes y citatorios** ⭐ | La escuela registra un incidente y genera un citatorio | 12, 13 | ⬜ **Siguiente** |
| **2. App para papás** ⭐ | El tutor recibe el citatorio y lo guarda en su calendario | 09, 14, 11 | ⬜ |
| **3. Asistencia para papás** | El tutor consulta las entradas y salidas de sus hijos | 10 | ⬜ |
| **4. Preparación del piloto** | La escuela opera una jornada real con datos protegidos y sin perder registros | 15, 06, 07, 08 | ⬜ |
| **Más adelante** | Cada maestro entra con su propia cuenta, además de la cuenta de la escuela | 16 | ⬜ |

⭐ Core del producto. Los números identifican capacidades, no el orden: 01–11 conservan su significado anterior y 12–16 son nuevos. Las fases orientan y pueden cambiar; no son sprints.

**Siguiente incremento recomendado:** registrar un incidente con uno o varios alumnos y crear el citatorio de cada uno desde la app escolar, con la cuenta de la escuela y datos ficticios. No quedan decisiones pendientes que lo bloqueen. La propuesta está en el change [`add-incident-summons`](../openspec/changes/add-incident-summons/proposal.md) de OpenSpec, aprobada el 23 de diciembre de 2026 y sin implementar.

## Decisiones

### Resueltas

| ID | Decisión | Consecuencia | Fecha |
|---|---|---|---|
| **D1** | Se empieza con **una cuenta por escuela**; más adelante se agregan cuentas para maestros (bloque 16). | Mientras exista una sola cuenta, se sabe qué escuela realizó una acción, pero no se puede comprobar qué persona. | 23 de diciembre de 2026 |
| **D3** | El tutor ve **solo lo relativo a su hijo**, sin identificar a los demás alumnos involucrados. | El registro interno del incidente se mantiene separado de lo que recibe el tutor ([004](decisions/004-incidentes-y-citatorios-separados.md)). | 23 de diciembre de 2026 |
| **D8** | Un incidente es **un solo registro con uno o varios alumnos**, todos como involucrados por igual. Se cita a los tutores de **todos**, con el mismo mensaje o uno distinto por alumno. | No hay alumno principal ni importa el orden de selección. Los destinatarios salen de la lista de involucrados. | 23 de diciembre de 2026 |

### Pendientes

| ID | Pregunta | Por qué importa | Antes de |
|---|---|---|---|
| **D4** | ¿Cómo se vincula un tutor con su hijo? | Un vínculo equivocado expone información sensible de un menor. | Fase 2 |
| **D5** | ¿La app para papás saldrá en Android, iOS o ambos? | Cambia la configuración de notificaciones, las pruebas y la distribución. | Fase 2 |
| **D6** | ¿El tutor confirma que recibió el citatorio o que asistirá? | Sin confirmación, la escuela no sabe si debe buscarlo por otro medio. | Fase 2 |
| **D7** | ¿La operación offline sigue siendo obligatoria para el piloto? | Era requisito del MVP de asistencia. Se conserva hasta decidir lo contrario. | Fase 4 |
| **D2** | ¿Qué podrá hacer un maestro con su cuenta: enviar citatorios o solo registrar incidentes? | Define roles, permisos y si hace falta una aprobación de dirección. | Bloque 16 |

> [!IMPORTANT]
> Una notificación push puede tardar o no llegar. En una emergencia médica o de violencia, la app **no sustituye** la llamada telefónica ni a los servicios de emergencia.

---

## Fase 1 · Incidentes y citatorios ⭐

### 12. Registro de incidentes

| Estado | Capacidad |
|:---:|---|
| ⬜ | Registrar un solo incidente con uno o varios alumnos de la escuela autorizada |
| ⬜ | Tratar a todos los alumnos seleccionados como involucrados, sin uno principal |
| ⬜ | Seleccionar el tipo de incidente: violencia física, bullying o acoso, médico u otro |
| ⬜ | Guardar qué ocurrió, cuándo y desde qué cuenta se registró |
| ⬜ | Anotar el nombre de quien reporta, como dato informativo mientras la cuenta sea compartida *(propuesta)* |
| ⬜ | Consultar los incidentes anteriores de un alumno, sin importar en qué orden se le seleccionó |
| ⬜ | Impedir el acceso desde otra escuela o sin permisos, con tests automatizados |

**Terminado cuando:** el personal autorizado registra un incidente con varios alumnos, lo encuentra desde cualquiera de ellos, y nadie ajeno a la escuela puede verlo.

### 13. Citatorios

| Estado | Capacidad |
|:---:|---|
| ⬜ | Crear un citatorio para los tutores de un alumno, con motivo, fecha, hora y lugar |
| ⬜ | Crear, a partir de un incidente, un citatorio por cada alumno involucrado y enviarlos a los tutores de todos |
| ⬜ | Usar el mismo mensaje para todos o escribir uno distinto por alumno |
| ⬜ | Avisar al personal si un alumno involucrado no tiene tutores vinculados *(propuesta)* |
| ⬜ | Revisar los destinatarios y el contenido antes de enviar |
| ⬜ | Mostrar al tutor solo lo relativo a su hijo, sin exponer el registro interno ni a otros alumnos, con tests automatizados |
| ⬜ | Consultar los citatorios enviados y su estado |
| ⬜ | Evitar que un reintento genere citatorios duplicados |
| ⬜ | Reprogramar o cancelar un citatorio e informar al tutor *(propuesta)* |

**Terminado cuando:** un incidente con tres alumnos genera un citatorio por cada uno, guardado una sola vez, dirigido a los tutores correctos, visible en la app escolar y sin datos de otros alumnos.

## Fase 2 · App para papás ⭐

### 09. Acceso y vinculación de tutores

| Estado | Capacidad |
|:---:|---|
| ⬜ | Autenticar al tutor |
| ⬜ | Asociarlo exclusivamente con sus hijos autorizados |
| ⬜ | Permitir que consulte a más de un hijo, cuando aplique |

**Punto de partida:** la base ya relaciona tutores y alumnos (`student_tutors`) y limita la lectura a los hijos vinculados. Faltan el acceso y el flujo para crear esos vínculos.

**Terminado cuando:** el tutor inicia sesión y ve únicamente a sus hijos.

### 14. Citatorios y recordatorios en el teléfono

| Estado | Capacidad |
|:---:|---|
| ⬜ | Ver los citatorios y recordatorios de cada hijo |
| ⬜ | Abrir el detalle con motivo, fecha, hora y lugar |
| ⬜ | Agregar la cita al calendario del teléfono |
| ⬜ | Crear un recordatorio previo a la cita |
| ⬜ | Confirmar recepción o asistencia *(depende de D6)* |

**Terminado cuando:** el tutor abre un citatorio y lo guarda en su calendario con los datos correctos.

### 11. Notificaciones

| Estado | Capacidad |
|:---:|---|
| ⬜ | Avisar al tutor cuando recibe un citatorio o recordatorio |
| ⬜ | Abrir el citatorio correspondiente al tocar la notificación |
| ⬜ | No mostrar detalles sensibles en la pantalla bloqueada |
| ⬜ | Avisar cuando el servidor confirme una entrada o salida *(después de los citatorios)* |
| ⬜ | Evitar avisos duplicados por reintentos |
| ⬜ | Permitir configurar los permisos de notificación en el teléfono |

**Terminado cuando:** un citatorio enviado por la escuela llega como notificación a un teléfono físico y abre el contenido correcto.

## Fase 3 · Asistencia para papás

### 10. Estado e historial de asistencia

| Estado | Capacidad |
|:---:|---|
| ⬜ | Mostrar la última entrada o salida registrada de cada hijo |
| ⬜ | Consultar el historial por fecha |
| ⬜ | Dejar claro que un movimiento aún sin sincronizar puede no aparecer |

**Terminado cuando:** el tutor comprueba cuándo quedó registrada la llegada o salida de su hijo, sin poder modificarla.

## Fase 4 · Preparación del piloto

### 15. Privacidad y protección de datos

Los incidentes contienen información delicada de menores. Los permisos se construyen desde la fase 1; este bloque los comprueba en conjunto antes de usar datos reales.

| Estado | Capacidad |
|:---:|---|
| ⬜ | Definir cuánto tiempo se conservan los datos y cómo se eliminan |
| ⬜ | Revisar las obligaciones legales de privacidad y de atención a incidentes con una persona especialista |
| ⬜ | Comprobar el aislamiento entre escuelas, tutores y alumnos |
| ⬜ | Conservar evidencia de qué cuenta creó o modificó incidentes y citatorios |

**Terminado cuando:** existen reglas aprobadas y pruebas de que cada persona accede solo a lo que le corresponde.

### 06. Operación sin internet

Pospuesta por decisión del responsable; se conserva como requisito para la asistencia (ver D7).

| Estado | Capacidad | Situación actual |
|:---:|---|---|
| ⬜ | Identificar alumnos sin conexión con la información mínima autorizada | — |
| ⬜ | Guardar eventos localmente de manera persistente (SQLite) | — |
| 🟡 | Conservar pendientes al cerrar y reabrir la app | Recupera un solo intento; faltan la cola y la prueba de cierre físico |
| 🟡 | Indicar qué registros no se han sincronizado | Visible para un intento; falta el estado de la cola |
| ⬜ | Evitar la pérdida silenciosa de registros | — |

**Terminado cuando:** se registran varias asistencias sin conexión y todas siguen guardadas tras reiniciar la app.

### 07. Sincronización y control de duplicados

Se retoma junto con el bloque 06.

| Estado | Capacidad | Situación actual |
|:---:|---|---|
| ⬜ | Sincronizar automáticamente cuando sea posible | — |
| 🟡 | Reintentar fallos sin perder eventos | Reintento manual probado; falta aplicarlo a una cola |
| ✅ | Usar identificadores únicos e inserciones idempotentes | Conserva ID, hora y contenido |
| ✅ | Ignorar lecturas repetidas de la última pulsera confirmada | Elegir de nuevo el modo permite otra lectura |
| ✅ | Validar reintentos, conflictos e integridad escolar en el backend | — |
| 🟡 | Mostrar pendientes o errores que requieran atención | Disponible para un intento |

**Terminado cuando:** una conexión intermitente, los reintentos y los reinicios no provocan pérdidas ni duplicados.

### 08. Prueba escolar

| Estado | Capacidad |
|:---:|---|
| ⬜ | Recorrer el flujo completo: incidente → citatorio → notificación → calendario |
| ⬜ | Validar una secuencia representativa de alumnos y pulseras |
| ⬜ | Probar entrada y salida, escaneo rápido, pulseras desconocidas y lectura doble |
| ⬜ | Probar con internet normal, sin internet y con conexión intermitente |
| ⬜ | Verificar el historial final contra los escaneos realizados |
| ⬜ | Documentar la operación y la recuperación ante errores |
| ⬜ | Corregir los errores que impidan la operación |

**Terminado cuando:** el personal completa una jornada de prueba sin perder datos ni depender de asistencia técnica continua.

## Más adelante

### 16. Cuentas para maestros

| Estado | Capacidad |
|:---:|---|
| ⬜ | Dar a cada maestro su propia cuenta, vinculada a su escuela |
| ⬜ | Mantener la cuenta de la escuela junto a las de los maestros |
| ⬜ | Aplicar permisos distintos según el tipo de cuenta *(depende de D2)* |
| ⬜ | Identificar qué maestro registró cada incidente o envió cada citatorio |
| ⬜ | Retirar el acceso de un maestro sin afectar a los demás ni borrar su historial |

**Punto de partida:** la base ya permite vincular varias cuentas a una misma escuela (`school_access`), pero no distingue roles.

**Terminado cuando:** un maestro trabaja con su cuenta, solo puede hacer lo que le corresponde y sus acciones quedan a su nombre.

---

## Fase 0 · Base escolar

Lo construido hasta ahora sigue siendo útil: alumnos, escuelas, permisos y sesión son la base de los incidentes y citatorios. La evidencia completa está en la [bitácora](bitacora.md).

| Bloque | ✅ Funciona | Falta |
|---|---|---|
| **01. Lectura NFC** | Lectura con Android y pulseras reales; UID estable; manejo de NFC apagado y errores | — |
| **02. Alumnos y pulseras** | Esquema y permisos; alta de alumno y vínculo de pulsera desde la app; rechazo de asignaciones contradictorias; alta protegida por escuela en el backend | Comprobar con varios alumnos y pulseras |
| **03. Identificación** | Nombre, grado y grupo al escanear; escaneo continuo | Probar físicamente una pulsera desconocida o inactiva y varias pulseras seguidas |
| **04. Acceso del personal** | Login, sesión persistente y cierre de sesión implementados; consultas y registros limitados a la escuela | Documentar la evidencia en dispositivo, recuperar contraseña y definir la sesión sin conexión |
| **05. Entradas y salidas** | Registro online con confirmación; eventos inmutables; regla de asistencia diaria ([002](decisions/002-regla-asistencia-diaria.md)) | Probar en dispositivo el registro manual ([003](decisions/003-registro-manual-asistencia.md)) y el Historial, los casos de error y una secuencia con varios alumnos |

## Cómo mantener este roadmap

- Elegir un resultado pequeño y observable; no hace falta completar un bloque de una vez.
- Marcar ✅ solo con evidencia de que funciona y registrar esa evidencia en la [bitácora](bitacora.md).
- Usar únicamente datos ficticios hasta cerrar el bloque 15.
- Si cambian las prioridades, actualizar la tabla de fases y anotar el motivo.

**Documentos relacionados:** [producto](product.md) · [arquitectura](architecture.md) · [decisiones](decisions/)
