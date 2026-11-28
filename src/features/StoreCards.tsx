import { Link } from 'react-router-dom'
import { Heart, ShoppingBag } from 'lucide-react'
import { Art } from '../components/ui'
import { useGame } from '../context/game'
import { money } from '../utils/format'
import type { Product } from '../types'

export function WishlistButton({ product }: { product: Product }) {
  const { save, toggle } = useGame()
  return (
    <button
      type="button"
      className="icon-button favourite"
      aria-label={'Wishlist ' + product.name}
      title="Toggle wishlist"
      aria-pressed={save.wishlist.includes(product.id)}
      onClick={() => toggle('wishlist', product.id)}
    >
      <Heart size={19} />
    </button>
  )
}
export function AddButton({ product }: { product: Product }) {
  const { quantity, notify, save } = useGame()
  return (
    <button
      type="button"
      className="button hot"
      disabled={(save.cart[product.id] ?? 0) >= 99}
      aria-label={'Add ' + product.name + ' to cart'}
      onClick={() => {
        quantity(product.id, 1, true)
        notify('Added ' + product.name + ' to cart')
      }}
    >
      <ShoppingBag size={16} /> Add to cart
    </button>
  )
}
export function StoreCards({ items, browseSearch }: { items: Product[]; browseSearch?: string }) {
  const detailState = browseSearch ? { browseSearch } : undefined
  return (
    <div className="inventory-grid store-grid">
      {items.map((item) => (
        <article className="inventory-card product-card" key={item.id}>
          <Link
            className="inventory-image"
            to={'/store/' + item.id}
            state={detailState}
            aria-label={'View ' + item.name}
          >
            <Art name={item.image} alt={item.name} />
          </Link>
          <WishlistButton product={item} />
          <div className="detail-pad">
            <span className="meta">{item.category}</span>
            <h2>
              <Link to={'/store/' + item.id} state={detailState}>{item.name}</Link>
            </h2>
            <p>{item.subtitle}</p>
            <div className="product-bottom">
              <strong>{money(item.price, 2)}</strong>
              <AddButton product={item} />
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}
