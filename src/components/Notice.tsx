import type { ReactNode } from 'react'
import css from './Notice.module.css'

/** Full-width message for empty, missing and error states. */
export function Notice({ image, title, children, action }: { image?: string; title: string; children: ReactNode; action: ReactNode }) {
  return (
    <div className={css.notice}>
      {image && <img src={image} alt="" />}
      <h2 className="display">{title}</h2>
      <p>{children}</p>
      {action}
    </div>
  )
}
