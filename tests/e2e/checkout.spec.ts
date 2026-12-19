import { expect, payable, payButton, test } from './helpers'

test('pays with each method and shows the receipt details', async ({ page, seedBag }) => {
  const flows: [string, () => Promise<void>][] = [
    ['UPI (PhonePe)', () => page.getByRole('radio', { name: 'PhonePe', exact: true }).check()],
    ['RuPay card ending 4242', async () => {
      await page.getByRole('radio', { name: /^Card/ }).check()
      await page.getByLabel('CVV').fill('123')
    }],
    ['Net banking (Yes Bank)', async () => {
      await page.getByRole('radio', { name: /^Net banking/ }).check()
      await page.getByLabel('All banks').selectOption('Yes Bank')
    }],
    ['Cash on delivery', () => page.getByRole('radio', { name: /^Cash on delivery/ }).check()],
  ]
  for (const [label, choose] of flows) {
    await seedBag([['ram-cup', 'dug', 1]], 'IDES15')
    await page.goto('/checkout')
    await expect(payable(page)).toHaveText('₹2,499')
    await choose()
    await payButton(page).click()
    await expect(page).toHaveURL(/\/success$/)
    await expect(page.getByText(label, { exact: true })).toBeVisible()
    await expect(page.getByTestId('paid')).toHaveText('₹2,499')
    await expect(page.getByTestId('order-id')).toHaveText(/^SH-[A-Z2-9]{6}$/)
  }
})

test('validates a new card and never stores it', async ({ page, seedBag }) => {
  await seedBag([['ram-cup', 'dug', 1]])
  await page.goto('/checkout')
  await page.getByRole('radio', { name: /^Card/ }).check()
  await page.getByRole('radio', { name: 'New card' }).check()
  const number = page.getByLabel('Card number')
  await number.pressSequentially('5555555555554445')
  await expect(number).toHaveValue('5555 5555 5555 4445')
  await expect(page.getByTestId('network')).toHaveText('Mastercard')
  await page.keyboard.press('Tab')
  await expect(page.getByText('One of the digits looks wrong')).toBeVisible()
  await expect(payButton(page)).toBeDisabled()
  await number.fill('6521111111111117')
  await expect(page.getByTestId('network')).toHaveText('RuPay')
  await page.getByRole('button', { name: 'Fill in a test card' }).click()
  await expect(page.getByTestId('network')).toHaveText('Visa')
  await expect(payButton(page)).toBeEnabled()
  // Enter submits from the last field.
  await page.getByLabel('Name on card').press('Enter')
  await expect(page.getByText('Visa card ending 1111')).toBeVisible()
  const stored = await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }))
  expect(stored.replace(/\s/g, '')).not.toContain('4111111111111111')
})

test('fail@upi is declined, can be retried, and keeps the bag', async ({ page, seedBag }) => {
  await seedBag([['ram-cup', 'dug', 1]])
  await page.goto('/checkout')
  await page.getByRole('radio', { name: 'Enter UPI ID' }).check()
  const upi = page.getByLabel('UPI ID', { exact: true }).and(page.locator('input:not([type=radio])'))
  await upi.fill('me@gmail.com')
  await upi.blur()
  await expect(page.getByText('That looks like an email')).toBeVisible()
  await expect(payButton(page)).toBeDisabled()
  await upi.fill('fail@upi')
  await payButton(page).click()
  const failure = page.getByRole('dialog', { name: 'Payment didn’t go through' })
  await expect(failure).toBeVisible()
  await failure.getByRole('button', { name: 'Try again' }).click()
  await expect(page.getByText('Processing your payment')).toBeVisible()
  await expect(failure).toBeVisible()
  await failure.getByRole('button', { name: 'Use another way to pay' }).click()
  await upi.fill('asha@okaxis')
  await payButton(page).click()
  await expect(page.getByRole('heading', { name: 'Payment successful' })).toBeVisible()
})

