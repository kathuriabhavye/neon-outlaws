import { useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ChevronLeft, ChevronRight, Maximize2, Play } from 'lucide-react'
import { Art, Eyebrow, Modal, PageHeader, Tabs } from '../components/ui'
import { Trailer } from '../components/Trailer'
import { media } from '../data/catalog'

const categories = ['All', ...new Set(media.map((item) => item.category))]
export default function Media() {
  const [filter, setFilter] = useState('All')
  const [active, setActive] = useState<number | null>(null)
  const [trailer, setTrailer] = useState(false)
  const [fullError, setFullError] = useState(false)
  const pic = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const shown = media.filter((item) => filter === 'All' || filter === item.category)
  const image = active === null ? undefined : shown[active]
  const step = (by: number) =>
    setActive((index) => (index === null ? index : (index + shown.length + by) % shown.length))
  const full = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await pic.current?.requestFullscreen()
    } catch {
      setFullError(true)
    }
  }
  return (
    <>
      <PageHeader
        section="Media"
        title="Solara on film."
        description="An original concept trailer, key art and production stills from around the bay."
      />
      <section className="wrap page-body">
        <div className="media-feature">
          <Art name="hero" alt="Black supercar on the Solara Bay waterfront" eager />
          <div>
            <Eyebrow>Original concept trailer</Eyebrow>
            <h2>Last light.</h2>
            <button type="button" className="button hot" onClick={() => setTrailer(true)}>
              <Play size={17} fill="currentColor" /> Play concept trailer
            </button>
          </div>
        </div>
        <div className="gallery-heading">
          <h2>Gallery</h2>
          <Tabs items={categories} value={filter} onChange={setFilter} label="Media categories" />
        </div>
        <div className="media-grid">
          {shown.map((item, i) => (
            <button
              type="button"
              key={item.id}
              className="media-tile"
              aria-label={'View ' + item.title}
              onClick={() => {
                setActive(i)
                setFullError(false)
              }}
            >
              <Art name={item.id} />
              <span>
                {item.title}
                <Maximize2 size={15} />
              </span>
            </button>
          ))}
        </div>
      </section>
      {trailer && <Trailer onClose={() => setTrailer(false)} />}
      {image && active !== null && (
        <Modal
          title={image.title}
          className="lightbox"
          onClose={() => setActive(null)}
          onKeyDown={(event) => {
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
              event.preventDefault()
              step(event.key === 'ArrowLeft' ? -1 : 1)
            }
          }}
        >
          <div className="lightbox-image" ref={pic} tabIndex={0} data-dialog-focus>
            <AnimatePresence mode="wait">
              <motion.div
                key={image.id}
                initial={reduce ? false : { opacity: 0.35 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0.35 }}
                transition={{ duration: 0.11 }}
              >
                <Art name={image.id} alt={image.title} eager />
              </motion.div>
            </AnimatePresence>
            <div className="gallery-controls">
              <button
                className="icon-button"
                type="button"
                aria-label="Previous image"
                onClick={() => step(-1)}
              >
                <ChevronLeft />
              </button>
              <span aria-live="polite">
                {active + 1} / {shown.length}
              </span>
              <button className="icon-button" type="button" aria-label="Next image" onClick={() => step(1)}>
                <ChevronRight />
              </button>
              <button
                className="icon-button"
                type="button"
                aria-label="Toggle image fullscreen"
                onClick={() => void full()}
              >
                <Maximize2 size={18} />
              </button>
            </div>
          </div>
          {fullError && (
            <p role="status" className="small muted">
              Fullscreen is unavailable in this browser.
            </p>
          )}
          <p className="small muted">Use the left and right arrow keys to browse the gallery.</p>
        </Modal>
      )}
    </>
  )
}
