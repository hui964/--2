// 心情日记本 - Mood Diary (rewritten)
// Multi-select 12 emotions + other, thermometer, rainbow river, dynamic bg,
// comfort choice, magic canvas (glow brush + stickers + AI transform), voice/text.

const DIARY_EMOTIONS = [
  { id:'happy',     zh:'高兴', emoji:'😄', color:'#FFD24D' },
  { id:'sad',       zh:'难过', emoji:'😢', color:'#5B9BD5' },
  { id:'angry',     zh:'生气', emoji:'😠', color:'#E85A5A' },
  { id:'fear',      zh:'害怕', emoji:'😨', color:'#9D7AD9' },
  { id:'surprise',  zh:'惊讶', emoji:'😲', color:'#FF8AB8' },
  { id:'grievance', zh:'委屈', emoji:'🥺', color:'#D8B4D8' },
  { id:'nervous',   zh:'紧张', emoji:'😰', color:'#FFA56B' },
  { id:'disappoint',zh:'失望', emoji:'😞', color:'#A89BB8' },
  { id:'pride',     zh:'骄傲', emoji:'😎', color:'#FFC34D' },
  { id:'lonely',    zh:'孤单', emoji:'🥲', color:'#88A8C8' },
  { id:'shy',       zh:'害羞', emoji:'🙈', color:'#FFB6E1' },
  { id:'calm',      zh:'平静', emoji:'😌', color:'#7FC97A' },
];

const DIARY_REPLIES = {
  happy:     ['哇！今天一定发生了愉快的事情！', '你的笑容真好看呀！', '把这份开心记下来吧！'],
  sad:       ['难过的时候哭一哭也没关系。', '抱抱你，我会一直陪着你。', '说出来，心里会轻一点哦。'],
  angry:     ['你已经很努力在表达自己了。', '生气是正常的，慢慢来。', '深呼吸一下，会舒服一点。'],
  fear:      ['害怕的时候，我陪你一起。', '你很勇敢，愿意说出来。', '别怕，灯一直亮着呢。'],
  surprise:  ['哇，发生了什么有趣的事？', '惊喜总是让人眼睛亮亮的！', '快告诉我是什么吧！'],
  grievance: ['受委屈了，我懂你的感受。', '你的心情很重要，我都听见了。', '抱抱，你已经很棒了。'],
  nervous:   ['紧张说明你很在意呀。', '慢慢呼吸，我陪着你。', '一步一步来，没关系的。'],
  disappoint:['没关系，下次还有机会。', '失望也是一种很真实的心情。', '你已经尽力啦，真棒。'],
  pride:     ['你做到了，真为你骄傲！', '昂起小脑袋，你很厉害！', '这份自豪值得记下来！'],
  lonely:    ['一个人的时候，我陪你。', '孤单的时候，可以找人说说话。', '你并不孤单哦。'],
  shy:       ['害羞也很可爱呀。', '慢慢来，不用着急。', '你愿意分享，已经很勇敢了。'],
  calm:      ['平平静静，真好。', '这种安安静静的感觉真舒服。', '保持这份平静吧。'],
  other:     ['谢谢你愿意告诉我你的心情。', '每一种感觉都值得被记住。', '说出来真好。'],
};

const COMFORT_OPTIONS = [
  { id:'hug',     zh:'抱抱我', emoji:'🤗' },
  { id:'listen',  zh:'听我说', emoji:'👂' },
  { id:'play',    zh:'和我玩', emoji:'🎈' },
  { id:'quiet',   zh:'安静一下', emoji:'🤫' },
  { id:'cheer',   zh:'给我鼓励', emoji:'💪' },
  { id:'breathe', zh:'一起深呼吸', emoji:'🌬️' },
  { id:'hold',    zh:'牵牵我的手', emoji:'🤝' },
  { id:'company', zh:'陪我坐一坐', emoji:'🪑' },
  { id:'story',   zh:'给我讲故事', emoji:'📚' },
  { id:'other',   zh:'其他', emoji:'💬' },
];

const STICKERS = ['☁️','💧','🌞','❤️','🔥','🌈','🍃','⭐','🌸','⚡','🌙','✨'];

