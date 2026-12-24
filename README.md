# Seguridad escolar

Plataforma para que las escuelas avisen y citen a madres, padres y tutores cuando ocurre un incidente con sus hijos, con foco en la violencia y la prevención del bullying. También registra entradas y salidas con pulseras NFC.

| Parte | Estado |
|---|---|
| **App para escuelas:** login, alta de alumnos, entradas y salidas con conexión | Implementada; con validaciones pendientes |
| **App para escuelas:** incidentes y citatorios | Siguiente fase |
| **App para papás** | Sin empezar |

Está construida con React Native, Expo, TypeScript y Supabase. El detalle de lo comprobado y lo pendiente está en el [roadmap](docs/roadmap.md).

## Desarrollo

```sh
pnpm install
pnpm exec expo run:android --device
```

La lectura física requiere un Android con NFC, SDK/JDK configurados y un build nativo; no se prueba con Expo Go. La [bitácora](docs/bitacora.md) conserva las pruebas realizadas y sus límites.

```sh
pnpm lint
pnpm exec tsc --noEmit
node --test tests/*.test.mjs
```

El último resultado registrado tiene un fallo de lint preexistente en `src/hooks/use-color-scheme.web.ts:11`; no implica que los checks actuales hayan sido ejecutados.

## Supabase en la nube

Se trabaja directamente con un proyecto hospedado, sin Docker ni base Supabase local. La app usa `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` del archivo `.env` existente mediante `app.config.js`. Reiniciar Expo después de cambiar esos valores. Solo se acepta una publishable key o la clave `anon` anterior; no agregar claves secret/service-role a la app ni al repositorio.

La app requiere iniciar sesión con una cuenta vinculada a una escuela. Las cuentas se crean de forma administrativa; no hay registro desde la app.

La CLI está vinculada al proyecto de desarrollo confirmado y aplica migraciones SQL versionadas. El schema remoto ya existía antes de la primera migración del repositorio; esta es incremental y no permite reconstruir por sí sola una base vacía. El schema, los permisos y sus límites están en [arquitectura](docs/architecture.md#schema-actual-de-supabase). No ejecutar `supabase db reset` contra la nube ni cargar datos personales reales hasta definir retención.

## Dónde mirar

- [Roadmap](docs/roadmap.md): estado y siguiente entregable.
- [Producto](docs/product.md): propósito y límites del MVP.
- [Arquitectura](docs/architecture.md): qué existe y qué está previsto.
- [Decisiones](docs/decisions/): por qué se eligió cada diseño.
- [Bitácora](docs/bitacora.md): historial de cambios y evidencia.

El roadmap es una guía flexible, no un requisito para desarrollar. Las instrucciones de colaboración están en [AGENTS.md](AGENTS.md).
