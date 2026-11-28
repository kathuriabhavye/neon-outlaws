import { useId, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { navigation } from '../data/navigation'
import { articles, products, vehicles } from '../data/catalog'
import { characters, districts, missions } from '../data/world'
import { matches } from '../utils/format'
import { Modal } from '../components/ui'

const index = [
  ...navigation.map((item) => ({ ...item, kind: 'Page' })),
  { to: '/profile', label: 'Player profile', kind: 'Page' },
  { to: '/wishlist', label: 'Wishlist', kind: 'Page' },
  { to: '/cart', label: 'Shopping cart', kind: 'Page' },
  ...districts.map((item) => ({ to: '/world?district=' + item.id, label: item.name, kind: 'District' })),
  ...characters.map((item) => ({
    to: '/characters?character=' + item.id,
    label: item.name,
    kind: 'Character',
  })),
  ...vehicles.map((item) => ({ to: '/vehicles?vehicle=' + item.id, label: item.name, kind: 'Vehicle' })),
  ...missions.map((item) => ({ to: '/missions?mission=' + item.id, label: item.title, kind: 'Mission' })),
  ...articles.map((item) => ({ to: '/news/' + item.id, label: item.title, kind: 'Article' })),
  ...products.map((item) => ({ to: '/store/' + item.id, label: item.name, kind: 'Product' })),
]
export default function CommandPalette({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const listId = useId()
  const navigate = useNavigate()
  const results = index.filter((item) => matches(query, item.label, item.kind)).slice(0, 10)
  const optionId = (position: number) => listId + '-option-' + position
  const launch = (to: string) => {
    onClose()
    navigate(to)
  }
  return (
    <Modal title="Search Solara Bay" onClose={onClose} className="command-modal">
      <div>
        <label className="search-field">
          <Search size={19} />
          <span className="sr-only">Search the site</span>
          <input
            data-dialog-focus
            type="search"
            placeholder="Search places, vehicles, missions…"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setActive(0)
            }}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={Boolean(results.length)}
            aria-controls={results.length ? listId : undefined}
            aria-activedescendant={results.length ? optionId(active) : undefined}
            autoComplete="off"
            onKeyDown={(event) => {
              if (!results.length || event.nativeEvent.isComposing) return
              if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault()
                const next = (active + (event.key === 'ArrowDown' ? 1 : results.length - 1)) % results.length
                setActive(next)
                document.getElementById(optionId(next))?.scrollIntoView({ block: 'nearest' })
              }
              if (event.key === 'Enter') {
                event.preventDefault()
                launch(results[active].to)
              }
            }}
          />
        </label>
        {results.length ? (
          <div className="command-results" id={listId} role="listbox" aria-label="Search results">
            {results.map((item, i) => (
              <div
                role="option"
                aria-selected={i === active}
                id={optionId(i)}
                key={item.to}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActive(i)}
                onClick={() => launch(item.to)}
              >
                <strong>{item.label}</strong>
                <span>{item.kind}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="muted" role="status">
            No matching entries.
          </p>
        )}
      </div>
      <p className="command-hints">
        <kbd>↑</kbd> <kbd>↓</kbd> Move <kbd>Enter</kbd> Open <kbd>Esc</kbd> Close
      </p>
    </Modal>
  )
}