// ── Dynamic background per dominant emotion
function DiaryBackground({ emotions }) {
  const dom = emotions[emotions.length - 1]; // latest selected drives bg
  if (!dom) return null;
  if (dom === 'happy') {
    return (
      <div style={{ position:'absolute', inset:0, zIndex:0, pointerEvents:'none', overflow:'hidden' }}>
        <svg viewBox="0 0 1000 300" preserveAspectRatio="none" style={{ position:'absolute', top:'4%', left:0, width:'100%', height:'40%', animation:'bob 5s ease-in-out infinite' }}>
          {['#FF6F6F','#FFAE5A','#FFE26B','#7FC97A','#6FC6E6','#9D7AD9'].map((c,i)=>(
            <path key={i} d="M 80 300 A 420 420 0 0 1 920 300" fill="none" stroke={c} strokeWidth="16" style={{ transform:`translateY(${i*20}px)`, opacity:.5 }}/>
          ))}
        </svg>
        {[...Array(14)].map((_,i)=>(
          <div key={i} style={{ position:'absolute', left:`${(i*7+3)%100}%`, top:`${(i*13)%90}%`, fontSize:14+(i%3)*6, opacity:.5, animation:`rise 6s linear ${i*.4}s infinite` }}>🌸</div>
        ))}
      </div>
    );
  }
  if (dom === 'sad') {
    return (
      <div style={{ position:'absolute', inset:0, zIndex:0, pointerEvents:'none', overflow:'hidden', background:'linear-gradient(180deg, rgba(120,160,200,.18), transparent)' }}>
        {[...Array(40)].map((_,i)=>(
          <div key={i} style={{ position:'absolute', left:`${(i*2.5)%100}%`, top:-20, width:2, height:14, borderRadius:2, background:'rgba(91,155,213,.55)', animation:`rain 1.6s linear ${(i%10)*.15}s infinite` }}/>
        ))}
      </div>
    );
  }
  if (dom === 'angry') {
    return (
      <div style={{ position:'absolute', inset:0, zIndex:0, pointerEvents:'none', overflow:'hidden' }}>
        {[...Array(12)].map((_,i)=>(
          <div key={i} style={{ position:'absolute', left:`${(i*8+4)%100}%`, bottom:-10, fontSize:24+(i%3)*10, animation:`flame 1.4s ease-in-out ${(i%5)*.2}s infinite` }}>🔥</div>
        ))}
      </div>
    );
  }
  if (dom === 'fear') {
    return (
      <div style={{ position:'absolute', inset:0, zIndex:0, pointerEvents:'none', overflow:'hidden', background:'linear-gradient(180deg, rgba(40,30,70,.30), rgba(60,50,100,.12))' }}>
        <div style={{ position:'absolute', right:'10%', top:'10%', fontSize:80, filter:'drop-shadow(0 0 24px rgba(255,250,200,.7))', animation:'bob 4s ease-in-out infinite' }}>🌙</div>
        {[...Array(20)].map((_,i)=>(
          <div key={i} style={{ position:'absolute', left:`${(i*11)%100}%`, top:`${(i*17)%80}%`, fontSize:10, color:'#FFE89A', opacity:.6, animation:`twinkle ${2+(i%3)}s ease-in-out ${i*.2}s infinite` }}>✦</div>
        ))}
      </div>
    );
  }
  if (dom === 'calm') {
    return (
      <div style={{ position:'absolute', inset:0, zIndex:0, pointerEvents:'none', overflow:'hidden' }}>
        {[...Array(16)].map((_,i)=>(
          <div key={i} style={{ position:'absolute', left:`${(i*6)%100}%`, top:`${(i*13)%90}%`, fontSize:16+(i%3)*6, opacity:.55, animation:`drift-calm ${10+(i%5)}s linear ${i*.5}s infinite` }}>🌼</div>
        ))}
      </div>
    );
  }
  // generic soft particles
  const col = (DIARY_EMOTIONS.find(e=>e.id===dom)||{}).color || '#FFD24D';
  return (
    <div style={{ position:'absolute', inset:0, zIndex:0, pointerEvents:'none', overflow:'hidden' }}>
      {[...Array(14)].map((_,i)=>(
        <div key={i} style={{ position:'absolute', left:`${(i*7)%100}%`, top:`${(i*13)%90}%`, width:10, height:10, borderRadius:'50%', background:col, opacity:.3, animation:`bob ${3+(i%4)}s ease-in-out ${i*.3}s infinite` }}/>
      ))}
    </div>
  );
}

