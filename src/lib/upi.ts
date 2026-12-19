/** Returns an error message, or null when the ID is well formed. */
export function upiError(input: string): string | null {
  const id = input.trim()
  if (!id) return 'Enter your UPI ID'
  const parts = id.split('@')
  if (parts.length === 1) return 'A UPI ID needs an @, like name@okaxis'
  if (parts.length > 2) return 'A UPI ID has only one @'
  const [handle = '', bank = ''] = parts
  if (!/^[a-z0-9._-]{2,256}$/i.test(handle)) return 'Use letters, numbers, dots or dashes before the @'
  if (bank.includes('.')) return 'That looks like an email. UPI IDs look like name@okaxis'
  if (!/^[a-z][a-z0-9]{1,63}$/i.test(bank)) return 'Add your bank or app after the @, like name@okaxis'
  return null
}
