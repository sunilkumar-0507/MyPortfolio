import { process } from '../data'

export default function Process() {
  return (
    <section id="process" data-scene="process">
      <div className="section-inner">
        <div className="section-head">
          <div className="section-label">06 · How I Work</div>
          <h2 className="section-title">Development Process</h2>
          <p className="section-sub">
            A clear, proven workflow that takes your idea from concept to a
            reliable, maintained product.
          </p>
        </div>
        <div className="process-grid" data-cards>
          {process.map((step) => (
            <div className="process-card glass tilt" key={step.n}>
              <div className="card-glare" />
              <div className="process-num">{step.n}</div>
              <div className="process-title">{step.title}</div>
              <div className="process-desc">{step.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