// ── Rainbow river that mixes selected emotion colors (wavy flowing stream)
function RainbowRiver({ emotions }) {
  const colors = emotions.map(id => (DIARY_EMOTIONS.find(e=>e.id===id)||{}).color).filter(Boolean);
  const stops = colors.length === 0 ? ['#dfe7ef','#eef2f6']
    : colors.length === 1 ? [colors[0], colors[0]] : colors;
  const gid = 'riverGrad';
  return (
    <div style={{ width:'100%', maxWidth:720 }}>
      <svg viewBox="0 0 720 120" preserveAspectRatio="none" style={{ width:'100%', height:90, display:'block', filter:'drop-shadow(0 6px 10px rgba(60,90,120,.25))' }}>
        <defs>
          <linearGradient id={gid} x1="0" x2="1" y1="0" y2="0">
            {stops.map((c,i)=>(<stop key={i} offset={`${(i/(stops.length-1||1))*100}%`} stopColor={c}/>))}
            <animate attributeName="x1" values="0;0.3;0" dur="6s" repeatCount="indefinite"/>
            <animate attributeName="x2" values="1;1.3;1" dur="6s" repeatCount="indefinite"/>
          </linearGradient>
        </defs>
        {/* river body — wavy band */}
        <path d="M0,60 C120,30 240,90 360,60 C480,30 600,90 720,60 L720,120 L0,120 Z" fill={`url(#${gid})`} opacity="0.9"/>
        <path d="M0,72 C120,42 240,102 360,72 C480,42 600,102 720,72 L720,120 L0,120 Z" fill={`url(#${gid})`} opacity="0.55"/>
        {/* white ripple highlights */}
        <path d="M0,56 C120,30 240,84 360,56 C480,30 600,84 720,56" fill="none" stroke="rgba(255,255,255,.6)" strokeWidth="2">
          <animate attributeName="d" dur="5s" repeatCount="indefinite"
            values="M0,56 C120,30 240,84 360,56 C480,30 600,84 720,56;
                    M0,60 C120,86 240,32 360,60 C480,86 600,32 720,60;
                    M0,56 C120,30 240,84 360,56 C480,30 600,84 720,56"/>
        </path>
        {[120,300,480,640].map((x,i)=>(
          <circle key={i} cx={x} cy={70+(i%2)*8} r="3" fill="rgba(255,255,255,.7)">
            <animate attributeName="opacity" values=".3;.9;.3" dur={`${2+i*.3}s`} repeatCount="indefinite"/>
          </circle>
        ))}
      </svg>
      {colors.length >= 3 && (
        <div className="pop-in" style={{ marginTop:6, padding:'8px 14px', background:'#FFFBF2',
          border:'2px dashed #C9881C', borderRadius:12, fontFamily:'var(--font-hand)',
          fontSize:16, color:'#7A4F0F', textAlign:'center' }}>
          🌈 原来心情有这么多颜色！所有的情绪都是正常的、应该被接纳的。
        </div>
      )}
    </div>
  );
}

// ── Vertical thermometer
function Thermometer({ value, onChange, color }) {
  const barRef = React.useRef(null);
  const setFromY = (clientY) => {
    const r = barRef.current.getBoundingClientRect();
    let pct = Math.round((1 - (clientY - r.top) / r.height) * 100);
    pct = Math.max(0, Math.min(100, pct));
    onChange(pct);
  };
  const down = (e) => {
    const move = (ev) => setFromY((ev.touches?ev.touches[0]:ev).clientY);
    move(e);
    const up = () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up); window.removeEventListener('touchmove', move); window.removeEventListener('touchend', up); };
    window.addEventListener('mousemove', move); window.addEventListener('mouseup', up);
    window.addEventListener('touchmove', move, {passive:false}); window.addEventListener('touchend', up);
  };
  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:6, width:80, flexShrink:0 }}>
      <div style={{ fontSize:12, color:'var(--ink-soft)', fontWeight:800, textAlign:'center' }}>🌡️ 强烈程度</div>
      <div style={{ position:'relative', flex:1, display:'flex', alignItems:'center' }}>
        <div ref={barRef} onMouseDown={down} onTouchStart={down}
          style={{ position:'relative', width:26, height:200, borderRadius:13,
            background:'#eee', border:'3px solid #8b5a1f', cursor:'pointer', overflow:'hidden' }}>
          <div style={{ position:'absolute', left:0, right:0, bottom:0, height:`${value}%`,
            background:`linear-gradient(180deg, ${color}, ${color}aa)`, transition:'height .1s' }}/>
        </div>
        {/* bulb */}
        <div style={{ position:'absolute', bottom:-14, left:'50%', transform:'translateX(-50%)',
          width:38, height:38, borderRadius:'50%', background:color, border:'3px solid #8b5a1f' }}/>
      </div>
      <div style={{ fontWeight:900, color, fontSize:16, marginTop:10 }}>{value}</div>
    </div>
  );
}

