import { useRef, useState, type PointerEvent } from 'react'
import { cutout, photo } from '@/data/products'
import { formatYear } from '@/lib/dates'
import { useBag } from '@/store/bag'
import type { Product } from '@/types'
import { Icon } from './Icon'
import { Price } from './Price'
import css from './ProductCard.module.css'

export function ProductCard({ product, eager, onOpen }: { product: Product; eager: boolean; onOpen: () => void }) {
  const [showPhoto, setShowPhoto] = useState(false)
  const wished = useBag((s) => s.wishlist.includes(product.id))
  const toggleWish = useBag((s) => s.toggleWish)
  const swipe = useRef({ x: 0, swiped: false })
  const from = product.variants[0]!

  const onPointerUp = (e: PointerEvent) => {
    const dx = e.clientX - swipe.current.x
    swipe.current.swiped = e.pointerType !== 'mouse' && Math.abs(dx) > 30
    if (swipe.current.swiped) setShowPhoto(dx < 0)
  }

  return (
    <li className={css.card} data-era={product.era}>
      <div className={css.tile} data-photo={showPhoto || undefined}
        onPointerDown={(e) => { swipe.current = { x: e.clientX, swiped: false } }} onPointerUp={onPointerUp}
        onClick={() => !swipe.current.swiped && onOpen()}>
        <img className={css.cutout} src={cutout(product.id)} alt={product.name} loading={eager ? 'eager' : 'lazy'} draggable={false} />
        <img className={css.photo} src={photo(product.id)} alt="" loading="lazy" draggable={false} />
        <span className={css.year}>{formatYear(product.year)}</span>
      </div>
      <button type="button" className={css.wish} aria-pressed={wished} aria-label={`Save ${product.name} to wishlist`} onClick={() => toggleWish(product.id)}>
        <Icon name="heart" filled={wished} />
      </button>
      <p className={css.brand}>{product.brand}</p>
      <h2><button type="button" className={css.name} onClick={onOpen}>{product.name}</button></h2>
      <div className={css.foot}>
        <Price price={from.price} mrp={from.mrp} />
        <button type="button" className={css.add} onClick={onOpen} aria-label={`Choose a version of ${product.name} and add to bag`}>
          <Icon name="plus" size={18} /> Add
        </button>
      </div>
    </li>
  )
}

export const CardSkeleton = () => (
  <li className={`${css.card} ${css.skeleton}`}>
    <div className={css.tile} /><span /><span /><span />
  </li>
)
