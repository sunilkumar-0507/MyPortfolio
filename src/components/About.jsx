import { about, whyChooseMe } from '../data'
import { FaCheckCircle } from 'react-icons/fa'

export default function About() {
  return (
    <section id="about" data-scene="about">
      <div className="section-inner">
        <div className="section-head">
          <div className="section-label">01 · Get To Know Me</div>
          <h2 className="section-title">About Me</h2>
        </div>

        <div className="about-grid">
          <div className="about-text">
            {about.paragraphs.map((p, i) => (
              <p key={i} data-fade>{p}</p>
            ))}
            <div className="about-objective glass" data-fade>
              <span className="about-objective-label">Career Objective</span>
              <p>{about.objective}</p>
            </div>
          </div>

          <div className="about-why glass tilt" data-fade>
            <div className="card-glare" />
            <h3 className="skill-group-title">Why Choose Me</h3>
            <ul className="why-list" data-stagger>
              {whyChooseMe.map((item) => (
                <li key={item}>
                  <FaCheckCircle className="why-check" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
