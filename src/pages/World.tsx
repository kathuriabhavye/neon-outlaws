import { lazy, Suspense, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Flag, MapPin } from 'lucide-react'
import { Art, PageHeader, Tabs } from '../components/ui'
import DistrictMap from '../features/DistrictMap'
import { districts, missions } from '../data/world'
import { useGame } from '../context/game'

const Terrain = lazy(() => import('../features/Terrain'))
export default function World() {
  const [params, setParams] = useSearchParams()
  const [filter, setFilter] = useState('All')
  const [view, setView] = useState('District map')
  const reduce = useReducedMotion()
  const { save } = useGame()
  const shown = districts.filter((item) => filter === 'All' || item.type === filter)
  const selected = shown.find((item) => item.id === params.get('district')) ?? shown[0]
  const jobs = missions.filter((item) => item.district === selected.id)
  const choose = (id: string) => setParams({ district: id }, { replace: true })
  return (
    <>
      <PageHeader
        section="The World"
        title="Welcome to Solara Bay."
        description="Seven districts. Find the part of the city that suits you."
        image="world"
      />
      <section className="wrap page-body">
        <div className="toolbar">
          <Tabs
            items={['All', 'Coast', 'City', 'Industrial', 'Wilds']}
            value={filter}
            onChange={setFilter}
            label="District categories"
          />
          <Tabs items={['District map', '3D terrain']} value={view} onChange={setView} label="Map view" />
        </div>
        <div className="world-layout">
          <div>
            <Suspense
              fallback={
                <div className="map-shell route-loading" role="status">
                  Loading terrain…
                </div>
              }
            >
              {view === 'District map' ? (
                <DistrictMap items={shown} selected={selected} choose={choose} />
              ) : (
                <Terrain district={selected} />
              )}
            </Suspense>
            <div className="district-list" aria-label="Districts">
              {shown.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected.id === item.id}
                  onClick={() => choose(item.id)}
                >
                  <MapPin size={14} />
                  {item.name}
                </button>
              ))}
            </div>
            <p className="map-key">
              <Flag size={15} /> Uncompleted mission available
            </p>
          </div>
          <AnimatePresence mode="wait">
            <motion.article
              className="district-card"
              key={selected.id}
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <Art name={selected.image} alt={selected.name + ' concept art'} />
              <div className="detail-pad">
                <span className="meta">{selected.type} district</span>
                <h2>{selected.name}</h2>
                <p>{selected.description}</p>
                <dl className="stat-pairs">
                  <div>
                    <dt>Area heat</dt>
                    <dd>{selected.heat}</dd>
                  </div>
                  <div>
                    <dt>Landmarks</dt>
                    <dd>{selected.landmarks}</dd>
                  </div>
                  <div>
                    <dt>Missions</dt>
                    <dd>{jobs.length}</dd>
                  </div>
                </dl>
                {jobs.map((job) => (
                  <Link className="button line-button" key={job.id} to={'/missions?mission=' + job.id}>
                    <Flag size={15} /> {job.title}
                    {save.completed.includes(job.id) ? ' · Complete' : ''}
                  </Link>
                ))}
              </div>
            </motion.article>
          </AnimatePresence>
        </div>
      </section>
    </>
  )
}
