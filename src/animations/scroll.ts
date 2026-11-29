import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Lenis } from 'lenis'
gsap.registerPlugin(ScrollTrigger)
let activeLenis: Lenis | undefined

export function scrollToTop() {
  if (activeLenis) {
    activeLenis.scrollTo(0, {
      duration: 1,
      force: true,
    })
  } else {
    window.scrollTo({
      top: 0,
      behavior: 'instant',
    })
  }
}

export function setupScroll() {
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
  let lenis: Lenis | undefined
  const frame = (time: number) => lenis?.raf(time * 1000)
 function configure() {
  lenis?.destroy()
  lenis = undefined
  activeLenis = undefined

  gsap.ticker.remove(frame)

  if (preference.matches) return

  lenis = new Lenis({
    anchors: true,
    prevent: (node) =>
      node instanceof HTMLElement &&
      Boolean(
        node.closest('dialog, .horizontal-scroll, .mobile-menu')
      ),
  })

  activeLenis = lenis

  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add(frame)
}
  configure()
  preference.addEventListener('change', configure)
 return () => {
  gsap.ticker.remove(frame)
  lenis?.destroy()
  activeLenis = undefined
  preference.removeEventListener('change', configure)
}
}
export function revealOnScroll(scope: HTMLElement) {
  const media = gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.utils
      .toArray<HTMLElement>('[data-reveal]', scope)
      .forEach((element) =>
        gsap.from(element, {
          opacity: 0.15,
          y: 30,
          duration: 0.72,
          ease: 'power2.out',
          scrollTrigger: { trigger: element, start: 'top 93%', once: true },
        }),
      )
  })
  return () => {
    media.revert()
  }
}