// ── Magic canvas: glow brush + stickers + AI transform
function MagicCanvas({ t, color, onSave }) {
  const canvasRef = React.useRef(null);
  const ctxRef = React.useRef(null);
  const drawingRef = React.useRef(false);
  const [strokeColor, setStrokeColor] = React.useState(color || '#FFB347');
  const [size, setSize] = React.useState(8);
  const [glow, setGlow] = React.useState(false);
  const [sticker, setSticker] = React.useState(null);
  const [aiArt, setAiArt] = React.useState(null);
  const usedStickersRef = React.useRef({ day:0, night:0 });
  const [aiLoading, setAiLoading] = React.useState(false);

  const initCanvas = () => {
    const c = canvasRef.current;
    if (!c) return null;
    const dpr = window.devicePixelRatio || 1;
    const rect = c.getBoundingClientRect();
    const w = rect.width || 480, h = rect.height || 300;
    if (c.width !== Math.round(w*dpr)) {
      c.width = w * dpr; c.height = h * dpr;
      const ctx = c.getContext('2d');
      ctx.scale(dpr, dpr); ctx.lineCap='round'; ctx.lineJoin='round';
      ctxRef.current = ctx;
    }
    return ctxRef.current;
  };
  React.useEffect(() => { const id = setTimeout(initCanvas, 60); return ()=>clearTimeout(id); }, []);
  React.useEffect(()=>{ setStrokeColor(color); }, [color]);

  const pos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const p = e.touches ? e.touches[0] : e;
    return { x:p.clientX-rect.left, y:p.clientY-rect.top };
  };
  const stamp = (x,y) => {
    const ctx = ctxRef.current || initCanvas();
    ctx.save(); ctx.font = (size*3+18)+'px serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(sticker, x, y); ctx.restore();
    // record day/night intent from the sticker used (for AI-art scene)
    if (/[🌞☀🌈]/.test(sticker)) usedStickersRef.current.day++;
    else if (/[⭐🌙⚡]/.test(sticker)) usedStickersRef.current.night++;
  };
  const start = (e) => {
    e.preventDefault();
    initCanvas();
    const { x, y } = pos(e);
    if (sticker) { stamp(x,y); return; }
    drawingRef.current = true;
    const ctx = ctxRef.current;
    ctx.beginPath(); ctx.moveTo(x,y);
    ctx.strokeStyle = strokeColor; ctx.lineWidth = size;
    ctx.shadowBlur = glow ? 16 : 0; ctx.shadowColor = glow ? strokeColor : 'transparent';
  };
  const move = (e) => {
    if (!drawingRef.current) return;
    e.preventDefault();
    const { x, y } = pos(e);
    const ctx = ctxRef.current;
    ctx.lineTo(x,y); ctx.stroke();
    if (glow) { for (let k=0;k<2;k++){ ctx.save(); ctx.fillStyle='rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(x+(Math.random()-.5)*size, y+(Math.random()-.5)*size, 1.5, 0, Math.PI*2); ctx.fill(); ctx.restore(); } }
  };
  const end = () => { drawingRef.current = false; };
  const clear = () => { const c=canvasRef.current, ctx=ctxRef.current; ctx.clearRect(0,0,c.width,c.height); setAiArt(null); };

  const transform = () => {
    setAiLoading(true);
    setTimeout(()=>{
      const src = canvasRef.current;
      const W = src.width, H = src.height;
      const out = document.createElement('canvas');
      out.width = W; out.height = H;
      const o = out.getContext('2d');

      // Random illustration theme — each picture is different
      const THEMES = [
        { sky:['#FFF6E6','#FFE3C2','#FFD0A8'], orb:'rgba(255,210,120,.55)', orbY:.2, ground:'rgba(170,220,150,.4)', deco:'🌻', decos:['🌼','🐝','☁️'] },       // 阳光草地
        { sky:['#FFE8F2','#F3D9FF','#E0E8FF'], orb:'rgba(255,190,230,.5)', orbY:.25, ground:'rgba(200,180,240,.35)', deco:'🌸', decos:['🌸','🦋','✨'] },     // 樱花梦境
        { sky:['#1E2A52','#3A3A78','#5A4E9E'], orb:'rgba(255,250,210,.7)', orbY:.18, ground:'rgba(60,70,120,.5)', deco:'🌙', decos:['⭐','✨','🌟'] },         // 星空夜晚
        { sky:['#D8F3FF','#BEEAFF','#9FD8F5'], orb:'rgba(255,255,255,.6)', orbY:.22, ground:'rgba(120,200,230,.4)', deco:'☁️', decos:['☁️','🕊️','💧'] },      // 蓝天云朵
        { sky:['#FFEFD0','#FFD9C2','#FFC0B0'], orb:'rgba(255,170,120,.55)', orbY:.2, ground:'rgba(230,160,120,.4)', deco:'🌅', decos:['🍂','🌾','✨'] },       // 黄昏晚霞
        { sky:['#E3FBE8','#C8F0D8','#A8E4C0'], orb:'rgba(255,245,180,.5)', orbY:.24, ground:'rgba(130,200,150,.45)', deco:'🌿', decos:['🍃','🦋','🌼'] },     // 森林草地
      ];
      const th = (()=>{
        const u = usedStickersRef.current;
        const dayThemes = [THEMES[0], THEMES[1], THEMES[3], THEMES[5]];   // 阳光/樱花/蓝天/森林
        const nightThemes = [THEMES[2], THEMES[4]];                        // 星空/黄昏
        if (u.night > u.day) return nightThemes[Math.floor(Math.random()*nightThemes.length)];
        if (u.day > u.night) return dayThemes[Math.floor(Math.random()*dayThemes.length)];
        return THEMES[Math.floor(Math.random()*THEMES.length)];
      })();

      // 1) sky gradient
      const g = o.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, th.sky[0]); g.addColorStop(.55, th.sky[1]); g.addColorStop(1, th.sky[2]);
      o.fillStyle = g; o.fillRect(0, 0, W, H);
      // sun/moon orb at a random side
      const orbX = Math.random() < .5 ? W*0.22 : W*0.8;
      o.fillStyle = th.orb;
      o.beginPath(); o.arc(orbX, H*th.orbY, W*(0.09+Math.random()*0.05), 0, Math.PI*2); o.fill();
      // rolling ground band (random height)
      const gh = 0.7 + Math.random()*0.15;
      o.fillStyle = th.ground;
      o.beginPath(); o.moveTo(0,H); o.lineTo(0,H*gh); o.quadraticCurveTo(W*0.5,H*(gh-0.1),W,H*(gh+0.04)); o.lineTo(W,H); o.closePath(); o.fill();
      // a few themed emoji scattered as scenery
      const sceneN = 4 + Math.floor(Math.random()*4);
      for (let i=0;i<sceneN;i++){
        o.font = `${Math.round(W*(0.05+Math.random()*0.05))}px serif`;
        o.globalAlpha = .55+Math.random()*0.3;
        o.fillText(th.decos[i%th.decos.length], Math.random()*W*0.9, H*(0.55+Math.random()*0.4));
      }
      o.globalAlpha = 1;

      // 2) the child's drawing — bloom + crisp + soft outline
      o.save(); o.globalAlpha = .5; o.filter = 'blur(8px) saturate(1.8)'; o.drawImage(src, 0, 0); o.restore();
      o.save(); o.filter = 'saturate(1.5) contrast(1.25)'; o.globalAlpha = .96; o.drawImage(src, 0, 0); o.restore();
      o.save(); o.globalAlpha = .18; o.filter='blur(1.5px)';
      [[-2,0],[2,0],[0,-2],[0,2]].forEach(([dx,dy])=>o.drawImage(src, dx, dy));
      o.restore(); o.filter='none'; o.globalAlpha=1;

      // 3) floating sparkle dots (random) + vignette + frame
      const dotN = 12 + Math.floor(Math.random()*14);
      for (let i=0;i<dotN;i++){
        o.fillStyle = ['rgba(255,210,120,.6)','rgba(180,220,255,.6)','rgba(255,180,210,.6)','rgba(255,255,255,.7)'][i%4];
        o.beginPath(); o.arc(Math.random()*W, Math.random()*H*0.6, 2+Math.random()*5, 0, Math.PI*2); o.fill();
      }
      const vg = o.createRadialGradient(W/2,H/2, W*0.2, W/2,H/2, W*0.62);
      vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(120,90,40,.18)');
      o.fillStyle = vg; o.fillRect(0,0,W,H);
      o.strokeStyle = 'rgba(255,255,255,.85)'; o.lineWidth = Math.max(8, W*0.02);
      o.strokeRect(o.lineWidth/2, o.lineWidth/2, W-o.lineWidth, H-o.lineWidth);

      const url = out.toDataURL('image/png');
      setAiArt(url);
      setAiLoading(false);
      onSave && onSave(url);
    }, 1400);
  };

  const palette = ['#FFB347','#5B9BD5','#E85A5A','#9D7AD9','#7FC97A','#FF8AB8','#3A2818','#FFD24D'];

  return (
    <div className="col" style={{ alignItems:'center', gap:10, width:'100%' }}>
      <div className="row" style={{ flexWrap:'wrap', gap:6, justifyContent:'center' }}>
        {palette.map(c => (
          <button key={c} onClick={()=>{ setStrokeColor(c); setSticker(null); }} style={{
            width:26, height:26, borderRadius:'50%', background:c,
            border: (strokeColor===c && !sticker) ? '3px solid var(--ink)' : '2px solid var(--line)', cursor:'pointer' }}/>
        ))}
        <input type="range" min="2" max="24" value={size} onChange={e=>setSize(+e.target.value)} style={{ width:70 }}/>
        <button onClick={()=>{ setGlow(g=>!g); setSticker(null); }} style={{
          padding:'4px 10px', borderRadius:10, border:'2px solid var(--line)',
          background: glow ? '#FFE89A' : '#fff', cursor:'pointer', fontWeight:800, fontSize:13 }}>
          ✨ 发光笔{glow?'·开':''}
        </button>
      </div>
      <div className="row" style={{ flexWrap:'wrap', gap:4, justifyContent:'center', maxWidth:520 }}>
        {STICKERS.map(s => (
          <button key={s} onClick={()=>setSticker(sticker===s?null:s)} style={{
            width:34, height:34, fontSize:20, borderRadius:8,
            border: sticker===s ? '2px solid var(--ink)' : '2px solid transparent',
            background: sticker===s ? '#FFE89A' : 'transparent', cursor:'pointer' }}>{s}</button>
        ))}
      </div>
      <canvas ref={canvasRef} className="drawpad"
        style={{ width:480, maxWidth:'90vw', height:300, touchAction:'none' }}
        onMouseDown={start} onMouseMove={move} onMouseUp={end} onMouseLeave={end}
        onTouchStart={start} onTouchMove={move} onTouchEnd={end}/>
      <div className="row" style={{ gap:8 }}>
        <button className="btn ghost" onClick={clear}>🧽 清除</button>
        <button className="btn primary" onClick={transform}>🪄 帮我变成一幅插画</button>
      </div>
      {aiLoading && (
        <div style={{ fontFamily:'var(--font-disp)', fontWeight:800, color:'#7A4F0F' }}>✨🎨 正在施展魔法…</div>
      )}
      {aiArt && !aiLoading && (
        <div className="panel pop-in" style={{ width:'100%', maxWidth:480, textAlign:'center' }}>
          <div style={{ position:'relative', borderRadius:16, overflow:'hidden',
            border:'3px solid #8b5a1f', background:'#FFFBF2', padding:10 }}>
            <img src={aiArt} alt="art" style={{ width:'100%', borderRadius:10 }}/>
          </div>
        </div>
      )}
    </div>
  );
}

