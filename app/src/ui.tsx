import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export const colors = { bg: '#0F172A', card: '#1E293B', text: '#F1F5F9', sub: '#94A3B8', accent: '#22C55E', warn: '#F59E0B', danger: '#EF4444' };

export const Card = ({ children, style }: any) => <View style={[s.card, style]}>{children}</View>;
export const H1 = ({ children }: any) => <Text style={s.h1}>{children}</Text>;
export const H2 = ({ children }: any) => <Text style={s.h2}>{children}</Text>;
export const P = ({ children, style }: any) => <Text style={[s.p, style]}>{children}</Text>;
export const Btn = ({ title, onPress, kind = 'primary', disabled }: any) => (
  <Pressable onPress={onPress} disabled={disabled}
    style={[s.btn, kind === 'ghost' && s.btnGhost, disabled && { opacity: 0.4 }]}>
    <Text style={[s.btnText, kind === 'ghost' && { color: colors.text }]}>{title}</Text>
  </Pressable>
);
export const Chip = ({ label, active, onPress }: any) => (
  <Pressable onPress={onPress} style={[s.chip, active && s.chipActive]}>
    <Text style={{ color: active ? '#052e16' : colors.text, fontWeight: '600' }}>{label}</Text>
  </Pressable>
);
export const Warn = ({ children, danger }: any) => (
  <View style={[s.warn, danger && { borderColor: colors.danger }]}>
    <Text style={{ color: danger ? colors.danger : colors.warn }}>{children}</Text>
  </View>
);

export const s = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: 14, padding: 14, marginBottom: 12 },
  h1: { color: colors.text, fontSize: 26, fontWeight: '800', marginBottom: 8 },
  h2: { color: colors.text, fontSize: 18, fontWeight: '700', marginBottom: 6 },
  p: { color: colors.sub, fontSize: 15, lineHeight: 22 },
  btn: { backgroundColor: colors.accent, borderRadius: 12, padding: 14, alignItems: 'center', marginVertical: 6 },
  btnGhost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.sub },
  btnText: { color: '#052e16', fontWeight: '800', fontSize: 16 },
  chip: { borderWidth: 1, borderColor: colors.sub, borderRadius: 20, paddingVertical: 8, paddingHorizontal: 14, margin: 4 },
  chipActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  row: { flexDirection: 'row', flexWrap: 'wrap' },
  warn: { borderWidth: 1, borderColor: colors.warn, borderRadius: 10, padding: 10, marginVertical: 6 },
});
