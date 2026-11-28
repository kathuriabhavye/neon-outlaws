import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Award, CarFront, Check, Flag, Heart, Moon, Settings, Sun, Volume2, Zap } from 'lucide-react'
import { Art, Bars, Empty, Eyebrow, PageHeader, Tabs } from '../components/ui'
import { useGame } from '../context/game'
import { characters, missions } from '../data/world'
import { products, vehicles } from '../data/catalog'
import { dateLabel, money } from '../utils/format'

const sections = ['Overview', 'Collection', 'Settings']
export default function Profile() {
  const game = useGame()
  const { save, xp, level, update, notify } = game
  const [tab, setTab] = useState('Overview')
  const [username, setUsername] = useState(save.username)
  const avatar = characters.find((item) => item.id === save.avatar) ?? characters[0]
  const achievements = [
    { name: 'First shift', info: 'Complete your first mission.', earned: save.completed.length > 0 },
    { name: 'Night regular', info: 'Reach player level 3.', earned: level >= 3 },
    { name: 'Keys to the city', info: 'Add a vehicle to your garage.', earned: save.garage.length > 0 },
    {
      name: 'All districts call',
      info: 'Complete every mission in the log.',
      earned: save.completed.length === missions.length,
    },
  ]
  const rename = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!username.trim()) {
      notify('Enter a player name')
      return
    }
    update({ username: username.trim() })
    setUsername(username.trim())
    notify('Player name updated')
  }
  return (
    <>
      <PageHeader
        section="Player profile"
        title="Your after-hours record."
        description="A local player record for your time in Solara Bay."
        image="downtown"
      />
      <section className="wrap page-body profile-page">
        <div className="player-banner">
          <Art name={avatar.image} alt="Player avatar" className="avatar" />
          <div>
            <Eyebrow>Player file</Eyebrow>
            <h2>{save.username}</h2>
            <p>
              Level {level} · {xp} XP
            </p>
          </div>
          <div className="player-rank">
            <Zap size={22} />
            <span>LVL</span>
            <strong>{level}</strong>
          </div>
        </div>
        <Tabs items={sections} value={tab} onChange={setTab} label="Profile panels" />
        {tab === 'Overview' && (
          <div className="profile-grid">
            <article className="profile-panel">
              <h3>
                <Flag size={21} /> Player stats
              </h3>
              <dl className="profile-stats">
                <div>
                  <dt>Completed</dt>
                  <dd>
                    {save.completed.length} / {missions.length}
                  </dd>
                </div>
                <div>
                  <dt>Earned in-game</dt>
                  <dd>
                    {money(
                      missions
                        .filter((item) => save.completed.includes(item.id))
                        .reduce((sum, item) => sum + item.reward, 0),
                    )}
                  </dd>
                </div>
                <div>
                  <dt>Garage</dt>
                  <dd>{save.garage.length}</dd>
                </div>
              </dl>
              <Bars
                entries={[
                  [500 - (xp % 500) + ' XP to next level', Math.round((xp % 500) / 5)],
                  ['Mission completion', Math.round((save.completed.length / missions.length) * 100)],
                ]}
              />
              <Link className="button line-button" to="/missions">
                Open mission log
              </Link>
            </article>
            <article className="profile-panel">
              <h3>
                <Award size={21} /> Achievements
              </h3>
              <ul className="achievement-list">
                {achievements.map((item) => (
                  <li key={item.name}>
                    {item.earned ? <Check size={18} /> : <Award size={18} />}
                    <div>
                      <strong>{item.name}</strong>
                      <p>{item.info}</p>
                    </div>
                    <span>{item.earned ? 'Earned' : 'Locked'}</span>
                  </li>
                ))}
              </ul>
            </article>
            <article className="profile-panel activity">
              <h3>
                <Zap size={21} /> Recent activity
              </h3>
              {save.activity.length ? (
                <ul>
                  {save.activity.map((item) => (
                    <li key={item.id}>
                      <span>{item.label}</span>
                      <time dateTime={item.time}>{dateLabel(item.time)}</time>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted">Your first mission, garage addition or demo order will show up here.</p>
              )}
            </article>
          </div>
        )}
        {tab === 'Collection' && (
          <div className="profile-grid">
            {[
              { title: 'Garage collection', ids: save.garage, icon: CarFront },
              { title: 'Favourite vehicles', ids: save.favourite, icon: Heart },
            ].map(({ title, ids, icon: Icon }) => (
              <article className="profile-panel" key={title}>
                <h3>
                  <Icon size={20} /> {title}
                </h3>
                {ids.length ? (
                  <ul className="collection-list">
                    {vehicles
                      .filter((item) => ids.includes(item.id))
                      .map((item) => (
                        <li key={item.id}>
                          <Link to={'/vehicles?vehicle=' + item.id}>
                            <Art name={item.id} />
                            <span>{item.name}</span>
                          </Link>
                        </li>
                      ))}
                  </ul>
                ) : (
                  <Empty title="No vehicles saved" detail="Choose a vehicle from the garage.">
                    <Link className="button line-button" to="/vehicles">
                      Open garage
                    </Link>
                  </Empty>
                )}
              </article>
            ))}
            <article className="profile-panel activity">
              <h3>
                <Heart size={20} /> Wishlist
              </h3>
              {save.wishlist.length ? (
                <ul className="collection-list">
                  {products
                    .filter((item) => save.wishlist.includes(item.id))
                    .map((item) => (
                      <li key={item.id}>
                        <Link to={'/store/' + item.id}>
                          <Art name={item.image} />
                          <span>{item.name}</span>
                        </Link>
                      </li>
                    ))}
                </ul>
              ) : (
                <p className="muted">No products saved yet.</p>
              )}
              <Link className="button line-button" to="/wishlist">
                Open wishlist
              </Link>
            </article>
          </div>
        )}
        {tab === 'Settings' && (
          <div className="profile-grid">
            <article className="profile-panel">
              <h3>
                <Settings size={21} /> Player identity
              </h3>
              <form className="rename-form" onSubmit={rename}>
                <label htmlFor="player-name">Username</label>
                <div>
                  <input
                    id="player-name"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    maxLength={24}
                    required
                  />
                  <button type="submit" className="button hot">
                    Save
                  </button>
                </div>
              </form>
              <p className="settings-label">Choose avatar</p>
              <div className="avatar-options">
                {characters.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={'Set avatar to ' + item.name}
                    aria-pressed={avatar.id === item.id}
                    onClick={() => {
                      update({ avatar: item.id })
                      notify('Avatar updated')
                    }}
                  >
                    <Art name={item.image} />
                  </button>
                ))}
              </div>
            </article>
            <article className="profile-panel">
              <h3>
                <Sun size={21} /> Appearance
              </h3>
              <p className="settings-label">Day and night mode</p>
              <div className="action-row">
                <button
                  className="button line-button"
                  type="button"
                  aria-pressed={save.scene === 'night'}
                  onClick={() => update({ scene: 'night' })}
                >
                  <Moon size={16} /> Night
                </button>
                <button
                  className="button line-button"
                  type="button"
                  aria-pressed={save.scene === 'day'}
                  onClick={() => update({ scene: 'day' })}
                >
                  <Sun size={16} /> Day
                </button>
              </div>
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={save.contrast}
                  onChange={(event) => update({ contrast: event.target.checked })}
                />{' '}
                Extra contrast
              </label>
            </article>
            <article className="profile-panel activity">
              <h3>
                <Volume2 size={21} /> Solara FM
              </h3>
              <p className="muted">
                An ambient synth station. Audio starts when you enable it here or in the navigation.
              </p>
              <div className="action-row">
                <button
                  className="button line-button"
                  type="button"
                  aria-pressed={game.sound}
                  onClick={() => void game.radio(!game.sound)}
                >
                  {game.sound ? 'Mute audio' : 'Enable audio'}
                </button>
              </div>
              <label className="range-row">
                Volume{' '}
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={save.volume}
                  onChange={(event) => game.volume(Number(event.target.value))}
                />
                <output>{save.volume}%</output>
              </label>
            </article>
          </div>
        )}
      </section>
    </>
  )
}
