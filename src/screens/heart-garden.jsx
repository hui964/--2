// 心晴花园 - Heart Garden
// 三阶段：种花 → 浇水 → 表情互动（控制天气）

const FLOWER_TYPES = [
  { id:'daisy',     name:'小雏菊', image:RES('assets/fl-daisy.png'),     color:'#FFEDA8', tone: 523.25 },
  { id:'morning',   name:'牵牛花', image:RES('assets/fl-morning.png'),   color:'#B8A8E0', tone: 587.33 },
  { id:'china',     name:'月季花', image:RES('assets/fl-china.png'),     color:'#FF8AB8', tone: 659.25 },
  { id:'lavender',  name:'薰衣草', image:RES('assets/fl-lavender.png'),  color:'#9D7AD9', tone: 698.46 },
  { id:'sunflower', name:'向日葵', image:RES('assets/fl-sunflower.png'), color:'#FFC34D', tone: 783.99 },
  { id:'tulip',     name:'郁金香', image:RES('assets/fl-tulip.png'),     color:'#FF8AB8', tone: 880.00 },
  { id:'rose',      name:'玫瑰花', image:RES('assets/fl-rose.png'),      color:'#E85A6F', tone: 987.77 },
  { id:'hydrangea', name:'绣球花', image:RES('assets/fl-hydrangea.png'), color:'#B8A8E0', tone: 1046.5 },
];

