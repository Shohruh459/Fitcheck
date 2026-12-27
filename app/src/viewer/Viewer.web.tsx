import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { Sex } from '../engine/types';
import { useApp } from '../store';
import { uz } from '../lib/uz';
import { VIEWER_HTML } from './html';
import { ViewerProps } from './types';

export function Viewer(p: ViewerProps) { const sex = useApp().profile?.sex ?? 'male'; return <Inner key={sex} sex={sex} {...p} />; }
function Inner({ scene, playing = true, visible = true, restartKey = 0, onRep, style, label, sex }: ViewerProps & { sex: Sex }) {
  const ref = useRef<HTMLIFrameElement>(null), [ready, setReady] = useState(false), key = JSON.stringify(scene), first = useRef(key), rep = useRef(onRep); rep.current = onRep;
  const html = useMemo(() => VIEWER_HTML.replace('/*INIT*/', () => `window.FIT_SEX='${sex}';window.FIT_INIT=${JSON.stringify(first.current)}`), []);
  const send = (o: object) => ref.current?.contentWindow?.postMessage(JSON.stringify(o), '*');
  useEffect(() => { const f = (e: MessageEvent) => { if (e.source !== ref.current?.contentWindow) return; const m = JSON.parse(e.data); if (m.type === 'ready') setReady(true); else if (m.type === 'rep') rep.current?.(m.n); }; window.addEventListener('message', f); return () => window.removeEventListener('message', f); }, []);
  useEffect(() => { if (ready) send(scene); }, [key, ready]);
  useEffect(() => { if (ready) send({ cmd: 'play', on: playing }); }, [playing, ready, key]);
  useEffect(() => { if (ready) send({ cmd: 'visible', on: visible }); }, [visible, ready]);
  useEffect(() => { if (ready && restartKey) send({ cmd: 'restart' }); }, [restartKey]);
  return <View style={style}>{React.createElement('iframe', { ref, title: uz(label), srcDoc: html, style: { border: 0, width: '100%', height: '100%', background: 'transparent' } })}</View>;
}
