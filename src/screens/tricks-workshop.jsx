// 心情妙招坊 - Tips Workshop (gesture card draw)
// Renders inside the existing Cloud Station modal when "tricks" is selected.

const TRICK_CARDS = [
  { id:'drink_water',  name:'喝一口水',     text:'喝一口水，让自己慢下来。',     icon:'💧', color:'#7BC4E6', bg:'rgba(170,220,240,.5)' },
  { id:'quiet_sit',    name:'安静坐一会儿', text:'去安静的地方坐一会儿。',       icon:'🪑', color:'#A8D8B0', bg:'rgba(190,230,200,.5)' },
  { id:'speak_out',    name:'说出来',       text:'把心里的事情说出来。',         icon:'💬', color:'#FFD08A', bg:'rgba(255,220,170,.55)' },
  { id:'pat_shoulder', name:'拍拍肩膀',     text:'轻轻拍拍自己的肩膀。',         icon:'🤚', color:'#FFB6E1', bg:'rgba(255,200,225,.55)' },
  { id:'fist_release', name:'握紧再松开',   text:'把小手握紧，再慢慢松开。',     icon:'✋', color:'#C9A8E8', bg:'rgba(210,190,235,.5)' },
  { id:'music',        name:'听音乐',       text:'听一听喜欢的音乐。',           icon:'🎵', color:'#8DC8F0', bg:'rgba(180,220,245,.5)' },
  { id:'draw_mood',    name:'画心情',       text:'画一画现在的心情。',           icon:'🖍️', color:'#FFAE7B', bg:'rgba(255,200,170,.55)' },
  { id:'walk',         name:'走一走',       text:'走一走，让身体放松一下。',     icon:'👣', color:'#A8E0A8', bg:'rgba(200,235,200,.55)' },
  { id:'happy_thought',name:'想开心的事',   text:'想一想开心的事情。',           icon:'☀️', color:'#FFD24D', bg:'rgba(255,230,140,.55)' },
  { id:'find_company', name:'找人陪陪',     text:'找一个相信的人陪陪自己。',     icon:'💞', color:'#FF8AB8', bg:'rgba(255,190,215,.55)' },
  { id:'window',       name:'看看窗外',     text:'去看看天空、树叶和远一点的地方。', icon:'🪟', color:'#9DD8E0', bg:'rgba(180,225,235,.55)' },
  { id:'smile',        name:'笑一笑',       text:'试着轻轻笑一笑。',             icon:'😊', color:'#FFE08A', bg:'rgba(255,230,150,.55)' },
  { id:'sway',         name:'轻轻摇一摇',   text:'像小树一样轻轻摇一摇身体。',   icon:'🌳', color:'#A8E0C0', bg:'rgba(190,230,210,.55)' },
  { id:'ask_help',     name:'寻求帮助',     text:'向爸爸妈妈或老师寻求帮助。',   icon:'🏮', color:'#FFC34D', bg:'rgba(255,210,140,.55)' },
];

