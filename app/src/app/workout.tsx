import { useKeepAwake } from 'expo-keep-awake';
import { router } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AppState, BackHandler, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { exerciseById } from '../data/exercises';
import { NUMBERS } from '../data/phrases';
import { prescribe, readinessFactor } from '../engine/coach';
import { alternatives, completed } from '../engine/program';
import { MUSCLE_NAME } from '../engine/rules';
import { Effort, ExerciseLog, PlanItem, Readiness, SetLog } from '../engine/types';
import { clock, num } from '../lib/uz';
import { blocked, finishWorkout, get, set as save, swapExercise, useApp, useProgram } from '../store';
import { BackBtn, Btn, C, Card, Chip, Meter, Note, Row, Screen, Stepper, T, Wrap } from '../ui';
import { Viewer } from '../viewer/Viewer';
import { say, sayAlways, stopVoice } from '../voice';

/** Manken bu mashqlarda tomonni har takrorda almashtiradi */
const ALTERNATING = ['bird_dog', 'dead_bug', 'lunge', 'standing_leg_curl', 'single_leg_bridge', 'standing_kickback'];
type Stage = 'check' | 'sick' | 'warmup' | 'set' | 'rest' | 'rate' | 'done';
/** Vaqt soatga qarab hisoblanadi: ekran o'chib qolsa ham dam vaqti to'g'ri o'tadi. */
function useCountdown(end: number | null, onSec: (left: number) => void) {
  const [left, setLeft] = useState(0), cb = useRef(onSec), last = useRef(-1); cb.current = onSec;
  useEffect(() => {
    if (end === null) return; last.current = -1;
    const f = () => { const l = Math.max(0, Math.ceil((end - Date.now()) / 1000)); if (l !== last.current) { last.current = l; setLeft(l); cb.current(l); } };
    f(); const t = setInterval(f, 200), s = AppState.addEventListener('change', f); return () => { clearInterval(t); s.remove(); };
  }, [end]);
  return left;
}

