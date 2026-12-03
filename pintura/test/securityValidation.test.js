import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateSecurityPassword } from '../src/utils/securityValidation.js';
import { securityMessages } from '../src/constants/securityMessages.js';

test('el formulario identifica los campos concretos y no cambia espacios de una contraseña', () => {
  assert.deepEqual(Object.keys(validateSecurityPassword({})), ['currentPassword', 'newPassword', 'confirmPassword']);
  const values = { currentPassword: 'anterior', newPassword: '  una frase muy larga  ', confirmPassword: '  una frase muy larga  ' };
  assert.deepEqual(validateSecurityPassword(values), {});
  assert.deepEqual(validateSecurityPassword({ ...values, newPassword: 'Nueva123', confirmPassword: 'Nueva123' }), {});
  assert.equal(validateSecurityPassword({ ...values, confirmPassword: 'distinta' }).confirmPassword, 'PASSWORD_MISMATCH');
  for (const value of ['a'.repeat(7), ' '.repeat(8), 'é'.repeat(37), 'a'.repeat(73)]) assert.ok(validateSecurityPassword({ ...values, newPassword: value, confirmPassword: value }).newPassword);
});

test('los tres idiomas incluyen todos los mensajes de validación y resultados', () => {
  const keys = Object.keys(securityMessages('es'));
  for (const language of ['es', 'en', 'pt']) for (const key of keys) assert.ok(securityMessages(language)[key]?.trim());
  assert.equal(securityMessages('xx'), securityMessages('es'));
});
