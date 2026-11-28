import { useState } from 'react'
import { Star } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { Art, Eyebrow } from '../components/ui'

const statuses = [
  ['Off the radar', 'Solara Bay has a short memory. Enjoy the quiet while it lasts.'],
  ['A flicker on the scanner', 'One signal is blinking somewhere near Ocean Mile.'],
  ['Under observation', 'Patrol lights are showing up on the causeway.'],
  ['Citywide alert', 'The dispatch channels are talking over each other.'],
  ['Grid on lockdown', 'From the bay, every bridge looks like a line of red lights.'],
  ['State of emergency', 'The skyline is lit with floodlights. Even the clubs went quiet.'],
]
export default function Wanted() {
  const [level, setLevel] = useState(0)
  const reduce = useReducedMotion()
  return (
    <section className="wanted wrap" data-reveal>
      <div className={'wanted-panel heat-' + level}>
        <Art name="downtown" />
        <div className="wanted-copy">
          <Eyebrow>Solara dispatch · Scanner simulation</Eyebrow>
          <h2>
            How hot can
            <br />
            you get?
          </h2>
          <div role="group" aria-label="Wanted level" className="stars">
            {Array.from({ length: 5 }, (_, i) => (
              <motion.button
                key={i}
                type="button"
                className={i < level ? 'lit' : ''}
                whileTap={reduce ? undefined : { scale: 0.83 }}
                whileHover={reduce ? undefined : { y: -4 }}
                aria-label={'Set wanted level ' + (i + 1)}
                aria-pressed={level === i + 1}
                onClick={() => setLevel(i + 1)}
              >
                <Star size={31} />
              </motion.button>
            ))}
            <button type="button" className="reset" onClick={() => setLevel(0)} disabled={level === 0}>
              Reset
            </button>
          </div>
          <div className="wanted-status" aria-live="polite">
            <strong>{statuses[level][0]}</strong>
            <p>{statuses[level][1]}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
