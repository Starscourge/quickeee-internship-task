import { Link, useLocation } from 'react-router'
import { useBag, useBagTotals } from '@/store/bag'
import css from './Header.module.css'
import { Icon } from './Icon'
import { Logo } from './Logo'

export function Header() {
  const { pathname } = useLocation()
  const { totals } = useBagTotals()
  const wished = useBag((s) => s.wishlist.length)

  return (
    <header className={css.header}>
      <Logo />
      {pathname === '/checkout' ? (
        <p className={css.secure}><Icon name="lock" size={18} /> Secure checkout</p>
      ) : (
        <nav className={css.nav} aria-label="Your things">
          <Link to="/?saved=1" viewTransition={pathname !== '/'} className={css.icon} aria-label={`Wishlist, ${wished} saved`}>
            <Icon name="heart" size={26} filled={wished > 0} />
          </Link>
          <Link to="/bag" viewTransition className={css.icon} aria-label={`Bag, ${totals.count} ${totals.count === 1 ? 'item' : 'items'}`}>
            <span id="bag-icon"><Icon name="bag" size={26} /></span>
            {totals.count > 0 && <span key={totals.count} className={css.count} data-testid="bag-count">{totals.count}</span>}
          </Link>
        </nav>
      )}
    </header>
  )
}
