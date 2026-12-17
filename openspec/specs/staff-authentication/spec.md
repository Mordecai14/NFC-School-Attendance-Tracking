# staff-authentication Specification

## Purpose

Permite que el personal escolar inicie y cierre sesión con una cuenta de Supabase Auth y limita el acceso a la app a identidades con un vínculo escolar verificado en la base.

## Requirements

### Requirement: Login con email y contraseña
El sistema SHALL autenticar al personal con email y contraseña mediante Supabase Auth y SHALL NOT ofrecer registro de cuentas desde la app.

#### Scenario: Credenciales válidas con acceso escolar
- **WHEN** el usuario envía un email y una contraseña válidos y la cuenta tiene al menos un vínculo en `school_access`
- **THEN** la app abre una sesión y muestra las pestañas de la aplicación

#### Scenario: Credenciales inválidas
- **WHEN** el usuario envía credenciales que Supabase rechaza
- **THEN** la app permanece en el login y muestra un mensaje genérico que no revela si el email existe ni se conserva la contraseña escrita

#### Scenario: Campos vacíos
- **WHEN** el usuario envía el formulario con email o contraseña vacíos
- **THEN** la app no realiza ninguna petición y indica qué campo falta

#### Scenario: Sin conexión al iniciar sesión
- **WHEN** el usuario envía credenciales y la petición no puede completarse por falta de red o timeout
- **THEN** la app permanece en el login, indica un problema de conexión distinto al de credenciales inválidas y permite reintentar

#### Scenario: Doble envío
- **WHEN** el usuario envía el formulario mientras hay un inicio de sesión en curso
- **THEN** la app no lanza una segunda petición

### Requirement: Acceso condicionado a vínculo escolar
El sistema SHALL permitir el acceso solo a cuentas con al menos un vínculo en `school_access`, y SHALL derivar la escuela de la identidad verificada en la base, nunca de `user_metadata` ni de filtros de interfaz.

#### Scenario: Cuenta autenticada sin vínculo escolar
- **WHEN** Supabase autentica la cuenta pero `school_access` no devuelve vínculos para ese perfil
- **THEN** la app no abre sesión, elimina cualquier sesión local creada y muestra que la cuenta no tiene acceso escolar

#### Scenario: Vínculo escolar no verificable
- **WHEN** la consulta a `school_access` falla o devuelve datos con formato inválido
- **THEN** la app no abre sesión y lo trata como un fallo de acceso, no como una cuenta válida

### Requirement: Sesión persistente
El sistema SHALL conservar la sesión en almacenamiento seguro del dispositivo y SHALL restaurarla al reabrir la app sin pedir credenciales mientras el refresh token sea válido.

#### Scenario: Reapertura con sesión válida
- **WHEN** el usuario reabre la app y existe una sesión guardada cuyo refresh token Supabase acepta
- **THEN** la app restaura la sesión, verifica el vínculo escolar y muestra las pestañas sin mostrar el login

#### Scenario: Estado de carga durante la restauración
- **WHEN** la app arranca y aún no determina si hay sesión válida
- **THEN** no muestra ni el login ni contenido protegido hasta resolverlo

#### Scenario: Almacenamiento corrupto
- **WHEN** la sesión guardada no se puede leer o tiene un formato inválido
- **THEN** la app la descarta y muestra el login

### Requirement: Renovación del access token
El sistema SHALL renovar el access token con el refresh token antes de que expire y SHALL entregar a los servicios siempre un token vigente.

#### Scenario: Token próximo a expirar
- **WHEN** un servicio solicita el token y le quedan menos de 30 segundos de vigencia
- **THEN** la app renueva la sesión y entrega el token nuevo

#### Scenario: Solicitudes concurrentes de renovación
- **WHEN** varios servicios piden el token a la vez con el token vencido
- **THEN** se realiza una sola renovación y todos reciben el mismo resultado

#### Scenario: Refresh token rechazado
- **WHEN** Supabase rechaza el refresh token por inválido, revocado o expirado
- **THEN** la app elimina la sesión local y vuelve al login

#### Scenario: Renovación sin conexión
- **WHEN** la renovación falla por falta de red o timeout
- **THEN** la app conserva la sesión guardada, no vuelve al login y la solicitud del servicio falla con un error de conexión recuperable

### Requirement: Cierre de sesión
El sistema SHALL permitir cerrar sesión desde la app, invalidar la sesión en Supabase y eliminar la sesión local, sin tocar los eventos de asistencia pendientes.

#### Scenario: Cierre de sesión con conexión
- **WHEN** el usuario cierra sesión y Supabase responde
- **THEN** la sesión se revoca, se elimina del almacenamiento seguro y la app muestra el login

#### Scenario: Cierre de sesión sin conexión
- **WHEN** el usuario cierra sesión y la revocación remota falla por falta de red
- **THEN** la sesión local se elimina igualmente y la app muestra el login

#### Scenario: Evento de asistencia pendiente al cerrar sesión
- **WHEN** existe un intento de asistencia pendiente o bloqueado en el dispositivo y el usuario cierra sesión
- **THEN** el evento pendiente se conserva intacto y no se descarta

### Requirement: Guardia de acceso
El sistema SHALL mostrar contenido protegido únicamente con una sesión válida con acceso escolar.

#### Scenario: Sin sesión
- **WHEN** no hay sesión válida
- **THEN** solo está disponible la pantalla de login y ninguna petición de datos escolares se realiza

#### Scenario: Sesión que se invalida con la app abierta
- **WHEN** la sesión deja de ser válida mientras el usuario usa la app
- **THEN** la app vuelve al login sin dejar visibles datos de la escuela
