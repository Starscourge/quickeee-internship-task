import { Link } from 'react-router'
import css from './Logo.module.css'

const Clock = () => (
  <svg className={css.clock} viewBox="0 0 20 20" aria-hidden="true">
    <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="4" />
    <path className={css.hand} d="M10 11.5V4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
)

export function Logo() {
  return (
    <Link to="/" viewTransition className={css.logo}>
      <span>Sec<span className={css.o}>o<Clock /></span>nd Hand</span>
    </Link>
  )
}
