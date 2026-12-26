import { Tabs } from 'expo-router';
import React from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, Icon, IconName } from '../../ui';

const tab = (title: string, icon: IconName) => ({ title, tabBarIcon: ({ color }: { color: unknown }) => <Icon name={icon} color={String(color)} /> });
export default function Layout() {
  const { bottom } = useSafeAreaInsets();
  return <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: C.green, tabBarInactiveTintColor: C.sub, tabBarLabelStyle: { fontFamily: 'Onest_600SemiBold', fontSize: 12, lineHeight: 17 }, tabBarStyle: { backgroundColor: C.card, borderTopColor: C.line, height: 64 + bottom, paddingTop: 5, paddingBottom: bottom + 5 }, sceneStyle: { backgroundColor: C.bg } }}>
    <Tabs.Screen name="index" options={tab('Bugun', 'today')} /><Tabs.Screen name="plan" options={tab('Reja', 'plan')} /><Tabs.Screen name="food" options={tab('Ovqat', 'food')} /><Tabs.Screen name="progress" options={tab('Natija', 'chart')} /><Tabs.Screen name="profile" options={tab('Men', 'user')} />
  </Tabs>;
}
