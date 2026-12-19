import { Navigate, useNavigate } from 'react-router'
import { AddressLines } from '@/components/AddressSection'
import { Icon } from '@/components/Icon'
import { variantInfo } from '@/data/eras'
import { cutout } from '@/data/products'
import { formatDateTime, formatDay, parseDay } from '@/lib/dates'
import { rupees } from '@/lib/money'
import { receiptImage, receiptText } from '@/lib/receipt'
import { joinLines, useBag } from '@/store/bag'
import { useCheckout } from '@/store/checkout'
import { useToast } from '@/store/toast'
import css from './Success.module.css'

export function Success() {
  const order = useCheckout((s) => s.lastOrder)
  const clear = useBag((s) => s.clear)
  const show = useToast((s) => s.show)
  const navigate = useNavigate()
  if (!order) return <Navigate to="/" replace />

  const cod = order.method === 'cod'
  const lines = joinLines(order.lines)

  const download = async () => {
    try {
      const url = URL.createObjectURL(await receiptImage(order))
      Object.assign(document.createElement('a'), { href: url, download: `second-hand-${order.id}.png` }).click()
      setTimeout(() => URL.revokeObjectURL(url), 10_000)
    } catch {
      show('Couldn’t make the receipt. Please try again')
    }
  }
  const share = async () => {
    const text = receiptText(order)
    try {
      if (navigator.share) await navigator.share({ title: `Order ${order.id}`, text })
      else {
        await navigator.clipboard.writeText(text)
        show('Receipt copied. Paste it anywhere')
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) show('Couldn’t share the receipt')
    }
  }
  const onContinue = () => {
    clear()
    navigate('/', { viewTransition: true })
  }

  return (
    <div className={css.page}>
      <div className={css.top}>
        <svg className={css.mark} viewBox="0 0 120 120" aria-hidden="true">
          <circle className={css.face} cx="60" cy="60" r="50" />
          <circle className={css.ring} cx="60" cy="60" r="50" pathLength="1" />
          <path className={css.hand} d="M60 60V24" />
          <path className={css.tick} d="M38 62l15 15 30-33" pathLength="1" />
        </svg>
        <h1>{cod ? 'Order placed' : 'Payment successful'}</h1>
        <p>{cod ? `Please pay ${rupees(order.totals.payable)} when it arrives.` : `We’ve received ${rupees(order.totals.payable)}. Your relics are on their way.`}</p>
      </div>

      <section className={css.eta} aria-label="Estimated delivery">
        <p>Arriving <strong>{formatDay(parseDay(order.delivery.date))}</strong>, {order.delivery.slot}</p>
        <p className={css.muted}>{order.address.name}, <AddressLines address={order.address} /></p>
      </section>

      <dl className={css.facts}>
        <div><dt>Order ID</dt><dd data-testid="order-id">{order.id}</dd></div>
        <div><dt>{cod ? 'To pay on delivery' : 'Amount paid'}</dt><dd data-testid="paid">{rupees(order.totals.payable)}</dd></div>
        <div><dt>Payment method</dt><dd>{order.methodLabel}</dd></div>
        <div><dt>Date and time</dt><dd>{formatDateTime(new Date(order.placedAt))}</dd></div>
      </dl>

      <section aria-labelledby="items-heading">
        <h2 id="items-heading">What you ordered</h2>
        <ul className={css.items}>
          {lines.map((l) => (
            <li key={`${l.productId}-${l.variantId}`}>
              <span className={css.thumb} data-era={l.product.era}><img src={cutout(l.productId)} alt="" /></span>
              <span>{l.product.name}<small>{variantInfo[l.variantId].name}, quantity {l.qty}</small></span>
              <b>{rupees(l.variant.price * l.qty)}</b>
            </li>
          ))}
        </ul>
        {order.totals.discount + order.totals.coupon > 0 && (
          <p className={css.saved}>You saved {rupees(order.totals.discount + order.totals.coupon)}{order.totals.couponCode ? `, including ${order.totals.couponCode}` : ''}</p>
        )}
      </section>

      <div className={css.actions}>
        <button type="button" className="btn block" onClick={onContinue}>Continue shopping</button>
        <button type="button" className="btn ghost" onClick={() => void download()}><Icon name="download" size={20} /> Download receipt</button>
        <button type="button" className="btn ghost" onClick={() => void share()}><Icon name="share" size={20} /> Share</button>
      </div>
    </div>
  )
}
