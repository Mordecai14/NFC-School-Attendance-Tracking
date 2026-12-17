import type { AuthErrorCode } from './auth-session';

// Missing-field message shown before any request is made.
export function validateLogin(email: string, password: string): string | null {
  if (!email.trim() && !password) return 'Escribe tu correo y tu contraseña.';
  if (!email.trim()) return 'Escribe tu correo.';
  if (!password) return 'Escribe tu contraseña.';
  return null;
}

// Invalid credentials stay generic so the message never reveals whether an account exists.
export function loginErrorMessage(error: unknown): string {
  const code = error instanceof Error ? (error as { code?: AuthErrorCode }).code : undefined;
  switch (code) {
    case 'invalid_credentials':
      return 'Correo o contraseña incorrectos.';
    case 'no_school_access':
      return 'Esta cuenta no tiene acceso a ninguna escuela. Contacta a un administrador.';
    case 'access_unverifiable':
      return 'No se pudo verificar el acceso escolar de la cuenta. Inténtalo de nuevo.';
    case 'network':
      return 'No hay conexión con el servidor. Comprueba tu conexión y vuelve a intentarlo.';
    default:
      return 'No se pudo iniciar sesión. Inténtalo de nuevo.';
  }
}
