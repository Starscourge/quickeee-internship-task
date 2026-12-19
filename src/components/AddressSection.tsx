import { useState, type FormEvent } from 'react'
import { states } from '@/data/checkout'
import { addressErrors, type AddressDraft } from '@/lib/address'
import { digits } from '@/lib/card'
import { useCheckout } from '@/store/checkout'
import type { Address } from '@/types'
import css from './AddressSection.module.css'
import { Field } from './Field'
import { Icon } from './Icon'
import { Sheet } from './Sheet'

const blank: AddressDraft = { label: 'Other', name: '', phone: '', line1: '', line2: '', city: '', state: '', pincode: '' }

export const AddressLines = ({ address: a }: { address: Address }) => (
  <>{a.line1}, {a.line2}, {a.city}, {a.state} {a.pincode}</>
)

export function AddressSection() {
  const { addresses, addressId, selectAddress } = useCheckout()
  const [sheet, setSheet] = useState<'choose' | 'new' | null>(null)
  const address = addresses.find((a) => a.id === addressId) ?? addresses[0]!

  return (
    <section className={css.section} aria-labelledby="address-heading">
      <div className={css.head}>
        <h2 id="address-heading">Deliver to</h2>
        <button type="button" className="link" onClick={() => setSheet('choose')}>Change<span className="sr-only"> delivery address</span></button>
      </div>
      <p><strong>{address.name}</strong> <span className={css.tag}>{address.label}</span></p>
      <p><AddressLines address={address} /></p>
      <p className={css.muted}>Mobile {address.phone}</p>

      {sheet === 'choose' && (
        <Sheet title="Choose an address" onClose={() => setSheet(null)}>
          <fieldset className={css.list}>
            <legend className="sr-only">Saved addresses</legend>
            {addresses.map((a) => (
              <label key={a.id} className={css.option}>
                <input type="radio" name="address" checked={a.id === address.id} onChange={() => selectAddress(a.id)} />
                <span><strong>{a.name}</strong> <span className={css.tag}>{a.label}</span><br /><AddressLines address={a} /></span>
              </label>
            ))}
          </fieldset>
          <div className={css.buttons}>
            <button type="button" className="btn ghost" onClick={() => setSheet('new')}><Icon name="plus" size={18} /> Add new</button>
            <button type="button" className="btn" onClick={() => setSheet(null)}>Deliver here</button>
          </div>
        </Sheet>
      )}
      {sheet === 'new' && <NewAddress onClose={() => setSheet(null)} />}
    </section>
  )
}

function NewAddress({ onClose }: { onClose: () => void }) {
  const addAddress = useCheckout((s) => s.addAddress)
  const [draft, setDraft] = useState(blank)
  const [touched, setTouched] = useState<Partial<Record<keyof AddressDraft, boolean>>>({})
  const errors = addressErrors(draft)

  const bind = (key: keyof AddressDraft, tidy = (v: string) => v) => ({
    name: key,
    value: draft[key],
    error: touched[key] ? errors[key] : undefined,
    onChange: (e: { target: { value: string } }) => setDraft((d) => ({ ...d, [key]: tidy(e.target.value) })),
    onBlur: () => setTouched((t) => ({ ...t, [key]: true })),
  })

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    e.stopPropagation() // React bubbles this through the portal to the checkout form.
    const firstBad = Object.keys(errors)[0]
    if (firstBad) {
      setTouched(Object.fromEntries(Object.keys(blank).map((k) => [k, true])))
      e.currentTarget.querySelector<HTMLElement>(`[name="${firstBad}"]`)?.focus()
      return
    }
    addAddress({ ...draft, id: crypto.randomUUID() })
    onClose()
  }

  return (
    <Sheet title="Add a new address" onClose={onClose}>
      <form className={css.form} onSubmit={onSubmit} noValidate>
        <Field label="Full name" autoComplete="name" {...bind('name')} />
        <Field label="Mobile number" type="tel" inputMode="numeric" autoComplete="tel-national" {...bind('phone', (v) => digits(v).slice(-10))} />
        <Field label="Flat, house or building" autoComplete="address-line1" {...bind('line1')} />
        <Field label="Street or area" autoComplete="address-line2" {...bind('line2')} />
        <div className={css.pair}>
          <Field label="PIN code" inputMode="numeric" autoComplete="postal-code" {...bind('pincode', (v) => digits(v).slice(0, 6))} />
          <Field label="City" autoComplete="address-level2" {...bind('city')} />
        </div>
        <div>
          <label className={css.label} htmlFor="state">State</label>
          <select id="state" name="state" className={css.select} value={draft.state} autoComplete="address-level1" aria-invalid={Boolean(touched.state && errors.state)}
            onChange={(e) => setDraft((d) => ({ ...d, state: e.target.value }))} onBlur={() => setTouched((t) => ({ ...t, state: true }))}>
            <option value="">Choose a state</option>
            {states.map((s) => <option key={s}>{s}</option>)}
          </select>
          {touched.state && errors.state && <p className={css.error}>{errors.state}</p>}
        </div>
        <fieldset className={css.labels}>
          <legend className={css.label}>Save as</legend>
          {['Home', 'Work', 'Other'].map((l) => (
            <label key={l}><input type="radio" name="label" checked={draft.label === l} onChange={() => setDraft((d) => ({ ...d, label: l }))} /> {l}</label>
          ))}
        </fieldset>
        <button type="submit" className="btn block">Save and deliver here</button>
      </form>
    </Sheet>
  )
}
