import { useEffect, useRef } from 'react'
import { CHARGE_CATS, catOf } from '@shared/budget'
import CatIcon from './CatIcon'

const GROUPS = [['besoin', 'Besoins'], ['envie', 'Envies']]
const cleanAmount = (v) => v.replace(/[^0-9.,\s]/g, '')
const blurOnEnter = (e) => e.key === 'Enter' && e.currentTarget.blur()

/** Liste éditable de revenus (withCategory=false) ou de charges (withCategory=true). */
export default function EntryList({ items, withCategory, placeholder, empty, onChange, onRemove, focusId }) {
  const listRef = useRef(null)

  // Focus sur la ligne qui vient d'être ajoutée
  useEffect(() => {
    if (!focusId) return
    const input = listRef.current?.querySelector(`[data-id="${focusId}"] input`)
    input?.focus({ preventScroll: true })
    input?.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [focusId])

  if (!items.length) return <div className="rows"><div className="empty">{empty}</div></div>

  return (
    <div className="rows" ref={listRef}>
      {items.map((it) => (
        <div key={it.id} className={withCategory ? 'row chg' : 'row inc'} data-id={it.id}>
          {withCategory && <CatIcon cat={catOf(it.cat)} size={40} />}
          <input
            value={it.n}
            onChange={(e) => onChange(it.id, { n: e.target.value })}
            onKeyDown={blurOnEnter}
            placeholder={placeholder}
            aria-label={withCategory ? 'Nom de la charge' : 'Nom du revenu'}
            autoComplete="off"
            enterKeyHint="next"
          />
          {withCategory && (
            <select className="cat" value={it.cat} onChange={(e) => onChange(it.id, { cat: e.target.value })} aria-label="Catégorie">
              {GROUPS.map(([t, label]) => (
                <optgroup key={t} label={label}>
                  {CHARGE_CATS.filter((c) => c.t === t).map((c) => <option key={c.id} value={c.id}>{c.n}</option>)}
                </optgroup>
              ))}
            </select>
          )}
          <input
            className="num amt"
            value={it.a}
            onChange={(e) => onChange(it.id, { a: cleanAmount(e.target.value) })}
            onKeyDown={blurOnEnter}
            placeholder="0 €"
            inputMode="decimal"
            aria-label="Montant en euros"
            enterKeyHint="done"
          />
          <button className="x" onClick={() => onRemove(it.id)} aria-label="Supprimer">×</button>
        </div>
      ))}
    </div>
  )
}
