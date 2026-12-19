import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { expect, payButton, test } from './helpers'

async function checkScreen(page: Page, name: string) {
  const layout = await page.evaluate(() => {
    const footer = document.querySelector('footer')!
    const box = footer.getBoundingClientRect()
    const points = [0.05, 0.5, 0.95].map((x) => document.elementFromPoint(box.left + box.width * x, box.top + box.height / 2))
    return {
      text: footer.textContent,
      onTop: points.every((el) => footer.contains(el)),
      atBottom: Math.abs(box.bottom - window.innerHeight) < 1,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    }
  })
  expect.soft(layout, name).toEqual({ text: 'Made with ❤️ by Tushman Khalse', onTop: true, atBottom: true, overflow: 0 })
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect.soft(violations.map((v) => `${name}: ${v.id} ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([])
}

test('footer, width and accessibility hold on every screen', async ({ page, seedBag }) => {
  test.slow()
  await page.goto('/')
  await checkScreen(page, 'loading')
  await expect(page.getByText('27 relics')).toBeVisible()
  await checkScreen(page, 'listing')
  for (const era of ['egypt', 'classical', 'andes', 'medieval', 'edo', 'gilded']) {
    await page.goto(`/?era=${era}`)
    await expect(page.getByText(/relics from/)).toBeVisible()
    await checkScreen(page, era)
  }
  await page.getByRole('button', { name: /^Choose a version/ }).first().click()
  await checkScreen(page, 'version sheet')
  for (const path of ['/bag', '/coupons', '/credits', '/nowhere']) {
    await page.goto(path)
    await checkScreen(page, `${path} with an empty bag`)
  }
  await seedBag([['ram-cup', 'dug', 1], ['roman-key', 'mint', 2]], 'IDES15')
  for (const path of ['/bag', '/coupons', '/checkout']) {
    await page.goto(path)
    await checkScreen(page, path)
  }
  await page.getByRole('radio', { name: /^Card/ }).check()
  await page.getByRole('radio', { name: 'New card' }).check()
  await checkScreen(page, 'card form')
  await page.getByRole('button', { name: 'Fill in a test card' }).click()
  await payButton(page).click()
  await expect(page.getByText('Processing your payment')).toBeVisible()
  const covered = await page.evaluate(() => {
    const y = window.innerHeight - 10
    return !document.querySelector('footer')!.contains(document.elementFromPoint(window.innerWidth / 2, y))
  })
  expect(covered, 'footer while paying').toBe(false)
  await expect(page.getByRole('heading', { name: 'Payment successful' })).toBeVisible()
  await checkScreen(page, 'success')
})

test('a purchase works with only a keyboard', async ({ page }) => {
  const tabTo = async (name: RegExp) => {
    for (let i = 0; i < 80; i++) {
      await page.keyboard.press('Tab')
      const label = await page.evaluate(() => {
        const el = document.activeElement as HTMLInputElement | null
        return el?.getAttribute('aria-label') ?? el?.labels?.[0]?.textContent ?? el?.textContent ?? ''
      })
      if (name.test(label)) return
    }
    throw new Error(`Never reached ${name}`)
  }
  await page.goto('/')
  await expect(page.getByText('27 relics')).toBeVisible()
  await tabTo(/^Choose a version of Hedgehog/)
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toBeFocused()
  await tabTo(/^Add to bag/)
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toBeHidden()
  await page.keyboard.press('Shift+Tab')
  await page.goto('/bag')
  await tabTo(/^Go to checkout/)
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'Checkout' })).toBeVisible()
  await tabTo(/^UPI/)
  await page.keyboard.press('Tab')
  await page.keyboard.press('Space')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'Payment successful' })).toBeVisible()
})
