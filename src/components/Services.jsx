import { services } from '../data'
import { serviceIcons } from '../icons'

export default function Services() {
  return (
    <section id="services" data-scene="services">
      <div className="section-inner">
        <div className="section-head">
          <div className="section-label">02 · What I Do</div>
          <h2 className="section-title">Services</h2>
          <p className="section-sub">
            From back-end logic to polished front-ends, I offer end-to-end web
            development services to bring your ideas online.
          </p>
        </div>
        <div className="services-grid" data-cards>
          {services.map((s, i) => {
            const Icon = serviceIcons[s.icon]
            return (
              <div className="service-card glass tilt" key={s.title}>
                <div className="card-glare" />
                <div className="service-top">
                  <div className="service-icon">{Icon && <Icon />}</div>
                  <span className="service-index">{String(i + 1).padStart(2, '0')}</span>
                </div>
                <div className="service-title">{s.title}</div>
                <div className="service-desc">{s.desc}</div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
