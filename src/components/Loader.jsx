import { useLayoutEffect, useRef } from 'react'
import { gsap, SplitText, prefersReducedMotion } from '../lib/motion'

// Two-phase opening:
//  1. Loading screen — real progress (fonts, profile image, WebGL scene) with
//     a CSS 3D wireframe cube, a big counter and a progress rail.
//  2. Entrance splash — name reveal in 3D, then staggered columns lift away
//     to uncover the site. `onReveal` fires as the columns begin to move.
const COLS = 5
const MIN_TIME = prefersReducedMotion ? 0.3 : 2.2 // seconds
const MAX_TIME = 9 // safety: never block the site longer than this

export default function Loader({ tasks, onReveal, onDone }) {
  const root = useRef(null)
  const countRef = useRef(null)
  const barRef = useRef(null)

  useLayoutEffect(() => {
    const el = root.current
    let done = 0
    let finished = false
    let shown = 0
    const start = performance.now()
    tasks.forEach((p) => Promise.resolve(p).catch(() => {}).finally(() => { done += 1 }))

    const ctx = gsap.context(() => {
      const name = SplitText.create('.loader-name h2', { type: 'words,chars', mask: 'chars', charsClass: 'lc' })
      const sub = SplitText.create('.loader-name p', { type: 'words', mask: 'words' })
      gsap.set(name.chars, { yPercent: 110, rotateX: -80, transformOrigin: '50% 100%' })
      gsap.set(sub.words, { yPercent: 110 })
      gsap.set('.loader-rule', { scaleX: 0 })

      gsap.from('.loader-meta > *', { y: 20, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out' })
      gsap.from('.loader-cube', { scale: 0.4, opacity: 0, rotateX: 90, duration: 1.1, ease: 'expo.out' })

      const entrance = () => {
        const tl = gsap.timeline({ defaults: { ease: 'expo.inOut' } })
        const fast = prefersReducedMotion ? 0.01 : 1
        tl.to('.loader-count', { yPercent: 100, opacity: 0, duration: 0.8 * fast, ease: 'power3.in' })
          .to('.loader-status, .loader-meta > *', { opacity: 0, y: -10, duration: 0.5 * fast, stagger: 0.03 }, '<')
          .to('.loader-cube', { scale: 0, rotateY: 180, opacity: 0, duration: 0.9 * fast, ease: 'power3.in' }, '<')
          .to('.loader-bar', { scaleX: 0, transformOrigin: '100% 50%', duration: 0.7 * fast }, '<0.1')
          .to(name.chars, { yPercent: 0, rotateX: 0, duration: 1.1 * fast, stagger: 0.035, ease: 'expo.out' }, '-=0.2')
          .to('.loader-rule', { scaleX: 1, duration: 1 * fast }, '<0.2')
          .to(sub.words, { yPercent: 0, duration: 0.9 * fast, stagger: 0.05, ease: 'expo.out' }, '<0.2')
          .to({}, { duration: 0.55 * fast })
          .to(name.chars, { yPercent: -110, rotateX: 80, duration: 0.7 * fast, stagger: 0.02, ease: 'power3.in' })
          .to(sub.words, { yPercent: -110, duration: 0.6 * fast, stagger: 0.03, ease: 'power3.in' }, '<')
          .to('.loader-rule', { scaleX: 0, transformOrigin: '100% 50%', duration: 0.6 * fast, ease: 'power3.in' }, '<')
          .add(() => onReveal && onReveal())
          .to('.loader-col', { yPercent: -100, duration: 1.2 * fast, stagger: 0.07 }, '-=0.1')
          .to('.loader-glow', { opacity: 0, duration: 0.6 * fast }, '<')
          .add(() => onDone && onDone())
      }

      const tick = () => {
        if (finished) return
        const elapsed = (performance.now() - start) / 1000
        const real = (done / tasks.length) * 100
        const cap = Math.min(100, (elapsed / MIN_TIME) * 100)
        const goal = elapsed > MAX_TIME ? 100 : Math.min(real, cap)
        shown += (goal - shown) * 0.09
        if (goal >= 100 && shown > 99.4) shown = 100
        if (countRef.current) countRef.current.textContent = String(Math.round(shown)).padStart(3, '0')
        if (barRef.current) barRef.current.style.transform = `scaleX(${shown / 100})`
        if (shown === 100) {
          finished = true
          gsap.ticker.remove(tick)
          entrance()
        }
      }
      gsap.ticker.add(tick)
      return () => gsap.ticker.remove(tick)
    }, el)

    return () => {
      finished = true
      ctx.revert()
    }
    // tasks/onReveal/onDone are stable for the lifetime of the loader
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="loader" ref={root} role="status" aria-label="Loading portfolio">
      <div className="loader-cols" aria-hidden="true">
        {Array.from({ length: COLS }, (_, i) => <div className="loader-col" key={i} />)}
      </div>
      <div className="loader-glow" aria-hidden="true" />

      <div className="loader-inner">
        <div className="loader-meta">
          <span className="loader-logo">SK.</span>
          <span>Portfolio · {new Date().getFullYear()}</span>
          <span className="hide-sm">Full Stack .NET Developer</span>
          <span className="hide-sm">Tamil Nadu, India</span>
        </div>

        <div className="loader-stage" aria-hidden="true">
          <div className="loader-cube">
            <div className="cube">
              {['front', 'back', 'right', 'left', 'top', 'bottom'].map((f) => (
                <span className={`face ${f}`} key={f} />
              ))}
              <div className="cube-core" />
            </div>
          </div>
          <div className="loader-name">
            <h2>Sunil Kumar</h2>
            <div className="loader-rule" />
            <p>Engineering scalable web &amp; mobile software</p>
          </div>
        </div>

        <div className="loader-foot">
          <div className="loader-status">
            <span className="status-pulse" /> Loading experience
          </div>
          <div className="loader-count-wrap">
            <span className="loader-count"><span ref={countRef}>000</span><small>%</small></span>
          </div>
        </div>
        <div className="loader-bar"><div className="loader-bar-fill" ref={barRef} /></div>
      </div>
    </div>
  )
}