function TricksWorkshop({ onClose }) {
  const [phase, setPhase] = React.useState('idle'); // idle | shuffling | choose | drawing | revealed | finale
  const [shufflePhase, setShufflePhase] = React.useState(0); // 0 wake / 1 scatter / 2 float / 3 reaggregate
  const [shuffleCount, setShuffleCount] = React.useState(0);
  const [hoverIdx, setHoverIdx] = React.useState(null);
  const [pickedIdx, setPickedIdx] = React.useState(null);
  const [drawn, setDrawn] = React.useState(null);
  const [hint, setHint] = React.useState('第一步：打开摄像头。');
  const [showSteps, setShowSteps] = React.useState(false);
  const [completed, setCompleted] = React.useState(false);
  const [favorited, setFavorited] = React.useState(false);
  const [interactionMode, setInteractionMode] = React.useState('mouse');
  const [magicAura, setMagicAura] = React.useState(false); // open-palm aura
  const [twoHands, setTwoHands] = React.useState(false);   // two-hands float
  const [myTip, setMyTip] = React.useState('');
  const [myTipInput, setMyTipInput] = React.useState(false);
  const [myTipSaved, setMyTipSaved] = React.useState(false);
  const myTipRecRef = React.useRef(null);
  const [myTipListening, setMyTipListening] = React.useState(false);
  const startMyTipVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    const r = new SR(); r.lang='zh-CN'; r.interimResults=true; r.continuous=true;
    r._wantStop=false; r._base = myTip ? myTip.trim()+' ' : ''; r._full = r._base;
    r.onresult=(e)=>{ const txt=(window.RR_punctuate?window.RR_punctuate(e.results):Array.from(e.results).map(x=>x[0].transcript).join('')); r._full=r._base+txt; setMyTip(r._full.trim()); };
    r.onerror=()=>{};
    r.onend=()=>{ let x=(r._full||'').trim(); if(x&&!/[，。！？、]$/.test(x)) x+='，'; if(r._wantStop){ if(x){x=x.replace(/，$/,'。'); setMyTip(x);} setMyTipListening(false); return; } r._base= x? x+' ':''; r._full=r._base; try{r.start();}catch(_){ setMyTipListening(false); } };
    myTipRecRef.current=r; setMyTipListening(true); try{ r.start(); }catch(_){ setMyTipListening(false); }
  };
  const stopMyTipVoice = () => { if(myTipRecRef.current) myTipRecRef.current._wantStop=true; try{myTipRecRef.current?.stop();}catch(_){} setMyTipListening(false); };
  // 心情妙招坊背景音乐
  React.useEffect(() => {
    if (window.RR_bgm) window.RR_bgm.push('assets/bgm-tricks.mp3', 0.72);
    return () => { if (window.RR_bgm) window.RR_bgm.pop(); };
  }, []);
  // lock background scroll so this single-screen scene never shows a scrollbar
  React.useEffect(() => {
    const prevB = document.body.style.overflow;
    const prevH = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prevB; document.documentElement.style.overflow = prevH; };
  }, []);
  const [handsCursor, setHandsCursor] = React.useState(null); // {x,y} on-screen indicator

  // scatter random offsets
  const scatterOffsetsRef = React.useRef([]);
  const ensureScatter = () => {
    if (scatterOffsetsRef.current.length !== TRICK_CARDS.length) {
      scatterOffsetsRef.current = TRICK_CARDS.map(()=>({
        sx: (Math.random()-.5)*640, sy:(Math.random()-.5)*260,
        rot: (Math.random()-.5)*180,
      }));
    }
  };

  // Camera + hand-tracking state
  const videoRef = React.useRef(null);
  const overlayRef = React.useRef(null);
  const [camOn, setCamOn] = React.useState(false);
  const [camErr, setCamErr] = React.useState('');
  const [handPos, setHandPos] = React.useState(null);
  const hoverTimerRef = React.useRef(null);
  const fistStateRef = React.useRef({ dwellIdx:-1, dwellStart:0, okCount:0, lastDraw:0 });
  const handsRef = React.useRef(null);
  const trackRafRef = React.useRef(null);
  const [dwellProgress, setDwellProgress] = React.useState(0);
  const phaseRef = React.useRef(phase);
  const pickedRef = React.useRef(pickedIdx);
  const hoverRef = React.useRef(hoverIdx);
  React.useEffect(()=>{ phaseRef.current = phase; }, [phase]);
  React.useEffect(()=>{ pickedRef.current = pickedIdx; }, [pickedIdx]);
  React.useEffect(()=>{ hoverRef.current = hoverIdx; }, [hoverIdx]);

  // ── Shuffle: wake → scatter → float → reaggregate
  const tone = (freq, dur=.3, type='triangle', vol=.18) => {
    try {
      const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = freq; o.type = type;
      o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(.001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(vol, ctx.currentTime+.02);
      g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime+dur);
      o.start(); o.stop(ctx.currentTime+dur+.02);
    } catch(_){}
  };
  const chord = (notes, gap=.1) => notes.forEach((f,i)=>setTimeout(()=>tone(f, .35), i*gap*1000));

  const doShuffle = () => {
    if (phase === 'drawing' || phase === 'revealed' || phase === 'shuffling') return;
    ensureScatter();
    setPhase('shuffling');
    setShuffleCount(c=>c+1);
    setShufflePhase(0);
    setHint('🌬️ 卡牌正在重新整理…');
    chord([880,1100,1320]);
    setTimeout(()=>{ setShufflePhase(1); setHint('✨ 卡片像风一样飘散…'); chord([784,659,523,392],.07); }, 500);
    setTimeout(()=>{ setShufflePhase(2); setHint('☁️ 卡牌正在重新整理…'); }, 1400);
    setTimeout(()=>{ setShufflePhase(3); setHint('🌟 卡牌已经重新排列…'); chord([1320,1100,880],.08); }, 2300);
    setTimeout(()=>{ setPhase('choose'); setHint('第三步：小手移到想要的牌上，拇指食指捏一个圈圈（OK 手势）就抽出它'); }, 3200);
  };

  // ── Card hover (no auto-pick; click to pick)
  const onHoverCard = (i) => {
    if (phase !== 'choose') return;
    setHoverIdx(i);
  };
  const onLeaveCard = (i) => {
    if (phase !== 'choose') return;
    if (hoverIdx === i) setHoverIdx(null);
  };

  // ── Draw the picked card
  const doDraw = (i) => {
    const idx = i ?? pickedIdx;
    if (idx == null) return;
    setPhase('drawing');
    setHint('今天的心情妙招来啦！');
    const card = TRICK_CARDS[idx];
    try {
      const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(523, ctx.currentTime);
      o.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + .4);
      o.type = 'triangle';
      o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(.18, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + .6);
      o.start(); o.stop(ctx.currentTime + .65);
    } catch(_){}
    setTimeout(() => {
      setDrawn(card);
      setPhase('revealed');
      setHint('第五步：跟着提示，试试这个办法吧');
    }, 1100);
  };

  // ── "I did it" save
  const markDone = () => {
    if (!drawn) return;
    setCompleted(true);
    const record = {
      cardId: drawn.id, cardName: drawn.name, cardText: drawn.text,
      drawTime: new Date().toLocaleString('zh-CN'),
      completed: true, interactionMode,
    };
    try {
      const log = JSON.parse(localStorage.getItem('tricks-log') || '[]');
      log.push(record);
      localStorage.setItem('tricks-log', JSON.stringify(log.slice(-50)));
    } catch(_){}
    chord([659, 784, 988, 1175], .1);
    // Magic finale animation
    setTimeout(()=>setPhase('finale'), 1200);
  };

  // ── Favorite / collect this trick card
  const toggleFavorite = () => {
    if (!drawn) return;
    setFavorited(f => {
      const nf = !f;
      try {
        const list = JSON.parse(localStorage.getItem('tricks-fav') || '[]');
        const without = list.filter(x => x.cardId !== drawn.id);
        if (nf) without.push({ cardId: drawn.id, cardName: drawn.name, cardText: drawn.text });
        localStorage.setItem('tricks-fav', JSON.stringify(without));
      } catch(_){}
      return nf;
    });
    chord([784, 988], .08);
  };

  // ── Reset for another draw
  const reset = () => {
    setHoverIdx(null);
    setPickedIdx(null);
    setDrawn(null);
    setCompleted(false);
    setFavorited(false);
    setShowSteps(false);
    // Back to selecting a card directly (no re-shuffle)
    setPhase('choose');
    setHint('第三步：小手移到想要的牌上，拇指食指捏一个圈圈（OK 手势）就抽出它');
  };

  // ── Camera + simple hand tracking via getUserMedia + manual frame diff
  const startCamera = async () => {
    setCamErr('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCamErr('浏览器不支持摄像头'); return;
    }
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { width:640, height:360, facingMode:'user' }, audio:false });
      if (!videoRef.current) return;
      videoRef.current.srcObject = s;
      try { await videoRef.current.play(); } catch(_){}
      setCamOn(true);
      setInteractionMode('camera');
      setHint('第二步：朝摄像头挥手，唤醒牌卡');
      startTracking();
    } catch(e) {
      setCamErr('请允许摄像头权限再试 ('+(e.name||'')+')');
    }
  };
  const stopCamera = () => {
    try { if (trackRafRef.current) cancelAnimationFrame(trackRafRef.current); } catch(_){}
    try { if (handsRef.current && handsRef.current.close) handsRef.current.close(); } catch(_){}
    handsRef.current = null;
    try {
      const v = videoRef.current;
      if (v && v.srcObject) { v.srcObject.getTracks().forEach(t=>t.stop()); v.srcObject = null; }
    } catch(_){}
    setCamOn(false);
    setInteractionMode('mouse');
  };

  // ── Real hand-landmark tracking via MediaPipe Hands (ignores faces) ──
  const startTracking = () => {
    const v = videoRef.current;
    if (!v) return;
    if (!window.Hands) {
      setCamErr('手势识别正在加载，请用鼠标点击卡牌');
      return;
    }
    let posHistory = [];
    const fs = fistStateRef.current;
    const playHover = () => {
      try {
        const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = 1100; o.type = 'sine';
        o.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(.1, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + .08);
        o.start(); o.stop(ctx.currentTime + .1);
      } catch(_){}
    };
    const onResults = (results) => {
      const lmsArr = results.multiHandLandmarks;
      if (!lmsArr || !lmsArr.length) { setHandPos(null); return; }
      const lm = lmsArr[0];
      const now = performance.now();
      const palm = lm[9], wrist = lm[0];
      const x = 1 - palm.x;          // mirror (selfie)
      const y = palm.y;
      setHandPos({ x, y, area: 0 });
      setHandsCursor({ x: x * window.innerWidth, y: y * window.innerHeight });

      const handSize = Math.hypot(palm.x - wrist.x, palm.y - wrist.y) || 0.0001;
      // pinch: thumb tip (4) ↔ index tip (8), scaled by hand size
      const pinchDist = Math.hypot(lm[4].x - lm[8].x, lm[4].y - lm[8].y) / handSize;
      const isPinch = pinchDist < 0.6;
      // open palm = fingertips far from palm (for aura + wake)
      const spread = (Math.hypot(lm[8].x-palm.x, lm[8].y-palm.y) + Math.hypot(lm[12].x-palm.x, lm[12].y-palm.y)) / (2*handSize);

      if (spread > 1.3 && !magicAura) setMagicAura(true);
      else if (spread < 1.0 && magicAura) setMagicAura(false);

      posHistory.push({ x, t: now });
      posHistory = posHistory.filter(p => now - p.t < 1000);

      // Wave to shuffle (idle)
      if (phaseRef.current === 'idle' && posHistory.length > 6) {
        const xs = posHistory.map(p => p.x);
        if (Math.max(...xs) - Math.min(...xs) > 0.22) { posHistory = []; doShuffle(); }
      }

      // Choose: hover by x, PINCH to draw
      if (phaseRef.current === 'choose') {
        const idx = Math.min(TRICK_CARDS.length-1, Math.max(0, Math.round(x * (TRICK_CARDS.length-1))));
        if (idx !== hoverRef.current) {
          hoverRef.current = idx; setHoverIdx(idx); setDwellProgress(0); fs.okCount = 0; playHover();
        }
        if (now - (fs.lastDraw||0) > 1200) {
          if (isPinch) fs.okCount = (fs.okCount||0) + 1;
          else fs.okCount = Math.max(0, (fs.okCount||0) - 1);
          const NEED = 4;
          setDwellProgress(Math.min(1, (fs.okCount||0) / NEED));
          if ((fs.okCount||0) >= NEED) {
            fs.lastDraw = now; fs.okCount = 0; setDwellProgress(0);
            posHistory = [];
            setPickedIdx(idx); doDraw(idx);
          }
        }
      }
    };
    let hands;
    try {
      hands = new window.Hands({ locateFile: (f) => 'https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1646424915/' + f });
      hands.setOptions({ maxNumHands: 1, modelComplexity: 0, minDetectionConfidence: 0.6, minTrackingConfidence: 0.5 });
      hands.onResults(onResults);
    } catch(e) { setCamErr('手势识别初始化失败，请用鼠标点击卡牌'); return; }
    handsRef.current = hands;
    const pump = async () => {
      if (!videoRef.current || !videoRef.current.srcObject) return;
      try { await hands.send({ image: videoRef.current }); } catch(_){}
      trackRafRef.current = requestAnimationFrame(pump);
    };
    pump();
  };

  // Card arrangement around an arc — uses dynamic count
  const cardLayout = (i, total) => {
    const center = (total - 1) / 2;
    const offset = i - center;
    // Tighter horizontal spacing
    const spacing = total > 12 ? 34 : 50;
    const x = offset * spacing;
    const y = Math.abs(offset) * 18;
    const rot = offset * 7;
    return { x, y, rot };
  };

  return (
    <div onMouseMove={(ev)=>{
        if (camOn) return;
        const r = ev.currentTarget.getBoundingClientRect();
        setHandsCursor({ x: ev.clientX - r.left, y: ev.clientY - r.top });
      }}
      style={{ position:'fixed', inset:0, zIndex:320,
      background:'linear-gradient(180deg, #f3e4ff 0%, #fff4dc 50%, #e8f0ff 100%)',
      overflow:'hidden' }}>

      {/* Hand-position soft glow */}
      {handsCursor && (
        <div style={{ position:'absolute', left: handsCursor.x, top: handsCursor.y,
          transform:'translate(-50%,-50%)', width:160, height:160, borderRadius:'50%',
          background:'radial-gradient(circle, rgba(255,232,154,.5) 0%, rgba(255,210,77,.18) 40%, transparent 70%)',
          pointerEvents:'none', zIndex:30, mixBlendMode:'screen',
          transition:'left .1s linear, top .1s linear' }}/>
      )}
      {/* Dwell ring removed */}
      {phase === 'choose' && handsCursor && dwellProgress > 0 && (
        <svg width="120" height="120" style={{ position:'absolute',
          left: handsCursor.x, top: handsCursor.y, transform:'translate(-50%,-50%)',
          pointerEvents:'none', zIndex:31 }}>
          <circle cx="60" cy="60" r="48" fill="none" stroke="rgba(255,255,255,.4)" strokeWidth="8"/>
          <circle cx="60" cy="60" r="48" fill="none" stroke="#FFD24D" strokeWidth="8"
            strokeLinecap="round" strokeDasharray={2*Math.PI*48}
            strokeDashoffset={2*Math.PI*48*(1-dwellProgress)}
            transform="rotate(-90 60 60)"/>
        </svg>
      )}

      {/* Magic aura when open-palm */}
      {magicAura && (
        <div style={{ position:'absolute', inset:0, pointerEvents:'none', zIndex:2,
          background:'radial-gradient(ellipse at center, rgba(255,232,154,.25) 0%, transparent 60%)',
          animation:'bob 2s ease-in-out infinite' }}/>
      )}
      {/* Floating particles */}
      {[...Array(20)].map((_,i)=>(
        <div key={i} style={{ position:'absolute',
          left:`${(i*13)%100}%`, top:`${(i*17)%85}%`,
          fontSize: 12 + (i%4)*5, opacity:.5,
          pointerEvents:'none',
          animation:`bob ${4+(i%5)}s ease-in-out ${i*.3}s infinite` }}>
          {['☁️','⭐','✨','🌟','🌸'][i%5]}
        </div>
      ))}

      {/* Title */}
      <div style={{ position:'absolute', left:20, top:18, zIndex:5, pointerEvents:'none',
        background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
        padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
        fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>💡 心情妙招坊</div>
      <button onClick={onClose} aria-label="返回"
        style={{ position:'absolute', right:20, top:18, zIndex:5,
          width:54, height:54, background:'#fff', border:'3px solid #3a2818',
          borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>

      {/* Hint banner — blue box (upper center) */}
      <div style={{ position:'absolute', left:'50%', top:'9%', transform:'translateX(-50%)',
        background:'rgba(255,255,255,.95)', border:'3px solid #8b5a1f', borderRadius:22,
        padding:'12px 30px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
        fontSize:22, boxShadow:'0 5px 0 #8b5a1f',
        animation:'bob-x 2.4s ease-in-out infinite, rr-delay .35s ease .5s both', zIndex:6, textAlign:'center', whiteSpace:'nowrap' }}>
        {hint}
      </div>

      {/* Camera preview (top-right corner, below nav cluster) */}
      <div style={{ position:'absolute', right:16, top:74, zIndex:5,
        display:'flex', flexDirection:'column', alignItems:'flex-end', gap:6 }}>
        <video ref={videoRef} autoPlay playsInline muted
          style={{ width:340, height:191, objectFit:'cover', borderRadius:12, border:'3px solid #8b5a1f',
            transform:'scaleX(-1)', background:'#000',
            display: camOn?'block':'none' }}/>
        {camErr && (
          <div style={{ background:'#FFE0E0', border:'2px solid #C44E4E', borderRadius:8,
            padding:'4px 10px', fontSize:11, color:'#7a2818', maxWidth:200 }}>
            {camErr}
          </div>
        )}
      </div>

      {/* Card area */}
      {phase !== 'revealed' && (
        <div style={{ position:'absolute', left:'50%', top:'52%', transform:'translate(-50%,-50%)',
          width:'90%', maxWidth:1100, height:360, zIndex:4 }}>
          <div style={{ position:'absolute', inset:0, display:'flex',
            alignItems:'center', justifyContent:'center' }}>
            {TRICK_CARDS.map((c, i) => {
              const layout = cardLayout(i, TRICK_CARDS.length);
              const isHover = hoverIdx === i;
              const isPicked = pickedIdx === i;
              const dim = false; // keep all cards visible during selection
              const shuffleJitter = phase === 'shuffling' ? `translate(${Math.sin(i+shuffleCount)*30}px, ${Math.cos(i+shuffleCount)*20}px) rotate(${(i*37)%30 - 15}deg)` : '';
              return (
                <div key={c.id}
                  onMouseEnter={()=>onHoverCard(i)}
                  onMouseLeave={()=>onLeaveCard(i)}
                  onClick={()=>{
                    if (phase === 'idle') doShuffle();
                    else if (phase === 'choose') { setPickedIdx(i); setTimeout(()=>doDraw(i), 150); }
                  }}
                  style={{
                    position:'absolute',
                    left:'50%', top:'50%',
                    transform: (() => {
                      if (phase === 'shuffling') {
                        const off = scatterOffsetsRef.current[i] || {sx:0,sy:0,rot:0};
                        if (shufflePhase === 0) return `translate(calc(-50% + ${layout.x}px), calc(-50% + ${layout.y}px)) rotate(${layout.rot}deg) scale(1.04)`;
                        if (shufflePhase === 1) return `translate(calc(-50% + ${off.sx}px), calc(-50% + ${off.sy}px)) rotate(${off.rot}deg)`;
                        if (shufflePhase === 2) return `translate(calc(-50% + ${off.sx*.55}px), calc(-50% + ${off.sy*.55 + Math.sin((shuffleCount+i)*1.7)*14}px)) rotate(${off.rot*.5}deg)`;
                        return `translate(calc(-50% + ${layout.x}px), calc(-50% + ${layout.y}px)) rotate(${layout.rot}deg)`;
                      }
                      // Hovered card lifts UP (baked into transform; no bob animation which would override it)
                      const lift = (isHover && phase === 'choose') ? -38 : 0;
                      return `translate(calc(-50% + ${layout.x}px), calc(-50% + ${layout.y + lift}px)) rotate(${layout.rot}deg) scale(${isPicked?1.18:isHover?1.12:1})`;
                    })(),
                    width:120, height:170, borderRadius:14,
                    background: 'linear-gradient(135deg, #6a4eb5 0%, #8b6dc8 50%, #b094e0 100%)',
                    border:'4px solid #4a2e8e',
                    zIndex: isHover ? 20 : 1,
                    boxShadow: isPicked
                      ? '0 0 0 4px #FFD24D, 0 0 32px #FFE08A, 0 12px 20px rgba(0,0,0,.3)'
                      : (isHover || magicAura)
                      ? '0 0 0 3px #fff, 0 0 24px rgba(255,232,154,.85), 0 10px 18px rgba(0,0,0,.3)'
                      : '0 8px 14px rgba(0,0,0,.25)',
                    cursor:'pointer',
                    transition: phase==='shuffling'
                      ? 'transform .9s cubic-bezier(.34,.6,.4,1)'
                      : 'transform .35s cubic-bezier(.34,1.56,.64,1), box-shadow .25s',
                    opacity: dim ? .5 : 1,
                    display:'grid', placeItems:'center',
                    animation: 'none',
                  }}>
                  {/* Card back design */}
                  <div style={{ fontSize:40, color:'#FFE89A', textShadow:'0 0 8px #fff',
                    transform: phase==='shuffling' ? 'rotate(360deg)' : 'none',
                    transition: 'transform 1.4s ease-in-out' }}>✨</div>
                  <div style={{ position:'absolute', bottom:14, color:'#FFE89A',
                    fontFamily:'var(--font-disp)', fontWeight:800, fontSize:13,
                    letterSpacing:2 }}>心情妙招</div>
                  <div style={{ position:'absolute', inset:6, border:'2px solid rgba(255,232,154,.6)',
                    borderRadius:10, pointerEvents:'none' }}/>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom controls — single camera toggle (hidden once a card is revealed) */}
      {phase !== 'finale' && phase !== 'revealed' && (
        <div style={{ position:'absolute', left:'57%', bottom:48, transform:'translateX(-50%)', zIndex:42 }}>
          <button onClick={camOn ? stopCamera : startCamera}
            style={{ padding:'14px 32px', background: camOn ? '#fff' : '#FFD24D', color:'#7A4F0F',
              border:'4px solid #8b5a1f', borderRadius:18, boxShadow:'0 5px 0 #8b5a1f',
              fontFamily:'var(--font-disp)', fontWeight:900, fontSize:20, cursor:'pointer',
              animation: camOn ? 'none' : 'bob-x 2s ease-in-out infinite, rr-delay .35s ease .5s both' }}>
            {camOn ? '📷 关闭摄像头' : '🤚 打开摄像头'}
          </button>
        </div>
      )}
      {phase === 'choose' && pickedIdx !== null && (
        <div style={{ position:'absolute', left:'50%', bottom:60, transform:'translateX(-50%)', zIndex:6 }}>
          <button onClick={()=>doDraw()}
            style={{ padding:'14px 32px', background:'#FFB347', color:'#fff',
              border:'4px solid #8b5a1f', borderRadius:18, boxShadow:'0 5px 0 #8b5a1f',
              fontFamily:'var(--font-disp)', fontWeight:900, fontSize:20, cursor:'pointer',
              animation:'bob 2s ease-in-out infinite' }}>
            👌 捏个圈圈（OK）·抽出这张
          </button>
        </div>
      )}

      {/* Revealed card */}
      {phase === 'revealed' && drawn && (
        <div style={{ position:'absolute', inset:0, display:'flex', alignItems:'center',
          justifyContent:'center', zIndex:5 }}>
          {/* Themed background glow */}
          <div style={{ position:'absolute', inset:0,
            background: `radial-gradient(ellipse at center, ${drawn.bg} 0%, transparent 60%)`,
            pointerEvents:'none' }}/>
          {/* (background content icons removed per request) */}
          <div style={{
            width:320, padding:'30px 26px',
            background:`linear-gradient(160deg, #fff 0%, ${drawn.bg} 100%)`,
            border:`5px solid ${drawn.color}`,
            borderRadius:22,
            boxShadow:`0 14px 24px rgba(0,0,0,.25), 0 0 0 6px #fff, 0 0 60px ${drawn.color}`,
            textAlign:'center',
            animation:'card-reveal .8s cubic-bezier(.34,1.56,.64,1)',
            position:'relative', zIndex:2,
          }}>
            <div style={{ fontSize:72, lineHeight:1, marginBottom:10 }}>{drawn.icon}</div>
            <div className="h1" style={{ color:drawn.color, fontSize:30, marginBottom:8 }}>
              {drawn.name}
            </div>
            <div style={{ fontFamily:'var(--font-hand)', fontSize:22, color:'#3a2818',
              lineHeight:1.5, marginBottom:18 }}>
              {drawn.text}
            </div>
            {!showSteps ? (
              <div style={{ display:'flex', gap:10, justifyContent:'center', flexWrap:'wrap' }}>
                <button onClick={()=>setShowSteps(true)}
                  style={{ padding:'12px 26px', background:drawn.color, color:'#fff',
                    border:'3px solid #3a2818', borderRadius:14, boxShadow:'0 4px 0 #3a2818',
                    fontFamily:'var(--font-disp)', fontWeight:800, fontSize:17, cursor:'pointer' }}>
                  ✨ 跟着做一做
                </button>
              </div>
            ) : (
              <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                <div style={{ padding:'10px 14px', background:'#FFFBF2',
                  border:'2px dashed #8b5a1f', borderRadius:12,
                  fontFamily:'var(--font-hand)', fontSize:18, color:'#3a2818' }}>
                  🌬️ 慢慢来，一边深呼吸，一边{drawn.name}。
                </div>
                <div style={{ display:'flex', gap:8, justifyContent:'center' }}>
                  <button onClick={()=>setShowSteps(false)}
                    style={{ padding:'8px 14px', background:'#fff', color:'#3a2818',
                      border:'2px solid #8b5a1f', borderRadius:10, fontWeight:800, cursor:'pointer' }}>
                    ↩ 收起
                  </button>
                  <button onClick={()=>{ if(!completed) markDone(); if(!favorited) toggleFavorite(); }} disabled={completed}
                    style={{ padding:'8px 14px',
                      background: completed?'#7FC97A':'#FFD24D',
                      color: completed?'#fff':'#7A4F0F',
                      border:'2px solid #3a2818', borderRadius:10, fontWeight:800,
                      cursor: completed?'default':'pointer' }}>
                    {completed?'💖 已收藏':'🌟 我做到了，收藏它'}
                  </button>
                </div>
              </div>
            )}
            {completed && (
              <div className="pop-in" style={{ marginTop:14, padding:'10px 14px',
                background:'#EFF8E5', border:'2px solid #7FC97A', borderRadius:12,
                fontFamily:'var(--font-disp)', fontWeight:800, color:'#4a8a4a', fontSize:15 }}>
                💛 你已经试着照顾自己的心情啦！
              </div>
            )}
          </div>
          <button onClick={reset}
            style={{ position:'absolute', bottom:40, padding:'10px 22px',
              background:'#fff', color:'#3a2818',
              border:'3px solid #8b5a1f', borderRadius:14, boxShadow:'0 4px 0 #8b5a1f',
              fontFamily:'var(--font-disp)', fontWeight:800, fontSize:15, cursor:'pointer' }}>
            🔄 再抽一张
          </button>
        </div>
      )}
      {/* Magic finale */}
      {phase === 'finale' && (
        <div style={{ position:'fixed', inset:0, zIndex:40, pointerEvents:'none' }}>
          {/* Rainbow arc */}
          <svg viewBox="0 0 800 400" preserveAspectRatio="none"
            style={{ position:'absolute', left:0, right:0, top:'10%', width:'100%', height:'50%',
              animation:'bob 4s ease-in-out infinite' }}>
            {['#FF6F6F','#FFAE5A','#FFE26B','#7FC97A','#6FC6E6','#9D7AD9'].map((c,i)=>(
              <path key={i} d={`M 100 400 A 300 300 0 0 1 700 400`}
                fill="none" stroke={c} strokeWidth="14"
                style={{ transform:`translateY(${i*16}px)`, opacity:.85 }}/>
            ))}
          </svg>
          {/* Rising stars */}
          {[...Array(24)].map((_,i)=>(
            <div key={i} style={{ position:'absolute',
              left:`${5+(i*4)%90}%`, bottom:-30,
              fontSize: 22 + (i%4)*8,
              animation:`rise 3s ease-out ${(i%6)*.2}s infinite`,
              pointerEvents:'none' }}>{['🌟','⭐','✨','💛','🌸'][i%5]}</div>
          ))}
          <div style={{ position:'absolute', left:'50%', top:'50%', transform:'translate(-50%,-50%)',
            background:'rgba(255,255,255,.96)', border:'4px solid #FFD24D', borderRadius:24,
            padding:'24px 40px', textAlign:'center', boxShadow:'0 0 80px rgba(255,210,77,.8)',
            pointerEvents:'auto', animation:'pop-in-center .8s cubic-bezier(.34,1.56,.64,1)' }}>
            <div style={{ fontSize:54 }}>🌈</div>
            <div className="h1" style={{ color:'#7A4F0F', fontSize:24, marginTop:6 }}>
              恭喜你，掌握了一个小妙招！
            </div>
            {myTipInput && (
              <div style={{ marginTop:12, display:'flex', flexDirection:'column', gap:8, width:'min(520px,80vw)' }}>
                {myTipSaved ? (
                  <div className="pop-in" style={{ padding:'12px 16px', background:'#EFF8E5',
                    border:'2px solid #7FC97A', borderRadius:12, fontFamily:'var(--font-disp)',
                    fontWeight:800, color:'#4a8a4a', fontSize:16 }}>
                    🌟 谢谢你，这个妙招真实用！
                  </div>
                ) : (
                  <>
                    <div style={{ display:'flex', gap:8, alignItems:'stretch' }}>
                      <textarea value={myTip} onChange={e=>setMyTip(e.target.value)}
                        placeholder="说一说 / 写一写：你有什么照顾心情的小妙招？"
                        style={{ flex:1, minHeight:70, padding:10, fontSize:15, border:'2px solid #8b5a1f',
                          borderRadius:12, fontFamily:'var(--font-disp)', resize:'none', outline:'none' }}/>
                      <button onClick={myTipListening?stopMyTipVoice:startMyTipVoice} title={myTipListening?'点击结束':'点击说话'}
                        style={{ width:46, flexShrink:0, borderRadius:12, background:myTipListening?'#FFB6B6':'#FFD24D',
                          border:'2px solid #8b5a1f', cursor:'pointer', fontSize:20 }}>{myTipListening?'🛑':'🎙️'}</button>
                    </div>
                    <button onClick={()=>{ if(myTip.trim()){ stopMyTipVoice(); setMyTipSaved(true);
                      try { const l=JSON.parse(localStorage.getItem('tricks-custom')||'[]'); l.push({ text:myTip.trim(), ts:Date.now() }); localStorage.setItem('tricks-custom', JSON.stringify(l.slice(-10))); } catch(_){}
                    } }}
                      disabled={!myTip.trim()}
                      style={{ padding:'10px 18px', background:myTip.trim()?'#7FC97A':'#ccc', color:'#fff',
                        border:'3px solid #3a2818', borderRadius:12, boxShadow:'0 3px 0 #4a8a4a',
                        fontFamily:'var(--font-disp)', fontWeight:800, fontSize:15, cursor:myTip.trim()?'pointer':'not-allowed' }}>
                      💾 保存我的小妙招
                    </button>
                  </>
                )}
              </div>
            )}
            <div style={{ display:'flex', gap:10, justifyContent:'center', flexWrap:'wrap', marginTop:14 }}>
              <button onClick={reset}
                style={{ padding:'10px 22px', background:'#FFD24D', color:'#7A4F0F',
                  border:'3px solid #8b5a1f', borderRadius:14, boxShadow:'0 4px 0 #8b5a1f',
                  fontFamily:'var(--font-disp)', fontWeight:800, fontSize:16, cursor:'pointer' }}>
                🔄 再抽一张
              </button>
              {!myTipInput && (
                <button onClick={()=>setMyTipInput(true)}
                  style={{ padding:'10px 22px', background:'#FFB6E1', color:'#3a2818',
                    border:'3px solid #8b5a1f', borderRadius:14, boxShadow:'0 4px 0 #b87099',
                    fontFamily:'var(--font-disp)', fontWeight:800, fontSize:16, cursor:'pointer' }}>
                  💡 我也说一个小妙招
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

Object.assign(window, { TricksWorkshop });
