import { useLayoutEffect } from 'react'
import { gsap, ScrollTrigger, SplitText, callScene, isTouch, prefersReducedMotion, scrollToHash } from '../lib/motion'

// All scroll-driven choreography for the page, built once on mount.
export function useScrollAnimations() {
  useLayoutEffect(() => {
    const cleanups = []
    const mm = gsap.matchMedia()

    const ctx = gsap.context(() => {
      // ---- 3D scene: morph the particle form as each section takes over ----
      document.querySelectorAll('[data-scene]').forEach((sec) => {
        ScrollTrigger.create({
          trigger: sec,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: (self) => self.isActive && callScene('goTo', sec.dataset.scene),
        })
      })

      if (prefersReducedMotion) return

      // ---- Section labels: rule draws in, text slides ----
      gsap.utils.toArray('.section-label').forEach((el) => {
        gsap.from(el, {
          x: -24, opacity: 0, duration: 1, ease: 'expo.out',
          scrollTrigger: { trigger: el, start: 'top 88%' },
        })
      })

      // ---- Section titles: words rise out of masks with a 3D hinge ----
      gsap.utils.toArray('.section-title').forEach((el) => {
        const split = SplitText.create(el, { type: 'words', mask: 'words' })
        gsap.from(split.words, {
          yPercent: 115, rotateX: -70, transformOrigin: '50% 100%',
          duration: 1.3, stagger: 0.08, ease: 'expo.out',
          scrollTrigger: { trigger: el, start: 'top 85%' },
        })
      })

      gsap.utils.toArray('.section-sub, [data-fade]').forEach((el) => {
        gsap.from(el, {
          y: 40, opacity: 0, filter: 'blur(6px)', duration: 1.1, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%' },
        })
      })

      // ---- Card grids: 3D flip-up in batches ----
      gsap.utils.toArray('[data-cards]').forEach((grid) => {
        const cards = Array.from(grid.children)
        gsap.set(cards, { transformPerspective: 1200 })
        ScrollTrigger.batch(cards, {
          start: 'top 90%',
          once: true,
          onEnter: (batch) =>
            gsap.fromTo(batch,
              { y: 90, rotateX: -35, opacity: 0, z: -120 },
              { y: 0, rotateX: 0, opacity: 1, z: 0, duration: 1.3, stagger: 0.09, ease: 'expo.out', overwrite: true }),
        })
        gsap.set(cards, { opacity: 0 })
      })

      // ---- Lists / chips: quick stagger ----
      gsap.utils.toArray('[data-stagger]').forEach((list) => {
        gsap.from(list.children, {
          y: 24, opacity: 0, duration: 0.8, stagger: 0.05, ease: 'power3.out',
          scrollTrigger: { trigger: list, start: 'top 88%' },
        })
      })

      // ---- Skill chips: pop in from depth ----
      gsap.utils.toArray('[data-pop]').forEach((grid) => {
        gsap.from(grid.children, {
          scale: 0.6, z: -200, rotateY: 50, opacity: 0, transformPerspective: 800,
          duration: 1, stagger: { each: 0.05, from: 'start' }, ease: 'back.out(1.4)',
          scrollTrigger: { trigger: grid, start: 'top 88%' },
        })
      })

      // ---- Statement: words light up as you scrub through ----
      gsap.utils.toArray('[data-scrub-words]').forEach((el) => {
        const split = SplitText.create(el, { type: 'words' })
        gsap.fromTo(split.words,
          { opacity: 0.12, y: 6 },
          {
            opacity: 1, y: 0, stagger: 0.1, ease: 'none',
            scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: 0.6 },
          })
      })
      gsap.from('.statement-foot > *', {
        y: 20, opacity: 0, stagger: 0.06, duration: 0.8, ease: 'power3.out',
        scrollTrigger: { trigger: '.statement-foot', start: 'top 92%' },
      })

      // ---- Marquee: rows slide in opposite directions with scroll ----
      gsap.utils.toArray('.marquee-row').forEach((row) => {
        const dir = Number(row.dataset.dir)
        gsap.fromTo(row,
          { xPercent: dir > 0 ? -33 : 0 },
          {
            xPercent: dir > 0 ? 0 : -33, ease: 'none',
            scrollTrigger: { trigger: '.marquee', start: 'top bottom', end: 'bottom top', scrub: 0.5 },
          })
      })
      gsap.fromTo('.marquee', { rotate: -4 }, {
        rotate: 2, ease: 'none',
        scrollTrigger: { trigger: '.marquee', start: 'top bottom', end: 'bottom top', scrub: true },
      })

      // ---- Experience: timeline line draws, items slide from the side ----
      gsap.fromTo('.timeline-fill', { scaleY: 0 }, {
        scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: '.timeline', start: 'top 70%', end: 'bottom 70%', scrub: 0.5 },
      })
      gsap.utils.toArray('.timeline-item').forEach((item) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: item, start: 'top 82%' } })
        tl.from(item.querySelector('.timeline-node'), { scale: 0, duration: 0.6, ease: 'back.out(3)' })
          .from(item.querySelector('.exp-card'), {
            x: 80, rotateY: -25, opacity: 0, transformPerspective: 1200, duration: 1.2, ease: 'expo.out',
          }, '<0.1')
      })

      // ---- Contact: oversized title scales into place ----
      gsap.from('.contact-title', {
        scale: 0.85, ease: 'none',
        scrollTrigger: { trigger: '#contact', start: 'top bottom', end: 'top 30%', scrub: 0.6 },
      })

      // ---- Section parallax for depth ----
      gsap.utils.toArray('.section-head').forEach((head) => {
        gsap.to(head, {
          yPercent: -12, ease: 'none',
          scrollTrigger: { trigger: head.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
        })
      })
    })

    // ---- Projects: pinned horizontal 3D reel on desktop ----
    if (!prefersReducedMotion) {
      mm.add('(min-width: 901px)', () => {
        const section = document.querySelector('.projects')
        const track = document.querySelector('.projects-track')
        const cards = gsap.utils.toArray('.proj-card')
        const count = document.querySelector('.projects-count b')
        const fill = document.querySelector('.projects-rail-fill')
        const distance = () => track.scrollWidth - window.innerWidth + 64

        const tween = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            pin: true,
            scrub: 1,
            start: 'top top',
            end: () => '+=' + distance(),
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (fill) fill.style.transform = `scaleX(${self.progress})`
              if (count) {
                const n = Math.min(cards.length, Math.floor(self.progress * cards.length) + 1)
                count.textContent = String(n).padStart(2, '0')
              }
            },
          },
        })

        cards.forEach((card) => {
          gsap.fromTo(card,
            { rotateY: -38, z: -260, opacity: 0.25, transformOrigin: '0% 50%' },
            {
              rotateY: 0, z: 0, opacity: 1, ease: 'power2.out',
              scrollTrigger: {
                trigger: card,
                containerAnimation: tween,
                start: 'left 105%',
                end: 'left 55%',
                scrub: true,
              },
            })
          const orb = card.querySelector('.proj-orb')
          if (orb) {
            gsap.fromTo(orb, { xPercent: -40 }, {
              xPercent: 40, ease: 'none',
              scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
            })
          }
        })
      })

      mm.add('(max-width: 900px)', () => {
        gsap.utils.toArray('.proj-card').forEach((card) => {
          gsap.from(card, {
            y: 80, rotateX: -25, opacity: 0, transformPerspective: 1000, duration: 1.1, ease: 'expo.out',
            scrollTrigger: { trigger: card, start: 'top 90%' },
          })
        })
      })
    }

    // ---- Pointer interactions: 3D tilt + glare, magnetic buttons ----
    if (!isTouch && !prefersReducedMotion) {
      document.querySelectorAll('.tilt').forEach((el) => {
        const move = (e) => {
          const r = el.getBoundingClientRect()
          const px = (e.clientX - r.left) / r.width
          const py = (e.clientY - r.top) / r.height
          gsap.to(el, {
            rotateY: (px - 0.5) * 12, rotateX: -(py - 0.5) * 12,
            transformPerspective: 900, duration: 0.6, ease: 'power3.out', overwrite: 'auto',
          })
          el.style.setProperty('--mx', `${px * 100}%`)
          el.style.setProperty('--my', `${py * 100}%`)
        }
        const leave = () => gsap.to(el, { rotateY: 0, rotateX: 0, duration: 1, ease: 'elastic.out(1, 0.5)', overwrite: 'auto' })
        el.addEventListener('pointermove', move)
        el.addEventListener('pointerleave', leave)
        cleanups.push(() => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave) })
      })

      document.querySelectorAll('.magnetic').forEach((el) => {
        const move = (e) => {
          const r = el.getBoundingClientRect()
          gsap.to(el, {
            x: (e.clientX - r.left - r.width / 2) * 0.3,
            y: (e.clientY - r.top - r.height / 2) * 0.4,
            duration: 0.5, ease: 'power3.out',
          })
        }
        const leave = () => gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.4)' })
        el.addEventListener('pointermove', move)
        el.addEventListener('pointerleave', leave)
        cleanups.push(() => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave) })
      })
    }

    // ---- In-page anchors go through Lenis ----
    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]')
      if (!a) return
      const hash = a.getAttribute('href')
      if (hash.length < 2) return
      e.preventDefault()
      scrollToHash(hash)
    }
    document.addEventListener('click', onClick)
    cleanups.push(() => document.removeEventListener('click', onClick))

    const refresh = () => ScrollTrigger.refresh()
    document.fonts && document.fonts.ready.then(refresh)
    window.addEventListener('load', refresh)
    cleanups.push(() => window.removeEventListener('load', refresh))

    return () => {
      cleanups.forEach((fn) => fn())
      mm.revert()
      ctx.revert()
    }
  }, [])
}
