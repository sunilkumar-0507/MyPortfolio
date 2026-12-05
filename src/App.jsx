import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import Loader from './components/Loader'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Statement from './components/Statement'
import About from './components/About'
import Services from './components/Services'
import Skills from './components/Skills'
import Marquee from './components/Marquee'
import Projects from './components/Projects'
import Experience from './components/Experience'
import Process from './components/Process'
import Education from './components/Education'
import Contact from './components/Contact'
import Footer from './components/Footer'
import { useScrollAnimations } from './hooks/useScrollAnimations'
import { initLenis, callScene, markSiteReady, ScrollTrigger } from './lib/motion'

const Scene3D = lazy(() => import('./components/Scene3D'))

function deferred() {
  let resolve
  const promise = new Promise((r) => { resolve = r })
  return { promise, resolve }
}

const loadImage = (src) =>
  new Promise((res) => {
    const img = new Image()
    img.onload = img.onerror = res
    img.src = src
  })

export default function App() {
  const [phase, setPhase] = useState('loading') // loading → revealed → done
  const scene = useMemo(deferred, [])
  const tasks = useMemo(
    () => [document.fonts ? document.fonts.ready : Promise.resolve(), loadImage('/profile.jpg'), scene.promise],
    [scene],
  )

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    const lenis = initLenis()
    lenis.stop()
  }, [])

  useScrollAnimations()

  const onSceneReady = useCallback(() => scene.resolve(), [scene])

  const onReveal = useCallback(() => {
    setPhase('revealed')
    callScene('intro')
    const lenis = initLenis()
    lenis.start()
    markSiteReady()
    ScrollTrigger.sort()
    ScrollTrigger.refresh()
  }, [])
  const onDone = useCallback(() => setPhase('done'), [])

  return (
    <>
      <Suspense fallback={null}>
        <Scene3D onReady={onSceneReady} />
      </Suspense>
      <div className="vignette" aria-hidden="true" />
      {phase !== 'done' && <Loader tasks={tasks} onReveal={onReveal} onDone={onDone} />}
      <Navbar show={phase !== 'loading'} />
      <main>
        <Hero play={phase !== 'loading'} />
        <Statement />
        <About />
        <Services />
        <Skills />
        <Marquee />
        <Projects />
        <Experience />
        <Process />
        <Education />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
