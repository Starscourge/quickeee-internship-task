import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { Icon } from '@/components/Icon'
import { coupons } from '@/data/coupons'
import { bestCoupon, checkCoupon, normaliseCode, type CouponCheck } from '@/lib/coupons'
import { formatDate, parseDay } from '@/lib/dates'
import { rupees } from '@/lib/money'
import { useBag, useBagTotals } from '@/store/bag'
import { useToast } from '@/store/toast'
import type { Coupon } from '@/types'
import css from './Coupons.module.css'

export function Coupons() {
  const { lines } = useBagTotals()
  const { couponCode, applyCoupon } = useBag()
  const show = useToast((s) => s.show)
  const navigate = useNavigate()
  const [typed, setTyped] = useState('')
  const [error, setError] = useState<string | null>(null)

  const now = new Date()
  const checked = coupons.map((coupon) => ({ coupon, check: checkCoupon(coupon, lines, now) }))
  const saving = (c: CouponCheck) => (c.ok ? c.saving : 0)
  const available = checked.filter((c) => c.check.ok).sort((a, b) => saving(b.check) - saving(a.check))
  const unavailable = checked.filter((c) => !c.check.ok)
  const best = bestCoupon(coupons, lines, now)

  const apply = (coupon: Coupon, check: CouponCheck) => {
    if (!check.ok) return
    applyCoupon(coupon.code)
    show(`${coupon.code} applied. You save ${rupees(check.saving)}`)
    navigate('/bag', { viewTransition: true })
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const code = normaliseCode(typed)
    if (!code) return setError('Enter a coupon code')
    const match = checked.find((c) => c.coupon.code === code)
    if (!match) return setError(`We don’t have a coupon called ${code}. Check the spelling`)
    if (!match.check.ok) return setError(`${code} can’t be used yet. ${match.check.reason}`.replace('yet. This coupon has expired', 'any more. It has expired'))
    apply(match.coupon, match.check)
  }

  const ticket = ({ coupon, check }: (typeof checked)[number]) => (
    <Ticket key={coupon.code} coupon={coupon} check={check} best={best?.code === coupon.code} applied={couponCode === coupon.code}
      onApply={() => apply(coupon, check)} onRemove={() => applyCoupon(null)} />
  )

  return (
    <div className={css.page}>
      <Link to="/bag" viewTransition className="link"><Icon name="left" size={18} /> Back to bag</Link>
      <h1 className="display">Coupons</h1>

      <form className={css.form} onSubmit={onSubmit} noValidate>
        <label htmlFor="code">Have a code?</label>
        <div>
          <input id="code" value={typed} onChange={(e) => { setTyped(e.target.value); setError(null) }} placeholder="Enter code" autoCapitalize="characters"
            autoComplete="off" spellCheck={false} maxLength={24} aria-invalid={Boolean(error)} aria-describedby={error ? 'code-error' : undefined} />
          <button type="submit" className="btn">Apply</button>
        </div>
        <p id="code-error" className={css.error} role="alert">{error}</p>
      </form>

      <section aria-labelledby="available">
        <h2 id="available">Available</h2>
        {available.length > 0 ? <ul className={css.list}>{available.map(ticket)}</ul> : (
          <p className={css.none}>{lines.length === 0 ? 'Add something to your bag and coupons will open up.' : 'None yet. See below for what unlocks each one.'}</p>
        )}
      </section>
      <section aria-labelledby="unavailable">
        <h2 id="unavailable">Unavailable</h2>
        <ul className={css.list}>{unavailable.map(ticket)}</ul>
      </section>
    </div>
  )
}

function Ticket({ coupon, check, best, applied, onApply, onRemove }: {
  coupon: Coupon; check: CouponCheck; best: boolean; applied: boolean; onApply: () => void; onRemove: () => void
}) {
  const show = useToast((s) => s.show)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(coupon.code)
      show(`Copied ${coupon.code}`)
    } catch {
      show(`Couldn’t copy. The code is ${coupon.code}`)
    }
  }
  return (
    <li className={css.ticket} data-off={!check.ok || undefined}>
      <div className={css.stub}>
        <span className="display">{coupon.offer.type === 'flat' ? rupees(coupon.offer.amount) : `${coupon.offer.percent}%`}</span>
        <span>off</span>
      </div>
      <div className={css.body}>
        {best && <p className={css.best}>Best offer</p>}
        <h3>{coupon.title}</h3>
        <p>{coupon.description}</p>
        <button type="button" className={css.code} onClick={copy} aria-label={`Copy code ${coupon.code}`}>{coupon.code} <Icon name="copy" size={16} /></button>
        <p className={css.small}>
          Minimum order {rupees(coupon.minOrder)}. {!check.ok && check.code === 'expired' ? 'Expired' : 'Valid until'} {formatDate(parseDay(coupon.expires))}
        </p>
        <details><summary>Terms</summary><ul>{coupon.terms.map((t) => <li key={t}>{t}</li>)}</ul></details>
        {check.ok ? (
          <div className={css.apply}>
            <strong>You save {rupees(check.saving)}</strong>
            {applied ? <button type="button" className="btn ghost" onClick={onRemove}>Remove</button>
              : <button type="button" className="btn" onClick={onApply} aria-label={`Apply ${coupon.code}`}>Apply</button>}
          </div>
        ) : <p className={css.reason}>{check.reason}</p>}
      </div>
    </li>
  )
}