test('two fast taps start one payment', async ({ page, seedBag }) => {
  await seedBag([['ram-cup', 'dug', 1]])
  await page.goto('/checkout')
  await page.getByRole('radio', { name: 'Paytm', exact: true }).check()
  // Each payment begins with the mock's 2.4 second timer, so count those.
  const started = await payButton(page).evaluate(async (button: HTMLButtonElement) => {
    const original = window.setTimeout
    let count = 0
    window.setTimeout = ((fn: TimerHandler, ms?: number, ...rest: unknown[]) => {
      if (ms === 2400) count++
      return original(fn, ms, ...rest)
    }) as typeof window.setTimeout
    button.click()
    button.click()
    await new Promise(requestAnimationFrame)
    button.click()
    window.setTimeout = original
    return count
  })
  expect(started).toBe(1)
  await expect(page.getByRole('heading', { name: 'Payment successful' })).toBeVisible()
})

test('cash on delivery stops at 5,000', async ({ page, seedBag }) => {
  await seedBag([['bronze-cat', 'used', 1]])
  await page.goto('/checkout')
  await expect(payable(page)).toHaveText('₹4,999')
  await expect(page.getByRole('radio', { name: /^Cash on delivery/ })).toBeEnabled()
  await seedBag([['bronze-cat', 'used', 2]])
  await page.goto('/checkout')
  await expect(page.getByRole('radio', { name: /^Cash on delivery/ })).toBeDisabled()
  await expect(page.getByText('Only for orders under ₹5,000')).toBeVisible()
})

test('adds an address and delivers to it', async ({ page, seedBag }) => {
  await seedBag([['ram-cup', 'dug', 1]])
  await page.goto('/checkout')
  await page.getByRole('button', { name: 'Change delivery address' }).click()
  await page.getByRole('button', { name: 'Add new' }).click()
  const save = page.getByRole('button', { name: 'Save and deliver here' })
  await save.click()
  await expect(page.getByLabel('Full name')).toBeFocused()
  await page.getByLabel('Full name').fill('Ravi Menon')
  await page.getByLabel('Mobile number').fill('9123456780')
  await page.getByLabel('Flat, house or building').fill('7B, Lake View')
  await page.getByLabel('Street or area').fill('MG Road')
  await page.getByLabel('PIN code').fill('682016')
  await page.getByLabel('City').fill('Kochi')
  await page.getByLabel('State', { exact: true }).selectOption('Kerala')
  await save.click()
  await expect(page.getByText('7B, Lake View, MG Road, Kochi, Kerala 682016')).toBeVisible()
  await expect(page).toHaveURL(/\/checkout$/)
})

test('success survives refresh, empties the bag, and cannot be revisited by Back', async ({ page, seedBag }) => {
  await seedBag([['ram-cup', 'dug', 1]])
  await page.goto('/bag')
  await page.getByRole('link', { name: 'Go to checkout' }).click()
  await page.getByRole('radio', { name: 'Google Pay', exact: true }).check()
  await payButton(page).click()
  const id = await page.getByTestId('order-id').textContent()
  await page.reload()
  await expect(page.getByTestId('order-id')).toHaveText(id!)
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download receipt' }).click()
  expect((await download).suggestedFilename()).toBe(`second-hand-${id}.png`)
  await page.goBack()
  await expect(page.getByRole('heading', { name: 'Your bag is empty' })).toBeVisible()
  await page.goForward()
  await page.getByRole('button', { name: 'Continue shopping' }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('link', { name: 'Bag, 0 items' })).toBeVisible()
})

test('direct visits with nothing to show go somewhere useful', async ({ page }) => {
  await page.goto('/checkout')
  await expect(page).toHaveURL(/\/bag$/)
  await page.goto('/success')
  await expect(page).toHaveURL(/\/$/)
  await page.goto('/1066')
  await expect(page.getByRole('heading', { name: 'Wrong turn in time' })).toBeVisible()
})
