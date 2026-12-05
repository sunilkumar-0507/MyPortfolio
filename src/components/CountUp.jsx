import { useEffect, useRef, useState } from 'react'
import { whenSiteReady } from '../lib/motion'

// Animates a number from 0 to `end` once it scrolls into view
// (and only after the loader has revealed the site).
export default function CountUp({ end, decimals = 0, suffix = '', prefix = '', duration = 1800 }) {
  const [value, setValue] = useState(0)
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    let observer
    let cancelled = false

    const run = () => {
      const start = performance.now()
      const tick = (now) => {
        const p = Math.min((now - start) / duration, 1)
        setValue(end * (1 - Math.pow(1 - p, 4)))
        if (p < 1) raf = requestAnimationFrame(tick)
        else setValue(end)
      }
      raf = requestAnimationFrame(tick)
    }

    whenSiteReady(() => {
      if (cancelled) return
      observer = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) {
            observer.disconnect()
            setTimeout(run, 500)
          }
        },
        { threshold: 0.4 },
      )
      observer.observe(el)
    })
    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      observer && observer.disconnect()
    }
  }, [end, duration])

  return (
    <span ref={ref}>
      {prefix}
      {value.toFixed(decimals)}
      {suffix}
    </span>
  )
}
