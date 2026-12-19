import { useEffect, useRef } from 'react'
import { VIEW, characterFor } from '@shared/characters'

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const tf = (f) => `translate(${f.tx || 0}px, ${f.ty || 0}px) rotate(${f.rot || 0}deg) scale(${f.sx ?? 1}, ${f.sy ?? 1})`

/** Lance l'animation d'un élément à partir des images clés partagées. */
function useAnim(ref, anim) {
  useEffect(() => {
    if (!anim || !ref.current || reduced()) return
    const a = ref.current.animate(
      anim.frames.map((f) => ({ transform: tf(f), opacity: f.op ?? 1 })),
      {
        duration: anim.dur,
        delay: anim.delay || 0,
        iterations: Infinity,
        direction: anim.loop ? 'normal' : 'alternate',
        easing: anim.loop ? 'linear' : 'ease-in-out',
        fill: 'both',
      },
    )
    return () => a.cancel()
  }, [ref, anim])
}

function Node({ node }) {
  const ref = useRef(null)
  useAnim(ref, node.anim)
  const [x, y] = node.pivot || [VIEW.w / 2, VIEW.h / 2]
  return (
    <g ref={ref} style={{ transformBox: 'view-box', transformOrigin: `${x}px ${y}px` }}>
      {node.shapes?.map(([Tag, props], i) => <Tag key={i} {...props} />)}
      {node.children?.map((c) => <Node key={c.id} node={c} />)}
    </g>
  )
}

/** Personnage animé selon le reste à vivre : mendiant si c'est trop bas, homme riche qui danse si c'est large. */
export default function Mood({ sum }) {
  const ch = characterFor(sum)
  const stage = useRef(null)
  const turn = ch?.turn
  useEffect(() => {
    if (!turn || !stage.current || reduced()) return
    const a = stage.current.animate(
      [{ transform: `rotateY(${turn.from}deg)` }, { transform: `rotateY(${turn.to}deg)` }],
      { duration: turn.dur, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' },
    )
    return () => a.cancel()
  }, [turn])

  if (!ch) return null
  return (
    <figure className={`mood ${ch.id}`} key={ch.id}>
      <div className="mood-scene">
        <div className="mood-stage" ref={stage}>
          <svg viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} role="img" aria-label={ch.label}>
            {ch.nodes.map((n) => <Node key={n.id} node={n} />)}
          </svg>
        </div>
      </div>
      <figcaption className="bubble">{ch.message}</figcaption>
    </figure>
  )
}
