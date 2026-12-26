import { router } from 'expo-router';
import React, { useState } from 'react';
import { get, saveProfile } from '../store';
import { Btn, C, H, Screen, T } from '../ui';
import { BodyStep, GoalStep, HealthStep, LifeStep, bodyError, emptyForm, fromProfile, toProfile } from '../ui/ProfileForm';

export default function Edit() {
  const old = get().profile, [f, setF] = useState(old ? fromProfile(old) : emptyForm), set = (p: Partial<typeof f>) => setF((x) => ({ ...x, ...p })), e = bodyError(f);
  return <Screen title="Ma'lumotlarim" back={() => router.back()} footer={<>{e && <T size="sm" w="s" color={C.red}>{e}</T>}<Btn disabled={!!e} title="Saqlash va rejani yangilash" onPress={() => { saveProfile(toProfile(f, old)); router.back(); }} /></>}>
    <BodyStep f={f} set={set} /><H>Sog'liq</H><HealthStep f={f} set={set} /><H>Maqsad</H>{!e && <GoalStep f={f} set={set} />}<H>Sharoit</H><LifeStep f={f} set={set} /></Screen>;
}
