export function validateSecurityPassword(values) {
  const errors = {};
  for (const field of ['currentPassword', 'newPassword', 'confirmPassword']) {
    if (typeof values[field] !== 'string' || !values[field]) errors[field] = 'REQUIRED';
  }
  if (!errors.newPassword) {
    if (!values.newPassword.trim()) errors.newPassword = 'REQUIRED';
    else if ([...values.newPassword].length < 8) errors.newPassword = 'PASSWORD_TOO_SHORT';
    else if (new TextEncoder().encode(values.newPassword).length > 72 || values.newPassword.includes('\0')) errors.newPassword = 'PASSWORD_TOO_LONG';
    else if (values.newPassword === values.currentPassword) errors.newPassword = 'PASSWORD_UNCHANGED';
  }
  if (!errors.confirmPassword && values.confirmPassword !== values.newPassword) errors.confirmPassword = 'PASSWORD_MISMATCH';
  return errors;
}
