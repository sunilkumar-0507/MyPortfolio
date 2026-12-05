import { experience } from '../data'

export default function Experience() {
  return (
    <section id="experience" data-scene="experience">
      <div className="section-inner">
        <div className="section-head">
          <div className="section-label">05 · Career Path</div>
          <h2 className="section-title">Experience</h2>
          <p className="section-sub">
            Professional journey in web and software development.
          </p>
        </div>

        <div className="timeline">
          <div className="timeline-line"><div className="timeline-fill" /></div>
          {experience.map((e) => (
            <div className="timeline-item" key={e.role}>
              <div className="timeline-node" />
              <div className="exp-card glass tilt">
                <div className="card-glare" />
                <div className="exp-head">
                  <div className="exp-role">{e.role}</div>
                  <div className="exp-badge">{e.badge}</div>
                </div>
                <div className="exp-company">{e.company}</div>
                <div className="exp-desc">{e.desc}</div>
                <div className="exp-tags">
                  {e.tags.map((t) => (
                    <span className="exp-tag" key={t}>{t}</span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
