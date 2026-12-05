import { education, certifications } from '../data'

export default function Education() {
  return (
    <section id="education" data-scene="education">
      <div className="section-inner">
        <div className="section-head">
          <div className="section-label">07 · Academic Background</div>
          <h2 className="section-title">Education</h2>
          <p className="section-sub">
            A strong academic foundation in computer science engineering.
          </p>
        </div>
        <div className="edu-grid" data-cards>
          {education.map((e) => (
            <div className="edu-card glass tilt" key={e.degree}>
              <div className="card-glare" />
              <div className="edu-score">{e.score}</div>
              <div className="edu-degree">{e.degree}</div>
              <div className="edu-school">{e.school}</div>
              <div className="edu-meta">
                <span>{e.place}</span>
                <span>{e.years}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="cert-block">
          <div className="section-label" data-fade>Certifications &amp; Achievements</div>
          <div className="cert-grid" data-cards>
            {certifications.map((c) => (
              <div className="exp-card glass" key={c.role}>
                <div className="exp-role">{c.role}</div>
                <div className="exp-company">{c.company}</div>
                <div className="exp-desc">{c.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