function VoiceTextInput({ t, value, onChange, placeholder, big }) {
  const [listening, setListening] = React.useState(false);
  const recRef = React.useRef(null);
  const wantStopRef = React.useRef(false);
  const baseRef = React.useRef('');
  const fullRef = React.useRef('');
  const startVoice = () => {
    const Sp = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Sp) return;
    const r = new Sp(); r.lang='zh-CN'; r.interimResults=true; r.continuous=true;
    wantStopRef.current = false;
    baseRef.current = value ? value.trim() + ' ' : '';
    fullRef.current = baseRef.current;
    r.onresult=(e)=>{ const txt = window.RR_punctuate(e.results); fullRef.current = baseRef.current + txt; onChange(fullRef.current.trim()); };
    r.onerror=()=>{};
    r.onend=()=>{
      // a silence gap = phrase boundary → ensure it ends with punctuation (，) so
      // pauses become commas even when the browser never marks results "final".
      let txt = (fullRef.current || '').trim();
      if (txt && !/[，。！？、]$/.test(txt)) txt += '，';
      if (wantStopRef.current) { if (txt) { txt = txt.replace(/，$/, '。'); onChange(txt); } setListening(false); return; }
      baseRef.current = txt ? txt + ' ' : '';
      fullRef.current = baseRef.current;
      try { r.start(); } catch(_) { setListening(false); }
    };
    recRef.current=r; setListening(true); try{ r.start(); }catch(_){ setListening(false); }
  };
  const stopVoice = () => { wantStopRef.current = true; try{ recRef.current?.stop(); }catch(_){} setListening(false);
    if (window.RR_smartPunct) { const cur = (fullRef.current||value||'').trim(); if (cur) window.RR_smartPunct(cur).then(p=>{ if(p) onChange(p); }); } };
  return (
    <div className="row" style={{ gap:8, width:'100%', maxWidth: big?720:480, alignItems:'stretch' }}>
      {big ? (
        <textarea value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder || '也可以直接打字～'}
          style={{ flex:1, minHeight:120, padding:'12px 14px', fontSize:16, border:'2px solid var(--line)',
            borderRadius:12, fontFamily:'var(--font-disp)', outline:'none', resize:'none' }}/>
      ) : (
        <input type="text" value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder || '也可以直接打字～'}
          style={{ flex:1, padding:'10px 14px', fontSize:16, border:'2px solid var(--line)',
            borderRadius:12, fontFamily:'var(--font-disp)', outline:'none' }}/>
      )}
      <button onClick={listening?stopVoice:startVoice} title={listening?'点击结束':'点击说话'}
        style={{ width:48, height:48, borderRadius:'50%', background: listening?'#FFB6B6':'#FFD24D',
          border:'2px solid #8b5a1f', cursor:'pointer', fontSize:20, alignSelf:'flex-start' }}>{listening?'🛑':'🎙️'}</button>
    </div>
  );
}

