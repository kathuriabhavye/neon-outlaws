import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Check, Clock3, Flag, LockKeyhole, Zap } from 'lucide-react'
import { Art, Empty, PageHeader, SearchField, Tabs } from '../components/ui'
import { districts, missions } from '../data/world'
import { useGame } from '../context/game'
import { matches, money } from '../utils/format'
import type { Mission } from '../types'

const filters = ['All', ...new Set(missions.map((item) => item.type)), 'Completed']
const districtFor = (job: Mission) => districts.find((place) => place.id === job.district)!
export default function Missions() {
  const { save, complete, xp } = useGame()
  const [params, setParams] = useSearchParams()
  const [filter, setFilter] = useState('All')
  const [query, setQuery] = useState('')
  const reduce = useReducedMotion()
  const list = missions.filter(
    (item) =>
      (filter === 'All' ||
        item.type === filter ||
        (filter === 'Completed' && save.completed.includes(item.id))) &&
      matches(query, item.title, item.type, districtFor(item).name),
  )
  const selected = list.find((item) => item.id === params.get('mission')) ?? list[0]
  const place = selected && districtFor(selected)
  const prerequisite = selected?.requires ? missions.find((item) => item.id === selected.requires) : undefined
  const completeAlready = selected && save.completed.includes(selected.id)
  const locked = prerequisite && !save.completed.includes(prerequisite.id)
  return (
    <>
      <PageHeader
        section="Missions"
        title="Pick your next job."
        description="Take on a story chapter, race, heist or local challenge. Your progress stays with your profile."
        image="club"
      />
      <section className="wrap page-body">
        <div className="toolbar">
          <SearchField label="Search missions" value={query} onChange={setQuery} />
          <p className="meta tracker">
            <Zap size={17} /> {xp} XP · {save.completed.length} / {missions.length} complete
          </p>
        </div>
        <Tabs items={filters} value={filter} onChange={setFilter} label="Mission types" />
        {selected && place ? (
          <div className="mission-layout">
            <div className="mission-list" aria-label="Mission log">
              {list.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={item.id === selected.id}
                  onClick={() => setParams({ mission: item.id }, { replace: true })}
                >
                  <Art name={districtFor(item).image} />
                  <div>
                    <span className="meta">
                      {item.type} · {item.difficulty}
                    </span>
                    <strong>{item.title}</strong>
                  </div>
                  {save.completed.includes(item.id) ? <Check size={18} /> : <Flag size={17} />}
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.article
                className="mission-detail"
                key={selected.id}
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14 }}
              >
                <Art name={place.image} alt={place.name + ' concept art'} />
                <div className="detail-pad">
                  <div className="meta">
                    {selected.type} · {selected.difficulty}
                  </div>
                  <h2>{selected.title}</h2>
                  <p>{selected.description}</p>
                  <dl className="stat-pairs">
                    <div>
                      <dt>Duration</dt>
                      <dd>
                        <Clock3 size={15} /> {selected.duration}
                      </dd>
                    </div>
                    <div>
                      <dt>Rewards</dt>
                      <dd>
                        {money(selected.reward)} · {selected.xp} XP
                      </dd>
                    </div>
                    <div>
                      <dt>Location</dt>
                      <dd>
                        <Link to={'/world?district=' + place.id}>{place.name}</Link>
                      </dd>
                    </div>
                  </dl>
                  <p className="mission-requirement">
                    Requirements <strong>{prerequisite ? 'Complete ' + prerequisite.title : 'None'}</strong>
                  </p>
                  <p className="mission-requirement">
                    Progress{' '}
                    <strong>
                      {completeAlready ? '100% · Complete' : locked ? 'Locked' : '0% · Available'}
                    </strong>
                  </p>
                  <button
                    type="button"
                    className="button hot"
                    disabled={Boolean(completeAlready || locked)}
                    onClick={() => complete(selected.id)}
                  >
                    {locked ? <LockKeyhole size={16} /> : <Check size={17} />}
                    {completeAlready ? 'Mission complete' : locked ? 'Mission locked' : 'Mark as completed'}
                  </button>
                </div>
              </motion.article>
            </AnimatePresence>
          </div>
        ) : (
          <Empty title="No missions found" detail="Try another search or mission type.">
            <button
              className="button line-button"
              type="button"
              onClick={() => {
                setFilter('All')
                setQuery('')
              }}
            >
              Clear filters
            </button>
          </Empty>
        )}
      </section>
    </>
  )
}
