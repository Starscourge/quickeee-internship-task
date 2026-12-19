import { products } from '@/data/products'
import type { PaymentMethodId, Product } from '@/types'

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

let cached: Product[] | null = null
export const cachedProducts = () => cached

/** Pretend catalogue request. `?mock=error` on the URL makes it fail once per load. */
let failedOnce = false
export async function fetchProducts(): Promise<Product[]> {
  if (cached) return cached
  await wait(900)
  if (!failedOnce && new URLSearchParams(window.location.search).get('mock') === 'error') {
    failedOnce = true
    throw new Error('Mock catalogue failure')
  }
  cached = products
  return cached
}

export class PaymentError extends Error {}

export const FAILING_UPI = 'fail@upi'

/** Pretend payment. Takes only what it needs: card details never reach it. */
export async function pay(request: { method: PaymentMethodId; amount: number; upiId?: string }): Promise<{ orderId: string }> {
  await wait(request.method === 'cod' ? 1100 : 2400)
  if (request.upiId?.trim().toLowerCase() === FAILING_UPI) {
    throw new PaymentError('Your bank declined this UPI payment. No money has left your account.')
  }
  const suffix = Array.from(crypto.getRandomValues(new Uint8Array(6)), (n) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n % 32]).join('')
  return { orderId: `SH-${suffix}` }
}
