import { skills, skillCategories } from '../data'
import { skillIcons } from '../icons'

export default function Skills() {
  return (
    <section id="skills" data-scene="skills">
      <div className="section-inner">
        <div className="section-head">
          <div className="section-label">03 · What I Know</div>
          <h2 className="section-title">Technical Skills</h2>
          <p className="section-sub">
            A full-stack toolkit spanning front-end, back-end, databases, cloud,
            and developer tools to deliver complete solutions.
          </p>
        </div>

        {skillCategories.map((cat) => (
          <div className="skill-group" key={cat}>
            <h3 className="skill-group-title" data-fade>{cat}</h3>
            <div className="skills-grid" data-pop>
              {skills
                .filter((s) => s.cat === cat)
                .map((s) => {
                  const { Icon, color } = skillIcons[s.icon] || {}
                  return (
                    <div className="skill-chip" key={s.name}>
                      <div className="skill-icon">
                        {Icon && <Icon size={30} color={color} />}
                      </div>
                      <div className="skill-name">{s.name}</div>
                    </div>
                  )
                })}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
