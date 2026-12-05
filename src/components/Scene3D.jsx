import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { gsap, sceneBus, registerScene, prefersReducedMotion } from '../lib/motion'

// ---------------------------------------------------------------------------
// Fixed, full-viewport WebGL layer behind the page.
//  • A GPU particle field that morphs into a different 3D form per section.
//  • Floating faceted metal "artifacts" with depth parallax tied to scroll.
//  • Mouse parallax on the camera, turbulence driven by scroll velocity.
// ---------------------------------------------------------------------------

const TAU = Math.PI * 2
const rand = (a, b) => a + Math.random() * (b - a)
const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5

// ---- Shape generators (each returns Float32Array of n*3) -------------------
function sphere(n) {
  const out = new Float32Array(n * 3)
  const g = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    const th = g * i
    const R = 2.5 + gauss() * 0.06
    out[i * 3] = Math.cos(th) * r * R
    out[i * 3 + 1] = y * R
    out[i * 3 + 2] = Math.sin(th) * r * R
  }
  return out
}

function torusKnot(n) {
  const out = new Float32Array(n * 3)
  const p = 2, q = 3, s = 0.95
  for (let i = 0; i < n; i++) {
    const t = Math.random() * TAU
    const cx = (2 + Math.cos(q * t)) * Math.cos(p * t)
    const cy = (2 + Math.cos(q * t)) * Math.sin(p * t)
    const cz = Math.sin(q * t)
    const a = Math.random() * TAU
    const rr = 0.32 + Math.random() * 0.05
    out[i * 3] = (cx + Math.cos(a) * rr) * s
    out[i * 3 + 1] = (cy + Math.sin(a) * rr) * s
    out[i * 3 + 2] = (cz + Math.cos(a + 1.3) * rr) * s
  }
  return out
}

function helix(n) {
  const out = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    const t = Math.random() * 2 - 1
    const ang = t * 9
    const y = t * 3.6
    const R = 1.35
    if (Math.random() < 0.22) {
      // rungs between the two strands
      const rung = Math.round(t * 24) / 24
      const ra = rung * 9
      const f = Math.random()
      const x1 = Math.cos(ra) * R, z1 = Math.sin(ra) * R
      const x2 = Math.cos(ra + Math.PI) * R, z2 = Math.sin(ra + Math.PI) * R
      out[i * 3] = x1 + (x2 - x1) * f
      out[i * 3 + 1] = rung * 3.6
      out[i * 3 + 2] = z1 + (z2 - z1) * f
    } else {
      const s = Math.random() < 0.5 ? 0 : Math.PI
      out[i * 3] = Math.cos(ang + s) * R + gauss() * 0.08
      out[i * 3 + 1] = y + gauss() * 0.05
      out[i * 3 + 2] = Math.sin(ang + s) * R + gauss() * 0.08
    }
  }
  return out
}

function galaxy(n) {
  const out = new Float32Array(n * 3)
  const arms = 4
  const tilt = 0.55
  const ct = Math.cos(tilt), st = Math.sin(tilt)
  for (let i = 0; i < n; i++) {
    const r = Math.pow(Math.random(), 1.4) * 4.2 + 0.15
    const arm = (i % arms) * (TAU / arms)
    const spin = r * 1.15
    const spread = Math.pow(Math.random(), 2.5) * (Math.random() < 0.5 ? -1 : 1) * 0.55
    const a = arm + spin + spread
    const x = Math.cos(a) * r
    const z = Math.sin(a) * r
    const y = gauss() * 0.22 * (1 - r / 4.6)
    out[i * 3] = x
    out[i * 3 + 1] = y * ct - z * st
    out[i * 3 + 2] = y * st + z * ct
  }
  return out
}

function cubeGrid(n) {
  const out = new Float32Array(n * 3)
  const h = 1.9
  const lines = 5
  const snap = (v) => {
    const step = (2 * h) / (lines - 1)
    return -h + Math.round((v + h) / step) * step
  }
  for (let i = 0; i < n; i++) {
    let x = rand(-h, h), y = rand(-h, h), z = rand(-h, h)
    const face = Math.floor(Math.random() * 6)
    const axis = face >> 1
    const sign = face & 1 ? 1 : -1
    // snap one free coordinate to a grid line → wireframe lattice on faces
    if (axis === 0) { x = h * sign; if (Math.random() < 0.5) y = snap(y); else z = snap(z) }
    if (axis === 1) { y = h * sign; if (Math.random() < 0.5) x = snap(x); else z = snap(z) }
    if (axis === 2) { z = h * sign; if (Math.random() < 0.5) x = snap(x); else y = snap(y) }
    // rotate cube for a dynamic 3/4 view
    const ay = 0.62, ax = 0.48
    const x1 = x * Math.cos(ay) + z * Math.sin(ay)
    const z1 = -x * Math.sin(ay) + z * Math.cos(ay)
    const y2 = y * Math.cos(ax) - z1 * Math.sin(ax)
    const z2 = y * Math.sin(ax) + z1 * Math.cos(ax)
    out[i * 3] = x1
    out[i * 3 + 1] = y2
    out[i * 3 + 2] = z2
  }
  return out
}

