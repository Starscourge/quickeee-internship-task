import { expect, payable, test } from './helpers'

const prices = async (page: import('@playwright/test').Page) =>
  (await page.locator('li[data-era] strong').allTextContents()).map((t) => Number(t.replace(/\D/g, '')))

test('shows a loading state, then the catalogue', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('ul[aria-busy=true]')).toBeVisible()
  await expect(page.getByText('27 relics')).toBeVisible()
  expect(await prices(page)).toHaveLength(27)
})

test('sorts by price both ways and by discount', async ({ page }) => {
  await page.goto('/')
  const sort = page.getByLabel('Sort by')
  await sort.selectOption('price-up')
  await expect(page.getByText('27 relics')).toBeVisible()
  const up = await prices(page)
  expect(up).toEqual([...up].sort((a, b) => a - b))
  await sort.selectOption('price-down')
  await expect.poll(() => prices(page)).toEqual([...up].sort((a, b) => b - a))
  await sort.selectOption('discount')
  const off = (await page.locator('li[data-era]').getByText(/% off/).allTextContents()).map((t) => parseInt(t))
  expect(off).toEqual([...off].sort((a, b) => b - a))
})

test('filters, keeps filters on refresh, and has an empty state', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Era', { exact: true }).selectOption('edo')
  await expect(page.getByText('5 relics from Samurai Japan')).toBeVisible()
  await page.getByLabel('Price', { exact: true }).selectOption('u1k')
  await expect(page.getByText('1 relic from Samurai Japan')).toBeVisible()
  await page.reload()
  await expect(page.getByText('1 relic from Samurai Japan')).toBeVisible()
  await page.getByLabel('Search relics').fill('toaster')
  await expect(page.getByRole('heading', { name: 'No relics match' })).toBeVisible()
  await page.getByRole('button', { name: 'Show every relic' }).click()
  await expect(page.getByText('27 relics')).toBeVisible()
})

test('the dial filters by keyboard, arrows and dragging', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('27 relics')).toBeVisible()
  const dial = page.getByRole('slider', { name: 'Travel to an era' })
  await dial.focus()
  await page.keyboard.press('ArrowLeft')
  await expect(page.getByText('5 relics from Gilded Europe')).toBeVisible()
  await expect(dial).toHaveAttribute('aria-valuetext', 'Gilded Europe, around 1902 CE')
  await page.getByRole('button', { name: 'Go back in time' }).click()
  await expect(page.getByText(/from Samurai Japan/)).toBeVisible()

  const box = (await page.getByRole('region', { name: 'Time dial' }).boundingBox())!
  const [x, y] = [box.x + box.width / 2 - 60, box.y + box.height / 2]
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 150, y, { steps: 6 })
  await page.mouse.up()
  await expect(page.getByText(/from Knights and Castles/)).toBeVisible()
})

test('recovers when the catalogue fails to load', async ({ page }) => {
  await page.goto('/?mock=error')
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.getByText('27 relics')).toBeVisible()
})

test('adds a chosen version, and the bag survives a refresh', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /Choose a version of Frog swivel ring/ }).click()
  const sheet = page.getByRole('dialog', { name: 'Frog swivel ring' })
  await sheet.getByRole('radio', { name: /Day it was made/ }).check()
  await sheet.getByRole('button', { name: 'Add to bag' }).click()
  await expect(sheet).toBeHidden()
  await expect(page.getByTestId('bag-count')).toHaveText('1')
  await page.reload()
  await page.getByRole('link', { name: 'Bag, 1 item' }).click()
  await expect(payable(page)).toHaveText('₹4,499')
})

test('bag: quantity, version merge, undo, wishlist and empty state', async ({ page, seedBag }) => {
  await seedBag([['roman-key', 'dug', 1], ['roman-key', 'used', 2]])
  await page.goto('/bag')
  await expect(payable(page)).toHaveText('₹1,197')
  await page.getByLabel('Version of Boar-head key').first().selectOption('used')
  await expect(page.getByLabel('Version of Boar-head key')).toHaveCount(1)
  await expect(page.getByTestId('bag-count')).toHaveText('3')
  await expect(payable(page)).toHaveText('₹1,347')

  await page.getByRole('button', { name: 'One fewer' }).click()
  await expect(page.getByText('Add ₹102 more for free delivery')).toBeVisible()
  await expect(payable(page)).toHaveText('₹947')

  await page.getByRole('button', { name: 'Remove Boar-head key' }).click()
  await expect(page.getByRole('heading', { name: 'Your bag is empty' })).toBeVisible()
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect(payable(page)).toHaveText('₹947')

  await page.getByRole('button', { name: 'Move to wishlist: Boar-head key' }).click()
  await page.getByRole('link', { name: 'Browse relics' }).click()
  await page.getByRole('link', { name: 'Wishlist, 1 saved' }).click()
  await expect(page.getByText('1 relic in your wishlist')).toBeVisible()
})

test('coupons: errors, apply, pause and resume', async ({ page, seedBag }) => {
  await seedBag([['owl-coin', 'dug', 1]])
  await page.goto('/bag')
  await page.getByRole('link', { name: 'View coupons' }).click()
  await expect(page.getByText('Add ₹300 more to unlock')).toBeVisible()

  const code = page.getByLabel('Have a code?')
  const submit = page.getByRole('button', { name: 'Apply', exact: true })
  for (const [typed, message] of [['', 'Enter a coupon code'], ['nope', 'We don’t have a coupon called NOPE'], ['y2k', 'It has expired'], ['firsttrip', 'Add ₹300 more']] as const) {
    await code.fill(typed)
    await submit.click()
    await expect(page.getByRole('alert')).toContainText(message)
  }

  await code.fill('ides15')
  await submit.click()
  await expect(page).toHaveURL(/\/bag$/)
  await expect(page.getByText('IDES15 applied', { exact: true })).toBeVisible()
  await expect(payable(page)).toHaveText('₹474')

  await page.getByRole('link', { name: 'See all coupons' }).click()
  await page.evaluate(() => {
    const bag = JSON.parse(localStorage.getItem('second-hand:bag')!)
    bag.state.lines = [{ productId: 'roman-key', variantId: 'dug', qty: 1 }]
    localStorage.setItem('second-hand:bag', JSON.stringify(bag))
  })
  await page.goto('/bag')
  await expect(page.getByText('IDES15 paused')).toBeVisible()
  await expect(page.getByText('Add ₹200 more to use it again')).toBeVisible()
  await expect(payable(page)).toHaveText('₹348')
  await page.getByRole('button', { name: 'One more' }).click()
  await expect(page.getByText('IDES15 applied', { exact: true })).toBeVisible()
  await expect(payable(page)).toHaveText('₹558')
  await page.getByRole('button', { name: 'Remove coupon IDES15' }).click()
  await expect(payable(page)).toHaveText('₹647')
})
