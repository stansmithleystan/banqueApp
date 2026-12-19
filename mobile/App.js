import { useEffect, useMemo, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useColorScheme,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Splash from './src/Splash';
import CatIcon from './src/CatIcon';
import Mood from './src/Mood';
import { apply, initHistory, redo, undo } from './src/history';
import { Redo2, RotateCcw, Undo2 } from 'lucide-react-native';
import { CATS, CHARGE_CATS, EMPTY, FOOD_KINDS, FOOD_PRESETS, FUN_PRESETS, catOf, funPlan, demoState, eur, pct, sanitize, summary, uid } from './src/budget';

const foodCat = (k) => CATS.find((c) => c.id === FOOD_KINDS[k].cat);

const STORAGE_KEY = 'budget-v1';
const MINT = '#b8f5d0';
// La couleur « Logement » (noir) disparaît sur fond sombre : on l'inverse.
const fixColor = (c, dark) => (dark && c === '#0b0b0b' ? '#f4f4f4' : c);

function palette(dark) {
  return dark
    ? { bg: '#0b0b0b', ink: '#f4f4f4', mute: '#a8a8a8', line: '#262626', soft: '#161616', field: '#0b0b0b', fink: MINT, ok: '#7ee2a8', bad: '#ff8a80' }
    : { bg: '#ffffff', ink: '#0b0b0b', mute: '#5c5c5c', line: '#e4e4e4', soft: '#f4f4f4', field: MINT, fink: '#0b0b0b', ok: '#137a46', bad: '#c4231b' };
}

export default function App() {
  const [splash, setSplash] = useState(true);
  return (
    <SafeAreaProvider>
      <Budget />
      {splash && <Splash onDone={() => setSplash(false)} />}
    </SafeAreaProvider>
  );
}

function Budget() {
  const dark = useColorScheme() === 'dark';
  const p = palette(dark);
  const s = useMemo(() => makeStyles(p), [dark]);
  const insets = useSafeAreaInsets();

  const [hist, setHist] = useState(() => initHistory(EMPTY));
  const state = hist.present;
  const setState = (fn, key = null) => setHist((h) => apply(h, fn, key));
  const [confirmReset, setConfirmReset] = useState(false);
  const [showFloat, setShowFloat] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [status, setStatus] = useState('Chargement…');
  const [pickerFor, setPickerFor] = useState(null);
  const [confirmDemo, setConfirmDemo] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => raw && setHist(initHistory(sanitize(JSON.parse(raw)))))
      .catch(() => {})
      .finally(() => {
        setLoaded(true);
        setStatus('Tes données sont enregistrées sur ce téléphone.');
      });
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const t = setTimeout(() => {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state))
        .then(() => setStatus('Tes données sont enregistrées sur ce téléphone.'))
        .catch(() => setStatus("Impossible d'enregistrer pour l'instant."));
    }, 400);
    return () => clearTimeout(t);
  }, [state, loaded]);

  const sum = useMemo(() => summary(state), [state]);

  const update = (list, id, patch) =>
    setState((st) => ({ ...st, [list]: st[list].map((x) => (x.id === id ? { ...x, ...patch } : x)) }), `${list}:${id}:${Object.keys(patch).join()}`);
  const remove = (list, id) => setState((st) => ({ ...st, [list]: st[list].filter((x) => x.id !== id) }));
  const add = (list) =>
    setState((st) => ({ ...st, [list]: [...st[list], list === 'charges' ? { id: uid(), n: '', a: '', cat: 'autre' } : { id: uid(), n: '', a: '' }] }));
  const addFood = (n, k) => setState((st) => ({ ...st, food: [...st.food, { id: uid(), n, a: '', k }] }));
  const addFun = (n, target, months) => setState((st) => ({ ...st, fun: [...st.fun, { id: uid(), n, target: String(target), saved: '', months: String(months) }] }));
  const setFoodPer = (foodPer) => setState((st) => ({ ...st, foodPer }));
  const setGoal = (g) => setState((st) => ({ ...st, goal: Math.max(0, Math.min(100, Math.round(g))) }), 'goal');

  const loadDemo = () => {
    if (hasData && !confirmDemo) {
      setConfirmDemo(true);
      return;
    }
    setConfirmDemo(false);
    setState((st) => demoState(st.goal));
  };

  const hasData = !!(state.incomes.length || state.charges.length || state.food.length || state.fun.length);
  useEffect(() => {
    if (!confirmReset) return;
    const t = setTimeout(() => setConfirmReset(false), 4000);
    return () => clearTimeout(t);
  }, [confirmReset]);
  const onReset = () => {
    if (!confirmReset) return setConfirmReset(true);
    setConfirmReset(false);
    setState(() => EMPTY);
  };
  const canUndo = hist.past.length > 0;
  const canRedo = hist.future.length > 0;

  return (
    <SafeAreaView style={[s.root, { backgroundColor: p.field }]} edges={['top']}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          ref={scrollRef}
          style={{ backgroundColor: p.bg }}
          contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          scrollEventThrottle={100}
          onScroll={(e) => {
            const on = e.nativeEvent.contentOffset.y > 420;
            if (on !== showFloat) setShowFloat(on);
          }}
        >
          {/* Hero */}
          <View style={s.hero}>
            <Text style={s.heroTitle}>Mon budget du mois</Text>
            <View style={s.toolbar}>
              <ToolBtn s={s} p={p} icon={Undo2} label="Annuler" disabled={!canUndo} onPress={() => setHist(undo)} />
              <ToolBtn s={s} p={p} icon={Redo2} label="Rétablir" disabled={!canRedo} onPress={() => setHist(redo)} />
              <ToolBtn s={s} p={p} icon={RotateCcw} label={confirmReset ? 'Sûr ? Tout effacer' : 'Tout effacer'} danger={confirmReset} disabled={!hasData} onPress={onReset} />
            </View>
            <Text style={s.heroLabel}>Reste à vivre</Text>
            <Text style={s.big} adjustsFontSizeToFit numberOfLines={1}>{eur(sum.rest)}</Text>
            <Text style={s.sub}>{sum.rev ? `${pct(sum.rp)} de ton revenu` : 'Saisis ton revenu'}</Text>
            <Text style={s.verdict}>{sum.verdict}</Text>
            <Mood sum={sum} />

            <View style={s.kp}>
              <Kpi s={s} label="Revenus" value={eur(sum.rev)} />
              <Kpi s={s} label="Charges" value={eur(sum.chg)} />
              <Kpi s={s} label="Épargne visée" value={eur(sum.ep)} />
            </View>

            <Text style={s.barTitle}>Où part ton revenu</Text>
            <View style={s.bar} accessibilityRole="image" accessibilityLabel="Répartition du revenu">
              {sum.bar.map((seg) => (
                <View key={seg.n} style={{ width: `${seg.w}%`, backgroundColor: fixColor(seg.c, dark) }} />
              ))}
            </View>
            {sum.legend.length ? (
              sum.legend.map((seg) => (
                <View key={seg.n} style={s.legendRow}>
                  <View style={s.legendName}>
                    <CatIcon cat={seg} size={22} dark={dark} />
                    <Text style={s.legendText} numberOfLines={1}>{seg.n}</Text>
                  </View>
                  <Text style={s.legendVal}>{eur(seg.v)} · {pct(seg.p)}</Text>
                </View>
              ))
            ) : (
              <Text style={s.legendText}>Rien à afficher pour l'instant</Text>
            )}
          </View>

          {/* Revenus */}
          <Section s={s} title="Revenus du mois" hint="Salaire net, aides, primes… tout ce qui rentre chaque mois.">
            {state.incomes.length ? (
              state.incomes.map((i) => (
                <View key={i.id} style={s.row}>
                  <TextInput style={[s.input, { flex: 1 }]} value={i.n} onChangeText={(n) => update('incomes', i.id, { n })} placeholder="Ex. Salaire" placeholderTextColor={p.mute} accessibilityLabel="Nom du revenu" />
                  <AmountInput s={s} p={p} value={i.a} onChange={(a) => update('incomes', i.id, { a })} />
                  <DeleteBtn s={s} onPress={() => remove('incomes', i.id)} />
                </View>
              ))
            ) : (
              <Empty s={s} text="Aucun revenu pour l'instant." />
            )}
            <View style={s.actions}>
              <Btn s={s} ghost label="+ Ajouter un revenu" onPress={() => add('incomes')} />
            </View>
            <Total s={s} label="Total revenus" value={eur(sum.rev)} />
          </Section>

          {/* Charges */}
          <Section s={s} title="Charges mensuelles" hint="Loyer, factures, abonnements, crédits… Choisis une catégorie pour chaque charge. La bouffe a sa section juste en dessous.">
            {state.charges.length ? (
              state.charges.map((c) => {
                const cat = catOf(c.cat);
                return (
                  <View key={c.id} style={s.chargeCard}>
                    <View style={s.row}>
                      <CatIcon cat={cat} size={40} dark={dark} radius={10} />
                      <TextInput style={[s.input, { flex: 1 }]} value={c.n} onChangeText={(n) => update('charges', c.id, { n })} placeholder="Ex. Loyer" placeholderTextColor={p.mute} accessibilityLabel="Nom de la charge" />
                      <AmountInput s={s} p={p} value={c.a} onChange={(a) => update('charges', c.id, { a })} />
                      <DeleteBtn s={s} onPress={() => remove('charges', c.id)} />
                    </View>
                    <Pressable style={s.catBtn} onPress={() => setPickerFor(c.id)} accessibilityRole="button" accessibilityLabel={`Catégorie : ${cat.n}. Changer`}>
                      <Text style={s.catText}>{cat.n}</Text>
                      <Text style={s.chev}>▾</Text>
                    </Pressable>
                  </View>
                );
              })
            ) : (
              <Empty s={s} text="Aucune charge pour l'instant. Ajoute ton loyer, tes factures, tes abonnements…" />
            )}
            <View style={s.actions}>
              <Btn s={s} ghost label="+ Ajouter une charge" onPress={() => add('charges')} />
              <Btn s={s} ghost label={confirmDemo ? 'Remplacer mes données ?' : 'Charger un exemple'} onPress={loadDemo} />
            </View>
            <Total s={s} label="Total charges fixes" value={eur(sum.fixed)} />
          </Section>

          {/* Bouffe */}
          <View style={[s.section, s.foodSection]}>
            <View style={s.foodHead}>
              <Text style={[s.h2, { marginBottom: 0 }]}>Bouffe</Text>
              <Seg s={s} value={state.foodPer} onChange={setFoodPer} options={[['sem', 'Par semaine'], ['mois', 'Par mois']]} label="Période de saisie" />
            </View>
            <Text style={s.hint}>Courses, cantine, restos, livraisons… Montants {state.foodPer === 'mois' ? 'par mois' : 'par semaine'}. Indique si c'est à la maison ou dehors.</Text>
            <View style={{ gap: 8 }}>
              {state.food.length ? (
                state.food.map((f) => (
                  <View key={f.id} style={s.chargeCard}>
                    <View style={s.row}>
                      <CatIcon cat={foodCat(f.k)} size={40} dark={dark} radius={10} />
                      <TextInput style={[s.input, { flex: 1 }]} value={f.n} onChangeText={(n) => update('food', f.id, { n })} placeholder="Ex. Courses" placeholderTextColor={p.mute} accessibilityLabel="Dépense de bouffe" />
                      <AmountInput s={s} p={p} value={f.a} onChange={(a) => update('food', f.id, { a })} autoFocus={!f.a && !!f.n && f.id === state.food[state.food.length - 1].id} />
                      <DeleteBtn s={s} onPress={() => remove('food', f.id)} />
                    </View>
                    <View style={{ marginLeft: 48 }}>
                      <Seg s={s} small value={f.k} onChange={(k) => update('food', f.id, { k })} options={Object.entries(FOOD_KINDS).map(([k, v]) => [k, v.short])} label="Où" />
                    </View>
                  </View>
                ))
              ) : (
                <Empty s={s} text="Rien pour l'instant. Ajoute tes courses, ta cantine, tes restos…" />
              )}
            </View>
            <View style={s.chips}>
              {[...FOOD_PRESETS, ['Autre', 'maison', '']].map(([n, k, name = n]) => (
                <Pressable key={n} onPress={() => addFood(name, k)} style={({ pressed }) => [s.chip, pressed && { opacity: 0.6 }]} accessibilityRole="button" accessibilityLabel={`Ajouter ${n}`}>
                  <Text style={s.chipText}>+ {n}</Text>
                </Pressable>
              ))}
            </View>

            <View style={s.foodCard}>
              <Text style={s.foodCardLabel}>Ta bouffe par mois</Text>
              <Text style={s.foodBig} adjustsFontSizeToFit numberOfLines={1}>{eur(sum.food.month)}</Text>
              <Text style={s.foodSub}>soit {eur(sum.food.week)} par semaine · {eur(sum.food.day)} par jour</Text>
              <View style={[s.bar, { marginTop: 14 }]}>
                {sum.food.month > 0 && (
                  <>
                    <View style={{ width: `${(sum.food.maison / sum.food.month) * 100}%`, backgroundColor: foodCat('maison').c }} />
                    <View style={{ width: `${(sum.food.dehors / sum.food.month) * 100}%`, backgroundColor: foodCat('dehors').c }} />
                  </>
                )}
              </View>
              <View style={s.legendRow}>
                <View style={s.legendName}><CatIcon cat={foodCat('maison')} size={22} dark={dark} /><Text style={s.legendText}>À la maison</Text></View>
                <Text style={s.legendVal}>{eur(sum.food.maison)}</Text>
              </View>
              <View style={s.legendRow}>
                <View style={s.legendName}><CatIcon cat={foodCat('dehors')} size={22} dark={dark} /><Text style={s.legendText}>Dehors</Text></View>
                <Text style={s.legendVal}>{eur(sum.food.dehors)}{sum.food.month ? ` · ${pct(sum.food.dehorsPct)}` : ''}</Text>
              </View>
              <View style={[s.legendRow, { borderBottomWidth: 0 }]}>
                <Text style={s.legendText}>Part de ton revenu</Text>
                <Text style={s.legendVal}>{sum.rev ? pct(sum.food.revPct) : '—'}</Text>
              </View>
            </View>
          </View>

          {/* Épargne + 50/30/20 */}
          <View style={s.soft}>
            <Text style={s.h2}>Objectif d'épargne</Text>
            <Text style={s.hint}>Quel pourcentage de ton revenu veux-tu mettre de côté chaque mois ? 10 à 20 % est un bon repère.</Text>
            <View style={s.stepper}>
              <Btn s={s} ghost label="−" onPress={() => setGoal(sum.goal - 1)} accessibilityLabel="Diminuer l'objectif" />
              <Text style={s.stepVal}>{sum.goal} %</Text>
              <Btn s={s} ghost label="+" onPress={() => setGoal(sum.goal + 1)} accessibilityLabel="Augmenter l'objectif" />
            </View>
            <View style={s.chips}>
              {[5, 10, 15, 20, 30].map((g) => (
                <Pressable key={g} onPress={() => setGoal(g)} style={[s.chip, sum.goal === g && s.chipOn]} accessibilityRole="button" accessibilityState={{ selected: sum.goal === g }}>
                  <Text style={[s.chipText, sum.goal === g && s.chipTextOn]}>{g} %</Text>
                </Pressable>
              ))}
            </View>
            {sum.goalInfo ? (
              <Text style={s.res}>
                Épargner <Text style={s.strong}>{eur(sum.goalInfo.ep)}</Text> par mois, soit <Text style={s.strong}>{eur(sum.goalInfo.year)}</Text> par an.{'\n'}
                {sum.goalInfo.ok ? (
                  <>
                    <Text style={s.ok}>Objectif tenable</Text> : après épargne{sum.goalInfo.fun ? ' et cagnotte loisirs' : ''}, il te reste {eur(sum.goalInfo.left)} pour vivre ({pct(sum.goalInfo.leftPct)} du revenu).
                  </>
                ) : (
                  <>
                    <Text style={s.ko}>Objectif trop élevé</Text> pour l'instant : il manque {eur(-sum.goalInfo.left)}. Vise {pct(sum.goalInfo.maxPct)} maximum, ou réduis tes charges.
                  </>
                )}
              </Text>
            ) : (
              <Text style={s.res}>Saisis ton revenu pour voir ton objectif en euros.</Text>
            )}

            <Text style={[s.h2, { marginTop: 32 }]}>Règle 50 / 30 / 20</Text>
            <Text style={s.hint}>Repère classique : 50 % pour les besoins, 30 % pour les envies, 20 % pour l'épargne. Le trait vert marque la cible.</Text>
            {sum.rule.map((r) => (
              <View key={r.n} style={{ marginBottom: 16 }}>
                <View style={s.ruleLab}>
                  <Text style={s.ruleName}>{r.n}</Text>
                  <Text style={[s.ruleVal, r.good === true && s.ok, r.good === false && s.ko]}>{pct(r.p)} / {r.t} %</Text>
                </View>
                <View style={s.track}>
                  <View style={[s.trackFill, { width: `${Math.min(100, r.p)}%` }]} />
                  <View style={[s.target, { left: `${r.t}%` }]} />
                </View>
              </View>
            ))}
          </View>

          {/* Cagnotte loisirs */}
          <View style={s.section}>
            <Text style={s.h2}>Cagnotte loisirs</Text>
            <Text style={s.hint}>Mets de côté chaque mois pour tes projets plaisir (vacances, concerts, week-ends…) sans toucher à ton épargne.</Text>
            <View style={{ gap: 12 }}>
              {state.fun.length ? (
                state.fun.map((f, idx) => {
                  const pl = funPlan(f);
                  const isNew = idx === state.fun.length - 1 && !!f.n && !f.saved;
                  return (
                    <View key={f.id} style={s.funItem}>
                      <View style={s.row}>
                        <CatIcon cat={catOf('loisirs')} size={40} dark={dark} radius={10} />
                        <TextInput style={[s.input, { flex: 1 }]} value={f.n} onChangeText={(n) => update('fun', f.id, { n })} placeholder="Ex. Vacances" placeholderTextColor={p.mute} accessibilityLabel="Nom du projet" />
                        <DeleteBtn s={s} onPress={() => remove('fun', f.id)} />
                      </View>
                      <View style={s.funFields}>
                        <FunField s={s} p={p} label="Objectif" value={f.target} onChange={(target) => update('fun', f.id, { target })} autoFocus={isNew && !f.target} />
                        <FunField s={s} p={p} label="Déjà de côté" value={f.saved} onChange={(saved) => update('fun', f.id, { saved })} />
                        <FunField s={s} p={p} label="Dans (mois)" value={f.months} placeholder="1" int onChange={(months) => update('fun', f.id, { months })} />
                      </View>
                      <View style={[s.track, { height: 10 }]}>
                        <View style={[s.trackFill, { width: `${Math.min(100, pl.pct)}%`, backgroundColor: '#2bb673' }]} />
                      </View>
                      <Text style={s.funRes}>
                        {!pl.target ? (
                          'Indique combien coûte ce projet.'
                        ) : pl.done ? (
                          <><Text style={s.ok}>Objectif atteint</Text> : profite !</>
                        ) : (
                          <><Text style={s.strong}>{eur(pl.monthly)}</Text> par mois pour être prêt en {pl.when} <Text style={{ color: p.mute }}>({pct(pl.pct)} déjà de côté)</Text></>
                        )}
                      </Text>
                    </View>
                  );
                })
              ) : (
                <Empty s={s} text="Aucun projet pour l'instant. Choisis-en un ci-dessous." />
              )}
            </View>
            <View style={s.chips}>
              {[...FUN_PRESETS, ['Autre projet', '', '']].map(([n, target, months]) => (
                <Pressable key={n} onPress={() => addFun(n === 'Autre projet' ? '' : n, target, months)} style={({ pressed }) => [s.chip, pressed && { opacity: 0.6 }]} accessibilityRole="button" accessibilityLabel={`Ajouter ${n}`}>
                  <Text style={s.chipText}>+ {n}</Text>
                </Pressable>
              ))}
            </View>

            <View style={s.foodCard}>
              <Text style={s.foodCardLabel}>À mettre de côté pour tes loisirs</Text>
              <Text style={s.foodBig} adjustsFontSizeToFit numberOfLines={1}>{eur(sum.fun.monthly)}<Text style={s.foodSub}> /mois</Text></Text>
              <Text style={s.foodSub}>soit {eur(sum.fun.year)} par an{sum.rev ? ` · ${pct(sum.fun.revPct)} du revenu` : ''}</Text>
              <View style={{ marginTop: 12 }}>
                {[['Reste à vivre', sum.rest], ['− Épargne visée', sum.ep], ['− Cagnotte loisirs', sum.fun.monthly]].map(([l, v]) => (
                  <View key={l} style={s.legendRow}>
                    <Text style={s.legendText}>{l}</Text>
                    <Text style={s.legendVal}>{eur(v)}</Text>
                  </View>
                ))}
                <View style={[s.legendRow, { borderBottomWidth: 0 }]}>
                  <Text style={[s.legendText, { fontWeight: '700' }]}>Il te reste pour le quotidien</Text>
                  <Text style={[s.legendVal, sum.fun.left < 0 && { color: p.bad }]}>{eur(sum.fun.left)}</Text>
                </View>
              </View>
              {sum.fun.left < 0 && sum.rev > 0 && <Text style={[s.foodSub, { fontWeight: '700', marginTop: 8 }]}>Ça ne passe pas : repousse un projet de quelques mois ou baisse ton objectif d'épargne.</Text>}
            </View>
          </View>

          {/* Pistes */}
          <View style={s.section}>
            <Text style={s.h2}>Pistes pour économiser</Text>
            {sum.tips.map(([a, b]) => (
              <View key={a} style={s.tip}>
                <Text style={s.tipTitle}>{a}</Text>
                <Text style={s.tipText}>{b}</Text>
              </View>
            ))}
            <Text style={s.footer}>{status}</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {showFloat && (canUndo || canRedo) && (
        <View style={[s.float, { bottom: insets.bottom + 16 }]}>
          <ToolBtn s={s} p={p} icon={Undo2} label="Annuler" compact disabled={!canUndo} onPress={() => setHist(undo)} />
          <ToolBtn s={s} p={p} icon={Redo2} label="Rétablir" compact disabled={!canRedo} onPress={() => setHist(redo)} />
        </View>
      )}

      <CategoryPicker
        s={s}
        dark={dark}
        visible={pickerFor !== null}
        current={state.charges.find((c) => c.id === pickerFor)?.cat}
        onPick={(cat) => {
          update('charges', pickerFor, { cat });
          setPickerFor(null);
        }}
        onClose={() => setPickerFor(null)}
        bottom={insets.bottom}
      />
    </SafeAreaView>
  );
}

