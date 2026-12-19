import { test as base, expect, type Page } from '@playwright/test'

type Line = [productId: string, variantId: string, qty: number]

/** Fails any test that logs a console error or throws in the page. */
export const test = base.extend<{ seedBag: (lines: Line[], couponCode?: string) => Promise<void> }>({
  page: async ({ page }, provide) => {
    const problems: string[] = []
    page.on('console', (m) => m.type() === 'error' && problems.push(m.text()))
    page.on('pageerror', (e) => problems.push(e.message))
    await provide(page)
    expect(problems).toEqual([])
  },
  seedBag: async ({ page }, provide) => {
    await provide(async (lines, couponCode) => {
      await page.goto('/credits')
      const state = { lines: lines.map(([productId, variantId, qty]) => ({ productId, variantId, qty })), couponCode: couponCode ?? null, wishlist: [] }
      await page.evaluate((v) => localStorage.setItem('second-hand:bag', v), JSON.stringify({ state, version: 1 }))
    })
  },
})
export { expect }

export const payable = (page: Page) => page.getByTestId('payable').first()
export const payButton = (page: Page) => page.getByRole('button', { name: /^(Pay|Place order) ₹/ })
