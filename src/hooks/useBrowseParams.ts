import { startTransition, useOptimistic } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'

const filterKeys = ['q', 'category', 'sort']
const optionKey = (label: string) => label.toLowerCase().replaceAll(' ', '-')

export function useBrowseParams(categories: readonly string[], sortOptions: readonly string[] = []) {
  const [urlParams, setParams] = useSearchParams()
  // Keep controlled inputs in sync while the router commits the URL transition.
  const [params, showParams] = useOptimistic(urlParams)
  const category = categories.find((label) => optionKey(label) === params.get('category')) ?? categories[0]
  const sort = sortOptions.find((label) => optionKey(label) === params.get('sort')) ?? sortOptions[0]

  function update(values: Record<string, string>) {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(values)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    startTransition(() => {
      showParams(next)
      setParams(next, { replace: true })
    })
  }

  return {
    params,
    browseSearch: params.size ? '?' + params.toString() : '',
    query: params.get('q') ?? '',
    category,
    sort,
    hasFilters: filterKeys.some((key) => params.has(key)),
    setQuery: (value: string) => update({ q: value }),
    setCategory: (value: string) => update({ category: value === categories[0] ? '' : optionKey(value) }),
    setSort: (value: string) => update({ sort: value === sortOptions[0] ? '' : optionKey(value) }),
    clearFilters: () => update({ q: '', category: '', sort: '' }),
    update,
  }
}

export function useBrowseReturn(pathname: string) {
  const browseSearch: unknown = useLocation().state?.browseSearch
  return { pathname, search: typeof browseSearch === 'string' && browseSearch.startsWith('?') ? browseSearch : '' }
}
