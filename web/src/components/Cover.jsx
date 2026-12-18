import { useEffect, useState } from 'react'

export const COVER_MS = 3000

/** Page de couverture 3D : carte bancaire qui tourne, pièces, barre de 3 s. */
export default function Cover({ onDone }) {
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    document.body.style.overflow = 'hidden'
    const t1 = setTimeout(() => {
      setLeaving(true)
      document.body.style.overflow = ''
    }, COVER_MS)
    const t2 = setTimeout(onDone, COVER_MS + 400)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      document.body.style.overflow = ''
    }
  }, [onDone])

  return (
    <div className={`cover${leaving ? ' done' : ''}`} role="progressbar" aria-label="Chargement de Mon budget">
      <div className="cover-in">
        <div className="scene">
          <span className="coin c1">€</span>
          <span className="coin c2">€</span>
          <span className="coin c3">€</span>
          <div className="card3d">
            {/* tranche de la carte */}
            {Array.from({ length: 7 }, (_, i) => <i key={i} />)}
            <div className="face front">
              <div className="chip3d" />
              <div className="brand">Mon budget</div>
              <div className="pan">•••• •••• •••• 2026</div>
              <div className="crow">
                <span>RESTE À VIVRE</span>
                <span className="dots"><b /><b /></span>
              </div>
            </div>
            <div className="face back">
              <div className="stripe" />
              <strong>50 · 30 · 20</strong>
              <span>besoins · envies · épargne</span>
            </div>
          </div>
        </div>
        <div className="floor" />
        <h2>Mon budget</h2>
        <p>Ton reste à vivre, en un coup d'œil.</p>
        <div className="ctrack"><i /></div>
        <small>Chargement…</small>
      </div>
    </div>
  )
}