function wave(n) {
  const out = new Float32Array(n * 3)
  const cols = Math.ceil(Math.sqrt(n * 1.6))
  const rows = Math.ceil(n / cols)
  const W = 11, D = 7
  const tilt = 0.95
  for (let i = 0; i < n; i++) {
    const c = i % cols
    const r = Math.floor(i / cols)
    const x = (c / (cols - 1) - 0.5) * W
    const z = (r / (rows - 1) - 0.5) * D
    const y = Math.sin(x * 0.75) * Math.cos(z * 0.9) * 0.7 + Math.sin(x * 0.3 + z * 0.4) * 0.35
    out[i * 3] = x
    out[i * 3 + 1] = y * Math.cos(tilt) - z * Math.sin(tilt) - 0.4
    out[i * 3 + 2] = y * Math.sin(tilt) + z * Math.cos(tilt)
  }
  return out
}

function ring(n) {
  const out = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU
    if (Math.random() < 0.7) {
      const t = Math.random() * TAU
      const R = 2.7, r = 0.28 * Math.sqrt(Math.random())
      out[i * 3] = (R + Math.cos(t) * r) * Math.cos(a)
      out[i * 3 + 1] = (R + Math.cos(t) * r) * Math.sin(a)
      out[i * 3 + 2] = Math.sin(t) * r
    } else {
      // inner vortex
      const rr = Math.pow(Math.random(), 0.6) * 2.3
      const sw = a + rr * 1.6
      out[i * 3] = Math.cos(sw) * rr
      out[i * 3 + 1] = Math.sin(sw) * rr
      out[i * 3 + 2] = -rr * 0.6 + gauss() * 0.1
    }
  }
  return out
}

function scatter(n) {
  const out = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    const r = rand(9, 26)
    const th = Math.random() * TAU
    const ph = Math.acos(Math.random() * 2 - 1)
    out[i * 3] = r * Math.sin(ph) * Math.cos(th)
    out[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th)
    out[i * 3 + 2] = r * Math.cos(ph) - 6
  }
  return out
}

// Section → form + placement. x is applied on wide screens only.
const LAYOUT = {
  home: { shape: 'sphere', x: 3.6, y: 0, scale: 0.95, opacity: 1 },
  statement: { shape: 'sphere', x: 0, y: 0, scale: 1.35, opacity: 0.55 },
  about: { shape: 'knot', x: -3.4, y: 0, scale: 0.95, opacity: 0.7 },
  services: { shape: 'helix', x: 3.6, y: 0, scale: 1, opacity: 0.6 },
  skills: { shape: 'galaxy', x: 0, y: 0, scale: 1.15, opacity: 0.55 },
  projects: { shape: 'cube', x: 0, y: 0.2, scale: 1.1, opacity: 0.55 },
  experience: { shape: 'wave', x: 0, y: -0.5, scale: 1, opacity: 0.6 },
  process: { shape: 'knot', x: 3.6, y: 0, scale: 0.9, opacity: 0.6 },
  education: { shape: 'galaxy', x: -3.2, y: 0, scale: 0.9, opacity: 0.6 },
  contact: { shape: 'ring', x: 0, y: 0, scale: 1.15, opacity: 0.65 },
}

const vertexShader = /* glsl */ `
  attribute vec3 aFrom;
  attribute vec3 aTo;
  attribute vec2 aRand;
  uniform float uTime;
  uniform float uMix;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uTurb;
  varying float vRand;
  varying float vDepth;
  varying vec3 vPos;

  void main() {
    float m = clamp((uMix - aRand.x * 0.35) / 0.65, 0.0, 1.0);
    m = m * m * (3.0 - 2.0 * m);
    vec3 p = mix(aFrom, aTo, m);
    vec3 dir = normalize(p + vec3(0.0001));
    p += dir * sin(m * 3.14159) * (0.4 + aRand.y * 1.6);

    float t = uTime * 0.5;
    p += vec3(
      sin(t + aRand.x * 40.0 + p.y * 0.7),
      cos(t * 0.9 + aRand.y * 30.0 + p.x * 0.6),
      sin(t * 1.1 + aRand.x * 20.0 + p.z * 0.8)
    ) * (0.03 + uTurb * 0.22);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.45 + aRand.y) * uPixelRatio * (10.0 / -mv.z);
    vRand = aRand.y;
    vDepth = clamp((-mv.z - 5.0) / 14.0, 0.0, 1.0);
    vPos = p;
  }
`

