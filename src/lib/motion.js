// Shared motion layer: GSAP plugins, Lenis smooth scroll, and a small bus
// the WebGL scene listens to (scroll state, section changes, intro trigger).
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger, SplitText)

export const prefersReducedMotion =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const isTouch =
  typeof window !== 'undefined' &&
  window.matchMedia('(hover: none), (pointer: coarse)').matches

// --- Scene bus -------------------------------------------------------------
// Scene3D registers an `api` once WebGL is ready. Calls made before that are
// queued and flushed on registration.
export const sceneBus = {
  scroll: { y: 0, progress: 0, velocity: 0 },
  api: null,
  queue: [],
}

export function callScene(method, ...args) {
  if (sceneBus.api && sceneBus.api[method]) sceneBus.api[method](...args)
  else sceneBus.queue.push([method, args])
}

export function registerScene(api) {
  sceneBus.api = api
  const q = sceneBus.queue.splice(0)
  q.forEach(([m, a]) => api[m] && api[m](...a))
}

// --- Lenis -----------------------------------------------------------------
let lenis = null

export function initLenis() {
  if (lenis) return lenis
  lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: !prefersReducedMotion,
  })
  lenis.on('scroll', (e) => {
    ScrollTrigger.update()
    sceneBus.scroll.y = e.scroll
    sceneBus.scroll.progress = e.progress || 0
    sceneBus.scroll.velocity = e.velocity || 0
  })
  gsap.ticker.add((time) => lenis.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)
  return lenis
}

export const getLenis = () => lenis

export function scrollToHash(hash) {
  const el = hash === '#home' ? 0 : document.querySelector(hash)
  if (el === null) return
  if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.6 })
  else if (el === 0) window.scrollTo({ top: 0, behavior: 'smooth' })
  else el.scrollIntoView({ behavior: 'smooth' })
}

export { gsap, ScrollTrigger, SplitText }

// --- Site-ready signal (fires when the loader uncovers the page) -----------
let siteReady = false
const readyCallbacks = []
export function markSiteReady() {
  if (siteReady) return
  siteReady = true
  document.documentElement.classList.add('is-ready')
  readyCallbacks.splice(0).forEach((cb) => cb())
}
export function whenSiteReady(cb) {
  if (siteReady) cb()
  else readyCallbacks.push(cb)
}
