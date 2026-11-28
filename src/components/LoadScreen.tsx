import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { art } from '../utils/format'

const tips = [
  'Closer to the coast, the streets come alive after midnight.',
  'Look for the violet door under the elevated train.',
  'Marsh beacons stay lit long after the city goes quiet.',
]

export function LoadScreen() {
  const [progress, setProgress] = useState(0)
  const [active, setActive] = useState(() => {
    try {
      return !sessionStorage.getItem('solara-intro')
    } catch {
      return true
    }
  })
  const reduce = useReducedMotion()
  useEffect(() => {
    if (!active || reduce) return
    let ready = false
    const image = new Image()
    image.src = art('hero')
    void Promise.allSettled([image.decode(), document.fonts.ready]).then(() => {
      ready = true
    })
    const start = performance.now()
    const tick = window.setInterval(() => {
      const elapsed = performance.now() - start
      if ((ready && elapsed > 550) || elapsed > 1500) {
        setProgress(100)
        window.clearInterval(tick)
      } else setProgress(Math.min(94, Math.round(elapsed / 14)))
    }, 55)
    return () => window.clearInterval(tick)
  }, [active, reduce])
  useEffect(() => {
    if (progress !== 100) return
    const id = window.setTimeout(() => {
      try {
        sessionStorage.setItem('solara-intro', '1')
      } catch {
        /* Optional session memory. */
      }
      setActive(false)
    }, 130)
    return () => window.clearTimeout(id)
  }, [progress])
  return (
    <AnimatePresence>
      {active && !reduce && (
        <motion.div
          className="loading-screen"
          exit={{ y: '-103%' }}
          transition={{ duration: 0.45, ease: [0.7, 0, 0.2, 1] }}
          aria-hidden="true"
        >
          <div>
            <span>ENTERING SOLARA BAY</span>
            <strong>
              NEON <i>OUTLAWS</i>
            </strong>
            <div className="load-line">
              <i style={{ width: progress + '%' }} />
            </div>
            <div className="load-meta">
              <span>{tips[Math.min(2, Math.floor(progress / 35))]}</span>
              <b>{progress}%</b>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
