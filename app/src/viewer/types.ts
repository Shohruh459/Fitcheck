import { StyleProp, ViewStyle } from 'react-native';
export type MuscleColors = Record<string, [string, number]>;
export type ViewerCmd = { cmd: 'show'; id: string; primary: string[]; secondary: string[] } | { cmd: 'body'; muscles: MuscleColors; az?: number };
export interface ViewerProps { scene: ViewerCmd; playing?: boolean; visible?: boolean; restartKey?: number; onRep?: (n: number) => void; style?: StyleProp<ViewStyle>; label: string }