function Kpi({ s, label, value }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={s.kpLabel}>{label}</Text>
      <Text style={s.kpVal} adjustsFontSizeToFit numberOfLines={1}>{value}</Text>
    </View>
  );
}

function Section({ s, title, hint, children }) {
  return (
    <View style={s.section}>
      <Text style={s.h2}>{title}</Text>
      <Text style={s.hint}>{hint}</Text>
      <View style={{ gap: 8 }}>{children}</View>
    </View>
  );
}

function AmountInput({ s, p, value, onChange, autoFocus }) {
  return (
    <TextInput
      autoFocus={autoFocus}
      style={[s.input, s.amount]}
      value={value}
      onChangeText={(t) => onChange(t.replace(/[^0-9.,]/g, ''))}
      placeholder="0 €"
      placeholderTextColor={p.mute}
      keyboardType="decimal-pad"
      accessibilityLabel="Montant en euros"
    />
  );
}

function ToolBtn({ s, p, icon: Icon, label, onPress, disabled, danger, compact }) {
  const color = danger ? '#fff' : p.fink;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      hitSlop={4}
      style={({ pressed }) => [s.tb, compact && s.tbCompact, danger && s.tbDanger, disabled && { opacity: 0.35 }, pressed && { opacity: 0.6 }]}
    >
      <Icon size={18} color={color} strokeWidth={2.4} />
      {!compact && <Text style={[s.tbText, { color }]}>{label}</Text>}
    </Pressable>
  );
}

