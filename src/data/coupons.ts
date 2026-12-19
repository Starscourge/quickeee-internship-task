import type { Coupon } from '@/types'

export const coupons: Coupon[] = [
  {
    code: 'FIRSTTRIP', title: '₹200 off', description: 'A little help with your first trip.',
    minOrder: 799, expires: '2027-12-31', offer: { type: 'flat', amount: 200 },
    terms: ['Order must be ₹799 or more before the coupon.', 'One coupon per order.'],
  },
  {
    code: 'IDES15', title: '15% off, up to ₹300', description: 'Good on any day in March, and every other day.',
    minOrder: 499, expires: '2027-09-30', offer: { type: 'percent', percent: 15, cap: 300 },
    terms: ['Order must be ₹499 or more before the coupon.', 'The most you can save is ₹300.', 'One coupon per order.'],
  },
  {
    code: 'PHARAOH20', title: '20% off Egypt, up to ₹1,000', description: 'Only on relics from Ancient Egypt.',
    minOrder: 999, expires: '2027-10-31', era: 'egypt', offer: { type: 'percent', percent: 20, cap: 1000 },
    terms: ['The discount applies to Ancient Egypt items only.', 'Order must be ₹999 or more before the coupon.', 'One coupon per order.'],
  },
  {
    code: 'HOARD750', title: '₹750 off', description: 'For people building a proper hoard.',
    minOrder: 4999, expires: '2027-11-30', offer: { type: 'flat', amount: 750 },
    terms: ['Order must be ₹4,999 or more before the coupon.', 'One coupon per order.'],
  },
  {
    code: 'DYNASTY10', title: '10% off, up to ₹5,000', description: 'Start a family collection. Hand it down.',
    minOrder: 14999, expires: '2027-12-31', offer: { type: 'percent', percent: 10, cap: 5000 },
    terms: ['Order must be ₹14,999 or more before the coupon.', 'The most you can save is ₹5,000.', 'One coupon per order.'],
  },
  {
    code: 'Y2K', title: '₹2,000 off', description: 'You missed this one by a few years.',
    minOrder: 2000, expires: '2000-01-01', offer: { type: 'flat', amount: 2000 },
    terms: ['This coupon is no longer valid.'],
  },
]
