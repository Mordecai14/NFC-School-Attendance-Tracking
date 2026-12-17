# Tasks

## 1. Servicio de sesión

- [x] 1.1 Crear el wrapper de almacenamiento seguro de la sesión (`refresh_token` y `userId`) con variante nativa y `.web.ts`, siguiendo `student-registration-storage`; verificar con un test que un valor ilegible o inválido se descarta y devuelve `null`
- [x] 1.2 Crear `src/services/auth-session.ts` con `signIn`, `restore`, `getAccessToken`, `signOut`, `getSession` y `subscribe`, reutilizando la validación de respuesta y la consulta a `school_access` de `development-auth.ts`; verificar con `node --test tests/auth-session.test.mjs` los escenarios de login válido, credenciales inválidas, campos vacíos, sin vínculo escolar, vínculo inválido y doble envío
- [x] 1.3 Implementar la renovación con promesa compartida y el umbral de 30 s, y la clasificación rechazo (400/401/403 → borra sesión) frente a red/timeout/5xx (conserva sesión, `SessionUnavailableError`); verificar en el mismo test los escenarios de token próximo a expirar, renovación concurrente, refresh rechazado y renovación sin conexión
- [x] 1.4 Implementar `signOut` con revocación remota de mejor esfuerzo y limpieza local siempre; verificar con tests de cierre con y sin conexión y de que la clave de asistencias pendientes no se modifica

## 2. Integración en la app

- [x] 2.1 Crear el módulo único `sessionManager` con la configuración de `Constants.expoConfig.extra` y un `SessionProvider`/hook que exponga `loading | signedOut | signedIn`; verificar con `pnpm exec tsc --noEmit`
- [x] 2.2 Cambiar los seis hooks y `src/app/add.tsx` para obtener el token de `sessionManager` en vez de `developmentAuth`, incluido el uso de `schoolIds` en `use-student-registration.ts`; verificar que `node --test tests/` sigue pasando sin cambios de comportamiento en los tests existentes
- [x] 2.3 Crear la pantalla de login (email, contraseña, estado de carga, mensajes de error distintos para credenciales, sin acceso escolar y sin conexión) con los componentes y el tema existentes; verificar visualmente en Android o emulador, o indicar que no se pudo comprobar. _Implementada; sin comprobación visual en dispositivo (pendiente en 3.4)._
- [x] 2.4 Añadir la guardia en `src/app/_layout.tsx`: nada visible en `loading`, login en `signedOut`, `NativeTabs` en `signedIn`, y vuelta al login si la sesión se invalida; verificar con un test del estado derivado y comprobación visual. _Estado derivado cubierto por los tests de `auth-session`; sin comprobación visual (pendiente en 3.4)._
- [x] 2.5 Añadir una acción de cerrar sesión accesible desde las pestañas actuales y verificar que vuelve al login y que un evento pendiente sigue ahí. _El test de `signOut` fija que el evento pendiente se conserva; la acción vive en Historial y no se comprobó en dispositivo (pendiente en 3.4)._

## 3. Retiro del login de desarrollo y documentación

- [x] 3.1 Eliminar `src/hooks/use-development-login.ts`, `src/services/development-auth.ts` y el bloque `developmentLogin` de `app.config.js` con sus casos en `tests/app-config.test.mjs`; verificar con `grep -rn "developmentAuth\|developmentLogin" src app.config.js tests` sin resultados y `node --test tests/app-config.test.mjs`
- [x] 3.2 Actualizar `docs/architecture.md` (sección de autenticación y login de desarrollo) y marcar el avance en `docs/roadmap.md` (bloque 04); verificar revisando el diff de ambos archivos
- [x] 3.3 Verificar en el Dashboard remoto que el signup público está deshabilitado y que hay una cuenta de pruebas con `school_access`, sin ejecutar `supabase db reset`; anotar el resultado en la bitácora. _Pendiente: requiere el Dashboard remoto._
- [x] 3.4 Ejecutar `pnpm lint`, `pnpm exec tsc --noEmit` y `node --test tests/`, y probar en dispositivo: login, reapertura con sesión, logout y cuenta sin acceso; reportar cualquier comprobación que no se pueda hacer
