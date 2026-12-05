// Large editorial statement whose words light up as you scroll through it.
export default function Statement() {
  return (
    <section id="statement" className="statement" data-scene="statement">
      <div className="section-inner">
        <div className="section-label">The Approach</div>
        <p className="statement-text" data-scrub-words>
          I turn complex business problems into fast, secure and beautifully
          engineered software — from the database schema to the final pixel,
          built to scale and made to last.
        </p>
        <div className="statement-foot">
          <span>Web</span><span className="dot" /><span>Mobile</span><span className="dot" /><span>Cloud</span><span className="dot" /><span>Enterprise</span>
        </div>
      </div>
    </section>
  )
}
