import React from 'react';
import { View } from 'react-native';
import { SUPPLEMENTS, SUPPLEMENTS_INTRO_UZ } from '../data/supplements';
import { Btn, Card, H1, H2, P, Warn } from '../ui';

export function SupplementsScreen({ onBack }: { onBack: () => void }) {
  return (
    <View>
      <H1>Vitaminlar va qo'shimchalar</H1>
      <Warn>{SUPPLEMENTS_INTRO_UZ}</Warn>
      {SUPPLEMENTS.map((x) => (
        <Card key={x.id}>
          <H2>{x.nameUz} (dalil: {x.evidence})</H2>
          <P>{x.whatUz}</P>
          <P>Kimga: {x.whoUz}</P>
          <P>Miqdor: {x.doseUz}</P>
          <P>Ehtiyot bo'ling: {x.cautionUz}</P>
        </Card>
      ))}
      <Btn title="Orqaga" kind="ghost" onPress={onBack} />
    </View>
  );
}
