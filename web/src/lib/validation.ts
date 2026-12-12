export function validateIndianMobile(raw: string): {
  valid: boolean;
  digits: string;
  error?: string;
} {
  const rawDigits = String(raw || '').replace(/\D/g, '');
  const digits =
    rawDigits.length === 12 && rawDigits.startsWith('91')
      ? rawDigits.slice(2)
      : rawDigits;

  if (digits.length !== 10) {
    return { valid: false, digits, error: 'Mobile number must be exactly 10 digits.' };
  }
  if (!/^[6-9]\d{9}$/.test(digits)) {
    return {
      valid: false,
      digits,
      error: 'Enter a valid 10-digit mobile number starting with 6, 7, 8, or 9.',
    };
  }
  if (/^(\d)\1{9}$/.test(digits)) {
    return {
      valid: false,
      digits,
      error: 'Please enter a valid mobile number (cannot be all identical digits).',
    };
  }
  return { valid: true, digits };
}

export interface PasswordChecks {
  minLength: boolean;
  hasUpper: boolean;
  hasLower: boolean;
  hasNumber: boolean;
  hasSpecial: boolean;
}

export function getPasswordChecks(password: string): PasswordChecks {
  return {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };
}

export function validateStrongPassword(password: string): {
  valid: boolean;
  error?: string;
} {
  const c = getPasswordChecks(password);
  if (!c.minLength) {
    return { valid: false, error: 'Password must be at least 8 characters long.' };
  }
  if (!c.hasUpper) {
    return { valid: false, error: 'Password must include at least 1 uppercase letter (A-Z).' };
  }
  if (!c.hasLower) {
    return { valid: false, error: 'Password must include at least 1 lowercase letter (a-z).' };
  }
  if (!c.hasNumber) {
    return { valid: false, error: 'Password must include at least 1 number (0-9).' };
  }
  if (!c.hasSpecial) {
    return {
      valid: false,
      error: 'Password must include at least 1 special character (e.g. @, #, $, !).',
    };
  }
  return { valid: true };
}
