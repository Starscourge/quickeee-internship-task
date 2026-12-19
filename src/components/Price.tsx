import { percentOff, rupees } from '@/lib/money'
import css from './Price.module.css'

export function Price({ price, mrp, large = false }: { price: number; mrp: number; large?: boolean }) {
  const off = percentOff(price, mrp)
  return (
    <p className={large ? `${css.price} ${css.large}` : css.price}>
      <strong>{rupees(price)}</strong>
      {off > 0 && (
        <>
          <s><span className="sr-only">MRP </span>{rupees(mrp)}</s>
          <span className={css.off}>{off}% off</span>
        </>
      )}
    </p>
  )
}
