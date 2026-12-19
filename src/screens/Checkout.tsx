import { useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { AddressSection } from '@/components/AddressSection'
import { Icon } from '@/components/Icon'
import { PaymentSection } from '@/components/PaymentSection'
import { PriceBreakdown } from '@/components/PriceBreakdown'
import { Sheet } from '@/components/Sheet'
import { usePayment } from '@/components/usePayment'
import { slots } from '@/data/checkout'
import { variantInfo } from '@/data/eras'
import { cutout } from '@/data/products'
import { addDays, formatDay, parseDay, toDayString } from '@/lib/dates'
import { rupees } from '@/lib/money'
import { pay as requestPayment, PaymentError } from '@/services/api'
import { useBag, useBagTotals } from '@/store/bag'
import { useCheckout } from '@/store/checkout'
import css from './Checkout.module.css'

type Status = 'idle' | 'paying' | 'placed'

export function Checkout() {
  const { lines, coupon, totals } = useBagTotals()
  const clear = useBag((s) => s.clear)
  const bagLines = useBag((s) => s.lines)
  const { addresses, addressId, completeOrder } = useCheckout()
  const payment = usePayment(totals.payable)
  const navigate = useNavigate()

  const days = useMemo(() => [3, 4, 5, 6].map((n) => toDayString(addDays(new Date(), n))), [])
  const [day, setDay] = useState(days[0]!)
  const [slot, setSlot] = useState(slots[0]!.id)
  const [status, setStatus] = useState<Status>('idle')
  const [failure, setFailure] = useState<string | null>(null)
  const [expanded, setExpanded] = useState(false)
  // A ref, because two fast taps can both land before React re-renders.
  const busy = useRef(false)

  if (status === 'placed') return <div className={css.blank} />
  if (lines.length === 0) return <Navigate to="/bag" replace />

  const placeOrder = async () => {
    if (busy.current || payment.missing || !payment.method) return
    busy.current = true
    setFailure(null)
    setStatus('paying')
    const { method, label } = payment
    try {
      const upiId = method === 'upi' && payment.upiApp === 'id' ? payment.upiId : undefined
      const { orderId } = await requestPayment({ method, amount: totals.payable, upiId })
      completeOrder({
        id: orderId,
        placedAt: new Date().toISOString(),
        method,
        methodLabel: label,
        lines: bagLines,
        totals: {
          mrp: totals.mrp, discount: totals.discount, coupon: totals.coupon, delivery: totals.delivery, payable: totals.payable,
          couponCode: totals.coupon > 0 ? (coupon?.code ?? null) : null,
        },
        address: addresses.find((a) => a.id === addressId) ?? addresses[0]!,
        delivery: { date: day, slot: slots.find((s) => s.id === slot)!.hours },
      })
      setStatus('placed')
      clear()
      navigate('/success', { replace: true, viewTransition: true })
    } catch (error) {
      setStatus('idle')
      setFailure(error instanceof PaymentError ? error.message : 'Something went wrong on our side. You have not been charged.')
    } finally {
      busy.current = false
    }
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    void placeOrder()
  }

  const paying = status === 'paying'
  const verb = payment.method === 'cod' ? 'Place order' : 'Pay'

  return (
    <form className={css.page} onSubmit={onSubmit} noValidate aria-busy={paying}>
      <div className={css.main} inert={paying}>
        <Link to="/bag" viewTransition className="link"><Icon name="left" size={18} /> Back to bag</Link>
        <h1>Checkout</h1>
        <AddressSection />

        <section aria-labelledby="slot-heading">
          <h2 id="slot-heading">Delivery slot</h2>
          <fieldset className={css.days}>
            <legend className="sr-only">Day</legend>
            {days.map((d) => (
              <label key={d}><input type="radio" name="day" checked={d === day} onChange={() => setDay(d)} />{formatDay(parseDay(d))}</label>
            ))}
          </fieldset>
          <fieldset className={css.days}>
            <legend className="sr-only">Time</legend>
            {slots.map((s) => (
              <label key={s.id}><input type="radio" name="slot" checked={s.id === slot} onChange={() => setSlot(s.id)} /><span>{s.name}<small>{s.hours}</small></span></label>
            ))}
          </fieldset>
        </section>

        <PaymentSection pay={payment} />
      </div>

      <aside className={css.summary} aria-label="Order summary" data-open={expanded || undefined}>
        <h2>Order summary</h2>
        <div id="summary-details" className={css.details}>
          <ul>
            {lines.map((l) => (
              <li key={`${l.productId}-${l.variantId}`}>
                <span className={css.thumb} data-era={l.product.era}><img src={cutout(l.productId)} alt="" /></span>
                <span>{l.product.name}<small>{variantInfo[l.variantId].name}, quantity {l.qty}</small></span>
                <b>{rupees(l.variant.price * l.qty)}</b>
              </li>
            ))}
          </ul>
          <PriceBreakdown totals={totals} coupon={coupon} hideTotal />
        </div>
        <div className={css.total}>
          <p><span>Amount payable</span><strong data-testid="payable">{rupees(totals.payable)}</strong></p>
          <button type="button" className={css.toggle} aria-expanded={expanded} aria-controls="summary-details" onClick={() => setExpanded(!expanded)}>
            {expanded ? 'Hide' : 'View'} details
          </button>
        </div>
        <button type="submit" className={`btn block ${css.pay}`} disabled={Boolean(payment.missing) || paying} aria-describedby="pay-hint">
          {paying ? <><span className={css.spinner} aria-hidden="true" /> Processing</> : `${verb} ${rupees(totals.payable)}`}
        </button>
        <p id="pay-hint" className={css.hint}>{payment.missing ?? 'Demo checkout. You won’t be charged'}</p>
      </aside>

      {paying && (
        <div className={css.overlay} role="status">
          <div>
            <span className={css.clock} aria-hidden="true" />
            <strong>{payment.method === 'cod' ? 'Placing your order' : `Processing your payment of ${rupees(totals.payable)}`}</strong>
            <p>Please keep this page open.</p>
          </div>
        </div>
      )}

      {failure && (
        <Sheet title="Payment didn’t go through" onClose={() => setFailure(null)}>
          <div className={css.failure}>
            <Icon name="alert" size={40} />
            <p role="alert">{failure}</p>
            <p>Your bag and coupon are just as you left them.</p>
            <button type="button" className="btn block" onClick={() => void placeOrder()}>Try again</button>
            <button type="button" className="btn ghost block" onClick={() => setFailure(null)}>Use another way to pay</button>
          </div>
        </Sheet>
      )}
    </form>
  )
}
