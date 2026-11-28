import { useState } from 'react'
import { Crosshair, Flag, MapPin, Minus, Plus } from 'lucide-react'
import type { District } from '../types'
import { missions } from '../data/world'
import { useGame } from '../context/game'

export const land = [
  '45,54 139,39 244,53 278,88 270,122 315,150 325,194 292,222 303,281 264,346 180,383 98,348 64,291 36,245 54,191 31,123',
  '340,43 440,32 504,68 530,119 497,174 535,206 503,242 513,285 468,320 432,381 383,401 334,352 329,295 355,239 340,191 361,147 327,101',
  '598,40 642,55 661,94 645,129 653,163 628,208 654,252 631,321 586,383 549,389 564,328 580,276 567,225 590,175 580,143 600,104 580,73',
]
export default function DistrictMap({
  items,
  selected,
  choose,
}: {
  items: District[]
  selected?: District
  choose: (id: string) => void
}) {
  const [zoom, setZoom] = useState(1)
  const { save } = useGame()
  return (
    <div className="map-shell">
      <div className="map-clip">
        <div
          className="map-space"
          style={{
            transform: 'scale(' + zoom + ')',
            transformOrigin: selected ? selected.position[0] + '% ' + selected.position[1] + '%' : 'center',
          }}
        >
          <svg viewBox="0 0 800 460" preserveAspectRatio="none" className="district-svg" aria-hidden="true">
            <defs>
              <pattern id="mapgrid" width="32" height="32" patternUnits="userSpaceOnUse">
                <path d="M32 0H0V32" fill="none" stroke="#67487c" strokeOpacity=".22" />
              </pattern>
              <pattern
                id="gridroads"
                width="19"
                height="24"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(-22)"
              >
                <path d="M19 0H0V24" fill="none" stroke="#c093c9" strokeOpacity=".33" />
              </pattern>
              <clipPath id="landclip">
                {land.map((points) => (
                  <polygon key={points} points={points} />
                ))}
              </clipPath>
            </defs>
            <rect width="800" height="460" fill="#111121" />
            <rect width="800" height="460" fill="url(#mapgrid)" />
            {land.map((points) => (
              <polygon key={points} points={points} stroke="#6b5684" strokeWidth="1.5" fill="#242036" />
            ))}
            <g clipPath="url(#landclip)">
              <rect width="800" height="460" fill="url(#gridroads)" />
              <path
                d="M72 104Q154 78 208 145T256 246L207 316M90 277Q205 207 278 248M365 72 476 106 469 180 406 200 442 264 396 376M355 237 511 248M592 73 627 120 605 218 617 268 571 368"
                stroke="#99577f"
                fill="none"
                strokeWidth="3"
              />
            </g>
            <path
              d="M276 222 352 234M268 140 356 150M504 162 596 151M502 266 588 285"
              stroke="#bf818d"
              strokeWidth="2"
              strokeDasharray="6 4"
              fill="none"
            />
            <text x="667" y="391" fill="#a194ad" fontSize="11" letterSpacing="4">
              ATLANTIC
            </text>
            <text x="694" y="71" fill="#ccaac7" fontSize="14">
              N ↑
            </text>
          </svg>
          {items.map((item) => {
            const hasMission = missions.some(
              (mission) => mission.district === item.id && !save.completed.includes(mission.id),
            )
            return (
              <button
                type="button"
                key={item.id}
                className={'map-marker ' + (item.id === selected?.id ? 'selected' : '')}
                style={{ left: item.position[0] + '%', top: item.position[1] + '%' }}
                onClick={() => choose(item.id)}
                aria-label={item.name + (hasMission ? ', mission available' : '')}
                aria-pressed={item.id === selected?.id}
                title={item.name}
              >
                {hasMission ? <Flag size={15} /> : <MapPin size={16} />}
                <span>{item.name}</span>
              </button>
            )
          })}
        </div>
      </div>
      <div className="map-controls">
        <button
          type="button"
          className="icon-button"
          aria-label="Zoom in"
          disabled={zoom >= 1.8}
          onClick={() => setZoom(Math.min(1.8, zoom + 0.2))}
        >
          <Plus size={19} />
        </button>
        <button
          type="button"
          className="icon-button"
          aria-label="Zoom out"
          disabled={zoom <= 1}
          onClick={() => setZoom(Math.max(1, zoom - 0.2))}
        >
          <Minus size={19} />
        </button>
        <button type="button" className="icon-button" aria-label="Reset zoom" onClick={() => setZoom(1)}>
          <Crosshair size={18} />
        </button>
      </div>
    </div>
  )
}
