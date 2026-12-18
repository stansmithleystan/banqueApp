import { useEffect, useRef } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Animated, Easing, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

// Couleurs de l'artefact « Mon budget »
const MINT = '#b8f5d0';
const INK = '#0b0b0b';
const GREEN = '#2bb673';

export const SPLASH_MS = 3000;

/**
 * Page de couverture : carte bancaire en 3D qui tourne, pièces qui retournent,
 * barre de chargement de 3 s. Appelle onDone() une fois le fondu terminé.
 */
export default function Splash({ onDone }) {
  const { width } = useWindowDimensions();
  const cardW = Math.min(width - 72, 320);
  const cardH = cardW * 0.63;

  const spin = useRef(new Animated.Value(0)).current; // rotation de la carte
  const tilt = useRef(new Animated.Value(0)).current; // balancement en X
  const coin = useRef(new Animated.Value(0)).current; // retournement des pièces
  const progress = useRef(new Animated.Value(0)).current;
  const enter = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const loops = [
      Animated.loop(Animated.timing(spin, { toValue: 1, duration: 3000, easing: Easing.inOut(Easing.cubic), useNativeDriver: true })),
      Animated.loop(
        Animated.sequence([
          Animated.timing(tilt, { toValue: 1, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          Animated.timing(tilt, { toValue: 0, duration: 1500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        ]),
      ),
      Animated.loop(Animated.timing(coin, { toValue: 1, duration: 1200, easing: Easing.linear, useNativeDriver: true })),
    ];
    loops.forEach((l) => l.start());
    Animated.spring(enter, { toValue: 1, friction: 7, tension: 40, useNativeDriver: true }).start();
    Animated.timing(progress, { toValue: 1, duration: SPLASH_MS, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(({ finished }) => {
      if (!finished) return;
      Animated.timing(fade, { toValue: 0, duration: 350, useNativeDriver: true }).start(() => {
        loops.forEach((l) => l.stop());
        onDone?.();
      });
    });
    return () => loops.forEach((l) => l.stop());
  }, []);

  const rotY = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const rotYBack = spin.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '540deg'] });
  const rotX = tilt.interpolate({ inputRange: [0, 1], outputRange: ['14deg', '-10deg'] });
  const float = tilt.interpolate({ inputRange: [0, 1], outputRange: [-6, 6] });
  // Ombre au sol qui se rétrécit quand la carte est de profil
  const shadowScale = spin.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [1, 0.35, 1, 0.35, 1] });

  const card3d = (rotate) => [
    { perspective: 900 },
    { translateY: float },
    { rotateX: rotX },
    { rotateY: rotate },
  ];

  return (
    <Animated.View style={[StyleSheet.absoluteFill, s.root, { opacity: fade }]} accessibilityRole="progressbar" accessibilityLabel="Chargement de Mon budget">
      <StatusBar style="dark" />
      <Animated.View style={{ alignItems: 'center', opacity: enter, transform: [{ scale: enter.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) }] }}>
        {/* Pièces en orbite */}
        <View style={[s.coins, { width: cardW + 40 }]}>
          <Coin anim={coin} size={46} color={GREEN} label="€" style={{ left: 0, top: 0 }} delay={0} />
          <Coin anim={coin} size={34} color={INK} label="€" textColor={MINT} style={{ right: 8, top: 18 }} delay={0.33} />
          <Coin anim={coin} size={26} color="#ffffff" label="€" style={{ right: 60, top: -18 }} delay={0.66} />
        </View>

        {/* Carte bancaire 3D : deux faces dos à dos */}
        <View style={{ width: cardW, height: cardH, marginTop: 40 }}>
          <Animated.View style={[s.face, s.front, { width: cardW, height: cardH, transform: card3d(rotY) }]}>
            <View style={s.chip} />
            <Text style={s.cardBrand}>Mon budget</Text>
            <Text style={s.cardNum}>•••• •••• •••• 2026</Text>
            <View style={s.cardRow}>
              <Text style={s.cardSmall}>RESTE À VIVRE</Text>
              <View style={s.dots}>
                <View style={[s.dot, { backgroundColor: GREEN }]} />
                <View style={[s.dot, { backgroundColor: MINT, marginLeft: -10 }]} />
              </View>
            </View>
          </Animated.View>
          <Animated.View style={[s.face, s.back, { width: cardW, height: cardH, transform: card3d(rotYBack) }]}>
            <View style={s.stripe} />
            <Text style={s.backBig}>50 · 30 · 20</Text>
            <Text style={s.backSmall}>besoins · envies · épargne</Text>
          </Animated.View>
        </View>
        <Animated.View style={[s.shadow, { width: cardW * 0.8, transform: [{ scaleX: shadowScale }] }]} />

        <Text style={s.title}>Mon budget</Text>
        <Text style={s.subtitle}>Ton reste à vivre, en un coup d'œil.</Text>

        <View style={[s.track, { width: cardW }]}>
          <Animated.View style={[s.fill, { transform: [{ scaleX: progress }] }]} />
        </View>
        <Text style={s.loading}>Chargement…</Text>
      </Animated.View>
    </Animated.View>
  );
}

