// utils/auth-errors.ts
/** Avoid surfacing server messages on auth screens (enumeration / stack leaks). */
export function loginErrorMessage(): string {
  return 'Invalid email or password.'
}

export function registrationErrorMessage(): string {
  return 'Could not create account. Try again or use a different email.'
}
