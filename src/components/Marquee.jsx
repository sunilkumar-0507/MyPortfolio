import { skills } from '../data'

// Two counter-moving rows of tech names; motion is scrubbed by scroll.
export default function Marquee() {
  const names = skills.map((s) => s.name)
  const half = Math.ceil(names.length / 2)
  const rows = [names.slice(0, half), names.slice(half)]
  return (
    <div className="marquee-wrap" aria-hidden="true">
    <div className="marquee">
      {rows.map((row, r) => (
        <div className={`marquee-row ${r ? 'outline' : ''}`} data-dir={r ? 1 : -1} key={r}>
          {[0, 1, 2].map((k) => (
            <div className="marquee-set" key={k}>
              {row.map((n) => (
                <span key={n}>{n}<i>✦</i></span>
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
    </div>
  )
}
