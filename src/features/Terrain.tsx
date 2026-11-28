import { useEffect, useRef, useState } from 'react'
import { MapPin, RotateCcw, RotateCw } from 'lucide-react'
import { land } from './DistrictMap'
import { createTerrain } from './terrainScene'
import type { District } from '../types'

const startingAngle = Math.PI / 5
export default function Terrain({ district }: { district: District }) {
  const viewport = useRef<HTMLDivElement>(null)
  const scene = useRef<ReturnType<typeof createTerrain> | null>(null)
  const initial = useRef(district)
  const [angle, setAngle] = useState(startingAngle)
  const [unavailable, setUnavailable] = useState(false)
  useEffect(() => {
    if (!viewport.current) return
    try {
      scene.current = createTerrain(viewport.current, land, startingAngle, initial.current)
    } catch {
      setUnavailable(true)
      return
    }
    return () => {
      scene.current?.dispose()
      scene.current = null
    }
  }, [])
  useEffect(() => {
    scene.current?.draw(angle, district)
  }, [angle, district])
  return (
    <div className="terrain-shell">
      <div
        className="terrain-viewport"
        ref={viewport}
        role="img"
        aria-label={'Interactive 3D model of Solara Bay showing ' + district.name}
      />
      {unavailable ? (
        <p className="terrain-message" role="status">
          The terrain view needs WebGL. Use the district map for the same locations.
        </p>
      ) : (
        <>
          <div className="terrain-caption">
            <MapPin size={16} /> {district.name}
          </div>
          <div className="map-controls">
            <button
              className="icon-button"
              type="button"
              aria-label="Rotate left"
              onClick={() => setAngle((value) => value - Math.PI / 6)}
            >
              <RotateCcw size={18} />
            </button>
            <button
              className="icon-button"
              type="button"
              aria-label="Rotate right"
              onClick={() => setAngle((value) => value + Math.PI / 6)}
            >
              <RotateCw size={18} />
            </button>
          </div>
        </>
      )}
    </div>
  )
}
