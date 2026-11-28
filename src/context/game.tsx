import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react'
import { usePersistent } from '../hooks/usePersistent'
import { missions } from '../data/world'
import { products, vehicles } from '../data/catalog'
import { tuneRadio } from '../utils/radio'
import type { Activity, Order } from '../types'

const defaults = {
  username: 'Night Driver',
  avatar: 'luna',
  scene: 'night',
  contrast: false,
  volume: 45,
  completed: [] as string[],
  favourite: [] as string[],
  garage: [] as string[],
  wishlist: [] as string[],
  cart: {} as Record<string, number>,
  orders: [] as Order[],
  activity: [] as Activity[],
  newsletter: false,
}

function useGameState() {
  const [save, setSave] = usePersistent('neon-outlaws:v1', defaults)
  const [sound, setSound] = useState(false)
  const [toast, setToast] = useState('')
  const timeout = useRef(0)
  const notify = useCallback((text: string) => {
    setToast(text)
    window.clearTimeout(timeout.current)
    timeout.current = window.setTimeout(() => setToast(''), 3200)
  }, [])
  const update = (patch: Partial<typeof defaults>) => setSave((prev) => ({ ...prev, ...patch }))
  const log = (list: Activity[], label: string) =>
    [{ id: crypto.randomUUID(), label, time: new Date().toISOString() }, ...list].slice(0, 14)
  const toggle = (key: 'favourite' | 'wishlist' | 'garage', id: string) => {
    const added = !save[key].includes(id)
    const name = (key === 'wishlist' ? products : vehicles).find((item) => item.id === id)?.name ?? id
    setSave((prev) => {
      const exists = prev[key].includes(id)
      return {
        ...prev,
        [key]: exists ? prev[key].filter((item) => item !== id) : [...prev[key], id],
        activity:
          key === 'garage' && !exists
            ? log(prev.activity, 'Added ' + name + ' to the garage')
            : prev.activity,
      }
    })
    notify((added ? 'Saved ' : 'Removed ') + name + (added && key === 'garage' ? ' to garage' : ''))
  }
  const complete = (id: string) => {
    const mission = missions.find((item) => item.id === id)
    if (
      !mission ||
      save.completed.includes(id) ||
      (mission.requires && !save.completed.includes(mission.requires))
    )
      return
    setSave((prev) =>
      prev.completed.includes(id)
        ? prev
        : {
            ...prev,
            completed: [...prev.completed, id],
            activity: log(prev.activity, 'Completed ' + mission.title),
          },
    )
    notify('Mission complete · +' + mission.xp + ' XP')
  }
  const quantity = (id: string, count: number, relative = false) => {
    if (!products.some((product) => product.id === id)) return
    setSave((prev) => {
      const cart = { ...prev.cart }
      const next = Math.min(99, Math.max(0, Math.trunc(count + (relative ? (cart[id] ?? 0) : 0))))
      if (next) cart[id] = next
      else delete cart[id]
      return { ...prev, cart }
    })
  }
  const radio = async (enabled: boolean) => {
    try {
      await tuneRadio(enabled, save.volume)
      setSound(enabled)
      notify(enabled ? 'Solara FM · on air' : 'Solara FM · muted')
    } catch {
      notify('Ambient audio is unavailable on this device')
    }
  }
  const volume = (value: number) => {
    update({ volume: value })
    void tuneRadio(sound, value).catch(() => notify('Ambient audio is unavailable'))
  }
  const checkout = () => {
    const items = Object.fromEntries(
      products
        .filter((product) => save.cart[product.id] > 0)
        .map((product) => [product.id, save.cart[product.id]]),
    )
    const total = products.reduce((sum, product) => sum + product.price * (items[product.id] ?? 0), 0)
    if (!total) return undefined
    const order = {
      id: 'SB-' + crypto.randomUUID().slice(0, 8).toUpperCase(),
      items,
      total,
      date: new Date().toISOString(),
    }
    setSave((prev) => ({
      ...prev,
      cart: {},
      orders: [order, ...prev.orders],
      activity: log(prev.activity, 'Placed demo order ' + order.id),
    }))
    notify('Demo order confirmed')
    return order.id
  }
  const xp = missions.reduce(
    (sum, mission) => sum + (save.completed.includes(mission.id) ? mission.xp : 0),
    0,
  )
  return {
    save,
    update,
    toggle,
    complete,
    quantity,
    checkout,
    notify,
    toast,
    sound,
    radio,
    volume,
    xp,
    level: 1 + Math.floor(xp / 500),
  }
}

const GameContext = createContext<ReturnType<typeof useGameState> | null>(null)
export function GameProvider({ children }: { children: ReactNode }) {
  return <GameContext.Provider value={useGameState()}>{children}</GameContext.Provider>
}
export function useGame() {
  const game = useContext(GameContext)
  if (!game) throw new Error('GameProvider required')
  return game
}