const fragmentShader = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;
  uniform float uOpacity;
  varying float vRand;
  varying float vDepth;
  varying vec3 vPos;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    a = pow(a, 1.7);
    vec3 col = mix(uColorA, uColorB, smoothstep(-3.0, 3.0, vPos.y + vPos.x * 0.45));
    col = mix(col, uColorC, step(0.955, vRand));
    gl_FragColor = vec4(col, a * uOpacity * (1.0 - vDepth * 0.65));
  }
`

export default function Scene3D({ onReady }) {
  const mountRef = useRef(null)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    } catch {
      onReady && onReady()
      return
    }

    const small = window.innerWidth < 900
    const COUNT = small ? 5200 : 11000
    const dpr = Math.min(window.devicePixelRatio, small ? 1.5 : 1.75)

    renderer.setPixelRatio(dpr)
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.1
    renderer.outputColorSpace = THREE.SRGBColorSpace
    mount.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100)
    camera.position.set(0, 0, 11)

    const pmrem = new THREE.PMREMGenerator(renderer)
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = envTex

    // ---- Particles -------------------------------------------------------
    const shapes = {
      sphere: sphere(COUNT),
      knot: torusKnot(COUNT),
      helix: helix(COUNT),
      galaxy: galaxy(COUNT),
      cube: cubeGrid(COUNT),
      wave: wave(COUNT),
      ring: ring(COUNT),
    }
    const randAttr = new Float32Array(COUNT * 2)
    for (let i = 0; i < COUNT * 2; i++) randAttr[i] = Math.random()

    const geo = new THREE.BufferGeometry()
    const from = scatter(COUNT)
    const to = new Float32Array(shapes.sphere)
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3))
    geo.setAttribute('aFrom', new THREE.BufferAttribute(from, 3))
    geo.setAttribute('aTo', new THREE.BufferAttribute(to, 3))
    geo.setAttribute('aRand', new THREE.BufferAttribute(randAttr, 2))
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 40)

    const uniforms = {
      uTime: { value: 0 },
      uMix: { value: 0 },
      uSize: { value: small ? 5.2 : 4.6 },
      uPixelRatio: { value: dpr },
      uTurb: { value: 0 },
      uOpacity: { value: 1 },
      uColorA: { value: new THREE.Color('#8b5cf6') },
      uColorB: { value: new THREE.Color('#22d3ee') },
      uColorC: { value: new THREE.Color('#ffffff') },
    }
    const mat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const points = new THREE.Points(geo, mat)

    const group = new THREE.Group()
    group.add(points)
    scene.add(group)

    // Orbit rings around the form
    const ringMats = []
    const makeRing = (r, tiltX, tiltY, color) => {
      const pts = []
      for (let i = 0; i <= 160; i++) {
        const a = (i / 160) * TAU
        pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0))
      }
      const g = new THREE.BufferGeometry().setFromPoints(pts)
      const m = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.16 })
      ringMats.push(m)
      const l = new THREE.Line(g, m)
      l.rotation.set(tiltX, tiltY, 0)
      return l
    }
    const orbit = new THREE.Group()
    orbit.add(makeRing(3.5, 1.2, 0.3, '#8b5cf6'))
    orbit.add(makeRing(4.1, 1.45, -0.5, '#22d3ee'))
    group.add(orbit)

    // ---- Floating artifacts -----------------------------------------------
    const artGeos = [
      new THREE.OctahedronGeometry(0.55, 0),
      new THREE.TorusGeometry(0.42, 0.15, 20, 64),
      new THREE.IcosahedronGeometry(0.52, 0),
      new THREE.BoxGeometry(0.7, 0.7, 0.7),
      new THREE.DodecahedronGeometry(0.48, 0),
      new THREE.TetrahedronGeometry(0.62, 0),
      new THREE.TorusKnotGeometry(0.32, 0.1, 80, 12),
      new THREE.ConeGeometry(0.42, 0.85, 6),
    ]
    const tints = ['#7c3aed', '#0e7490', '#a78bfa', '#1e293b', '#22d3ee', '#6d28d9']
    const artMats = []
    const edgeGeos = []
    const artifacts = []
    const ART_COUNT = small ? 6 : 12
    const RANGE = 30
    for (let i = 0; i < ART_COUNT; i++) {
      const g = artGeos[i % artGeos.length]
      const m = new THREE.MeshStandardMaterial({
        color: tints[i % tints.length],
        metalness: 0.92,
        roughness: 0.2,
        flatShading: true,
        envMapIntensity: 1.4,
      })
      artMats.push(m)
      const mesh = new THREE.Mesh(g, m)
      const eg = new THREE.EdgesGeometry(g, 20)
      edgeGeos.push(eg)
      const em = new THREE.LineBasicMaterial({ color: i % 2 ? '#22d3ee' : '#a78bfa', transparent: true, opacity: 0.55 })
      artMats.push(em)
      mesh.add(new THREE.LineSegments(eg, em))

      const side = i % 2 ? 1 : -1
      const z = rand(-7, -0.5)
      // keep artifacts toward the screen edges, away from the copy
      const halfW = (camera.position.z - z) * Math.tan(THREE.MathUtils.degToRad(25)) * camera.aspect
      const art = {
        mesh,
        baseX: side * halfW * rand(small ? 0.7 : 0.62, 0.95),
        baseY: (i / ART_COUNT) * RANGE - RANGE / 2 + rand(-1, 1),
        speed: 0.0035 + (z + 7) * 0.0006,
        rot: new THREE.Vector3(rand(-0.4, 0.4), rand(-0.5, 0.5), rand(-0.3, 0.3)),
        floatPhase: Math.random() * TAU,
      }
      mesh.position.set(art.baseX, art.baseY, z)
      mesh.scale.setScalar(rand(0.65, 1.25) * (small ? 0.75 : 1))
      mesh.rotation.set(Math.random() * TAU, Math.random() * TAU, 0)
      scene.add(mesh)
      artifacts.push(art)
    }

    const key = new THREE.PointLight('#8b5cf6', 30, 30)
    key.position.set(-5, 4, 4)
    const rim = new THREE.PointLight('#22d3ee', 26, 30)
    rim.position.set(6, -3, 3)
    scene.add(key, rim, new THREE.AmbientLight('#ffffff', 0.25))

    // ---- Morph control ------------------------------------------------------
    let current = 'home'
    let introDone = false
    let currentShape = 'sphere'
    const fromArr = geo.attributes.aFrom.array
    const toArr = geo.attributes.aTo.array

    // Bake the currently displayed positions into aFrom (mirrors the shader
    // minus idle drift) so an interrupted morph continues seamlessly.
    const bake = () => {
      const u = uniforms.uMix.value
      for (let i = 0; i < COUNT; i++) {
        const rx = randAttr[i * 2], ry = randAttr[i * 2 + 1]
        let m = Math.min(1, Math.max(0, (u - rx * 0.35) / 0.65))
        m = m * m * (3 - 2 * m)
        const k = i * 3
        let x = fromArr[k] + (toArr[k] - fromArr[k]) * m
        let y = fromArr[k + 1] + (toArr[k + 1] - fromArr[k + 1]) * m
        let z = fromArr[k + 2] + (toArr[k + 2] - fromArr[k + 2]) * m
        const len = Math.hypot(x, y, z) || 1
        const s = Math.sin(m * Math.PI) * (0.4 + ry * 1.6)
        x += (x / len) * s; y += (y / len) * s; z += (z / len) * s
        fromArr[k] = x; fromArr[k + 1] = y; fromArr[k + 2] = z
      }
    }

    const placement = (id) => {
      const L = LAYOUT[id] || LAYOUT.home
      const wide = window.innerWidth >= 900
      return {
        x: wide ? L.x : 0,
        y: wide ? L.y : L.y + (id === 'home' ? 1.2 : 0),
        scale: L.scale * (wide ? 1 : 0.72),
        opacity: wide ? L.opacity : L.opacity * 0.75,
      }
    }

    const applyPlacement = (id, duration) => {
      const p = placement(id)
      gsap.to(group.position, { x: p.x, y: p.y, duration, ease: 'expo.inOut', overwrite: 'auto' })
      gsap.to(group.scale, { x: p.scale, y: p.scale, z: p.scale, duration, ease: 'expo.inOut', overwrite: 'auto' })
      gsap.to(uniforms.uOpacity, { value: p.opacity, duration, ease: 'power2.inOut', overwrite: 'auto' })
    }

    const goTo = (id) => {
      if (!LAYOUT[id] || id === current) return
      current = id
      const target = shapes[LAYOUT[id].shape]
      if (!introDone) {
        toArr.set(target)
        geo.attributes.aTo.needsUpdate = true
        return
      }
      if (LAYOUT[id].shape !== currentShape) {
        bake()
        toArr.set(target)
        geo.attributes.aFrom.needsUpdate = true
        geo.attributes.aTo.needsUpdate = true
        uniforms.uMix.value = 0
        gsap.to(uniforms.uMix, {
          value: 1,
          duration: prefersReducedMotion ? 0.01 : 2,
          ease: 'power2.inOut',
          overwrite: true,
        })
        currentShape = LAYOUT[id].shape
      }
      applyPlacement(id, prefersReducedMotion ? 0.01 : 1.8)
    }
    const intro = () => {
      if (introDone) return
      introDone = true
      currentShape = LAYOUT[current].shape
      const p = placement(current)
      group.position.set(p.x, p.y, 0)
      group.scale.setScalar(p.scale)
      uniforms.uOpacity.value = p.opacity
      gsap.fromTo(group.rotation, { y: -1.6 }, { y: 0, duration: 3.2, ease: 'expo.out' })
      gsap.to(uniforms.uMix, { value: 1, duration: prefersReducedMotion ? 0.01 : 3, ease: 'expo.inOut' })
      artifacts.forEach((a, i) => {
        gsap.from(a.mesh.scale, { x: 0, y: 0, z: 0, duration: 1.6, delay: 0.6 + i * 0.06, ease: 'back.out(1.6)' })
      })
    }

    // ---- Interaction & loop -------------------------------------------------
    const mouse = { x: 0, y: 0 }
    const cam = { x: 0, y: 0 }
    const onMove = (e) => {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1
      mouse.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove, { passive: true })

    let turb = 0
    const clock = new THREE.Clock()
    const render = () => {
      const dt = Math.min(clock.getDelta(), 0.05)
      const t = clock.elapsedTime
      const vel = sceneBus.scroll.velocity || 0
      const sy = sceneBus.scroll.y || 0

      if (!prefersReducedMotion) uniforms.uTime.value = t
      turb += (Math.min(Math.abs(vel) * 0.04, 1) - turb) * 0.06
      uniforms.uTurb.value = turb

      points.rotation.y += dt * (0.06 + turb * 0.5)
      points.rotation.x = Math.sin(t * 0.15) * 0.12
      orbit.rotation.z += dt * 0.12
      orbit.rotation.y = Math.sin(t * 0.2) * 0.3

      artifacts.forEach((a) => {
        let y = a.baseY + sy * a.speed
        y = ((((y + RANGE / 2) % RANGE) + RANGE) % RANGE) - RANGE / 2
        a.mesh.position.y = y + Math.sin(t * 0.6 + a.floatPhase) * 0.25
        a.mesh.position.x = a.baseX + Math.cos(t * 0.4 + a.floatPhase) * 0.15
        a.mesh.rotation.x += dt * a.rot.x * (1 + turb * 4)
        a.mesh.rotation.y += dt * a.rot.y * (1 + turb * 4)
        a.mesh.rotation.z += dt * a.rot.z
      })

      cam.x += (mouse.x * 0.7 - cam.x) * 0.035
      cam.y += (-mouse.y * 0.5 - cam.y) * 0.035
      camera.position.x = cam.x
      camera.position.y = cam.y
      camera.lookAt(0, 0, 0)

      renderer.render(scene, camera)
    }
    gsap.ticker.add(render)

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight
      camera.updateProjectionMatrix()
      renderer.setSize(window.innerWidth, window.innerHeight)
      if (introDone) applyPlacement(current, 0.6)
    }
    window.addEventListener('resize', onResize)

    render()
    registerScene({ goTo, intro })
    onReady && onReady()

    return () => {
      gsap.ticker.remove(render)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('resize', onResize)
      sceneBus.api = null
      gsap.killTweensOf([uniforms.uMix, uniforms.uOpacity, group.position, group.scale, group.rotation])
      geo.dispose()
      mat.dispose()
      ringMats.forEach((m) => m.dispose())
      orbit.children.forEach((l) => l.geometry.dispose())
      artGeos.forEach((g) => g.dispose())
      edgeGeos.forEach((g) => g.dispose())
      artMats.forEach((m) => m.dispose())
      envTex.dispose()
      pmrem.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement)
    }
  }, [onReady])

  return <div ref={mountRef} className="scene3d" aria-hidden="true" />
}
