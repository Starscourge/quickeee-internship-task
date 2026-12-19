import { MAX_QTY } from '@/store/bag'
import { Icon } from './Icon'
import css from './Stepper.module.css'

export function Stepper({ value, label, onChange }: { value: number; label: string; onChange: (qty: number) => void }) {
  return (
    <div className={css.stepper} role="group" aria-label={`Quantity of ${label}`}>
      <button type="button" aria-label="One fewer" disabled={value <= 1} onClick={() => onChange(value - 1)}><Icon name="minus" size={18} /></button>
      <output aria-live="polite">{value}</output>
      <button type="button" aria-label="One more" disabled={value >= MAX_QTY} onClick={() => onChange(value + 1)}><Icon name="plus" size={18} /></button>
    </div>
  )
}
