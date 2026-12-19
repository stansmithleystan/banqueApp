import { useEffect, useRef, useState } from 'react'
import { eur, pct } from '@shared/budget'
import { color } from '../color'
import CatIcon from './CatIcon'
import Mood from './Mood'
import Toolbar from './Toolbar'

export default function Hero({ sum, h }) {
  const bigRef = useRef(null)
  const [mini, setMini] = useState(false)

  // Barre compacte : visible quand le grand chiffre sort de l'écran
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setMini(!e.isIntersecting))
    io.observe(bigRef.current)
    return () => io.disconnect()
  }, [])

  return (
    <>
      <div className={`mini${mini ? ' on' : ''}`} aria-hidden="true">
        <span>Reste à vivre</span>
        <strong className="num">{eur(sum.rest)}</strong>
      </div>

      {mini && (h.canUndo || h.canRedo) && (
        <div className="float-tb">
          <Toolbar h={h} compact />
        </div>
      )}

      <header className="hero">
        <div className="wrap">
          <div>
            <div className="hero-top">
              <h1>Mon budget du mois</h1>
              <Toolbar h={h} />
            </div>
            <div style={{ fontSize: 14 }}>Reste à vivre</div>
            <div className="big num" ref={bigRef} aria-live="polite">{eur(sum.rest)}</div>
            <div className="sub num">{sum.rev ? `${pct(sum.rp)} de ton revenu` : 'Saisis ton revenu'}</div>
            <p className="verdict">{sum.verdict}</p>
            <Mood sum={sum} />
          </div>
          <div>
            <div className="kp">
              <div>Revenus<strong className="num">{eur(sum.rev)}</strong></div>
              <div>Charges<strong className="num">{eur(sum.chg)}</strong></div>
              <div>Épargne visée<strong className="num">{eur(sum.ep)}</strong></div>
            </div>
            <div style={{ fontSize: 14, fontWeight: 600 }}>Où part ton revenu</div>
            <div className="bar" role="img" aria-label="Répartition du revenu">
              {sum.bar.map((s) => (
                <i key={s.n} style={{ width: `${s.w}%`, background: color(s.c) }} title={s.n} />
              ))}
            </div>
            <div className="legend">
              {sum.legend.length ? (
                sum.legend.map((s) => (
                  <div key={s.n}>
                    <span><CatIcon cat={s} size={22} />{s.n}</span>
                    <b className="num">{eur(s.v)} · {pct(s.p)}</b>
                  </div>
                ))
              ) : (
                <div><span>Rien à afficher pour l'instant</span></div>
              )}
            </div>
          </div>
        </div>
      </header>
    </>
  )
}
