import { Link, useLocation } from 'react-router-dom'
import { RadioTower } from 'lucide-react'
import { Art, Eyebrow, PageHeader } from '../components/ui'

const legal = {
  privacy: {
    title: 'Privacy',
    intro: 'How this browser-based demo handles information.',
    sections: [
      [
        'Local browser storage',
        'The app stores your profile name, preferences, completed missions, collections, demo cart and mock orders on this device using LocalStorage. Clearing site data removes your local record.',
      ],
      [
        'Newsletter demonstration',
        'The form validates the submitted address in your browser and then saves the subscription state locally. The email address is discarded after submission.',
      ],
      [
        'External links',
        'Community platform links open their respective sites. Those websites apply their own privacy policies.',
      ],
    ],
  },
  terms: {
    title: 'Terms',
    intro: 'Terms for the independent Neon Outlaws frontend demonstration.',
    sections: [
      [
        'Fictional demonstration',
        'Neon Outlaws, Solara Bay, its characters, products and updates are fictional. The site is an independent fan project and is unaffiliated with Rockstar Games.',
      ],
      [
        'Demo purchases',
        'The checkout simulates orders locally. Submitting a demo order creates a reference number in your browser and incurs no charge or delivery.',
      ],
      [
        'Concept material',
        'The gallery and trailer contain original concept visuals for this frontend project.',
      ],
    ],
  },
  community: {
    title: 'Community',
    intro: 'Explore the city, read an update or compare your favourite builds.',
    sections: [
      [
        'Where to start',
        'New to Solara Bay? Visit Ocean Mile, read Luna’s dossier or pick First Light from the mission log.',
      ],
      [
        'Platform',
        'This fan concept runs in recent desktop and mobile web browsers. Profile progress is local to the device and browser you use.',
      ],
      [
        'Dispatches',
        'The news feed carries fictional patch notes, background stories and event announcements from the Solara Bay setting.',
      ],
    ],
  },
}
export default function Utility() {
  const key = useLocation().pathname.slice(1) as keyof typeof legal
  const page = Object.hasOwn(legal, key) ? legal[key] : undefined
  if (page)
    return (
      <>
        <PageHeader section={page.title} title={page.title + '.'} description={page.intro} />
        <article className="wrap page-body editorial">
          {page.sections.map(([title, text]) => (
            <section key={title}>
              <h2>{title}</h2>
              <p>{text}</p>
            </section>
          ))}
          {key === 'community' && (
            <div className="action-row">
              <Link className="button hot" to="/world">
                Open the map
              </Link>
              <Link className="button line-button" to="/news">
                Read dispatches
              </Link>
            </div>
          )}
        </article>
      </>
    )
  return (
    <section className="signal-lost">
      <Art name="marsh" alt="" />
      <div className="wrap">
        <Eyebrow>
          <RadioTower size={18} /> 404 · Off the map
        </Eyebrow>
        <h1>Signal lost.</h1>
        <p>There’s no road through here. Head back to Solara Bay.</p>
        <Link to="/" className="button hot">
          Return home
        </Link>
      </div>
    </section>
  )
}
