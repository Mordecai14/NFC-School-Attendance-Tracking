# Design

## Context

Ver `proposal.md` para la motivación. Estado actual observado en el código:

- `src/services/development-auth.ts` autentica con `fetch` directo a `/auth/v1/token?grant_type=password`, consulta `school_access` y guarda la sesión solo en memoria. No hay refresh ni logout.
- Todos los servicios reciben un `getAccessToken: () => Promise<string>` inyectado. Hoy ese valor sale de `developmentAuth.getAccessToken` en seis hooks y en `src/app/add.tsx`. `use-student-registration.ts` además usa `developmentAuth.signIn()` para leer `session.schoolIds`.
- La app no usa `@supabase/supabase-js`; todo es `fetch` contra REST/Auth con la publishable key.
- `expo-secure-store` ya está instalado y configurado en `app.config.js`; `student-registration-storage.ts` ya lo usa con un wrapper nativo y otro `.web.ts`.
- El layout raíz (`src/app/_layout.tsx`) renderiza `NativeTabs` directamente.
- Los tests viven en `tests/*.test.mjs` con `node:test` e importan los servicios `.ts` directamente, con dependencias inyectadas.

## Goals / Non-Goals

**Goals:**
- Un único módulo de sesión que reemplace a `development-auth` conservando la forma `getAccessToken()` / `signIn()`, para que los servicios no cambien.
- Lógica de sesión pura e inyectable (fetch, storage, reloj), testeable sin React Native.
- Distinguir «credenciales/sesión rechazadas» de «sin conexión»: solo lo primero cierra la sesión.

**Non-Goals:**
- Recuperación de contraseña, cambio de contraseña, MFA, sesión offline, app de tutores, roles dentro de la escuela.
- Migrar a `supabase-js` (ver decisión 1).
- Retirar la consulta anónima temporal de alumno por UID; sigue siendo un tema aparte.

## Decisions

**1. Mantener `fetch` directo y no añadir `supabase-js`.**
Los endpoints necesarios (password grant, refresh, logout) son tres y ya hay un cliente que usa dos. `supabase-js` sería una dependencia nueva sin necesidad concreta, contra `AGENTS.md`. Alternativa descartada: `supabase-js` con adaptador de SecureStore; ahorra poco código pero añade dependencia y un segundo camino HTTP al lado de los servicios actuales.

**2. Nuevo servicio `createSessionManager` en `src/services/auth-session.ts`, que sustituye a `development-auth.ts`.**
Recibe `{ url, publicKey, storage, request, now }`. Expone `restore()`, `signIn(email, password)`, `signOut()`, `getAccessToken()`, `getSession()` y `subscribe(listener)`. `getAccessToken` renueva si quedan menos de 30 s (mismo umbral que hoy) y comparte una única promesa de renovación entre llamadas concurrentes. Se reutiliza la validación de respuesta y la consulta a `school_access` del código actual en lugar de reescribirlas.

**3. Persistir solo `refresh_token` y `userId` en SecureStore; el access token vive en memoria.**
El access token es corto y se obtiene siempre con el refresh; así el item guardado es pequeño (SecureStore tiene límites de tamaño en algunas plataformas) y se expone menos. Un wrapper nativo y uno `.web.ts` siguiendo el patrón de `student-registration-storage`. Supabase rota el refresh token en cada renovación, por lo que se reescribe el item tras cada refresh; la escritura ocurre antes de resolver la promesa de renovación para no perder el token nuevo.

**4. Clasificar errores de red vs rechazo.**
Respuesta HTTP 400/401/403 del endpoint de refresh → rechazo: borrar sesión. Timeout, `TypeError` de red o 5xx → error recuperable: conservar la sesión y propagar un error tipado (`SessionUnavailableError`). Alternativa descartada: cerrar sesión ante cualquier fallo; rompería el uso en zonas con señal intermitente, en línea con la prioridad offline del producto.

**5. Guardia en el layout raíz con estado de sesión, sin rutas nuevas protegidas por archivo.**
Un `SessionProvider` (contexto) envuelve la app y expone `status: 'loading' | 'signedOut' | 'signedIn'`. `_layout.tsx` renderiza nada (el splash sigue visible) en `loading`, `LoginScreen` en `signedOut` y los `NativeTabs` actuales en `signedIn`. Se evita `Stack.Protected` para no reestructurar la navegación con `NativeTabs`. Los hooks de datos dejan de importar `developmentAuth` y leen `sessionManager.getAccessToken` de un módulo único, así que el cambio en ellos es de import.

**6. Cierre de sesión: revocar en remoto con mejor esfuerzo, limpiar siempre en local.**
`POST /auth/v1/logout` con el access token; si falla, se ignora el error y se borra igualmente el item de SecureStore y la memoria. El almacenamiento de asistencias pendientes usa otra clave y no se toca; un test lo fija.

**7. Retirar el login de desarrollo.**
Se eliminan `use-development-login.ts` (incluye un `console.log` de depuración temporal), `development-auth.ts` y el bloque `developmentLogin` de `app.config.js` junto con sus tests en `tests/app-config.test.mjs`. Quien desarrolle inicia sesión con la cuenta de pruebas en la pantalla de login. Alternativa descartada: mantenerlo como atajo; dos caminos de autenticación duplicarían la lógica y mantendrían credenciales en variables locales.

**8. Pantalla de login mínima.**
Email, contraseña, botón, estado de carga y mensaje de error, con los componentes y el tema existentes (`themed-text`, `themed-view`, `constants/theme`). Sin diseño nuevo; el mockup de Stitch no incluye login, así que cualquier ajuste visual posterior es otro cambio.

## Risks / Trade-offs

- [Rotación del refresh token: si la app muere entre la respuesta y la escritura, se pierde el token nuevo y el viejo queda inválido] → Escribir en SecureStore antes de usar el resultado y, si falla la escritura, tratarlo como sesión no persistida (sigue en memoria, se pedirá login al reabrir).
- [Cambio de signature de `getAccessToken` si el usuario cierra sesión con una petición en vuelo] → Rechazar con un error tipado de «sesión no disponible»; los servicios ya propagan errores como fallo de la operación, y el evento de asistencia se conserva por la protección actual de reintento manual.
- [Retirar el login de desarrollo rompe el flujo de quien tenga `developmentLogin` configurado] → Documentarlo en `docs/architecture.md` y en el commit; es solo desarrollo.
- [Sin cobertura offline para iniciar sesión por primera vez] → Es una limitación aceptada y está fuera de alcance; el roadmap ya lo anota como pendiente.
- [Validación en dispositivo] → La restauración de sesión y SecureStore solo se comprueban de verdad en Android; si no se puede probar, se reporta como pendiente.

## Migration Plan

1. Verificar en el Dashboard remoto que el signup público está deshabilitado y que existe una cuenta de pruebas con vínculo en `school_access` (sin cambios de esquema).
2. Desplegar el cambio de app; no hay migración de datos. Las sesiones de desarrollo en memoria desaparecen.
3. Rollback: revertir el commit; el login de desarrollo vuelve con su configuración local.
