import { products } from '@/data/products'
import { eraName } from '@/data/eras'
import css from './Credits.module.css'

export const Credits = () => (
  <div className={css.page}>
    <h1 className="display">Image credits</h1>
    <p>
      Second Hand is a demo shop. Nothing here is for sale, and the brands, prices and descriptions are invented. The photographs are public
      domain images of real objects, shared by the museums that look after them.
    </p>
    <ul>
      {products.map((p) => (
        <li key={p.id}>
          <a href={p.source.url} target="_blank" rel="noreferrer">{p.source.title}</a>
          <span>{p.source.date}. {p.source.museum}. Shown as “{p.name}” in {eraName(p.era)}.</span>
        </li>
      ))}
    </ul>
  </div>
)
