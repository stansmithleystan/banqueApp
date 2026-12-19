import { eur, pct } from '@shared/budget'

const PRESETS = [5, 10, 15, 20, 30]

export default function Savings({ sum, setGoal }) {
  const g = sum.goal
  const info = sum.goalInfo
  return (
    <div>
      <h2>Objectif d'épargne</h2>
      <p className="hint">Quel pourcentage de ton revenu veux-tu mettre de côté chaque mois ? 10 à 20 % est un bon repère.</p>
      <div className="goalbox">
        <button className="ghost" onClick={() => setGoal(g - 1)} aria-label="Diminuer l'objectif">−</button>
        <output className="num">{g}&nbsp;%</output>
        <button className="ghost" onClick={() => setGoal(g + 1)} aria-label="Augmenter l'objectif">+</button>
      </div>
      <input type="range" min="0" max="50" step="1" value={Math.min(50, g)} onChange={(e) => setGoal(e.target.value)} aria-label="Pourcentage d'épargne" />
      <div className="chips">
        {PRESETS.map((v) => (
          <button key={v} aria-pressed={v === g} onClick={() => setGoal(v)}>{v} %</button>
        ))}
      </div>
      <div className="res">
        {!info ? (
          'Saisis ton revenu pour voir ton objectif en euros.'
        ) : (
          <>
            Épargner <strong className="num">{eur(info.ep)}</strong> par mois, soit <strong className="num">{eur(info.year)}</strong> par an.<br />
            {info.ok ? (
              <><span className="ok">Objectif tenable</span> : après épargne{info.fun ? ' et cagnotte loisirs' : ''}, il te reste {eur(info.left)} pour vivre ({pct(info.leftPct)} du revenu).</>
            ) : (
              <><span className="ko">Objectif trop élevé</span> pour l'instant : il manque {eur(-info.left)}. Vise {pct(info.maxPct)} maximum, ou réduis tes charges.</>
            )}
          </>
        )}
      </div>
    </div>
  )
}
