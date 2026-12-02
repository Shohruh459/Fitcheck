import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, BackHandler, SafeAreaView, ScrollView } from 'react-native';
import { buildPlan } from './src/engine/planner';
import { PlanItem, Profile, Session } from './src/engine/types';
import { Onboarding } from './src/screens/Onboarding';
import { ExerciseScreen, PlanScreen, SessionScreen } from './src/screens/PlanScreens';
import { SupplementsScreen } from './src/screens/Supplements';
import { clearProfile, loadProfile, saveProfile } from './src/storage';
import { colors } from './src/ui';

type View_ =
  | { t: 'plan' } | { t: 'session'; s: Session } | { t: 'exercise'; s: Session; i: PlanItem } | { t: 'supps' };

export default function App() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<View_>({ t: 'plan' });

  useEffect(() => { loadProfile().then((p) => { setProfile(p); setLoading(false); }); }, []);
  const plan = useMemo(() => (profile ? buildPlan(profile) : null), [profile]);

  // Android "orqaga" tugmasi
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (view.t === 'exercise') { setView({ t: 'session', s: view.s }); return true; }
      if (view.t !== 'plan') { setView({ t: 'plan' }); return true; }
      return false;
    });
    return () => sub.remove();
  }, [view]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 40 }}>
        {loading ? <ActivityIndicator color={colors.accent} /> :
          !profile || !plan ? (
            <Onboarding onDone={(p) => { saveProfile(p); setProfile(p); setView({ t: 'plan' }); }} />
          ) : view.t === 'plan' ? (
            <PlanScreen plan={plan} onOpen={(s) => setView({ t: 'session', s })}
              onSupps={() => setView({ t: 'supps' })}
              onReset={() => { clearProfile(); setProfile(null); }} />
          ) : view.t === 'session' ? (
            <SessionScreen session={view.s} onOpen={(i) => setView({ t: 'exercise', s: view.s, i })} onBack={() => setView({ t: 'plan' })} />
          ) : view.t === 'exercise' ? (
            <ExerciseScreen item={view.i} onBack={() => setView({ t: 'session', s: view.s })} />
          ) : (
            <SupplementsScreen onBack={() => setView({ t: 'plan' })} />
          )}
      </ScrollView>
    </SafeAreaView>
  );
}
