// 音乐舞台 - Music Stage
// 三种乐器并行识别：三角铁(点击)、非洲鼓(上下拍)、沙锤(左右摇)

function MusicStage({ onClose }) {
  const videoRef = React.useRef(null);
  const [stream, setStream] = React.useState(null);
  const [cursor, setCursor] = React.useState({ x: 50, y: 50 });
  const [active, setActive] = React.useState({ tri:0, drum:0, shake:0 });
  const [particles, setParticles] = React.useState([]);
  const [hint, setHint] = React.useState('');
  const audioCtxRef = React.useRef(null);
  const histRef = React.useRef([]); // hand trail history for gesture detection
  const lastFireRef = React.useRef({ tri:0, drum:0, shake:0 });
  const clapStateRef = React.useRef({ armed:false, armedAt:0 });

  // Silence the base (home) music while in the music stage; restore on exit.
  React.useEffect(() => {
    if (window.RR_bgm) window.RR_bgm.push(null);
    return () => { if (window.RR_bgm) window.RR_bgm.pop(); };
  }, []);

  const startCamera = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video:{ width:{ ideal:1280 }, height:{ ideal:720 }, facingMode:'user' } });
      setStream(s);
    } catch(_){}
  };
  React.useEffect(()=>{
    if (stream && videoRef.current) {
      videoRef.current.srcObject = stream;
      videoRef.current.play().catch(()=>{});
    }
  }, [stream]);
  React.useEffect(()=>()=>{ if (stream) stream.getTracks().forEach(t=>t.stop()); }, [stream]);

  const [playSaved, setPlaySaved] = React.useState(false);
  const bgImgRef = React.useRef(null);
  const snapPlay = () => {
    try {
      const W = 640, H = 360;
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d');
      const draw = () => {
        // background (whole interface)
        const bg = bgImgRef.current;
        if (bg && bg.complete && bg.naturalWidth) {
          const s = Math.max(W/bg.naturalWidth, H/bg.naturalHeight);
          const dw = bg.naturalWidth*s, dh = bg.naturalHeight*s;
          g.drawImage(bg, (W-dw)/2, (H-dh)/2, dw, dh);
        } else { g.fillStyle = '#caa36b'; g.fillRect(0,0,W,H); }
        // draw EVERY on-screen video at its real position (embedded stage video + camera)
        const vw = window.innerWidth || W, vh = window.innerHeight || H;
        document.querySelectorAll('video').forEach(vid => {
          try {
            if (!vid.videoWidth || vid.readyState < 2) return;
            const r = vid.getBoundingClientRect();
            if (r.width < 4 || r.height < 4) return;
            const dx = (r.left/vw)*W, dy = (r.top/vh)*H, dw = (r.width/vw)*W, dh = (r.height/vh)*H;
            const mirrored = vid === videoRef.current;   // only the selfie camera is mirrored
            g.save();
            if (mirrored) { g.translate(dx+dw, dy); g.scale(-1,1); g.drawImage(vid, 0, 0, dw, dh); }
            else { g.drawImage(vid, dx, dy, dw, dh); }
            g.restore();
            if (mirrored) { g.strokeStyle = '#8b5a1f'; g.lineWidth = 3; g.strokeRect(dx, dy, dw, dh); }
          } catch(_){}
        });
        const url = c.toDataURL('image/jpeg', 0.72);
        const list = JSON.parse(localStorage.getItem('music-photos')||'[]');
        list.push({ url, ts: Date.now() }); localStorage.setItem('music-photos', JSON.stringify(list.slice(-6)));
        setPlaySaved(true); setTimeout(()=>setPlaySaved(false), 1800);
      };
      if (!bgImgRef.current) {
        const im = new Image(); im.crossOrigin = 'anonymous'; bgImgRef.current = im;
        im.onload = draw; im.onerror = draw; im.src = RES("assets/music-stage.png");
      } else { draw(); }
    } catch(_){}
  };

  // ── Audio
  const getCtx = () => {
    if (!audioCtxRef.current) {
      try { audioCtxRef.current = new (window.AudioContext||window.webkitAudioContext)(); } catch(_){}
    }
    return audioCtxRef.current;
  };

  const playChime = () => {
    const ctx = getCtx(); if (!ctx) return;
    // 碰铃 chime: bright shimmering bell, harmonic stack (volume +50%)
    [2349, 3520, 4699].forEach((f,i)=>{
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = f; o.type = 'sine';
      o.connect(g); g.connect(ctx.destination);
      const t = ctx.currentTime;
      g.gain.setValueAtTime(.001, t);
      g.gain.exponentialRampToValueAtTime(.34 / (i+1), t + .005);
      g.gain.exponentialRampToValueAtTime(.001, t + 2.2);
      o.start(t); o.stop(t + 2.3);
    });
    setActive(a => ({ ...a, tri: Date.now() }));
    spawnParticles('bell', 4);
  };

  const playDrum = (intensity=1) => {
    const ctx = getCtx(); if (!ctx) return;
    // Djembe: low thud + tom (volume +50%)
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(180, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + .15);
    o.connect(g); g.connect(ctx.destination);
    g.gain.setValueAtTime(.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(2.0 * intensity, ctx.currentTime + .01);
    g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + .35);
    o.start(); o.stop(ctx.currentTime + .4);
    // Slap (mid hi noise)
    const bufSize = ctx.sampleRate * .05;
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i=0;i<bufSize;i++) d[i] = (Math.random()*2-1) * Math.pow(1 - i/bufSize, 2);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 1200; bp.Q.value = 1.2;
    const gn = ctx.createGain(); gn.gain.value = 1.0 * intensity;
    src.connect(bp); bp.connect(gn); gn.connect(ctx.destination);
    src.start();
    setActive(a => ({ ...a, drum: Date.now() }));
    spawnParticles('drum', 1);
  };

  const playShaker = () => {
    const ctx = getCtx(); if (!ctx) return;
    // Shaker: short noise burst
    const bufSize = ctx.sampleRate * .15;
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i=0;i<bufSize;i++) {
      const env = i < bufSize*.1 ? i/(bufSize*.1) : Math.pow(1 - (i-bufSize*.1)/(bufSize*.9), 1.8);
      d[i] = (Math.random()*2-1) * env * .6;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = 3500;
    const gn = ctx.createGain(); gn.gain.value = .9;
    src.connect(hp); hp.connect(gn); gn.connect(ctx.destination);
    src.start();
    setActive(a => ({ ...a, shake: Date.now() }));
    spawnParticles('shaker', 2);
  };

  // ── Particle system
  const spawnParticles = (kind, n) => {
    const items = [];
    for (let i=0; i<n; i++) {
      items.push({
        id: Math.random(),
        kind,
        x: cursor.x + (Math.random()-.5)*8,
        y: cursor.y + (Math.random()-.5)*8,
        dx: (Math.random()-.5)*60,
        dy: -20 - Math.random()*40,
        rot: Math.random()*360,
        born: Date.now(),
      });
    }
    setParticles(p => [...p, ...items].slice(-80));
  };
  // Cleanup old particles
  React.useEffect(()=>{
    const iv = setInterval(()=>{
      setParticles(p => p.filter(it => Date.now() - it.born < 1600));
    }, 400);
    return ()=>clearInterval(iv);
  }, []);

  // ── Hand detection via skin color centroid + motion analysis
  React.useEffect(()=>{
    if (!stream || !videoRef.current) return;
    const v = videoRef.current;
    const c = document.createElement('canvas');
    c.width = 160; c.height = 90;
    const cx = c.getContext('2d', { willReadFrequently:true });
    let stopped = false;

    const loop = () => {
      if (stopped) return;
      try {
        if (v.readyState >= 2) {
          cx.drawImage(v, 0, 0, 160, 90);
          const d = cx.getImageData(0, 0, 160, 90).data;
          let sx=0, sy=0, n=0;
          for (let i=0;i<d.length;i+=4) {
            const r=d[i], g=d[i+1], b=d[i+2];
            if (r>95 && g>40 && b>20 && r>g && r>b && (r-g)>15) {
              const idx = i/4; sx += idx%160; sy += Math.floor(idx/160); n++;
            }
          }
          if (n > 60) {
            const rawX = (sx/n)/160;
            const rawY = (sy/n)/90;
            const x = Math.max(0, Math.min(100, ((1 - rawX) - 0.1) / 0.80 * 100));
            const y = Math.max(0, Math.min(100, (rawY - 0.1) / 0.80 * 100));
            const t = performance.now();
            setCursor({ x, y });

            // Record history (include skin area for clap detection)
            const hist = histRef.current;
            hist.push({ x, y, t, area: n });
            while (hist.length && t - hist[0].t > 600) hist.shift();
            if (hist.length >= 4) {
              const recent = hist.filter(h => t - h.t < 400);
              if (recent.length >= 4) {
                let dxAbs=0, dyAbs=0, signChanges=0;
                let prevDx = 0;
                for (let i=1;i<recent.length;i++) {
                  const dx = recent[i].x - recent[i-1].x;
                  const dy = recent[i].y - recent[i-1].y;
                  dxAbs += Math.abs(dx); dyAbs += Math.abs(dy);
                  if (Math.sign(dx) !== Math.sign(prevDx) && Math.abs(dx) > 1) signChanges++;
                  prevDx = dx;
                }
                const fire = lastFireRef.current;
                // 沙锤 shaker: 握拳后左右轻摇 — side-to-side sweep
                const sweepX = dxAbs > 16 && dxAbs > dyAbs * 1.3 && signChanges >= 2;
                // 非洲鼓 drum: clear up/down motion
                const tapY  = dyAbs > 16 && dyAbs > dxAbs * 1.3;
                // 碰铃 chime: 手往前推 — hand approaches camera (area grows fast)
                const areas = recent.map(h => h.area);
                const firstArea = areas[0];
                const lastArea = areas[areas.length - 1];
                const push = lastArea > 1600 && lastArea > firstArea * 1.45 && dyAbs < 30 && dxAbs < 40;
                if (push && t - fire.tri > 700) {
                  playChime(); fire.tri = t;
                  if (window.RR_log && !window.__rrMusicChime) { window.__rrMusicChime = 1; window.RR_log('music', { zone:'music', instrument:'chime', instrumentZh:'碰铃' }); }
                }
                if (sweepX && t - fire.shake > 300) {
                  playShaker(); fire.shake = t;
                  if (window.RR_log && !window.__rrMusicShake) { window.__rrMusicShake = 1; window.RR_log('music', { zone:'music', instrument:'shaker', instrumentZh:'沙锤' }); }
                }
                // Drum: one hit per downstroke
                if (tapY && t - fire.drum > 380) {
                  playDrum(Math.min(1.2, dyAbs / 25));
                  fire.drum = t;
                  if (window.RR_log && !window.__rrMusicDrum) { window.__rrMusicDrum = 1; window.RR_log('music', { zone:'music', instrument:'drum', instrumentZh:'非洲鼓' }); }
                }
              }
            }
          }
        }
      } catch(_){}
      requestAnimationFrame(loop);
    };
    loop();
    return () => { stopped = true; };
  }, [stream]);

  const now = Date.now();
  const triActive = now - active.tri < 600;
  const drumActive = now - active.drum < 400;
  const shakeActive = now - active.shake < 400;

  return (
    <div style={{ position:'fixed', inset:0, zIndex:320, overflow:'hidden' }}>
      <div style={{ position:'absolute', inset:0, zIndex:0,
        backgroundImage:'url("'+RES("assets/music-stage.png")+'")', backgroundSize:'cover',
        backgroundPosition:'center', filter:'saturate(1.02)' }}/>

      {/* Embedded video — fitted inside the wooden plank board with a margin */}
      <CoverFitVideo
        src={RES("assets/music-stage.mp4")}
        title="音乐舞台视频"
        imgW={1536} imgH={1024}
        rect={{ x:0.221, y:0.168, w:0.561, h:0.519 }}/>

      {/* Title */}
      <div style={{ position:'absolute', left:20, top:18, zIndex:30, pointerEvents:'none',
        background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
        padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
        fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>🎵 音乐舞台</div>
      <button onClick={onClose} aria-label="返回"
        style={{ position:'absolute', right:20, top:18, zIndex:30,
          width:54, height:54, background:'#fff', border:'3px solid #3a2818',
          borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>

      {/* Hint */}
      {hint && (
        <div style={{ position:'absolute', left:'50%', top:90, transform:'translateX(-50%)',
          background:'rgba(255,255,255,.95)', border:'3px solid #8b5a1f', borderRadius:18,
          padding:'10px 22px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
          fontSize:18, boxShadow:'0 4px 0 #8b5a1f', zIndex:40, textAlign:'center',
          animation:'bob 2.4s ease-in-out infinite', maxWidth:'70vw' }}>{hint}</div>
      )}

      {/* Instrument zones with active glow */}
      <div style={{ position:'absolute', left:'29%', top:'72%', transform:'translate(-50%,-50%)',
        width:'18%', height:'22%', borderRadius:'50%', pointerEvents:'none', zIndex:6,
        background: triActive ? 'radial-gradient(circle, rgba(255,232,154,.7) 0%, transparent 70%)' : 'transparent',
        animation: triActive ? 'twinkle .5s ease-in-out' : 'none' }}>
        <div style={{ position:'absolute', left:'50%', bottom:-28, transform:'translateX(-50%)',
          background:'rgba(255,255,255,.92)', border:'2px solid #3a2818', borderRadius:10,
          padding:'4px 10px', fontSize:13, fontFamily:'var(--font-disp)', fontWeight:800,
          color:'#3a2818', whiteSpace:'nowrap' }}>🔔 碰铃（手往前推）</div>      </div>
      <div style={{ position:'absolute', left:'50%', top:'72%', transform:'translate(-50%,-50%)',
        width:'24%', height:'30%', borderRadius:'50%', pointerEvents:'none', zIndex:6,
        background: drumActive ? 'radial-gradient(circle, rgba(255,170,90,.65) 0%, transparent 70%)' : 'transparent',
        transform: drumActive ? 'translate(-50%,-50%) scale(1.06)' : 'translate(-50%,-50%) scale(1)',
        transition:'transform .15s ease' }}>
        <div style={{ position:'absolute', left:'50%', bottom:-28, transform:'translateX(-50%)',
          background:'rgba(255,255,255,.92)', border:'2px solid #3a2818', borderRadius:10,
          padding:'4px 10px', fontSize:13, fontFamily:'var(--font-disp)', fontWeight:800,
          color:'#3a2818', whiteSpace:'nowrap' }}>🪘 非洲鼓（上下拍）</div>
      </div>
      <div style={{ position:'absolute', left:'70%', top:'72%', transform:'translate(-50%,-50%)',
        width:'18%', height:'22%', borderRadius:'50%', pointerEvents:'none', zIndex:6,
        background: shakeActive ? 'radial-gradient(circle, rgba(180,220,150,.65) 0%, transparent 70%)' : 'transparent',
        animation: shakeActive ? 'shake .25s ease-in-out' : 'none' }}>
        <div style={{ position:'absolute', left:'50%', bottom:-28, transform:'translateX(-50%)',
          background:'rgba(255,255,255,.92)', border:'2px solid #3a2818', borderRadius:10,
          padding:'4px 10px', fontSize:13, fontFamily:'var(--font-disp)', fontWeight:800,
          color:'#3a2818', whiteSpace:'nowrap' }}>🪇 沙锤（握拳左右摇）</div>
      </div>

      {/* Particles */}
      {particles.map(p => {
        const age = (Date.now() - p.born) / 1600;
        const opacity = Math.max(0, 1 - age);
        const notes = ['🎵','🎶','♪','♫'];
        const symbol = notes[(p.id*10|0) % notes.length];
        const noteColor = p.kind === 'bell' ? '#FFD24D' : p.kind === 'drum' ? '#5C9BFF' : p.kind === 'shaker' ? '#5BC97A' : '#fff';
        return (
          <div key={p.id} style={{
            position:'absolute', left:`${p.x}%`, top:`${p.y}%`,
            fontSize: 28, pointerEvents:'none', zIndex:25, color: noteColor,
            transform:`translate(calc(-50% + ${p.dx*age*2}px), calc(-50% + ${p.dy*age*2}px)) rotate(${p.rot + age*180}deg) scale(${1 + age*.5})`,
            opacity, transition:'transform .1s linear',
            textShadow:`0 0 8px ${noteColor}, 0 0 4px ${noteColor}`,
          }}>{symbol}</div>
        );
      })}

      {/* Hand cursor */}
      <div style={{ position:'absolute', left:`${cursor.x}%`, top:`${cursor.y}%`,
        transform:'translate(-50%, -50%)', width:80, height:80, borderRadius:'50%',
        background:'radial-gradient(circle, rgba(255,232,154,.8) 0%, rgba(255,210,77,.4) 50%, transparent 75%)',
        pointerEvents:'none', zIndex:30, mixBlendMode:'screen',
        transition:'left .08s linear, top .08s linear',
        filter:'drop-shadow(0 0 12px rgba(255,210,77,.7))' }}>
        <div style={{ position:'absolute', left:'50%', top:'50%',
          transform:'translate(-50%,-50%)', fontSize:32 }}>✨</div>
      </div>

      {stream && (
        <button onClick={snapPlay}
          style={{ position:'absolute', left:'50%', bottom:2, transform:'translateX(-50%)', zIndex:40,
            padding:'11px 22px', background: playSaved ? '#7FC97A' : '#FFD24D', color: playSaved ? '#fff' : '#7A4F0F',
            border:'3px solid #8b5a1f', borderRadius:16, boxShadow:'0 4px 0 #8b5a1f',
            fontFamily:'var(--font-disp)', fontWeight:800, fontSize:16, cursor:'pointer' }}>
          {playSaved ? '✓ 演奏照片已保存' : '📸 拍下我参与演奏的照片'}
        </button>
      )}
      {/* Camera open button — horizontally centered */}
      {!stream && (
        <button onClick={startCamera}
          style={{ position:'absolute', left:'50%', bottom:2, transform:'translateX(-50%)', zIndex:40,
            padding:'13px 27.9px', background:'#FFD24D', color:'#7A4F0F',
            border:'4px solid #8b5a1f', borderRadius:18, boxShadow:'0 5px 0 #8b5a1f',
            fontFamily:'var(--font-disp)', fontWeight:900, fontSize:17.7, cursor:'pointer',
            animation:'bob-x 2s ease-in-out infinite, rr-delay .35s ease .5s both' }}>
          📷 打开摄像头，加入演奏
        </button>
      )}

      {/* Camera preview bottom-right */}
      <div style={{ position:'absolute', right:20, bottom:20, zIndex:35,
        display:'flex', flexDirection:'column', alignItems:'flex-end', gap:6 }}>
        <video ref={videoRef} autoPlay playsInline muted
          style={{ width:200, height:150, borderRadius:12, border:'3px solid #8b5a1f',
            transform:'scaleX(-1)', background:'#000', display:stream?'block':'none',
            boxShadow:'0 4px 0 #8b5a1f' }}/>
        {stream && (
          <div style={{ background:'rgba(255,255,255,.92)', border:'2px solid #8b5a1f',
            borderRadius:8, padding:'4px 10px', fontSize:11, color:'#3a2818', fontWeight:700,
            display:'flex', gap:8 }}>
            <span style={{ opacity: triActive ? 1 : .3 }}>🔔</span>
            <span style={{ opacity: drumActive ? 1 : .3 }}>🪘</span>
            <span style={{ opacity: shakeActive ? 1 : .3 }}>🪇</span>
          </div>
        )}
      </div>
    </div>
  );
}

Object.assign(window, { MusicStage });
