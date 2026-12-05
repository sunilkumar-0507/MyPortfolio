import { projects } from '../data'

const host = (url) => {
  try { return new URL(url).hostname.replace(/^www\./, '') } catch { return 'In development' }
}

// Desktop: pinned section with a horizontally scrubbed 3D reel.
// Mobile: a vertical stack of cards.
export default function Projects() {
  return (
    <section id="projects" className="projects" data-scene="projects">
      <div className="projects-pin">
        <div className="section-inner projects-head">
          <div>
            <div className="section-label">04 · My Work</div>
            <h2 className="section-title">Featured Projects</h2>
            <p className="section-sub">
              Real-world projects showcasing my skills in front-end development,
              WordPress, and full-stack development.
            </p>
          </div>
          <div className="projects-progress" aria-hidden="true">
            <span className="projects-count"><b>01</b> / {String(projects.length).padStart(2, '0')}</span>
            <div className="projects-rail"><div className="projects-rail-fill" /></div>
          </div>
        </div>

        <div className="projects-viewport">
          <div className="projects-track">
            {projects.map((p, i) => (
              <article className="proj-card" key={p.title}>
                <div className="proj-inner glass">
                  <div className="proj-visual">
                    <span className="proj-number">{String(i + 1).padStart(2, '0')}</span>
                    <span className="proj-host">{p.link ? host(p.link) : 'Mobile · Android'}</span>
                    <div className="proj-orb" />
                  </div>
                  <div className="proj-body">
                    <h3 className="proj-title">{p.title}</h3>
                    <p className="proj-desc">{p.desc}</p>
                    <div className="proj-tech">
                      {p.tech.map((t) => (
                        <span className="tech-pill" key={t}>{t}</span>
                      ))}
                    </div>
                    {p.link ? (
                      <a href={p.link} target="_blank" rel="noopener noreferrer" className="proj-link">
                        Visit Live Site <span>→</span>
                      </a>
                    ) : (
                      <span className="proj-link muted">Private build</span>
                    )}
                  </div>
                </div>
              </article>
            ))}
            <div className="proj-end">
              <p>Have a project in mind?</p>
              <a href="#contact" className="btn btn-primary magnetic"><span>Let's build it</span></a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