function DiaryScreen({ t, onSave }) {
  const [emotions, setEmotions] = React.useState([]); // array of ids
  const [intensity, setIntensity] = React.useState(50);
  const [otherText, setOtherText] = React.useState('');
  const [showOther, setShowOther] = React.useState(false);
  const [comfort, setComfort] = React.useState([]);
  const [comfortOther, setComfortOther] = React.useState('');
  const [drawingURL, setDrawingURL] = React.useState(null);
  const [story, setStory] = React.useState('');
  const [reply, setReply] = React.useState('');
  // 彩虹留言亭子场景背景音乐
  React.useEffect(() => {
    if (window.RR_bgm) window.RR_bgm.push('assets/bgm-mail.mp3', 0.35);
    return () => { if (window.RR_bgm) window.RR_bgm.pop(); };
  }, []);
  React.useEffect(() => {
    if (!reply) return;
    const id = setTimeout(() => setReply(''), 2000);
    return () => clearTimeout(id);
  }, [reply]);
  const [saved, setSaved] = React.useState(false);

  const playEmotionTone = (id) => {
    try {
      const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      // each emotion → a short signature motif (notes in Hz, wave type)
      const MOTIF = {
        happy:     { n:[660,880,1100], w:'triangle' },
        sad:       { n:[440,392,330],  w:'sine' },
        angry:     { n:[160,120],      w:'sawtooth' },
        fear:      { n:[300,260,300],  w:'sine' },
        surprise:  { n:[880,1320],     w:'square' },
        grievance: { n:[420,360],      w:'sine' },
        nervous:   { n:[520,560,520],  w:'triangle' },
        disappoint:{ n:[420,330],      w:'sine' },
        pride:     { n:[523,659,784],  w:'triangle' },
        lonely:    { n:[392,349],      w:'sine' },
        shy:       { n:[700,620],      w:'sine' },
        calm:      { n:[523,587,659],  w:'sine' },
      };
      const m = MOTIF[id] || { n:[600], w:'sine' };
      m.n.forEach((f,i)=>{
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = m.w; o.frequency.value = f;
        o.connect(g); g.connect(ctx.destination);
        const t0 = ctx.currentTime + i*0.12;
        g.gain.setValueAtTime(.0001, t0);
        g.gain.exponentialRampToValueAtTime(.16, t0+0.02);
        g.gain.exponentialRampToValueAtTime(.0001, t0+0.18);
        o.start(t0); o.stop(t0+0.2);
      });
    } catch(_){}
  };
  const toggleEmotion = (id) => {
    setEmotions(prev => {
      const has = prev.includes(id);
      const next = has ? prev.filter(x=>x!==id) : [...prev, id];
      if (!has) {
        playEmotionTone(id);
        const pool = DIARY_REPLIES[id] || DIARY_REPLIES.other;
        setReply(pool[Math.floor(Math.random()*pool.length)]);
      }
      return next;
    });
  };
  const pickOther = () => {
    setShowOther(true);
    setReply(DIARY_REPLIES.other[Math.floor(Math.random()*DIARY_REPLIES.other.length)]);
  };

  const dom = emotions[emotions.length-1];
  const domColor = dom ? (DIARY_EMOTIONS.find(e=>e.id===dom)||{}).color : '#FFB347';

  const submit = () => {
    setSaved(true);
    onSave && onSave({
      date: new Date().toISOString(),
      emotions, intensity, otherText, comfort, comfortOther, drawingURL, transcript: story,
    });
  };

  return (
    <div className="col scroll" style={{ padding:80, height:'100%', overflowY:'auto', alignItems:'center', gap:18, position:'relative' }}>
      <DiaryBackground emotions={emotions}/>
      <div style={{ position:'relative', zIndex:1, width:'100%', display:'flex', flexDirection:'column', alignItems:'center', gap:18 }}>
        <div className="h2">📖 我的心情日记本</div>

        {/* Step 1: multi-select emotions + thermometer */}
        <div className="panel" style={{ width:'100%', maxWidth:760 }}>
          <div className="h3">1. 今天的我是什么心情？<span style={{ fontSize:13, color:'var(--ink-soft)' }}>（可以选好几个哦）</span></div>
          <div style={{ display:'flex', gap:14, marginTop:12, alignItems:'stretch' }}>
            {/* emotion grid */}
            <div style={{ flex:1, display:'flex', flexDirection:'column', gap:8 }}>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(6, 1fr)', gap:8 }}>
                {DIARY_EMOTIONS.map(em => {
                  const sel = emotions.includes(em.id);
                  return (
                    <button key={em.id} data-no-click-sfx onClick={()=>toggleEmotion(em.id)} style={{
                      padding:'10px 4px', borderRadius:14,
                      background: sel ? em.color : '#fff',
                      border: sel ? '3px solid var(--ink)' : '2px solid var(--line)',
                      boxShadow: sel ? '0 3px 0 rgba(0,0,0,.15)' : '0 2px 0 var(--line)',
                      cursor:'pointer', display:'flex', flexDirection:'column', alignItems:'center', gap:2 }}>
                      <span style={{ fontSize:28 }}>{em.emoji}</span>
                      <span style={{ fontFamily:'var(--font-disp)', fontWeight:800, fontSize:13, color:'#3a2818' }}>{em.zh}</span>
                    </button>
                  );
                })}
              </div>
              {/* full-width 其他 aligned with the grid */}
              <button onClick={pickOther} style={{
                width:'100%', padding:'10px 4px', borderRadius:14,
                background: showOther ? '#FFE89A' : '#fff',
                border: showOther ? '3px solid var(--ink)' : '2px solid var(--line)',
                boxShadow: showOther ? '0 3px 0 #C9881C' : '0 2px 0 var(--line)',
                cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}>
                <span style={{ fontSize:24 }}>💬</span>
                <span style={{ fontFamily:'var(--font-disp)', fontWeight:800, fontSize:15, color:'#3a2818' }}>其他</span>
              </button>
            </div>
            {/* thermometer beside */}
            {(emotions.length > 0 || showOther) && (
              <div style={{ display:'flex', alignItems:'stretch', gap:6, flexShrink:0 }}>
                <Thermometer value={intensity} onChange={setIntensity} color={domColor}/>
                <div style={{ writingMode:'vertical-rl', textOrientation:'upright',
                  fontFamily:'var(--font-disp)', fontWeight:800, fontSize:14, color:'var(--ink-soft)',
                  letterSpacing:2, alignSelf:'center' }}>
                  拖动选择情绪的温度
                </div>
              </div>
            )}
          </div>

          {showOther && (
            <div className="col pop-in" style={{ alignItems:'center', marginTop:12, gap:8 }}>
              <div style={{ fontSize:14, color:'var(--ink-soft)' }}>说说你现在的心情吧～</div>
              <VoiceTextInput t={t} value={otherText} onChange={setOtherText} placeholder="我现在的感觉是…"/>
            </div>
          )}

          {/* Rainbow river */}
          {emotions.length > 0 && (
            <div className="col" style={{ alignItems:'center', marginTop:16, gap:1 }}>
              <div style={{ fontSize:13, color:'var(--ink-soft)' }}>🌈 心情彩虹河</div>
              <RainbowRiver emotions={emotions}/>
            </div>
          )}
        </div>

        {/* Popup reply toast */}
        {reply && (
          <div onClick={()=>setReply('')} style={{
            position:'fixed', left:'50%', top:'18%', transform:'translateX(-50%)', zIndex:120,
            background:'#fff', border:'3px solid #C9881C', borderRadius:20,
            padding:'16px 28px', boxShadow:'0 8px 24px rgba(0,0,0,.2), 0 0 0 6px rgba(255,232,154,.4)',
            fontFamily:'var(--font-hand)', fontSize:22, color:'#7A4F0F', textAlign:'center',
            animation:'toast-fade 2s ease forwards', cursor:'pointer', maxWidth:'80vw' }}>
            💛 {reply}
          </div>
        )}

        {/* Step 2: comfort choice */}
        {(emotions.length > 0 || showOther) && (
          <div className="panel pop-in" style={{ width:'100%', maxWidth:720 }}>
            <div className="h3">2. 现在的你，希望别人怎么陪你呢？<span style={{ fontSize:13, color:'var(--ink-soft)' }}>（可以选好几个哦）</span></div>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:8, marginTop:12 }}>
              {COMFORT_OPTIONS.filter(c=>c.id!=='other').map(c => {
                const sel = comfort.includes(c.id);
                return (
                  <button key={c.id} onClick={()=>setComfort(p=>p.includes(c.id)?p.filter(x=>x!==c.id):[...p,c.id])} style={{
                    padding:'10px 12px', borderRadius:14,
                    background: sel ? '#FFD24D' : '#fff',
                    border: sel ? '3px solid var(--ink)' : '2px solid var(--line)',
                    boxShadow: sel ? '0 3px 0 #C9881C' : '0 2px 0 var(--line)',
                    cursor:'pointer', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:15,
                    display:'flex', alignItems:'center', justifyContent:'center', gap:6 }}>
                    <span style={{ fontSize:20 }}>{c.emoji}</span>{c.zh}
                  </button>
                );
              })}
            </div>
            <button onClick={()=>setComfort(p=>p.includes('other')?p.filter(x=>x!=='other'):[...p,'other'])} style={{
              width:'100%', marginTop:8, padding:'10px 12px', borderRadius:14,
              background: comfort.includes('other') ? '#FFD24D' : '#fff',
              border: comfort.includes('other') ? '3px solid var(--ink)' : '2px solid var(--line)',
              boxShadow: comfort.includes('other') ? '0 3px 0 #C9881C' : '0 2px 0 var(--line)',
              cursor:'pointer', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:15,
              display:'flex', alignItems:'center', justifyContent:'center', gap:6 }}>
              <span style={{ fontSize:20 }}>💬</span>其他
            </button>
            {comfort.includes('other') && (
              <div className="col pop-in" style={{ alignItems:'center', marginTop:12 }}>
                <VoiceTextInput t={t} value={comfortOther} onChange={setComfortOther} placeholder="我希望…"/>
              </div>
            )}
          </div>
        )}

        {/* Step 3: magic canvas */}
        {(emotions.length > 0 || showOther) && (
          <div className="panel pop-in" style={{ width:'100%', maxWidth:720 }}>
            <div className="h3">3. 画一画今天的情绪</div>
            <MagicCanvas t={t} color={domColor} onSave={setDrawingURL}/>
          </div>
        )}

        {/* Step 4: story */}
        {(emotions.length > 0 || showOther) && (
          <div className="panel pop-in" style={{ width:'100%', maxWidth:720 }}>
            <div className="h3">4. 说说今天的故事</div>
            <div className="col" style={{ alignItems:'center', marginTop:10 }}>
              <VoiceTextInput t={t} value={story} onChange={setStory} placeholder="今天发生了什么呢…" big/>
            </div>
          </div>
        )}

        <button className="btn primary lg" disabled={emotions.length===0 && !showOther} onClick={submit}>
          💾 保存今日心情
        </button>

        {saved && (
          <div className="pop-in" style={{ padding:'14px 24px', background:'#EFF8E5',
            border:'3px solid #7FC97A', borderRadius:16, textAlign:'center',
            fontFamily:'var(--font-disp)', fontWeight:800, color:'#4a8a4a', fontSize:18 }}>
            🌷 谢谢你愿意告诉我，明天也会有新的心情哦
          </div>
        )}
      </div>
    </div>
  );
}

Object.assign(window, { DiaryScreen });
