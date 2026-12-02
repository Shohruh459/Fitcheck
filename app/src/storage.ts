import AsyncStorage from '@react-native-async-storage/async-storage';
import { Profile } from './engine/types';

const KEY = 'fitcheck.profile.v1';
export const saveProfile = (p: Profile) => AsyncStorage.setItem(KEY, JSON.stringify(p));
export async function loadProfile(): Promise<Profile | null> {
  const raw = await AsyncStorage.getItem(KEY);
  return raw ? (JSON.parse(raw) as Profile) : null;
}
export const clearProfile = () => AsyncStorage.removeItem(KEY);
