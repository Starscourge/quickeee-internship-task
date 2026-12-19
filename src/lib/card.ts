export type CardNetwork = 'visa' | 'mastercard' | 'rupay'

export const networkName: Record<CardNetwork, string> = { visa: 'Visa', mastercard: 'Mastercard', rupay: 'RuPay' }

export interface CardFields {
  number: string
  expiry: string
  cvv: string
  name: string
}
export type CardErrors = Partial<Record<keyof CardFields, string>>

export const digits = (value: string) => value.replace(/\D/g, '')

export function detectNetwork(number: string): CardNetwork | null {
  const n = digits(number)
  if (n.startsWith('4')) return 'visa'
  if (/^5[1-5]/.test(n)) return 'mastercard'
  const four = Number(n.slice(0, 4))
  if (n.length >= 4 && four >= 2221 && four <= 2720) return 'mastercard'
  if (/^(60|65|81|82|508|353|356)/.test(n)) return 'rupay'
  return null
}

export const formatNumber = (value: string) => digits(value).slice(0, 16).replace(/(.{4})(?=.)/g, '$1 ')

export function formatExpiry(value: string) {
  let d = digits(value).slice(0, 4)
  if (/^[2-9]/.test(d)) d = `0${d}`.slice(0, 4)
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
}

export function luhn(number: string) {
  const reversed = digits(number).split('').reverse().map(Number)
  const total = reversed.reduce((t, d, i) => t + (i % 2 ? (d * 2 > 9 ? d * 2 - 9 : d * 2) : d), 0)
  return reversed.length > 0 && total % 10 === 0
}

export function cardErrors(card: CardFields, now: Date): CardErrors {
  const errors: CardErrors = {}
  const number = digits(card.number)
  if (!number) errors.number = 'Enter the card number'
  else if (number.length < 16) errors.number = 'The card number needs 16 digits'
  else if (!detectNetwork(number)) errors.number = 'We accept Visa, Mastercard and RuPay'
  else if (!luhn(number)) errors.number = 'Check the card number. One of the digits looks wrong'

  const [month = '', year = ''] = card.expiry.split('/')
  const m = Number(month)
  if (month.length !== 2 || year.length !== 2) errors.expiry = 'Enter the expiry as MM/YY'
  else if (m < 1 || m > 12) errors.expiry = 'The month must be 01 to 12'
  else if (new Date(2000 + Number(year), m, 1) <= now) errors.expiry = 'This card has expired'

  if (!/^\d{3}$/.test(card.cvv)) errors.cvv = 'Enter the 3-digit CVV'
  if (card.name.trim().length < 2) errors.name = 'Enter the name on the card'
  return errors
}
