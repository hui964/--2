// 呼吸瑜伽馆 - 只保留深呼吸（云朵呼吸）

function BreathingGame({ t, onComplete }) {
  const [phase, setPhase] = React.useState('idle'); // idle / inhale / hold / exhale
  const [count, setCount] = React.useState(0);
  React.useEffect(() => {
    if (window.RR_bgm) window.RR_bgm.push('assets/bgm-breathing.mp3', 0.5, { noFade: true });
    return () => { if (window.RR_bgm) window.RR_bgm.pop(); };
  }, []);
  React.useEffect(() => {
    if (count >= 3 && window.RR_log) window.RR_log('regulate', { zone: 'breathing', tool: 'breathe', toolZh: '云朵深呼吸' });
  }, [count]);
  const [running, setRunning] = React.useState(false);
  const phaseRef = React.useRef('idle');

  React.useEffect(() => {
    if (!running) return;
    const cycle = async () => {
      while (running && phaseRef.current !== 'stop') {
        setPhase('inhale'); phaseRef.current = 'inhale';
        await new Promise(r => setTimeout(r, 4000));
        if (!running) break;
        setPhase('hold'); phaseRef.current = 'hold';
        await new Promise(r => setTimeout(r, 2000));
        if (!running) break;
        setPhase('exhale'); phaseRef.current = 'exhale';
        await new Promise(r => setTimeout(r, 4000));
        if (!running) break;
        setCount(c => c + 1);
      }
    };
    cycle();
    return () => { phaseRef.current = 'stop'; };
  }, [running]);

  React.useEffect(() => {
    if (count >= 3 && running) {
      setRunning(false);
      onComplete && onComplete({ breaths: count });
    }
  }, [count, running]);

  // Cloud scale + spread: inhale → grow & gather; exhale → shrink & scatter
  const big = phase === 'inhale' || phase === 'hold';
  const dur = phase === 'hold' ? '0s' : '4s';
  const phaseLabel = {
    idle: t.lang === 'zh' ? '准备好了吗？' : 'Ready?',
    inhale: t.lang === 'zh' ? '慢慢吸气' : 'Breathe in',
    hold:   t.lang === 'zh' ? '停一停' : 'Hold',
    exhale: t.lang === 'zh' ? '慢慢呼气' : 'Breathe out',
  }[phase];

  // 5 clouds: gather (not overlapping) & grow on inhale, scatter & shrink on exhale
  const CLOUDS = [
    { baseX: 0,    baseY: 6,   spreadX: 0,    spreadY: -12, s: 1.0 },
    { baseX: -120, baseY: 18,  spreadX: -120, spreadY: 26,  s: 0.8 },
    { baseX: 120,  baseY: 16,  spreadX: 120,  spreadY: 22,  s: 0.8 },
    { baseX: -66,  baseY: -52, spreadX: -110, spreadY: -72, s: 0.66 },
    { baseX: 72,   baseY: -48, spreadX: 110,  spreadY: -66, s: 0.68 },
  ];

  return (
    <div className="col" style={{ alignItems:'center', gap: '1.5vh', justifyContent:'center', height:'100%' }}>
      <div className="h2">🌬️ {t.lang === 'zh' ? '深呼吸' : 'Deep Breathing'}</div>
      <div className="tx-en" style={{ fontSize: 21, fontWeight: 900, color:'#3a2818',
        background:'rgba(255,255,255,.85)', borderRadius:14, padding:'5px 18px',
        boxShadow:'0 3px 0 rgba(120,150,190,.35)' }}>{t.lang === 'zh' ? '跟着云朵一起呼吸 3 次' : 'Breathe with the clouds 3 times'}</div>

      <div style={{ position:'relative', width:'min(470px, 80vw)', height:'min(320px, 38vh)', display:'grid', placeItems:'center' }}>
        {CLOUDS.map((c, i) => {
          const x = big ? c.baseX : c.baseX + c.spreadX;
          const y = big ? c.baseY : c.baseY + c.spreadY;
          const scale = (big ? 1.1 : 0.55) * c.s;
          const opacity = phase === 'exhale' ? 0.35 : 0.97;
          return (
            <div key={i} style={{
              position:'absolute',
              transform:`translate(${x}px, ${y}px) scale(${scale})`,
              transition:`transform ${dur} ease-in-out, opacity ${dur} ease-in-out`,
              opacity,
              filter:'drop-shadow(0 10px 13px rgba(120,150,190,.42))',
            }}>
              <svg width="190" height="100" viewBox="0 0 180 96">
                <defs>
                  <linearGradient id="cloudBody" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#ffffff"/>
                    <stop offset="0.62" stopColor="#F2F7FF"/>
                    <stop offset="1" stopColor="#D5E4FA"/>
                  </linearGradient>
                </defs>
                {/* soft cast shadow under the cloud */}
                <ellipse cx="92" cy="86" rx="60" ry="9" fill="rgba(120,150,190,.22)"/>
                <ellipse cx="45" cy="58" rx="35" ry="25" fill="url(#cloudBody)"/>
                <ellipse cx="88" cy="44" rx="45" ry="31" fill="url(#cloudBody)"/>
                <ellipse cx="132" cy="55" rx="35" ry="23" fill="url(#cloudBody)"/>
                <ellipse cx="100" cy="66" rx="39" ry="17" fill="url(#cloudBody)"/>
                {/* top highlight for 3D pop */}
                <ellipse cx="78" cy="34" rx="22" ry="11" fill="#ffffff" opacity="0.85"/>
              </svg>
            </div>
          );
        })}
        <div style={{ position:'relative', zIndex:5, fontFamily:'var(--font-disp)', fontWeight:900,
          fontSize:24, color:'#5a7a9a', textShadow:'0 2px 6px rgba(255,255,255,.9)',
          pointerEvents:'none' }}>
          {phaseLabel}
        </div>
      </div>

      <div className="chip glow">{t.lang === 'zh' ? `已完成 ${count}/3 次` : `${count}/3 breaths`}</div>

      {!running ? (
        <button className="btn primary lg" onClick={() => { setCount(0); setRunning(true); }}>
          {count >= 3 ? (t.lang === 'zh' ? '再来一次' : 'Once more') : (t.lang === 'zh' ? '开始呼吸 ▶' : 'Start ▶')}
        </button>
      ) : (
        <button className="btn ghost" onClick={() => setRunning(false)}>
          {t.lang === 'zh' ? '停一下' : 'Pause'}
        </button>
      )}

      {count >= 3 && (
        <div className="panel pop-in" style={{ maxWidth: 420, textAlign:'center' }}>
          <div className="h3">🌟 {t.lang === 'zh' ? '现在感觉舒服一些了吗？' : 'Great! Feel softer now?'}</div>
        </div>
      )}
    </div>
  );
}

function RegulationScreen({ t, onComplete }) {
  return (
    <div className="col" style={{ padding: '3vh 40px', height:'100%', overflow:'hidden', alignItems:'center', justifyContent:'center', gap: 18,
      position:'relative',
      backgroundImage:'linear-gradient(rgba(255,250,235,.15), rgba(255,245,220,.23)), url("'+RES("assets/cloud-breathing.png")+'")',
      backgroundSize:'cover', backgroundPosition:'center', backgroundRepeat:'no-repeat',
      backgroundAttachment:'local' }}>
      <BreathingGame t={t} onComplete={(r) => onComplete && onComplete({ tool: 'breathe', ...r })}/>
    </div>
  );
}

Object.assign(window, { RegulationScreen });
