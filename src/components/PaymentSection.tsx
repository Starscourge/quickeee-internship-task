import { useState, type ReactNode } from 'react'
import { allBanks, methods, popularBanks, savedCard, testCard, upiApps } from '@/data/checkout'
import { cardErrors, detectNetwork, digits, formatExpiry, formatNumber, networkName, type CardFields } from '@/lib/card'
import { COD_LIMIT } from '@/lib/pricing'
import { rupees } from '@/lib/money'
import { upiError } from '@/lib/upi'
import { Field } from './Field'
import { Icon } from './Icon'
import css from './PaymentSection.module.css'
import type { Payment } from './usePayment'

export function PaymentSection({ pay }: { pay: Payment }) {
  const panels: Record<string, ReactNode> = {
    upi: <Upi pay={pay} />,
    card: <Card pay={pay} />,
    netbanking: <NetBanking pay={pay} />,
    cod: <p className={css.muted}>Keep the exact amount ready. Our courier can’t always give change.</p>,
  }
  return (
    <section aria-labelledby="payment-heading">
      <h2 id="payment-heading" className={css.heading}>Pay with</h2>
      <p className={css.demo}><Icon name="lock" size={18} /> This is a demo. No money moves, and nothing you type here is saved. Please don’t enter real card details.</p>
      <div className={css.methods} role="radiogroup" aria-labelledby="payment-heading">
        {methods.map((m) => {
          const off = m.id === 'cod' && !pay.codOk
          const on = pay.method === m.id
          return (
            <div key={m.id} className={css.method} data-on={on || undefined}>
              <label data-off={off || undefined}>
                <input type="radio" name="method" checked={on} disabled={off} onChange={() => pay.setMethod(m.id)} />
                <span><strong>{m.name}</strong><small>{off ? `Only for orders under ${rupees(COD_LIMIT)}` : m.note}</small></span>
              </label>
              {on && <div className={css.panel}>{panels[m.id]}</div>}
            </div>
          )
        })}
      </div>
    </section>
  )
}

function Upi({ pay }: { pay: Payment }) {
  const [touched, setTouched] = useState(false)
  return (
    <>
      <fieldset className={css.chips}>
        <legend className="sr-only">UPI app</legend>
        {upiApps.map((a) => (
          <label key={a.id}><input type="radio" name="upi" checked={pay.upiApp === a.id} onChange={() => pay.setUpiApp(a.id)} />{a.name}</label>
        ))}
        <label><input type="radio" name="upi" checked={pay.upiApp === 'id'} onChange={() => pay.setUpiApp('id')} />Enter UPI ID</label>
      </fieldset>
      {pay.upiApp === 'id' && (
        <Field label="UPI ID" value={pay.upiId} placeholder="name@okaxis" inputMode="email" autoCapitalize="none" autoComplete="off" spellCheck={false}
          error={touched ? upiError(pay.upiId) : null} hint="Try fail@upi to see a declined payment"
          onChange={(e) => pay.setUpiId(e.target.value)} onBlur={() => setTouched(true)} />
      )}
    </>
  )
}

function Card({ pay }: { pay: Payment }) {
  const [touched, setTouched] = useState<Partial<Record<keyof CardFields, boolean>>>({})
  const { card, setCard } = pay
  const errors = cardErrors(card, new Date())
  const network = detectNetwork(card.number)
  const bind = (key: keyof CardFields, tidy: (v: string) => string) => ({
    value: card[key],
    error: touched[key] ? errors[key] : null,
    onChange: (e: { target: { value: string } }) => setCard((c) => ({ ...c, [key]: tidy(e.target.value) })),
    onBlur: () => setTouched((t) => ({ ...t, [key]: true })),
  })
  const cvv = (v: string) => digits(v).slice(0, 3)

  return (
    <>
      <fieldset className={css.chips}>
        <legend className="sr-only">Which card</legend>
        <label><input type="radio" name="card" checked={pay.cardMode === 'saved'} onChange={() => pay.setCardMode('saved')} />{networkName[savedCard.network]} •••• {savedCard.last4}</label>
        <label><input type="radio" name="card" checked={pay.cardMode === 'new'} onChange={() => pay.setCardMode('new')} />New card</label>
      </fieldset>
      {pay.cardMode === 'saved' ? (
        <div className={css.short}>
          <Field label="CVV" type="password" inputMode="numeric" autoComplete="off" maxLength={3} value={pay.savedCvv}
            hint={`${savedCard.bank}, expires ${savedCard.expiry}. Any 3 digits will do`} onChange={(e) => pay.setSavedCvv(cvv(e.target.value))} />
        </div>
      ) : (
        <div className={css.card}>
          <button type="button" className="link" onClick={() => { setCard(testCard); setTouched({}) }}>Fill in a test card</button>
          <Field label="Card number" inputMode="numeric" autoComplete="off" placeholder="0000 0000 0000 0000"
            after={network && <span data-testid="network">{networkName[network]}</span>} {...bind('number', formatNumber)} />
          <div className={css.pair}>
            <Field label="Expiry (MM/YY)" inputMode="numeric" autoComplete="off" placeholder="MM/YY" {...bind('expiry', formatExpiry)} />
            <Field label="CVV" type="password" inputMode="numeric" autoComplete="off" maxLength={3} {...bind('cvv', cvv)} />
          </div>
          <Field label="Name on card" autoComplete="off" {...bind('name', (v) => v.slice(0, 40))} />
        </div>
      )}
    </>
  )
}

function NetBanking({ pay }: { pay: Payment }) {
  return (
    <>
      <fieldset className={css.chips}>
        <legend className="sr-only">Popular banks</legend>
        {popularBanks.map((b) => (
          <label key={b}><input type="radio" name="bank" checked={pay.bank === b} onChange={() => pay.setBank(b)} />{b}</label>
        ))}
      </fieldset>
      <label className={css.all}>
        All banks
        <select value={pay.bank} onChange={(e) => pay.setBank(e.target.value)}>
          <option value="">Choose your bank</option>
          {allBanks.map((b) => <option key={b}>{b}</option>)}
        </select>
      </label>
    </>
  )
}
