import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { Check, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { Art, Empty, FilterSummary, Modal, PageHeader, SearchField, Tabs } from '../components/ui'
import { AddButton, StoreCards, WishlistButton } from '../features/StoreCards'
import { products } from '../data/catalog'
import { useGame } from '../context/game'
import { useBrowseParams, useBrowseReturn } from '../hooks/useBrowseParams'
import { dateLabel, matches, money } from '../utils/format'

const categories = ['All', ...new Set(products.map((item) => item.category))]
const sortOptions = ['Featured', 'Price low to high', 'Price high to low']
const getRows = (items: Record<string, number>) => products.filter((item) => items[item.id] > 0)
const calcTotal = (items: Record<string, number>) =>
  getRows(items).reduce((sum, item) => sum + item.price * items[item.id], 0)
function Catalog() {
  const { browseSearch, query, category, sort, setQuery, setCategory, setSort, hasFilters, clearFilters } =
    useBrowseParams(categories, sortOptions)
  const shown = products.filter(
    (item) =>
      (category === 'All' || item.category === category) &&
      matches(query, item.name, item.subtitle, item.category),
  )
  if (sort === 'Price low to high') shown.sort((a, b) => a.price - b.price)
  if (sort === 'Price high to low') shown.sort((a, b) => b.price - a.price)
  return (
    <>
      <PageHeader
        section="Store"
        title="The outpost."
        description="Game editions, streetwear and keepsakes from Solara Bay. Demo catalogue."
        image="collector"
      />
      <section className="wrap page-body">
        <div className="toolbar">
          <SearchField label="Search the store" value={query} onChange={setQuery} />
          <label className="sort-field">
            Sort{' '}
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              {sortOptions.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
        </div>
        <Tabs items={categories} value={category} onChange={setCategory} label="Product categories" />
        <FilterSummary count={shown.length} hasFilters={hasFilters} onClear={clearFilters} />
        {shown.length ? (
          <StoreCards items={shown} browseSearch={browseSearch} />
        ) : (
          <Empty title="No products found" detail="Try another search term or category." />
        )}
      </section>
    </>
  )
}
function ProductDetail({ id }: { id: string }) {
  const item = products.find((product) => product.id === id)
  const backToStore = useBrowseReturn('/store')
  if (!item)
    return (
      <>
        <PageHeader section="Store" title="Item unavailable." description="The item could not be found." />
        <section className="wrap page-body">
          <Link className="button line-button" to={backToStore}>
            Back to the outpost
          </Link>
        </section>
      </>
    )
  return (
    <>
      <PageHeader section="Store" title={item.name} description={item.subtitle} />
      <section className="wrap page-body product-detail">
        <div className="product-portrait">
          <Art name={item.image} alt={item.name} eager />
          <WishlistButton product={item} />
        </div>
        <div className="product-copy">
          <Link className="sub-link" to={backToStore}>
            Back to the outpost
          </Link>
          <p className="meta">{item.category}</p>
          <h2>{money(item.price, 2)}</h2>
          <p>{item.description}</p>
          <AddButton product={item} />
          <details open>
            <summary>What’s included</summary>
            <ul>
              {item.includes.map((entry) => (
                <li key={entry}>
                  <Check size={16} />
                  {entry}
                </li>
              ))}
            </ul>
          </details>
          <details>
            <summary>Demo delivery</summary>
            <p>All orders are simulations. Confirmation appears in your browser, and no items are shipped.</p>
          </details>
        </div>
      </section>
    </>
  )
}
function Wishlist() {
  const { save } = useGame()
  const items = products.filter((item) => save.wishlist.includes(item.id))
  return (
    <>
      <PageHeader
        section="Wishlist"
        title="Saved for later."
        description="Your personal shortlist from the Solara outpost."
      />
      <section className="wrap page-body">
        {items.length ? (
          <StoreCards items={items} />
        ) : (
          <Empty title="Your wishlist is empty" detail="Save items from the store using the heart button.">
            <Link className="button hot" to="/store">
              Browse the store
            </Link>
          </Empty>
        )}
      </section>
    </>
  )
}
function Cart({ isCheckout }: { isCheckout: boolean }) {
  const { save, quantity, checkout, notify } = useGame()
  const navigate = useNavigate()
  const [remove, setRemove] = useState<string | null>(null)
  const [confirm, setConfirm] = useState(false)
  const items = getRows(save.cart)
  const total = calcTotal(save.cart)
  return (
    <>
      <PageHeader
        section={isCheckout ? 'Demo checkout' : 'Shopping cart'}
        title={isCheckout ? 'Review your order.' : 'Your haul.'}
        description={
          isCheckout
            ? 'This creates a local demo order. No payment details are requested.'
            : 'Review your selection from the Solara outpost.'
        }
      />
      <section className="wrap page-body">
        {!items.length ? (
          <Empty
            title="Your cart is empty"
            detail="Choose a game edition or something from the merchandise collection."
          >
            <Link className="button hot" to="/store">
              Browse the store
            </Link>
          </Empty>
        ) : (
          <div className="cart-layout">
            <div className="cart-items">
              {items.map((item) => (
                <article className="cart-row" key={item.id}>
                  <Link to={'/store/' + item.id}>
                    <Art name={item.image} alt={item.name} />
                  </Link>
                  <div>
                    <Link to={'/store/' + item.id}>
                      <h2>{item.name}</h2>
                    </Link>
                    <p className="small muted">{money(item.price, 2)} each</p>
                  </div>
                  {isCheckout ? (
                    <span className="meta">Qty {save.cart[item.id]}</span>
                  ) : (
                    <div className="quantity-control">
                      <button
                        className="icon-button"
                        type="button"
                        aria-label={'Decrease ' + item.name + ' quantity'}
                        disabled={save.cart[item.id] <= 1}
                        onClick={() => quantity(item.id, -1, true)}
                      >
                        <Minus size={16} />
                      </button>
                      <output aria-label={item.name + ' quantity'}>{save.cart[item.id]}</output>
                      <button
                        className="icon-button"
                        type="button"
                        aria-label={'Increase ' + item.name + ' quantity'}
                        disabled={save.cart[item.id] >= 99}
                        onClick={() => quantity(item.id, 1, true)}
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  )}
                  <strong>{money(item.price * save.cart[item.id], 2)}</strong>
                  {!isCheckout && (
                    <button
                      className="icon-button"
                      type="button"
                      aria-label={'Remove ' + item.name}
                      onClick={() => setRemove(item.id)}
                    >
                      <Trash2 size={18} />
                    </button>
                  )}
                </article>
              ))}
            </div>
            <aside className="order-summary">
              <h2>Order summary</h2>
              <dl>
                <div>
                  <dt>Subtotal</dt>
                  <dd>{money(total, 2)}</dd>
                </div>
                <div>
                  <dt>Demo delivery</dt>
                  <dd>Free</dd>
                </div>
                <div>
                  <dt>Total</dt>
                  <dd>{money(total, 2)}</dd>
                </div>
              </dl>
              {isCheckout ? (
                <>
                  <button className="button hot" type="button" onClick={() => setConfirm(true)}>
                    <Check size={17} /> Place demo order
                  </button>
                  <Link className="sub-link" to="/cart">
                    Edit cart
                  </Link>
                </>
              ) : (
                <Link className="button hot" to="/checkout">
                  <ShoppingBag size={16} /> Demo checkout
                </Link>
              )}
            </aside>
          </div>
        )}
      </section>
      {remove && (
        <Modal title="Remove from cart?" onClose={() => setRemove(null)}>
          <p>Remove {items.find((item) => item.id === remove)?.name} from your cart?</p>
          <div className="action-row">
            <button className="button line-button" type="button" data-dialog-focus onClick={() => setRemove(null)}>
              Keep item
            </button>
            <button
              className="button hot"
              type="button"
              onClick={() => {
                quantity(remove, 0)
                setRemove(null)
                notify('Item removed from cart')
              }}
            >
              Remove item
            </button>
          </div>
        </Modal>
      )}
      {confirm && (
        <Modal title="Confirm demo order" onClose={() => setConfirm(false)}>
          <p>Your order total is {money(total, 2)} in simulated purchases.</p>
          <div className="action-row">
            <button className="button line-button" type="button" data-dialog-focus onClick={() => setConfirm(false)}>
              Keep reviewing
            </button>
            <button
              className="button hot"
              type="button"
              onClick={() => {
                const id = checkout()
                setConfirm(false)
                if (id) navigate('/order/' + id)
              }}
            >
              Confirm order
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}
function Confirmation({ id }: { id: string }) {
  const { save } = useGame()
  const order = save.orders.find((item) => item.id === id)
  return (
    <>
      <PageHeader
        section="Order confirmation"
        title={order ? 'You’re on the list.' : 'Order unavailable.'}
        description={
          order
            ? 'Your demo order is saved to this browser.'
            : 'This order could not be found in local storage.'
        }
      />
      <section className="wrap page-body">
        {order ? (
          <div className="confirmation detail-pad">
            <Check size={32} />
            <p className="meta">{dateLabel(order.date)}</p>
            <h2>{order.id}</h2>
            <dl className="receipt">
              {getRows(order.items).map((item) => (
                <div key={item.id}>
                  <dt>
                    {item.name} × {order.items[item.id]}
                  </dt>
                  <dd>{money(item.price * order.items[item.id], 2)}</dd>
                </div>
              ))}
              <div>
                <dt>Total</dt>
                <dd>{money(order.total, 2)}</dd>
              </div>
            </dl>
            <Link className="button hot" to="/store">
              Back to the outpost
            </Link>
          </div>
        ) : (
          <Link className="button line-button" to="/store">
            Back to the outpost
          </Link>
        )}
      </section>
    </>
  )
}
export default function Store() {
  const { pathname } = useLocation()
  const { id } = useParams()
  if (pathname.startsWith('/order/')) return <Confirmation id={id ?? ''} />
  if (pathname === '/wishlist') return <Wishlist />
  if (pathname === '/cart' || pathname === '/checkout') return <Cart isCheckout={pathname === '/checkout'} />
  if (id) return <ProductDetail id={id} />
  return <Catalog />
}
