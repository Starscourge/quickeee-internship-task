import type { EraId, KindId, Product } from '@/types'
import { percentOff } from './money'

export const priceBands = [
  { id: 'u1k', name: 'Under ₹1,000', min: 0, max: 999 },
  { id: '1k-5k', name: '₹1,000 to ₹4,999', min: 1000, max: 4999 },
  { id: '5k-15k', name: '₹5,000 to ₹14,999', min: 5000, max: 14999 },
  { id: '15k', name: '₹15,000 and up', min: 15000, max: Infinity },
]

const from = (p: Product) => p.variants[0]!
const off = (p: Product) => percentOff(from(p).price, from(p).mrp)

export const sorts: { id: string; name: string; compare: (a: Product, b: Product) => number }[] = [
  { id: 'price-up', name: 'Price: low to high', compare: (a, b) => from(a).price - from(b).price },
  { id: 'price-down', name: 'Price: high to low', compare: (a, b) => from(b).price - from(a).price },
  { id: 'discount', name: 'Biggest discount', compare: (a, b) => off(b) - off(a) },
  { id: 'oldest', name: 'Oldest first', compare: (a, b) => a.year - b.year },
]

export interface Filters {
  era: EraId | null
  kind: KindId | null
  price: string | null
  sort: string | null
  q: string
  saved: boolean
}

const eraIds = ['egypt', 'classical', 'andes', 'medieval', 'edo', 'gilded']
const kindIds = ['wear', 'arms', 'home', 'pocket']
const known = (value: string | null, ids: string[]) => (value && ids.includes(value) ? value : null)

/** Filters live in the URL, so they can be shared. Unknown values are ignored. */
export const readFilters = (params: URLSearchParams): Filters => ({
  era: known(params.get('era'), eraIds) as EraId | null,
  kind: known(params.get('kind'), kindIds) as KindId | null,
  price: known(params.get('price'), priceBands.map((b) => b.id)),
  sort: known(params.get('sort'), sorts.map((s) => s.id)),
  q: params.get('q') ?? '',
  saved: params.get('saved') === '1',
})

export function filterProducts(products: Product[], f: Filters, wishlist: string[]): Product[] {
  const band = priceBands.find((b) => b.id === f.price)
  const words = f.q.toLowerCase().split(/\s+/).filter(Boolean)
  const found = products.filter((p) => {
    const text = `${p.name} ${p.brand} ${p.blurb} ${p.source.title}`.toLowerCase()
    return (
      (!f.era || p.era === f.era) &&
      (!f.kind || p.kind === f.kind) &&
      (!band || (from(p).price >= band.min && from(p).price <= band.max)) &&
      (!f.saved || wishlist.includes(p.id)) &&
      words.every((w) => text.includes(w))
    )
  })
  const sort = sorts.find((s) => s.id === f.sort)
  return sort ? found.sort(sort.compare) : mixEras(found)
}

/** Featured order: take one from each era in turn, so the grid stays colourful. */
function mixEras(products: Product[]): Product[] {
  const groups = eraIds.map((era) => products.filter((p) => p.era === era))
  const longest = Math.max(0, ...groups.map((g) => g.length))
  return Array.from({ length: longest }, (_, i) => groups.flatMap((g) => g[i] ?? [])).flat()
}
