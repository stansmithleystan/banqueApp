import { useEffect, useRef } from 'react'
import { FUN_PRESETS, catOf, eur, funPlan, pct } from '@shared/budget'
import CatIcon from './CatIcon'

const LOISIRS = catOf('loisirs')
const cleanAmount = (v) => v.replace(/[^0-9.,\s]/g, '')
const cleanInt = (v) => v.replace(/[^0-9]/g, '').slice(0, 3)
const blurOnEnter = (e) => e.key === 'Enter' && e.currentTarget.blur()

/** Cagnotte loisirs : projets plaisir financés chaque mois, à côté de l'épargne. */
export default function Fun({ state, sum, onChange, onRemove, onAdd, focusId }) {
  const listRef = useRef(null)
  const fun = sum.fun

  useEffect(() => {
    if (!focusId) return
    const card = listRef.current?.querySelector(`[data-id="${focusId}"]`)
    const input = card?.querySelector(card.querySelector('input').value ? 'input[name=target]' : 'input')
    input?.focus({ preventScroll: true })
    input?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [focusId])

  return (
    <section className="fun" aria-labelledby="fun-h">
      <div className="wrap">
        <div>
          <h2 id="fun-h">Cagnotte loisirs</h2>
          <p className="hint">Mets de côté chaque mois pour tes projets plaisir (vacances, concerts, week-ends…) sans toucher à ton épargne.</p>

          <div className="fun-list" ref={listRef}>
            {state.fun.length ? (
              state.fun.map((it) => {
                const pl = funPlan(it)
                return (
                  <div key={it.id} className="fun-item" data-id={it.id}>
                    <div className="fun-top">
                      <CatIcon cat={LOISIRS} size={40} />
                      <input value={it.n} onChange={(e) => onChange(it.id, { n: e.target.value })} onKeyDown={blurOnEnter} placeholder="Ex. Vacances" aria-label="Nom du projet" autoComplete="off" />
                      <button className="x" onClick={() => onRemove(it.id)} aria-label="Supprimer">×</button>
                    </div>
                    <div className="fun-fields">
                      <label><span>Objectif</span><input name="target" className="num amt" value={it.target} onChange={(e) => onChange(it.id, { target: cleanAmount(e.target.value) })} onKeyDown={blurOnEnter} placeholder="0 €" inputMode="decimal" /></label>
                      <label><span>Déjà de côté</span><input className="num amt" value={it.saved} onChange={(e) => onChange(it.id, { saved: cleanAmount(e.target.value) })} onKeyDown={blurOnEnter} placeholder="0 €" inputMode="decimal" /></label>
                      <label><span>Dans (mois)</span><input className="num amt" value={it.months} onChange={(e) => onChange(it.id, { months: cleanInt(e.target.value) })} onKeyDown={blurOnEnter} placeholder="1" inputMode="numeric" /></label>
                    </div>
                    <div className="track fun-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pl.pct)} aria-label="Déjà mis de côté">
                      <i style={{ width: `${Math.min(100, pl.pct)}%` }} />
                    </div>
                    <p className="fun-res">
                      {!pl.target ? (
                        'Indique combien coûte ce projet.'
                      ) : pl.done ? (
                        <><span className="ok">Objectif atteint</span> : profite !</>
                      ) : (
                        <><strong className="num">{eur(pl.monthly)}</strong> par mois pour être prêt en {pl.when} <span className="mute">({pct(pl.pct)} déjà de côté)</span></>
                      )}
                    </p>
                  </div>
                )
              })
            ) : (
              <div className="empty">Aucun projet pour l'instant. Choisis-en un ci-dessous.</div>
            )}
          </div>

          <div className="chips quick" aria-label="Ajout rapide">
            {FUN_PRESETS.map(([n, target, months]) => (
              <button key={n} onClick={() => onAdd(n, target, months)}>+ {n}</button>
            ))}
            <button onClick={() => onAdd('', '', '')}>+ Autre projet</button>
          </div>
        </div>

        <div className="food-card fun-card" aria-live="polite">
          <span>À mettre de côté pour tes loisirs</span>
          <strong className="num disp">{eur(fun.monthly)}<small> /mois</small></strong>
          <p className="num">soit {eur(fun.year)} par an{sum.rev ? ` · ${pct(fun.revPct)} du revenu` : ''}</p>
          <div className="legend">
            <div><span>Reste à vivre</span><b className="num">{eur(sum.rest)}</b></div>
            <div><span>− Épargne visée</span><b className="num">{eur(sum.ep)}</b></div>
            <div><span>− Cagnotte loisirs</span><b className="num">{eur(fun.monthly)}</b></div>
            <div className="fun-total"><span>Il te reste pour le quotidien</span><b className={`num ${fun.left < 0 ? 'ko' : ''}`}>{eur(fun.left)}</b></div>
          </div>
          {fun.left < 0 && sum.rev > 0 && <p className="fun-warn">Ça ne passe pas : repousse un projet de quelques mois ou baisse ton objectif d'épargne.</p>}
        </div>
      </div>
    </section>
  )
}
