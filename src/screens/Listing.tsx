import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { Dial } from '@/components/Dial'
import { Icon } from '@/components/Icon'
import { Notice } from '@/components/Notice'
import { CardSkeleton, ProductCard } from '@/components/ProductCard'
import { VariantSheet } from '@/components/VariantSheet'
import { eraName, eras, kinds } from '@/data/eras'
import { cutout } from '@/data/products'
import { filterProducts, priceBands, readFilters, sorts } from '@/lib/catalogue'
import { cachedProducts, fetchProducts } from '@/services/api'
import { useBag } from '@/store/bag'
import type { EraId, Product } from '@/types'
import css from './Listing.module.css'

export function Listing() {
  const [products, setProducts] = useState<Product[] | null>(cachedProducts)
  const [failed, setFailed] = useState(false)
  const [open, setOpen] = useState<Product | null>(null)
  const [params, setParams] = useSearchParams()
  const wishlist = useBag((s) => s.wishlist)
  const filters = useMemo(() => readFilters(params), [params])
  const [preview, setPreview] = useState<EraId | 'now'>(filters.era ?? 'now')

  const load = useCallback(() => {
    setFailed(false)
    fetchProducts().then(setProducts, () => setFailed(true))
  }, [])
  useEffect(load, [load])

  // The header takes on the colour of the era being visited.
  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.era = preview
    root.style.setProperty('--page', 'var(--era)')
    root.style.setProperty('--on-page', 'var(--on-era)')
    return () => {
      delete root.dataset.era
      root.style.removeProperty('--page')
      root.style.removeProperty('--on-page')
    }
  }, [preview])

  const set = (key: string, value: string | null) =>
    setParams((now) => {
      const next = new URLSearchParams(now)
      if (value) next.set(key, value)
      else next.delete(key)
      return next
    }, { replace: true, preventScrollReset: true })
  const reset = () => setParams({}, { replace: true, preventScrollReset: true })

  const shown = useMemo(() => filterProducts(products ?? [], filters, wishlist), [products, filters, wishlist])
  const filtered = Boolean(filters.era || filters.kind || filters.price || filters.q || filters.saved)

  return (
    <>
      <div className={css.hero}>
        <Dial era={filters.era} onPick={(era) => set('era', era)} onPreview={setPreview}>
          <h1 className={css.tagline}>Pre-owned history, collected by time travellers</h1>
        </Dial>
      </div>

      <section className={css.shop} aria-label="Products">
        <div className={css.tools}>
          <label className={css.search}>
            <span className="sr-only">Search relics</span>
            <Icon name="search" size={20} />
            <input type="search" placeholder="Search relics" value={filters.q} onChange={(e) => set('q', e.target.value)} />
          </label>
          <div className={css.selects}>
            <Select label="Era" value={filters.era ?? ''} onChange={(v) => set('era', v)} all="Any era" options={eras} />
            <Select label="Type" value={filters.kind ?? ''} onChange={(v) => set('kind', v)} all="Any type" options={kinds} />
            <Select label="Price" value={filters.price ?? ''} onChange={(v) => set('price', v)} all="Any price" options={priceBands} />
            <Select label="Sort by" value={filters.sort ?? ''} onChange={(v) => set('sort', v)} all="Sort: featured" options={sorts} />
          </div>
        </div>

        {failed ? (
          <Notice image={cutout('glaring-mask')} title="The catalogue got lost" action={<button type="button" className="btn" onClick={load}>Try again</button>}>
            We could not load the relics. Your bag is safe.
          </Notice>
        ) : products && shown.length === 0 ? (
          <Notice image={cutout(filters.saved ? 'bronze-cat' : 'bat-vessel')} title={filters.saved ? 'Nothing saved yet' : 'No relics match'}
            action={<button type="button" className="btn" onClick={reset}>Show every relic</button>}>
            {filters.saved ? 'Tap the heart on a relic to keep it here.' : 'Try another era, a wider price range or a shorter search.'}
          </Notice>
        ) : (
          <>
            <div className={css.status}>
              <p role="status">
                {products
                  ? `${shown.length} ${shown.length === 1 ? 'relic' : 'relics'}${filters.saved ? ' in your wishlist' : filters.era ? ` from ${eraName(filters.era)}` : ''}`
                  : 'Loading relics'}
              </p>
              {filtered && <button type="button" className="link" onClick={reset}>Clear filters</button>}
            </div>
            <ul className={css.grid} aria-busy={!products}>
              {products
                ? shown.map((p, i) => <ProductCard key={p.id} product={p} eager={i < 4} onOpen={() => setOpen(p)} />)
                : Array.from({ length: 8 }, (_, i) => <CardSkeleton key={i} />)}
            </ul>
          </>
        )}
        <p className={css.credit}>
          Every object is real and lives in a museum. The shop is not. <Link to="/credits" viewTransition>Image credits</Link>
        </p>
      </section>
      {open && <VariantSheet product={open} onClose={() => setOpen(null)} />}
    </>
  )
}

function Select({ label, value, all, options, onChange }: {
  label: string; value: string; all: string; options: { id: string; name: string }[]; onChange: (value: string) => void
}) {
  return (
    <span className={css.select} data-on={value ? true : undefined}>
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{all}</option>
        {options.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
      </select>
      <Icon name="down" size={16} />
    </span>
  )
}
