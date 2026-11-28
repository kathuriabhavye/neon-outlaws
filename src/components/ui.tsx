import {
  useId,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
  type MouseEvent,
  type KeyboardEventHandler,
} from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, Search, X } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { art } from '../utils/format'
import brandMark from '../assets/brand-mark.svg'

export function Brand({ className = '' }: { className?: string }) {
  return (
    <Link className={'brand ' + className} to="/" aria-label="Neon Outlaws home">
      <img src={brandMark} className="brand-mark" alt="" />
      <span className="brand-label">
        NEON<span>OUTLAWS</span>
      </span>
    </Link>
  )
}
export function Art({
  name,
  alt = '',
  className = '',
  eager = false,
}: {
  name: string
  alt?: string
  className?: string
  eager?: boolean
}) {
  return (
    <img
      src={art(name)}
      alt={alt}
      className={className}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : 'auto'}
      decoding="async"
    />
  )
}
export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="eyebrow">
      <span aria-hidden="true" />
      {children}
    </p>
  )
}
export function PageHeader({
  section,
  title,
  description,
  image,
}: {
  section: string
  title: string
  description: string
  image?: string
}) {
  return (
    <header className={'page-heading ' + (image ? 'has-art' : '')}>
      {image && <Art name={image} eager />}
      <div className="wrap page-heading-inner">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight size={13} aria-hidden="true" />
          <span aria-current="page">{section}</span>
        </nav>
        <Eyebrow>{section}</Eyebrow>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
    </header>
  )
}
export function Tabs({
  items,
  value,
  onChange,
  label = 'Filter',
}: {
  items: string[]
  value: string
  onChange: (key: string) => void
  label?: string
}) {
  return (
    <div className="tabs" role="group" aria-label={label}>
      {items.map((item) => (
        <button type="button" key={item} aria-pressed={item === value} onClick={() => onChange(item)}>
          {item}
        </button>
      ))}
    </div>
  )
}
export function SearchField({
  value,
  onChange,
  label,
}: {
  value: string
  onChange: (v: string) => void
  label: string
}) {
  return (
    <label className="search-field">
      <Search size={17} />
      <span className="sr-only">{label}</span>
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={label}
      />
    </label>
  )
}
export function FilterSummary({
  count,
  hasFilters,
  onClear,
}: {
  count: number
  hasFilters: boolean
  onClear: () => void
}) {
  return (
    <div className="filter-summary">
      <p className="muted" role="status">{count} {count === 1 ? 'result' : 'results'}</p>
      {hasFilters && (
        <button type="button" className="button line-button" onClick={onClear}>Clear filters</button>
      )}
    </div>
  )
}
export function Modal({
  title,
  onClose,
  children,
  className = '',
  onKeyDown,
}: {
  title: string
  onClose: () => void
  children: ReactNode
  className?: string
  onKeyDown?: KeyboardEventHandler<HTMLDialogElement>
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useLayoutEffect(() => {
    const el = dialog.current
    el?.showModal()
    el?.querySelector<HTMLElement>('[data-dialog-focus]')?.focus({ preventScroll: true })
    return () => {
      el?.close()
    }
  }, [])
  return (
    <dialog
      ref={dialog}
      className={'modal ' + className}
      aria-labelledby={titleId}
      onKeyDown={onKeyDown}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="modal-inner">
        <div className="modal-head">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="icon-button" aria-label="Close dialog" onClick={onClose}>
            <X size={22} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
export function Bars({ entries }: { entries: [string, number][] }) {
  const reduce = useReducedMotion()
  return (
    <div className="bars">
      {entries.map(([label, value]) => (
        <div className="bar" key={label}>
          <div>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
          <div
            className="bar-track"
            role="meter"
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={value}
          >
            <motion.div
              key={value}
              initial={reduce ? false : { scaleX: 0 }}
              animate={{ scaleX: value / 100 }}
              transition={{ duration: 0.62 }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}
export function Empty({ title, detail, children }: { title: string; detail: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <h2>{title}</h2>
      <p>{detail}</p>
      {children}
    </div>
  )
}
export function tilt(event: MouseEvent<HTMLElement>) {
  if (window.matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse)').matches) return
  const rect = event.currentTarget.getBoundingClientRect()
  event.currentTarget.style.setProperty(
    '--tilt-x',
    ((event.clientY - rect.top) / rect.height - 0.5) * -5 + 'deg',
  )
  event.currentTarget.style.setProperty(
    '--tilt-y',
    ((event.clientX - rect.left) / rect.width - 0.5) * 6 + 'deg',
  )
}
export function untilt(event: MouseEvent<HTMLElement>) {
  event.currentTarget.style.removeProperty('--tilt-x')
  event.currentTarget.style.removeProperty('--tilt-y')
}
export const accentStyle = (accent: string) => ({ '--feature-accent': accent }) as CSSProperties
