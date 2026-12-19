import { useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { eraName, variantInfo } from '@/data/eras'
import { cutout } from '@/data/products'
import { rupees } from '@/lib/money'
import { useBag } from '@/store/bag'
import { useToast } from '@/store/toast'
import type { Product, VariantId } from '@/types'
import { flyToBag } from './flyToBag'
import { Price } from './Price'
import { Sheet } from './Sheet'
import css from './VariantSheet.module.css'

export function VariantSheet({ product, onClose }: { product: Product; onClose: () => void }) {
  const [variantId, setVariantId] = useState<VariantId>(product.variants[0]!.id)
  const image = useRef<HTMLImageElement>(null)
  const add = useBag((s) => s.add)
  const show = useToast((s) => s.show)
  const navigate = useNavigate()
  const variant = product.variants.find((v) => v.id === variantId)!

  const onAdd = () => {
    flyToBag(image.current)
    add(product.id, variantId)
    show(`${product.name} is in your bag`, { label: 'View bag', run: () => navigate('/bag', { viewTransition: true }) })
    onClose()
  }

  return (
    <Sheet title={product.name} onClose={onClose}>
      <div className={css.hero} data-era={product.era}>
        <img ref={image} className={css[variantId]} src={cutout(product.id)} alt={product.name} />
      </div>
      <p className={css.meta}>{product.brand}, {eraName(product.era)}</p>
      <p>{product.blurb}</p>
      <fieldset className={css.options}>
        <legend>When should we collect it?</legend>
        {product.variants.map((v) => (
          <label key={v.id} className={css.option}>
            <input type="radio" name="variant" value={v.id} checked={v.id === variantId} onChange={() => setVariantId(v.id)} />
            <span><strong>{variantInfo[v.id].name}</strong><small>{variantInfo[v.id].note}</small></span>
            <b>{rupees(v.price)}</b>
          </label>
        ))}
      </fieldset>
      <div className={css.buy}>
        <Price price={variant.price} mrp={variant.mrp} large />
        <button type="button" className="btn" onClick={onAdd}>Add to bag</button>
      </div>
    </Sheet>
  )
}
