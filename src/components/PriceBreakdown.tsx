import { rupees } from '@/lib/money'
import type { Totals } from '@/lib/pricing'
import type { Coupon } from '@/types'
import css from './PriceBreakdown.module.css'

export function PriceBreakdown({ totals, coupon, hideTotal = false }: { totals: Totals; coupon: Coupon | null; hideTotal?: boolean }) {
  return (
    <dl className={css.rows}>
      <div><dt>Total MRP</dt><dd>{rupees(totals.mrp)}</dd></div>
      <div className={css.good}><dt>Discount on MRP</dt><dd>−{rupees(totals.discount)}</dd></div>
      <div className={totals.coupon > 0 ? css.good : undefined}>
        <dt>Coupon discount{coupon && totals.coupon > 0 ? ` (${coupon.code})` : ''}</dt>
        <dd>{totals.coupon > 0 ? `−${rupees(totals.coupon)}` : rupees(0)}</dd>
      </div>
      <div className={totals.delivery === 0 ? css.good : undefined}>
        <dt>Delivery fee</dt><dd>{totals.delivery === 0 ? 'Free' : rupees(totals.delivery)}</dd>
      </div>
      {!hideTotal && <div className={css.total}><dt>Amount payable</dt><dd data-testid="payable">{rupees(totals.payable)}</dd></div>}
    </dl>
  )
}
