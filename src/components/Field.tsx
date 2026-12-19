import { useId, type InputHTMLAttributes, type ReactNode } from 'react'
import css from './Field.module.css'

type Props = InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string | null; hint?: string; after?: ReactNode }

export function Field({ label, error, hint, after, ...input }: Props) {
  const id = useId()
  const note = error ?? hint
  return (
    <div className={css.field}>
      <label htmlFor={id}>{label}</label>
      <div className={css.box}>
        <input id={id} {...input} aria-invalid={Boolean(error)} aria-describedby={note ? `${id}-note` : undefined} />
        {after && <span className={css.after}>{after}</span>}
      </div>
      {note && <p id={`${id}-note`} className={error ? css.error : css.hint}>{note}</p>}
    </div>
  )
}
