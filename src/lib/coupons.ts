import type { Coupon, PricedLine } from '@/types'
import { eraName } from '@/data/eras'
import { isPast } from './dates'
import { rupees } from './money'

export type CouponCheck =
  | { ok: true; saving: number }
  | { ok: false; code: 'empty' | 'expired' | 'era' | 'minimum'; reason: string; shortfall?: number }

const sum = (lines: PricedLine[]) => lines.reduce((total, l) => total + l.variant.price * l.qty, 0)

export function checkCoupon(coupon: Coupon, lines: PricedLine[], now: Date): CouponCheck {
  if (isPast(coupon.expires, now)) return { ok: false, code: 'expired', reason: 'This coupon has expired' }
  if (lines.length === 0) return { ok: false, code: 'empty', reason: 'Add something to your bag first' }

  const eligible = sum(coupon.era ? lines.filter((l) => l.product.era === coupon.era) : lines)
  if (eligible === 0) return { ok: false, code: 'era', reason: `Add something from ${eraName(coupon.era!)} to unlock` }

  const shortfall = coupon.minOrder - sum(lines)
  if (shortfall > 0) return { ok: false, code: 'minimum', reason: `Add ${rupees(shortfall)} more to unlock`, shortfall }

  const { offer } = coupon
  const saving =
    offer.type === 'flat' ? offer.amount : Math.min(Math.floor((eligible * offer.percent) / 100), offer.cap)
  return { ok: true, saving: Math.min(saving, eligible) }
}

/** The usable coupon that saves the most, or null. */
export function bestCoupon(coupons: Coupon[], lines: PricedLine[], now: Date): Coupon | null {
  let best: { coupon: Coupon; saving: number } | null = null
  for (const coupon of coupons) {
    const check = checkCoupon(coupon, lines, now)
    if (check.ok && (!best || check.saving > best.saving)) best = { coupon, saving: check.saving }
  }
  return best?.coupon ?? null
}

export const normaliseCode = (input: string) => input.replace(/\s+/g, '').toUpperCase()
