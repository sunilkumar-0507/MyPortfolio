import { useEffect, useLayoutEffect, useRef } from 'react'
import CountUp from './CountUp'
import { gsap, SplitText, ScrollTrigger, prefersReducedMotion } from '../lib/motion'

export default function Hero({ play }) {
  const root = useRef(null)
  const tl = useRef(null)

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const split = SplitText.create('.hero-name .split', { type: 'words,chars', charsClass: 'hc' })
      const t = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } })
      const f = prefersReducedMotion ? 0.01 : 1

      t.from('.hero-tag', { y: 30, opacity: 0, duration: 1 * f })
        .from(split.chars, {
          yPercent: 120, rotateX: -90, opacity: 0, transformOrigin: '50% 100%',
          duration: 1.3 * f, stagger: 0.035,
        }, '<0.1')
        .from('.hero-name .accent-word', { yPercent: 120, rotateX: -60, duration: 1.4 * f }, '<0.35')
        .from('.hero-title', { y: 30, opacity: 0, filter: 'blur(8px)', duration: 1 * f }, '<0.3')
        .from('.hero-desc', { y: 30, opacity: 0, duration: 1 * f }, '<0.1')
        .from('.hero-btns > *', { y: 30, opacity: 0, duration: 1 * f, stagger: 0.08 }, '<0.1')
        .from('.hero-card', {
          rotateY: -35, rotateX: 15, z: -300, opacity: 0, transformPerspective: 1200,
          duration: 1.8 * f,
        }, 0.3)
        .from('.hero-card .stat', { y: 24, opacity: 0, duration: 0.9 * f, stagger: 0.07 }, '<0.6')
        .from('.hero-scroll', { opacity: 0, y: -10, duration: 1 * f }, '<0.4')
        .from('.hero-side > *', { opacity: 0, x: 20, duration: 0.8 * f, stagger: 0.08 }, '<')
      tl.current = t

      // Scroll-out: content drifts up and the card tips back in 3D.
      if (!prefersReducedMotion) {
        gsap.timeline({
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: 0.8 },
        })
          .to('.hero-text', { yPercent: -18, opacity: 0, ease: 'none' }, 0)
          .to('.hero-visual', { yPercent: -10, rotateX: 25, rotateY: -12, z: -200, opacity: 0, transformPerspective: 1200, ease: 'none' }, 0)
          .to('.hero-scroll, .hero-side', { opacity: 0, ease: 'none', duration: 0.3 }, 0)
      }
      ScrollTrigger.refresh()
    }, root)
    return () => ctx.revert()
  }, [])

  useEffect(() => {
    if (play && tl.current) tl.current.play()
  }, [play])

  return (
    <section className="hero" id="home" data-scene="home" ref={root}>
      <div className="hero-content">
        <div className="hero-text">
          <div className="hero-tag"><span className="status-dot" />Available for Work · Freelance &amp; Full-Time</div>
          <h1 className="hero-name">
            <span className="line"><span className="split">Hi, I'm Sunil</span></span>
            <span className="line"><span className="accent-word">Kumar.</span></span>
          </h1>
          <p className="hero-title">
            Full Stack .NET Developer <i>/</i> React &amp; React Native Developer
          </p>
          <p className="hero-desc">
            I build modern, scalable, and high-performance web and mobile
            applications using ASP.NET Core, C#, React, React Native, SQL, and
            cloud technologies — secure back-end systems and intuitive
            interfaces that solve real-world problems.
          </p>
          <div className="hero-btns">
            <a href="#projects" className="btn btn-primary magnetic"><span>View My Work</span></a>
            <a href="#contact" className="btn btn-outline magnetic"><span>Let's Connect</span></a>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-card tilt">
            <div className="card-glare" />
            <div className="avatar-ring">
              <span className="avatar-fallback">SK</span>
              <img
                src="/profile.jpg"
                alt="S. Sunilkumar"
                className="avatar-img"
                onError={(e) => { e.currentTarget.style.display = 'none' }}
              />
            </div>
            <div className="hero-card-name">Sunil Kumar</div>
            <div className="hero-card-role">Full Stack .NET Developer</div>
            <div className="available-badge">
              <span className="status-dot"></span>Available for new projects
            </div>
            <div className="stat-grid">
              <div className="stat"><div className="stat-num"><CountUp end={1} suffix="+" /></div><div className="stat-label">Yrs Experience</div></div>
              <div className="stat"><div className="stat-num"><CountUp end={14} suffix="+" /></div><div className="stat-label">Projects Done</div></div>
              <div className="stat"><div className="stat-num"><CountUp end={15} suffix="+" /></div><div className="stat-label">Technologies</div></div>
              <div className="stat"><div className="stat-num"><CountUp end={8.01} decimals={2} /></div><div className="stat-label">CGPA</div></div>
            </div>
          </div>
        </div>
      </div>

      <div className="hero-side" aria-hidden="true">
        <span>ASP.NET Core</span><span>React</span><span>React Native</span><span>SQL</span>
      </div>
      <a href="#statement" className="hero-scroll" aria-label="Scroll down">
        <span className="mouse"><span className="wheel" /></span>
        <span className="hero-scroll-label">Scroll to explore</span>
      </a>
    </section>
  )
}
