import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { WebView } from 'react-native-webview';
import { T } from '../ui';
import { Sex } from '../engine/types';
import { useApp } from '../store';
import { uz } from '../lib/uz';
import { VIEWER_HTML } from './html';
import { ViewerProps } from './types';

/** 3D manken (three.js) ilova ichidagi sahifada chiziladi. Internet kerak emas. */
export function Viewer(p: ViewerProps) { const sex = useApp().profile?.sex ?? 'male'; return <Inner key={sex} sex={sex} {...p} />; }
function Inner({ scene, playing = true, visible = true, restartKey = 0, onRep, style, label, sex }: ViewerProps & { sex: Sex }) {
  const ref = useRef<WebView<object>>(null), [ready, setReady] = useState(false), [failed, setFailed] = useState(false), [gen, setGen] = useState(0);
  const key = JSON.stringify(scene), first = useRef(key);
  const html = useMemo(() => VIEWER_HTML.replace('/*INIT*/', () => `window.FIT_SEX='${sex}';window.FIT_INIT=${JSON.stringify(first.current)}`), []);
  const send = (o: object) => { const s = JSON.stringify(o); ref.current?.injectJavaScript(`window.fit&&window.fit[${JSON.stringify((o as { cmd: string }).cmd)}](${s});true;`); };
  useEffect(() => { if (ready) send(scene); }, [key, ready]);
  useEffect(() => { if (ready) send({ cmd: 'play', on: playing }); }, [playing, ready, key]);
  useEffect(() => { if (ready) send({ cmd: 'visible', on: visible }); }, [visible, ready]);
  useEffect(() => { if (ready && restartKey) send({ cmd: 'restart' }); }, [restartKey]);
  useEffect(() => { if (ready) return; const t = setTimeout(() => setFailed(true), 15000); return () => clearTimeout(t); }, [ready]);
  return <View style={style} accessible accessibilityRole="image" accessibilityLabel={uz(label)}>
    <WebView<object> key={gen} ref={ref} source={{ html }} originWhitelist={['*']} javaScriptEnabled scrollEnabled={false} overScrollMode="never" androidLayerType="hardware" setSupportMultipleWindows={false} allowFileAccess={false}
      onShouldStartLoadWithRequest={(r) => r.url.startsWith('about:') || r.url.startsWith('data:')} style={{ flex: 1, backgroundColor: 'transparent' }} onRenderProcessGone={() => { setReady(false); setGen((g) => g + 1); }}
      onMessage={(e) => { const m = JSON.parse(e.nativeEvent.data); if (m.type === 'ready') { setReady(true); setFailed(false); } else if (m.type === 'rep') onRep?.(m.n); }} />
    {failed && !ready && <View pointerEvents="none" style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center', padding: 24 }}><T color="#fff" center size="sm">Bu telefonda 3D ko'rinish ochilmadi. Quyidagi yozma va ovozli tushuntirishdan foydalaning.</T></View>}
  </View>;
}
