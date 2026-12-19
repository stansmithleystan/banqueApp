import { useEffect, useState } from 'react'
import { Redo2, RotateCcw, Undo2 } from 'lucide-react'

/** Boutons annuler / rétablir / tout effacer. */
export default function Toolbar({ h, compact = false }) {
  const [confirm, setConfirm] = useState(false)

  // La confirmation « Tout effacer ? » disparaît d'elle-même
  useEffect(() => {
    if (!confirm) return
    const t = setTimeout(() => setConfirm(false), 4000)
    return () => clearTimeout(t)
  }, [confirm])

  const onReset = () => {
    if (!confirm) return setConfirm(true)
    setConfirm(false)
    h.reset()
  }

  return (
    <div className={`toolbar${compact ? ' compact' : ''}`} role="toolbar" aria-label="Historique">
      <button className="tb" onClick={h.undo} disabled={!h.canUndo} title="Annuler (⌘Z)" aria-label="Annuler">
        <Undo2 size={18} strokeWidth={2.4} />{!compact && <span>Annuler</span>}
      </button>
      <button className="tb" onClick={h.redo} disabled={!h.canRedo} title="Rétablir (⇧⌘Z)" aria-label="Rétablir">
        <Redo2 size={18} strokeWidth={2.4} />{!compact && <span>Rétablir</span>}
      </button>
      {!compact && (
        <button className={`tb${confirm ? ' danger' : ''}`} onClick={onReset} disabled={!h.canReset} aria-label={confirm ? 'Confirmer : tout effacer' : 'Tout effacer'}>
          <RotateCcw size={18} strokeWidth={2.4} /><span>{confirm ? 'Sûr ? Tout effacer' : 'Tout effacer'}</span>
        </button>
      )}
    </div>
  )
}
