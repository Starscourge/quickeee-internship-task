export type EraId = 'egypt' | 'classical' | 'andes' | 'medieval' | 'edo' | 'gilded'
export type KindId = 'wear' | 'arms' | 'home' | 'pocket'
export type VariantId = 'mint' | 'used' | 'dug'

export interface Era {
  id: EraId
  name: string
  span: string
}

/** A variant is the moment in an object's life when we collected it. */
export interface Variant {
  id: VariantId
  price: number
  mrp: number
}

export interface Product {
  id: string
  name: string
  brand: string
  era: EraId
  kind: KindId
  /** Year made; negative for BCE. */
  year: number
  blurb: string
  variants: Variant[]
  source: { title: string; date: string; museum: string; url: string }
}

export interface BagLine {
  productId: string
  variantId: VariantId
  qty: number
}

/** A bag line joined with the product it points at. */
export interface PricedLine extends BagLine {
  product: Product
  variant: Variant
}

export interface Coupon {
  code: string
  title: string
  description: string
  minOrder: number
  /** Last valid day, YYYY-MM-DD. */
  expires: string
  offer: { type: 'flat'; amount: number } | { type: 'percent'; percent: number; cap: number }
  /** When set, only these eras count towards the discount. */
  era?: EraId
  terms: string[]
}

export interface Address {
  id: string
  label: string
  name: string
  phone: string
  line1: string
  line2: string
  city: string
  state: string
  pincode: string
}

export type PaymentMethodId = 'upi' | 'card' | 'netbanking' | 'cod'

export interface Order {
  id: string
  placedAt: string
  method: PaymentMethodId
  methodLabel: string
  lines: BagLine[]
  totals: { mrp: number; discount: number; coupon: number; couponCode: string | null; delivery: number; payable: number }
  address: Address
  delivery: { date: string; slot: string }
}
