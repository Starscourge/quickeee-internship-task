import { describe, expect, it } from 'vitest'
import { addressErrors } from '@/lib/address'
import { cardErrors, detectNetwork, formatExpiry, formatNumber, luhn } from '@/lib/card'
import { formatYear } from '@/lib/dates'
import { upiError } from '@/lib/upi'

const now = new Date(2027, 0, 15)
const good = { number: '4111 1111 1111 1111', expiry: '12/29', cvv: '123', name: 'A Person' }

describe('card', () => {
  it('detects networks', () => {
    expect(['4111', '5500', '2221', '2720', '6521', '6070', '8172', '5081', '2721', '3782', ''].map(detectNetwork)).toEqual(
      ['visa', 'mastercard', 'mastercard', 'mastercard', 'rupay', 'rupay', 'rupay', 'rupay', null, null, null])
  })
  it('groups in fours and stops at 16', () => {
    expect(formatNumber('4111111')).toBe('4111 111')
    expect(formatNumber('41111111111111119999')).toBe('4111 1111 1111 1111')
  })
  it('formats expiry while typing', () => {
    expect(['1', '12', '122', '1229', '9', '929'].map(formatExpiry)).toEqual(['1', '12', '12/2', '12/29', '09', '09/29'])
  })
  it('checks the Luhn digit', () => {
    expect(luhn('4111111111111111')).toBe(true)
    expect(luhn('4111111111111112')).toBe(false)
    expect(luhn('')).toBe(false)
  })
  it('accepts a good card, including in its expiry month', () => {
    expect(cardErrors(good, now)).toEqual({})
    expect(cardErrors({ ...good, expiry: '01/27' }, now)).toEqual({})
  })
  it('explains what is wrong', () => {
    expect(cardErrors({ ...good, expiry: '12/26' }, now).expiry).toMatch(/expired/)
    expect(cardErrors({ ...good, expiry: '13/29' }, now).expiry).toMatch(/01 to 12/)
    expect(cardErrors({ ...good, number: '4111 1111 1111 1112' }, now).number).toMatch(/digits looks wrong/)
    expect(Object.keys(cardErrors({ number: '', expiry: '', cvv: '', name: '' }, now))).toHaveLength(4)
  })
})

describe('upi', () => {
  it('accepts real-looking IDs', () => {
    for (const id of ['name@okaxis', 'a.b-c_1@ybl', '9876543210@paytm', 'fail@upi', ' name@upi '])
      expect(upiError(id)).toBeNull()
  })
  it('rejects the rest with a reason', () => {
    expect(upiError('')).toMatch(/Enter/)
    expect(upiError('name')).toMatch(/needs an @/)
    expect(upiError('a@b@c')).toMatch(/only one/)
    expect(upiError('me@gmail.com')).toMatch(/email/)
    expect(upiError('name@')).toMatch(/after the @/)
    expect(upiError('n me@upi')).toMatch(/before the @/)
  })
})

it('validates addresses', () => {
  const a = { label: 'Home', name: 'A Person', phone: '9876543210', line1: 'Flat 1', line2: 'MG Road', city: 'Pune', state: 'Maharashtra', pincode: '411001' }
  expect(addressErrors(a)).toEqual({})
  expect(Object.keys(addressErrors({ ...a, phone: '12345', pincode: '011001' }))).toEqual(['phone', 'pincode'])
})

it('writes years with an era', () => {
  expect([-1400, 1813].map(formatYear)).toEqual(['1400 BCE', '1813 CE'])
})
