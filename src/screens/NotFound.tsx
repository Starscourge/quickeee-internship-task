import { Link } from 'react-router'
import { Notice } from '@/components/Notice'
import { cutout } from '@/data/products'

export const NotFound = () => (
  <>
    <h1 className="sr-only">Page not found</h1>
    <Notice image={cutout('crossbow')} title="Wrong turn in time" action={<Link className="btn" to="/" viewTransition>Back to the shop</Link>}>
      This page doesn’t exist in any century we’ve checked.
    </Notice>
  </>
)
