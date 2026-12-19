# Second Hand

A shop for pre-owned history, stocked by time travellers. Browse relics, fill a bag, find a coupon, pay (pretend) and get a receipt.

**Live: https://second-hand-relics.vercel.app**

**[Watch the demo](docs/demo.mp4)** (80 seconds, recorded on a phone)

![The product grid on a desktop](docs/listing.png)

Nothing is for sale. The objects are real and photographed by museums; the brands, prices and payments are made up.

## Screens

| | Desktop (1440px) | Mobile (360px) |
| --- | --- | --- |
| **Product listing** | <img src="docs/screenshots/desktop-1-listing.png" width="560" alt="Product listing on a desktop"> | <img src="docs/screenshots/mobile-1-listing.png" width="180" alt="Product listing on a phone"> |
| **Coupons** | <img src="docs/screenshots/desktop-2-coupons.png" width="560" alt="Coupons on a desktop"> | <img src="docs/screenshots/mobile-2-coupons.png" width="180" alt="Coupons on a phone"> |
| **Bag** | <img src="docs/screenshots/desktop-3-bag.png" width="560" alt="Bag on a desktop"> | <img src="docs/screenshots/mobile-3-bag.png" width="180" alt="Bag on a phone"> |
| **Checkout** | <img src="docs/screenshots/desktop-4-checkout.png" width="560" alt="Checkout on a desktop"> | <img src="docs/screenshots/mobile-4-checkout.png" width="180" alt="Checkout on a phone"> |
| **Payment success** | <img src="docs/screenshots/desktop-5-success.png" width="560" alt="Payment success on a desktop"> | <img src="docs/screenshots/mobile-5-success.png" width="180" alt="Payment success on a phone"> |

## Run it

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run build` | Type-check and build to `dist/` |
| `npm test` | Unit tests for prices, coupons and validation |
| `npm run test:e2e` | Build, then browser tests at 360px and 1440px. Run `npx playwright install chromium` once first |
| `npm run lint` | ESLint |

## Things to try

- **Drag the dial** on the first screen, or use its arrows or the keyboard. It travels between eras and filters the shop.
- Each relic comes in three versions, depending on **when it was collected**: dug up, mid-life or the day it was made.
- Pay with the UPI ID **`fail@upi`** to see a declined payment and retry.
- Choose Card, then New card, then **Fill in a test card**. Please don't type a real one.
- Open `/?mock=error` to see the catalogue fail and recover.

## How it behaves

- Delivery is free *above* ₹999, so an order of exactly ₹999 pays ₹49. It is judged before the coupon, so a coupon never costs you free delivery.
- If the bag drops below a coupon's minimum, the coupon pauses, says how much to add, and resumes by itself.
- Cash on delivery is offered when the amount payable is under ₹5,000.
- The bag empties as soon as payment succeeds, so going Back can't place the order twice.
- The bag, coupon, wishlist, addresses and last order are kept in local storage. Card details, CVVs and typed UPI IDs are kept in memory only, except that a UPI ID used to pay appears on that order's receipt.

The thinking behind the design, the trade-offs and what I would improve are in [the design notes](docs/DESIGN.md).

## Structure

```
src/
  data/        products, eras, coupons, banks, addresses
  services/    mock catalogue and payment, with delays
  lib/         pricing, coupons, card, UPI and address rules (no React)
  store/       bag, checkout and toast state (Zustand)
  components/  shared pieces, including the dial
  screens/     one file per screen
scripts/       downloads museum photos and cuts out the backgrounds
tests/         unit and end-to-end
```

The bag stores only product IDs, versions, quantities and a coupon code. Every total on every screen comes from `priceBag` in `src/lib/pricing.ts`.

Built with React, TypeScript, Vite, Zustand, Motion and CSS Modules.

## Images

Photographs are public domain, from the [Cleveland Museum of Art](https://www.clevelandart.org/open-access) and [The Metropolitan Museum of Art](https://www.metmuseum.org/about-the-met/policies-and-documents/open-access). Each object is linked on the `/credits` page. To rebuild the images, run `uv run scripts/build_images.py`.
