export type District = {
  id: string
  name: string
  type: string
  image: string
  description: string
  position: [number, number]
  heat: string
  landmarks: number
}
export type Character = {
  id: string
  name: string
  alias: string
  role: string
  image: string
  accent: string
  quote: string
  story: string
  ability: string
  stats: number[]
}
export type Vehicle = {
  id: string
  name: string
  make: string
  category: string
  speed: number
  acceleration: number
  handling: number
  braking: number
  price: number
  rating: number
}
export type Mission = {
  id: string
  title: string
  type: string
  difficulty: string
  description: string
  xp: number
  reward: number
  duration: string
  district: string
  requires?: string
}
export type Article = {
  id: string
  category: string
  date: string
  title: string
  image: string
  excerpt: string
  body: string[]
}
export type Product = {
  id: string
  name: string
  category: string
  price: number
  image: string
  subtitle: string
  description: string
  includes: string[]
}
export type Activity = { id: string; label: string; time: string }
export type Order = { id: string; total: number; date: string; items: Record<string, number> }
