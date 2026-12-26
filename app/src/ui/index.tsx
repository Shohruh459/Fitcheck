import * as Haptics from 'expo-haptics';
import React from 'react';
import { Platform, Pressable, ScrollView, StyleProp, StyleSheet, Text, TextInput, TextProps, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { num, uz } from '../lib/uz';

export const C = { bg: '#EDF1EF', card: '#FFFFFF', ink: '#10241F', sub: '#50635D', line: '#D5DEDA', stage: '#12302A', stageSub: '#A9C4BB', green: '#0B6E5A', greenSoft: '#DCECE6', red: '#C81F35', redSoft: '#FBE6E8', amber: '#8A5A00', amberSoft: '#FBF0D9' };
const W = { r: 'Onest_400Regular', m: 'Onest_500Medium', s: 'Onest_600SemiBold', b: 'Onest_700Bold', x: 'Onest_800ExtraBold' } as const;
const SIZE = { xs: [13, 18], sm: [14.5, 21], md: [16, 24], lg: [19, 26], xl: [25, 31], xxl: [34, 40], huge: [64, 70] } as const;
const fix = (c: React.ReactNode): React.ReactNode => (typeof c === 'string' ? uz(c) : Array.isArray(c) ? c.map(fix) : c);

export function T({ size = 'md', w = 'r', color = C.ink, center, style, children, ...rest }: TextProps & { size?: keyof typeof SIZE; w?: keyof typeof W; color?: string; center?: boolean }) {
  return <Text maxFontSizeMultiplier={1.35} {...rest} style={[{ fontFamily: W[w], fontSize: SIZE[size][0], lineHeight: SIZE[size][1], color, fontVariant: ['tabular-nums'] }, center && { textAlign: 'center' }, style]}>{fix(children)}</Text>;
}
export const tap = () => { if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {}); };

export function Btn({ title, onPress, kind = 'main', disabled, icon, style }: { title: string; onPress: () => void; kind?: 'main' | 'soft' | 'line' | 'danger' | 'stage'; disabled?: boolean; icon?: IconName; style?: StyleProp<ViewStyle> }) {
  const bg = { main: C.green, soft: C.greenSoft, line: 'transparent', danger: C.redSoft, stage: 'rgba(255,255,255,0.12)' }[kind], fg = { main: '#fff', soft: C.green, line: C.ink, danger: C.red, stage: '#fff' }[kind];
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={() => { tap(); onPress(); }}
    style={({ pressed }) => [{ minHeight: 52, borderRadius: 14, paddingHorizontal: 18, paddingVertical: 13, backgroundColor: bg, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: disabled ? 0.4 : pressed ? 0.8 : 1 }, kind === 'line' && { borderWidth: 1.5, borderColor: C.line }, style]}>
    {icon && <Icon name={icon} color={fg} size={20} />}<T w="s" color={fg} center style={{ flexShrink: 1 }}>{title}</T></Pressable>;
}
export function Chip({ label, on, onPress, sub }: { label: string; on: boolean; onPress: () => void; sub?: string }) {
  return <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => { tap(); onPress(); }} style={{ minHeight: 46, justifyContent: 'center', borderRadius: 12, paddingHorizontal: 15, paddingVertical: 10, backgroundColor: on ? C.green : C.card, borderWidth: 1.5, borderColor: on ? C.green : C.line }}>
    <T size="sm" w="s" color={on ? '#fff' : C.ink}>{label}</T>{sub ? <T size="xs" color={on ? '#D3EBE3' : C.sub}>{sub}</T> : null}</Pressable>;
}
export const Wrap = ({ children, gap = 8 }: { children: React.ReactNode; gap?: number }) => <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>{children}</View>;
export const Card = ({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) => <View style={[{ backgroundColor: C.card, borderRadius: 18, padding: 16, gap: 10 }, style]}>{children}</View>;
export function Note({ kind = 'info', title, children }: { kind?: 'info' | 'warn' | 'danger'; title?: string; children: React.ReactNode }) {
  const [bg, fg] = { info: [C.greenSoft, C.green], warn: [C.amberSoft, C.amber], danger: [C.redSoft, C.red] }[kind];
  return <View style={{ backgroundColor: bg, borderRadius: 14, padding: 14, gap: 3 }}>{title && <T size="sm" w="b" color={fg}>{title}</T>}<T size="sm" color={C.ink}>{children}</T></View>;
}
export const H = ({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) => <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 10 }}><T size="lg" w="b" accessibilityRole="header">{children}</T>{right}</View>;

export function Row({ title, sub, right, onPress, left }: { title: string; sub?: string; right?: React.ReactNode; onPress?: () => void; left?: React.ReactNode }) {
  return <Pressable disabled={!onPress} accessibilityRole={onPress ? 'button' : undefined} onPress={() => { tap(); onPress?.(); }} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, paddingVertical: 8, opacity: pressed ? 0.6 : 1 })}>
    {left}<View style={{ flex: 1 }}><T w="s">{title}</T>{sub ? <T size="sm" color={C.sub}>{sub}</T> : null}</View>{typeof right === 'string' ? <T size="sm" w="s" color={C.sub}>{right}</T> : right}{onPress && !right ? <Icon name="next" color={C.sub} size={18} /> : null}</Pressable>;
}
export const Line = () => <View style={{ height: StyleSheet.hairlineWidth * 2, backgroundColor: C.line }} />;

