import { FormEvent } from 'react'
import { ArrowUp, Github, Instagram, Youtube } from 'lucide-react'
import { Link } from 'react-router-dom'
import { navigation } from '../data/navigation'
import { useGame } from '../context/game'
import { Eyebrow } from '../components/ui'

export default function Footer() {
  const { save, update, notify } = useGame()
  const subscribe = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    update({ newsletter: true })
    notify('You’re on the demo list')
  }
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-top">
          <div>
            <Eyebrow>Solara Bay · After hours</Eyebrow>
            <h2>
              See you
              <br />
              after dark.
            </h2>
            <div className="socials" aria-label="Community platforms">
              <a href="https://www.instagram.com/" aria-label="Instagram platform">
                <Instagram size={19} />
              </a>
              <a href="https://www.youtube.com/" aria-label="YouTube platform">
                <Youtube size={19} />
              </a>
              <a href="https://github.com/" aria-label="GitHub platform">
                <Github size={19} />
              </a>
            </div>
          </div>
          <nav aria-label="Footer navigation">
            {navigation.slice(1).map((item) => (
              <Link key={item.to} to={item.to}>
                {item.label}
              </Link>
            ))}
            <Link to="/community">Community</Link>
          </nav>
          <div className="newsletter">
            <h3>Dispatches from the bay</h3>
            <p>Demo sign-up for world stories, releases and events.</p>
            {save.newsletter ? (
              <div className="newsletter-saved">
                <p>You’re on the demo list.</p>
                <button
                  onClick={() => {
                    update({ newsletter: false })
                    notify('Subscription reset')
                  }}
                >
                  Reset
                </button>
              </div>
            ) : (
              <form onSubmit={subscribe}>
                <label className="sr-only" htmlFor="newsletter-email">
                  Email address
                </label>
                <input type="email" id="newsletter-email" placeholder="Email address" required />
                <button type="submit">Sign up</button>
              </form>
            )}
          </div>
        </div>
        <div className="footer-word" aria-hidden="true">
          NEON <em>OUTLAWS</em>
        </div>
        <div className="footer-end">
          <p>© 2026 Neon Outlaws. Independent fan project. Unaffiliated with Rockstar Games.</p>
          <div>
            <Link to="/privacy">Privacy</Link>
            <Link to="/terms">Terms</Link>
            <button
              className="icon-button"
              title="Back to top"
              aria-label="Back to top"
              onClick={() =>
                window.scrollTo({
                  top: 0,
                  behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
                    ? 'instant'
                    : 'smooth',
                })
              }
            >
              <ArrowUp size={17} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}
