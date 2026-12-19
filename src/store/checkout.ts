import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { savedAddresses } from '@/data/checkout'
import type { Address, Order, PaymentMethodId } from '@/types'

interface CheckoutState {
  addresses: Address[]
  addressId: string
  /** Remembered between orders. Payment details themselves are never stored. */
  lastMethod: PaymentMethodId | null
  lastOrder: Order | null
  addAddress: (address: Address) => void
  selectAddress: (id: string) => void
  completeOrder: (order: Order) => void
}

export const useCheckout = create<CheckoutState>()(
  persist(
    (set) => ({
      addresses: savedAddresses,
      addressId: 'home',
      lastMethod: null,
      lastOrder: null,
      addAddress: (address) => set((s) => ({ addresses: [...s.addresses, address], addressId: address.id })),
      selectAddress: (addressId) => set({ addressId }),
      completeOrder: (lastOrder) => set({ lastOrder, lastMethod: lastOrder.method }),
    }),
    { name: 'second-hand:checkout', version: 1 },
  ),
)