function HeartGarden({ onClose }) {
  const [flower, setFlower] = React.useState(FLOWER_TYPES[0]);
  const [plants, setPlants] = React.useState([]); // {x,y,flower,growth:0-3}
  const [cursor, setCursor] = React.useState({ x: 50, y: 60 });
  const [hint, setHint] = React.useState('选择喜欢的花，种在土地上吧！');
  const [stage, setStage] = React.useState('plant'); // plant | water | bloom | expression
  const [weather, setWeather] = React.useState('sun'); // sun | rain | wind | sparkle | breeze
  const [stream, setStream] = React.useState(null);
  const [modelReady, setModelReady] = React.useState(false);
  const [expressions, setExpressions] = React.useState(null);
  React.useEffect(() => {
    if (window.RR_bgm) window.RR_bgm.push('assets/bgm-garden.mp3', 0.35);
    return () => { if (window.RR_bgm) window.RR_bgm.pop(); };
  }, []);
  const videoRef = React.useRef(null);
  const stageRef = React.useRef(stage);
  const flowerRef = React.useRef(flower);
  const plantsRef = React.useRef(plants);
  const hoverTimer = React.useRef(null);
  React.useEffect(()=>{ stageRef.current = stage; }, [stage]);
  React.useEffect(()=>{ flowerRef.current = flower; }, [flower]);
  React.useEffect(()=>{ plantsRef.current = plants; }, [plants]);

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

  const [modelStatus, setModelStatus] = React.useState('idle'); // idle | loading | ready | failed
  // Lazy load face-api — load on enter, also pre-load when camera starts
  const loadFaceApi = async () => {
    if (window.faceapi && modelReady) return true;
    setModelStatus('loading');
    return new Promise((resolve) => {
      const tryLoad = async () => {
        const sources = [
          'https://justadudewhohacks.github.io/face-api.js/weights',
          'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@master/weights',
          'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights',
          'https://unpkg.com/face-api.js@0.22.2/weights',
        ];
        for (const url of sources) {
          try {
            await window.faceapi.nets.tinyFaceDetector.loadFromUri(url);
            await window.faceapi.nets.faceExpressionNet.loadFromUri(url);
            setModelReady(true); setModelStatus('ready'); resolve(true); return;
          } catch(e){ console.warn('face-api load failed from', url, e); continue; }
        }
        setModelStatus('failed');
        resolve(false);
      };
      if (window.faceapi) { tryLoad(); return; }
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/dist/face-api.min.js';
      s.onload = tryLoad;
      s.onerror = (err) => { console.warn('face-api script failed', err); setModelStatus('failed'); resolve(false); };
      document.body.appendChild(s);
    });
  };
  React.useEffect(()=>{ if (stream) loadFaceApi(); }, [stream]);

  const [outOfView, setOutOfView] = React.useState(false);
  // Hand tracking via skin-tone center on FULL camera frame
  React.useEffect(()=>{
    if (!stream || !videoRef.current) return;
    const v = videoRef.current;
    const c = document.createElement('canvas');
    c.width = 160; c.height = 90;
    const cx = c.getContext('2d', { willReadFrequently:true });
    let stopped = false;
    let hoverPos = null;
    let hoverStart = 0;
    let openHandStart = 0;
    let outFrames = 0;
    const loop = () => {
      if (stopped) return;
      try {
        cx.drawImage(v, 0, 0, 160, 90);
        const d = cx.getImageData(0,0,160,90).data;
        let sx=0, sy=0, n=0;
        for (let i=0;i<d.length;i+=4) {
          const r=d[i], g=d[i+1], b=d[i+2];
          if (r>95 && g>40 && b>20 && r>g && r>b && (r-g)>15) {
            const idx = i/4; sx += idx%160; sy += Math.floor(idx/160); n++;
          }
        }
        if (n > 60) {
          outFrames = 0;
          if (outOfView) setOutOfView(false);
          // Map from full camera frame to full screen (mirrored x)
          // Expand mapping so small hand movements cover full screen
          const rawX = (sx/n)/160;
          const rawY = (sy/n)/90;
          // Use 0.15-0.85 of frame as full 0-100% screen for easier reach
          const x = Math.max(0, Math.min(100, ((1 - rawX) - 0.15) / 0.70 * 100));
          const y = Math.max(0, Math.min(100, (rawY - 0.15) / 0.70 * 100));
          const area = n/(160*90);
          setCursor({ x, y });

          // Stage: plant — hover 800ms on garden
          if (stageRef.current === 'plant' && y > 35) {
            if (!hoverPos || Math.hypot(hoverPos.x-x, hoverPos.y-y) > 6) {
              hoverPos = { x, y }; hoverStart = performance.now();
            } else if (performance.now() - hoverStart > 800) {
              const f = flowerRef.current;
              const newPlant = { x, y, flower:f, growth:0, id:Math.random() };
              setPlants(p => [...p, newPlant]);
              plantsRef.current = [...plantsRef.current, newPlant];
              setStage('water');
              setHint('🌱 种下啦！张开小手，给花苞浇点水。');
              try {
                const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
                const o=ctx.createOscillator(), g=ctx.createGain();
                o.frequency.value=880; o.type='triangle'; o.connect(g); g.connect(ctx.destination);
                g.gain.setValueAtTime(.001,ctx.currentTime); g.gain.exponentialRampToValueAtTime(.2,ctx.currentTime+.02);
                g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.4);
                o.start(); o.stop(ctx.currentTime+.42);
              } catch(_){}
              hoverPos = null;
            }
          }
          // Stage: water — open palm detection (larger threshold for full frame)
          if (stageRef.current === 'water') {
            if (area > .08) {
              if (!openHandStart) openHandStart = performance.now();
              else if (performance.now() - openHandStart > 700) {
                setPlants(p => p.map((pl,i) => i === p.length-1 ? {...pl, growth: 3} : pl));
                setStage('bloom');
                setHint('🌸 花开啦！试着做一个表情，看看花园会发生什么。');
                try {
                  const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
                  [523, 659, 784, 988].forEach((f,i)=>{
                    const o=ctx.createOscillator(), gg=ctx.createGain();
                    o.frequency.value=f; o.type='triangle'; o.connect(gg); gg.connect(ctx.destination);
                    const t=ctx.currentTime+i*.1;
                    gg.gain.setValueAtTime(.001,t); gg.gain.exponentialRampToValueAtTime(.18,t+.02);
                    gg.gain.exponentialRampToValueAtTime(.001,t+.35);
                    o.start(t); o.stop(t+.4);
                  });
                } catch(_){}
                openHandStart = 0;
                setTimeout(()=>{ setStage('expression'); loadFaceApi(); }, 1800);
              }
            } else {
              openHandStart = 0;
            }
          }
        } else {
          outFrames++;
          if (outFrames > 30 && !outOfView) setOutOfView(true);
        }
      } catch(_){}
      requestAnimationFrame(loop);
    };
    loop();
    return () => { stopped = true; };
  }, [stream, outOfView]);

  // Face expression loop: run whenever camera + model + plant exists (not stage-gated)
  React.useEffect(()=>{
    if (!stream || !modelReady || !videoRef.current) return;
    if (plants.length === 0) return;
    let stopped = false;
    const detect = async () => {
      if (stopped) return;
      try {
        const v = videoRef.current;
        if (!v || v.readyState < 2) { setTimeout(detect, 200); return; }
        const det = await window.faceapi
          .detectSingleFace(v, new window.faceapi.TinyFaceDetectorOptions({ inputSize:320, scoreThreshold:.3 }))
          .withFaceExpressions();
        if (det && det.expressions) {
          const e = det.expressions;
          setExpressions(e);
          const map = { happy:'sun', sad:'rain', angry:'wind', surprised:'sparkle', neutral:'breeze' };
          let best = 'breeze', bestVal = 0;
          for (const k of Object.keys(map)) {
            if ((e[k] || 0) > bestVal) { bestVal = e[k]; best = map[k]; }
          }
          if (bestVal > 0.15) {
            setWeather(best);
            if (window.RR_log) {
              const lbl = { sun:'开心', rain:'难过', wind:'生气', sparkle:'惊讶', breeze:'平静' }[best];
              if (window.__rrGardenExpr !== best) { window.__rrGardenExpr = best; window.RR_log('garden', { zone:'garden', action:'expression', weather: best, expressionZh: lbl }); }
            }
          }
        }
      } catch(err){ console.warn('detect err', err); }
      setTimeout(detect, 350);
    };
    detect();
    return ()=>{ stopped = true; };
  }, [stream, modelReady, plants.length]);

  // Weather ambient sound — only during the camera/expression phase (not on planting)
  React.useEffect(()=>{
    if (!stream) return;
    let ctx, nodes = [], stopFns = [];
    try {
      ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
    } catch(_){ return; }

    const stopAll = () => {
      stopFns.forEach(fn => { try { fn(); } catch(_){} });
      stopFns = []; nodes = [];
    };

    if (weather === 'sun') {
      // Sunlight: pentatonic harp arpeggio (calm + bright)
      const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
      let i = 0;
      const playNext = () => {
        const f = scale[i % scale.length]; i++;
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = f; o.type = 'sine';
        o.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(.001, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(.13, ctx.currentTime + .03);
        g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + 1.2);
        o.start(); o.stop(ctx.currentTime + 1.25);
      };
      playNext();
      const iv = setInterval(playNext, 600);
      stopFns.push(()=>clearInterval(iv));
    } else if (weather === 'rain') {
      // Rain: lowpass-filtered white noise + soft chimes
      const bufSize = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i=0;i<bufSize;i++) data[i] = (Math.random()*2-1)*.5;
      const src = ctx.createBufferSource();
      src.buffer = buf; src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass'; filter.frequency.value = 1800;
      const gain = ctx.createGain(); gain.gain.value = .12;
      src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
      src.start();
      stopFns.push(()=>{ gain.gain.linearRampToValueAtTime(0, ctx.currentTime+.3); setTimeout(()=>src.stop(), 400); });
    } else if (weather === 'wind') {
      // Orange sky: warm cello-like sustained low chord
      [196, 261.63, 329.63].forEach(f=>{
        const o = ctx.createOscillator(), g = ctx.createGain();
        const lfo = ctx.createOscillator(), lfoG = ctx.createGain();
        o.frequency.value = f; o.type = 'sawtooth';
        lfo.frequency.value = 4; lfoG.gain.value = 2;
        lfo.connect(lfoG); lfoG.connect(o.frequency);
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass'; filter.frequency.value = 800;
        o.connect(filter); filter.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(0, ctx.currentTime);
        g.gain.linearRampToValueAtTime(.05, ctx.currentTime + 1.5);
        o.start(); lfo.start();
        stopFns.push(()=>{ g.gain.linearRampToValueAtTime(0, ctx.currentTime+.3); setTimeout(()=>{ o.stop(); lfo.stop(); }, 400); });
      });
    } else if (weather === 'sparkle') {
      // Twinkle: music-box arpeggio - higher pentatonic
      const notes = [1046.5, 1318.5, 1568, 2093, 1568, 1318.5];
      let i = 0;
      const playNext = () => {
        const f = notes[i % notes.length]; i++;
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = f; o.type = 'sine';
        o.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(.001, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(.12, ctx.currentTime + .02);
        g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + .5);
        o.start(); o.stop(ctx.currentTime + .55);
      };
      playNext();
      const iv = setInterval(playNext, 280);
      stopFns.push(()=>clearInterval(iv));
    } else if (weather === 'breeze') {
      // Breeze: soft wind whoosh (low filtered noise) + gentle pad
      const bufSize = ctx.sampleRate * 3;
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i=0;i<bufSize;i++) data[i] = (Math.random()*2-1)*.3;
      const src = ctx.createBufferSource();
      src.buffer = buf; src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass'; filter.frequency.value = 600; filter.Q.value = .5;
      const gain = ctx.createGain(); gain.gain.value = 0;
      src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
      // LFO on gain to make wind swell
      const lfo = ctx.createOscillator(), lfoG = ctx.createGain();
      lfo.frequency.value = .3; lfoG.gain.value = .04;
      lfo.connect(lfoG); lfoG.connect(gain.gain);
      gain.gain.value = .05;
      src.start(); lfo.start();
      stopFns.push(()=>{ gain.gain.linearRampToValueAtTime(0, ctx.currentTime+.3); setTimeout(()=>{ src.stop(); lfo.stop(); }, 400); });
    }
    return stopAll;
  }, [weather, stream]);

  const plantManually = (e) => {
    if (stage !== 'plant' && stage !== 'expression') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width * 100;
    const y = (e.clientY - rect.top) / rect.height * 100;
    // Ground occupies bottom 45% of screen. Click coords are within ground container.
    // Plant at the actual click position within the ground (grass area).
    const screenY = 55 + (y * 0.45);
    // Constrain to grassy bottom half of ground (avoid sky-ish top edge)
    const yClamp = Math.max(62, Math.min(96, screenY));
    const newPlant = { x, y: yClamp, flower, growth:3, id:Math.random() };
    setPlants(p => [...p, newPlant]);
    if (window.RR_log) window.RR_log('garden', { zone:'garden', action:'plant', flower: flower.name || flower.id });
    if (stage === 'plant') {
      setStage('expression');
      setHint('🌸 种好啦！打开摄像头，做不同的表情，看看花园会发生什么。');
      loadFaceApi();
    }
  };
  const waterClick = () => {
    if (stage !== 'water') return;
    setPlants(p => p.map((pl,i) => i === p.length-1 ? {...pl, growth: 3} : pl));
    setStage('bloom');
    setHint('🌸 花开啦！试着做一个表情，看看花园会发生什么。');
    setTimeout(()=>{ setStage('expression'); loadFaceApi(); }, 1800);
  };

  const replant = () => {
    setStage('plant');
    setHint('选择喜欢的花，种在土地上吧！');
    setWeather('sun');
  };

  const [gardenSaved, setGardenSaved] = React.useState(false);
  const gardenRootRef = React.useRef(null);
  const snapGarden = () => {
    try {
      const root = gardenRootRef.current; if (!root) return;
      const rect = root.getBoundingClientRect();
      const W = 480, H = Math.round(W * (rect.height/rect.width));
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d');
      // 1) real gradient sky (matches the live interface)
      const stops = {
        sun:     [['#FFE9A8',0],['#FFD075',.35],['#B5DDF4',.70],['#C8E4B0',1]],
        rain:    [['#6B8AA8',0],['#8AA4C0',.5],['#97B098',1]],
        wind:    [['#FFA567',0],['#FF7E5F',.4],['#C97A4A',.8],['#8B6940',1]],
        sparkle: [['#B5D8FF',0],['#FFE8FF',.5],['#FFE89A',1]],
        breeze:  [['#BCE4F0',0],['#D8EDF3',.35],['#E8F5DC',.70],['#C5E4A8',1]],
      }[weather] || [['#BCE4F0',0],['#C5E4A8',1]];
      const grad = g.createLinearGradient(0,0,0,H); stops.forEach(([col,p])=>grad.addColorStop(p,col));
      g.fillStyle = grad; g.fillRect(0,0,W,H);
      // 2) sun disc for sunny weather
      if (weather==='sun'){ g.fillStyle='rgba(255,224,138,.9)'; g.beginPath(); g.arc(W*0.86,H*0.18,34,0,7); g.fill(); }
      // 3) draw every real flower image + video at its on-screen position
      const sx = W/rect.width, sy = H/rect.height;
      root.querySelectorAll('img, video').forEach(el => {
        try {
          if (el.tagName==='VIDEO' && (!el.videoWidth || el.readyState<2)) return;
          if (el.tagName==='IMG' && !(el.complete && el.naturalWidth)) return;
          const r = el.getBoundingClientRect();
          if (r.width<3 || r.height<3 || r.bottom<rect.top || r.top>rect.bottom) return;
          g.drawImage(el, (r.left-rect.left)*sx, (r.top-rect.top)*sy, r.width*sx, r.height*sy);
        } catch(_){}
      });
      const url=c.toDataURL('image/jpeg', 0.78);
      const list=JSON.parse(localStorage.getItem('garden-photos')||'[]');
      list.push({ url, ts:Date.now() }); localStorage.setItem('garden-photos', JSON.stringify(list.slice(-6)));
      setGardenSaved(true); setTimeout(()=>setGardenSaved(false),1800);
    } catch(_){}
  };

  // ── Weather backgrounds
  const skyByWeather = {
    sun:     'linear-gradient(180deg, #FFE9A8 0%, #FFD075 35%, #B5DDF4 70%, #C8E4B0 100%)',
    rain:    'linear-gradient(180deg, #6B8AA8 0%, #8AA4C0 50%, #97B098 100%)',
    wind:    'linear-gradient(180deg, #FFA567 0%, #FF7E5F 40%, #C97A4A 80%, #8B6940 100%)',
    sparkle: 'linear-gradient(180deg, #B5D8FF 0%, #FFE8FF 50%, #FFE89A 100%)',
    breeze:  'linear-gradient(180deg, #BCE4F0 0%, #D8EDF3 35%, #E8F5DC 70%, #C5E4A8 100%)',
  };

  return (
    <div ref={gardenRootRef} style={{ position:'fixed', inset:0, zIndex:320, overflow:'hidden',
      background: skyByWeather[weather], transition:'background 1.5s ease' }}>

      {/* Sun / weather indicator */}
      {weather === 'sun' && (
        <div style={{ position:'absolute', right:'8%', top:'8%', width:120, height:120,
          borderRadius:'50%', background:'radial-gradient(circle, #FFE89A, #FFD24D 60%, transparent 75%)',
          boxShadow:'0 0 80px #FFE08A', animation:'bob 4s ease-in-out infinite', pointerEvents:'none' }}/>
      )}
      {/* Weather: rain */}
      {weather === 'rain' && [...Array(40)].map((_,i)=>(
        <div key={i} style={{ position:'absolute', left:`${(i*7)%100}%`, top:-20,
          width:3, height:18, background:'rgba(255,255,255,.6)', borderRadius:3,
          animation:`rain 1s linear ${(i%10)*.1}s infinite`, pointerEvents:'none' }}/>
      ))}
      {/* Weather: wind — no leaves; orange heat shimmer */}
      {weather === 'wind' && [...Array(8)].map((_,i)=>(
        <div key={`flame${i}`} style={{ position:'absolute',
          left:`${(i*13)%100}%`, top:`${15+(i*9)%30}%`,
          width: 80, height: 80, borderRadius:'50%',
          background:'radial-gradient(circle, rgba(255,180,80,.4), transparent 65%)',
          pointerEvents:'none', mixBlendMode:'screen',
          animation:`bob ${2+(i%3)*.5}s ease-in-out ${i*.4}s infinite` }}/>
      ))}
      {weather === 'sparkle' && [...Array(28)].map((_,i)=>(
        <div key={i} style={{ position:'absolute',
          left:`${(i*11)%100}%`, top:`${(i*17)%80}%`,
          fontSize: 18+(i%4)*6, pointerEvents:'none',
          animation:`twinkle 1.8s ease-in-out ${i*.1}s infinite` }}>
          {['⭐','✨','🌟','💫'][i%4]}
        </div>
      ))}
      {weather === 'sparkle' && (
        <div style={{ position:'absolute', inset:0, pointerEvents:'none',
          background:'radial-gradient(circle at 50% 50%, rgba(255,255,255,.4) 0%, transparent 60%)',
          animation:'twinkle 2s ease-in-out infinite' }}/>
      )}
      {/* Happy rainbow — shows whenever camera detects happy (weather=sun) */}
      {weather === 'sun' && stream && (
        <svg viewBox="0 0 1000 400" preserveAspectRatio="none"
          style={{ position:'absolute', left:0, right:0, top:'10%', width:'100%', height:'40%', pointerEvents:'none' }}>
          {['#FF6F6F','#FFAE5A','#FFE26B','#7FC97A','#6FC6E6','#9D7AD9'].map((c,i)=>(
            <path key={i} d="M 100 400 A 400 400 0 0 1 900 400"
              fill="none" stroke={c} strokeWidth="14"
              style={{ transform:`translateY(${i*16}px)`, opacity:.7 }}/>
          ))}
        </svg>
      )}
      {weather === 'sun' && stream && [...Array(16)].map((_,i)=>(
        <div key={i} style={{ position:'absolute',
          left:`${(i*9)%100}%`, top:-20, fontSize:20,
          pointerEvents:'none',
          animation:`petal-fall ${8+(i%4)}s linear ${i*.5}s infinite` }}>🌸</div>
      ))}

      {/* Ground */}
      <div onClick={plantManually} style={{ position:'absolute', left:0, right:0, bottom:0, height:'45%',
        background: weather==='rain'
          ? 'linear-gradient(180deg, #5C8C5C 0%, #4A7A4A 100%)'
          : weather==='wind'
          ? 'linear-gradient(180deg, #B8985A 0%, #8B6F40 100%)'
          : 'linear-gradient(180deg, #9DC97A 0%, #7AB45A 60%, #5C9648 100%)',
        cursor:'crosshair',
        transition:'background 1.5s ease', zIndex:10 }}/>

      {/* Grass tufts */}
      {[...Array(14)].map((_,i)=>(
        <div key={i} style={{ position:'absolute', bottom:'5%',
          left:`${(i*7+3)%96}%`, fontSize:24, pointerEvents:'none',
          animation: weather==='wind' ? 'grass-sway .4s ease-in-out infinite'
            : weather==='breeze' ? 'grass-sway 2.4s ease-in-out infinite'
            : 'grass-sway 3s ease-in-out infinite' }}>🌿</div>
      ))}

      {/* Plants on ground */}
      {plants.map((pl, i) => (
        <div key={pl.id} style={{ position:'absolute', left:`${pl.x}%`, top:`${pl.y}%`,
          transform:'translate(-50%, -100%)', zIndex: 15,
          fontSize: pl.growth === 0 ? 28 : pl.growth === 3 ? 64 : 44,
          transition:'font-size 1.5s ease',
          animation: weather==='rain' ? 'flower-droop 3s ease-in-out infinite'
            : weather==='sun' || weather==='breeze' ? 'bob 3s ease-in-out infinite'
            : 'bob 1s ease-in-out infinite',
          filter:'drop-shadow(0 4px 6px rgba(0,0,0,.25))', pointerEvents:'none' }}>
          {pl.growth === 0 ? '🌱' : pl.flower.image ? (
            <img src={pl.flower.image} alt="" style={{ width: pl.growth === 3 ? 96 : 64, height:'auto', display:'block' }}/>
          ) : pl.flower.icon}
        </div>
      ))}

      {/* Cursor / hand indicator — bigger, prominent */}
      {(stream || true) && !outOfView && (
        <div style={{ position:'absolute', left:`${cursor.x}%`, top:`${cursor.y}%`,
          transform:'translate(-50%, -50%)',
          width:100, height:100, borderRadius:'50%',
          background:'radial-gradient(circle, rgba(255,232,154,.85) 0%, rgba(255,210,77,.45) 40%, transparent 75%)',
          pointerEvents:'none', zIndex:30, mixBlendMode:'screen',
          transition:'left .1s linear, top .1s linear',
          animation:'bob 2s ease-in-out infinite',
          filter:'drop-shadow(0 0 12px rgba(255,210,77,.7))' }}>
          <div style={{ position:'absolute', left:'50%', top:'50%',
            transform:'translate(-50%,-50%)', fontSize:36 }}>
            {stage === 'water' ? '💧' : stage === 'plant' ? '🌱' : '✨'}
          </div>
        </div>
      )}
      {outOfView && stream && (
        <div style={{ position:'absolute', left:'50%', top:'50%', transform:'translate(-50%,-50%)',
          zIndex:31, background:'rgba(255,255,255,.95)', border:'3px solid #8b5a1f', borderRadius:18,
          padding:'14px 26px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
          fontSize:18, boxShadow:'0 4px 0 #8b5a1f',
          animation:'bob 1.6s ease-in-out infinite' }}>
          ✋ 小手回来一点，花园就能看到你啦。
        </div>
      )}

      {/* Title */}
      <div style={{ position:'absolute', left:20, top:18, zIndex:50, pointerEvents:'none',
        background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
        padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
        fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>🌷 心晴花园</div>
      <button onClick={onClose} aria-label="返回"
        style={{ position:'absolute', right:20, top:18, zIndex:50,
          width:54, height:54, background:'#fff', border:'3px solid #3a2818',
          borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>

      {/* Hint */}
      <div style={{ position:'absolute', left:'50%', top:80, transform:'translateX(-50%)',
        background:'rgba(255,255,255,.95)', border:'3px solid #8b5a1f', borderRadius:18,
        padding:'10px 22px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
        fontSize:18, boxShadow:'0 4px 0 #8b5a1f', zIndex:40, textAlign:'center',
        animation:'bob-x 2.4s ease-in-out infinite, rr-delay .35s ease .5s both' }}>{hint}</div>

      {/* Left flower picker — icons only */}
      <div style={{ position:'absolute', left:18, top:'18%', zIndex:35,
        display:'flex', flexDirection:'column', gap:7, maxHeight:'78%', overflowY:'auto' }}>
        {FLOWER_TYPES.map(f => (
          <button key={f.id} onClick={()=>setFlower(f)}
            style={{ display:'flex', alignItems:'center', gap:8,
              background: flower.id===f.id ? f.color : 'rgba(255,255,255,.92)',
              border: flower.id===f.id ? '3px solid #3a2818' : '2px solid #8b5a1f',
              borderRadius:14, boxShadow: flower.id===f.id ? '0 3px 0 #3a2818' : '0 2px 0 #8b5a1f',
              cursor:'pointer', padding:'4px 12px 4px 4px' }}>
            <span style={{ width:46, height:46, borderRadius:'50%', background:'#fff',
              display:'grid', placeItems:'center', overflow:'hidden', flexShrink:0,
              border:'1px solid #e0d0b0' }}>
              <img src={f.image} alt="" style={{ width:'92%', height:'92%', objectFit:'contain' }}/>
            </span>
            <span style={{ fontFamily:'var(--font-disp)', fontWeight:800, fontSize:15,
              color:'#3a2818', whiteSpace:'nowrap' }}>{f.name}</span>
          </button>
        ))}
      </div>

      {/* Bottom-right camera preview */}
      <div style={{ position:'absolute', right:20, bottom:20, zIndex:35,
        display:'flex', flexDirection:'column', alignItems:'flex-end', gap:6 }}>
        <video ref={videoRef} autoPlay playsInline muted
          style={{ width:200, height:150, borderRadius:12, border:'3px solid #8b5a1f',
            transform:'scaleX(-1)', background:'#000', display:stream?'block':'none',
            boxShadow:'0 4px 0 #8b5a1f' }}/>
        {stream && (
          <div style={{ background:'rgba(255,255,255,.92)', border:'2px solid #8b5a1f',
            borderRadius:8, padding:'4px 10px', fontSize:11, color:'#3a2818', fontWeight:700,
            display:'flex', flexDirection:'column', alignItems:'flex-end', gap:3 }}>
            <div>
              {modelStatus === 'ready' && '✓ 表情识别已开启'}
              {modelStatus === 'loading' && '✨ 识别模型加载中…'}
              {modelStatus === 'failed' && (
                <button onClick={()=>loadFaceApi()}
                  style={{ background:'#FFD24D', color:'#7A4F0F', border:'1px solid #8b5a1f',
                    borderRadius:6, padding:'2px 8px', cursor:'pointer', fontSize:11, fontWeight:800 }}>
                  🔄 重新加载识别
                </button>
              )}
              {modelStatus === 'idle' && '⏳ 准备识别…'}
            </div>
            <div>
              {stage === 'plant' && '🌱 种花阶段'}
              {stage === 'expression' && '🌈 表情花园'}
            </div>
          </div>
        )}
        {stage === 'expression' && expressions && (
          <div style={{ background:'rgba(255,255,255,.92)', border:'2px solid #8b5a1f',
            borderRadius:8, padding:'4px 10px', fontSize:11, color:'#3a2818', maxWidth:200 }}>
            {Object.entries(expressions).sort((a,b)=>b[1]-a[1]).slice(0,2).map(([k,v])=>(
              <div key={k}>{({happy:'开心',sad:'难过',angry:'生气',surprised:'惊讶',neutral:'平静',fearful:'害怕',disgusted:'讨厌'})[k]||k}: {Math.round(v*100)}%</div>
            ))}
          </div>
        )}
      </div>

      {/* Camera open button (center-bottom) */}
      {stream && plants.length > 0 && (
        <button onClick={snapGarden}
          style={{ position:'absolute', left:'50%', bottom:30, transform:'translateX(-50%)', zIndex:40,
            padding:'11px 22px', background: gardenSaved ? '#7FC97A' : '#FFD24D', color: gardenSaved ? '#fff' : '#7A4F0F',
            border:'3px solid #8b5a1f', borderRadius:16, boxShadow:'0 4px 0 #8b5a1f',
            fontFamily:'var(--font-disp)', fontWeight:800, fontSize:16, cursor:'pointer' }}>
          {gardenSaved ? '✓ 花园照片已保存' : '📸 拍下我的花园照片'}
        </button>
      )}
      {!stream && (
        <button onClick={startCamera}
          style={{ position:'absolute', left:'50%', bottom:30, transform:'translateX(-50%)', zIndex:40,
            padding:'14px 30px', background:'#FFD24D', color:'#7A4F0F',
            border:'4px solid #8b5a1f', borderRadius:18, boxShadow:'0 5px 0 #8b5a1f',
            fontFamily:'var(--font-disp)', fontWeight:900, fontSize:19, cursor:'pointer',
            animation:'bob-x 2s ease-in-out infinite, rr-delay .35s ease .5s both' }}>
          📷 打开摄像头
        </button>
      )}
      {stage === 'water' && (
        <button onClick={waterClick}
          style={{ position:'absolute', left:'50%', bottom:30, transform:'translateX(-50%)', zIndex:40,
            padding:'10px 20px', background:'#88C4F0', color:'#fff',
            border:'3px solid #8b5a1f', borderRadius:14, boxShadow:'0 3px 0 #8b5a1f',
            fontFamily:'var(--font-disp)', fontWeight:800, fontSize:16, cursor:'pointer' }}>
          💧 浇水（或张开小手）
        </button>
      )}
      {(stage === 'expression' || stage === 'bloom') && false && (
        <button onClick={replant}
          style={{ position:'absolute', left:'50%', bottom:30, transform:'translateX(-50%)', zIndex:40,
            padding:'10px 20px', background:'#FFD24D', color:'#7A4F0F',
            border:'3px solid #8b5a1f', borderRadius:14, boxShadow:'0 3px 0 #8b5a1f',
            fontFamily:'var(--font-disp)', fontWeight:800, fontSize:16, cursor:'pointer' }}>
          🌱 再种一朵
        </button>
      )}
    </div>
  );
}

Object.assign(window, { HeartGarden });
