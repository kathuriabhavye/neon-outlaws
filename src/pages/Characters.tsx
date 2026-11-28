import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Fingerprint, Zap } from 'lucide-react'
import { accentStyle, Art, Bars, Eyebrow, Modal, PageHeader } from '../components/ui'
import { characters } from '../data/world'

const skills = ['Strength', 'Driving', 'Shooting', 'Stealth']
export default function Characters() {
  const [params, setParams] = useSearchParams()
  const [details, setDetails] = useState(false)
  const reduce = useReducedMotion()
  const selected = characters.find((item) => item.id === params.get('character')) ?? characters[0]
  const entries = selected.stats.map((value, index): [string, number] => [skills[index], value])
  return (
    <>
      <PageHeader
        section="Characters"
        title="The people after dark."
        description="Three lives tied to a city that pulls everyone back."
      />
      <section className="wrap page-body character-page" style={accentStyle(selected.accent)}>
        <div className="character-switch" aria-label="Select character">
          {characters.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={selected.id === item.id}
              onClick={() => setParams({ character: item.id }, { replace: true })}
            >
              <Art name={item.image} />
              <span>
                {item.name}
                <small>{item.role}</small>
              </span>
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.article
            className="character-stage"
            key={selected.id}
            initial={reduce ? false : { opacity: 0, y: 9 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="character-portrait">
              <Art name={selected.image} alt={'Portrait of ' + selected.name} eager />
              <span>{selected.alias}</span>
            </div>
            <div className="character-copy">
              <Eyebrow>{selected.role}</Eyebrow>
              <h2>{selected.name}</h2>
              <p className="character-quote">{selected.quote}</p>
              <div className="ability">
                <Zap size={22} />
                <p>{selected.ability}</p>
              </div>
              <Bars entries={entries} />
              <button type="button" className="button line-button" onClick={() => setDetails(true)}>
                <Fingerprint size={17} /> Full dossier
              </button>
            </div>
          </motion.article>
        </AnimatePresence>
        {details && (
          <Modal title={selected.name + ' · Dossier'} onClose={() => setDetails(false)}>
            <p className="meta">
              {selected.alias} · {selected.role}
            </p>
            <p className="modal-prose">{selected.story}</p>
            <div className="ability">
              <Zap size={21} />
              <p>{selected.ability}</p>
            </div>
            <Bars entries={entries} />
          </Modal>
        )}
      </section>
    </>
  )
}
