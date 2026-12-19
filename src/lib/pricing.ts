import type { Coupon, PricedLine } from '@/types'
import { checkCoupon, type CouponCheck } from './coupons'

export const FREE_DELIVERY_ABOVE = 999
export const DELIVERY_FEE = 49
export const COD_LIMIT = 5000

export interface Totals {
  count: number
  mrp: number
  discount: number
  subtotal: number
  coupon: number
  couponCheck: CouponCheck | null
  delivery: number
  /** Rupees still needed for free delivery; 0 once unlocked. */
  freeDeliveryGap: number
  payable: number
  savings: number
}

/**
 * The only place totals are worked out. Delivery is judged on the subtotal
 * before the coupon, so applying a coupon never takes free delivery away.
 */
export function priceBag(lines: PricedLine[], coupon: Coupon | null, now: Date): Totals {
  const mrp = lines.reduce((t, l) => t + l.variant.mrp * l.qty, 0)
  const subtotal = lines.reduce((t, l) => t + l.variant.price * l.qty, 0)
  const couponCheck = coupon ? checkCoupon(coupon, lines, now) : null
  const couponSaving = couponCheck?.ok ? couponCheck.saving : 0
  const free = subtotal > FREE_DELIVERY_ABOVE
  const delivery = lines.length === 0 || free ? 0 : DELIVERY_FEE
  return {
    count: lines.reduce((t, l) => t + l.qty, 0),
    mrp,
    discount: mrp - subtotal,
    subtotal,
    coupon: couponSaving,
    couponCheck,
    delivery,
    freeDeliveryGap: lines.length === 0 || free ? 0 : FREE_DELIVERY_ABOVE + 1 - subtotal,
    payable: subtotal - couponSaving + delivery,
    savings: mrp - subtotal + couponSaving,
  }
}

export const codAllowed = (payable: number) => payable < COD_LIMIT