function FunField({ s, p, label, value, onChange, placeholder = '0 €', int, autoFocus }) {
  return (
    <View style={{ flex: 1, gap: 4 }}>
      <Text style={s.funLabel}>{label}</Text>
      <TextInput
        autoFocus={autoFocus}
        style={[s.input, { textAlign: 'right', fontVariant: ['tabular-nums'] }]}
        value={value}
        onChangeText={(t) => onChange(int ? t.replace(/[^0-9]/g, '').slice(0, 3) : t.replace(/[^0-9.,]/g, ''))}
        placeholder={placeholder}
        placeholderTextColor={p.mute}
        keyboardType={int ? 'number-pad' : 'decimal-pad'}
        accessibilityLabel={label}
      />
    </View>
  );
}

function Seg({ s, value, onChange, options, label, small }) {
  return (
    <View style={s.seg} accessibilityRole="radiogroup" accessibilityLabel={label}>
      {options.map(([v, t]) => (
        <Pressable key={v} onPress={() => onChange(v)} style={[s.segBtn, small && { minHeight: 32 }, value === v && s.segOn]} accessibilityRole="radio" accessibilityState={{ selected: value === v }}>
          <Text style={[s.segText, value === v && s.segTextOn]}>{t}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function DeleteBtn({ s, onPress }) {
  return (
    <Pressable style={s.x} onPress={onPress} accessibilityRole="button" accessibilityLabel="Supprimer" hitSlop={4}>
      <Text style={s.xText}>×</Text>
    </Pressable>
  );
}

function Btn({ s, label, onPress, ghost, accessibilityLabel }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || label}
      style={({ pressed }) => [s.btn, ghost && s.btnGhost, pressed && { opacity: 0.6 }]}
    >
      <Text style={[s.btnText, ghost && s.btnGhostText]}>{label}</Text>
    </Pressable>
  );
}

function Empty({ s, text }) {
  return <Text style={s.empty}>{text}</Text>;
}

function Total({ s, label, value }) {
  return (
    <View style={s.tot}>
      <Text style={s.totText}>{label}</Text>
      <Text style={s.totText}>{value}</Text>
    </View>
  );
}

function CategoryPicker({ s, dark, visible, current, onPick, onClose, bottom }) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={s.backdrop} onPress={onClose} accessibilityLabel="Fermer" />
      <View style={[s.sheet, { paddingBottom: bottom + 16 }]}>
        <View style={s.grabber} />
        <Text style={[s.h2, { marginBottom: 8 }]}>Catégorie</Text>
        {CHARGE_CATS.map((c) => (
          <Pressable key={c.id} style={({ pressed }) => [s.sheetRow, pressed && { opacity: 0.6 }]} onPress={() => onPick(c.id)} accessibilityRole="button" accessibilityState={{ selected: c.id === current }}>
            <CatIcon cat={c} size={30} dark={dark} />
            <Text style={[s.sheetText, c.id === current && { fontWeight: '700' }]}>{c.n}</Text>
            <Text style={s.sheetTag}>{c.t === 'besoin' ? 'Besoin' : 'Envie'}</Text>
            {c.id === current && <Text style={s.sheetCheck}>✓</Text>}
          </Pressable>
        ))}
      </View>
    </Modal>
  );
}

const makeStyles = (p) =>
  StyleSheet.create({
    root: { flex: 1 },
    hero: { backgroundColor: p.field, paddingHorizontal: 20, paddingTop: 20, paddingBottom: 28, borderBottomWidth: 1.5, borderBottomColor: p.line },
    heroTitle: { color: p.fink, fontSize: 15, fontWeight: '600', marginBottom: 18 },
    heroLabel: { color: p.fink, fontSize: 14 },
    big: { color: p.fink, fontSize: 64, fontWeight: '800', letterSpacing: -1.5, fontVariant: ['tabular-nums'] },
    sub: { color: p.fink, fontSize: 21, fontWeight: '600', marginTop: 4, fontVariant: ['tabular-nums'] },
    verdict: { color: p.fink, fontSize: 16, lineHeight: 24, marginTop: 14 },
    kp: { flexDirection: 'row', gap: 10, marginTop: 24, marginBottom: 18 },
    kpLabel: { color: p.fink, fontSize: 13 },
    kpVal: { color: p.fink, fontSize: 19, fontWeight: '700', fontVariant: ['tabular-nums'] },
    barTitle: { color: p.fink, fontSize: 14, fontWeight: '600' },
    bar: { flexDirection: 'row', height: 22, borderRadius: 6, overflow: 'hidden', backgroundColor: p.fink + '1f', marginTop: 6, marginBottom: 14 },
    legendRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: p.fink + '2e' },
    legendName: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
    legendText: { color: p.fink, fontSize: 14, flexShrink: 1 },
    legendVal: { color: p.fink, fontSize: 14, fontWeight: '600', fontVariant: ['tabular-nums'] },
    sw: { width: 11, height: 11, borderRadius: 3, marginRight: 8 },

    section: { paddingHorizontal: 20, paddingVertical: 28, backgroundColor: p.bg },
    soft: { paddingHorizontal: 20, paddingVertical: 28, backgroundColor: p.soft, borderTopWidth: 1.5, borderBottomWidth: 1.5, borderColor: p.line },
    h2: { color: p.ink, fontSize: 24, fontWeight: '700', letterSpacing: -0.3, marginBottom: 6 },
    hint: { color: p.mute, fontSize: 14, lineHeight: 20, marginBottom: 14 },

    row: { flexDirection: 'row', gap: 8, alignItems: 'center' },
    input: { minHeight: 46, paddingHorizontal: 12, borderWidth: 1.5, borderColor: p.line, borderRadius: 10, backgroundColor: p.bg, color: p.ink, fontSize: 16 },
    amount: { width: 92, textAlign: 'right', fontVariant: ['tabular-nums'] },
    x: { width: 44, height: 46, borderRadius: 10, borderWidth: 1.5, borderColor: p.line, alignItems: 'center', justifyContent: 'center' },
    xText: { color: p.mute, fontSize: 22, lineHeight: 24 },
    chargeCard: { gap: 6, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: p.line },
    catBtn: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', marginLeft: 48, minHeight: 36, paddingHorizontal: 12, borderRadius: 18, backgroundColor: p.soft, borderWidth: 1, borderColor: p.line },
    catText: { color: p.ink, fontSize: 14 },
    chev: { color: p.mute, fontSize: 12, marginLeft: 6 },

    actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 },
    btn: { minHeight: 44, paddingHorizontal: 16, borderRadius: 10, borderWidth: 1.5, borderColor: p.ink, backgroundColor: p.ink, alignItems: 'center', justifyContent: 'center' },
    btnGhost: { backgroundColor: 'transparent' },
    btnText: { color: p.bg, fontSize: 16, fontWeight: '600' },
    btnGhostText: { color: p.ink },
    empty: { color: p.mute, fontSize: 15, padding: 14, borderWidth: 1.5, borderStyle: 'dashed', borderColor: p.line, borderRadius: 10 },
    tot: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8, paddingTop: 12, borderTopWidth: 2, borderTopColor: p.ink },
    totText: { color: p.ink, fontSize: 16, fontWeight: '700', fontVariant: ['tabular-nums'] },

    stepper: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    stepVal: { color: p.ink, fontSize: 32, fontWeight: '700', minWidth: 90, textAlign: 'center', fontVariant: ['tabular-nums'] },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
    chip: { minHeight: 36, paddingHorizontal: 14, borderRadius: 18, borderWidth: 1.5, borderColor: p.line, justifyContent: 'center' },
    chipOn: { backgroundColor: p.ink, borderColor: p.ink },
    chipText: { color: p.ink, fontSize: 14, fontWeight: '600' },
    chipTextOn: { color: p.bg },
    res: { color: p.ink, fontSize: 16, lineHeight: 25, marginTop: 16 },
    strong: { fontWeight: '700', fontSize: 18 },
    ok: { color: p.ok, fontWeight: '700' },
    ko: { color: p.bad, fontWeight: '700' },
    ruleLab: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, marginBottom: 6 },
    ruleName: { color: p.ink, fontSize: 14, flexShrink: 1 },
    ruleVal: { color: p.ink, fontSize: 14, fontVariant: ['tabular-nums'] },
    track: { height: 12, borderRadius: 6, backgroundColor: p.line, overflow: 'visible' },
    trackFill: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 6, backgroundColor: p.ink },
    target: { position: 'absolute', top: -3, bottom: -3, width: 3, marginLeft: -1.5, backgroundColor: '#2bb673' },

    tip: { borderWidth: 1.5, borderColor: p.line, borderRadius: 12, padding: 16, marginTop: 12 },
    tipTitle: { color: p.ink, fontSize: 16, fontWeight: '600', marginBottom: 4 },
    tipText: { color: p.mute, fontSize: 15, lineHeight: 22 },
    footer: { color: p.mute, fontSize: 13, marginTop: 24 },

    foodSection: { borderTopWidth: 1.5, borderTopColor: p.line },
    foodHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 8 },
    seg: { flexDirection: 'row', alignSelf: 'flex-start', borderWidth: 1.5, borderColor: p.line, borderRadius: 12, padding: 3, gap: 3 },
    segBtn: { minHeight: 36, paddingHorizontal: 12, borderRadius: 9, justifyContent: 'center' },
    segOn: { backgroundColor: p.ink },
    segText: { color: p.mute, fontSize: 14, fontWeight: '600' },
    segTextOn: { color: p.bg },
    foodCard: { marginTop: 20, backgroundColor: p.field, borderRadius: 16, borderWidth: 1.5, borderColor: p.line, padding: 18 },
    foodCardLabel: { color: p.fink, fontSize: 14, fontWeight: '600' },
    foodBig: { color: p.fink, fontSize: 44, fontWeight: '800', letterSpacing: -1, marginTop: 2, fontVariant: ['tabular-nums'] },
    foodSub: { color: p.fink, fontSize: 15, marginTop: 2, fontVariant: ['tabular-nums'] },

    toolbar: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: -6, marginBottom: 18 },
    tb: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 38, paddingHorizontal: 12, borderRadius: 19, borderWidth: 1.5, borderColor: p.fink + '59' },
    tbCompact: { width: 44, height: 44, paddingHorizontal: 0, justifyContent: 'center', borderRadius: 22 },
    tbDanger: { backgroundColor: p.bad, borderColor: p.bad },
    tbText: { fontSize: 14, fontWeight: '600' },
    float: { position: 'absolute', right: 16, flexDirection: 'row', gap: 6, padding: 5, borderRadius: 27, backgroundColor: p.field, borderWidth: 1.5, borderColor: p.ink, shadowColor: p.ink, shadowOffset: { width: 3, height: 3 }, shadowOpacity: 1, shadowRadius: 0 },
    funItem: { borderWidth: 1.5, borderColor: p.line, borderRadius: 14, padding: 12, gap: 10 },
    funFields: { flexDirection: 'row', gap: 8 },
    funLabel: { color: p.mute, fontSize: 12, fontWeight: '600' },
    funRes: { color: p.ink, fontSize: 15, lineHeight: 22 },

    backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
    sheet: { backgroundColor: p.bg, borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingHorizontal: 20, paddingTop: 10 },
    grabber: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: p.line, marginBottom: 12 },
    sheetRow: { flexDirection: 'row', alignItems: 'center', minHeight: 48, borderBottomWidth: 1, borderBottomColor: p.line },
    sheetText: { color: p.ink, fontSize: 16, flex: 1, marginLeft: 12 },
    sheetTag: { color: p.mute, fontSize: 13, marginRight: 10 },
    sheetCheck: { color: p.ink, fontSize: 18, fontWeight: '700' },
  });
