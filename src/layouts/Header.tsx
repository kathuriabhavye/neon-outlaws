import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Heart, Menu, Search, ShoppingBag, UserRound, Volume2, VolumeX } from 'lucide-react'
import { navigation } from '../data/navigation'
import { Brand, Modal } from '../components/ui'
import { useGame } from '../context/game'

export default function Header({ search }: { search: () => void }) {
  const [scrolled, setScrolled] = useState(window.scrollY > 34)
  const [menu, setMenu] = useState(false)
  const location = useLocation()
  const game = useGame()
  const count = Object.values(game.save.cart).reduce((sum, value) => sum + value, 0)
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 34)
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  return (
    <>
      <header className={'site-header ' + (scrolled || location.pathname !== '/' || menu ? 'solid' : '')}>
        <div className="nav-wrap">
          <Brand />
          <nav className="desktop-nav" aria-label="Main navigation">
            {navigation.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.to === '/'}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="nav-actions">
            <button
              className="icon-button"
              type="button"
              aria-label="Global search"
              aria-keyshortcuts="Control+K Meta+K"
              aria-haspopup="dialog"
              title="Search (Ctrl + K)"
              onClick={search}
            >
              <Search size={18} />
            </button>
            <Link
              className="icon-button desktop-action"
              to="/profile"
              title="Player profile"
              aria-label="Player profile"
            >
              <UserRound size={18} />
            </Link>
            <Link
              className="icon-button desktop-action"
              to="/wishlist"
              title="Wishlist"
              aria-label="Wishlist"
            >
              <Heart size={18} />
            </Link>
            <Link
              className="icon-button cart-nav"
              to="/cart"
              title="Shopping cart"
              aria-label={'Shopping cart' + (count ? ', ' + count + ' items' : '')}
            >
              <ShoppingBag size={17} />
              {count > 0 && <b>{count}</b>}
            </Link>
            <button
              className="icon-button sound-nav"
              type="button"
              title="Solara FM"
              aria-label={game.sound ? 'Mute ambient audio' : 'Enable ambient audio'}
              aria-pressed={game.sound}
              onClick={() => void game.radio(!game.sound)}
            >
              {game.sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
            <Link className="button hot nav-play" to="/missions">
              Play now
            </Link>
            <button
              className="icon-button menu-toggle"
              type="button"
              aria-label="Open menu"
              aria-expanded={menu}
              aria-haspopup="dialog"
              onClick={() => setMenu(true)}
            >
              <Menu size={24} />
            </button>
          </div>
        </div>
      </header>
      {menu && (
        <Modal className="mobile-menu" title="Neon Outlaws" onClose={() => setMenu(false)}>
          <nav aria-label="Mobile navigation" className="mobile-links">
            {navigation.map((item) => (
              <NavLink to={item.to} key={item.to} end={item.to === '/'} onClick={() => setMenu(false)}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="mobile-extras">
            <Link to="/profile" onClick={() => setMenu(false)}>
              Player profile
            </Link>
            <Link to="/wishlist" onClick={() => setMenu(false)}>
              Wishlist
            </Link>
            <Link to="/cart" onClick={() => setMenu(false)}>
              Cart ({count})
            </Link>
            <button type="button" onClick={() => void game.radio(!game.sound)}>
              {game.sound ? 'Mute Solara FM' : 'Enable Solara FM'}
            </button>
            <Link className="button hot" to="/missions" onClick={() => setMenu(false)}>
              Play now
            </Link>
          </div>
        </Modal>
      )}
    </>
  )
}