function Coin({ anim, size, color, textColor = INK, label, style, delay }) {
  const shifted = anim.interpolate({ inputRange: [0, 1], outputRange: [delay, delay + 1] });
  const rotY = shifted.interpolate({ inputRange: [0, 2], outputRange: ['0deg', '720deg'] });
  const bob = shifted.interpolate({ inputRange: [0, 0.5, 1, 1.5, 2], outputRange: [0, -8, 0, -8, 0] });
  return (
    <Animated.View
      style={[
        s.coin,
        style,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: color, transform: [{ perspective: 600 }, { translateY: bob }, { rotateY: rotY }] },
      ]}
    >
      <Text style={{ color: textColor, fontWeight: '800', fontSize: size * 0.48 }}>{label}</Text>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  root: { backgroundColor: MINT, alignItems: 'center', justifyContent: 'center', zIndex: 10 },
  coins: { position: 'absolute', top: -24, height: 60 },
  coin: { position: 'absolute', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: INK },
  face: { position: 'absolute', borderRadius: 18, padding: 20, backfaceVisibility: 'hidden', borderWidth: 1.5, borderColor: INK },
  front: { backgroundColor: INK, justifyContent: 'space-between' },
  back: { backgroundColor: '#ffffff', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' },
  chip: { width: 40, height: 30, borderRadius: 6, backgroundColor: MINT },
  cardBrand: { position: 'absolute', top: 20, right: 20, color: MINT, fontSize: 16, fontWeight: '700' },
  cardNum: { color: '#f4f4f4', fontSize: 18, letterSpacing: 2, fontVariant: ['tabular-nums'] },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardSmall: { color: MINT, fontSize: 11, fontWeight: '600', letterSpacing: 1 },
  dots: { flexDirection: 'row' },
  dot: { width: 26, height: 26, borderRadius: 13 },
  stripe: { position: 'absolute', top: 22, left: 0, right: 0, height: 34, backgroundColor: INK },
  backBig: { color: INK, fontSize: 30, fontWeight: '800', marginTop: 30 },
  backSmall: { color: '#5c5c5c', fontSize: 13, marginTop: 4 },
  shadow: { height: 14, borderRadius: 7, backgroundColor: 'rgba(11,11,11,0.18)', marginTop: 22 },
  title: { color: INK, fontSize: 44, fontWeight: '800', letterSpacing: -1, marginTop: 30 },
  subtitle: { color: INK, fontSize: 16, marginTop: 6, opacity: 0.75 },
  track: { height: 8, borderRadius: 4, backgroundColor: 'rgba(11,11,11,0.12)', marginTop: 34, overflow: 'hidden' },
  fill: { height: '100%', width: '100%', backgroundColor: INK, borderRadius: 4, transformOrigin: 'left' },
  loading: { color: INK, fontSize: 13, marginTop: 10, fontWeight: '600' },
});
