import { useEffect, useRef } from 'react'
import { CATS, FOOD_KINDS, FOOD_PRESETS, eur, pct } from '@shared/budget'
import CatIcon from './CatIcon'

const catFor = (k) => CATS.find((c) => c.id === FOOD_KINDS[k].cat)
const cleanAmount = (v) => v.replace(/[^0-9.,\s]/g, '')
const blurOnEnter = (e) => e.key === 'Enter' && e.currentTarget.blur()

/** Section Bouffe : courses, cantine, restos, livraisons… à la semaine ou au mois. */
export default function Food({ state, sum, onChange, onRemove, onAdd, setPer, focusId }) {
  const listRef = useRef(null)
  const per = state.foodPer
  const f = sum.food
  const unit = per === 'mois' ? '/mois' : '/sem'

  // Après un ajout rapide, on va directement au montant (le nom est déjà rempli)
  useEffect(() => {
    if (!focusId) return
    const row = listRef.current?.querySelector(`[data-id="${focusId}"]`)
    const input = row?.querySelector(row.querySelector('input').value ? 'input.amt' : 'input')
    input?.focus({ preventScroll: true })
    input?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [focusId])

  return (
    <section className="food" aria-labelledby="food-h">
      <div className="wrap">
        <div>
          <div className="food-head">
            <h2 id="food-h">Bouffe</h2>
            <div className="seg" role="group" aria-label="Période de saisie">
              <button aria-pressed={per === 'sem'} onClick={() => setPer('sem')}>Par semaine</button>
              <button aria-pressed={per === 'mois'} onClick={() => setPer('mois')}>Par mois</button>
            </div>
          </div>
          <p className="hint">Courses, cantine, restos, livraisons… Montants {per === 'mois' ? 'par mois' : 'par semaine'}. Indique si c'est à la maison ou dehors.</p>

          <div className="rows" ref={listRef}>
            {state.food.length ? (
              state.food.map((it) => (
                <div key={it.id} className="row chg fd" data-id={it.id}>
                  <CatIcon cat={catFor(it.k)} size={40} />
                  <input
                    value={it.n}
                    onChange={(e) => onChange(it.id, { n: e.target.value })}
                    onKeyDown={blurOnEnter}
                    placeholder="Ex. Courses"
                    aria-label="Dépense de bouffe"
                    autoComplete="off"
                  />
                  <div className="seg kind" role="group" aria-label="Où">
                    {Object.entries(FOOD_KINDS).map(([k, v]) => (
                      <button key={k} aria-pressed={it.k === k} onClick={() => onChange(it.id, { k })}>{v.short}</button>
                    ))}
                  </div>
                  <input
                    className="num amt"
                    value={it.a}
                    onChange={(e) => onChange(it.id, { a: cleanAmount(e.target.value) })}
                    onKeyDown={blurOnEnter}
                    placeholder={`0 € ${unit}`}
                    inputMode="decimal"
                    aria-label={`Montant en euros ${per === 'mois' ? 'par mois' : 'par semaine'}`}
                    enterKeyHint="done"
                  />
                  <button className="x" onClick={() => onRemove(it.id)} aria-label="Supprimer">×</button>
                </div>
              ))
            ) : (
              <div className="empty">Rien pour l'instant. Ajoute tes courses, ta cantine, tes restos…</div>
            )}
          </div>

          <div className="chips quick" aria-label="Ajout rapide">
            {FOOD_PRESETS.map(([n, k]) => (
              <button key={n} onClick={() => onAdd(n, k)}>+ {n}</button>
            ))}
            <button onClick={() => onAdd('', 'maison')}>+ Autre</button>
          </div>
        </div>

        <div className="food-card" aria-live="polite">
          <span>Ta bouffe par mois</span>
          <strong className="num disp">{eur(f.month)}</strong>
          <p className="num">soit {eur(f.week)} par semaine · {eur(f.day)} par jour</p>
          <div className="bar fbar" aria-hidden="true">
            {f.month > 0 && (
              <>
                <i style={{ width: `${(f.maison / f.month) * 100}%`, background: catFor('maison').c }} />
                <i style={{ width: `${(f.dehors / f.month) * 100}%`, background: catFor('dehors').c }} />
              </>
            )}
          </div>
          <div className="legend">
            <div><span><CatIcon cat={catFor('maison')} size={22} />À la maison</span><b className="num">{eur(f.maison)}</b></div>
            <div><span><CatIcon cat={catFor('dehors')} size={22} />Dehors</span><b className="num">{eur(f.dehors)}{f.month ? ` · ${pct(f.dehorsPct)}` : ''}</b></div>
            <div><span>Part de ton revenu</span><b className="num">{sum.rev ? pct(f.revPct) : '—'}</b></div>
          </div>
        </div>
      </div>
    </section>
  )
}
