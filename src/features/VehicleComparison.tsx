import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link2 } from 'lucide-react'
import { Art, Modal } from '../components/ui'
import type { Vehicle } from '../types'
import { money } from '../utils/format'

const metrics = [
  ['Top speed', 'speed', ' mph'],
  ['Acceleration', 'acceleration', ''],
  ['Handling', 'handling', ''],
  ['Braking', 'braking', ''],
  ['Performance rating', 'rating', ' / 100'],
] as const

type ComparisonRow = { label: string; values: string[]; highlights?: boolean[] }

export default function VehicleComparison({
  vehicles,
  onClose,
}: {
  vehicles: Vehicle[]
  onClose: () => void
}) {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'manual'>('idle')
  const linkField = useRef<HTMLInputElement>(null)
  const shareUrl = new URL('/vehicles', window.location.origin)
  shareUrl.searchParams.set('compare', vehicles.map((vehicle) => vehicle.id).join(','))
  shareUrl.searchParams.set('view', 'comparison')

  useEffect(() => {
    if (copyStatus === 'manual') {
      linkField.current?.focus()
      linkField.current?.select()
    }
  }, [copyStatus])

  async function copyLink() {
    try {
      if (!navigator.clipboard) {
        setCopyStatus('manual')
        return
      }
      await navigator.clipboard.writeText(shareUrl.href)
      setCopyStatus('copied')
    } catch {
      setCopyStatus('manual')
      linkField.current?.focus()
      linkField.current?.select()
    }
  }

  const rows: ComparisonRow[] = [
    { label: 'Manufacturer', values: vehicles.map((vehicle) => vehicle.make) },
    { label: 'Class', values: vehicles.map((vehicle) => vehicle.category) },
    ...metrics.map(([label, metric, unit]) => {
      const values = vehicles.map((vehicle) => vehicle[metric])
      const max = Math.max(...values)
      const hasDifference = values.some((value) => value !== max)
      return {
        label,
        values: values.map((value) => value + unit),
        highlights: values.map((value) => hasDifference && value === max),
      }
    }),
    { label: 'In-game price', values: vehicles.map((vehicle) => money(vehicle.price)) },
  ]

  return (
    <Modal title="Vehicle comparison" onClose={onClose} className="wide-modal">
      <div className="comparison-actions">
        <button className="button line-button" type="button" onClick={() => void copyLink()}>
          <Link2 size={16} /> Copy comparison link
        </button>
        <p className="small muted" role="status">
          {copyStatus === 'copied' && 'Link copied'}
          {copyStatus === 'manual' && 'Select and copy the link below.'}
        </p>
        {copyStatus === 'manual' && (
          <label className="search-field comparison-link">
            <span className="sr-only">Comparison link</span>
            <input type="url" ref={linkField} readOnly value={shareUrl.href} />
          </label>
        )}
      </div>
      <table
        className="comparison-table"
        role="table"
        style={{ '--vehicle-count': vehicles.length } as CSSProperties}
      >
        <caption className="sr-only">Vehicle specifications</caption>
        <thead role="rowgroup">
          <tr role="row">
            <th scope="col" role="columnheader" className="comparison-spec-heading">Specification</th>
            {vehicles.map(({ id, name }) => (
              <th scope="col" role="columnheader" key={id}>
                <Art name={id} />
                <span>{name}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {rows.map(({ label, values, highlights }) => (
            <tr role="row" key={label}>
              <th scope="row" role="rowheader">{label}</th>
              {vehicles.map(({ id }, index) => (
                <td role="cell" key={id} className={highlights?.[index] ? 'comparison-highest' : undefined}>
                  {values[index]}
                  {highlights?.[index] && <span className="sr-only"> (highest)</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Modal>
  )
}
