import { useEffect, useState } from 'react'
import { EMPTY, demoState, sanitize, uid } from '@shared/budget'
import { apply, initHistory, redo, undo } from '@shared/history'

const KEY = 'budget-v1'

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? sanitize(JSON.parse(raw)) : EMPTY
  } catch {
    return EMPTY
  }
}

/** État du budget, enregistré dans le navigateur. */
export function useBudget() {
  const [hist, setHist] = useState(() => initHistory(load()))
  const state = hist.present
  const setState = (fn, key = null) => setHist((h) => apply(h, fn, key))
  const [status, setStatus] = useState('Tes données sont enregistrées dans ce navigateur.')

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        localStorage.setItem(KEY, JSON.stringify(state))
        setStatus('Tes données sont enregistrées dans ce navigateur.')
      } catch {
        setStatus("Impossible d'enregistrer dans ce navigateur.")
      }
    }, 300)
    return () => clearTimeout(t)
  }, [state])

  const actions = {
    update: (list, id, patch) =>
      setState(
        (st) => ({ ...st, [list]: st[list].map((x) => (x.id === id ? { ...x, ...patch } : x)) }),
        `${list}:${id}:${Object.keys(patch).join()}`,
      ),
    remove: (list, id) => setState((st) => ({ ...st, [list]: st[list].filter((x) => x.id !== id) })),
    add: (list) => {
      const item = list === 'charges' ? { id: uid(), n: '', a: '', cat: 'autre' } : { id: uid(), n: '', a: '' }
      setState((st) => ({ ...st, [list]: [...st[list], item] }))
      return item.id
    },
    addFood: (n = '', k = 'maison') => {
      const item = { id: uid(), n, a: '', k }
      setState((st) => ({ ...st, food: [...st.food, item] }))
      return item.id
    },
    addFun: (n = '', target = '', months = '') => {
      const item = { id: uid(), n, target: String(target), saved: '', months: String(months) }
      setState((st) => ({ ...st, fun: [...st.fun, item] }))
      return item.id
    },
    setFoodPer: (foodPer) => setState((st) => ({ ...st, foodPer })),
    setGoal: (g) => setState((st) => ({ ...st, goal: Math.max(0, Math.min(100, Math.round(+g || 0))) }), 'goal'),
    loadDemo: () => setState((st) => demoState(st.goal)),
    reset: () => setState(() => EMPTY),
    undo: () => setHist(undo),
    redo: () => setHist(redo),
  }

  return { state, status, canUndo: hist.past.length > 0, canRedo: hist.future.length > 0, ...actions }
}
