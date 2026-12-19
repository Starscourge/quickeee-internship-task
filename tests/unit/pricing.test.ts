import { describe, expect, it } from 'vitest'
import { bestCoupon, checkCoupon, normaliseCode } from '@/lib/coupons'
import { percentOff, rupees } from '@/lib/money'
import { codAllowed, priceBag } from '@/lib/pricing'
import type { Coupon, EraId, PricedLine } from '@/types'

const now = new Date(2027, 0, 15, 12)
const line = (price: number, qty = 1, era: EraId = 'edo', mrp = price): PricedLine => {
  const variant = { id: 'used' as const, price, mrp }
  const product = {
    id: `p${price}`, name: 'Thing', brand: 'B', era, kind: 'home' as const, year: 1700, blurb: '',
    variants: [variant], source: { title: '', date: '', museum: '', url: '' },
  }
  return { productId: product.id, variantId: 'used', qty, product, variant }
}
const coupon = (over: Partial<Coupon> = {}): Coupon => ({
  code: 'X', title: '', description: '', minOrder: 0, expires: '2027-01-31', terms: [],
  offer: { type: 'flat', amount: 200 }, ...over,
})

describe('money', () => {
  it('groups the Indian way', () => {
    expect([1299, 12499, 124999, 49].map(rupees)).toEqual(['₹1,299', '₹12,499', '₹1,24,999', '₹49'])
  })
  it('rounds the discount and never shows a negative one', () => {
    expect(percentOff(667, 1000)).toBe(33)
    expect(percentOff(100, 100)).toBe(0)
  })
})

describe('delivery', () => {
  it('charges at exactly 999 and is free from 1,000', () => {
    expect(priceBag([line(999)], null, now)).toMatchObject({ delivery: 49, freeDeliveryGap: 1, payable: 1048 })
    expect(priceBag([line(1000)], null, now)).toMatchObject({ delivery: 0, freeDeliveryGap: 0, payable: 1000 })
  })
  it('is not taken away by a coupon', () => {
    expect(priceBag([line(1100)], coupon(), now)).toMatchObject({ delivery: 0, payable: 900 })
  })
  it('is zero for an empty bag', () => {
    expect(priceBag([], coupon(), now)).toMatchObject({ payable: 0, delivery: 0, coupon: 0, count: 0 })
  })
})

describe('totals', () => {
  it('always add up', () => {
    const t = priceBag([line(700, 3, 'edo', 1000), line(250, 1, 'egypt', 400)], coupon(), now)
    expect(t).toMatchObject({ count: 4, mrp: 3400, discount: 1050, subtotal: 2350, coupon: 200, savings: 1250 })
    expect(t.mrp - t.discount - t.coupon + t.delivery).toBe(t.payable)
  })
})

describe('coupons', () => {
  const percent = coupon({ offer: { type: 'percent', percent: 15, cap: 300 } })
  it('caps percentage offers and rounds down', () => {
    expect(checkCoupon(percent, [line(999)], now)).toEqual({ ok: true, saving: 149 })
    expect(checkCoupon(percent, [line(9000)], now)).toEqual({ ok: true, saving: 300 })
  })
  it('says how much more is needed', () => {
    const c = coupon({ minOrder: 1000 })
    expect(checkCoupon(c, [line(760)], now)).toMatchObject({ ok: false, reason: 'Add ₹240 more to unlock' })
    expect(checkCoupon(c, [line(1000)], now).ok).toBe(true)
  })
  it('lasts through the end of its expiry day', () => {
    const c = coupon({ expires: '2027-01-15' })
    expect(checkCoupon(c, [line(500)], new Date(2027, 0, 15, 23, 59)).ok).toBe(true)
    expect(checkCoupon(c, [line(500)], new Date(2027, 0, 16))).toMatchObject({ code: 'expired' })
  })
  it('counts only the matching era', () => {
    const c = coupon({ era: 'egypt', offer: { type: 'percent', percent: 10, cap: 999 } })
    expect(checkCoupon(c, [line(1000)], now)).toMatchObject({ code: 'era' })
    expect(checkCoupon(c, [line(1000), line(500, 1, 'egypt')], now)).toEqual({ ok: true, saving: 50 })
  })
  it('never discounts below zero', () => {
    expect(checkCoupon(coupon(), [line(120)], now)).toEqual({ ok: true, saving: 120 })
  })
  it('finds the best usable one', () => {
    const big = coupon({ code: 'BIG', minOrder: 5000, offer: { type: 'flat', amount: 900 } })
    expect(bestCoupon([percent, coupon({ code: 'FLAT' }), big], [line(1000)], now)?.code).toBe('FLAT')
    expect(bestCoupon([big], [line(1000)], now)).toBeNull()
  })
  it('tidies typed codes', () => expect(normaliseCode(' ides 15 ')).toBe('IDES15'))
})

it('allows cash on delivery only under 5,000', () => {
  expect([4999, 5000].map(codAllowed)).toEqual([true, false])
})
