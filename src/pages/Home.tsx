import { useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  Aperture,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  LocateFixed,
  MapPin,
  Play,
  Radio,
  Zap,
} from 'lucide-react'
import { gsap } from 'gsap'
import { useReducedMotion } from 'motion/react'
import { Art, Eyebrow, tilt, untilt } from '../components/ui'
import { Trailer } from '../components/Trailer'
import { LoadScreen } from '../components/LoadScreen'
import Wanted from '../features/Wanted'
import { articles } from '../data/catalog'
import { dateLabel } from '../utils/format'

const features = [
  {
    name: 'Open-world exploration',
    image: 'world',
    text: 'Cross seven districts by road or water, from the Atlantic beaches to the old industrial docks.',
  },
  {
    name: 'Dynamic weather',
    image: 'ocean',
    text: 'Tropical downpours slick the streets, scatter crowds and turn the boulevard into a mirror.',
  },
  {
    name: 'Day and night cycles',
    image: 'luxury',
    text: 'Start with coffee by the marina. Stay long enough to see the city hand over to the night shift.',
  },
  {
    name: 'Vehicle customisation',
    image: 'diavolo',
    text: 'Make a garage build your own with track setups, street liveries and classic touring trims.',
  },
  {
    name: 'Story-driven gameplay',
    image: 'luna',
    text: 'Follow Luna, Marcus and Kai through a story about what it takes to come home.',
  },
  {
    name: 'Underground racing',
    image: 'hero',
    text: 'Earn your place at the Redline Loop and take on the bay’s overnight racing league.',
  },
  {
    name: 'Multiplayer experiences',
    image: 'club',
    text: 'The concept includes co-op meets, time trials and shared drives across the city.',
  },
  {
    name: 'Interactive environments',
    image: 'docks',
    text: 'Talk to the dock crew, find an overlooked back road or wait for the shift change.',
  },
]
const paths = [
  { name: 'Meet the crew', caption: 'Character dossiers', image: 'luna', to: '/characters' },
  { name: 'Enter the garage', caption: 'Vehicle collection', image: 'diavolo', to: '/vehicles' },
  { name: 'Pick your next job', caption: 'Mission log', image: 'club', to: '/missions' },
]

