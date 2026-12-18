import { pct } from '@shared/budget'

export default function Rule({ rule }) {
  return (
    <div>
      <h2>Règle 50 / 30 / 20</h2>
      <p className="hint">Repère classique : 50 % pour les besoins, 30 % pour les envies, 20 % pour l'épargne. Le trait vert marque la cible.</p>
      <div className="rule">
        {rule.map((r) => (
          <div key={r.n}>
            <div className="lab">
              <span>{r.n}</span>
              <span className={`num ${r.good === null ? '' : r.good ? 'ok' : 'ko'}`}>{pct(r.p)} / {r.t} %</span>
            </div>
            <div className="track">
              <i style={{ width: `${Math.min(100, r.p)}%` }} />
              <b style={{ left: `${r.t}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
