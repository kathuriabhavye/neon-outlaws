import { useEffect, useState } from 'react'

export function usePersistent<T extends object>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      const saved: unknown = raw ? JSON.parse(raw) : null
      if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return initial

      const current = saved as Partial<T>
      const restored = { ...initial }
      for (const key of Object.keys(initial) as (keyof T)[]) {
        const previous = current[key]
        const fallback = initial[key]
        if (
          previous !== null &&
          previous !== undefined &&
          typeof previous === typeof fallback &&
          Array.isArray(previous) === Array.isArray(fallback)
        )
          restored[key] = previous
      }
      return restored
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* Storage may be unavailable in private browsing. */
    }
  }, [key, value])
  return [value, setValue] as const
}
