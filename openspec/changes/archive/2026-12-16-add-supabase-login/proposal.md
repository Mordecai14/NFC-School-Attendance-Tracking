# Proposal

## Why

Hoy la app solo autentica con un login automático de desarrollo, sin pantalla, que depende de credenciales locales. No hay forma de que el personal escolar inicie ni cierre sesión en un dispositivo real, y sin eso no se puede operar con datos reales ni aislar a cada escuela por identidad verificada. Es el bloque «Autenticar al personal» del roadmap (04).

## What Changes

- Pantalla de login con email y contraseña contra Supabase Auth. Sin signup público: las cuentas las crea un administrador.
- Sesión persistente: al reabrir la app se restaura sin pedir credenciales, y el access token se renueva con el refresh token mientras sea válido.
- Cierre de sesión que invalida la sesión en Supabase y borra la sesión local.
- Guardia de acceso: sin sesión válida solo se muestra el login; con sesión se muestran las pestañas actuales.
- La escuela se deriva de `school_access` en la base, nunca de la interfaz ni de `user_metadata`. Una cuenta sin vínculo escolar no entra.
- Los servicios existentes (escaneo, historial, registro, búsqueda, nombre de escuela) dejan de depender del login de desarrollo y obtienen el token de la sesión real.
- **BREAKING** (solo desarrollo): se retira el login automático de desarrollo y su configuración `developmentLogin`, que queda reemplazado por el login real.

## Capabilities

### New Capabilities
- `staff-authentication`: inicio de sesión del personal escolar con email y contraseña, persistencia y renovación de la sesión, cierre de sesión y acceso condicionado a un vínculo escolar verificado.

### Modified Capabilities

## Impact

- Código: nuevo servicio de sesión y pantalla de login; `src/app/_layout.tsx` (guardia); hooks que hoy importan `developmentAuth` (`use-attendance-scanner`, `use-attendance-registration`, `use-attendance-history`, `use-student-registration`, `use-student-search`, `use-school-name`) y `src/app/add.tsx`; se eliminan `use-development-login.ts` y `development-auth.ts`, y se ajusta `app.config.js` con sus tests.
- Dependencias: ninguna nueva; `expo-secure-store` ya está instalado.
- Supabase: sin migraciones previstas; se reutiliza `school_access` con RLS. La configuración de Auth (cuentas, sin signup) se verifica en el Dashboard remoto.
- Fuera de alcance: recuperación de contraseña, sesión sin conexión, app de tutores, roles dentro de la escuela.
