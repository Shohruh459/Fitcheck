import { router } from 'expo-router';
import React from 'react';
import { View } from 'react-native';
import { supplements, VERDICT_NAME } from '../engine/supplements';
import { useApp } from '../store';
import { C, Card, Note, Screen, T } from '../ui';

export default function Supplements() {
  const { profile } = useApp(); if (!profile) return null; const col = { fit: [C.greenSoft, C.green], maybe: [C.bg, C.sub], doctor: [C.amberSoft, C.amber], no: [C.redSoft, C.red] };
  return <Screen title="Qo'shimchalar" sub="Yoshingiz, maqsadingiz va sog'lig'ingizga qarab" back={() => router.back()}><Note>Uyqu, ovqat va muntazam mashq birinchi o'rinda. Doimiy dori ichsangiz, har qanday qo'shimchadan oldin shifokordan so'rang. Ilova hech narsa sotmaydi.</Note>
    {supplements(profile).map((s) => <Card key={s.id}><View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}><T size="lg" w="b" style={{ flexShrink: 1 }}>{s.name}</T><View style={{ backgroundColor: col[s.verdict][0], borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 }}><T size="xs" w="b" color={col[s.verdict][1]}>{VERDICT_NAME[s.verdict]}</T></View></View>
      <T color={C.sub}>{s.what}</T><T>{s.why}</T>{(s.verdict === 'fit' || s.verdict === 'maybe') && <T w="s">{`Miqdori: ${s.dose}`}</T>}</Card>)}</Screen>;
}