export default function Workout() {
  useKeepAwake();
  const { profile, logs, draft, settings } = useApp(), g = useProgram(), insets = useSafeAreaInsets();
  const [stage, setStage] = useState<Stage>(draft ? 'set' : 'check'), [ready, setReady] = useState<Readiness>(draft?.readiness ?? { sleep: 2, energy: 2, soreness: 2, sick: false });
  const [pos, setPos] = useState(draft?.pos ?? 0), [warm, setWarm] = useState(0), [items, setItems] = useState<ExerciseLog[]>(draft?.items ?? []);
  // Boshlangan mashg'ulot tarkibi qotirib qo'yiladi: reja o'zgarsa ham ro'yxat siljimaydi
  const [order, setOrder] = useState<string[]>(draft?.order ?? []), [sets, setSets] = useState<SetLog[]>([]), [end, setEnd] = useState<number | null>(null), [restTotal, setRestTotal] = useState(1);
  const [weight, setWeight] = useState(0), [reps, setReps] = useState(0), [swap, setSwap] = useState(false), [quit, setQuit] = useState(false), [counting, setCounting] = useState(false), [restart, setRestart] = useState(0);
  const started = useRef(draft?.startedAt ?? new Date().toISOString()), saved = useRef(false), total = useRef(0), half = useRef(false);
  const index = draft?.sessionIndex ?? completed(logs) % (g?.sessions.length ?? 1), session = g?.sessions[index];
  useEffect(() => stopVoice, []);
  useEffect(() => { // telefonning «orqaga» tugmasi mashg'ulotni tasodifan yopmasin
    const s = BackHandler.addEventListener('hardwareBackPress', () => { if (['check', 'sick', 'done'].includes(stage)) return false; if (swap) setSwap(false); else setQuit((q) => !q); return true; }); return () => s.remove();
  }, [stage, swap]);

  const plan: PlanItem[] = useMemo(() => {
    if (!session || !order.length) return session?.items ?? [];
    return order.map((id, k) => { const same = session.items.find((x) => x.exercise.id === id), e = exerciseById(id)!, b = same ?? session.items.find((x) => x.exercise.muscle === e.muscle) ?? session.items[Math.min(k, session.items.length - 1)];
      return same ?? { ...b, exercise: e, range: e.hold && !b.exercise.hold ? { min: 15, max: 25 } : !e.hold && b.exercise.hold ? { min: 10, max: 15 } : b.range, warnings: [] }; });
  }, [order, session]);
  const item = plan[pos], e = item?.exercise, rx = useMemo(() => (profile && item && g ? prescribe(item, profile, logs, g.week, ready) : null), [item, ready, logs]);

  useEffect(() => { if (rx) { setWeight(sets.length ? sets[sets.length - 1].weight : rx.weight); setReps(rx.reps); } }, [e?.id, rx, sets.length]);
  // Kechiktirilgan amal (tayyorlanish, tomon almashtirish) boshqa set yoki mashqqa o'tib ketmasin
  const delay = useRef<ReturnType<typeof setTimeout> | undefined>(undefined), armed = useRef(false), later = (f: () => void, ms: number) => { clearTimeout(delay.current); delay.current = setTimeout(f, ms); };
  useEffect(() => { setCounting(false); armed.current = false; half.current = false; return () => clearTimeout(delay.current); }, [stage, e?.id, sets.length, swap, quit]);
  const w = g && session?.warmup[warm];
  useEffect(() => { if (stage === 'warmup') { setEnd(Date.now() + 45000); total.current = 45; if (warm > 0 && w) say(w.id); } }, [stage, warm]);

  const left = useCountdown(end, (l) => {
    if (stage === 'warmup' && l === 0) nextWarm();
    if (stage === 'rest') { if (l === 10 && restTotal > 20) say('p_rest_10'); if (l === 0) { say('p_rest_end'); setEnd(null); setStage('set'); } }
    if (stage === 'set' && e?.hold && l === Math.round(total.current / 2) && total.current >= 20) say('p_hold_half');
    if (stage === 'set' && e?.hold && l === 0) { setEnd(null); if (e.perSide && !half.current) { half.current = true; say('p_other_side'); later(hold, 3500); } else completeSet(reps); }
  });
  if (!profile || !g || !session) return null;
  const persist = (o: string[], it: ExerciseLog[], p: number) => save({ draft: { sessionIndex: index, startedAt: started.current, readiness: ready, items: it, pos: p, order: o } });

  function begin() { if (!readinessFactor(ready)) return setStage('sick'); setOrder(session!.items.map((x) => x.exercise.id)); say('p_warmup', session!.warmup[0]?.id ?? ''); setStage(session!.warmup.length ? 'warmup' : 'set'); if (!session!.warmup.length) toMain(); }
  function toMain() { const o = session!.items.map((x) => x.exercise.id); setEnd(null); setStage('set'); persist(o, [], 0); say('p_main', o[0]); }
  function nextWarm() { if (warm + 1 < session!.warmup.length) setWarm(warm + 1); else toMain(); }
  function hold() { total.current = reps; setEnd(Date.now() + reps * 1000); }
  function startSet() { half.current = false; if (e!.hold) { say('p_ready'); later(hold, settings.voice ? 5200 : 1500); setCounting(true); return; } setCounting(true); go(settings.voice ? 5000 : 300); say('p_ready'); }
  function go(ms: number) { armed.current = false; later(() => { armed.current = true; setRestart((x) => x + 1); }, ms); }
  function onRep(n: number) {
    if (!armed.current || e!.hold) return; const both = ALTERNATING.includes(e!.id), k = both ? n / 2 : n; if (k % 1 || k > reps) return;
    if (settings.count && k <= NUMBERS.length) say(`n_${k}`);
    if (k === reps) { armed.current = false; if (e!.perSide && !both && !half.current) { half.current = true; later(() => { say('p_other_side'); go(3500); }, 900); } }
  }
  function completeSet(r: number) {
    const s = [...sets, { reps: r, weight }]; setSets(s); setEnd(null);
    if (s.length >= rx!.sets) { stopVoice(); say('p_set_done'); return setStage('rate'); }
    say(...(s.length === rx!.sets - 1 ? ['p_set_done', 'p_last_set'] : ['p_set_done'])); setRestTotal(rx!.restSec); setEnd(Date.now() + rx!.restSec * 1000); setStage('rest');
  }
  function rate(effort: Effort, pain: boolean) {
    const it = [...items, { exId: e!.id, sets, effort, pain }]; setItems(it); setSets([]); if (pain) say('p_pain');
    if (pos + 1 < plan.length) { persist(order, it, pos + 1); setPos(pos + 1); setStage('set'); if (!pain) say('p_next', plan[pos + 1].exercise.id); } else finish(it);
  }
  function finish(it: ExerciseLog[]) {
    if (saved.current) return; saved.current = true; setEnd(null); const now = new Date(), min = Math.max(1, Math.min(180, Math.round((+now - +new Date(started.current)) / 60000)));
    setItems(it); if (it.some((x) => x.sets.length)) { finishWorkout({ id: started.current, date: now.toISOString(), sessionIndex: index, name: session!.name, minutes: min, items: it, ...(it.filter((x) => x.sets.length).length < plan.length / 2 ? { partial: true } : {}) }); say('p_finish'); } else save({ draft: null });
    setStage('done');
  }
  function replace(id: string) { const old = e!.id, o = order.map((x, k) => (k === pos ? id : x)); swapExercise(old, id); setOrder(o); setSets([]); persist(o, items, pos); setSwap(false); setEnd(null); setStage('set'); say(id); }
  const leave = () => { stopVoice(); router.canGoBack() ? router.back() : router.replace('/'); };

  if (stage !== 'done' && blocked(profile)) return <Screen title="Shifokor ruxsati kerak" back={leave}><Note kind="warn">Belgilagan holatingiz sababli avval shifokordan ruxsat oling, keyin «Men» bo'limida tasdiqlang.</Note></Screen>;
  if (stage === 'check') { const q = (t: string, k: 'sleep' | 'energy' | 'soreness', o: string[]) => <Card><T w="b">{t}</T><Wrap>{o.map((l, n) => <Chip key={l} label={l} on={ready[k] === n + 1} onPress={() => setReady({ ...ready, [k]: (n + 1) as 1 | 2 | 3 })} />)}</Wrap></Card>;
    const rf = readinessFactor(ready); return <Screen title="Bugun qandaysiz?" sub="Shunga qarab yukni moslayman." back={leave} footer={<Btn title="Isinishni boshlash" onPress={begin} />}>
      {q('Uyqu', 'sleep', ['Yomon', "O'rtacha", 'Yaxshi'])}{q('Kuch-quvvat', 'energy', ['Holsiz', "O'rtacha", 'Tetik'])}{q("Mushak og'rig'i", 'soreness', ['Kuchli', 'Biroz', "Yo'q"])}
      <Card><T w="b">Isitma, ko'krak og'rig'i yoki bosh aylanishi bormi?</T><Wrap><Chip label="Yo'q" on={!ready.sick} onPress={() => setReady({ ...ready, sick: false })} /><Chip label="Ha" on={ready.sick} onPress={() => setReady({ ...ready, sick: true })} /></Wrap></Card>{rf?.text ? <Note>{rf.text}</Note> : null}</Screen>; }
  if (stage === 'sick') return <Screen title="Bugun mashq qilmaymiz" back={leave} footer={<Btn title="Tushunarli" onPress={leave} />}><Note kind="danger" title="Ko'krak og'rig'i, nafas qisilishi yoki hushdan ketish bo'lsa">Darhol 103 ga qo'ng'iroq qiling.</Note><T>Isitma yoki shamollashda dam oling va suv iching. Belgilar o'tganidan bir-ikki kun keyin yengil boshlang. Reja sizni kutib turadi.</T></Screen>;
  if (stage === 'done') { const vol = items.flatMap((x) => x.sets).reduce((s, x) => s + x.reps * x.weight, 0), n = items.reduce((s, x) => s + x.sets.length, 0); return <Screen title={n ? 'Barakalla!' : "Mashg'ulot to'xtatildi"} footer={<Btn title="Bosh sahifa" onPress={leave} />}>
    {n > 0 && <><Card><Row title="Bajarilgan setlar" right={String(n)} />{vol > 0 && <Row title="Jami ko'tarilgan yuk" right={`${Math.round(vol)} kg`} />}</Card>
      {items.some((x) => x.pain) && <Note kind="warn" title="Og'riq belgilandi">Bu mashqlar ikki hafta rejadan chiqarildi. Og'riq uch kundan ortiq davom etsa, shifokorga ko'rining.</Note>}<Note title="Endi tiklanish">Ikki soat ichida oqsilli ovqat yeng, suv iching va 7–9 soat uxlang. Ertasiga yengil mushak og'rig'i bo'lishi odatiy.</Note></>}</Screen>; }

  const warmup = stage === 'warmup', cur = warmup ? w! : e!, alts = swap ? alternatives(e!, profile, logs).filter((a) => !order.includes(a.id)).slice(0, 5) : [], unit = e?.hold ? 'soniya' : 'takror';
  return <View style={{ flex: 1, backgroundColor: C.stage, paddingTop: insets.top + 8 }}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16 }}><BackBtn dark onPress={() => setQuit(true)} /><View style={{ flex: 1, gap: 6 }}><T size="xs" w="m" color={C.stageSub}>{warmup ? `Isinish: ${warm + 1} / ${session.warmup.length}` : `Mashq: ${pos + 1} / ${plan.length}`}</T><Meter track="rgba(255,255,255,.15)" color="#5CC4A6" pct={warmup ? 0 : ((pos + sets.length / Math.max(1, rx?.sets ?? 1)) / plan.length) * 100} /></View><Btn kind="stage" style={{ minHeight: 44, paddingVertical: 8, paddingHorizontal: 12 }} icon="sound" title="Tinglash" onPress={() => sayAlways(cur.id)} /></View>
    <Viewer label={`${cur.name} mashqining 3D ko'rinishi`} style={{ flex: 1, minHeight: 170 }} restartKey={restart} scene={{ cmd: 'show', id: cur.id, primary: [cur.muscle], secondary: cur.secondary }}
      onRep={onRep} />
    <ScrollView style={{ flexGrow: 0, maxHeight: '58%', backgroundColor: C.bg, borderTopLeftRadius: 26, borderTopRightRadius: 26 }} contentContainerStyle={{ padding: 18, paddingBottom: insets.bottom + 18, gap: 12 }}>
      {quit ? <><T size="lg" w="b">Mashg'ulotni tugatasizmi?</T><T color={C.sub}>Bajarilgan mashqlar saqlanadi. Davom ettirmoqchi bo'lsangiz, bugunning o'zida qaytishingiz mumkin.</T><Btn title="Davom etaman" onPress={() => setQuit(false)} /><Btn kind="soft" title="Keyinroq qaytaman" onPress={leave} /><Btn kind="danger" title="Tugatish" onPress={() => { setQuit(false); finish(sets.length ? [...items, { exId: e!.id, sets, effort: 2, pain: false }] : items); }} /></>
        : swap ? <><T size="lg" w="b">Qaysi biriga almashtiramiz?</T><Card>{alts.length ? alts.map((a) => <Row key={a.id} title={a.name} sub={a.level === 2 ? "O'rtacha" : 'Oson'} onPress={() => replace(a.id)} />) : <T color={C.sub}>Sizga mos boshqa mashq yo'q. O'tkazib yuborishingiz mumkin.</T>}</Card><Btn kind="line" title="O'tkazib yuborish" onPress={() => { setSwap(false); rateSkip(); }} /><Btn kind="soft" title="Orqaga" onPress={() => setSwap(false)} /></>
          : warmup ? <><T size="lg" w="b">{cur.name}</T><T size="huge" w="x" center color={C.green}>{clock(left)}</T><T color={C.sub} center>{cur.steps[0]}</T><Btn title="Keyingisi" onPress={nextWarm} /><Btn kind="line" title="Isinib bo'ldim" onPress={toMain} /></>
            : stage === 'rest' ? <><T center w="b" color={C.sub}>Dam oling</T><T size="huge" w="x" center color={C.green}>{clock(left)}</T><Meter pct={(left / restTotal) * 100} /><T center color={C.sub}>{`Keyingi: ${sets.length + 1}-set, ${reps} ${unit}${weight ? `, ${num(weight)} kg` : ''}`}</T><View style={{ flexDirection: 'row', gap: 10 }}><Btn style={{ flex: 1 }} kind="soft" title="+30 soniya" onPress={() => { setEnd((x) => (x ?? Date.now()) + 30000); setRestTotal((x) => x + 30); }} /><Btn style={{ flex: 1 }} title="Tayyorman" onPress={() => { stopVoice(); setEnd(null); setStage('set'); }} /></View></>
              : stage === 'rate' ? <Rate onDone={rate} name={cur.name} />
                : <><View><T size="xl" w="x">{cur.name}</T><T color={C.sub}><T w="s" color={C.red}>{MUSCLE_NAME[cur.muscle]}</T>{`. ${sets.length + 1}-set, jami ${rx!.sets}${e!.perSide ? ', har tomonga' : ''}`}</T></View>
                  {item.warnings.map((x) => <Note key={x} kind="warn">{x}</Note>)}
                  {end !== null ? <><T size="huge" w="x" center color={C.green}>{clock(left)}</T><Btn title="Tugatdim" onPress={() => completeSet(Math.max(1, reps - left))} /></>
                    : <><View style={{ flexDirection: 'row', gap: 18 }}>{e!.load && <Stepper value={weight} onChange={setWeight} step={e!.load.step} unit={e!.load.pair ? "kg, bir qo'lda" : 'kg'} max={400} />}<Stepper value={reps} onChange={setReps} step={e!.hold ? 5 : 1} min={e!.hold ? 5 : 1} max={e!.hold ? 180 : 50} unit={unit} /></View>
                      {!sets.length && <T size="sm" color={C.sub}>{rx!.note}</T>}
                      {counting ? <Btn icon="check" title={e!.hold ? 'Tayyorlaning…' : 'Set tugadi'} disabled={e!.hold} onPress={() => completeSet(reps)} /> : <><Btn icon="play" title="Setni boshlash" onPress={startSet} />{!e!.hold && <Btn kind="soft" icon="check" title="Set tugadi" onPress={() => completeSet(reps)} />}</>}
                      <Btn kind="line" icon="swap" title="Almashtirish" onPress={() => setSwap(true)} /></>}</>}
    </ScrollView></View>;
  function rateSkip() { const it = sets.length ? [...items, { exId: e!.id, sets, effort: 2 as Effort, pain: false }] : items; setSets([]); if (pos + 1 < plan.length) { setItems(it); persist(order, it, pos + 1); setPos(pos + 1); setStage('set'); say('p_next', plan[pos + 1].exercise.id); } else finish(it); }
}
function Rate({ onDone, name }: { onDone: (e: Effort, pain: boolean) => void; name: string }) {
  const [pain, setPain] = useState(false);
  return <><View><T size="lg" w="b">{name}</T><T color={C.sub}>Oxirgi setda yana nechta qila olardingiz?</T></View><Row title="Bo'g'imda yoki belda og'riq bo'ldi" right={<Chip label={pain ? 'Ha' : "Yo'q"} on={pain} onPress={() => setPain(!pain)} />} />{pain && <Note kind="warn">Bu mashq ikki hafta rejadan chiqadi, o'rniga boshqasi qo'yiladi.</Note>}
    <Btn kind="soft" title="4 yoki ko'proq: oson" onPress={() => onDone(1, pain)} /><Btn title="1–3 ta: ayni o'zi" onPress={() => onDone(2, pain)} /><Btn kind="line" title="Umuman qila olmasdim: og'ir" onPress={() => onDone(3, pain)} /></>;
}
