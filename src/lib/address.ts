import type { Address } from '@/types'

export type AddressDraft = Omit<Address, 'id'>
export type AddressErrors = Partial<Record<keyof AddressDraft, string>>

export function addressErrors(a: AddressDraft): AddressErrors {
  const errors: AddressErrors = {}
  if (a.name.trim().length < 2) errors.name = 'Enter the full name'
  if (!/^[6-9]\d{9}$/.test(a.phone)) errors.phone = 'Enter a 10-digit mobile number'
  if (a.line1.trim().length < 3) errors.line1 = 'Enter the flat, house or building'
  if (a.line2.trim().length < 3) errors.line2 = 'Enter the street or area'
  if (a.city.trim().length < 2) errors.city = 'Enter the city'
  if (!a.state) errors.state = 'Choose a state'
  if (!/^[1-9]\d{5}$/.test(a.pincode)) errors.pincode = 'Enter a 6-digit PIN code'
  return errors
}
