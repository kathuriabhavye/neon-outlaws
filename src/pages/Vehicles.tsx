import { CarFront, Gauge, GitCompareArrows, Heart, X } from 'lucide-react'
import { Art, Bars, Empty, FilterSummary, Modal, PageHeader, SearchField, Tabs, tilt, untilt } from '../components/ui'
import { vehicles } from '../data/catalog'
import { useGame } from '../context/game'
import VehicleComparison from '../features/VehicleComparison'
import { useBrowseParams } from '../hooks/useBrowseParams'
import { matches, money } from '../utils/format'
import type { Vehicle } from '../types'

const categories = ['All', ...new Set(vehicles.map((item) => item.category)), 'Favourites']
const sortOptions = ['Garage order', 'Top speed', 'Performance', 'Price low to high']
const metric = (item: Vehicle): [string, number][] => [
  ['Acceleration', item.acceleration],
  ['Handling', item.handling],
  ['Braking', item.braking],
]
export default function Vehicles() {
  const { save, toggle, notify } = useGame()
  const { params, query, category, sort, setQuery, setCategory, setSort, hasFilters, clearFilters, update } =
    useBrowseParams(categories, sortOptions)
  const matched = [...new Set(params.get('compare')?.split(',') ?? [])]
    .map((id) => vehicles.find((item) => item.id === id))
    .filter((item) => item !== undefined)
    .slice(0, 3)
  const comparison = matched.map((item) => item.id)
  const compareOpen = params.get('view') === 'comparison' && comparison.length >= 2
  const selected = compareOpen ? undefined : vehicles.find((item) => item.id === params.get('vehicle'))
  const rows = vehicles.filter(
    (item) =>
      (category === 'All' ||
        category === item.category ||
        (category === 'Favourites' && save.favourite.includes(item.id))) &&
      matches(query, item.name, item.make, item.category),
  )
  if (sort === 'Top speed') rows.sort((a, b) => b.speed - a.speed)
  if (sort === 'Performance') rows.sort((a, b) => b.rating - a.rating)
  if (sort === 'Price low to high') rows.sort((a, b) => a.price - b.price)
  const compare = (id: string) => {
    if (comparison.includes(id)) {
      update({ compare: comparison.filter((value) => value !== id).join(',') })
    } else if (comparison.length < 3) {
      update({ compare: [...comparison, id].join(',') })
    } else {
      notify('Compare up to three vehicles')
    }
  }
  const clearSelection = () => update({ vehicle: '', view: '' })
  return (
    <>
      <PageHeader
        section="Vehicles"
        title="The garage."
        description="Track builds, touring cars and offshore machines from across the bay."
        image="hero"
      />
      <section className="wrap page-body">
        <div className="toolbar">
          <SearchField value={query} onChange={setQuery} label="Search vehicles" />
          <label className="sort-field">
            Sort{' '}
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              {sortOptions.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
        </div>
        <Tabs items={categories} value={category} onChange={setCategory} label="Vehicle categories" />
        <FilterSummary count={rows.length} hasFilters={hasFilters} onClear={clearFilters} />
        {comparison.length > 0 && (
          <div className="compare-tray">
            <GitCompareArrows size={18} />
            <strong>{comparison.length} selected</strong>
            {matched.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => compare(item.id)}
                aria-label={'Remove ' + item.name + ' from comparison'}
              >
                {item.name} <X size={13} />
              </button>
            ))}
            <button
              className="button hot"
              type="button"
              onClick={() => update({ view: 'comparison', vehicle: '' })}
              disabled={comparison.length < 2}
            >
              Compare vehicles
            </button>
          </div>
        )}
        {rows.length ? (
          <div className="inventory-grid">
            {rows.map((item) => (
              <article className="inventory-card tilt" key={item.id} onMouseMove={tilt} onMouseLeave={untilt}>
                <button
                  type="button"
                  className="inventory-image"
                  aria-label={'View ' + item.name}
                  onClick={() => update({ vehicle: item.id })}
                >
                  <Art name={item.id} alt={item.name} />
                </button>
                <button
                  type="button"
                  className="icon-button favourite"
                  aria-label={'Favourite ' + item.name}
                  aria-pressed={save.favourite.includes(item.id)}
                  onClick={() => toggle('favourite', item.id)}
                >
                  <Heart size={19} />
                </button>
                <div className="detail-pad">
                  <span className="meta">
                    {item.make} · {item.category}
                  </span>
                  <h2>{item.name}</h2>
                  <div className="vehicle-stats">
                    <span>
                      <Gauge size={17} /> {item.speed} mph
                    </span>
                    <strong>
                      {item.rating}
                      <small> / 100</small>
                    </strong>
                  </div>
                  <div className="inventory-actions">
                    <button
                      className="button line-button"
                      type="button"
                      onClick={() => update({ vehicle: item.id })}
                    >
                      Specifications
                    </button>
                    <button
                      className="button line-button"
                      type="button"
                      aria-pressed={comparison.includes(item.id)}
                      aria-label={'Compare ' + item.name}
                      onClick={() => compare(item.id)}
                    >
                      <GitCompareArrows size={15} /> {comparison.includes(item.id) ? 'Selected' : 'Compare'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <Empty title="No vehicles found" detail="Try a different category or search term." />
        )}
        {selected && (
          <Modal title={selected.name} onClose={clearSelection}>
            <Art name={selected.id} alt={selected.name} className="modal-asset" />
            <p className="meta">
              {selected.make} · {selected.category}
            </p>
            <dl className="stat-pairs">
              <div>
                <dt>Top speed</dt>
                <dd>{selected.speed} mph</dd>
              </div>
              <div>
                <dt>Performance</dt>
                <dd>{selected.rating} / 100</dd>
              </div>
              <div>
                <dt>In-game price</dt>
                <dd>{money(selected.price)}</dd>
              </div>
            </dl>
            <Bars entries={metric(selected)} />
            <div className="action-row">
              <button type="button" className="button hot" onClick={() => toggle('garage', selected.id)}>
                <CarFront size={17} />
                {save.garage.includes(selected.id) ? 'Remove from garage' : 'Add to garage'}
              </button>
              <button
                type="button"
                className="button line-button"
                aria-pressed={comparison.includes(selected.id)}
                onClick={() => compare(selected.id)}
              >
                {comparison.includes(selected.id) ? 'Remove comparison' : 'Add to comparison'}
              </button>
            </div>
          </Modal>
        )}
        {compareOpen && (
          <VehicleComparison vehicles={matched} onClose={clearSelection} />
        )}
      </section>
    </>
  )
}
