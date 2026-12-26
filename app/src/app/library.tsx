import { router } from 'expo-router';
import React, { useState } from 'react';
import { EXERCISES } from '../data/exercises';
import { equipmentOk, isSafe } from '../engine/program';
import { MUSCLES, MUSCLE_NAME } from '../engine/rules';
import { Slot } from '../engine/types';
import { useApp } from '../store';
import { Card, Chip, Row, Screen, Wrap } from '../ui';

export default function Library() {
  const { profile: p } = useApp(), [m, setM] = useState<Slot>('chest'); if (!p) return null;
  return <Screen title="Mashqlar" sub={`${EXERCISES.length} ta, har biri 3D va ovoz bilan`} back={() => router.back()}><Wrap>{[...MUSCLES, 'mobility' as const].map((x) => <Chip key={x} label={MUSCLE_NAME[x]} on={m === x} onPress={() => setM(x)} />)}</Wrap>
    <Card>{EXERCISES.filter((e) => e.muscle === m).map((e) => <Row key={e.id} title={e.name} sub={!isSafe(e, p) ? "Sizga tavsiya etilmaydi" : !equipmentOk(e, p) ? "Jihoz kerak" : e.level === 2 ? "O'rtacha" : 'Oson'} onPress={() => router.push(`/exercise/${e.id}`)} />)}</Card></Screen>;
}
