import { House, Landmark, PartyPopper, PiggyBank, Repeat, ShieldPlus, ShoppingCart, Smartphone, Tag, TrainFront, UtensilsCrossed, Zap } from 'lucide-react'
import { onColor } from '@shared/budget'

const ICONS = { House, Landmark, PartyPopper, PiggyBank, Repeat, ShieldPlus, ShoppingCart, Smartphone, Tag, TrainFront, UtensilsCrossed, Zap }

/** Tuile carrée de la couleur de la catégorie, avec son icône. */
export default function CatIcon({ cat, size = 20 }) {
  const Icon = ICONS[cat.i] || Tag
  // « Logement » est noir : on suit l'encre du thème pour rester visible en mode sombre
  const black = cat.c === '#0b0b0b'
  return (
    <span
      className="caticon"
      style={{
        width: size,
        height: size,
        background: black ? 'var(--ink)' : cat.c,
        color: black ? 'var(--bg)' : onColor(cat.c),
      }}
      aria-hidden="true"
    >
      <Icon size={Math.round(size * 0.62)} strokeWidth={2.2} />
    </span>
  )
}
