export const art = (name: string) => '/art/' + name + '.webp'
export const money = (value: number, decimals = 0) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
export const dateLabel = (value: string) =>
  new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(value))
export const matches = (query: string, ...text: string[]) =>
  query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .every((term) => text.join(' ').toLowerCase().includes(term))
