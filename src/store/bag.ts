import { useMemo } from 'react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { coupons } from '@/data/coupons'
import { findProduct, findVariant } from '@/data/products'
import { priceBag } from '@/lib/pricing'
import type { BagLine, PricedLine, VariantId } from '@/types'

export const MAX_QTY = 10

interface BagState {
  lines: BagLine[]
  couponCode: string | null
  wishlist: string[]
  add: (productId: string, variantId: VariantId, qty?: number) => void
  setQty: (productId: string, variantId: VariantId, qty: number) => void
  setVariant: (productId: string, from: VariantId, to: VariantId) => void
  remove: (productId: string, variantId: VariantId) => void
  /** Put a removed line back where it was. */
  restore: (line: BagLine, index: number) => void
  toggleWish: (productId: string) => void
  applyCoupon: (code: string | null) => void
  clear: () => void
}

export const sameLine = (a: BagLine, productId: string, variantId: VariantId) =>
  a.productId === productId && a.variantId === variantId
const clamp = (qty: number) => Math.max(1, Math.min(MAX_QTY, Math.trunc(qty) || 1))

/** Merge a line into the list, adding quantities when it is already there. */
function merge(lines: BagLine[], line: BagLine, index = lines.length): BagLine[] {
  if (lines.some((l) => sameLine(l, line.productId, line.variantId))) {
    return lines.map((l) => (sameLine(l, line.productId, line.variantId) ? { ...l, qty: clamp(l.qty + line.qty) } : l))
  }
  return [...lines.slice(0, index), { ...line, qty: clamp(line.qty) }, ...lines.slice(index)]
}

/** Saved data can be stale or hand-edited, so keep only what still makes sense. */
function clean(saved: unknown): Pick<BagState, 'lines' | 'couponCode' | 'wishlist'> {
  const s = (saved ?? {}) as Partial<BagState>
  const lines = (Array.isArray(s.lines) ? s.lines : []).filter((l) => l && findVariant(l.productId, l.variantId))
  return {
    lines: lines.reduce<BagLine[]>((all, l) => merge(all, { productId: l.productId, variantId: l.variantId, qty: l.qty }), []),
    couponCode: coupons.some((c) => c.code === s.couponCode) ? (s.couponCode ?? null) : null,
    wishlist: (Array.isArray(s.wishlist) ? s.wishlist : []).filter((id) => findProduct(id)),
  }
}

export const useBag = create<BagState>()(
  persist(
    (set) => ({
      lines: [],
      couponCode: null,
      wishlist: [],
      add: (productId, variantId, qty = 1) => set((s) => ({ lines: merge(s.lines, { productId, variantId, qty }) })),
      setQty: (productId, variantId, qty) =>
        set((s) => ({ lines: s.lines.map((l) => (sameLine(l, productId, variantId) ? { ...l, qty: clamp(qty) } : l)) })),
      setVariant: (productId, from, to) =>
        set((s) => {
          const index = s.lines.findIndex((l) => sameLine(l, productId, from))
          const line = s.lines[index]
          if (!line || from === to) return s
          return { lines: merge(s.lines.filter((l) => l !== line), { ...line, variantId: to }, index) }
        }),
      remove: (productId, variantId) => set((s) => ({ lines: s.lines.filter((l) => !sameLine(l, productId, variantId)) })),
      restore: (line, index) => set((s) => ({ lines: merge(s.lines, line, index) })),
      toggleWish: (productId) =>
        set((s) => ({
          wishlist: s.wishlist.includes(productId) ? s.wishlist.filter((id) => id !== productId) : [...s.wishlist, productId],
        })),
      applyCoupon: (couponCode) => set({ couponCode }),
      clear: () => set({ lines: [], couponCode: null }),
    }),
    {
      name: 'second-hand:bag',
      version: 1,
      partialize: ({ lines, couponCode, wishlist }) => ({ lines, couponCode, wishlist }),
      merge: (saved, current) => ({ ...current, ...clean(saved) }),
    },
  ),
)

// Keep other open tabs in step.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === 'second-hand:bag') void useBag.persist.rehydrate()
  })
}

export function joinLines(lines: BagLine[]): PricedLine[] {
  return lines.flatMap((line) => {
    const product = findProduct(line.productId)
    const variant = findVariant(line.productId, line.variantId)
    return product && variant ? [{ ...line, product, variant }] : []
  })
}

/** Every screen reads its lines, coupon and totals from here. */
export function useBagTotals() {
  const bagLines = useBag((s) => s.lines)
  const code = useBag((s) => s.couponCode)
  return useMemo(() => {
    const lines = joinLines(bagLines)
    const coupon = coupons.find((c) => c.code === code) ?? null
    return { lines, coupon, totals: priceBag(lines, coupon, new Date()) }
  }, [bagLines, code])
}