export function Stepper({ value, onChange, step, min = 0, max = 999, unit, dark }: { value: number; onChange: (n: number) => void; step: number; min?: number; max?: number; unit: string; dark?: boolean }) {
  const go = (d: number) => { tap(); onChange(Math.round(Math.min(max, Math.max(min, value + d)) * 100) / 100); };
  const b = (l: string, d: number, name: IconName) => <Pressable accessibilityRole="button" accessibilityLabel={uz(l)} onPress={() => go(d)} style={({ pressed }) => ({ width: 48, height: 52, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: dark ? 'rgba(255,255,255,.13)' : C.greenSoft, opacity: pressed ? 0.6 : 1 })}><Icon name={name} color={dark ? '#fff' : C.green} /></Pressable>;
  return <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flex: 1 }}>{b('Kamaytirish', -step, 'minus')}<View style={{ alignItems: 'center' }}><T size="xl" w="x" color={dark ? '#fff' : C.ink}>{num(value)}</T><T size="xs" color={dark ? C.stageSub : C.sub}>{unit}</T></View>{b("Ko'paytirish", step, 'plus')}</View>;
}
export function Field({ label, value, onChange, unit, numeric }: { label: string; value: string; onChange: (s: string) => void; unit?: string; numeric?: boolean }) {
  return <View style={{ gap: 5 }}><T size="sm" w="s" color={C.sub}>{label}</T><View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: C.line, borderRadius: 13, backgroundColor: C.card, paddingHorizontal: 14 }}>
    <TextInput accessibilityLabel={uz(label)} value={value} onChangeText={onChange} keyboardType={numeric ? 'decimal-pad' : 'default'} maxLength={numeric ? 5 : 24} style={{ flex: 1, minWidth: 0, height: 52, fontFamily: W.s, fontSize: 18, color: C.ink, ...(Platform.OS === 'web' ? { outlineStyle: 'none' } as object : {}) }} />{unit && <T color={C.sub}>{unit}</T>}</View></View>;
}
export const Meter = ({ pct, color = C.green, track = C.line }: { pct: number; color?: string; track?: string }) => <View style={{ height: 7, borderRadius: 4, backgroundColor: track, overflow: 'hidden' }}><View style={{ width: `${Math.min(100, Math.max(0, pct))}%`, height: 7, borderRadius: 4, backgroundColor: color }} /></View>;

export function Screen({ children, title, sub, back, footer }: { children: React.ReactNode; title?: string; sub?: string; back?: () => void; footer?: React.ReactNode }) {
  const i = useSafeAreaInsets();
  return <View style={{ flex: 1, backgroundColor: C.bg }}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 18, paddingTop: i.top + 14, paddingBottom: footer ? 20 : i.bottom + 28, gap: 14 }}>
    {back && <BackBtn onPress={back} />}{title && <View><T size="xxl" w="x" accessibilityRole="header">{title}</T>{sub && <T color={C.sub}>{sub}</T>}</View>}{children}</ScrollView>
    {footer && <View style={{ padding: 16, paddingBottom: i.bottom + 14, gap: 8, borderTopWidth: 1, borderColor: C.line, backgroundColor: C.bg }}>{footer}</View>}</View>;
}
export const BackBtn = ({ onPress, dark }: { onPress: () => void; dark?: boolean }) => <Pressable accessibilityRole="button" accessibilityLabel="Orqaga" hitSlop={8} onPress={onPress} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: dark ? 'rgba(255,255,255,.13)' : C.card }}><Icon name="back" color={dark ? '#fff' : C.ink} /></Pressable>;

const P = {
  back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', check: 'M5 12.5l4.5 4.5L19 7.5', sound: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 010 6M18 6.5a8 8 0 010 11',
  today: 'M4 12h2.5M17.5 12H20M6.5 7.5v9M9 6v12M15 6v12M17.5 7.5v9M9 12h6', plan: 'M5 6.5h14v13H5zM5 10.5h14M9 4v4M15 4v4', food: 'M6 4v7a2.5 2.5 0 005 0V4M8.500 4v16M17 4c-2 1.500-2.500 4-2.500 7H17m0-7v16', chart: 'M5 19V11M12 19V5M19 19v-6', user: 'M12 12a3.700 3.700 0 100-7.400 3.700 3.700 0 000 7.400zM5 20c.8-3.800 3.600-5.500 7-5.500s6.200 1.700 7 5.500',
  swap: 'M5 8.500h13l-3-3.500M19 15.500H6l3 3.500', stop: 'M12 8v5M12 16.200v.2M12 3.500l9 16.500H3z', pause: 'M9 6v12M15 6v12', play: 'M8 5.500v13l10.500-6.500z', count: 'M12 7v5l3 2M12 21a9 9 0 100-18 9 9 0 000 18z', close: 'M6 6l12 12M18 6L6 18',
};
export type IconName = keyof typeof P;
export const Icon = ({ name, color = C.ink, size = 24 }: { name: IconName; color?: string; size?: number }) => <Svg width={size} height={size} viewBox="0 0 24 24" fill="none"><Path d={P[name]} stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></Svg>;
