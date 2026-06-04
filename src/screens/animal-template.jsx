// ============================================================
// 通用动物情绪线索模板 — AnimalEmotionFlow
// ============================================================
// 用法：每只小动物只需要填一份 config，其他都不用改。
//
//   const FOX_CONFIG = {
//     emotion:    'happy',         // 情绪 id（用于解锁徽章）
//     emotionZh:  '高兴',          // 情绪中文名
//     animalZh:   '小狐狸',         // 动物中文名
//     image:      RES('assets/fox-happy.png'),   // 立体形象（透明背景）
//     reason:     '今天有好多朋友要来看音乐会，我高兴得都藏不住啦！',
//     bgFrom:     '#FFF3D8',       // 线索页背景顶
//     bgTo:       '#FFD080',       // 线索页背景底
//     accent:     '#FFB347',       // 主色（线索按钮、卡片边框）
//     accentDark: '#C9881C',       // 暗色（投影）
//     clues: [                     // 4 条线索：文字 + 图标
//       { id:'eye',   label:'眼睛弯弯的', icon:'👀' },
//       { id:'mouth', label:'嘴巴上扬',   icon:'😄' },
//       { id:'cheek', label:'脸圆鼓鼓的', icon:'🍑' },
//       { id:'hand',  label:'手动来动去', icon:'🙌' },
//     ],
//     quiz: {                      // 最后一题：4 选 1 回应
//       prompt: '小狐狸现在很高兴，你会对它说什么？',
//       options: [
//         { text:'别跳啦，安静一点。',       good:false },
//         { text:'有什么好开心的呀？',       good:false },
//         { text:'我们一起去音乐会吧！',     good:true  },
//         { text:'你不要笑了。',             good:false },
//       ],
//       wrongHint: '如果你被这样对待，你会有什么感受？',
//     },
//   };
//
//   <AnimalEmotionFlow config={FOX_CONFIG}
//     onClose={()=>...}
//     onGoMuseum={()=>...} />
//
// 流程：找线索 → 情绪卡片 → 回应选择题 → 解锁徽章 → 上车去博物馆
// ============================================================

function AnimalEmotionFlow({ config, onClose, onGoMuseum }) {
  const [phase, setPhase] = React.useState('clue'); // clue | card | quiz | done
  const c = config;

  if (phase === 'clue') {
    return <_ClueStep config={c} onBack={onClose} onDone={()=>setPhase('card')}/>;
  }
  if (phase === 'card') {
    return <_CardStep config={c} onBack={()=>setPhase('clue')} onContinue={()=>setPhase('quiz')}/>;
  }
  if (phase === 'quiz') {
    return <_QuizStep config={c} onBack={()=>setPhase('card')} onMuseum={onGoMuseum}/>;
  }
  return null;
}

