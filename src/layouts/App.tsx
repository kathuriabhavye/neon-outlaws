import { lazy, Suspense, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'motion/react'
import { Radio } from 'lucide-react'
import Header from './Header'
import Footer from './Footer'
import PageErrorBoundary from './PageErrorBoundary'
import { useGame, GameProvider } from '../context/game'
import { setupScroll, revealOnScroll } from '../animations/scroll'

const Home = lazy(() => import('../pages/Home'))
const World = lazy(() => import('../pages/World'))
const Characters = lazy(() => import('../pages/Characters'))
const Vehicles = lazy(() => import('../pages/Vehicles'))
const Missions = lazy(() => import('../pages/Missions'))
const Media = lazy(() => import('../pages/Media'))
const News = lazy(() => import('../pages/News'))
const Store = lazy(() => import('../pages/Store'))
const Profile = lazy(() => import('../pages/Profile'))
const Utility = lazy(() => import('../pages/Utility'))
const CommandPalette = lazy(() => import('../features/CommandPalette'))

function Shell() {
  const location = useLocation()
  const pathname = location.pathname
  const [search, setSearch] = useState(false)
  const reduce = useReducedMotion()
  const previous = useRef(pathname)
  const lastReadyPath = useRef(pathname)
  const { save, toast } = useGame()
  useEffect(setupScroll, [])
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || event.isComposing) return
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (!document.querySelector('dialog[open]:not(.command-modal)')) setSearch((open) => !open)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  useEffect(() => {
    if (previous.current !== pathname) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      previous.current = pathname
    }
    const names: Record<string, string> = {
      world: 'The World',
      characters: 'Characters',
      vehicles: 'Vehicle Garage',
      missions: 'Missions',
      media: 'Media',
      news: 'Dispatches',
      store: 'Store',
      profile: 'Player Profile',
      wishlist: 'Wishlist',
      cart: 'Cart',
      checkout: 'Demo Checkout',
      order: 'Order Confirmation',
      privacy: 'Privacy',
      terms: 'Terms',
      community: 'Community',
    }
    document.title =
      pathname === '/'
        ? 'Neon Outlaws | Welcome to Solara Bay'
        : (names[pathname.split('/')[1]] ?? 'Signal Lost') + ' | Neon Outlaws'
  }, [pathname])
  useEffect(() => {
    document.documentElement.dataset.scene = save.scene
    document.documentElement.dataset.contrast = String(save.contrast)
  }, [save.scene, save.contrast])
  return (
    <>
      <a
        className="skip-link"
        href="#main"
        onClick={() => document.getElementById('main')?.focus({ preventScroll: true })}
      >
        Skip to content
      </a>
      <Header search={() => setSearch(true)} />
      <main id="main" tabIndex={-1}>
        <PageErrorBoundary key={pathname}>
          <Suspense
            fallback={
              <div className="route-loading" role="status">
                <Radio /> Tuning in…
              </div>
            }
          >
            <motion.div
              className="route-page"
              key={pathname}
              initial={reduce || pathname === '/' ? false : { opacity: 0.55 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.32 }}
            >
              <RouteEffects pathname={pathname} lastReadyPath={lastReadyPath}>
                <Routes>
                  <Route index element={<Home />} />
                  <Route path="/world" element={<World />} />
                  <Route path="/characters" element={<Characters />} />
                  <Route path="/vehicles" element={<Vehicles />} />
                  <Route path="/missions" element={<Missions />} />
                  <Route path="/media" element={<Media />} />
                  <Route path="/news/:id?" element={<News />} />
                  <Route path="/store/:id?" element={<Store />} />
                  {['/wishlist', '/cart', '/checkout', '/order/:id'].map((path) => (
                    <Route key={path} path={path} element={<Store />} />
                  ))}
                  <Route path="/profile" element={<Profile />} />
                  <Route path="*" element={<Utility />} />
                </Routes>
              </RouteEffects>
            </motion.div>
          </Suspense>
        </PageErrorBoundary>
      </main>
      <Footer />
      <div className="toast-region" role="status" aria-live="polite">
        <AnimatePresence>
          {toast && (
            <motion.div
              className="toast"
              initial={reduce ? false : { y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Radio size={17} />
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <Suspense fallback={null}>{search && <CommandPalette onClose={() => setSearch(false)} />}</Suspense>
    </>
  )
}
function RouteEffects({
  pathname,
  lastReadyPath,
  children,
}: {
  pathname: string
  lastReadyPath: RefObject<string>
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (lastReadyPath.current !== pathname) {
      lastReadyPath.current = pathname
      if (!document.querySelector('dialog[open]')) {
        document.getElementById('main')?.focus({ preventScroll: true })
      }
    }
    if (ref.current) return revealOnScroll(ref.current)
  }, [pathname, lastReadyPath])
  return <div ref={ref}>{children}</div>
}
export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <GameProvider>
        <BrowserRouter>
          <Shell />
        </BrowserRouter>
      </GameProvider>
    </MotionConfig>
  )
}
