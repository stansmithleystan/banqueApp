import { useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';
import { VIEW, characterFor } from './characters';

const TAGS = { circle: Circle, ellipse: Ellipse, path: Path, rect: Rect };
const KEYS = ['tx', 'ty', 'rot', 'sx', 'sy', 'op'];
const DEF = { tx: 0, ty: 0, rot: 0, sx: 1, sy: 1, op: 1 };

// Valeur animée 0 → 1 qui boucle (aller-retour ou en continu)
function useLoop(spec, still) {
  const v = useMemo(() => new Animated.Value(0), []);
  useEffect(() => {
    if (!spec || still) return;
    const ease = spec.loop ? Easing.linear : Easing.inOut(Easing.sin);
    const go = (to) => Animated.timing(v, { toValue: to, duration: spec.dur, easing: ease, useNativeDriver: true });
    const loop = Animated.loop(spec.loop ? Animated.sequence([go(1), Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: true })]) : Animated.sequence([go(1), go(0)]));
    const t = setTimeout(() => loop.start(), spec.delay || 0);
    return () => {
      clearTimeout(t);
      loop.stop();
    };
  }, [spec, still, v]);
  return v;
}

function Node({ node, size, still }) {
  const k = size / VIEW.w;
  const h = VIEW.h * k;
  const v = useLoop(node.anim, still);
  const [px, py] = node.pivot || [VIEW.w / 2, VIEW.h / 2];

  const style = useMemo(() => {
    const frames = node.anim?.frames;
    if (!frames) return null;
    const input = frames.map((_, i) => i / (frames.length - 1));
    const val = (key, unit) =>
      v.interpolate({ inputRange: input, outputRange: frames.map((f) => (unit ? (f[key] ?? DEF[key]) * unit : f[key] ?? DEF[key])) });
    const used = KEYS.filter((key) => frames.some((f) => f[key] !== undefined));
    const transform = [];
    if (used.includes('tx')) transform.push({ translateX: val('tx', k) });
    if (used.includes('ty')) transform.push({ translateY: val('ty', k) });
    if (used.includes('rot')) transform.push({ rotate: v.interpolate({ inputRange: input, outputRange: frames.map((f) => `${f.rot ?? 0}deg`) }) });
    if (used.includes('sx')) transform.push({ scaleX: val('sx') });
    if (used.includes('sy')) transform.push({ scaleY: val('sy') });
    return { transform, ...(used.includes('op') && { opacity: val('op') }) };
  }, [node, v, k]);

  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { transformOrigin: [px * k, py * k, 0] }, still ? null : style]}>
      {node.shapes && (
        <Svg width={size} height={h} viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} style={{ overflow: 'visible' }}>
          {node.shapes.map(([tag, props], i) => {
            const Tag = TAGS[tag];
            return <Tag key={i} {...props} />;
          })}
        </Svg>
      )}
      {node.children?.map((c) => <Node key={c.id} node={c} size={size} still={still} />)}
    </Animated.View>
  );
}

/** Personnage animé selon le reste à vivre : mendiant si c'est trop bas, homme riche qui danse si c'est large. */
export default function Mood({ sum, size = 140 }) {
  const ch = characterFor(sum);
  const [still, setStill] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setStill).catch(() => {});
  }, []);
  const turn = useMemo(() => (ch ? { dur: ch.turn.dur } : null), [ch]);
  const t = useLoop(turn, still);

  if (!ch) return null;
  const rotateY = t.interpolate({ inputRange: [0, 1], outputRange: [`${ch.turn.from}deg`, `${ch.turn.to}deg`] });
  return (
    <View style={styles.row} accessible accessibilityRole="image" accessibilityLabel={ch.label}>
      <Animated.View style={{ width: size, height: (size * VIEW.h) / VIEW.w, transform: [{ perspective: 600 }, { rotateY: still ? '0deg' : rotateY }] }}>
        {ch.nodes.map((n) => <Node key={`${ch.id}-${n.id}`} node={n} size={size} still={still} />)}
      </Animated.View>
      <View style={styles.bubbleWrap}>
        <View style={styles.tail} />
        <View style={styles.bubble}>
          <Text style={styles.bubbleText}>{ch.message}</Text>
        </View>
      </View>
    </View>
  );
}

const INK = '#0b0b0b';
const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 16 },
  bubbleWrap: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  tail: { width: 0, height: 0, borderTopWidth: 8, borderBottomWidth: 8, borderRightWidth: 11, borderTopColor: 'transparent', borderBottomColor: 'transparent', borderRightColor: INK },
  bubble: { flex: 1, backgroundColor: '#fff', borderWidth: 2.5, borderColor: INK, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 10, shadowColor: INK, shadowOffset: { width: 3, height: 3 }, shadowOpacity: 1, shadowRadius: 0 },
  bubbleText: { color: INK, fontSize: 15, fontWeight: '600', lineHeight: 20 },
});
