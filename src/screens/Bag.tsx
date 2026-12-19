import { Link } from 'react-router'
import { Icon } from '@/components/Icon'
import { Notice } from '@/components/Notice'
import { Price } from '@/components/Price'
import { PriceBreakdown } from '@/components/PriceBreakdown'
import { Stepper } from '@/components/Stepper'
import { variantInfo } from '@/data/eras'
import { cutout } from '@/data/products'
import { rupees } from '@/lib/money'
import { FREE_DELIVERY_ABOVE } from '@/lib/pricing'
import { useBag, useBagTotals } from '@/store/bag'
import { useToast } from '@/store/toast'
import type { PricedLine, VariantId } from '@/types'
import css from './Bag.module.css'

export function Bag() {
  const { lines, coupon, totals } = useBagTotals()
  const { applyCoupon, wishlist } = useBag()

  if (lines.length === 0) {
    return (
      <div className={css.page}>
        <h1 className="sr-only">Your bag</h1>
        <Notice image={cutout('two-face-flask')} title="Your bag is empty" action={<Link className="btn" to="/" viewTransition>Browse relics</Link>}>
          {wishlist.length > 0 ? `You have ${wishlist.length} saved in your wishlist.` : 'About 3,500 years of stock is waiting.'}
        </Notice>
      </div>
    )
  }

  const check = totals.couponCheck
  return (
    <div className={css.page}>
      <h1 className="display">Your bag</h1>
      <div className={css.columns}>
        <div>
          <FreeDelivery gap={totals.freeDeliveryGap} subtotal={totals.subtotal} />
          <ul className={css.lines} aria-label="Items in your bag">
            {lines.map((line, i) => <Line key={`${line.productId}-${line.variantId}`} line={line} index={i} />)}
          </ul>
        </div>

        <div className={css.side}>
          <section className={css.coupon} aria-label="Coupon">
            <Icon name="ticket" size={26} />
            {coupon ? (
              <>
                <div>
                  <strong>{coupon.code} {check?.ok ? 'applied' : 'paused'}</strong>
                  <p className={check?.ok ? css.good : css.warn}>
                    {check?.ok ? `You save ${rupees(check.saving)} with this coupon` : check?.reason.replace('to unlock', 'to use it again')}
                  </p>
                </div>
                <button type="button" className="link" onClick={() => applyCoupon(null)} aria-label={`Remove coupon ${coupon.code}`}>Remove</button>
                <Link to="/coupons" viewTransition className={`link ${css.change}`}>See all coupons</Link>
              </>
            ) : (
              <>
                <div><strong>Have a coupon?</strong><p>Find the best one for this bag</p></div>
                <Link to="/coupons" viewTransition className="link">View coupons</Link>
              </>
            )}
          </section>

          <section aria-labelledby="price-heading">
            <h2 id="price-heading">Price details</h2>
            <PriceBreakdown totals={totals} coupon={coupon} />
            {totals.savings > 0 && <p className={css.saving}>You’re saving {rupees(totals.savings)} on this order</p>}
          </section>

          <div className={css.bar}>
            <p><small>Amount payable</small><strong>{rupees(totals.payable)}</strong></p>
            <Link to="/checkout" viewTransition className="btn">Go to checkout</Link>
          </div>
        </div>
      </div>
    </div>
  )
}

function FreeDelivery({ gap, subtotal }: { gap: number; subtotal: number }) {
  return (
    <div className={css.delivery}>
      <p role="status">{gap > 0 ? <>Add <strong>{rupees(gap)}</strong> more for free delivery</> : <strong>You’ve got free delivery</strong>}</p>
      <div className={css.track} aria-hidden="true"><span style={{ transform: `scaleX(${gap > 0 ? subtotal / (FREE_DELIVERY_ABOVE + 1) : 1})` }} /></div>
    </div>
  )
}

function Line({ line, index }: { line: PricedLine; index: number }) {
  const { product, variant, qty } = line
  const { setQty, setVariant, remove, restore, toggleWish } = useBag()
  const show = useToast((s) => s.show)
  const saved = { productId: product.id, variantId: variant.id, qty }

  const onRemove = () => {
    remove(product.id, variant.id)
    show(`Removed ${product.name}`, { label: 'Undo', run: () => restore(saved, index) })
  }
  const onWish = () => {
    const already = useBag.getState().wishlist.includes(product.id)
    if (!already) toggleWish(product.id)
    remove(product.id, variant.id)
    show(`Moved ${product.name} to your wishlist`, {
      label: 'Undo',
      run: () => {
        restore(saved, index)
        if (!already && useBag.getState().wishlist.includes(product.id)) toggleWish(product.id)
      },
    })
  }

  return (
    <li className={css.line}>
      <div className={css.tile} data-era={product.era}><img src={cutout(product.id)} alt="" /></div>
      <div className={css.info}>
        <h2>{product.name}</h2>
        <p className={css.brand}>{product.brand}</p>
        <label className={css.variant}>
          <span className="sr-only">Version of {product.name}</span>
          <select value={variant.id} onChange={(e) => setVariant(product.id, variant.id, e.target.value as VariantId)}>
            {product.variants.map((v) => <option key={v.id} value={v.id}>{variantInfo[v.id].name}, {rupees(v.price)}</option>)}
          </select>
          <Icon name="down" size={16} />
        </label>
        <Price price={variant.price * qty} mrp={variant.mrp * qty} />
        {qty > 1 && <p className={css.each}>{rupees(variant.price)} each</p>}
      </div>
      <div className={css.actions}>
        <Stepper value={qty} label={product.name} onChange={(n) => setQty(product.id, variant.id, n)} />
        <button type="button" className="link" onClick={onRemove} aria-label={`Remove ${product.name}`}>Remove</button>
        <button type="button" className="link" onClick={onWish} aria-label={`Move to wishlist: ${product.name}`}>Move to wishlist</button>
      </div>
    </li>
  )
}
