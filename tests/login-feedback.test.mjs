import assert from 'node:assert/strict';
import test from 'node:test';
import { AuthError, SessionUnavailableError } from '../src/services/auth-session.ts';
import { loginErrorMessage, validateLogin } from '../src/services/login-feedback.ts';

test('validateLogin names the missing field and accepts complete input', () => {
  assert.equal(validateLogin('', 'x'), 'Escribe tu correo.');
  assert.equal(validateLogin('  ', 'x'), 'Escribe tu correo.');
  assert.equal(validateLogin('a@b.test', ''), 'Escribe tu contraseña.');
  assert.equal(validateLogin('', ''), 'Escribe tu correo y tu contraseña.');
  assert.equal(validateLogin('a@b.test', 'x'), null);
});

test('loginErrorMessage keeps credentials, school access and connection problems distinct', () => {
  const messages = [
    loginErrorMessage(new AuthError('invalid_credentials')),
    loginErrorMessage(new AuthError('no_school_access')),
    loginErrorMessage(new AuthError('access_unverifiable')),
    loginErrorMessage(new SessionUnavailableError()),
    loginErrorMessage(new Error('boom')),
  ];
  assert.equal(new Set(messages).size, messages.length);
  assert.match(messages[0], /incorrectos/);
  assert.doesNotMatch(messages[0], /no existe|cuenta no/i, 'must not reveal whether the account exists');
  assert.match(messages[3], /conexión/);
});