function _ClueStep({ config, onBack, onDone }) {
  const [open, setOpen] = React.useState(new Set());
  const positions = [{x:18,y:18},{x:18,y:52},{x:82,y:18},{x:82,y:52}];
  const allOpen = open.size === config.clues.length;
  const playTone = (freq=880, type='sine') => {
    try {
      const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      const o=ctx.createOscillator(), g=ctx.createGain();
      o.frequency.value=freq; o.type=type;
      o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(.18,ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.18);
      o.start(); o.stop(ctx.currentTime+.2);
    } catch(_){}
  };
  return (
    <div style={{ position:'fixed', inset:0, zIndex:400,
      background:`linear-gradient(180deg,${config.bgFrom} 0%,${config.bgTo} 100%)`,
      overflow:'hidden' }}>
      <div style={{ position:'absolute', left:20, top:18, zIndex:5,
        background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
        padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800,
        color:'#3a2818', fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>
        🔎 找找{config.animalZh}的情绪线索
      </div>
      <button onClick={onBack} aria-label="返回"
        style={{ position:'absolute', right:20, top:18, zIndex:5,
          width:54, height:54, background:'#fff', border:'3px solid #3a2818',
          borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}>↩</button>
      <div style={{ position:'absolute', left:'5%', right:'5%', top:90, bottom:'14%',
        display:'grid', placeItems:'center' }}>
        <div style={{ position:'relative', width:'100%', height:'100%' }}>
          <img src={config.image} alt={config.animalZh}
            style={{ position:'absolute', left:'25%', top:'4%', width:'50%', height:'92%',
              objectFit:'contain', userSelect:'none', zIndex:1,
              filter:'drop-shadow(0 12px 20px rgba(60,80,120,.45))',
              animation:'bob 2.6s ease-in-out infinite' }}/>
          {config.clues.map((cl, i) => {
            const opened = open.has(cl.id);
            const p = positions[i];
            return (
              <button key={cl.id} onClick={()=>{ setOpen(s=>new Set(s).add(cl.id)); playTone(); }}
                style={{
                  position:'absolute', left:`${p.x}%`, top:`${p.y}%`,
                  transform:'translate(-50%,-50%)',
                  padding:'12px 18px', borderRadius:18,
                  background: opened ? config.accent : '#fff',
                  color: opened ? '#fff' : '#3a2818',
                  border:'3px solid #3a2818',
                  boxShadow: opened ? `0 4px 0 ${config.accentDark}` : '0 4px 0 #3a2818',
                  cursor:'pointer',
                  fontFamily:'var(--font-disp)', fontWeight:900, fontSize:18,
                  display:'flex', alignItems:'center', gap:10,
                  animation: opened ? 'pop-in .4s' : `clue-pulse 1.6s ease-in-out ${i*.2}s infinite`,
                  zIndex:4, minWidth:200, justifyContent:'center'
                }}>
                {opened ? <>{cl.label}<span style={{ fontSize:22 }}>{cl.icon}</span></> : <>❓ 情绪线索</>}
              </button>
            );
          })}
        </div>
      </div>
      {!allOpen && (
        <div style={{ position:'absolute', left:'50%', bottom:'4%', transform:'translateX(-50%)',
          background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:18,
          padding:'10px 22px', fontFamily:'var(--font-disp)', fontWeight:800,
          color:'#3a2818', fontSize:18, boxShadow:'0 4px 0 #3a2818',
          animation:'bob 2.2s ease-in-out infinite' }}>
          🔎 点开 4 个线索（{open.size}/4）
        </div>
      )}
      {allOpen && (
        <button onClick={onDone}
          style={{ position:'absolute', left:'50%', bottom:'4%', transform:'translateX(-50%)',
            padding:'14px 26px', background:config.accent, color:'#fff',
            border:'3px solid #3a2818', borderRadius:18, boxShadow:`0 5px 0 ${config.accentDark}`,
            fontFamily:'var(--font-disp)', fontWeight:800, fontSize:20, cursor:'pointer' }}>
          看看情绪卡片 ▶
        </button>
      )}
    </div>
  );
}

function _CardStep({ config, onBack, onContinue }) {
  const [step, setStep] = React.useState('ask');
  const [extra, setExtra] = React.useState('');
  const c = config;
  return (
    <div style={{ position:'fixed', inset:0, zIndex:420,
      background:`linear-gradient(180deg,${c.bgFrom} 0%,${c.bgTo} 100%)`,
      padding:'24px 32px', display:'flex', flexDirection:'column', overflow:'hidden' }}>
      <button onClick={onBack} aria-label="返回"
        style={{ position:'absolute', right:20, top:20, zIndex:10,
          width:56, height:56, background:'#fff', border:'3px solid #3a2818',
          borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:24, color:'#3a2818' }}>↩</button>
      <div style={{ alignSelf:'center', background:c.accent, border:'3px solid #3a2818',
        borderRadius:18, padding:'10px 28px', fontFamily:'var(--font-disp)',
        fontWeight:900, fontSize:28, color:'#fff', boxShadow:`0 5px 0 ${c.accentDark}` }}>
        情绪卡片：{c.emotionZh}
      </div>
      <div style={{ display:'flex', gap:24, marginTop:18, flex:1, minHeight:0 }}>
        <div style={{ flex:'1 1 50%',
          background:'linear-gradient(160deg,#FFFBF2,#FFE8C4)', borderRadius:22,
          border:`4px solid ${c.accentDark}`, boxShadow:`0 6px 0 ${c.accentDark}`,
          padding:20, position:'relative',
          display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
          <div style={{ position:'absolute', top:14, left:0, right:0, textAlign:'center',
            fontFamily:'var(--font-disp)', fontWeight:900, fontSize:24, color:'#3a2818' }}>
            💡 {c.emotionZh}的原因
          </div>
          <img src={c.image} alt={c.animalZh}
            style={{ width:340, marginTop:50, filter:'drop-shadow(0 10px 16px rgba(60,80,120,.35))',
              animation:'bob 2.4s ease-in-out infinite' }}/>
          <div style={{ marginTop:14, background:'#fff', border:'3px solid #3a2818',
            borderRadius:22, padding:'14px 18px', maxWidth:'92%',
            fontFamily:'var(--font-hand)', fontSize:22, textAlign:'center',
            boxShadow:'0 4px 0 #3a2818' }}>
            {c.reason}
          </div>
        </div>
        <div style={{ flex:'1 1 50%',
          background:'linear-gradient(160deg,#FFF6D9,#FFE0B0)', borderRadius:22,
          border:`4px solid ${c.accentDark}`, boxShadow:`0 6px 0 ${c.accentDark}`,
          padding:22, display:'flex', flexDirection:'column', overflow:'auto' }}>
          <div style={{ fontFamily:'var(--font-disp)', fontWeight:900, color:'#3a2818',
            fontSize:26, textAlign:'center', marginTop:30 }}>
            🌟 {c.emotionZh}的身体线索
          </div>
          <ul style={{ margin:'60px 0 0 18px', padding:0, fontSize:20, lineHeight:1.7, color:'#3a2818' }}>
            {c.clues.map(cl => (
              <li key={cl.id}>{cl.label} {cl.icon}</li>
            ))}
          </ul>
          {step === 'ask' && (
            <div style={{ display:'flex', gap:12, flexWrap:'wrap', marginTop:60 }}>
              <button onClick={onContinue}
                style={{ flex:'1 1 40%', padding:16, background:'#7FC97A', color:'#fff',
                  border:'3px solid #3a2818', borderRadius:14, boxShadow:'0 4px 0 #4a8a4a',
                  fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
                🤝 我也有这种感觉
              </button>
              <button onClick={()=>setStep('otherInput')}
                style={{ flex:'1 1 40%', padding:16, background:'#FFB6E1', color:'#3a2818',
                  border:'3px solid #3a2818', borderRadius:14, boxShadow:'0 4px 0 #b87099',
                  fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
                💭 我有别的感觉
              </button>
            </div>
          )}
          {step === 'otherInput' && (
            <div style={{ display:'flex', flexDirection:'column', gap:10, marginTop:20 }}>
              <textarea value={extra} onChange={e=>setExtra(e.target.value)}
                placeholder="比如：我会想跳起来…"
                style={{ minHeight:80, padding:10, fontSize:15,
                  border:'2px solid #3a2818', borderRadius:12,
                  fontFamily:'var(--font-disp)', resize:'none', outline:'none', background:'#fff' }}/>
              <button onClick={()=>{ setStep('thanks'); setTimeout(onContinue, 1500); }}
                disabled={!extra.trim()}
                style={{ padding:14, background:extra.trim()?c.accent:'#eee',
                  color:'#fff', border:'3px solid #3a2818', borderRadius:14,
                  boxShadow:`0 4px 0 ${c.accentDark}`, fontFamily:'var(--font-disp)',
                  fontWeight:800, fontSize:18, cursor:extra.trim()?'pointer':'not-allowed' }}>
                ✨ 把我的感受告诉{c.animalZh}
              </button>
            </div>
          )}
          {step === 'thanks' && (
            <div className="pop-in" style={{ marginTop:18, padding:'18px 20px',
              background:'#EFF8E5', border:'3px solid #7FC97A', borderRadius:14,
              fontFamily:'var(--font-disp)', fontWeight:800, color:'#4a8a4a',
              fontSize:18, textAlign:'center', boxShadow:'0 4px 0 #4a8a4a' }}>
              谢谢您，{c.animalZh}听到了你的感受！
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function _QuizStep({ config, onBack, onMuseum }) {
  const [picked, setPicked] = React.useState(null);
  const c = config;
  const opts = c.quiz.options;
  const correctPicked = picked !== null && opts[picked].good;
  const pick = (i) => {
    setPicked(i);
    try {
      const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      if (opts[i].good) {
        [523.25, 659.25, 783.99].forEach((f, k) => {
          const o=ctx.createOscillator(), g=ctx.createGain();
          o.frequency.value=f; o.type='triangle'; o.connect(g); g.connect(ctx.destination);
          const t = ctx.currentTime + k*.12;
          g.gain.setValueAtTime(.001,t); g.gain.exponentialRampToValueAtTime(.2,t+.02);
          g.gain.exponentialRampToValueAtTime(.001,t+.3);
          o.start(t); o.stop(t+.32);
        });
      } else {
        const o=ctx.createOscillator(), g=ctx.createGain();
        o.frequency.value=180; o.type='sawtooth'; o.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(.15,ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.35);
        o.start(); o.stop(ctx.currentTime+.4);
      }
    } catch(_){}
  };
  return (
    <div style={{ position:'fixed', inset:0, zIndex:430,
      background:`linear-gradient(180deg,${c.bgFrom} 0%,${c.bgTo} 100%)`,
      padding:'24px 28px', display:'flex', flexDirection:'column',
      alignItems:'center', gap:14, overflow:'auto' }}>
      <button onClick={onBack} aria-label="返回"
        style={{ position:'absolute', right:20, top:20, zIndex:10,
          width:56, height:56, background:'#fff', border:'3px solid #3a2818',
          borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:24, color:'#3a2818' }}>↩</button>
      <div className="h1" style={{ fontSize:24, color:'#3a2818', textAlign:'center' }}>
        💬 {c.quiz.prompt}
      </div>
      <img src={c.image} alt={c.animalZh}
        style={{ width:160, filter:'drop-shadow(0 8px 16px rgba(60,80,120,.3))',
          animation:'bob 2.4s ease-in-out infinite' }}/>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12,
        width:'min(720px,92vw)', marginTop:50 }}>
        {opts.map((o,i) => {
          const sel = picked === i;
          const correct = sel && o.good;
          const wrong = sel && !o.good;
          return (
            <button key={i} onClick={()=>pick(i)}
              style={{ padding:16,
                background: correct?'#7FC97A':wrong?'#FFB6B6':'#FFFBF2',
                color: correct||wrong?'#fff':'#3a2818',
                border:'3px solid #3a2818', borderRadius:18,
                boxShadow:`0 5px 0 ${correct?'#4a8a4a':wrong?'#a86060':'#3a2818'}`,
                cursor:'pointer', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:22 }}>
              {o.text}
            </button>
          );
        })}
      </div>
      {picked !== null && !correctPicked && (
        <div className="panel pop-in" style={{ maxWidth:520, textAlign:'center',
          background:'#FFFBF2', border:'3px dashed #C44E4E' }}>
          <div className="h3" style={{ color:'#C44E4E' }}>🤔 {c.quiz.wrongHint}</div>
          <button className="btn ghost" style={{ marginTop:10 }} onClick={()=>setPicked(null)}>再想想</button>
        </div>
      )}
      {correctPicked && (
        <button onClick={onMuseum}
          style={{ marginTop:14, padding:'14px 22px', background:'#7FC97A', color:'#fff',
            border:'3px solid #3a2818', borderRadius:14, boxShadow:'0 4px 0 #4a8a4a',
            fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
          🚂 邀请解锁的小动物上车，前往下一站
        </button>
      )}
    </div>
  );
}

// ============================================================
// 各动物配置 — 复制一份，改字段即可
// ============================================================
const ANIMAL_CONFIGS = {
  fox: {
    emotion:'happy', emotionZh:'高兴', animalZh:'小狐狸',
    image:RES('assets/fox-happy.png'),
    reason:'今天有好多朋友要来看音乐会，我高兴得都藏不住啦！',
    bgFrom:'#FFF3D8', bgTo:'#FFD080',
    accent:'#FFB347', accentDark:'#C9881C',
    clues:[
      { id:'eye',   label:'眼睛弯弯的', icon:'👀' },
      { id:'mouth', label:'嘴巴上扬',   icon:'😄' },
      { id:'cheek', label:'脸圆鼓鼓的', icon:'🍑' },
      { id:'hand',  label:'手动来动去', icon:'🙌' },
    ],
    quiz:{
      prompt:'小狐狸现在很高兴，你会对它说什么？',
      options:[
        { text:'别跳啦，安静一点。',     good:false },
        { text:'有什么好开心的呀？',     good:false },
        { text:'我们一起去音乐会吧！',   good:true  },
        { text:'你不要笑了。',           good:false },
      ],
      wrongHint:'如果你被这样对待，你会有什么感受？',
    },
  },
  bear: {
    emotion:'sad', emotionZh:'难过', animalZh:'小熊',
    image:RES('assets/bear-sad.png'),
    reason:'我把好不容易练好的乐谱弄丢了，呜呜……',
    bgFrom:'#BFD8F0', bgTo:'#5582B0',
    accent:'#7AAED9', accentDark:'#3F6C9E',
    clues:[
      { id:'tear',  label:'眼泪汪汪',     icon:'💧' },
      { id:'mouth', label:'嘴巴向下弯',   icon:'☹️' },
      { id:'head',  label:'低着头',       icon:'😞' },
      { id:'hug',   label:'想抱住自己',   icon:'🫂' },
    ],
    quiz:{
      prompt:'小熊很难过，你会对它说什么？',
      options:[
        { text:'别哭啦，这有什么好哭的。', good:false },
        { text:'我陪你一起找乐谱吧。',     good:true  },
        { text:'你真没用。',               good:false },
        { text:'不就丢了张纸吗。',         good:false },
      ],
      wrongHint:'如果你难过时被这样说，你会怎么想？',
    },
  },
};

Object.assign(window, { AnimalEmotionFlow, ANIMAL_CONFIGS });
