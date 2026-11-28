import { Link, useParams } from 'react-router-dom'
import { Radio } from 'lucide-react'
import { Art, Empty, FilterSummary, PageHeader, SearchField, Tabs } from '../components/ui'
import { articles } from '../data/catalog'
import { useBrowseParams, useBrowseReturn } from '../hooks/useBrowseParams'
import { dateLabel, matches } from '../utils/format'

const categories = ['All', ...new Set(articles.map((item) => item.category))]
export default function News() {
  const { id } = useParams()
  const { browseSearch, category, setCategory, query, setQuery, hasFilters, clearFilters } =
    useBrowseParams(categories)
  const backToNews = useBrowseReturn('/news')
  const selected = articles.find((item) => item.id === id)
  const shown = articles.filter(
    (item) =>
      (category === 'All' || item.category === category) &&
      matches(query, item.title, item.excerpt, item.category),
  )
  if (id && !selected)
    return (
      <>
        <PageHeader section="Dispatches" title="Dispatch missing." description="That story is unavailable." />
        <div className="wrap page-body">
          <Link className="button line-button" to={backToNews}>
            All dispatches
          </Link>
        </div>
      </>
    )
  if (selected)
    return (
      <>
        <PageHeader
          section={selected.category}
          title={selected.title}
          description={'Fictional Neon Outlaws dispatch · ' + dateLabel(selected.date)}
          image={selected.image}
        />
        <article className="wrap page-body editorial">
          <Link className="button line-button" to={backToNews}>
            <Radio size={17} /> All dispatches
          </Link>
          <p className="editorial-lede">{selected.excerpt}</p>
          {selected.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </article>
      </>
    )
  return (
    <>
      <PageHeader
        section="News"
        title="Solara dispatch."
        description="World stories, patch notes and events from the Neon Outlaws concept. All announcements are fictional."
      />
      <section className="wrap page-body">
        <div className="toolbar">
          <Tabs items={categories} value={category} onChange={setCategory} label="News categories" />
          <SearchField label="Search news" value={query} onChange={setQuery} />
        </div>
        <FilterSummary count={shown.length} hasFilters={hasFilters} onClear={clearFilters} />
        {shown.length ? (
          <div className="news-grid">
            {shown.map((item, i) => (
              <article key={item.id} className={'news-card ' + (i === 0 ? 'featured-story' : '')}>
                <Link to={'/news/' + item.id} state={browseSearch ? { browseSearch } : undefined}>
                  <Art name={item.image} />
                  <div className="detail-pad">
                    <span className="meta">
                      {item.category} · {dateLabel(item.date)}
                    </span>
                    <h2>{item.title}</h2>
                    <p>{item.excerpt}</p>
                    <span className="read-label">Read dispatch</span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <Empty title="No dispatches found" detail="Try another headline or category." />
        )}
      </section>
    </>
  )
}
