import { useState } from 'react'
import { savedCard, upiApps, type UpiAppId } from '@/data/checkout'
import { cardErrors, detectNetwork, networkName, type CardFields } from '@/lib/card'
import { codAllowed } from '@/lib/pricing'
import { upiError } from '@/lib/upi'
import { useCheckout } from '@/store/checkout'
import type { PaymentMethodId } from '@/types'

const emptyCard: CardFields = { number: '', expiry: '', cvv: '', name: '' }

/** Payment form state. Lives in memory only: nothing typed here is ever stored. */
export function usePayment(payable: number) {
  const lastMethod = useCheckout((s) => s.lastMethod)
  const [chosen, setMethod] = useState<PaymentMethodId | null>(lastMethod ?? 'upi')
  const [upiApp, setUpiApp] = useState<UpiAppId | 'id' | null>(null)
  const [upiId, setUpiId] = useState('')
  const [cardMode, setCardMode] = useState<'saved' | 'new'>('saved')
  const [savedCvv, setSavedCvv] = useState('')
  const [card, setCard] = useState(emptyCard)
  const [bank, setBank] = useState('')

  const codOk = codAllowed(payable)
  const method = chosen === 'cod' && !codOk ? null : chosen

  /** What still needs doing, in plain words. Null means ready to pay. */
  const missing = ((): string | null => {
    switch (method) {
      case null: return 'Choose a payment method'
      case 'upi':
        if (!upiApp) return 'Choose a UPI app or enter a UPI ID'
        return upiApp === 'id' && upiError(upiId) ? 'Enter a valid UPI ID' : null
      case 'card':
        if (cardMode === 'saved') return /^\d{3}$/.test(savedCvv) ? null : 'Enter the CVV for your saved card'
        return Object.keys(cardErrors(card, new Date())).length ? 'Fill in your card details' : null
      case 'netbanking': return bank ? null : 'Choose your bank'
      case 'cod': return null
    }
  })()

  /** Safe to show on a receipt: never more than the last four digits. */
  const label = ((): string => {
    switch (method) {
      case 'upi': return upiApp === 'id' ? `UPI (${upiId.trim()})` : `UPI (${upiApps.find((a) => a.id === upiApp)?.name ?? ''})`
      case 'card': {
        if (cardMode === 'saved') return `${networkName[savedCard.network]} card ending ${savedCard.last4}`
        const network = detectNetwork(card.number)
        return `${network ? networkName[network] : 'Card'} card ending ${card.number.slice(-4)}`
      }
      case 'netbanking': return `Net banking (${bank})`
      case 'cod': return 'Cash on delivery'
      default: return ''
    }
  })()

  return {
    method, setMethod, codOk, missing, label,
    upiApp, setUpiApp, upiId, setUpiId,
    cardMode, setCardMode, savedCvv, setSavedCvv, card, setCard, bank, setBank,
  }
}
export type Payment = ReturnType<typeof usePayment>
