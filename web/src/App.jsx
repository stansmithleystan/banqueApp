import { useCallback, useEffect, useMemo, useState } from 'react'
import { eur, summary } from '@shared/budget'
import { useBudget } from './hooks/useBudget'
import Cover from './components/Cover'
import Hero from './components/Hero'
import EntryList from './components/EntryList'
import Savings from './components/Savings'
import Rule from './components/Rule'
import Tips from './components/Tips'
import Food from './components/Food'
import Fun from './components/Fun'

export default function App() {
  const [cover, setCover] = useState(true)
  const hideCover = useCallback(() => setCover(false), [])
  const { state, status, canUndo, canRedo, undo, redo, reset, update, remove, add, addFood, addFun, setFoodPer, setGoal, loadDemo } = useBudget()
  const sum = useMemo(() => summary(state), [state])
  const [focusId, setFocusId] = useState(null)
  const [confirmDemo, setConfirmDemo] = useState(false)

  const hasData = !!(state.incomes.length || state.charges.length || state.food.length || state.fun.length)
  const h = { canUndo, canRedo, undo, redo, reset, canReset: hasData }

  // Raccourcis ⌘Z / Ctrl+Z et ⇧⌘Z / Ctrl+Y (hors champs de saisie, qui gardent leur propre annulation)
  useEffect(() => {
    const onKey = (e) => {
      if (!(e.metaKey || e.ctrlKey) || e.target.closest?.('input, select, textarea')) return
      const k = e.key.toLowerCase()
      if (k === 'z' && !e.shiftKey) { e.preventDefault(); undo() }
      else if ((k === 'z' && e.shiftKey) || k === 'y') { e.preventDefault(); redo() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [undo, redo])

  const onDemo = () => {
    if (hasData && !confirmDemo) return setConfirmDemo(true)
    setConfirmDemo(false)
    loadDemo()
  }

  return (
    <>
      {cover && <Cover onDone={hideCover} />}

      <Hero sum={sum} h={h} />

      <main className="forms">
        <div className="wrap">
          <section>
            <h2>Revenus du mois</h2>
            <p className="hint">Salaire net, aides, primes… tout ce qui rentre chaque mois.</p>
            <EntryList
              items={state.incomes}
              placeholder="Ex. Salaire"
              empty="Aucun revenu pour l'instant."
              onChange={(id, patch) => update('incomes', id, patch)}
              onRemove={(id) => remove('incomes', id)}
              focusId={focusId}
            />
            <div className="add">
              <button className="ghost" onClick={() => setFocusId(add('incomes'))}>+ Ajouter un revenu</button>
            </div>
            <div className="tot"><span>Total revenus</span><span className="num">{eur(sum.rev)}</span></div>
          </section>

          <section>
            <h2>Charges mensuelles</h2>
            <p className="hint">Loyer, factures, abonnements, crédits… Choisis une catégorie pour chaque charge. La bouffe a sa section juste en dessous.</p>
            <EntryList
              withCategory
              items={state.charges}
              placeholder="Ex. Loyer"
              empty="Aucune charge pour l'instant. Ajoute ton loyer, tes factures, tes abonnements…"
              onChange={(id, patch) => update('charges', id, patch)}
              onRemove={(id) => remove('charges', id)}
              focusId={focusId}
            />
            <div className="add">
              <button className="ghost" onClick={() => setFocusId(add('charges'))}>+ Ajouter une charge</button>
              <button className="ghost" onClick={onDemo}>{confirmDemo ? 'Remplacer mes données ?' : 'Charger un exemple'}</button>
            </div>
            <div className="tot"><span>Total charges fixes</span><span className="num">{eur(sum.fixed)}</span></div>
          </section>
        </div>
      </main>

      <Food
        state={state}
        sum={sum}
        onChange={(id, patch) => update('food', id, patch)}
        onRemove={(id) => remove('food', id)}
        onAdd={(n, k) => setFocusId(addFood(n, k))}
        setPer={setFoodPer}
        focusId={focusId}
      />

      <section className="save">
        <div className="wrap">
          <Savings sum={sum} setGoal={setGoal} />
          <Rule rule={sum.rule} />
        </div>
      </section>

      <Fun
        state={state}
        sum={sum}
        onChange={(id, patch) => update('fun', id, patch)}
        onRemove={(id) => remove('fun', id)}
        onAdd={(n, target, months) => setFocusId(addFun(n, target, months))}
        focusId={focusId}
      />

      <Tips tips={sum.tips} status={status} />
    </>
  )
}
