import { useEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger } from '../lib/motion'

const links = [
  { href: '#home', label: 'Home' },
  { href: '#about', label: 'About' },
  { href: '#services', label: 'Services' },
  { href: '#skills', label: 'Skills' },
  { href: '#projects', label: 'Projects' },
  { href: '#experience', label: 'Experience' },
  { href: '#contact', label: 'Contact' },
]

export default function Navbar({ show }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('#home')
  const navRef = useRef(null)
  const barRef = useRef(null)

  // Entrance after the loader.
  useEffect(() => {
    if (!show || !navRef.current) return
    gsap.fromTo(navRef.current, { yPercent: -120 }, { yPercent: 0, duration: 1.2, delay: 0.6, ease: 'expo.out' })
  }, [show])

  // Hide on scroll down, show on scroll up; progress bar; active link.
  useEffect(() => {
    const nav = navRef.current
    const triggers = []
    let hiddenState = false
    triggers.push(
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          if (barRef.current) barRef.current.style.transform = `scaleX(${self.progress})`
          const hidden = self.direction === 1 && self.scroll() > 200
          if (hidden !== hiddenState) {
            hiddenState = hidden
            gsap.to(nav, { yPercent: hidden ? -110 : 0, duration: 0.6, ease: 'power3.out', overwrite: 'auto' })
          }
          nav.classList.toggle('nav-solid', self.scroll() > 40)
        },
      }),
    )
    links.forEach((l) => {
      const el = document.querySelector(l.href)
      if (!el) return
      triggers.push(
        ScrollTrigger.create({
          trigger: el,
          start: 'top 50%',
          end: 'bottom 50%',
          onToggle: (self) => self.isActive && setActive(l.href),
        }),
      )
    })
    return () => triggers.forEach((t) => t.kill())
  }, [])

  return (
    <>
    <div className="nav-progress" ref={barRef} />
    <nav ref={navRef} className={open ? 'menu-open' : ''}>
      <a href="#home" className="nav-logo magnetic">SK<span>.</span></a>
      <ul className="nav-links">
        {links.map((l) => (
          <li key={l.href}>
            <a href={l.href} className={active === l.href ? 'active' : ''}>{l.label}</a>
          </li>
        ))}
      </ul>
      <a href="#contact" className="nav-cta magnetic">Hire Me</a>
      <button
        className="hamburger"
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span></span><span></span>
      </button>
    </nav>
    <div className={`mobile-menu${open ? ' open' : ''}`}>
      {links.map((l, i) => (
        <a key={l.href} href={l.href} onClick={() => setOpen(false)} style={{ transitionDelay: open ? `${0.1 + i * 0.05}s` : '0s' }}>
          <small>{String(i + 1).padStart(2, '0')}</small>{l.label}
        </a>
      ))}
    </div>
    </>
  )
}
