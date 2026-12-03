const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_BYTES = 72;

function validatePasswordChange(body) {
  const allowed = ['currentPassword', 'newPassword', 'confirmPassword'];
  if (!body || typeof body !== 'object' || Array.isArray(body)
    || Object.keys(body).some(key => !allowed.includes(key))) return { code: 'INVALID_FIELDS' };
  for (const field of allowed) {
    if (typeof body[field] !== 'string' || !body[field]) return { code: 'REQUIRED', field };
  }
  if (!body.newPassword.trim()) return { code: 'REQUIRED', field: 'newPassword' };
  if (Buffer.byteLength(body.currentPassword, 'utf8') > 1024) return { code: 'PASSWORD_TOO_LONG', field: 'currentPassword' };
  if ([...body.newPassword].length < MIN_PASSWORD_LENGTH) return { code: 'PASSWORD_TOO_SHORT', field: 'newPassword' };
  // bcrypt no distingue los bytes que exceden su límite; se rechazan antes de calcular el hash.
  if (Buffer.byteLength(body.newPassword, 'utf8') > MAX_PASSWORD_BYTES || body.newPassword.includes('\0')) {
    return { code: 'PASSWORD_TOO_LONG', field: 'newPassword' };
  }
  if (body.confirmPassword !== body.newPassword) return { code: 'PASSWORD_MISMATCH', field: 'confirmPassword' };
  return null;
}

module.exports = { validatePasswordChange, MIN_PASSWORD_LENGTH, MAX_PASSWORD_BYTES };
