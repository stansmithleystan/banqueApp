import { View } from 'react-native';
import { House, Landmark, PartyPopper, PiggyBank, Repeat, ShieldPlus, ShoppingCart, Smartphone, Tag, TrainFront, UtensilsCrossed, Zap } from 'lucide-react-native';
import { onColor } from './budget';

const ICONS = { House, Landmark, PartyPopper, PiggyBank, Repeat, ShieldPlus, ShoppingCart, Smartphone, Tag, TrainFront, UtensilsCrossed, Zap };

/** Tuile carrée de la couleur de la catégorie, avec son icône. */
export default function CatIcon({ cat, size = 20, dark = false, radius }) {
  const Icon = ICONS[cat.i] || Tag;
  // « Logement » est noir : en mode sombre on inverse pour rester visible
  const black = cat.c === '#0b0b0b';
  const bg = black && dark ? '#f4f4f4' : cat.c;
  const fg = black ? (dark ? '#0b0b0b' : '#ffffff') : onColor(cat.c);
  return (
    <View
      style={{ width: size, height: size, borderRadius: radius ?? Math.round(size * 0.28), backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Icon size={Math.round(size * 0.62)} color={fg} strokeWidth={2.2} />
    </View>
  );
}