export default function Home() {
  const [trailer, setTrailer] = useState(false)
  const hero = useRef<HTMLElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  useLayoutEffect(() => {
    const context = gsap.matchMedia()
    context.add(
      '(prefers-reduced-motion: no-preference)',
      () => {
        gsap.from('[data-hero-reveal]', {
          y: 32,
          opacity: 0,
          duration: 0.78,
          delay: 0.12,
          stagger: 0.095,
          ease: 'power3.out',
        })
        gsap.to('.hero-parallax', {
          yPercent: 9,
          ease: 'none',
          scrollTrigger: { trigger: hero.current, start: 'top top', end: 'bottom top', scrub: true },
        })
      },
      hero.current ?? undefined,
    )
    return () => context.revert()
  }, [])
  const parallax = (event: MouseEvent<HTMLElement>) => {
    if (reduce || !window.matchMedia('(pointer: fine)').matches) return
    const bounds = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty(
      '--pan-x',
      ((event.clientX - bounds.left) / bounds.width - 0.5) * -15 + 'px',
    )
    event.currentTarget.style.setProperty(
      '--pan-y',
      ((event.clientY - bounds.top) / bounds.height - 0.5) * -11 + 'px',
    )
    event.currentTarget.style.setProperty('--cursor-x', event.clientX - bounds.left + 'px')
    event.currentTarget.style.setProperty('--cursor-y', event.clientY - bounds.top + 'px')
  }
  const magnet = (event: MouseEvent<HTMLButtonElement>) => {
    if (reduce || !window.matchMedia('(pointer: fine)').matches) return
    const box = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty('--mx', ((event.clientX - box.left) / box.width - 0.5) * 7 + 'px')
    event.currentTarget.style.setProperty('--my', ((event.clientY - box.top) / box.height - 0.5) * 7 + 'px')
  }
  return (
    <>
      <LoadScreen />
      <section
        className="hero"
        ref={hero}
        onMouseMove={parallax}
        onMouseLeave={(event) => {
          event.currentTarget.style.removeProperty('--pan-x')
          event.currentTarget.style.removeProperty('--pan-y')
        }}
      >
        <div className="hero-parallax">
          <Art name="hero" eager className="hero-art" />
        </div>
        <div className="hero-shade" />
        <div className="hero-flare" />
        <div className="grain" />
        <div className="hero-content wrap">
          <div data-hero-reveal>
            <Eyebrow>An open-world concept</Eyebrow>
          </div>
          <h1 className="hero-title" aria-label="Neon Outlaws">
            <span className="word-mask">
              <span data-hero-reveal>NEON</span>
            </span>
            <span className="word-mask">
              <em data-hero-reveal>OUTLAWS</em>
            </span>
          </h1>
          <p className="hero-tag" data-hero-reveal>
            Welcome to <strong>Solara Bay.</strong>
          </p>
          <p className="hero-desc" data-hero-reveal>
            A city that shines brightest after dark.
          </p>
          <div className="hero-actions" data-hero-reveal>
            <button
              className="button hot trailer-trigger"
              type="button"
              onMouseMove={magnet}
              onMouseLeave={(event) => {
                event.currentTarget.style.removeProperty('--mx')
                event.currentTarget.style.removeProperty('--my')
              }}
              onClick={() => setTrailer(true)}
            >
              <Play size={16} fill="currentColor" /> Watch trailer
            </button>
            <Link className="button ghost" to="/world">
              Explore the world
            </Link>
          </div>
        </div>
        <div className="hero-bottom wrap">
          <a className="scroll-sign" href="#solara">
            <span>
              <ArrowDown size={14} />
            </span>{' '}
            Scroll to explore
          </a>
          <div className="coordinates">
            <LocateFixed size={17} />
            <div>
              <strong>SOLARA BAY, FL</strong>
              <span>25°46′ N / 80°12′ W</span>
            </div>
          </div>
        </div>
        <div className="hero-edge" />
      </section>
      <div className="ticker" aria-hidden="true">
        <div>
          {Array.from({ length: 4 }, (_, i) => (
            <span key={i}>
              <Zap size={14} fill="currentColor" /> SOLARA BAY <b>✦</b> AFTER DARK <b>✦</b> OCEAN MILE{' '}
              <b>✦</b> REDLINE LOOP <b>✦</b>
            </span>
          ))}
        </div>
      </div>
      <section className="home-world wrap" id="solara">
        <div className="home-world-text" data-reveal>
          <Eyebrow>The world</Eyebrow>
          <h2>
            Paradise has
            <br />
            an <em>after dark.</em>
          </h2>
          <p>
            Luxury towers, neon clubs and miles of open road. From the glow of Ocean Mile to the quiet of
            Ghostwater Marsh, Solara Bay is yours to explore.
          </p>
          <Link className="button line-button" to="/world">
            <MapPin size={17} /> Open the map
          </Link>
        </div>
        <figure className="world-picture" data-reveal>
          <Art name="world" alt="Aerial view of the towers and waterways of Solara Bay at dusk" />
          <figcaption>
            <Aperture size={15} /> SOLARA BAY <span>COASTAL AERIAL</span>
          </figcaption>
        </figure>
      </section>
      <section className="home-paths wrap">
        <div className="section-head" data-reveal>
          <div>
            <Eyebrow>Choose your route</Eyebrow>
            <h2>Make it your city.</h2>
          </div>
        </div>
        <div className="card-grid">
          {paths.map((item) => (
            <Link
              className="story-tile tilt"
              to={item.to}
              key={item.to}
              onMouseMove={tilt}
              onMouseLeave={untilt}
            >
              <Art name={item.image} />
              <div>
                <span>{item.caption}</span>
                <h3>{item.name}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="home-features">
        <div className="wrap section-head" data-reveal>
          <div>
            <Eyebrow>Game features</Eyebrow>
            <h2>Built for the night.</h2>
          </div>
          <div className="rail-actions">
            <button
              className="icon-button"
              type="button"
              aria-label="Scroll features left"
              onClick={() => rail.current?.scrollBy({ left: -410, behavior: reduce ? 'instant' : 'smooth' })}
            >
              <ChevronLeft />
            </button>
            <button
              className="icon-button"
              type="button"
              aria-label="Scroll features right"
              onClick={() => rail.current?.scrollBy({ left: 410, behavior: reduce ? 'instant' : 'smooth' })}
            >
              <ChevronRight />
            </button>
          </div>
        </div>
        <div className="feature-rail horizontal-scroll" ref={rail} tabIndex={0} aria-label="Game features">
          {features.map((item) => (
            <article className="feature-frame" key={item.name}>
              <Art name={item.image} />
              <div>
                <h3>{item.name}</h3>
                <p>{item.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
      <Wanted />
      <section className="wrap home-news">
        <div className="section-head" data-reveal>
          <div>
            <Eyebrow>Solara dispatch</Eyebrow>
            <h2>Word on the street.</h2>
          </div>
          <Link className="button line-button" to="/news">
            <Radio size={16} /> All dispatches
          </Link>
        </div>
        <div className="news-strip">
          {articles.slice(0, 3).map((item) => (
            <article key={item.id}>
              <Link to={'/news/' + item.id}>
                <Art name={item.image} />
                <div>
                  <span>
                    {item.category} · {dateLabel(item.date)}
                  </span>
                  <h3>{item.title}</h3>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </section>
      {trailer && <Trailer onClose={() => setTrailer(false)} />}
    </>
  )
}
