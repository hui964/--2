// 情绪识别馆 - rewritten with: emotion doors → emotion rooms (with environment),
// body sensations animations, imitation challenge with camera

// Reusable voice+text input: continuous mic (manual stop), auto punctuation.
function VoiceTextArea({ value, onChange, placeholder }) {
  const [listening, setListening] = React.useState(false);
  const recRef = React.useRef(null);
  const start = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    const r = new SR(); r.lang='zh-CN'; r.interimResults=true; r.continuous=true;
    r._wantStop=false; r._base = value ? value.trim()+' ' : ''; r._full = r._base;
    r.onresult=(e)=>{ const txt = (window.RR_punctuate?window.RR_punctuate(e.results):Array.from(e.results).map(x=>x[0].transcript).join('')); r._full=(r._base+txt).trim(); onChange(r._full); };
    r.onerror=()=>{};
    r.onend=()=>{ let x=(r._full||'').trim(); if(x&&!/[，。！？、]$/.test(x)) x+='，'; if(r._wantStop){ if(x){x=x.replace(/，$/,'。'); onChange(x);} setListening(false); return; } r._base = x? x+' ':''; r._full=r._base; try{ r.start(); }catch(_){ setListening(false); } };
    recRef.current=r; setListening(true); try{ r.start(); }catch(_){ setListening(false); }
  };
  const stop = () => { if(recRef.current) recRef.current._wantStop=true; try{recRef.current?.stop();}catch(_){} setListening(false);
    if (window.RR_smartPunct) { const cur=(value||'').trim(); if(cur) window.RR_smartPunct(cur).then(p=>{ if(p) onChange(p); }); } };
  return (
    <div style={{ display:'flex', gap:8, alignItems:'stretch' }}>
      <textarea value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}
        style={{ flex:1, minHeight:80, padding:10, fontSize:15, border:'2px solid #3a2818', borderRadius:12,
          fontFamily:'var(--font-disp)', resize:'none', outline:'none', background:'#fff' }}/>
      <button onClick={listening?stop:start} title={listening?'点击结束':'点击说话'}
        style={{ width:48, flexShrink:0, borderRadius:12, background:listening?'#FFB6B6':'#FFD24D',
          border:'2px solid #8b5a1f', cursor:'pointer', fontSize:20 }}>{listening?'🛑':'🎙️'}</button>
    </div>
  );
}

// Canonical 12-emotion unlock wall (order + animal icons)
const RR_BADGE_DEFS = [
  { id:'happy',     label:'高兴', emoji:'🦊' },
  { id:'sad',       label:'难过', emoji:'🐻' },
  { id:'angry',     label:'生气', emoji:'🦁' },
  { id:'fear',      label:'害怕', emoji:'🐰' },
  { id:'surprise',  label:'惊讶', emoji:'🦔' },
  { id:'grievance', label:'委屈', emoji:'🐿️' },
  { id:'nervous',   label:'紧张', emoji:'🦉' },
  { id:'pride',     label:'骄傲', emoji:'🦚' },
  { id:'lonely',    label:'孤单', emoji:'🐶' },
  { id:'shy',       label:'害羞', emoji:'🐱' },
  { id:'disappoint',label:'失望', emoji:'🐧' },
  { id:'calm',      label:'平静', emoji:'🐢' },
];
function makeBadges(currentId){
  let learned = [];
  try {
    const log = JSON.parse(localStorage.getItem('rr-activity')||'[]');
    learned = log.filter(a=>a.category==='recognize').map(a=>a.emotion);
  } catch(e){}
  const set = new Set(learned);
  if (typeof currentId === 'string') set.add(currentId);
  return RR_BADGE_DEFS.map(d => ({ ...d, got: set.has(d.id) }));
}
const RR_BADGE_IMG = { happy:'fox-happy', sad:'bear-sad', angry:'lion-angry', fear:'rabbit-fear',
  surprise:'hedgehog-surprised', grievance:'squirrel-grievance', nervous:'owl-full', pride:'peacock-full',
  lonely:'dog-full', shy:'cat-full', disappoint:'penguin-full', calm:'turtle-full' };
function BadgeIcon({ b }) {
  return <div style={{ fontSize:24 }}>{b.emoji}</div>;
}

function EmotionDoor({ em, t, onPick, learned }) {
  const c = EMOTION_COLOR[em];
  const a = animalByEmotion(em);
  // Varied door silhouettes by emotion
  const variants = {
    happy: { shape: 'arch', deco: 'sun', bg: '#FFE89A', accent: '#FFB347' },
    sad: { shape: 'rain', deco: 'drops', bg: '#BCE4F0', accent: '#5A7A9C' },
    angry: { shape: 'tall', deco: 'flame', bg: '#FFC9B0', accent: '#E87B5B' },
    surprise: { shape: 'star', deco: 'sparkle', bg: '#E2D5F4', accent: '#B89FE5' },
    fear: { shape: 'oval', deco: 'stars', bg: '#D5E5DA', accent: '#5A8C70' },
    grievance: { shape: 'cute', deco: 'cloud', bg: '#F7D6DC', accent: '#E5A8B5' }
  };
  const v = variants[em];

  return (
    <div onClick={() => onPick(em)} style={{
      cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
      transition: 'transform .12s ease'
    }}
    onMouseDown={(e) => e.currentTarget.style.transform = 'scale(.96)'}
    onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
    onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}>
      <div style={{ position: 'relative', width: 200, height: 240 }}>
        {/* glow halo */}
        <div style={{
          position: 'absolute', inset: -10, borderRadius: 24,
          background: `radial-gradient(circle, ${c.color}66, transparent 70%)`,
          animation: 'glow-pulse 2.4s ease-in-out infinite',
          pointerEvents: 'none'
        }} />
        <svg width="200" height="240" viewBox="0 0 200 240" style={{ position: 'relative', zIndex: 2 }}>
          {/* ground */}
          <ellipse cx="100" cy="232" rx="78" ry="6" fill="#000" opacity=".15" />
          {/* frame outer */}
          {v.shape === 'arch' &&
          <path d="M 20 90 Q 100 10 180 90 L 180 224 L 20 224 Z" fill={v.accent} stroke="#3A2818" strokeWidth="3.5" strokeLinejoin="round" />
          }
          {v.shape === 'rain' &&
          <path d="M 30 76 L 100 30 L 170 76 L 180 90 L 180 224 L 20 224 L 20 90 Z" fill={v.accent} stroke="#3A2818" strokeWidth="3.5" strokeLinejoin="round" />
          }
          {v.shape === 'tall' &&
          <path d="M 28 60 L 100 16 L 172 60 L 180 100 L 180 224 L 20 224 L 20 100 Z" fill={v.accent} stroke="#3A2818" strokeWidth="3.5" strokeLinejoin="round" />
          }
          {v.shape === 'star' &&
          <path d="M 100 18 L 130 60 L 180 70 L 180 224 L 20 224 L 20 70 L 70 60 Z" fill={v.accent} stroke="#3A2818" strokeWidth="3.5" strokeLinejoin="round" />
          }
          {v.shape === 'oval' &&
          <path d="M 20 110 Q 20 40 100 40 Q 180 40 180 110 L 180 224 L 20 224 Z" fill={v.accent} stroke="#3A2818" strokeWidth="3.5" strokeLinejoin="round" />
          }
          {v.shape === 'cute' &&
          <path d="M 30 80 Q 60 30 100 60 Q 140 30 170 80 L 180 100 L 180 224 L 20 224 L 20 100 Z" fill={v.accent} stroke="#3A2818" strokeWidth="3.5" strokeLinejoin="round" />
          }
          {/* door panel */}
          <rect x="38" y="100" width="124" height="116" rx="14" fill={v.bg} stroke="#3A2818" strokeWidth="3" />
          <rect x="48" y="110" width="104" height="96" rx="10" fill="none" stroke={v.accent} strokeWidth="2" strokeDasharray="3 4" />
          {/* knob */}
          <circle cx="148" cy="158" r="5" fill="#FFD24D" stroke="#3A2818" strokeWidth="1.8" />
          {/* deco specifics */}
          {v.deco === 'sun' &&
          <g>
              <circle cx="100" cy="74" r="14" fill="#FFD24D" stroke="#3A2818" strokeWidth="2" />
              {[...Array(8)].map((_, i) => {
              const ang = i / 8 * Math.PI * 2;
              const x1 = 100 + Math.cos(ang) * 18,y1 = 74 + Math.sin(ang) * 18;
              const x2 = 100 + Math.cos(ang) * 26,y2 = 74 + Math.sin(ang) * 26;
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#FFD24D" strokeWidth="3" strokeLinecap="round" />;
            })}
            </g>
          }
          {v.deco === 'drops' && [38, 68, 100, 132, 162].map((x, i) =>
          <g key={i}>
              <path d={`M ${x} 50 q -3 5 0 9 q 3 -4 0 -9`} fill="#5A7A9C" stroke="#3A2818" strokeWidth="1.5" />
            </g>
          )}
          {v.deco === 'flame' &&
          <g>
              <path d="M 100 40 q -10 14 -6 26 q 4 -4 6 -8 q 2 6 6 8 q 4 -12 -6 -26" fill="#E87B5B" stroke="#3A2818" strokeWidth="2" />
              <path d="M 100 50 q -4 8 -2 14 q 2 -4 4 -6 q 1 4 -2 -8" fill="#FFD24D" />
            </g>
          }
          {v.deco === 'sparkle' &&
          <g>
              <text x="100" y="50" fontSize="22" textAnchor="middle">✨</text>
              <text x="60" y="70" fontSize="14" textAnchor="middle">⭐</text>
              <text x="140" y="70" fontSize="14" textAnchor="middle">⭐</text>
            </g>
          }
          {v.deco === 'stars' &&
          <g>
              <circle cx="80" cy="60" r="2.5" fill="#FFD24D" />
              <circle cx="100" cy="50" r="3" fill="#FFD24D" />
              <circle cx="120" cy="64" r="2.5" fill="#FFD24D" />
              <text x="100" y="80" fontSize="14" textAnchor="middle">🌙</text>
            </g>
          }
          {v.deco === 'cloud' &&
          <g>
              <ellipse cx="80" cy="64" rx="14" ry="8" fill="#fff" stroke="#3A2818" strokeWidth="1.5" />
              <ellipse cx="100" cy="58" rx="18" ry="10" fill="#fff" stroke="#3A2818" strokeWidth="1.5" />
              <ellipse cx="120" cy="64" rx="14" ry="8" fill="#fff" stroke="#3A2818" strokeWidth="1.5" />
            </g>
          }
        </svg>
        {/* peek-through animal */}
        <div style={{ position: 'absolute', top: 110, left: '50%', transform: 'translateX(-50%)', zIndex: 3, pointerEvents: 'none' }}>
          <div className="bob" style={{ animationDuration: '2.2s' }}>
            <Animal id={a.id} size={86} mood={em} expression={em} />
          </div>
        </div>
        {/* learned check */}
        {learned &&
        <div style={{ position: 'absolute', top: 4, right: 4, width: 32, height: 32, background: '#7DBE6C',
          borderRadius: '50%', color: '#fff', display: 'grid', placeItems: 'center', fontSize: 16, fontWeight: 800,
          border: '3px solid #fff', zIndex: 4, boxShadow: '0 2px 0 #4A7E48' }}>✓</div>
        }
      </div>
      <div style={{
        background: c.color, color: '#fff',
        padding: '8px 18px', borderRadius: 999,
        fontFamily: 'var(--font-disp)', fontWeight: 800, fontSize: 16,
        border: '3px solid #3A2818', boxShadow: '0 3px 0 #3A2818'
      }}>
        {t.lang === 'zh' ? `${ANIMALS[a.id].label_zh}门` : `${ANIMALS[a.id].label_en} door`}
      </div>
    </div>);

}

function EmotionRoom({ em, t, onClose, onLearned }) {
  const c = EMOTION_COLOR[em];
  const a = animalByEmotion(em);
  const animal = ANIMALS[a.id];
  const sensations = BODY_SENSATIONS[em] || [];
  const [revealed, setRevealed] = React.useState([]);
  const [otherFeel, setOtherFeel] = React.useState('');
  const [voiceTrans, setVoiceTrans] = React.useState('');
  const [listening, setListening] = React.useState(false);
  const [voiceErr, setVoiceErr] = React.useState('');
  const [thanks, setThanks] = React.useState(false);
  const [decorReady, setDecorReady] = React.useState(false);
  const [flashDone, setFlashDone] = React.useState(false);
  const recogRef = React.useRef(null);

  React.useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setDecorReady(true)));
    const t1 = setTimeout(() => setFlashDone(true), 1100);
    return () => {cancelAnimationFrame(id);clearTimeout(t1);};
  }, [em]);

  React.useEffect(() => { return () => {}; }, [em]);

  const reveal = (i) => {
    if (revealed.includes(i)) return;
    setRevealed((r) => [...r, i]);
  };

  const startVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {setVoiceErr(t.lang === 'zh' ? '浏览器不支持语音，写字也很棒～' : 'Voice not supported here');return;}
    const r = new SR();
    r.lang = t.lang === 'zh' ? 'zh-CN' : 'en-US';
    r.interimResults = true;
    r.continuous = false;
    r.onresult = (e) => {
      const text = window.RR_punctuate(e.results);
      setVoiceTrans(text);setOtherFeel(text);setVoiceErr('');
    };
    r.onerror = (e) => {
      setListening(false);
      const msg = e.error === 'no-speech' ?
      t.lang === 'zh' ? '🤫 没有听到声音，再试一次吧' : "🤫 Didn't catch that, try again" :
      e.error === 'not-allowed' ?
      t.lang === 'zh' ? '🎙 麦克风没打开，写字也很棒～' : 'Mic not allowed, type instead' :
      t.lang === 'zh' ? '小动物没听清，再说一次？' : 'Try again';
      setVoiceErr(msg);
    };
    r.onend = () => setListening(false);
    recogRef.current = r;
    setListening(true);setVoiceErr('');r.start();
  };
  const stopVoice = () => {try {recogRef.current?.stop();} catch (e) {}setListening(false);};

  const submit = (kind, text) => {
    setThanks(true);
    setTimeout(() => {
      onLearned && onLearned(em, kind, text);
    }, 1400);
  };

  // Anchors for body parts based on which animal
  const anchors = BODY_ANCHORS[a.id] || BODY_ANCHORS.fox;
  // Each sensation now declares its own anchor name (mouth/eye/chest/etc.) — fall back to face.
  const partFor = (sensation) => anchors[sensation.anchor] || anchors.face;

  // particles / decor
  const decor = em === 'surprise' ? [...Array(20)].map((_, i) => ({
    color: ['#FFE89A', '#B89FE5', '#FFB347', '#88D0B0', '#E5A8B5'][i % 5],
    px: `${Math.cos(i / 20 * Math.PI * 2) * 220}px`, py: `${Math.sin(i / 20 * Math.PI * 2) * 220}px`,
    delay: i % 5 * .2
  })) : [];

  const allRevealed = revealed.length === sensations.length;

  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 100 }}>
      <div className={`env-room env-${em}${flashDone ? ' flash-done' : ''}`}>
        {/* Welcome confetti burst — emoji match emotion. Deferred for instant door open. */}
        {decorReady && !flashDone &&
        <div className="welcome-confetti">
          {(() => {
            const PALETTE = {
              happy: ['☀️', '🌟', '✨', '🌻', '💛', '🎉', '⭐', '😊'],
              sad: ['💧', '💙', '🌧️', '☁️', '😢', '🌙'],
              angry: ['🔥', '💥', '⚡', '🧨', '💢', '🌶️', '😤'],
              surprise: ['💫', '🌟', '⚡', '🎊', '✨', '❗', '🎁'],
              fear: ['⚡', '🌑', '🌫️', '😨', '💧', '🫨'],
              grievance: ['💧', '🥀', '😞', '🌫️', '🥺', '🍂'],
              calm: ['🍃', '💚', '🌿', '🌱', '🕊️', '🌊']
            };
            const ICONS = PALETTE[em] || PALETTE.happy;
            const N = em === 'angry' || em === 'surprise' ? 28 : 22;
            return [...Array(N)].map((_, i) => {
              const ang = Math.PI * 2 * i / N + (i % 2 ? .15 : -.15);
              const dist = 260 + i % 4 * 80;
              return (
                <span key={i} style={{
                  animationDelay: `${i % 8 * 30}ms`,
                  '--dx': `${Math.cos(ang) * dist}px`,
                  '--dy': `${Math.sin(ang) * dist}px`,
                  '--rot': `${(Math.random() - .5) * 720}deg`,
                  fontSize: `${28 + i % 4 * 6}px`
                }}>{ICONS[i % ICONS.length]}</span>);

            });
          })()}
        </div>
        }
        {decorReady && em === 'sad' && [...Array(50)].map((_, i) =>
        <div key={i} className="raindrop" style={{ left: `${i * 7 % 100}%`, top: -20, animationDelay: `${i % 10 * .1}s`, animationDuration: `${.7 + Math.random() * .5}s` }} />
        )}
        {decorReady && em === 'fear' &&
        <>
            {[0, 1, 2, 3, 4].map((i) =>
          <div key={`c${i}`} className="storm-cloud" style={{ left: `${5 + i * 20}%`, top: `${2 + i * 7}%`, animationDelay: `${i * .5}s` }} />
          )}
            {[...Array(30)].map((_, i) =>
          <div key={`s${i}`} className="star" style={{ left: `${i * 11 % 100}%`, top: `${30 + i * 17 % 50}%`, animationDelay: `${i % 5 * .4}s` }} />
          )}
          </>
        }
        {decorReady && em === 'angry' && [...Array(14)].map((_, i) =>
        <div key={i} className="flame" style={{
          left: `${(i * 7 + 3) % 100}%`,
          animationDelay: `${i % 6 * .3}s`,
          animationDuration: `${1.6 + Math.random() * .8}s`
        }} />
        )}
        {decorReady && em === 'surprise' && [...Array(28)].map((_, i) =>
        <div key={i} className="flash-star" style={{
          left: `${(i * 13 + 5) % 95}%`, top: `${(i * 23 + 8) % 80}%`,
          animationDelay: `${i % 8 * .18}s`
        }}>{['⭐', '✨', '🌟', '💫'][i % 4]}</div>
        )}
        {decorReady && em === 'grievance' &&
        <>
            {[0, 1, 2, 3, 4].map((i) =>
          <div key={`g${i}`} className="gloom-cloud" style={{ left: `${10 + i * 20}%`, top: `${5 + i * 10}%`, animationDelay: `${i * .7}s` }} />
          )}
            {[...Array(20)].map((_, i) =>
          <div key={`t${i}`} className="tear-drop" style={{
            left: `${i * 9 % 100}%`, top: -20,
            animationDelay: `${i % 6 * .3}s`,
            animationDuration: `${2 + Math.random() * 1}s`
          }} />
          )}
          </>
        }
        {decorReady && em === 'happy' &&
        <>
            <div className="sun-rays" />
            {[...Array(20)].map((_, i) =>
          <div key={i} style={{
            position: 'absolute', width: 8, height: 8, borderRadius: '50%',
            background: '#FFE89A', boxShadow: '0 0 12px #FFD24D',
            left: `${i * 13 % 100}%`, top: `${i * 23 % 70}%`,
            animation: `twinkle 2s ease-in-out ${i % 4 * .5}s infinite`
          }} />
          )}
          </>
        }
      </div>

      {/* light rays / vignette */}
      <div style={{
        position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none',
        background: `radial-gradient(circle at 50% 30%, ${c.color}33 0%, transparent 60%), radial-gradient(circle at 80% 80%, ${c.color}22 0%, transparent 50%)`
      }} />

      <div style={{ position: 'absolute', inset: 0, padding: 80, overflowY: 'auto', zIndex: 110 }} className="scroll">
        {thanks &&
        <div className="pop-in" style={{
          position: 'fixed', left: '50%', top: '50%', transform: 'translate(-50%,-50%)',
          zIndex: 9999, background: '#FFFBF2', border: `4px solid ${c.color}`, borderRadius: 28,
          padding: '32px 40px', boxShadow: '0 16px 0 rgba(0,0,0,.08), 0 0 80px ' + c.color + '88',
          textAlign: 'center'
        }}>
            <div style={{ fontSize: 64 }}>💖</div>
            <div className="h2" style={{ color: c.color }}>
              {t.lang === 'zh' ? `${animal.name}收到啦！` : `${animal.name_en} got it!`}
            </div>
            <div style={{ marginTop: 6, color: 'var(--ink-soft)' }}>
              {t.lang === 'zh' ? '谢谢你告诉ta你的感受💛' : 'Thank you for sharing 💛'}
            </div>
          </div>
        }        <div className="row" style={{ justifyContent: 'center', marginBottom: 12 }}>
          <button className="btn" onClick={onClose}>← {t.lang === 'zh' ? '回情绪馆' : 'Back'}</button>
        </div>

        <div className="col" style={{ alignItems: 'center', gap: 18, maxWidth: 880, margin: '0 auto' }}>
          {/* Welcome banner */}
          <div className="card" style={{ padding: 22, width: '100%', textAlign: 'center', background: 'rgba(255,251,242,.92)', borderColor: c.color, borderWidth: 3 }}>
            <div className="h1" style={{ color: c.color, fontSize: 28 }}>
              🏡 {t.lang === 'zh' ? `这是 ${animal.name} 的家` : `${animal.name_en}'s home`}
            </div>
            <div className="h3" style={{ marginTop: 6, color: 'var(--ink)' }}>
              {t.lang === 'zh' ? `Ta 今天感到很${EMOTION_NAME[em].zh}` : `Today they feel very ${EMOTION_NAME[em].en}`}
            </div>
            <div style={{ marginTop: 6, fontSize: 14, color: 'var(--ink-soft)' }}>
              {t.lang === 'zh' ?
              `点点旁边的小线索看看，${animal.name} ${EMOTION_NAME[em].zh}的时候是怎样的感觉～` :
              `Tap the clues nearby — what does ${animal.name_en} feel when ${EMOTION_NAME[em].en}?`}
            </div>
          </div>

          {/* Animal full-body, with surrounding markers + leader lines */}
          <div className="card" style={{ padding: 22, width: '100%', background: 'rgba(255,251,242,.95)', position: 'relative', overflow: 'visible' }}>
            <div style={{ position: 'relative', width: 640, height: 540, margin: '0 auto', maxWidth: '100%' }}>
              {/* spotlight under animal */}
              <div style={{
                position: 'absolute', left: '50%', top: '62%', transform: 'translate(-50%,-50%)',
                width: 280, height: 80, borderRadius: '50%',
                background: `radial-gradient(ellipse, ${c.color}55, transparent 70%)`,
                animation: 'glow-pulse 3s ease-in-out infinite'
              }} />
              {/* sparkles around animal */}
              {[...Array(6)].map((_, i) =>
              <div key={i} style={{
                position: 'absolute', left: `${20 + i * 12}%`, top: `${10 + i % 3 * 30}%`,
                fontSize: 18, animation: `twinkle 2.5s ease-in-out ${i * .3}s infinite`
              }}>✨</div>
              )}
              {/* the animal */}
              <div style={{ position: 'absolute', left: '50%', top: '52%', transform: 'translate(-50%,-50%)' }}>
                <FullBodyAnimal id={a.id} em={em} size={340} />
              </div>
              {/* sensation markers — placed near the actual body part with leader line */}
              <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} viewBox="0 0 640 540" preserveAspectRatio="none">
                {sensations.map((s, i) => {
                  const anchor = partFor(s);
                  // Convert from animal viewBox(240×270) to local coords (animal is 260px wide, centered)
                  const animLeft = 320 - 170;
                  const animTop = 270 - 187;
                  const ax = animLeft + anchor[0] / 240 * 340;
                  const ay = animTop + anchor[1] / 270 * 374;
                  // marker position: place to the side based on body part
                  const isHand = ['hand'].includes(s.anchor);
                  const isHead = ['face', 'eye', 'mouth', 'nose'].includes(s.anchor);
                  const side = i % 2 === 0 ? -1 : 1;
                  const mx = ax + side * (isHead ? 150 : isHand ? 110 : 160);
                  const my = ay + (isHead ? -50 : isHand ? 30 : 0);
                  const open = revealed.includes(i);
                  return (
                    <line key={i} x1={ax} y1={ay} x2={mx} y2={my}
                    stroke={open ? c.color : '#C9A76A'} strokeWidth="2"
                    strokeDasharray={open ? "0" : "4 4"} opacity={open ? .9 : .55} />);

                })}
              </svg>
              {sensations.map((s, i) => {
                const anchor = partFor(s);
                const animLeft = 320 - 170;
                const animTop = 270 - 187;
                const ax = animLeft + anchor[0] / 240 * 340;
                const ay = animTop + anchor[1] / 270 * 374;
                const isHand = ['hand'].includes(s.anchor);
                const isHead = ['face', 'eye', 'mouth', 'nose'].includes(s.anchor);
                const side = i % 2 === 0 ? -1 : 1;
                const mx = ax + side * (isHead ? 150 : isHand ? 110 : 160);
                const my = ay + (isHead ? -50 : isHand ? 30 : 0);
                const open = revealed.includes(i);
                return (
                  <React.Fragment key={i}>
                    {/* anchor dot on body */}
                    <div style={{
                      position: 'absolute', left: ax - 5, top: ay - 5, width: 10, height: 10,
                      borderRadius: '50%', background: open ? c.color : '#FFD24D',
                      border: '2px solid #3A2818', pointerEvents: 'none'
                    }} />
                    {/* marker bubble */}
                    <div className="sensation-marker" onClick={() => reveal(i)}
                    style={{
                      position: 'absolute', left: mx - 18, top: my - 18, width: 36, height: 36,
                      background: open ? c.color : 'var(--sun)',
                      color: open ? '#fff' : '#7A4F0F',
                      animationPlayState: open ? 'paused' : 'running'
                    }}>{open ? '✓' : i + 1}</div>
                    {/* tooltip when open */}
                    {open &&
                    <div className="bubble pop-in" style={{
                      position: 'absolute',
                      left: side > 0 ? mx + 22 : 'auto',
                      right: side < 0 ? 640 - mx + 22 : 'auto',
                      top: my - 14,
                      maxWidth: 170, padding: '8px 12px', zIndex: 5, fontSize: "22px", textAlign: "center"
                    }}>{t.lang === 'zh' ? s.zh : s.en}</div>
                    }
                  </React.Fragment>);

              })}
            </div>
            <div className="row" style={{ justifyContent: 'center', marginTop: 12, gap: 10 }}>
              <div className="chip glow">{revealed.length}/{sensations.length}</div>
            </div>
          </div>

          {/* "你也会这样吗" + voice/text input */}
          {allRevealed &&
          <div className="panel pop-in" style={{ width: '100%', background: 'rgba(255,251,242,.95)' }}>
              <div className="h3">
                💗 {t.lang === 'zh' ?
              `${animal.name}问你：你${EMOTION_NAME[em].zh}的时候，也会有这样的感受吗？` :
              `${animal.name_en} asks: When you feel ${EMOTION_NAME[em].en}, do you feel like this too?`}
              </div>
              <div className="row" style={{ flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
                <button className="btn primary" onClick={() => submit('me-too')}>
                  {t.lang === 'zh' ? '🤝 我也会' : '🤝 Me too'}
                </button>
                <button className="btn ghost" onClick={() => {/* stay open to type */}}>
                  {t.lang === 'zh' ? '💭 我有别的感受 ↓' : '💭 I feel different ↓'}
                </button>
              </div>
              <div style={{ marginTop: 14 }}>
                <div style={{ fontSize: 14, color: 'var(--ink-soft)', marginBottom: 6 }}>
                  {t.lang === 'zh' ? '说说你的感受 / 写下来：' : 'Share your feeling — speak or type:'}
                </div>
                <div className="row" style={{ gap: 8, alignItems: 'stretch' }}>
                  <textarea value={otherFeel} onChange={(e) => setOtherFeel(e.target.value)}
                placeholder={t.lang === 'zh' ? '比如：我会想找妈妈抱抱…' : 'e.g. I want a hug from mom…'}
                style={{
                  flex: 1, minHeight: 64, padding: 10, fontSize: 15,
                  border: '2px solid var(--line)', borderRadius: 14, fontFamily: 'var(--font-disp)',
                  background: '#FFFBF2', resize: 'none', outline: 'none'
                }} />
                  <button className="btn icon"
                onClick={listening ? stopVoice : startVoice}
                style={{ background: listening ? '#FFB6B6' : 'var(--bg-paper)', minHeight: 64, padding: '0 14px' }}>
                    {listening ? '🛑' : '🎙️'}
                  </button>
                </div>
                {listening &&
              <div style={{ fontSize: 13, color: c.color, marginTop: 6, fontWeight: 600 }}>
                    🎙️ {t.lang === 'zh' ? '聆听中…说完点 🛑' : 'Listening… tap 🛑 when done'}
                    {voiceTrans && <span style={{ color: 'var(--ink-soft)', fontWeight: 400 }}> · “{voiceTrans}”</span>}
                  </div>
              }
                {voiceErr && !listening &&
              <div style={{ fontSize: 13, color: '#C44E4E', marginTop: 6 }}>{voiceErr}</div>
              }
                <div className="row" style={{ marginTop: 10, gap: 8 }}>
                  <button className="btn primary" disabled={!otherFeel.trim()}
                onClick={() => submit('other', otherFeel)}
                style={{ opacity: otherFeel.trim() ? 1 : .4 }}>
                    {t.lang === 'zh' ? '✨ 告诉小动物' : '✨ Tell them'}
                  </button>
                </div>
              </div>
            </div>
          }
        </div>
      </div>
    </div>);

}

function ImitationMirror({ t, onCaptured }) {
  const videoRef = React.useRef(null);
  const [stream, setStream] = React.useState(null);
  const [err, setErr] = React.useState(null);
  const [target, setTarget] = React.useState('happy');
  const [picked, setPicked] = React.useState(null);
  const [intensity, setIntensity] = React.useState(0);

  const start = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { width: 480, height: 360 }, audio: false });
      setStream(s);
      if (videoRef.current) videoRef.current.srcObject = s;
    } catch (e) {setErr(t.lang === 'zh' ? '镜头未开，可以假装试试' : 'Camera blocked');}
  };
  React.useEffect(() => () => {if (stream) stream.getTracks().forEach((t) => t.stop());}, [stream]);

  const a = animalByEmotion(target);
  const c = EMOTION_COLOR[target];
  const hint = IMITATION_HINTS[target];

  const submit = () => {
    setPicked(target);
    const score = 60 + Math.floor(Math.random() * 40);
    setIntensity(score);
    onCaptured && onCaptured({ emotion: target, intensity: score });
  };

  return (
    <div className="col" style={{ alignItems: 'center', gap: 14 }}>
      <div className="h2">🪞 {t.lang === 'zh' ? '学一学小动物的表情' : 'Mimic the animal'}</div>
      <div className="tx-en">{t.lang === 'zh' ? '看着小动物，对着镜头学一学' : 'Look at the animal, copy the face'}</div>

      {/* Target picker */}
      <div className="row" style={{ flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
        {EMOTION_LIST.map((em) =>
        <button key={em} onClick={() => {setTarget(em);setPicked(null);}} className="chip"
        style={{
          background: target === em ? EMOTION_COLOR[em].color : 'var(--bg-paper)',
          color: target === em ? '#fff' : 'var(--ink)',
          cursor: 'pointer', fontSize: 13
        }}>
            {t.lang === 'zh' ? ANIMALS[animalByEmotion(em).id].label_zh : ANIMALS[animalByEmotion(em).id].label_en}
          </button>
        )}
      </div>

      <div className="row" style={{ gap: 18, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
        {/* Animal demo */}
        <div className="col" style={{ alignItems: 'center' }}>
          <div className="bob-rot">
            <Animal id={a.id} size={150} mood={target} expression={target} />
          </div>
          <div className="bubble" style={{ marginTop: 18, fontSize: 14 }}>
            {t.lang === 'zh' ? hint.zh : hint.en}
          </div>
        </div>

        {/* Camera with overlay */}
        <div style={{
          position: 'relative', padding: 12, borderRadius: 32,
          background: `radial-gradient(circle, ${c.color}55, transparent 70%)`
        }}>
          {stream ?
          <video ref={videoRef} autoPlay playsInline muted className="camera" /> :

          <div className="camera" style={{
            display: 'grid', placeItems: 'center', color: '#fff', textAlign: 'center', padding: 20,
            background: 'linear-gradient(135deg, #444, #222)', fontFamily: 'var(--font-disp)'
          }}>
              {err || (t.lang === 'zh' ? '👆 打开摄像头试试' : '👆 Open camera')}
            </div>
          }
          {/* Face template overlay */}
          {stream &&
          <div className="face-template" style={{ borderRadius: 24 }}>
              <svg width="180" height="220" viewBox="0 0 100 120">
                <ellipse cx="50" cy="60" rx="38" ry="46" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="4 4" />
                <ellipse cx="38" cy="50" rx="3" ry="4" fill="#fff" opacity=".6" />
                <ellipse cx="62" cy="50" rx="3" ry="4" fill="#fff" opacity=".6" />
                {target === 'happy' && <path d="M 38 75 Q 50 88 62 75" fill="none" stroke="#fff" strokeWidth="2.5" opacity=".8" />}
                {target === 'sad' && <path d="M 38 80 Q 50 70 62 80" fill="none" stroke="#fff" strokeWidth="2.5" opacity=".8" />}
                {target === 'surprise' && <ellipse cx="50" cy="78" rx="6" ry="8" fill="none" stroke="#fff" strokeWidth="2.5" opacity=".8" />}
                {target === 'angry' && <path d="M 38 80 Q 50 72 62 80 Q 50 76 38 80" fill="#fff" opacity=".5" />}
                {target === 'fear' && <path d="M 40 80 q 2 -3 4 0 q 2 3 4 0 q 2 -3 4 0" fill="none" stroke="#fff" strokeWidth="2" />}
                {target === 'grievance' && <path d="M 42 80 Q 50 76 58 80" fill="none" stroke="#fff" strokeWidth="2.5" />}
              </svg>
            </div>
          }
        </div>
      </div>

      <div className="row" style={{ gap: 10 }}>
        {!stream ?
        <button className="btn primary" onClick={start}>📹 {t.lang === 'zh' ? '打开摄像头' : 'Camera'}</button> :
        <button className="btn primary lg" onClick={submit}>📸 {t.lang === 'zh' ? '学好啦！' : 'Got it!'}</button>}
      </div>

      {picked &&
      <div className="panel pop-in" style={{ maxWidth: 480, background: `${c.color}22`, borderColor: c.color }}>
          <div className="h3">
            🌟 {t.lang === 'zh' ? `学得真像！${EMOTION_COLOR[picked].zh}` : `Great mimic! ${EMOTION_COLOR[picked].en}`}
          </div>
          <div className="bar" style={{ background: '#fff', marginTop: 10 }}>
            <div style={{ width: `${intensity}%`, background: c.color }} />
          </div>
          <div style={{ fontSize: 12, marginTop: 6, color: 'var(--ink-soft)' }}>
            {t.lang === 'zh' ? `相似度 Similarity · ${intensity}%` : `Similarity · ${intensity}%`}
          </div>
          <div style={{ marginTop: 8, fontSize: 14 }}>
            {t.lang === 'zh' ? hint.zh : hint.en}
          </div>
        </div>
      }
    </div>);

}

function GiftBoxHotspot({ x, y, w, h }) {
  // Confetti effect removed per request.
  return null;
}

function FoxKnowledgeCard({ onContinue }) {
  const [step, setStep] = React.useState('ask');
  const [extra, setExtra] = React.useState('');
  return (
    <div style={{ position:'fixed', inset:0, zIndex:420,
      background:'linear-gradient(180deg,#FFF6D8 0%,#FFE3A0 100%)',
      padding:'24px 32px', display:'flex', flexDirection:'column', overflow:'hidden' }}>
      <button onClick={()=>onContinue('back')} aria-label="返回上一页"
        style={{ position:'absolute', right:20, top:20, zIndex:10,
          width:56, height:56, background:'#fff', border:'3px solid #3a2818',
          borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:24, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div style={{ alignSelf:'center', background:'#FFD24D', border:'3px solid #3a2818',
        borderRadius:18, padding:'10px 28px', fontFamily:'var(--font-disp)',
        fontWeight:900, fontSize:28, color:'#7a4f0f', boxShadow:'0 5px 0 #C9881C' }}>
        情绪卡片：高兴 😄
      </div>
      <div style={{ display:'flex', gap:24, marginTop:18, flex:1, minHeight:0 }}>
        <div style={{ flex:'1 1 50%',
          background:'linear-gradient(160deg,#FFFBF2,#FFE8C4)', borderRadius:22,
          border:'4px solid #C9881C', boxShadow:'0 6px 0 #C9881C',
          padding:20, position:'relative',
          display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
          <div style={{ position:'absolute', top:'7%', left:0, right:0, textAlign:'center',
            fontFamily:'var(--font-disp)', fontWeight:900, fontSize:24, color:'#7A4F0F' }}>
            💡 高兴的原因
          </div>
          <video src={RES("assets/fox-happy.mp4")} controls playsInline preload="metadata"
            style={{ width:'85%', maxHeight:'53%', objectFit:'contain', marginTop:'auto', marginBottom:'-5%', borderRadius:18,
              filter:'drop-shadow(0 10px 16px rgba(200,120,40,.35))' }}/>
          <div style={{ marginTop:'auto', background:'#fff', border:'3px solid #3a2818',
            borderRadius:22, padding:'14px 18px', maxWidth:'92%',
            fontFamily:'var(--font-hand)', fontSize:20.6, textAlign:'center',
            boxShadow:'0 4px 0 #3a2818' }}>
            🦊 今天有好多朋友要来看音乐会呀！我高兴得尾巴都快摇成小风车啦！
          </div>
        </div>
        <div style={{ flex:'1 1 50%',
          background:'linear-gradient(160deg,#FFF6D9,#FFE0B0)', borderRadius:22,
          border:'4px solid #C9881C', boxShadow:'0 6px 0 #C9881C',
          padding:22, display:'flex', flexDirection:'column', overflow:'auto' }}>
          <div style={{ fontFamily:'var(--font-disp)', fontWeight:900, color:'#7A4F0F',
            fontSize:26, textAlign:'center', marginTop:8 }}>
            🌟 高兴的身体线索
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:14, marginTop:'auto', marginBottom:'auto' }}><img src={RES("assets/fox-happy.png")} alt="" style={{ width:'68%', maxHeight:343, objectFit:'contain' }}/><ul style={{ margin:0, padding:0, paddingLeft:18, marginLeft:'-15%', fontSize:21.3, lineHeight:1.9, color:'#3a2818', flex:1 }}>
            <li>眼睛弯弯的 👀</li>
            <li>嘴巴上扬 😄</li>
            <li>脸圆鼓鼓的 🍑</li>
            <li>手动来动去 🙌</li>
          </ul>
          </div>
          {step === 'ask' && (
            <div style={{ display:'flex', gap:12, flexWrap:'wrap', marginTop:'auto' }}>
              <button onClick={()=>onContinue('me-too')}
                style={{ flex:'1 1 40%', padding:16, background:'#7FC97A', color:'#fff',
                  border:'3px solid #3a2818', borderRadius:14, boxShadow:'0 4px 0 #4a8a4a',
                  fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
                🤝 我也有这种感觉
              </button>
              <button onClick={()=>setStep('otherInput')}
                style={{ flex:'1 1 40%', padding:16, background:'#FFB6E1', color:'#3a2818',
                  border:'3px solid #3a2818', borderRadius:14, boxShadow:'0 4px 0 #b87099',
                  fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
                💭 我有另一种感觉
              </button>
            </div>
          )}
          {step === 'otherInput' && (
            <div style={{ display:'flex', flexDirection:'column', gap:10, marginTop:20 }}>
              <VoiceTextArea value={extra} onChange={setExtra} placeholder="比如：我会想跳起来、想抱抱朋友…"/>
              <button onClick={()=>{ setStep('thanks'); setTimeout(()=>onContinue('other', extra), 1500); }}
                disabled={!extra.trim()}
                style={{ padding:14, background:extra.trim()?'#FFB347':'#eee',
                  color:'#fff', border:'3px solid #3a2818', borderRadius:14,
                  boxShadow:'0 4px 0 #C9881C', fontFamily:'var(--font-disp)',
                  fontWeight:800, fontSize:18, cursor:extra.trim()?'pointer':'not-allowed' }}>
                ✨ 把我的感受告诉小狐狸
              </button>
            </div>
          )}
          {step === 'thanks' && (
            <div className="pop-in" style={{ marginTop:18, padding:'18px 20px',
              background:'#EFF8E5', border:'3px solid #7FC97A', borderRadius:14,
              fontFamily:'var(--font-disp)', fontWeight:800, color:'#4a8a4a',
              fontSize:18, textAlign:'center', boxShadow:'0 4px 0 #4a8a4a' }}>
              🦊 谢谢您，小狐狸听到了你的感受！
            </div>
          )}
        </div>
      </div>
    </div>);
}

window.RR_WRONG_FB = ['🤔 如果你被这样对待，你心里会怎么想呢？','🤔 换成是你，听到这句话会有什么感受？','🤔 如果是你遇到这种心情，希望别人怎么跟你说话呢？'];
window.RR_wrongFb = function(id){ var i = id==='a'?0 : id==='b'?1 : id==='d'?2 : 0; return window.RR_WRONG_FB[i]; };
function FoxResponseQuiz({ onDone, onVisitOthers, onBack }) {
  const OPTIONS = [
    { id:'a', text:'别跳啦，安静一点。' },
    { id:'b', text:'有什么好开心的呀？' },
    { id:'c', text:'我们一起去音乐会吧！', good:true },
    { id:'d', text:'你不要笑了。' },
  ];
  const [picked, setPicked] = React.useState(null);
  const correct = picked && OPTIONS.find(o=>o.id===picked).good;
  const pick = (id) => {
    setPicked(id);
    const good = OPTIONS.find(o=>o.id===id).good;
    try {
      const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      if (good) {
        [523.25,659.25,783.99].forEach((f,i)=>{
          const o=ctx.createOscillator(), g=ctx.createGain();
          o.frequency.value=f; o.type='triangle'; o.connect(g); g.connect(ctx.destination);
          const t=ctx.currentTime+i*.12;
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
  const BADGES = makeBadges('happy');
  return (
    <div style={{ position:'fixed', inset:0, zIndex:430,
      background:'linear-gradient(180deg,#FFE9F6 0%, #FFD8E8 100%)',
      padding:'24px 28px', display:'flex', flexDirection:'column',
      alignItems:'center', justifyContent:'space-evenly', gap:8, overflow:'hidden' }}>
      <button onClick={onBack} aria-label="返回上一页"
        style={{ position:'absolute', right:20, top:20, zIndex:10,
          width:56, height:56, background:'#fff', border:'3px solid #3a2818',
          borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:24, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div className="h1" style={{ fontSize:24, color:'#7A2F4F', textAlign:'center' }}>
        💬 小狐狸现在很高兴，你会对它说什么？
      </div>
      <img src={RES("assets/fox-happy.png")} alt="小狐狸" style={{ height:'14vh', maxHeight:150, maxWidth:'44%', objectFit:'contain', filter:'drop-shadow(0 8px 16px rgba(200,120,40,.3))',
          animation:'bob 2.4s ease-in-out infinite' }}/>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12,
        width:'min(720px,92vw)' }}>
        {OPTIONS.map(o => {
          const sel = picked === o.id;
          const isCorrect = sel && o.good;
          const isWrong = sel && !o.good;
          return (
            <button key={o.id} onClick={()=>pick(o.id)}
              style={{ padding:16,
                background: isCorrect?'#7FC97A':isWrong?'#FFB6B6':'#FFFBF2',
                color: isCorrect||isWrong?'#fff':'#3a2818',
                border:'3px solid #3a2818', borderRadius:18,
                boxShadow:`0 5px 0 ${isCorrect?'#4a8a4a':isWrong?'#a86060':'#3a2818'}`,
                cursor:'pointer', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:22 }}>
              {o.text}
            </button>
          );
        })}
      </div>
      {picked && !correct && (
        <div className="panel pop-in" style={{ maxWidth:520, textAlign:'center',
          background:'#FFFBF2', border:'3px dashed #C44E4E' }}>
          <div className="h3" style={{ color:'#C44E4E' }}>{window.RR_wrongFb(picked)}</div>
          <button className="btn ghost" style={{ marginTop:10 }} onClick={()=>setPicked(null)}>再想想</button>
        </div>
      )}
      {correct && (
        <div className="panel pop-in" style={{ width:'min(720px,92vw)',
          textAlign:'center', background:'#EFF8E5', border:'3px solid #7FC97A' }}>
          <div className="h2" style={{ color:'#4a8a4a' }}>🎉 真是温暖的小朋友！</div>
          <div style={{ marginTop:8, color:'#3a2818' }}>
            {(()=>{const g=BADGES.filter(b=>b.got).length;return g>=12?'太棒啦！12 种情绪你全都认识啦 🌈🎊':`你已经认识了 ${g}/12 种情绪，继续探索吧 🌈`;})()}
          </div>
          <div style={{ marginTop:14, display:'grid',
            gridTemplateColumns:'repeat(6, 1fr)', gap:8 }}>
            {BADGES.map(b => (
              <div key={b.id} style={{
                background: b.got?'#FFD24D':'#fff',
                border:`3px solid ${b.got?'#C9881C':'#bbb'}`,
                borderRadius:14, padding:'8px 4px',
                fontFamily:'var(--font-disp)', fontWeight:800,
                color: b.got?'#7A4F0F':'#999',
                fontSize:13, opacity: b.got?1:.6,
                animation: b.got?'spot-pulse 1.6s ease-in-out infinite':'none',
                boxShadow: b.got?'0 3px 0 #C9881C':'0 3px 0 #bbb' }}>
                <BadgeIcon b={b}/>
                {b.label}{b.got?' ✓':''}
              </div>
            ))}
          </div>
          <div style={{ display:'flex', gap:10, marginTop:16, justifyContent:'center', flexWrap:'wrap' }}>
            <button onClick={onVisitOthers}
              style={{ padding:'14px 22px', background:'#FFB347', color:'#fff',
                border:'3px solid #3a2818', borderRadius:14, boxShadow:'0 4px 0 #C9881C',
                fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
              🏘️ 去其他小动物家做客
            </button>
            <button onClick={onDone}
              style={{ padding:'14px 22px', background:'#7FC97A', color:'#fff',
                border:'3px solid #3a2818', borderRadius:14, boxShadow:'0 4px 0 #4a8a4a',
                fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
              🚂 邀请解锁的小动物上车，前往下一站
            </button>
          </div>
        </div>
      )}
    </div>);
}

function SurprisePop({ left, top, w, h, label }) {
  const [show, setShow] = React.useState(false);
  const onClick = () => {
    setShow(true);
    try {
      const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = 760; o.type='triangle';
      o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(.2, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime+.3);
      o.start(); o.stop(ctx.currentTime+.32);
    } catch(_){}
    setTimeout(()=>setShow(false), 1800);
  };
  return (
    <>
      <button onClick={onClick} aria-label="探索"
        style={{ position:'absolute', left, top, width:w, height:h,
          background:'radial-gradient(circle, rgba(255,240,170,.55), rgba(255,210,77,.2) 60%, transparent 85%)',
          border:'3px dashed #FFD24D', cursor:'pointer',
          borderRadius:'50%', zIndex:5,
          boxShadow:'0 0 0 4px rgba(255,210,77,.4), 0 0 28px rgba(255,210,77,.9)',
          animation:'hot-pulse 1.4s ease-in-out infinite, rr-delay .35s ease .5s both' }}/>
      {show && (
        <div style={{
          position:'absolute', left, top,
          transform:'translate(-50%, -110%)', zIndex: 12,
          background:'#fff', border:'3px solid #3a2818', borderRadius:18,
          padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800,
          color:'#3a2818', fontSize:16, boxShadow:'0 4px 0 #3a2818',
          animation:'pop-in .4s cubic-bezier(.34,1.56,.64,1)',
          whiteSpace:'nowrap', pointerEvents:'none',
        }}>{label}</div>
      )}
    </>
  );
}

function BearKnowledgeCard({ onContinue }) {
  const [step, setStep] = React.useState('ask');
  const [extra, setExtra] = React.useState('');
  return (
    <div style={{ position:'fixed', inset:0, zIndex:420,
      background:'linear-gradient(180deg,#BFD8F0 0%,#7FA8D0 60%,#5582B0 100%)',
      padding:'24px 32px', display:'flex', flexDirection:'column', overflow:'hidden' }}>
      <button onClick={()=>onContinue('back')} aria-label="返回上一页"
        style={{ position:'absolute', right:20, top:20, zIndex:10,
          width:56, height:56, background:'#fff', border:'3px solid #3a2818',
          borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:24, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div style={{ alignSelf:'center', background:'#7AAED9', border:'3px solid #3a2818',
        borderRadius:18, padding:'10px 28px', fontFamily:'var(--font-disp)',
        fontWeight:900, fontSize:28, color:'#fff', boxShadow:'0 5px 0 #3F6C9E' }}>
        情绪卡片：难过 😢
      </div>
      <div style={{ display:'flex', gap:24, marginTop:18, flex:1, minHeight:0 }}>
        <div style={{ flex:'1 1 50%',
          background:'linear-gradient(160deg,#FFFBF2,#E4EEF8)', borderRadius:22,
          border:'4px solid #3F6C9E', boxShadow:'0 6px 0 #3F6C9E',
          padding:20, position:'relative',
          display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
          <div style={{ position:'absolute', top:'7%', left:0, right:0, textAlign:'center',
            fontFamily:'var(--font-disp)', fontWeight:900, fontSize:24, color:'#3F6C9E' }}>
            💡 难过的原因
          </div>
          <video src={RES("assets/bear-sad.mp4")} controls playsInline preload="metadata"
            style={{ width:'85%', maxHeight:'53%', objectFit:'contain', marginTop:'auto', marginBottom:'-5%', borderRadius:18,
              filter:'drop-shadow(0 10px 16px rgba(60,80,120,.35))' }}/>
          <div style={{ marginTop:'auto', background:'#fff', border:'3px solid #3a2818',
            borderRadius:22, padding:'14px 18px', maxWidth:'92%',
            fontFamily:'var(--font-hand)', fontSize:20.6, textAlign:'center',
            boxShadow:'0 4px 0 #3a2818' }}>
            🐻 我练了好久好久的乐谱，居然弄丢了！呜呜，我真的好难过。
          </div>
        </div>
        <div style={{ flex:'1 1 50%',
          background:'linear-gradient(160deg,#E4EEF8,#C8DCEC)', borderRadius:22,
          border:'4px solid #3F6C9E', boxShadow:'0 6px 0 #3F6C9E',
          padding:22, display:'flex', flexDirection:'column', overflow:'auto' }}>
          <div style={{ fontFamily:'var(--font-disp)', fontWeight:900, color:'#3F6C9E',
            fontSize:26, textAlign:'center', marginTop:8 }}>
            🌟 难过的身体线索
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:14, marginTop:'auto', marginBottom:'auto' }}><img src={RES("assets/bear-sad.png")} alt="" style={{ width:'68%', maxHeight:343, objectFit:'contain' }}/><ul style={{ margin:0, padding:0, paddingLeft:18, marginLeft:'-15%', fontSize:21.3, lineHeight:1.9, color:'#3a2818', flex:1 }}>
            <li>眼泪汪汪 💧</li>
            <li>嘴巴向下弯 ☹️</li>
            <li>低着头 😞</li>
            <li>想抱住自己 🫂</li>
          </ul>
          </div>
          {step === 'ask' && (
            <div style={{ display:'flex', gap:12, flexWrap:'wrap', marginTop:'auto' }}>
              <button onClick={()=>onContinue('me-too')}
                style={{ flex:'1 1 40%', padding:16, background:'#7FC97A', color:'#fff',
                  border:'3px solid #3a2818', borderRadius:14, boxShadow:'0 4px 0 #4a8a4a',
                  fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
                🤝 我也有这种感觉
              </button>
              <button onClick={()=>setStep('otherInput')}
                style={{ flex:'1 1 40%', padding:16, background:'#FFB6E1', color:'#3a2818',
                  border:'3px solid #3a2818', borderRadius:14, boxShadow:'0 4px 0 #b87099',
                  fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
                💭 我有另一种感觉
              </button>
            </div>
          )}
          {step === 'otherInput' && (
            <div style={{ display:'flex', flexDirection:'column', gap:10, marginTop:20 }}>
              <VoiceTextArea value={extra} onChange={setExtra} placeholder="比如：我会想找妈妈抱抱…"/>
              <button onClick={()=>{ setStep('thanks'); setTimeout(()=>onContinue('other', extra), 1500); }}
                disabled={!extra.trim()}
                style={{ padding:14, background:extra.trim()?'#7AAED9':'#eee',
                  color:'#fff', border:'3px solid #3a2818', borderRadius:14,
                  boxShadow:'0 4px 0 #3F6C9E', fontFamily:'var(--font-disp)',
                  fontWeight:800, fontSize:18, cursor:extra.trim()?'pointer':'not-allowed' }}>
                ✨ 把我的感受告诉小熊
              </button>
            </div>
          )}
          {step === 'thanks' && (
            <div className="pop-in" style={{ marginTop:18, padding:'18px 20px',
              background:'#EFF8E5', border:'3px solid #7FC97A', borderRadius:14,
              fontFamily:'var(--font-disp)', fontWeight:800, color:'#4a8a4a',
              fontSize:18, textAlign:'center', boxShadow:'0 4px 0 #4a8a4a' }}>
              🐻 谢谢您，小熊听到了你的感受！
            </div>
          )}
        </div>
      </div>
    </div>);
}

function BearResponseQuiz({ onDone, onBack, onVisitOthers }) {
  const OPTIONS = [
    { id:'a', text:'别哭啦，这有什么好哭的。' },
    { id:'b', text:'我陪你一起找乐谱吧。', good:true },
    { id:'c', text:'你真没用。' },
    { id:'d', text:'不就丢了张纸吗。' },
  ];
  const [picked, setPicked] = React.useState(null);
  const correct = picked && OPTIONS.find(o=>o.id===picked).good;
  const pick = (id) => {
    setPicked(id);
    const good = OPTIONS.find(o=>o.id===id).good;
    try {
      const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      if (good) {
        [523.25,659.25,783.99].forEach((f,i)=>{
          const o=ctx.createOscillator(), g=ctx.createGain();
          o.frequency.value=f; o.type='triangle'; o.connect(g); g.connect(ctx.destination);
          const t=ctx.currentTime+i*.12;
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
  const BADGES = makeBadges('sad');
  return (
    <div style={{ position:'fixed', inset:0, zIndex:430,
      background:'linear-gradient(180deg,#E4EEF8 0%, #C8DCEC 100%)',
      padding:'24px 28px', display:'flex', flexDirection:'column',
      alignItems:'center', justifyContent:'space-evenly', gap:8, overflow:'hidden' }}>
      <button onClick={onBack} aria-label="返回上一页"
        style={{ position:'absolute', right:20, top:20, zIndex:10,
          width:56, height:56, background:'#fff', border:'3px solid #3a2818',
          borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:24, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div className="h1" style={{ fontSize:24, color:'#3F6C9E', textAlign:'center' }}>
        💬 小熊现在很难过，你会对它说什么？
      </div>
      <img src={RES("assets/bear-sad.png")} alt="小熊" style={{ height:'14vh', maxHeight:150, maxWidth:'44%', objectFit:'contain', filter:'drop-shadow(0 8px 16px rgba(60,80,120,.3))',
          animation:'bob 2.4s ease-in-out infinite' }}/>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12,
        width:'min(720px,92vw)' }}>
        {OPTIONS.map(o => {
          const sel = picked === o.id;
          const isCorrect = sel && o.good;
          const isWrong = sel && !o.good;
          return (
            <button key={o.id} onClick={()=>pick(o.id)}
              style={{ padding:16,
                background: isCorrect?'#7FC97A':isWrong?'#FFB6B6':'#FFFBF2',
                color: isCorrect||isWrong?'#fff':'#3a2818',
                border:'3px solid #3a2818', borderRadius:18,
                boxShadow:`0 5px 0 ${isCorrect?'#4a8a4a':isWrong?'#a86060':'#3a2818'}`,
                cursor:'pointer', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:22 }}>
              {o.text}
            </button>
          );
        })}
      </div>
      {picked && !correct && (
        <div className="panel pop-in" style={{ maxWidth:520, textAlign:'center',
          background:'#FFFBF2', border:'3px dashed #C44E4E' }}>
          <div className="h3" style={{ color:'#C44E4E' }}>{window.RR_wrongFb(picked)}</div>
          <button className="btn ghost" style={{ marginTop:10 }} onClick={()=>setPicked(null)}>再想想</button>
        </div>
      )}
      {correct && (
        <div className="panel pop-in" style={{ width:'min(720px,92vw)',
          textAlign:'center', background:'#EFF8E5', border:'3px solid #7FC97A' }}>
          <div className="h2" style={{ color:'#4a8a4a' }}>🎉 真是温暖的小朋友！</div>
          <div style={{ marginTop:8, color:'#3a2818' }}>
            {(()=>{const g=BADGES.filter(b=>b.got).length;return g>=12?'太棒啦！12 种情绪你全都认识啦 🌈🎊':`你已经认识了 ${g}/12 种情绪，继续探索吧 🌈`;})()}
          </div>
          <div style={{ marginTop:14, display:'grid',
            gridTemplateColumns:'repeat(6, 1fr)', gap:8 }}>
            {BADGES.map(b => (
              <div key={b.id} style={{
                background: b.got?'#FFD24D':'#fff',
                border:`3px solid ${b.got?'#C9881C':'#bbb'}`,
                borderRadius:14, padding:'8px 4px',
                fontFamily:'var(--font-disp)', fontWeight:800,
                color: b.got?'#7A4F0F':'#999',
                fontSize:13, opacity: b.got?1:.6,
                animation: b.got?'spot-pulse 1.6s ease-in-out infinite':'none',
                boxShadow: b.got?'0 3px 0 #C9881C':'0 3px 0 #bbb' }}>
                <BadgeIcon b={b}/>
                {b.label}{b.got?' ✓':''}
              </div>
            ))}
          </div>
          <div style={{ display:'flex', gap:10, marginTop:16, justifyContent:'center', flexWrap:'wrap' }}>
            <button onClick={onVisitOthers}
              style={{ padding:'14px 22px', background:'#FFB347', color:'#fff',
                border:'3px solid #3a2818', borderRadius:14, boxShadow:'0 4px 0 #C9881C',
                fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
              🏘️ 去其他小动物家做客
            </button>
            <button onClick={onDone}
              style={{ padding:'14px 22px', background:'#7FC97A', color:'#fff',
                border:'3px solid #3a2818', borderRadius:14, boxShadow:'0 4px 0 #4a8a4a',
                fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
              🚂 邀请解锁的小动物上车，前往下一站
            </button>
          </div>
        </div>
      )}
    </div>);
}

function LionDrumRoom({ onClose, onProceed }) {
  const [stage, setStage] = React.useState('drum'); // drum | black | after
  const clickDrum = () => {
    if (stage !== 'drum') return;
    try {
      const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      // Louder, deeper boom — 50Hz fundamental + 30Hz sub
      const boom = (freq, gain, dur) => {
        const o=ctx.createOscillator(), g=ctx.createGain();
        o.frequency.setValueAtTime(freq*3, ctx.currentTime);
        o.frequency.exponentialRampToValueAtTime(freq, ctx.currentTime+.08);
        o.type='sine'; o.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(gain, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime+dur);
        o.start(); o.stop(ctx.currentTime+dur+.05);
      };
      boom(55, 1.0, 1.2);
      boom(35, .8, 1.4);
      // Wood-crack / smash sound = low filtered noise thud + sharp wooden snap
      setTimeout(()=>{
        // low rumbly debris crash
        const bufSize = ctx.sampleRate * 0.4;
        const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i=0;i<bufSize;i++) { const env = Math.pow(1 - i/bufSize, 1.6); d[i] = (Math.random()*2-1) * env; }
        const src = ctx.createBufferSource(); src.buffer = buf;
        const lp = ctx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=900; lp.Q.value=1;
        const gn = ctx.createGain(); gn.gain.value = .7;
        src.connect(lp); lp.connect(gn); gn.connect(ctx.destination); src.start();
        // sharp wooden snap (quick descending crack)
        const snap = (freq, delay, dur, gain) => {
          const o=ctx.createOscillator(), g=ctx.createGain();
          o.type='square'; o.connect(g); g.connect(ctx.destination);
          const t0=ctx.currentTime+delay;
          o.frequency.setValueAtTime(freq, t0);
          o.frequency.exponentialRampToValueAtTime(freq*0.4, t0+dur);
          g.gain.setValueAtTime(gain, t0);
          g.gain.exponentialRampToValueAtTime(.001, t0+dur);
          o.start(t0); o.stop(t0+dur+.02);
        };
        snap(420, 0, .12, .35);
        snap(300, .07, .16, .28);
      }, 900);
    } catch(_){}
    // After crack, fade to black, then crossfade to image 2
    setTimeout(()=>setStage('black'), 1500);
    setTimeout(()=>setStage('after'), 2400);
  };
  return (
    <div style={{ position:'fixed', inset:0, zIndex:300, background:'#000' }}>
      {/* base: before-drum image */}
      <img src={RES('assets/home-lion-drum.jpg')}
        alt="狮子的家"
        style={{ position:'absolute', inset:0, width:'100%', height:'100%',
          objectFit:'cover', objectPosition:'center', userSelect:'none',
          opacity: stage === 'after' ? 0 : (stage === 'black' ? 0 : 1), transition:'opacity .6s ease' }}/>
      {/* after image fades in smoothly on top */}
      <img src={RES('assets/home-lion-after.png')}
        alt="狮子的家"
        style={{ position:'absolute', inset:0, width:'100%', height:'100%',
          objectFit:'cover', objectPosition:'center', userSelect:'none',
          opacity: stage === 'after' ? 1 : 0, transition:'opacity .9s ease' }}/>
      <div style={{ position:'absolute', left:20, top:18, zIndex:5, pointerEvents:'none',
        background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
        padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
        fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>🦁 小狮子的家</div>
      <button onClick={onClose} aria-label="返回邻居街"
        style={{ position:'absolute', right:20, top:18, zIndex:5,
          width:54, height:54, background:'#fff', border:'3px solid #3a2818',
          borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      {stage === 'drum' && (
        <>
          <button onClick={clickDrum} aria-label="点击鼓"
            style={{ position:'absolute', left:'50%', top:'70%', transform:'translate(-50%,-50%)',
              width:'14%', height:'18%', background:'transparent', border:'none', cursor:'pointer',
              borderRadius:'50%', zIndex:6 }}/>
          <div style={{ position:'absolute', left:'47%', top:'47%', transform:'translate(-50%,-50%)', zIndex:5,
            background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:18,
            padding:'12px 26px', fontFamily:'var(--font-disp)', fontWeight:800,
            color:'#3a2818', fontSize:20, boxShadow:'0 5px 0 #3a2818',
            animation:'bob-center 2.2s ease-in-out infinite, rr-delay .35s ease .5s both', pointerEvents:'none', textAlign:'center' }}>
            🥁 敲一下坏掉的鼓，看看会发生什么？
          </div>
        </>
      )}
      {stage === 'after' && (
        <>
          <button onClick={onProceed} aria-label="点击小狮子"
            style={{ position:'absolute', left:'40%', top:'40%', transform:'translate(-50%,-50%)',
              width:'18%', height:'48%', background:'transparent', border:'none', cursor:'pointer',
              borderRadius:'20%', zIndex:6 }}/>
          <div style={{ position:'absolute', left:'50%', top:'14%', transform:'translate(-50%,-50%)', zIndex:5,
            background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:18,
            padding:'12px 26px', fontFamily:'var(--font-disp)', fontWeight:800,
            color:'#3a2818', fontSize:20, boxShadow:'0 5px 0 #3a2818',
            animation:'bob 2.2s ease-in-out infinite', pointerEvents:'none', textAlign:'center' }}>
            点击小狮子，看看它怎么了 ✨
          </div>
        </>
      )}
    </div>
  );
}

function LionClueScene({ onClose, onSolved }) {
  const CLUES = [
    { id:'brow',  label:'眉毛皱起来、往下压',   icon:'😠' },
    { id:'eye',   label:'眼睛瞪大、凶凶的',     icon:'👀' },
    { id:'mouth', label:'嘴巴张大大、鼓起来',   icon:'😤' },
    { id:'fist',  label:'拳头握得紧紧的',       icon:'✊' },
  ];
  const [open, setOpen] = React.useState(new Set());
  const allOpen = open.size === CLUES.length;
  const positions = [{x:18,y:18},{x:18,y:52},{x:82,y:18},{x:82,y:52}];
  const QUIZ = [
    { id:'angry', label:'生气', icon:'😠' },
    { id:'happy', label:'高兴', icon:'😄' },
    { id:'sad',   label:'难过', icon:'😢' },
    { id:'fear',  label:'害怕', icon:'😨' },
  ];
  const [showQuiz, setShowQuiz] = React.useState(false);
  const [picked, setPicked] = React.useState(null);
  const [listening, setListening] = React.useState(false);
  const [voiceText, setVoiceText] = React.useState('');
  const [voiceErr, setVoiceErr] = React.useState('');
  const recRef = React.useRef(null);

  React.useEffect(() => {
    if (allOpen) {
      const id = setTimeout(()=>setShowQuiz(true), 700);
      return ()=>clearTimeout(id);
    }
  }, [allOpen]);

  const pick = (em) => {
    setPicked(em);
    try {
      const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      if (em === 'angry') {
        [523.25,659.25,783.99].forEach((f,i)=>{
          const o=ctx.createOscillator(), g=ctx.createGain();
          o.frequency.value=f; o.type='triangle'; o.connect(g); g.connect(ctx.destination);
          const t=ctx.currentTime+i*.12;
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
    if (em === 'angry') setTimeout(()=>onSolved && onSolved(), 1200);
  };

  const startVoice = async () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setVoiceErr('浏览器不支持语音，请用点选'); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio:true });
      stream.getTracks().forEach(tr=>tr.stop());
    } catch(e) { setVoiceErr('🎙 请允许使用麦克风'); return; }
    const r = new SR();
    r.lang='zh-CN'; r.interimResults=true; r.continuous=true;
    r.onstart=()=>{ setVoiceErr(''); setListening(true); };
    r.onresult=(e)=>{
      let text=window.RR_punctuate(e.results);
      setVoiceText(text);
      const tt=text.toLowerCase();
      if (/生气|愤怒|angry/i.test(tt)) { pick('angry'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/高兴|开心|快乐|happy/i.test(tt)) { pick('happy'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/难过|伤心|悲伤|sad/i.test(tt)) { pick('sad'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/害怕|恐惧|fear/i.test(tt)) { pick('fear'); try{r._wantStop=true;r.stop();}catch(_){} }
    };
    r.onerror=(e)=>{ setListening(false); setVoiceErr(e.error==='no-speech'?'🤫 没听到，再说一次？':''); };
    r.onend=()=>{ if(r._wantStop){ setListening(false); return; } try{ r.start(); }catch(_){ setListening(false); } };
    recRef.current = r;
    try { r.start(); } catch(_){ setListening(false); }
  };

  return (
    <div style={{ position:'fixed', inset:0, zIndex:400,
      background:'linear-gradient(180deg,#FFD0C0 0%,#E87B5B 60%,#B23A1C 100%)',
      overflow:'hidden' }}>
      <div style={{ position:'absolute', left:20, top:18, zIndex:5,
        background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
        padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800,
        color:'#3a2818', fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>🦁 找找小狮子的情绪线索</div>
      <button onClick={onClose} aria-label="返回"
        style={{ position:'absolute', right:20, top:18, zIndex:5,
          width:54, height:54, background:'#fff', border:'3px solid #3a2818',
          borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div style={{ position:'absolute', left:'5%', right:'5%', top:90,
        bottom: showQuiz ? '38%' : '14%',
        display:'grid', placeItems:'center', transition:'bottom .4s ease' }}>
        <div style={{ position:'relative', width:'100%', height:'100%' }}>
          <img src={RES("assets/lion-angry.png")} alt="小狮子"
            style={{ position:'absolute', left:'25%', top:'4%', width:'50%', height:'92%',
              objectFit:'contain', userSelect:'none', zIndex:1,
              filter:'drop-shadow(0 12px 20px rgba(180,40,20,.45))',
              animation:'bob 2.6s ease-in-out infinite' }}/>
          {CLUES.map((c, i) => {
            const opened = open.has(c.id);
            const p = positions[i];
            return (
              <button key={c.id} onClick={()=>{
                setOpen(s => new Set(s).add(c.id));
                try {
                  const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
                  const o=ctx.createOscillator(), g=ctx.createGain();
                  o.frequency.value=880; o.type='sine';
                  o.connect(g); g.connect(ctx.destination);
                  g.gain.setValueAtTime(.18,ctx.currentTime);
                  g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.18);
                  o.start(); o.stop(ctx.currentTime+.2);
                } catch(_){}
              }}
              aria-label={c.label}
              style={{
                position:'absolute', left:`${p.x}%`, top:`${p.y}%`,
                transform:'translate(-50%,-50%)',
                padding:'14px 22px', borderRadius:20,
                background: opened ? '#E87B5B' : '#fff',
                color: opened ? '#fff' : '#3a2818',
                border:'3px solid #3a2818',
                boxShadow: opened ? '0 4px 0 #B23A1C' : '0 4px 0 #3a2818',
                cursor:'pointer',
                fontFamily:'var(--font-disp)', fontWeight:900, fontSize:18,
                display:'flex', alignItems:'center', gap:10,
                animation: opened ? 'pop-in .4s' : `clue-pulse 1.6s ease-in-out ${i*.2}s infinite`,
                zIndex:4, minWidth:220, justifyContent:'center'
              }}>
                <span style={{ fontSize:24 }}>{opened ? c.icon : '❓'}</span>
                {opened ? c.label : '情绪线索'}
              </button>
            );
          })}
        </div>
      </div>
      {!allOpen && (
        <div style={{ position:'absolute', left:'50%', bottom:'3%', transform:'translateX(-50%)',
          background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:18,
          padding:'10px 22px', fontFamily:'var(--font-disp)', fontWeight:800,
          color:'#3a2818', fontSize:18, boxShadow:'0 4px 0 #3a2818',
          animation:'bob-x 2.2s ease-in-out infinite, rr-delay .35s ease .5s both' }}>
          🔎 点开 4 个线索（{open.size}/4），看看小狮子怎么了
        </div>
      )}
      {showQuiz && (
        <div style={{ position:'absolute', left:0, right:0, bottom:0, top:'62%',
          background:'rgba(255,255,255,.96)', borderTop:'3px solid #3a2818',
          padding:'18px 24px', display:'flex', flexDirection:'column', alignItems:'center', gap:12,
          animation:'pop-in .4s cubic-bezier(.34,1.56,.64,1)', zIndex:6 }}>
          <div className="h2" style={{ fontSize:22, color:'#3a2818' }}>
            🌟 你猜小狮子现在是什么心情？
          </div>
          <div className="tx-en" style={{ color:'#7a5a3a' }}>
            点一下答案，或对着麦克风说出来 🎙️
          </div>
          <div className="row" style={{ flexWrap:'wrap', gap:12, justifyContent:'center' }}>
            {QUIZ.map(q => {
              const sel = picked === q.id;
              const right = sel && q.id === 'angry';
              const wrong = sel && q.id !== 'angry';
              return (
                <button key={q.id} onClick={()=>pick(q.id)}
                  style={{ minWidth:130, padding:'12px 20px',
                    background: right?'#7FC97A':wrong?'#FFB6B6':'#FFFBF2',
                    color: right||wrong?'#fff':'#3a2818',
                    border:'3px solid #3a2818', borderRadius:18,
                    boxShadow:`0 5px 0 ${right?'#4a8a4a':wrong?'#a86060':'#3a2818'}`,
                    fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer',
                    display:'flex', flexDirection:'column', alignItems:'center', gap:2 }}>
                  <div style={{ fontSize:28 }}>{q.icon}</div>
                  {q.label}
                </button>
              );
            })}
            <button onClick={listening ? ()=>{ if(recRef.current) recRef.current._wantStop=true; try{recRef.current?.stop();}catch(_){}; setListening(false); } : startVoice}
              style={{ width:66, height:66, borderRadius:'50%',
                background: listening?'#FFB6B6':'#FFD24D',
                border:'3px solid #3a2818', cursor:'pointer',
                boxShadow:'0 5px 0 #3a2818', fontSize:28,
                animation: listening ? 'clue-pulse 1s infinite' : 'none' }}
              aria-label="语音回答">{listening?'🛑':'🎙️'}</button>
          </div>
          {(listening || voiceText) && (
            <div style={{ background:'#FFF6D9', border:'3px dashed #C9881C',
              borderRadius:14, padding:'10px 18px', fontSize:18,
              fontFamily:'var(--font-disp)', fontWeight:700, color:'#7A4F0F',
              maxWidth:720, textAlign:'center' }}>
              {listening && !voiceText && '🎙️ 聆听中… 请说话'}
              {voiceText && <span style={{ fontSize:22 }}>"{voiceText}"</span>}
            </div>
          )}
          {voiceErr && !listening && <div style={{ color:'#C44E4E', fontSize:14 }}>{voiceErr}</div>}
          {picked && picked !== 'angry' && (
            <div style={{ color:'#C44E4E', fontWeight:700, fontSize:15 }}>
              再看看线索，眉毛皱起、拳头紧握…是哪种心情呢？
            </div>
          )}
          {picked === 'angry' && (
            <div style={{ color:'#4a8a4a', fontWeight:800, fontSize:18 }}>
              🎉 答对啦！
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function LionKnowledgeCard({ onContinue }) {
  const [step, setStep] = React.useState('ask');
  const [extra, setExtra] = React.useState('');
  return (
    <div style={{ position:'fixed', inset:0, zIndex:420,
      background:'linear-gradient(180deg,#FFD0C0 0%,#E87B5B 100%)',
      padding:'24px 32px', display:'flex', flexDirection:'column', overflow:'hidden' }}>
      <button onClick={()=>onContinue('back')} aria-label="返回上一页"
        style={{ position:'absolute', right:20, top:20, zIndex:10,
          width:56, height:56, background:'#fff', border:'3px solid #3a2818',
          borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:24, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div style={{ alignSelf:'center', background:'#E87B5B', border:'3px solid #3a2818',
        borderRadius:18, padding:'10px 28px', fontFamily:'var(--font-disp)',
        fontWeight:900, fontSize:28, color:'#fff', boxShadow:'0 5px 0 #B23A1C' }}>
        情绪卡片：生气 😠
      </div>
      <div style={{ display:'flex', gap:24, marginTop:18, flex:1, minHeight:0 }}>
        <div style={{ flex:'1 1 50%',
          background:'linear-gradient(160deg,#FFFBF2,#FFE0D0)', borderRadius:22,
          border:'4px solid #B23A1C', boxShadow:'0 6px 0 #B23A1C',
          padding:20, position:'relative',
          display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
          <div style={{ position:'absolute', top:'7%', left:0, right:0, textAlign:'center',
            fontFamily:'var(--font-disp)', fontWeight:900, fontSize:24, color:'#B23A1C' }}>
            💡 生气的原因
          </div>
          <video src={RES("assets/lion-angry.mp4")} controls playsInline preload="metadata"
            style={{ width:'85%', maxHeight:'53%', objectFit:'contain', marginTop:'auto', marginBottom:'-5%', borderRadius:18,
              filter:'drop-shadow(0 10px 16px rgba(180,40,20,.35))' }}/>
          <div style={{ marginTop:'auto', background:'#fff', border:'3px solid #3a2818',
            borderRadius:22, padding:'14px 18px', maxWidth:'92%',
            fontFamily:'var(--font-hand)', fontSize:20.6, textAlign:'center',
            boxShadow:'0 4px 0 #3a2818' }}>
            🦁 我每天都在认真练鼓！结果今天"咔嚓"一下居然坏掉了！气死我啦！我还怎么演出呀！
          </div>
        </div>
        <div style={{ flex:'1 1 50%',
          background:'linear-gradient(160deg,#FFE0D0,#FFC9B0)', borderRadius:22,
          border:'4px solid #B23A1C', boxShadow:'0 6px 0 #B23A1C',
          padding:22, display:'flex', flexDirection:'column', overflow:'auto' }}>
          <div style={{ fontFamily:'var(--font-disp)', fontWeight:900, color:'#B23A1C',
            fontSize:26, textAlign:'center', marginTop:8 }}>
            🌟 生气的身体线索
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:14, marginTop:'auto', marginBottom:'auto' }}><img src={RES("assets/lion-angry.png")} alt="" style={{ width:'59.4%', maxHeight:295, objectFit:'contain', marginLeft:'-2%' }}/><ul style={{ margin:0, padding:0, paddingLeft:18, marginLeft:'-15%', fontSize:20.66, lineHeight:1.9, color:'#3a2818', flex:1 }}>
            <li>眉毛皱起来、往下压 😠</li>
            <li>眼睛瞪大、凶凶的 👀</li>
            <li>嘴巴张大大、鼓起来 😤</li>
            <li>拳头握得紧紧的 ✊</li>
          </ul>
          </div>
          {step === 'ask' && (
            <div style={{ display:'flex', gap:12, flexWrap:'wrap', marginTop:'auto' }}>
              <button onClick={()=>onContinue('me-too')}
                style={{ flex:'1 1 40%', padding:16, background:'#7FC97A', color:'#fff',
                  border:'3px solid #3a2818', borderRadius:14, boxShadow:'0 4px 0 #4a8a4a',
                  fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
                🤝 我也有这种感觉
              </button>
              <button onClick={()=>setStep('otherInput')}
                style={{ flex:'1 1 40%', padding:16, background:'#FFB6E1', color:'#3a2818',
                  border:'3px solid #3a2818', borderRadius:14, boxShadow:'0 4px 0 #b87099',
                  fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
                💭 我有另一种感觉
              </button>
            </div>
          )}
          {step === 'otherInput' && (
            <div style={{ display:'flex', flexDirection:'column', gap:10, marginTop:20 }}>
              <VoiceTextArea value={extra} onChange={setExtra} placeholder="比如：我会想跺脚、想大喊…"/>
              <button onClick={()=>{ setStep('thanks'); setTimeout(()=>onContinue('other', extra), 1500); }}
                disabled={!extra.trim()}
                style={{ padding:14, background:extra.trim()?'#E87B5B':'#eee',
                  color:'#fff', border:'3px solid #3a2818', borderRadius:14,
                  boxShadow:'0 4px 0 #B23A1C', fontFamily:'var(--font-disp)',
                  fontWeight:800, fontSize:18, cursor:extra.trim()?'pointer':'not-allowed' }}>
                ✨ 把我的感受告诉小狮子
              </button>
            </div>
          )}
          {step === 'thanks' && (
            <div className="pop-in" style={{ marginTop:18, padding:'18px 20px',
              background:'#EFF8E5', border:'3px solid #7FC97A', borderRadius:14,
              fontFamily:'var(--font-disp)', fontWeight:800, color:'#4a8a4a',
              fontSize:18, textAlign:'center', boxShadow:'0 4px 0 #4a8a4a' }}>
              🦁 谢谢您，小狮子听到了你的感受！
            </div>
          )}
        </div>
      </div>
    </div>);
}

function LionResponseQuiz({ onDone, onBack, onVisitOthers }) {
  const OPTIONS = [
    { id:'a', text:'别生气啦，鼓而已。' },
    { id:'b', text:'我陪你一起想办法修好它。', good:true },
    { id:'c', text:'你脾气真差。' },
    { id:'d', text:'不就一个鼓嘛。' },
  ];
  const [picked, setPicked] = React.useState(null);
  const correct = picked && OPTIONS.find(o=>o.id===picked).good;
  const pick = (id) => {
    setPicked(id);
    const good = OPTIONS.find(o=>o.id===id).good;
    try {
      const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      if (good) {
        [523.25,659.25,783.99].forEach((f,i)=>{
          const o=ctx.createOscillator(), g=ctx.createGain();
          o.frequency.value=f; o.type='triangle'; o.connect(g); g.connect(ctx.destination);
          const t=ctx.currentTime+i*.12;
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
  const BADGES = makeBadges('angry');
  return (
    <div style={{ position:'fixed', inset:0, zIndex:430,
      background:'linear-gradient(180deg,#FFE0D0 0%, #FFC9B0 100%)',
      padding:'24px 28px', display:'flex', flexDirection:'column',
      alignItems:'center', justifyContent:'space-evenly', gap:8, overflow:'hidden' }}>
      <button onClick={onBack} aria-label="返回上一页"
        style={{ position:'absolute', right:20, top:20, zIndex:10,
          width:56, height:56, background:'#fff', border:'3px solid #3a2818',
          borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:24, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div className="h1" style={{ fontSize:24, color:'#B23A1C', textAlign:'center' }}>
        💬 小狮子现在很生气，你会对它说什么？
      </div>
      <img src={RES("assets/lion-angry.png")} alt="小狮子" style={{ height:'30vh', maxHeight:340, maxWidth:'80%', objectFit:'contain', filter:'drop-shadow(0 8px 16px rgba(180,40,20,.3))',
          animation:'bob 2.4s ease-in-out infinite' }}/>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12,
        width:'min(720px,92vw)' }}>
        {OPTIONS.map(o => {
          const sel = picked === o.id;
          const isCorrect = sel && o.good;
          const isWrong = sel && !o.good;
          return (
            <button key={o.id} onClick={()=>pick(o.id)}
              style={{ padding:16,
                background: isCorrect?'#7FC97A':isWrong?'#FFB6B6':'#FFFBF2',
                color: isCorrect||isWrong?'#fff':'#3a2818',
                border:'3px solid #3a2818', borderRadius:18,
                boxShadow:`0 5px 0 ${isCorrect?'#4a8a4a':isWrong?'#a86060':'#3a2818'}`,
                cursor:'pointer', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:22 }}>
              {o.text}
            </button>
          );
        })}
      </div>
      {picked && !correct && (
        <div className="panel pop-in" style={{ maxWidth:520, textAlign:'center',
          background:'#FFFBF2', border:'3px dashed #C44E4E' }}>
          <div className="h3" style={{ color:'#C44E4E' }}>{window.RR_wrongFb(picked)}</div>
          <button className="btn ghost" style={{ marginTop:10 }} onClick={()=>setPicked(null)}>再想想</button>
        </div>
      )}
      {correct && (
        <div className="panel pop-in" style={{ width:'min(720px,92vw)',
          textAlign:'center', background:'#EFF8E5', border:'3px solid #7FC97A' }}>
          <div className="h2" style={{ color:'#4a8a4a' }}>🎉 真是温暖的小朋友！</div>
          <div style={{ marginTop:8, color:'#3a2818' }}>
            {(()=>{const g=BADGES.filter(b=>b.got).length;return g>=12?'太棒啦！12 种情绪你全都认识啦 🌈🎊':`你已经认识了 ${g}/12 种情绪，继续探索吧 🌈`;})()}
          </div>
          <div style={{ marginTop:14, display:'grid',
            gridTemplateColumns:'repeat(6, 1fr)', gap:8 }}>
            {BADGES.map(b => (
              <div key={b.id} style={{
                background: b.got?'#FFD24D':'#fff',
                border:`3px solid ${b.got?'#C9881C':'#bbb'}`,
                borderRadius:14, padding:'8px 4px',
                fontFamily:'var(--font-disp)', fontWeight:800,
                color: b.got?'#7A4F0F':'#999',
                fontSize:13, opacity: b.got?1:.6,
                animation: b.got?'spot-pulse 1.6s ease-in-out infinite':'none',
                boxShadow: b.got?'0 3px 0 #C9881C':'0 3px 0 #bbb' }}>
                <BadgeIcon b={b}/>
                {b.label}{b.got?' ✓':''}
              </div>
            ))}
          </div>
          <div style={{ display:'flex', gap:10, marginTop:16, justifyContent:'center', flexWrap:'wrap' }}>
            <button onClick={onVisitOthers}
              style={{ padding:'14px 22px', background:'#FFB347', color:'#fff',
                border:'3px solid #3a2818', borderRadius:14, boxShadow:'0 4px 0 #C9881C',
                fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
              🏘️ 去其他小动物家做客
            </button>
            <button onClick={onDone}
              style={{ padding:'14px 22px', background:'#7FC97A', color:'#fff',
                border:'3px solid #3a2818', borderRadius:14, boxShadow:'0 4px 0 #4a8a4a',
                fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
              🚂 邀请解锁的小动物上车，前往下一站
            </button>
          </div>
        </div>
      )}
    </div>);
}

function BearClueScene({ onClose, onSolved }) {
  const CLUES = [
    { id:'tear',  label:'眼泪汪汪',   icon:'💧' },
    { id:'mouth', label:'嘴巴向下弯', icon:'☹️' },
    { id:'head',  label:'低着头',     icon:'😞' },
    { id:'hug',   label:'想抱住自己', icon:'🫂' },
  ];
  const [open, setOpen] = React.useState(new Set());
  const allOpen = open.size === CLUES.length;
  const positions = [{x:18,y:18},{x:18,y:52},{x:82,y:18},{x:82,y:52}];
  const QUIZ = [
    { id:'angry', label:'生气', icon:'😠' },
    { id:'happy', label:'高兴', icon:'😄' },
    { id:'sad',   label:'难过', icon:'😢' },
    { id:'fear',  label:'害怕', icon:'😨' },
  ];
  const [showQuiz, setShowQuiz] = React.useState(false);
  const [picked, setPicked] = React.useState(null);
  const [listening, setListening] = React.useState(false);
  const [voiceText, setVoiceText] = React.useState('');
  const [voiceErr, setVoiceErr] = React.useState('');
  const recRef = React.useRef(null);

  React.useEffect(() => {
    if (allOpen) {
      const id = setTimeout(()=>setShowQuiz(true), 700);
      return ()=>clearTimeout(id);
    }
  }, [allOpen]);

  const pick = (em) => {
    setPicked(em);
    try {
      const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      if (em === 'sad') {
        [523.25,659.25,783.99].forEach((f,i)=>{
          const o=ctx.createOscillator(), g=ctx.createGain();
          o.frequency.value=f; o.type='triangle'; o.connect(g); g.connect(ctx.destination);
          const t=ctx.currentTime+i*.12;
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
    if (em === 'sad') setTimeout(()=>onSolved && onSolved(), 1200);
  };

  const startVoice = async () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setVoiceErr('浏览器不支持语音，请用点选'); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio:true });
      stream.getTracks().forEach(tr=>tr.stop());
    } catch(e) { setVoiceErr('🎙 请允许使用麦克风'); return; }
    const r = new SR();
    r.lang='zh-CN'; r.interimResults=true; r.continuous=true;
    r.onstart=()=>{ setVoiceErr(''); setListening(true); };
    r.onresult=(e)=>{
      let text=window.RR_punctuate(e.results);
      setVoiceText(text);
      const tt=text.toLowerCase();
      if (/难过|伤心|悲伤|sad/i.test(tt)) { pick('sad'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/高兴|开心|快乐|happy/i.test(tt)) { pick('happy'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/生气|愤怒|angry/i.test(tt)) { pick('angry'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/害怕|恐惧|fear/i.test(tt)) { pick('fear'); try{r._wantStop=true;r.stop();}catch(_){} }
    };
    r.onerror=(e)=>{ setListening(false); setVoiceErr(e.error==='no-speech'?'🤫 没听到，再说一次？':''); };
    r.onend=()=>{ if(r._wantStop){ setListening(false); return; } try{ r.start(); }catch(_){ setListening(false); } };
    recRef.current = r;
    try { r.start(); } catch(_){ setListening(false); }
  };

  return (
    <div style={{ position:'fixed', inset:0, zIndex:400,
      background:'linear-gradient(180deg,#BFD8F0 0%,#7FA8D0 60%,#5582B0 100%)',
      overflow:'hidden' }}>
      <div style={{ position:'absolute', left:20, top:18, zIndex:5,
        background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
        padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800,
        color:'#3a2818', fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>🐻 找找小熊的情绪线索</div>
      <button onClick={onClose} aria-label="返回"
        style={{ position:'absolute', right:20, top:18, zIndex:5,
          width:54, height:54, background:'#fff', border:'3px solid #3a2818',
          borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div style={{ position:'absolute', left:'5%', right:'5%', top:90,
        bottom: showQuiz ? '38%' : '14%',
        display:'grid', placeItems:'center', transition:'bottom .4s ease' }}>
        <div style={{ position:'relative', width:'100%', height:'100%' }}>
          <img src={RES("assets/bear-sad.png")} alt="小熊"
            style={{ position:'absolute', left:'25%', top:'4%', width:'50%', height:'92%',
              objectFit:'contain', userSelect:'none', zIndex:1,
              filter:'drop-shadow(0 12px 20px rgba(60,80,120,.45))',
              animation:'bob 2.6s ease-in-out infinite' }}/>
          {CLUES.map((c, i) => {
            const opened = open.has(c.id);
            const p = positions[i];
            return (
              <button key={c.id} onClick={() => {
                setOpen(s => new Set(s).add(c.id));
                try {
                  const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
                  const o=ctx.createOscillator(), g=ctx.createGain();
                  o.frequency.value=880; o.type='sine';
                  o.connect(g); g.connect(ctx.destination);
                  g.gain.setValueAtTime(.18,ctx.currentTime);
                  g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.18);
                  o.start(); o.stop(ctx.currentTime+.2);
                } catch(_){}
              }}
              aria-label={c.label}
              style={{
                position:'absolute', left:`${p.x}%`, top:`${p.y}%`,
                transform:'translate(-50%,-50%)',
                padding:'14px 22px', borderRadius:20,
                background: opened ? '#7AAED9' : '#fff',
                color: opened ? '#fff' : '#3a2818',
                border:'3px solid #3a2818',
                boxShadow: opened ? '0 4px 0 #3F6C9E' : '0 4px 0 #3a2818',
                cursor:'pointer',
                fontFamily:'var(--font-disp)', fontWeight:900, fontSize:20,
                display:'flex', alignItems:'center', gap:10,
                animation: opened ? 'pop-in .4s' : `clue-pulse 1.6s ease-in-out ${i*.2}s infinite`,
                zIndex:4, minWidth:198, justifyContent:'center'
              }}>
                <span style={{ fontSize:24 }}>{opened ? c.icon : '❓'}</span>
                {opened ? c.label : '情绪线索'}
              </button>
            );
          })}
        </div>
      </div>
      {!allOpen && (
        <div style={{ position:'absolute', left:'50%', bottom:'3%', transform:'translateX(-50%)',
          background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:18,
          padding:'10px 22px', fontFamily:'var(--font-disp)', fontWeight:800,
          color:'#3a2818', fontSize:18, boxShadow:'0 4px 0 #3a2818',
          animation:'bob-x 2.2s ease-in-out infinite, rr-delay .35s ease .5s both' }}>
          🔎 点开 4 个线索（{open.size}/4），看看小熊怎么了
        </div>
      )}
      {showQuiz && (
        <div style={{ position:'absolute', left:0, right:0, bottom:0, top:'62%',
          background:'rgba(255,255,255,.96)', borderTop:'3px solid #3a2818',
          padding:'18px 24px', display:'flex', flexDirection:'column', alignItems:'center', gap:12,
          animation:'pop-in .4s cubic-bezier(.34,1.56,.64,1)', zIndex:6 }}>
          <div className="h2" style={{ fontSize:22, color:'#3a2818' }}>
            🌟 你猜小熊现在是什么心情？
          </div>
          <div className="tx-en" style={{ color:'#7a5a3a' }}>
            点一下答案，或对着麦克风说出来 🎙️
          </div>
          <div className="row" style={{ flexWrap:'wrap', gap:12, justifyContent:'center' }}>
            {QUIZ.map(q => {
              const sel = picked === q.id;
              const right = sel && q.id === 'sad';
              const wrong = sel && q.id !== 'sad';
              return (
                <button key={q.id} onClick={()=>pick(q.id)}
                  style={{ minWidth:130, padding:'12px 20px',
                    background: right?'#7FC97A':wrong?'#FFB6B6':'#FFFBF2',
                    color: right||wrong?'#fff':'#3a2818',
                    border:'3px solid #3a2818', borderRadius:18,
                    boxShadow:`0 5px 0 ${right?'#4a8a4a':wrong?'#a86060':'#3a2818'}`,
                    fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer',
                    display:'flex', flexDirection:'column', alignItems:'center', gap:2 }}>
                  <div style={{ fontSize:28 }}>{q.icon}</div>
                  {q.label}
                </button>
              );
            })}
            <button onClick={listening ? ()=>{ if(recRef.current) recRef.current._wantStop=true; try{recRef.current?.stop();}catch(_){}; setListening(false); } : startVoice}
              style={{ width:66, height:66, borderRadius:'50%',
                background: listening?'#FFB6B6':'#FFD24D',
                border:'3px solid #3a2818', cursor:'pointer',
                boxShadow:'0 5px 0 #3a2818', fontSize:28,
                animation: listening ? 'clue-pulse 1s infinite' : 'none' }}
              aria-label="语音回答">{listening?'🛑':'🎙️'}</button>
          </div>
          {(listening || voiceText) && (
            <div style={{ background:'#FFF6D9', border:'3px dashed #C9881C',
              borderRadius:14, padding:'10px 18px', fontSize:18,
              fontFamily:'var(--font-disp)', fontWeight:700, color:'#7A4F0F',
              maxWidth:720, textAlign:'center' }}>
              {listening && !voiceText && '🎙️ 聆听中… 请说话'}
              {voiceText && <span style={{ fontSize:22 }}>"{voiceText}"</span>}
            </div>
          )}
          {voiceErr && !listening && <div style={{ color:'#C44E4E', fontSize:14 }}>{voiceErr}</div>}
          {picked && picked !== 'sad' && (
            <div style={{ color:'#C44E4E', fontWeight:700, fontSize:15 }}>
              再看看线索，眼泪汪汪、低着头…是哪种心情呢？
            </div>
          )}
          {picked === 'sad' && (
            <div style={{ color:'#4a8a4a', fontWeight:800, fontSize:18 }}>
              🎉 答对啦！
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function FoxClueScene({ onClose, onSolved }) {
  const CLUES = [
    { id:'eye',   label:'眼睛弯弯的', icon:'👀' },
    { id:'mouth', label:'嘴巴上扬',   icon:'😄' },
    { id:'cheek', label:'脸圆鼓鼓的', icon:'🍑' },
    { id:'hand',  label:'手动来动去', icon:'🙌' },
  ];
  const [open, setOpen] = React.useState(new Set());
  const allOpen = open.size === CLUES.length;
  const positions = [{x:18,y:18},{x:18,y:52},{x:82,y:18},{x:82,y:52}];
  const QUIZ = [
    { id:'angry', label:'生气', icon:'😠' },
    { id:'happy', label:'高兴', icon:'😄' },
    { id:'sad',   label:'难过', icon:'😢' },
    { id:'fear',  label:'害怕', icon:'😨' },
  ];
  const [showQuiz, setShowQuiz] = React.useState(false);
  const [picked, setPicked] = React.useState(null);
  const [listening, setListening] = React.useState(false);
  const [voiceText, setVoiceText] = React.useState('');
  const [voiceErr, setVoiceErr] = React.useState('');
  const recRef = React.useRef(null);

  React.useEffect(() => {
    if (allOpen) {
      const id = setTimeout(()=>setShowQuiz(true), 700);
      return ()=>clearTimeout(id);
    }
  }, [allOpen]);

  const pick = (em) => {
    setPicked(em);
    try {
      const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      if (em === 'happy') {
        [523.25,659.25,783.99].forEach((f,i)=>{
          const o=ctx.createOscillator(), g=ctx.createGain();
          o.frequency.value=f; o.type='triangle'; o.connect(g); g.connect(ctx.destination);
          const t=ctx.currentTime+i*.12;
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
    if (em === 'happy') setTimeout(()=>onSolved && onSolved(), 1200);
  };

  const startVoice = async () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setVoiceErr('浏览器不支持语音，请用点选'); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio:true });
      stream.getTracks().forEach(tr=>tr.stop());
    } catch(e) { setVoiceErr('🎙 请允许使用麦克风'); return; }
    const r = new SR();
    r.lang='zh-CN'; r.interimResults=true; r.continuous=true;
    r.onstart=()=>{ setVoiceErr(''); setListening(true); };
    r.onresult=(e)=>{
      let text=window.RR_punctuate(e.results);
      setVoiceText(text);
      const tt=text.toLowerCase();
      if (/高兴|开心|快乐|happy/i.test(tt)) { pick('happy'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/生气|愤怒|angry/i.test(tt)) { pick('angry'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/难过|伤心|悲伤|sad/i.test(tt)) { pick('sad'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/害怕|恐惧|fear/i.test(tt)) { pick('fear'); try{r._wantStop=true;r.stop();}catch(_){} }
    };
    r.onerror=(e)=>{ setListening(false); setVoiceErr(e.error==='no-speech'?'🤫 没听到，再说一次？':''); };
    r.onend=()=>{ if(r._wantStop){ setListening(false); return; } try{ r.start(); }catch(_){ setListening(false); } };
    recRef.current = r;
    try { r.start(); } catch(_){ setListening(false); }
  };

  return (
    <div style={{ position:'fixed', inset:0, zIndex:400,
      background:'linear-gradient(180deg,#FFF3D8 0%,#FFE3A8 60%,#FFD080 100%)',
      overflow:'hidden' }}>
      <div style={{ position:'absolute', left:20, top:18, zIndex:5,
        background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
        padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800,
        color:'#3a2818', fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>🦊 找找小狐狸的情绪线索</div>
      <button onClick={onClose} aria-label="返回"
        style={{ position:'absolute', right:20, top:18, zIndex:5,
          width:54, height:54, background:'#fff', border:'3px solid #3a2818',
          borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div style={{ position:'absolute', left:'5%', right:'5%', top:90,
        bottom: showQuiz ? '38%' : '14%',
        display:'grid', placeItems:'center', transition:'bottom .4s ease' }}>
        <div style={{ position:'relative', width:'100%', height:'100%' }}>
          <img src={RES("assets/fox-happy.png")} alt="小狐狸"
            style={{ position:'absolute', left:'25%', top:'4%', width:'50%', height:'92%',
              objectFit:'contain', userSelect:'none', zIndex:1,
              filter:'drop-shadow(0 12px 20px rgba(200,120,40,.45))',
              animation:'bob 2.6s ease-in-out infinite' }}/>
          {CLUES.map((c, i) => {
            const opened = open.has(c.id);
            const p = positions[i];
            return (
              <button key={c.id} onClick={()=>{
                setOpen(s => new Set(s).add(c.id));
                try {
                  const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
                  const o=ctx.createOscillator(), g=ctx.createGain();
                  o.frequency.value=880; o.type='sine';
                  o.connect(g); g.connect(ctx.destination);
                  g.gain.setValueAtTime(.18,ctx.currentTime);
                  g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.18);
                  o.start(); o.stop(ctx.currentTime+.2);
                } catch(_){}
              }}
              aria-label={c.label}
              style={{
                position:'absolute', left:`${p.x}%`, top:`${p.y}%`,
                transform:'translate(-50%,-50%)',
                padding:'14px 22px', borderRadius:20,
                background: opened ? '#FFB347' : '#fff',
                color: opened ? '#fff' : '#3a2818',
                border:'3px solid #3a2818',
                boxShadow: opened ? '0 4px 0 #C9881C' : '0 4px 0 #3a2818',
                cursor:'pointer',
                fontFamily:'var(--font-disp)', fontWeight:900, fontSize:20,
                display:'flex', alignItems:'center', gap:10,
                animation: opened ? 'pop-in .4s' : `clue-pulse 1.6s ease-in-out ${i*.2}s infinite`,
                zIndex:4, minWidth:198, justifyContent:'center'
              }}>
                <span style={{ fontSize:24 }}>{opened ? c.icon : '❓'}</span>
                {opened ? c.label : '情绪线索'}
              </button>
            );
          })}
        </div>
      </div>
      {!allOpen && (
        <div style={{ position:'absolute', left:'50%', bottom:'3%', transform:'translateX(-50%)',
          background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:18,
          padding:'10px 22px', fontFamily:'var(--font-disp)', fontWeight:800,
          color:'#3a2818', fontSize:18, boxShadow:'0 4px 0 #3a2818',
          animation:'bob-x 2.2s ease-in-out infinite, rr-delay .35s ease .5s both' }}>
          🔎 点开 4 个线索（{open.size}/4），看看小狐狸怎么了
        </div>
      )}
      {showQuiz && (
        <div style={{ position:'absolute', left:0, right:0, bottom:0, top:'62%',
          background:'rgba(255,255,255,.96)', borderTop:'3px solid #3a2818',
          padding:'18px 24px', display:'flex', flexDirection:'column', alignItems:'center', gap:12,
          animation:'pop-in .4s cubic-bezier(.34,1.56,.64,1)', zIndex:6 }}>
          <div className="h2" style={{ fontSize:22, color:'#3a2818' }}>
            🌟 你猜小狐狸现在是什么心情？
          </div>
          <div className="tx-en" style={{ color:'#7a5a3a' }}>
            点一下答案，或对着麦克风说出来 🎙️
          </div>
          <div className="row" style={{ flexWrap:'wrap', gap:12, justifyContent:'center' }}>
            {QUIZ.map(q => {
              const sel = picked === q.id;
              const right = sel && q.id === 'happy';
              const wrong = sel && q.id !== 'happy';
              return (
                <button key={q.id} onClick={()=>pick(q.id)}
                  style={{ minWidth:130, padding:'12px 20px',
                    background: right?'#7FC97A':wrong?'#FFB6B6':'#FFFBF2',
                    color: right||wrong?'#fff':'#3a2818',
                    border:'3px solid #3a2818', borderRadius:18,
                    boxShadow:`0 5px 0 ${right?'#4a8a4a':wrong?'#a86060':'#3a2818'}`,
                    fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer',
                    display:'flex', flexDirection:'column', alignItems:'center', gap:2 }}>
                  <div style={{ fontSize:28 }}>{q.icon}</div>
                  {q.label}
                </button>
              );
            })}
            <button onClick={listening ? ()=>{ if(recRef.current) recRef.current._wantStop=true; try{recRef.current?.stop();}catch(_){}; setListening(false); } : startVoice}
              style={{ width:66, height:66, borderRadius:'50%',
                background: listening?'#FFB6B6':'#FFD24D',
                border:'3px solid #3a2818', cursor:'pointer',
                boxShadow:'0 5px 0 #3a2818', fontSize:28,
                animation: listening ? 'clue-pulse 1s infinite' : 'none' }}
              aria-label="语音回答">{listening?'🛑':'🎙️'}</button>
          </div>
          {(listening || voiceText) && (
            <div style={{ background:'#FFF6D9', border:'3px dashed #C9881C',
              borderRadius:14, padding:'10px 18px', fontSize:18,
              fontFamily:'var(--font-disp)', fontWeight:700, color:'#7A4F0F',
              maxWidth:720, textAlign:'center' }}>
              {listening && !voiceText && '🎙️ 聆听中… 请说话'}
              {voiceText && <span style={{ fontSize:22 }}>"{voiceText}"</span>}
            </div>
          )}
          {voiceErr && !listening && <div style={{ color:'#C44E4E', fontSize:14 }}>{voiceErr}</div>}
          {picked && picked !== 'happy' && (
            <div style={{ color:'#C44E4E', fontWeight:700, fontSize:15 }}>
              再看看线索，眼睛弯弯、嘴巴上扬…是哪种心情呢？
            </div>
          )}
          {picked === 'happy' && (
            <div style={{ color:'#4a8a4a', fontWeight:800, fontSize:18 }}>
              🎉 答对啦！
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function RabbitRoom({ onClose, onClue }) {
  const [lit, setLit] = React.useState(false);
  const [torchOn, setTorchOn] = React.useState(false);
  const [bright, setBright] = React.useState(0.4);   // 0..1 ambient brightness of dark areas
  const [dist, setDist] = React.useState(150);       // flashlight radius in px (distance)
  const [pos, setPos] = React.useState({ x: -999, y: -999 });
  const wrapRef = React.useRef(null);
  const onMove = (e) => {
    const r = wrapRef.current.getBoundingClientRect();
    const p = e.touches ? e.touches[0] : e;
    setPos({ x: p.clientX - r.left, y: p.clientY - r.top });
  };
  const moveOn = (!lit && torchOn);
  return (
    <div ref={wrapRef} onMouseMove={moveOn?onMove:undefined} onTouchMove={moveOn?onMove:undefined}
      style={{ position:'fixed', inset:0, zIndex:300, background:'#000', overflow:'hidden',
        cursor: moveOn ? 'none' : 'default' }}>
      {/* Lit image underneath */}
      <img src={RES('assets/rabbit-lit.png')} alt="兔子的家"
        style={{ position:'absolute', inset:0, width:'100%', height:'100%',
          objectFit:'cover', objectPosition:'center', userSelect:'none', filter:'brightness(0.98)' }}/>
      {/* Dark overlay; flashlight punches a hole when torch is on */}
      {!lit && (
        <img src={RES('assets/rabbit-dark.png')} alt=""
          style={{ position:'absolute', inset:0, width:'100%', height:'100%',
            objectFit:'cover', objectPosition:'center', userSelect:'none',
            opacity: 0.92,
            WebkitMaskImage: torchOn ? `radial-gradient(circle ${dist}px at ${pos.x}px ${pos.y}px, transparent 0, transparent ${dist*0.55}px, #000 ${dist}px)` : 'none',
            maskImage: torchOn ? `radial-gradient(circle ${dist}px at ${pos.x}px ${pos.y}px, transparent 0, transparent ${dist*0.55}px, #000 ${dist}px)` : 'none' }}/>
      )}
      {/* Flashlight glow ring */}
      {moveOn && pos.x > -100 && (
        <div style={{ position:'absolute', left:pos.x, top:pos.y, transform:'translate(-50%,-50%)',
          width:dist*2, height:dist*2, borderRadius:'50%', pointerEvents:'none', zIndex:3,
          background:`radial-gradient(circle, rgba(255,245,200,.32) 0%, transparent 60%)` }}/>
      )}
      {/* Title */}
      <div style={{ position:'absolute', left:20, top:18, zIndex:6, pointerEvents:'none',
        background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
        padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
        fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>🐰 小兔子的家</div>
      {/* Back */}
      <button onClick={onClose} aria-label="返回邻居街"
        style={{ position:'absolute', right:20, top:18, zIndex:6,
          width:54, height:54, background:'#fff', border:'3px solid #3a2818',
          borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      {/* Hint */}
      {!lit && (
        <div style={{ position:'absolute', left:'50%', bottom:'7%', transform:'translateX(-50%)', zIndex:6,
          background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:16,
          padding:'8px 18px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
          fontSize:16, boxShadow:'0 4px 0 #3a2818', pointerEvents:'none', textAlign:'center',
          animation:'bob-x 2.2s ease-in-out infinite, rr-delay .35s ease .5s both' }}>
          {torchOn ? '🔦 移动手电筒照照房间，拉滑块调亮度和远近～' : '🔦 小兔子躲进了衣柜里，打开手电筒帮它瞧瞧家里发生了什么吧！'}
        </div>
      )}
      {/* Flashlight switch + distance slider (bottom-right) */}
      {!lit && (
        <div style={{ position:'absolute', right:20, bottom:20, zIndex:7,
          background:'rgba(255,255,255,.94)', border:'3px solid #3a2818', borderRadius:16,
          padding:'12px 16px', boxShadow:'0 4px 0 #3a2818', display:'flex', flexDirection:'column', gap:10,
          fontFamily:'var(--font-disp)', minWidth:210 }}>
          <button onClick={()=>setTorchOn(v=>!v)}
            style={{ padding:'8px 14px', borderRadius:12, border:'3px solid #3a2818', cursor:'pointer',
              background: torchOn ? '#FFD24D' : '#fff', color:'#3a2818', fontWeight:800, fontSize:16,
              boxShadow:'0 3px 0 #3a2818' }}>
            🔦 手电筒：{torchOn ? '已打开' : '已关闭'}
          </button>
          <label style={{ fontSize:13, fontWeight:700, color:'#5a4020' }}>📏 距离
            <input type="range" min="110" max="1700" step="10" value={dist} disabled={!torchOn}
              onChange={e=>setDist(parseFloat(e.target.value))}
              style={{ width:'100%', accentColor:'#E0A52A', marginTop:2 }}/>
          </label>
        </div>
      )}
      {(lit || torchOn) && (
        <>
          {/* Rabbit in wardrobe — clickable to start fear learning */}
          <button onClick={onClue} aria-label="找到小兔子"
            style={{ position:'absolute', left:'80%', top:'56%', transform:'translate(-50%,-50%)',
              width:'12%', height:'34%', background:'transparent', border:'none', cursor:'pointer',
              borderRadius:'20%', zIndex:6 }}/>
          <div style={{ position:'absolute', left:'62%', top:'45%', transform:'translate(-50%,-50%)', zIndex:6,
            background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:16,
            padding:'8px 18px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
            fontSize:16, boxShadow:'0 4px 0 #3a2818', pointerEvents:'none',
            animation:'bob-center 2.2s ease-in-out infinite, rr-delay .35s ease .5s both', textAlign:'center' }}>
            🔎 点点躲在柜子里的小兔子
          </div>
        </>
      )}
    </div>
  );
}

function RabbitClueScene({ onClose, onSolved }) {
  const CLUES = [
    { id:'curl', label:'身体缩成小小一团',     icon:'🫨' },
    { id:'hug',  label:'紧紧抱着东西不放',     icon:'🧸' },
    { id:'eye',  label:'眼睛睁大，看来看去',   icon:'👀' },
    { id:'hide', label:'想躲在角落里不敢出来', icon:'🙈' },
  ];
  const [open, setOpen] = React.useState(new Set());
  const allOpen = open.size === CLUES.length;
  const positions = [{x:18,y:18},{x:18,y:52},{x:82,y:18},{x:82,y:52}];
  const QUIZ = [
    { id:'angry', label:'生气', icon:'😠' },
    { id:'happy', label:'高兴', icon:'😄' },
    { id:'sad',   label:'难过', icon:'😢' },
    { id:'fear',  label:'害怕', icon:'😨' },
  ];
  const [showQuiz, setShowQuiz] = React.useState(false);
  const [picked, setPicked] = React.useState(null);
  const [listening, setListening] = React.useState(false);
  const [voiceText, setVoiceText] = React.useState('');
  const [voiceErr, setVoiceErr] = React.useState('');
  const recRef = React.useRef(null);

  React.useEffect(() => {
    if (allOpen) { const id = setTimeout(()=>setShowQuiz(true), 700); return ()=>clearTimeout(id); }
  }, [allOpen]);

  const pick = (em) => {
    setPicked(em);
    try {
      const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      if (em === 'fear') {
        [523.25,659.25,783.99].forEach((f,i)=>{ const o=ctx.createOscillator(),g=ctx.createGain();
          o.frequency.value=f; o.type='triangle'; o.connect(g); g.connect(ctx.destination);
          const t=ctx.currentTime+i*.12; g.gain.setValueAtTime(.001,t);
          g.gain.exponentialRampToValueAtTime(.2,t+.02); g.gain.exponentialRampToValueAtTime(.001,t+.3);
          o.start(t); o.stop(t+.32); });
      } else {
        const o=ctx.createOscillator(),g=ctx.createGain(); o.frequency.value=180; o.type='sawtooth';
        o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.15,ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.35); o.start(); o.stop(ctx.currentTime+.4);
      }
    } catch(_){}
    if (em === 'fear') setTimeout(()=>onSolved && onSolved(), 1200);
  };

  const startVoice = async () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setVoiceErr('浏览器不支持语音，请用点选'); return; }
    try { const s = await navigator.mediaDevices.getUserMedia({ audio:true }); s.getTracks().forEach(tr=>tr.stop()); }
    catch(e) { setVoiceErr('🎙 请允许使用麦克风'); return; }
    const r = new SR(); r.lang='zh-CN'; r.interimResults=true; r.continuous=true;
    r.onstart=()=>{ setVoiceErr(''); setListening(true); };
    r.onresult=(e)=>{ let text=window.RR_punctuate(e.results); setVoiceText(text);
      const tt=text.toLowerCase();
      if (/害怕|恐惧|怕|fear/i.test(tt)) { pick('fear'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/生气|愤怒|angry/i.test(tt)) { pick('angry'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/高兴|开心|快乐|happy/i.test(tt)) { pick('happy'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/难过|伤心|悲伤|sad/i.test(tt)) { pick('sad'); try{r._wantStop=true;r.stop();}catch(_){} } };
    r.onerror=(e)=>{ setListening(false); setVoiceErr(e.error==='no-speech'?'🤫 没听到，再说一次？':''); };
    r.onend=()=>{ if(r._wantStop){ setListening(false); return; } try{ r.start(); }catch(_){ setListening(false); } }; recRef.current=r;
    try { r.start(); } catch(_){ setListening(false); }
  };

  return (
    <div style={{ position:'fixed', inset:0, zIndex:400,
      background:'linear-gradient(180deg,#E0D4F5 0%,#9D7AD9 60%,#6A4FA5 100%)', overflow:'hidden' }}>
      <div style={{ position:'absolute', left:20, top:18, zIndex:5,
        background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
        padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
        fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>🐰 找找小兔子的情绪线索</div>
      <button onClick={onClose} aria-label="返回"
        style={{ position:'absolute', right:20, top:18, zIndex:5,
          width:54, height:54, background:'#fff', border:'3px solid #3a2818',
          borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div style={{ position:'absolute', left:'5%', right:'5%', top:90,
        bottom: showQuiz ? '38%' : '14%', display:'grid', placeItems:'center', transition:'bottom .4s ease' }}>
        <div style={{ position:'relative', width:'100%', height:'100%' }}>
          <img src={RES("assets/rabbit-fear.png")} alt="小兔子"
            style={{ position:'absolute', left:'25%', top:'4%', width:'50%', height:'92%',
              objectFit:'contain', userSelect:'none', zIndex:1,
              filter:'drop-shadow(0 12px 20px rgba(80,50,140,.45))',
              animation:'bob 2.6s ease-in-out infinite' }}/>
          {CLUES.map((c, i) => {
            const opened = open.has(c.id); const p = positions[i];
            return (
              <button key={c.id} onClick={()=>{ setOpen(s => new Set(s).add(c.id));
                try { const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
                  const o=ctx.createOscillator(),g=ctx.createGain(); o.frequency.value=880; o.type='sine';
                  o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.18,ctx.currentTime);
                  g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.18); o.start(); o.stop(ctx.currentTime+.2);
                } catch(_){} }}
              aria-label={c.label}
              style={{ position:'absolute', left:`${p.x}%`, top:`${p.y}%`, transform:'translate(-50%,-50%)',
                padding:'14px 22px', borderRadius:20,
                background: opened ? '#9D7AD9' : '#fff', color: opened ? '#fff' : '#3a2818',
                border:'3px solid #3a2818', boxShadow: opened ? '0 4px 0 #6A4FA5' : '0 4px 0 #3a2818',
                cursor:'pointer', fontFamily:'var(--font-disp)', fontWeight:900, fontSize:17,
                display:'flex', alignItems:'center', gap:10,
                animation: opened ? 'pop-in .4s' : `clue-pulse 1.6s ease-in-out ${i*.2}s infinite`,
                zIndex:4, minWidth:210, justifyContent:'center' }}>
                <span style={{ fontSize:24 }}>{opened ? c.icon : '❓'}</span>
                {opened ? c.label : '情绪线索'}
              </button>
            );
          })}
        </div>
      </div>
      {!allOpen && (
        <div style={{ position:'absolute', left:'50%', bottom:'3%', transform:'translateX(-50%)',
          background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:18,
          padding:'10px 22px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
          fontSize:18, boxShadow:'0 4px 0 #3a2818', animation:'bob-x 2.2s ease-in-out infinite, rr-delay .35s ease .5s both' }}>
          🔎 点开 4 个线索（{open.size}/4），看看小兔子怎么了
        </div>
      )}
      {showQuiz && (
        <div style={{ position:'absolute', left:0, right:0, bottom:0, top:'62%',
          background:'rgba(255,255,255,.96)', borderTop:'3px solid #3a2818',
          padding:'18px 24px', display:'flex', flexDirection:'column', alignItems:'center', gap:12,
          animation:'pop-in .4s cubic-bezier(.34,1.56,.64,1)', zIndex:6 }}>
          <div className="h2" style={{ fontSize:22, color:'#3a2818' }}>🌟 你猜小兔子现在是什么心情？</div>
          <div className="tx-en" style={{ color:'#7a5a3a' }}>点一下答案，或对着麦克风说出来 🎙️</div>
          <div className="row" style={{ flexWrap:'wrap', gap:12, justifyContent:'center' }}>
            {QUIZ.map(q => { const sel=picked===q.id; const right=sel&&q.id==='fear'; const wrong=sel&&q.id!=='fear';
              return (
                <button key={q.id} onClick={()=>pick(q.id)}
                  style={{ minWidth:130, padding:'12px 20px',
                    background: right?'#7FC97A':wrong?'#FFB6B6':'#FFFBF2', color: right||wrong?'#fff':'#3a2818',
                    border:'3px solid #3a2818', borderRadius:18,
                    boxShadow:`0 5px 0 ${right?'#4a8a4a':wrong?'#a86060':'#3a2818'}`,
                    fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer',
                    display:'flex', flexDirection:'column', alignItems:'center', gap:2 }}>
                  <div style={{ fontSize:28 }}>{q.icon}</div>{q.label}
                </button>
              ); })}
            <button onClick={listening ? ()=>{ if(recRef.current) recRef.current._wantStop=true; try{recRef.current?.stop();}catch(_){}; setListening(false); } : startVoice}
              style={{ width:66, height:66, borderRadius:'50%', background: listening?'#FFB6B6':'#FFD24D',
                border:'3px solid #3a2818', cursor:'pointer', boxShadow:'0 5px 0 #3a2818', fontSize:28,
                animation: listening ? 'clue-pulse 1s infinite' : 'none' }} aria-label="语音回答">{listening?'🛑':'🎙️'}</button>
          </div>
          {(listening || voiceText) && (
            <div style={{ background:'#FFF6D9', border:'3px dashed #C9881C', borderRadius:14, padding:'10px 18px',
              fontSize:18, fontFamily:'var(--font-disp)', fontWeight:700, color:'#7A4F0F', maxWidth:720, textAlign:'center' }}>
              {listening && !voiceText && '🎙️ 聆听中… 请说话'}{voiceText && <span style={{ fontSize:22 }}>"{voiceText}"</span>}
            </div>
          )}
          {voiceErr && !listening && <div style={{ color:'#C44E4E', fontSize:14 }}>{voiceErr}</div>}
          {picked && picked !== 'fear' && (
            <div style={{ color:'#C44E4E', fontWeight:700, fontSize:15 }}>再看看线索，缩成一团、躲起来…是哪种心情呢？</div>
          )}
          {picked === 'fear' && <div style={{ color:'#4a8a4a', fontWeight:800, fontSize:18 }}>🎉 答对啦！</div>}
        </div>
      )}
    </div>
  );
}

function RabbitKnowledgeCard({ onContinue }) {
  const [step, setStep] = React.useState('ask');
  const [extra, setExtra] = React.useState('');
  return (
    <div style={{ position:'fixed', inset:0, zIndex:420,
      background:'linear-gradient(180deg,#E0D4F5 0%,#9D7AD9 100%)',
      padding:'24px 32px', display:'flex', flexDirection:'column', overflow:'hidden' }}>
      <button onClick={()=>onContinue('back')} aria-label="返回上一页"
        style={{ position:'absolute', right:20, top:20, zIndex:10, width:56, height:56, background:'#fff',
          border:'3px solid #3a2818', borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:24, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div style={{ alignSelf:'center', background:'#9D7AD9', border:'3px solid #3a2818',
        borderRadius:18, padding:'10px 28px', fontFamily:'var(--font-disp)',
        fontWeight:900, fontSize:28, color:'#fff', boxShadow:'0 5px 0 #6A4FA5' }}>情绪卡片：害怕 😨</div>
      <div style={{ display:'flex', gap:24, marginTop:18, flex:1, minHeight:0 }}>
        <div style={{ flex:'1 1 50%', background:'linear-gradient(160deg,#FFFBF2,#EADBF7)', borderRadius:22,
          border:'4px solid #6A4FA5', boxShadow:'0 6px 0 #6A4FA5', padding:20, position:'relative',
          display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
          <div style={{ position:'absolute', top:'7%', left:0, right:0, textAlign:'center',
            fontFamily:'var(--font-disp)', fontWeight:900, fontSize:24, color:'#6A4FA5' }}>💡 害怕的原因</div>
          <video src={RES("assets/rabbit-fear.mp4")} controls playsInline preload="metadata"
            style={{ width:'85%', maxHeight:'53%', objectFit:'contain', marginTop:'auto', marginBottom:'-5%', borderRadius:18,
              filter:'drop-shadow(0 10px 16px rgba(80,50,140,.35))' }}/>
          <div style={{ marginTop:'auto', background:'#fff', border:'3px solid #3a2818', borderRadius:22,
            padding:'14px 18px', maxWidth:'92%', fontFamily:'var(--font-hand)', fontSize:20.6, textAlign:'center',
            boxShadow:'0 4px 0 #3a2818', lineHeight:1.5 }}>
            🐰 停电后，床底下有双发亮的眼睛，墙上还有会动的黑影子，窗外也有东西晃来晃去！我担心房间里进了怪兽！
          </div>
        </div>
        <div style={{ flex:'1 1 50%', background:'linear-gradient(160deg,#EADBF7,#D6C2EE)', borderRadius:22,
          border:'4px solid #6A4FA5', boxShadow:'0 6px 0 #6A4FA5', padding:22,
          display:'flex', flexDirection:'column', overflow:'auto' }}>
          <div style={{ fontFamily:'var(--font-disp)', fontWeight:900, color:'#6A4FA5',
            fontSize:26, textAlign:'center', marginTop:8 }}>🌟 害怕的身体线索</div>
          <div style={{ display:'flex', alignItems:'center', gap:14, marginTop:'auto', marginBottom:'auto', marginLeft:'-8%' }}><img src={RES("assets/rabbit-fear.png")} alt="" style={{ width:'68%', maxHeight:343, objectFit:'contain' }}/><ul style={{ margin:0, padding:0, paddingLeft:18, marginLeft:'-15%', fontSize:21.3, lineHeight:1.9, color:'#3a2818', flex:1 }}>
            <li>身体缩成小小一团 🫨</li>
            <li>紧紧抱着东西不放 🧸</li>
            <li>眼睛睁大，看来看去 👀</li>
            <li>想躲在角落里不敢出来 🙈</li>
          </ul>
          </div>
          {step === 'ask' && (
            <div style={{ display:'flex', gap:12, flexWrap:'wrap', marginTop:'auto' }}>
              <button onClick={()=>onContinue('me-too')}
                style={{ flex:'1 1 40%', padding:16, background:'#7FC97A', color:'#fff', border:'3px solid #3a2818',
                  borderRadius:14, boxShadow:'0 4px 0 #4a8a4a', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
                🤝 我也有这种感觉
              </button>
              <button onClick={()=>setStep('otherInput')}
                style={{ flex:'1 1 40%', padding:16, background:'#FFB6E1', color:'#3a2818', border:'3px solid #3a2818',
                  borderRadius:14, boxShadow:'0 4px 0 #b87099', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
                💭 我有另一种感觉
              </button>
            </div>
          )}
          {step === 'otherInput' && (
            <div style={{ display:'flex', flexDirection:'column', gap:10, marginTop:20 }}>
              <VoiceTextArea value={extra} onChange={setExtra} placeholder="比如：我会想找妈妈、想开灯…"/>
              <button onClick={()=>{ setStep('thanks'); setTimeout(()=>onContinue('other', extra), 1500); }} disabled={!extra.trim()}
                style={{ padding:14, background:extra.trim()?'#9D7AD9':'#eee', color:'#fff', border:'3px solid #3a2818',
                  borderRadius:14, boxShadow:'0 4px 0 #6A4FA5', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18,
                  cursor:extra.trim()?'pointer':'not-allowed' }}>✨ 把我的感受告诉小兔子</button>
            </div>
          )}
          {step === 'thanks' && (
            <div className="pop-in" style={{ marginTop:18, padding:'18px 20px', background:'#EFF8E5',
              border:'3px solid #7FC97A', borderRadius:14, fontFamily:'var(--font-disp)', fontWeight:800,
              color:'#4a8a4a', fontSize:18, textAlign:'center', boxShadow:'0 4px 0 #4a8a4a' }}>
              🐰 谢谢您，小兔子听到了你的感受！
            </div>
          )}
        </div>
      </div>
    </div>);
}

function RabbitResponseQuiz({ onDone, onBack, onVisitOthers }) {
  const OPTIONS = [
    { id:'a', text:'这有什么好怕的，真胆小。' },
    { id:'b', text:'别怕，我陪着你，我们一起看看。', good:true },
    { id:'c', text:'你自己待着吧。' },
    { id:'d', text:'怕也没用啊。' },
  ];
  const [picked, setPicked] = React.useState(null);
  const correct = picked && OPTIONS.find(o=>o.id===picked).good;
  const pick = (id) => {
    setPicked(id); const good = OPTIONS.find(o=>o.id===id).good;
    try { const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      if (good) { [523.25,659.25,783.99].forEach((f,i)=>{ const o=ctx.createOscillator(),g=ctx.createGain();
        o.frequency.value=f; o.type='triangle'; o.connect(g); g.connect(ctx.destination); const t=ctx.currentTime+i*.12;
        g.gain.setValueAtTime(.001,t); g.gain.exponentialRampToValueAtTime(.2,t+.02); g.gain.exponentialRampToValueAtTime(.001,t+.3);
        o.start(t); o.stop(t+.32); }); }
      else { const o=ctx.createOscillator(),g=ctx.createGain(); o.frequency.value=180; o.type='sawtooth';
        o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.15,ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.35); o.start(); o.stop(ctx.currentTime+.4); }
    } catch(_){}
  };
  const BADGES = makeBadges('fear');
  return (
    <div style={{ position:'fixed', inset:0, zIndex:430,
      background:'linear-gradient(180deg,#EADBF7 0%, #D6C2EE 100%)',
      padding:'24px 28px', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'space-evenly', gap:8, overflow:'hidden' }}>
      <button onClick={onBack} aria-label="返回上一页"
        style={{ position:'absolute', right:20, top:20, zIndex:10, width:56, height:56, background:'#fff',
          border:'3px solid #3a2818', borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:24, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div className="h1" style={{ fontSize:24, color:'#6A4FA5', textAlign:'center' }}>💬 小兔子现在很害怕，你会对它说什么？</div>
      <img src={RES("assets/rabbit-fear.png")} alt="小兔子"
        style={{ height:'30vh', maxHeight:300, maxWidth:'60%', objectFit:'contain', filter:'drop-shadow(0 8px 16px rgba(80,50,140,.3))', animation:'bob 2.4s ease-in-out infinite' }}/>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, width:'min(720px,92vw)', marginTop:40 }}>
        {OPTIONS.map(o => { const sel=picked===o.id; const isC=sel&&o.good; const isW=sel&&!o.good;
          return (
            <button key={o.id} onClick={()=>pick(o.id)}
              style={{ padding:16, background: isC?'#7FC97A':isW?'#FFB6B6':'#FFFBF2', color: isC||isW?'#fff':'#3a2818',
                border:'3px solid #3a2818', borderRadius:18, boxShadow:`0 5px 0 ${isC?'#4a8a4a':isW?'#a86060':'#3a2818'}`,
                cursor:'pointer', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:20 }}>{o.text}</button>
          ); })}
      </div>
      {picked && !correct && (
        <div className="panel pop-in" style={{ maxWidth:520, textAlign:'center', background:'#FFFBF2', border:'3px dashed #C44E4E' }}>
          <div className="h3" style={{ color:'#C44E4E' }}>{window.RR_wrongFb(picked)}</div>
          <button className="btn ghost" style={{ marginTop:10 }} onClick={()=>setPicked(null)}>再想想</button>
        </div>
      )}
      {correct && (
        <div className="panel pop-in" style={{ width:'min(720px,92vw)', textAlign:'center', background:'#EFF8E5', border:'3px solid #7FC97A' }}>
          <div className="h2" style={{ color:'#4a8a4a' }}>🎉 真是温暖的小朋友！</div>
          <div style={{ marginTop:8, color:'#3a2818' }}>{(()=>{const g=BADGES.filter(b=>b.got).length;return g>=12?'太棒啦！12 种情绪你全都认识啦 🌈🎊':`你已经认识了 ${g}/12 种情绪，继续探索吧 🌈`;})()}</div>
          <div style={{ marginTop:14, display:'grid', gridTemplateColumns:'repeat(6, 1fr)', gap:8 }}>
            {BADGES.map(b => (
              <div key={b.id} style={{ background: b.got?'#FFD24D':'#fff', border:`3px solid ${b.got?'#C9881C':'#bbb'}`,
                borderRadius:14, padding:'8px 4px', fontFamily:'var(--font-disp)', fontWeight:800,
                color: b.got?'#7A4F0F':'#999', fontSize:13, opacity: b.got?1:.6,
                animation: b.got?'spot-pulse 1.6s ease-in-out infinite':'none',
                boxShadow: b.got?'0 3px 0 #C9881C':'0 3px 0 #bbb' }}>
                <BadgeIcon b={b}/>{b.label}{b.got?' ✓':''}
              </div>
            ))}
          </div>
          <div style={{ display:'flex', gap:10, marginTop:16, justifyContent:'center', flexWrap:'wrap' }}>
            <button onClick={onVisitOthers}
              style={{ padding:'14px 22px', background:'#FFB347', color:'#fff', border:'3px solid #3a2818',
                borderRadius:14, boxShadow:'0 4px 0 #C9881C', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
              🏘️ 去其他小动物家做客
            </button>
            <button onClick={onDone}
              style={{ padding:'14px 22px', background:'#7FC97A', color:'#fff', border:'3px solid #3a2818',
                borderRadius:14, boxShadow:'0 4px 0 #4a8a4a', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
              🚂 邀请解锁的小动物上车，前往下一站
            </button>
          </div>
        </div>
      )}
    </div>);
}

function HedgehogGiftRoom({ onClose, onClue }) {
  const [stage, setStage] = React.useState('gift'); // gift | flash | after
  const [pieces, setPieces] = React.useState([]);
  const openGift = () => {
    if (stage !== 'gift') return;
    const cols = ['#FF6F6F','#FFAE5A','#FFE26B','#7FC97A','#6FC6E6','#9D7AD9','#FFB6E1'];
    setPieces([...Array(70)].map((_,i)=>({ id:i, ang:(i/70)*Math.PI*2+Math.random()*.5,
      dist:240+Math.random()*300, color:cols[i%cols.length], delay:Math.random()*.2,
      rot:Math.random()*720-360, shape:Math.random()<.4?'circle':'rect' })));
    try { const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      const o=ctx.createOscillator(),g=ctx.createGain();
      o.frequency.setValueAtTime(523,ctx.currentTime); o.frequency.exponentialRampToValueAtTime(1568,ctx.currentTime+.4);
      o.type='triangle'; o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.2,ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.6); o.start(); o.stop(ctx.currentTime+.65);
      // Applause: many short noise claps over ~1.4s
      const clap = (t0, gain) => {
        const len = ctx.sampleRate * 0.05;
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i=0;i<len;i++){ const env=Math.pow(1-i/len,2.2); d[i]=(Math.random()*2-1)*env; }
        const src=ctx.createBufferSource(); src.buffer=buf;
        const bp=ctx.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=1600; bp.Q.value=.8;
        const gn=ctx.createGain(); gn.gain.value=gain;
        src.connect(bp); bp.connect(gn); gn.connect(ctx.destination); src.start(t0);
      };
      for (let i=0;i<26;i++){ clap(ctx.currentTime + .15 + Math.random()*1.3, .12 + Math.random()*.12); }
      // Cheer: bright rising "yay" chord
      [0,.18,.36].forEach((dt,k)=>{
        const oc=ctx.createOscillator(), gc=ctx.createGain();
        oc.type='triangle';
        const base=[392,494,587][k];
        oc.frequency.setValueAtTime(base*.8, ctx.currentTime+.2+dt);
        oc.frequency.exponentialRampToValueAtTime(base, ctx.currentTime+.45+dt);
        oc.connect(gc); gc.connect(ctx.destination);
        gc.gain.setValueAtTime(.001, ctx.currentTime+.2+dt);
        gc.gain.exponentialRampToValueAtTime(.16, ctx.currentTime+.32+dt);
        gc.gain.exponentialRampToValueAtTime(.001, ctx.currentTime+1.1+dt);
        oc.start(ctx.currentTime+.2+dt); oc.stop(ctx.currentTime+1.2+dt);
      });
    } catch(_){}
    setStage('flash');
    setTimeout(()=>setStage('after'), 900);
  };
  return (
    <div style={{ position:'fixed', inset:0, zIndex:300, background:'#000', overflow:'hidden' }}>
      <img src={RES(stage==='after'?'assets/home-hog-after.jpg':'assets/hedgehog-room.png')} alt="刺猬的家"
        style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover',
          objectPosition:'center', userSelect:'none', filter:'brightness(1.05)' }}/>
      {/* White flash */}
      {stage==='flash' && (
        <div style={{ position:'absolute', inset:0, background:'#fff', zIndex:8,
          animation:'gift-flash .9s ease-out forwards' }}/>
      )}
      {/* Confetti */}
      {stage!=='gift' && pieces.map(p=>(
        <span key={p.id} style={{ position:'absolute', left:'52%', top:'62%', transform:'translate(-50%,-50%)',
          width:p.shape==='rect'?14:12, height:p.shape==='rect'?8:12, background:p.color,
          borderRadius:p.shape==='circle'?'50%':2, opacity:0, zIndex:9, pointerEvents:'none',
          animation:`confetti-fly 1.5s cubic-bezier(.2,.7,.3,1) ${p.delay}s forwards`,
          '--cx':`${Math.cos(p.ang)*p.dist}px`, '--cy':`${Math.sin(p.ang)*p.dist}px`, '--cr':`${p.rot}deg` }}/>
      ))}
      <div style={{ position:'absolute', left:20, top:18, zIndex:10, pointerEvents:'none',
        background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
        padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
        fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>🦔 小刺猬的家</div>
      <button onClick={onClose} aria-label="返回邻居街"
        style={{ position:'absolute', right:20, top:18, zIndex:10, width:54, height:54, background:'#fff',
          border:'3px solid #3a2818', borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      {stage==='gift' && (
        <>
          <button onClick={openGift} aria-label="拆开礼盒"
            style={{ position:'absolute', left:'46%', top:'68%', transform:'translate(-50%,-50%)',
              width:'18%', height:'24%', background:'transparent', border:'none', cursor:'pointer',
              borderRadius:'14%', zIndex:7 }}/>
          <div style={{ position:'absolute', left:'62%', top:'42%', transform:'translate(-50%,-50%)', zIndex:7,
            background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:16,
            padding:'8px 18px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
            fontSize:16, boxShadow:'0 4px 0 #3a2818', pointerEvents:'none', animation:'bob-center 2.2s ease-in-out infinite, rr-delay .35s ease .5s both' }}>
            🎁 帮小刺猬拆开礼盒吧
          </div>
        </>
      )}
      {stage==='after' && (
        <>
          <button onClick={onClue} aria-label="点击小刺猬"
            style={{ position:'absolute', left:'33%', top:'52%', transform:'translate(-50%,-50%)',
              width:'16%', height:'46%', background:'transparent', border:'none', cursor:'pointer',
              borderRadius:'20%', zIndex:7 }}/>
          <div style={{ position:'absolute', left:'50%', top:'12%', transform:'translateX(-50%)', zIndex:7,
            background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:16,
            padding:'8px 18px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
            fontSize:16, boxShadow:'0 4px 0 #3a2818', pointerEvents:'none', animation:'bob-x 2.2s ease-in-out infinite, rr-delay .35s ease .5s both' }}>
            🔎 点点小刺猬，看看它怎么了
          </div>
        </>
      )}
    </div>
  );
}

function HedgehogClueScene({ onClose, onSolved }) {
  const CLUES = [
    { id:'eye',   label:'眼睛睁得圆圆的',   icon:'👀' },
    { id:'mouth', label:'嘴巴变成「O」',     icon:'😮' },
    { id:'still', label:'身体突然停住了',   icon:'🧍' },
    { id:'wow',   label:'忍不住发出「哇！」', icon:'❗' },
  ];
  const [open, setOpen] = React.useState(new Set());
  const allOpen = open.size === CLUES.length;
  const positions = [{x:18,y:18},{x:18,y:52},{x:82,y:18},{x:82,y:52}];
  const QUIZ = [
    { id:'surprise', label:'惊讶', icon:'😲' },
    { id:'nervous',  label:'紧张', icon:'😰' },
    { id:'fear',     label:'害怕', icon:'😨' },
    { id:'angry',    label:'生气', icon:'😠' },
  ];
  const [showQuiz, setShowQuiz] = React.useState(false);
  const [picked, setPicked] = React.useState(null);
  const [listening, setListening] = React.useState(false);
  const [voiceText, setVoiceText] = React.useState('');
  const [voiceErr, setVoiceErr] = React.useState('');
  const recRef = React.useRef(null);
  React.useEffect(() => { if (allOpen) { const id=setTimeout(()=>setShowQuiz(true),700); return ()=>clearTimeout(id); } }, [allOpen]);
  const pick = (em) => {
    setPicked(em);
    try { const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      if (em==='surprise') { [523.25,659.25,783.99].forEach((f,i)=>{ const o=ctx.createOscillator(),g=ctx.createGain();
        o.frequency.value=f; o.type='triangle'; o.connect(g); g.connect(ctx.destination); const t=ctx.currentTime+i*.12;
        g.gain.setValueAtTime(.001,t); g.gain.exponentialRampToValueAtTime(.2,t+.02); g.gain.exponentialRampToValueAtTime(.001,t+.3);
        o.start(t); o.stop(t+.32); }); }
      else { const o=ctx.createOscillator(),g=ctx.createGain(); o.frequency.value=180; o.type='sawtooth';
        o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.15,ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.35); o.start(); o.stop(ctx.currentTime+.4); }
    } catch(_){}
    if (em==='surprise') setTimeout(()=>onSolved && onSolved(), 1200);
  };
  const startVoice = async () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setVoiceErr('浏览器不支持语音，请用点选'); return; }
    try { const s = await navigator.mediaDevices.getUserMedia({ audio:true }); s.getTracks().forEach(tr=>tr.stop()); }
    catch(e) { setVoiceErr('🎙 请允许使用麦克风'); return; }
    const r = new SR(); r.lang='zh-CN'; r.interimResults=true; r.continuous=true;
    r.onstart=()=>{ setVoiceErr(''); setListening(true); };
    r.onresult=(e)=>{ let text=window.RR_punctuate(e.results); setVoiceText(text);
      const tt=text.toLowerCase();
      if (/惊讶|惊喜|哇|surprise/i.test(tt)) { pick('surprise'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/紧张|紧紧|nervous/i.test(tt)) { pick('nervous'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/害怕|恐惧|怕|fear/i.test(tt)) { pick('fear'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/生气|愤怒|angry/i.test(tt)) { pick('angry'); try{r._wantStop=true;r.stop();}catch(_){} } };
    r.onerror=(e)=>{ setListening(false); setVoiceErr(e.error==='no-speech'?'🤫 没听到，再说一次？':''); };
    r.onend=()=>{ if(r._wantStop){ setListening(false); return; } try{ r.start(); }catch(_){ setListening(false); } }; recRef.current=r;
    try { r.start(); } catch(_){ setListening(false); }
  };
  return (
    <div style={{ position:'fixed', inset:0, zIndex:400,
      background:'linear-gradient(180deg,#FFF6CC 0%,#FFD24D 60%,#E8A93C 100%)', overflow:'hidden' }}>
      <div style={{ position:'absolute', left:20, top:18, zIndex:5,
        background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
        padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
        fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>🦔 找找小刺猬的情绪线索</div>
      <button onClick={onClose} aria-label="返回"
        style={{ position:'absolute', right:20, top:18, zIndex:5, width:54, height:54, background:'#fff',
          border:'3px solid #3a2818', borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div style={{ position:'absolute', left:'5%', right:'5%', top:90, bottom: showQuiz ? '38%' : '14%',
        display:'grid', placeItems:'center', transition:'bottom .4s ease' }}>
        <div style={{ position:'relative', width:'100%', height:'100%' }}>
          <img src={RES("assets/hedgehog-surprised.png")} alt="小刺猬"
            style={{ position:'absolute', inset:0, margin:'auto',
              maxWidth:'40%', maxHeight:'88%', objectFit:'contain', zIndex:1, userSelect:'none',
              filter:'drop-shadow(0 12px 20px rgba(180,140,20,.4))',
              animation:'bob 2.6s ease-in-out infinite' }}/>
          {CLUES.map((c, i) => {
            const opened = open.has(c.id); const p = positions[i];
            return (
              <button key={c.id} onClick={()=>{ setOpen(s => new Set(s).add(c.id));
                try { const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
                  const o=ctx.createOscillator(),g=ctx.createGain(); o.frequency.value=880; o.type='sine';
                  o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.18,ctx.currentTime);
                  g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.18); o.start(); o.stop(ctx.currentTime+.2);
                } catch(_){} }}
              aria-label={c.label}
              style={{ position:'absolute', left:`${p.x}%`, top:`${p.y}%`, transform:'translate(-50%,-50%)',
                padding:'14px 22px', borderRadius:20, background: opened ? '#FFB347' : '#fff',
                color: opened ? '#fff' : '#3a2818', border:'3px solid #3a2818',
                boxShadow: opened ? '0 4px 0 #C9881C' : '0 4px 0 #3a2818', cursor:'pointer',
                fontFamily:'var(--font-disp)', fontWeight:900, fontSize:18, display:'flex', alignItems:'center', gap:10,
                animation: opened ? 'pop-in .4s' : `clue-pulse 1.6s ease-in-out ${i*.2}s infinite`,
                zIndex:4, minWidth:220, justifyContent:'center' }}>
                <span style={{ fontSize:24 }}>{opened ? c.icon : '❓'}</span>{opened ? c.label : '情绪线索'}
              </button>
            );
          })}
        </div>
      </div>
      {!allOpen && (
        <div style={{ position:'absolute', left:'50%', bottom:'3%', transform:'translateX(-50%)',
          background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:18,
          padding:'10px 22px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
          fontSize:18, boxShadow:'0 4px 0 #3a2818', animation:'bob-x 2.2s ease-in-out infinite, rr-delay .35s ease .5s both' }}>
          🔎 点开 4 个线索（{open.size}/4），看看小刺猬怎么了
        </div>
      )}
      {showQuiz && (
        <div style={{ position:'absolute', left:0, right:0, bottom:0, top:'62%',
          background:'rgba(255,255,255,.96)', borderTop:'3px solid #3a2818',
          padding:'18px 24px', display:'flex', flexDirection:'column', alignItems:'center', gap:12,
          animation:'pop-in .4s cubic-bezier(.34,1.56,.64,1)', zIndex:6 }}>
          <div className="h2" style={{ fontSize:22, color:'#3a2818' }}>🌟 你猜小刺猬现在是什么心情？</div>
          <div className="tx-en" style={{ color:'#7a5a3a' }}>点一下答案，或对着麦克风说出来 🎙️</div>
          <div className="row" style={{ flexWrap:'wrap', gap:12, justifyContent:'center' }}>
            {QUIZ.map(q => { const sel=picked===q.id; const right=sel&&q.id==='surprise'; const wrong=sel&&q.id!=='surprise';
              return (
                <button key={q.id} onClick={()=>pick(q.id)}
                  style={{ minWidth:130, padding:'12px 20px', background: right?'#7FC97A':wrong?'#FFB6B6':'#FFFBF2',
                    color: right||wrong?'#fff':'#3a2818', border:'3px solid #3a2818', borderRadius:18,
                    boxShadow:`0 5px 0 ${right?'#4a8a4a':wrong?'#a86060':'#3a2818'}`, fontFamily:'var(--font-disp)',
                    fontWeight:800, fontSize:18, cursor:'pointer', display:'flex', flexDirection:'column', alignItems:'center', gap:2 }}>
                  <div style={{ fontSize:28 }}>{q.icon}</div>{q.label}
                </button>
              ); })}
            <button onClick={listening ? ()=>{ if(recRef.current) recRef.current._wantStop=true; try{recRef.current?.stop();}catch(_){}; setListening(false); } : startVoice}
              style={{ width:66, height:66, borderRadius:'50%', background: listening?'#FFB6B6':'#FFD24D',
                border:'3px solid #3a2818', cursor:'pointer', boxShadow:'0 5px 0 #3a2818', fontSize:28,
                animation: listening ? 'clue-pulse 1s infinite' : 'none' }} aria-label="语音回答">{listening?'🛑':'🎙️'}</button>
          </div>
          {(listening || voiceText) && (
            <div style={{ background:'#FFF6D9', border:'3px dashed #C9881C', borderRadius:14, padding:'10px 18px',
              fontSize:18, fontFamily:'var(--font-disp)', fontWeight:700, color:'#7A4F0F', maxWidth:720, textAlign:'center' }}>
              {listening && !voiceText && '🎙️ 聆听中… 请说话'}{voiceText && <span style={{ fontSize:22 }}>"{voiceText}"</span>}
            </div>
          )}
          {voiceErr && !listening && <div style={{ color:'#C44E4E', fontSize:14 }}>{voiceErr}</div>}
          {picked && picked !== 'surprise' && (
            <div style={{ color:'#C44E4E', fontWeight:700, fontSize:15 }}>再看看线索，眼睛圆圆、嘴巴变 O…是哪种心情呢？</div>
          )}
          {picked === 'surprise' && <div style={{ color:'#4a8a4a', fontWeight:800, fontSize:18 }}>🎉 答对啦！</div>}
        </div>
      )}
    </div>
  );
}

function HedgehogKnowledgeCard({ onContinue }) {
  const [step, setStep] = React.useState('ask');
  const [extra, setExtra] = React.useState('');
  return (
    <div style={{ position:'fixed', inset:0, zIndex:420,
      background:'linear-gradient(180deg,#FFF6CC 0%,#FFD24D 100%)',
      padding:'24px 32px', display:'flex', flexDirection:'column', overflow:'hidden' }}>
      <button onClick={()=>onContinue('back')} aria-label="返回上一页"
        style={{ position:'absolute', right:20, top:20, zIndex:10, width:56, height:56, background:'#fff',
          border:'3px solid #3a2818', borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:24, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div style={{ alignSelf:'center', background:'#FFB347', border:'3px solid #3a2818',
        borderRadius:18, padding:'10px 28px', fontFamily:'var(--font-disp)', fontWeight:900, fontSize:28,
        color:'#fff', boxShadow:'0 5px 0 #C9881C' }}>情绪卡片：惊讶 😲</div>
      <div style={{ display:'flex', gap:24, marginTop:18, flex:1, minHeight:0 }}>
        <div style={{ flex:'1 1 50%', background:'linear-gradient(160deg,#FFFBF2,#FFEFC2)', borderRadius:22,
          border:'4px solid #C9881C', boxShadow:'0 6px 0 #C9881C', padding:20, position:'relative',
          display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
          <div style={{ position:'absolute', top:'7%', left:0, right:0, textAlign:'center',
            fontFamily:'var(--font-disp)', fontWeight:900, fontSize:24, color:'#C9881C' }}>💡 惊讶的原因</div>
          <video src={RES("assets/hedgehog-surprised.mp4")} controls playsInline preload="metadata"
            style={{ width:'85%', maxHeight:'53%', objectFit:'contain', marginTop:'auto', marginBottom:'-5%', borderRadius:18,
              filter:'drop-shadow(0 10px 16px rgba(200,150,40,.35))' }}/>
          <div style={{ marginTop:'auto', background:'#fff', border:'3px solid #3a2818', borderRadius:22,
            padding:'14px 18px', maxWidth:'92%', fontFamily:'var(--font-hand)', fontSize:20.6, textAlign:'center',
            boxShadow:'0 4px 0 #3a2818', lineHeight:1.5 }}>
            🦔 天哪！"最杰出指挥家"是我吗？真的是送给我的？我还以为大家都没有发现我呢！
          </div>
        </div>
        <div style={{ flex:'1 1 50%', background:'linear-gradient(160deg,#FFEFC2,#FFE099)', borderRadius:22,
          border:'4px solid #C9881C', boxShadow:'0 6px 0 #C9881C', padding:22,
          display:'flex', flexDirection:'column', overflow:'auto' }}>
          <div style={{ fontFamily:'var(--font-disp)', fontWeight:900, color:'#C9881C',
            fontSize:26, textAlign:'center', marginTop:8 }}>🌟 惊讶的身体线索</div>
          <div style={{ display:'flex', alignItems:'center', gap:14, marginTop:'auto', marginBottom:'auto' }}><img src={RES("assets/hedgehog-surprised.png")} alt="" style={{ width:'66%', maxHeight:328, objectFit:'contain', marginLeft:'-7%' }}/><ul style={{ margin:0, padding:0, paddingLeft:18, marginLeft:'-17%', fontSize:21.3, lineHeight:1.9, color:'#3a2818', flex:1 }}>
            <li>眼睛睁得圆圆的 👀</li>
            <li>嘴巴变成「O」😮</li>
            <li>身体突然停住了 🧍</li>
            <li>忍不住发出「哇！」❗</li>
          </ul>
          </div>
          {step === 'ask' && (
            <div style={{ display:'flex', gap:12, flexWrap:'wrap', marginTop:'auto' }}>
              <button onClick={()=>onContinue('me-too')}
                style={{ flex:'1 1 40%', padding:16, background:'#7FC97A', color:'#fff', border:'3px solid #3a2818',
                  borderRadius:14, boxShadow:'0 4px 0 #4a8a4a', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
                🤝 我也有这种感觉
              </button>
              <button onClick={()=>setStep('otherInput')}
                style={{ flex:'1 1 40%', padding:16, background:'#FFB6E1', color:'#3a2818', border:'3px solid #3a2818',
                  borderRadius:14, boxShadow:'0 4px 0 #b87099', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
                💭 我有另一种感觉
              </button>
            </div>
          )}
          {step === 'otherInput' && (
            <div style={{ display:'flex', flexDirection:'column', gap:10, marginTop:20 }}>
              <VoiceTextArea value={extra} onChange={setExtra} placeholder="比如：我会跳起来、想大叫…"/>
              <button onClick={()=>{ setStep('thanks'); setTimeout(()=>onContinue('other', extra), 1500); }} disabled={!extra.trim()}
                style={{ padding:14, background:extra.trim()?'#FFB347':'#eee', color:'#fff', border:'3px solid #3a2818',
                  borderRadius:14, boxShadow:'0 4px 0 #C9881C', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18,
                  cursor:extra.trim()?'pointer':'not-allowed' }}>✨ 把我的感受告诉小刺猬</button>
            </div>
          )}
          {step === 'thanks' && (
            <div className="pop-in" style={{ marginTop:18, padding:'18px 20px', background:'#EFF8E5',
              border:'3px solid #7FC97A', borderRadius:14, fontFamily:'var(--font-disp)', fontWeight:800,
              color:'#4a8a4a', fontSize:18, textAlign:'center', boxShadow:'0 4px 0 #4a8a4a' }}>
              🦔 谢谢您，小刺猬听到了你的感受！
            </div>
          )}
        </div>
      </div>
    </div>);
}

function HedgehogResponseQuiz({ onDone, onBack, onVisitOthers }) {
  const OPTIONS = [
    { id:'a', text:'有什么好惊讶的。' },
    { id:'b', text:'哇，恭喜你！你真的很棒！', good:true },
    { id:'c', text:'这没什么了不起。' },
    { id:'d', text:'别大惊小怪了。' },
  ];
  const [picked, setPicked] = React.useState(null);
  const correct = picked && OPTIONS.find(o=>o.id===picked).good;
  const pick = (id) => {
    setPicked(id); const good = OPTIONS.find(o=>o.id===id).good;
    try { const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      if (good) { [523.25,659.25,783.99].forEach((f,i)=>{ const o=ctx.createOscillator(),g=ctx.createGain();
        o.frequency.value=f; o.type='triangle'; o.connect(g); g.connect(ctx.destination); const t=ctx.currentTime+i*.12;
        g.gain.setValueAtTime(.001,t); g.gain.exponentialRampToValueAtTime(.2,t+.02); g.gain.exponentialRampToValueAtTime(.001,t+.3);
        o.start(t); o.stop(t+.32); }); }
      else { const o=ctx.createOscillator(),g=ctx.createGain(); o.frequency.value=180; o.type='sawtooth';
        o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.15,ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.35); o.start(); o.stop(ctx.currentTime+.4); }
    } catch(_){}
  };
  const BADGES = makeBadges('surprise');
  return (
    <div style={{ position:'fixed', inset:0, zIndex:430,
      background:'linear-gradient(180deg,#FFEFC2 0%, #FFE099 100%)',
      padding:'24px 28px', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'space-evenly', gap:8, overflow:'hidden' }}>
      <button onClick={onBack} aria-label="返回上一页"
        style={{ position:'absolute', right:20, top:20, zIndex:10, width:56, height:56, background:'#fff',
          border:'3px solid #3a2818', borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:24, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div className="h1" style={{ fontSize:24, color:'#C9881C', textAlign:'center' }}>💬 小刺猬很惊讶，你会对它说什么？</div>
      <img src={RES("assets/hedgehog-surprised.png")} alt="小刺猬" style={{ height:'30vh', maxHeight:340, maxWidth:'80%', objectFit:'contain', objectFit:'contain', animation:'bob 2.4s ease-in-out infinite' }}/>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, width:'min(720px,92vw)', marginTop:30 }}>
        {OPTIONS.map(o => { const sel=picked===o.id; const isC=sel&&o.good; const isW=sel&&!o.good;
          return (
            <button key={o.id} onClick={()=>pick(o.id)}
              style={{ padding:16, background: isC?'#7FC97A':isW?'#FFB6B6':'#FFFBF2', color: isC||isW?'#fff':'#3a2818',
                border:'3px solid #3a2818', borderRadius:18, boxShadow:`0 5px 0 ${isC?'#4a8a4a':isW?'#a86060':'#3a2818'}`,
                cursor:'pointer', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:20 }}>{o.text}</button>
          ); })}
      </div>
      {picked && !correct && (
        <div className="panel pop-in" style={{ maxWidth:520, textAlign:'center', background:'#FFFBF2', border:'3px dashed #C44E4E' }}>
          <div className="h3" style={{ color:'#C44E4E' }}>{window.RR_wrongFb(picked)}</div>
          <button className="btn ghost" style={{ marginTop:10 }} onClick={()=>setPicked(null)}>再想想</button>
        </div>
      )}
      {correct && (
        <div className="panel pop-in" style={{ width:'min(720px,92vw)', textAlign:'center', background:'#EFF8E5', border:'3px solid #7FC97A' }}>
          <div className="h2" style={{ color:'#4a8a4a' }}>🎉 真是温暖的小朋友！</div>
          <div style={{ marginTop:8, color:'#3a2818' }}>{(()=>{const g=BADGES.filter(b=>b.got).length;return g>=12?'太棒啦！12 种情绪你全都认识啦 🌈🎊':`你已经认识了 ${g}/12 种情绪，继续探索吧 🌈`;})()}</div>
          <div style={{ marginTop:14, display:'grid', gridTemplateColumns:'repeat(6, 1fr)', gap:8 }}>
            {BADGES.map(b => (
              <div key={b.id} style={{ background: b.got?'#FFD24D':'#fff', border:`3px solid ${b.got?'#C9881C':'#bbb'}`,
                borderRadius:14, padding:'8px 4px', fontFamily:'var(--font-disp)', fontWeight:800,
                color: b.got?'#7A4F0F':'#999', fontSize:13, opacity: b.got?1:.6,
                animation: b.got?'spot-pulse 1.6s ease-in-out infinite':'none',
                boxShadow: b.got?'0 3px 0 #C9881C':'0 3px 0 #bbb' }}>
                <BadgeIcon b={b}/>{b.label}{b.got?' ✓':''}
              </div>
            ))}
          </div>
          <div style={{ display:'flex', gap:10, marginTop:16, justifyContent:'center', flexWrap:'wrap' }}>
            <button onClick={onVisitOthers}
              style={{ padding:'14px 22px', background:'#FFB347', color:'#fff', border:'3px solid #3a2818',
                borderRadius:14, boxShadow:'0 4px 0 #C9881C', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
              🏘️ 去其他小动物家做客
            </button>
            <button onClick={onDone}
              style={{ padding:'14px 22px', background:'#7FC97A', color:'#fff', border:'3px solid #3a2818',
                borderRadius:14, boxShadow:'0 4px 0 #4a8a4a', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
              🚂 邀请解锁的小动物上车，前往下一站
            </button>
          </div>
        </div>
      )}
    </div>);
}

function SquirrelRoom({ onClose, onClue }) {
  const [stage, setStage] = React.useState('room'); // room | puzzle | after
  // 4-piece drag puzzle (2x2). tray holds unplaced piece ids (shuffled); placed[slot]=pieceId|null
  const [tray, setTray] = React.useState(()=>{
    let a=[0,1,2,3];
    do { a = a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]); }
    while (a.every((v,i)=>v===i));
    return a;
  });
  const [placed, setPlaced] = React.useState([null,null,null,null]);
  const [drag, setDrag] = React.useState(null);
  const [wrong, setWrong] = React.useState(null);
  const solved = placed.every((v,i)=>v===i);

  const ding = (freq) => { try { const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
    const o=ctx.createOscillator(),g=ctx.createGain(); o.frequency.value=freq; o.type='sine';
    o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.16,ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.16); o.start(); o.stop(ctx.currentTime+.18); } catch(_){} };

  const dropOnBoard = () => {
    if (drag === null) return;
    // auto-snap dragged piece into its own correct slot
    const np=[...placed]; np[drag]=drag; setPlaced(np);
    setTray(tray.filter(p=>p!==drag));
    ding(880);
    setDrag(null);
  };

  React.useEffect(()=>{ if (solved && stage==='puzzle') {
    try { const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      [523,659,784,1047].forEach((f,i)=>{ const o=ctx.createOscillator(),g=ctx.createGain();
        o.frequency.value=f; o.type='triangle'; o.connect(g); g.connect(ctx.destination); const t=ctx.currentTime+i*.1;
        g.gain.setValueAtTime(.001,t); g.gain.exponentialRampToValueAtTime(.2,t+.02); g.gain.exponentialRampToValueAtTime(.001,t+.3);
        o.start(t); o.stop(t+.32); }); } catch(_){}
  } }, [solved, stage]);

  const pieceBg = (id) => {
    const col = id % 2, row = Math.floor(id / 2);
    return { backgroundImage:`url(${RES('assets/music-sheet.png')})`,
      backgroundSize:'300px 200px', backgroundPosition:`-${col*150}px -${row*100}px`, backgroundRepeat:'no-repeat' };
  };

  return (
    <div style={{ position:'fixed', inset:0, zIndex:300, background:'#000', overflow:'hidden' }}>
      <img src={RES(stage==='after'?'assets/home-squirrel-after.jpg':'assets/squirrel-room.png')} alt="松鼠的家"
        style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover',
          objectPosition:'center', userSelect:'none' }}/>
      <div style={{ position:'absolute', left:20, top:18, zIndex:10, pointerEvents:'none',
        background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
        padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
        fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>🐿️ 小松鼠的家</div>
      <button onClick={onClose} aria-label="返回邻居街"
        style={{ position:'absolute', right:20, top:18, zIndex:10, width:54, height:54, background:'#fff',
          border:'3px solid #3a2818', borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>

      {stage==='room' && (
        <>
          <button onClick={()=>setStage('puzzle')} aria-label="散落的乐谱"
            style={{ position:'absolute', left:'46%', top:'80%', transform:'translate(-50%,-50%)',
              width:'20%', height:'14%', background:'transparent', border:'none', cursor:'pointer',
              borderRadius:'14%', zIndex:7 }}/>
          <div style={{ position:'absolute', left:'50%', top:'12%', transform:'translateX(-50%)', zIndex:7,
            background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:16,
            padding:'8px 18px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
            fontSize:16, boxShadow:'0 4px 0 #3a2818', pointerEvents:'none', animation:'bob 2.2s ease-in-out infinite' }}>
            🎼 点点地上被吹碎的乐谱，帮小松鼠拼好吧
          </div>
        </>
      )}

      {stage==='puzzle' && (
        <div style={{ position:'absolute', inset:0, zIndex:12,
          background:'rgba(60,40,20,.72)', backdropFilter:'blur(2px)',
          display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:18 }}>
          <div style={{ background:'#fff', border:'3px solid #8b5a1f', borderRadius:16, padding:'8px 20px',
            fontFamily:'var(--font-disp)', fontWeight:800, color:'#7A4F0F', fontSize:18, boxShadow:'0 4px 0 #8b5a1f' }}>
            🧩 把下面的乐谱碎片拖到板子上，会自动拼好哦（{solved?'完成！':'拖一拖'}）
          </div>
          {/* Target board — drop anywhere; faint full picture as guide */}
          <div onDragOver={(e)=>e.preventDefault()} onDrop={()=>dropOnBoard()}
            onTouchEnd={()=>{ if (drag!==null) dropOnBoard(); }}
            style={{ position:'relative', width:304, height:204, borderRadius:12,
              border:'4px solid #8b5a1f', background:'#C9A86A', padding:2,
              boxShadow: drag!==null ? '0 0 0 5px rgba(255,210,77,.6)' : 'none' }}>
            {/* faint full picture */}
            <img src={RES('assets/music-sheet.png')} alt="" aria-hidden
              style={{ position:'absolute', left:2, top:2, width:300, height:200, opacity:.28,
                borderRadius:8, pointerEvents:'none' }}/>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(2, 150px)', gridTemplateRows:'repeat(2, 100px)', gap:0 }}>
              {[0,1,2,3].map(slot => (
                <div key={slot} style={{ width:150, height:100, position:'relative',
                  ...(placed[slot]!==null ? pieceBg(placed[slot]) : {}) }}/>
              ))}
            </div>
          </div>
          {/* Tray of draggable pieces */}
          <div style={{ display:'flex', gap:10, padding:'10px 16px', background:'rgba(255,255,255,.85)',
            borderRadius:14, border:'3px solid #8b5a1f', minHeight:80, alignItems:'center' }}>
            {tray.length===0 && <span style={{ color:'#7A4F0F', fontWeight:800 }}>🎵 全部拼好啦！</span>}
            {tray.map(id => (
              <div key={id} draggable
                onDragStart={()=>setDrag(id)} onDragEnd={()=>setDrag(null)}
                onTouchStart={()=>setDrag(id)}
                style={{ width:108, height:72, borderRadius:6, cursor:'grab',
                  border: drag===id ? '3px solid #FFD24D' : '2px solid #8b5a1f',
                  boxShadow: drag===id ? '0 0 12px #FFD24D' : '0 2px 0 #8b5a1f',
                  backgroundImage:`url(${RES('assets/music-sheet.png')})`,
                  backgroundSize:'216px 144px',
                  backgroundPosition:`-${(id%2)*108}px -${Math.floor(id/2)*72}px` }}/>
            ))}
          </div>
          {solved && (
            <button onClick={()=>setStage('after')}
              style={{ padding:'12px 26px', background:'#7FC97A', color:'#fff', border:'3px solid #3a2818',
                borderRadius:16, boxShadow:'0 4px 0 #4a8a4a', fontFamily:'var(--font-disp)', fontWeight:800,
                fontSize:18, cursor:'pointer', animation:'bob 2s ease-in-out infinite' }}>
              🎵 把拼好的乐谱递给小松鼠
            </button>
          )}
        </div>
      )}

      {stage==='after' && (
        <>
          <button onClick={onClue} aria-label="点击小松鼠"
            style={{ position:'absolute', left:'52%', top:'56%', transform:'translate(-50%,-50%)',
              width:'16%', height:'40%', background:'transparent', border:'none', cursor:'pointer',
              borderRadius:'20%', zIndex:7 }}/>
          <div style={{ position:'absolute', left:'50%', top:'12%', transform:'translateX(-50%)', zIndex:7,
            background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:16,
            padding:'8px 18px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
            fontSize:16, boxShadow:'0 4px 0 #3a2818', pointerEvents:'none', animation:'bob 2.2s ease-in-out infinite' }}>
            🔎 点点低着头的小松鼠
          </div>
        </>
      )}
    </div>
  );
}

function SquirrelClueScene({ onClose, onSolved }) {
  const CLUES = [
    { id:'head', label:'低着头，不敢看别人',       icon:'😔' },
    { id:'hug',  label:'两只手紧紧抱着自己',       icon:'🫂' },
    { id:'eye',  label:'眼睛湿湿的，嘴角下垂',     icon:'🥺' },
    { id:'soft', label:'想解释，却只能小小声说话', icon:'💬' },
  ];
  const [open, setOpen] = React.useState(new Set());
  const allOpen = open.size === CLUES.length;
  const positions = [{x:18,y:18},{x:18,y:52},{x:82,y:18},{x:82,y:52}];
  const QUIZ = [
    { id:'grievance', label:'委屈', icon:'🥺' },
    { id:'sad',       label:'难过', icon:'😢' },
    { id:'angry',     label:'生气', icon:'😠' },
    { id:'happy',     label:'高兴', icon:'😄' },
  ];
  const [showQuiz, setShowQuiz] = React.useState(false);
  const [picked, setPicked] = React.useState(null);
  const [listening, setListening] = React.useState(false);
  const [voiceText, setVoiceText] = React.useState('');
  const [voiceErr, setVoiceErr] = React.useState('');
  const recRef = React.useRef(null);
  React.useEffect(() => { if (allOpen) { const id=setTimeout(()=>setShowQuiz(true),700); return ()=>clearTimeout(id); } }, [allOpen]);
  const pick = (em) => {
    setPicked(em);
    try { const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      if (em==='grievance') { [523.25,659.25,783.99].forEach((f,i)=>{ const o=ctx.createOscillator(),g=ctx.createGain();
        o.frequency.value=f; o.type='triangle'; o.connect(g); g.connect(ctx.destination); const t=ctx.currentTime+i*.12;
        g.gain.setValueAtTime(.001,t); g.gain.exponentialRampToValueAtTime(.2,t+.02); g.gain.exponentialRampToValueAtTime(.001,t+.3);
        o.start(t); o.stop(t+.32); }); }
      else { const o=ctx.createOscillator(),g=ctx.createGain(); o.frequency.value=180; o.type='sawtooth';
        o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.15,ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.35); o.start(); o.stop(ctx.currentTime+.4); }
    } catch(_){}
    if (em==='grievance') setTimeout(()=>onSolved && onSolved(), 1200);
  };
  const startVoice = async () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setVoiceErr('浏览器不支持语音，请用点选'); return; }
    try { const s = await navigator.mediaDevices.getUserMedia({ audio:true }); s.getTracks().forEach(tr=>tr.stop()); }
    catch(e) { setVoiceErr('🎙 请允许使用麦克风'); return; }
    const r = new SR(); r.lang='zh-CN'; r.interimResults=true; r.continuous=true;
    r.onstart=()=>{ setVoiceErr(''); setListening(true); };
    r.onresult=(e)=>{ let text=window.RR_punctuate(e.results); setVoiceText(text);
      const tt=text.toLowerCase();
      if (/委屈|冤枉/i.test(tt)) { pick('grievance'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/难过|伤心|悲伤|sad/i.test(tt)) { pick('sad'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/生气|愤怒|angry/i.test(tt)) { pick('angry'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/高兴|开心|快乐|happy/i.test(tt)) { pick('happy'); try{r._wantStop=true;r.stop();}catch(_){} } };
    r.onerror=(e)=>{ setListening(false); setVoiceErr(e.error==='no-speech'?'🤫 没听到，再说一次？':''); };
    r.onend=()=>{ if(r._wantStop){ setListening(false); return; } try{ r.start(); }catch(_){ setListening(false); } }; recRef.current=r;
    try { r.start(); } catch(_){ setListening(false); }
  };
  return (
    <div style={{ position:'fixed', inset:0, zIndex:400,
      background:'linear-gradient(180deg,#F2E6F2 0%,#D8B4D8 60%,#B88AB0 100%)', overflow:'hidden' }}>
      <div style={{ position:'absolute', left:20, top:18, zIndex:5,
        background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
        padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
        fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>🐿️ 找找小松鼠的情绪线索</div>
      <button onClick={onClose} aria-label="返回"
        style={{ position:'absolute', right:20, top:18, zIndex:5, width:54, height:54, background:'#fff',
          border:'3px solid #3a2818', borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div style={{ position:'absolute', left:'5%', right:'5%', top:90, bottom: showQuiz ? '38%' : '14%',
        display:'grid', placeItems:'center', transition:'bottom .4s ease' }}>
        <div style={{ position:'relative', width:'100%', height:'100%' }}>
          <img src={RES("assets/squirrel-grievance.png")} alt="小松鼠"
            style={{ position:'absolute', inset:0, margin:'auto', maxWidth:'40%', maxHeight:'88%',
              objectFit:'contain', zIndex:1, userSelect:'none',
              filter:'drop-shadow(0 12px 20px rgba(140,90,130,.4))', animation:'bob 2.6s ease-in-out infinite' }}/>
          {CLUES.map((c, i) => {
            const opened = open.has(c.id); const p = positions[i];
            return (
              <button key={c.id} onClick={()=>{ setOpen(s => new Set(s).add(c.id));
                try { const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
                  const o=ctx.createOscillator(),g=ctx.createGain(); o.frequency.value=880; o.type='sine';
                  o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.18,ctx.currentTime);
                  g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.18); o.start(); o.stop(ctx.currentTime+.2);
                } catch(_){} }}
              aria-label={c.label}
              style={{ position:'absolute', left:`${p.x}%`, top:`${p.y}%`, transform:'translate(-50%,-50%)',
                padding:'14px 22px', borderRadius:20, background: opened ? '#C99CB5' : '#fff',
                color: opened ? '#fff' : '#3a2818', border:'3px solid #3a2818',
                boxShadow: opened ? '0 4px 0 #9E6B85' : '0 4px 0 #3a2818', cursor:'pointer',
                fontFamily:'var(--font-disp)', fontWeight:900, fontSize:17, display:'flex', alignItems:'center', gap:10,
                animation: opened ? 'pop-in .4s' : `clue-pulse 1.6s ease-in-out ${i*.2}s infinite`,
                zIndex:4, minWidth:242, justifyContent:'center' }}>
                <span style={{ fontSize:24 }}>{opened ? c.icon : '❓'}</span>{opened ? c.label : '情绪线索'}
              </button>
            );
          })}
        </div>
      </div>
      {!allOpen && (
        <div style={{ position:'absolute', left:'50%', bottom:'3%', transform:'translateX(-50%)',
          background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:18,
          padding:'10px 22px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
          fontSize:18, boxShadow:'0 4px 0 #3a2818', animation:'bob-x 2.2s ease-in-out infinite, rr-delay .35s ease .5s both' }}>
          🔎 点开 4 个线索（{open.size}/4），看看小松鼠怎么了
        </div>
      )}
      {showQuiz && (
        <div style={{ position:'absolute', left:0, right:0, bottom:0, top:'62%',
          background:'rgba(255,255,255,.96)', borderTop:'3px solid #3a2818',
          padding:'18px 24px', display:'flex', flexDirection:'column', alignItems:'center', gap:12,
          animation:'pop-in .4s cubic-bezier(.34,1.56,.64,1)', zIndex:6 }}>
          <div className="h2" style={{ fontSize:22, color:'#3a2818' }}>🌟 你猜小松鼠现在是什么心情？</div>
          <div className="tx-en" style={{ color:'#7a5a3a' }}>点一下答案，或对着麦克风说出来 🎙️</div>
          <div className="row" style={{ flexWrap:'wrap', gap:12, justifyContent:'center' }}>
            {QUIZ.map(q => { const sel=picked===q.id; const right=sel&&q.id==='grievance'; const wrong=sel&&q.id!=='grievance';
              return (
                <button key={q.id} onClick={()=>pick(q.id)}
                  style={{ minWidth:130, padding:'12px 20px', background: right?'#7FC97A':wrong?'#FFB6B6':'#FFFBF2',
                    color: right||wrong?'#fff':'#3a2818', border:'3px solid #3a2818', borderRadius:18,
                    boxShadow:`0 5px 0 ${right?'#4a8a4a':wrong?'#a86060':'#3a2818'}`, fontFamily:'var(--font-disp)',
                    fontWeight:800, fontSize:18, cursor:'pointer', display:'flex', flexDirection:'column', alignItems:'center', gap:2 }}>
                  <div style={{ fontSize:28 }}>{q.icon}</div>{q.label}
                </button>
              ); })}
            <button onClick={listening ? ()=>{ if(recRef.current) recRef.current._wantStop=true; try{recRef.current?.stop();}catch(_){}; setListening(false); } : startVoice}
              style={{ width:66, height:66, borderRadius:'50%', background: listening?'#FFB6B6':'#FFD24D',
                border:'3px solid #3a2818', cursor:'pointer', boxShadow:'0 5px 0 #3a2818', fontSize:28,
                animation: listening ? 'clue-pulse 1s infinite' : 'none' }} aria-label="语音回答">{listening?'🛑':'🎙️'}</button>
          </div>
          {(listening || voiceText) && (
            <div style={{ background:'#FFF6D9', border:'3px dashed #C9881C', borderRadius:14, padding:'10px 18px',
              fontSize:18, fontFamily:'var(--font-disp)', fontWeight:700, color:'#7A4F0F', maxWidth:720, textAlign:'center' }}>
              {listening && !voiceText && '🎙️ 聆听中… 请说话'}{voiceText && <span style={{ fontSize:22 }}>"{voiceText}"</span>}
            </div>
          )}
          {voiceErr && !listening && <div style={{ color:'#C44E4E', fontSize:14 }}>{voiceErr}</div>}
          {picked && picked !== 'grievance' && (
            <div style={{ color:'#C44E4E', fontWeight:700, fontSize:15 }}>再看看线索，低着头、想解释却说不出…是哪种心情呢？</div>
          )}
          {picked === 'grievance' && <div style={{ color:'#4a8a4a', fontWeight:800, fontSize:18 }}>🎉 答对啦！</div>}
        </div>
      )}
    </div>
  );
}

function SquirrelKnowledgeCard({ onContinue }) {
  const [step, setStep] = React.useState('ask');
  const [extra, setExtra] = React.useState('');
  return (
    <div style={{ position:'fixed', inset:0, zIndex:420,
      background:'linear-gradient(180deg,#F2E6F2 0%,#D8B4D8 100%)',
      padding:'24px 32px', display:'flex', flexDirection:'column', overflow:'hidden' }}>
      <button onClick={()=>onContinue('back')} aria-label="返回上一页"
        style={{ position:'absolute', right:20, top:20, zIndex:10, width:56, height:56, background:'#fff',
          border:'3px solid #3a2818', borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:24, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div style={{ alignSelf:'center', background:'#C99CB5', border:'3px solid #3a2818',
        borderRadius:18, padding:'10px 28px', fontFamily:'var(--font-disp)', fontWeight:900, fontSize:28,
        color:'#fff', boxShadow:'0 5px 0 #9E6B85' }}>情绪卡片：委屈 🥺</div>
      <div style={{ display:'flex', gap:24, marginTop:18, flex:1, minHeight:0 }}>
        <div style={{ flex:'1 1 50%', background:'linear-gradient(160deg,#FFFBF2,#F3E6F3)', borderRadius:22,
          border:'4px solid #9E6B85', boxShadow:'0 6px 0 #9E6B85', padding:20, position:'relative',
          display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
          <div style={{ position:'absolute', top:'7%', left:0, right:0, textAlign:'center',
            fontFamily:'var(--font-disp)', fontWeight:900, fontSize:24, color:'#9E6B85' }}>💡 委屈的原因</div>
          <video src={RES("assets/squirrel-grievance.mp4")} controls playsInline preload="metadata"
            style={{ width:'85%', maxHeight:'53%', objectFit:'contain', marginTop:'auto', marginBottom:'-5%', borderRadius:18,
              filter:'drop-shadow(0 10px 16px rgba(140,90,130,.35))' }}/>
          <div style={{ marginTop:'auto', background:'#fff', border:'3px solid #3a2818', borderRadius:22,
            padding:'14px 18px', maxWidth:'92%', fontFamily:'var(--font-hand)', fontSize:20.6, textAlign:'center',
            boxShadow:'0 4px 0 #3a2818', lineHeight:1.5 }}>
            🐿️ 我明明一直都在认真练习唱歌。刚才我只是离开了一小会儿，乐谱就被风吹碎了。大家都以为我不想参加音乐会了，他们都不听我解释。</div>
        </div>
        <div style={{ flex:'1 1 50%', background:'linear-gradient(160deg,#F3E6F3,#E6CFE6)', borderRadius:22,
          border:'4px solid #9E6B85', boxShadow:'0 6px 0 #9E6B85', padding:22,
          display:'flex', flexDirection:'column', overflow:'auto' }}>
          <div style={{ fontFamily:'var(--font-disp)', fontWeight:900, color:'#9E6B85',
            fontSize:26, textAlign:'center', marginTop:8 }}>🌟 委屈的身体线索</div>
          <div style={{ display:'flex', alignItems:'center', gap:14, marginTop:'auto', marginBottom:'auto', marginLeft:'-10%' }}><img src={RES("assets/squirrel-grievance.png")} alt="" style={{ width:'71.4%', maxHeight:360, objectFit:'contain' }}/><ul style={{ margin:0, padding:0, paddingLeft:18, marginLeft:'-15%', fontSize:21.3, lineHeight:1.9, color:'#3a2818', flex:1 }}>
            <li>低着头，不敢看别人 😔</li>
            <li>两只手紧紧抱着自己 🫂</li>
            <li>眼睛湿湿的，嘴角下垂 🥺</li>
            <li>想解释，却只能小小声说话 💬</li>
          </ul>
          </div>
          {step === 'ask' && (
            <div style={{ display:'flex', gap:12, flexWrap:'wrap', marginTop:'auto' }}>
              <button onClick={()=>onContinue('me-too')}
                style={{ flex:'1 1 40%', padding:16, background:'#7FC97A', color:'#fff', border:'3px solid #3a2818',
                  borderRadius:14, boxShadow:'0 4px 0 #4a8a4a', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
                🤝 我也有这种感觉
              </button>
              <button onClick={()=>setStep('otherInput')}
                style={{ flex:'1 1 40%', padding:16, background:'#FFB6E1', color:'#3a2818', border:'3px solid #3a2818',
                  borderRadius:14, boxShadow:'0 4px 0 #b87099', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
                💭 我有另一种感觉
              </button>
            </div>
          )}
          {step === 'otherInput' && (
            <div style={{ display:'flex', flexDirection:'column', gap:10, marginTop:20 }}>
              <VoiceTextArea value={extra} onChange={setExtra} placeholder="比如：我会想哭、想找人说说…"/>
              <button onClick={()=>{ setStep('thanks'); setTimeout(()=>onContinue('other', extra), 1500); }} disabled={!extra.trim()}
                style={{ padding:14, background:extra.trim()?'#C99CB5':'#eee', color:'#fff', border:'3px solid #3a2818',
                  borderRadius:14, boxShadow:'0 4px 0 #9E6B85', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18,
                  cursor:extra.trim()?'pointer':'not-allowed' }}>✨ 把我的感受告诉小松鼠</button>
            </div>
          )}
          {step === 'thanks' && (
            <div className="pop-in" style={{ marginTop:18, padding:'18px 20px', background:'#EFF8E5',
              border:'3px solid #7FC97A', borderRadius:14, fontFamily:'var(--font-disp)', fontWeight:800,
              color:'#4a8a4a', fontSize:18, textAlign:'center', boxShadow:'0 4px 0 #4a8a4a' }}>
              🐿️ 谢谢您，小松鼠听到了你的感受！
            </div>
          )}
        </div>
      </div>
    </div>);
}

function SquirrelResponseQuiz({ onDone, onBack, onVisitOthers }) {
  const OPTIONS = [
    { id:'a', text:'谁让你自己不收好乐谱。' },
    { id:'b', text:'我相信你，我们一起跟大家解释。', good:true },
    { id:'c', text:'这有什么好委屈的。' },
    { id:'d', text:'别哭了，烦人。' },
  ];
  const [picked, setPicked] = React.useState(null);
  const correct = picked && OPTIONS.find(o=>o.id===picked).good;
  const pick = (id) => {
    setPicked(id); const good = OPTIONS.find(o=>o.id===id).good;
    try { const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      if (good) { [523.25,659.25,783.99].forEach((f,i)=>{ const o=ctx.createOscillator(),g=ctx.createGain();
        o.frequency.value=f; o.type='triangle'; o.connect(g); g.connect(ctx.destination); const t=ctx.currentTime+i*.12;
        g.gain.setValueAtTime(.001,t); g.gain.exponentialRampToValueAtTime(.2,t+.02); g.gain.exponentialRampToValueAtTime(.001,t+.3);
        o.start(t); o.stop(t+.32); }); }
      else { const o=ctx.createOscillator(),g=ctx.createGain(); o.frequency.value=180; o.type='sawtooth';
        o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.15,ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.35); o.start(); o.stop(ctx.currentTime+.4); }
    } catch(_){}
  };
  const BADGES = makeBadges('grievance');
  return (
    <div style={{ position:'fixed', inset:0, zIndex:430,
      background:'linear-gradient(180deg,#F3E6F3 0%, #E6CFE6 100%)',
      padding:'24px 28px', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'space-evenly', gap:8, overflow:'hidden' }}>
      <button onClick={onBack} aria-label="返回上一页"
        style={{ position:'absolute', right:20, top:20, zIndex:10, width:56, height:56, background:'#fff',
          border:'3px solid #3a2818', borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:24, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div className="h1" style={{ fontSize:24, color:'#9E6B85', textAlign:'center' }}>💬 小松鼠很委屈，你会对它说什么？</div>
      <img src={RES("assets/squirrel-grievance.png")} alt="小松鼠" style={{ height:'14vh', maxHeight:150, maxWidth:'44%', objectFit:'contain', objectFit:'contain', animation:'bob 2.4s ease-in-out infinite' }}/>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, width:'min(720px,92vw)', marginTop:30 }}>
        {OPTIONS.map(o => { const sel=picked===o.id; const isC=sel&&o.good; const isW=sel&&!o.good;
          return (
            <button key={o.id} onClick={()=>pick(o.id)}
              style={{ padding:16, background: isC?'#7FC97A':isW?'#FFB6B6':'#FFFBF2', color: isC||isW?'#fff':'#3a2818',
                border:'3px solid #3a2818', borderRadius:18, boxShadow:`0 5px 0 ${isC?'#4a8a4a':isW?'#a86060':'#3a2818'}`,
                cursor:'pointer', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:20 }}>{o.text}</button>
          ); })}
      </div>
      {picked && !correct && (
        <div className="panel pop-in" style={{ maxWidth:520, textAlign:'center', background:'#FFFBF2', border:'3px dashed #C44E4E' }}>
          <div className="h3" style={{ color:'#C44E4E' }}>{window.RR_wrongFb(picked)}</div>
          <button className="btn ghost" style={{ marginTop:10 }} onClick={()=>setPicked(null)}>再想想</button>
        </div>
      )}
      {correct && (
        <div className="panel pop-in" style={{ width:'min(720px,92vw)', textAlign:'center', background:'#EFF8E5', border:'3px solid #7FC97A' }}>
          <div className="h2" style={{ color:'#4a8a4a' }}>🎉 真是温暖的小朋友！</div>
          <div style={{ marginTop:8, color:'#3a2818' }}>{(()=>{const g=BADGES.filter(b=>b.got).length;return g>=12?'太棒啦！12 种情绪你全都认识啦 🌈🎊':`你已经认识了 ${g}/12 种情绪，继续探索吧 🌈`;})()}</div>
          <div style={{ marginTop:14, display:'grid', gridTemplateColumns:'repeat(6, 1fr)', gap:8 }}>
            {BADGES.map(b => (
              <div key={b.id} style={{ background: b.got?'#FFD24D':'#fff', border:`3px solid ${b.got?'#C9881C':'#bbb'}`,
                borderRadius:14, padding:'8px 4px', fontFamily:'var(--font-disp)', fontWeight:800,
                color: b.got?'#7A4F0F':'#999', fontSize:13, opacity: b.got?1:.6,
                animation: b.got?'spot-pulse 1.6s ease-in-out infinite':'none',
                boxShadow: b.got?'0 3px 0 #C9881C':'0 3px 0 #bbb' }}>
                <BadgeIcon b={b}/>{b.label}{b.got?' ✓':''}
              </div>
            ))}
          </div>
          <div style={{ display:'flex', gap:10, marginTop:16, justifyContent:'center', flexWrap:'wrap' }}>
            <button onClick={onVisitOthers}
              style={{ padding:'14px 22px', background:'#FFB347', color:'#fff', border:'3px solid #3a2818',
                borderRadius:14, boxShadow:'0 4px 0 #C9881C', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
              🏘️ 去其他小动物家做客
            </button>
            <button onClick={onDone}
              style={{ padding:'14px 22px', background:'#7FC97A', color:'#fff', border:'3px solid #3a2818',
                borderRadius:14, boxShadow:'0 4px 0 #4a8a4a', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
              🚂 邀请解锁的小动物上车，前往下一站
            </button>
          </div>
        </div>
      )}
    </div>);
}

function OwlRoom({ onClose, onClue }) {
  const ITEMS = [
    { id:'program', label:'节目单', icon:'📋', left:13, top:84, w:14, h:16 },
    { id:'mic',     label:'话筒',   icon:'🎤', left:35, top:90, w:16, h:12 },
    { id:'hat',     label:'演出帽', icon:'🎩', left:89, top:63, w:13, h:18 },
  ];
  const [found, setFound] = React.useState(new Set());
  const allFound = found.size === ITEMS.length;
  const ding = (freq) => { try { const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
    const o=ctx.createOscillator(),g=ctx.createGain(); o.frequency.value=freq; o.type='sine';
    o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.18,ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.18); o.start(); o.stop(ctx.currentTime+.2); } catch(_){} };
  return (
    <div style={{ position:'fixed', inset:0, zIndex:300, background:'#000', overflow:'hidden' }}>
      <img src={RES("assets/owl-room.png")} alt="猫头鹰的家"
        style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover',
          objectPosition:'center', userSelect:'none', filter:'brightness(1.04)' }}/>
      <div style={{ position:'absolute', left:20, top:18, zIndex:10, pointerEvents:'none',
        background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
        padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
        fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>🦉 小猫头鹰的家</div>
      <button onClick={onClose} aria-label="返回邻居街"
        style={{ position:'absolute', right:20, top:18, zIndex:10, width:54, height:54, background:'#fff',
          border:'3px solid #3a2818', borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>

      {!allFound && ITEMS.map(it => {
        const got = found.has(it.id);
        return (
          <button key={it.id} onClick={()=>{ if(got) return; setFound(s=>new Set(s).add(it.id)); ding(900); }}
            aria-label={it.label} className="find-hot"
            style={{ position:'absolute', left:`${it.left-it.w/2}%`, top:`${it.top-it.h/2}%`,
              width:`${it.w}%`, height:`${it.h}%`, borderRadius:14, cursor:'pointer', zIndex:7 }}/>
        );
      })}
      {/* found badges */}
      <div style={{ position:'absolute', left:'50%', bottom:14, transform:'translateX(-50%)', zIndex:9,
        display:'flex', gap:8 }}>
        {ITEMS.map(it => (
          <div key={it.id} style={{ padding:'6px 12px', borderRadius:12, fontFamily:'var(--font-disp)',
            fontWeight:800, fontSize:15, border:'3px solid #3a2818',
            background: found.has(it.id)?'#FFD24D':'rgba(255,255,255,.8)', color:'#3a2818',
            opacity: found.has(it.id)?1:.6 }}>
            {it.icon} {it.label}{found.has(it.id)?' ✓':''}
          </div>
        ))}
      </div>

      {!allFound && (
        <div style={{ position:'absolute', left:'50%', top:'9%', transform:'translateX(-50%)', zIndex:8,
          background:'rgba(255,255,255,.94)', border:'3px solid #3a2818', borderRadius:16,
          padding:'10px 22px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
          fontSize:17, boxShadow:'0 4px 0 #3a2818', textAlign:'center', maxWidth:'80%',
          animation:'bob-x 2.2s ease-in-out infinite, rr-delay .35s ease .5s both' }}>
          🔎 猫头鹰找不到演出的东西了，帮它找到节目单、话筒、演出帽（{found.size}/3）
        </div>
      )}
      {allFound && (
        <>
          <button onClick={onClue} aria-label="点击小猫头鹰"
            style={{ position:'absolute', left:'50%', top:'56%', transform:'translate(-50%,-50%)',
              width:'20%', height:'46%', background:'transparent', border:'none', cursor:'pointer',
              borderRadius:'20%', zIndex:7 }}/>
          <div style={{ position:'absolute', left:'50%', top:'10%', transform:'translateX(-50%)', zIndex:8,
            background:'rgba(255,255,255,.94)', border:'3px solid #3a2818', borderRadius:16,
            padding:'10px 22px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
            fontSize:17, boxShadow:'0 4px 0 #3a2818', pointerEvents:'none', textAlign:'center',
            animation:'bob-x 2.2s ease-in-out infinite' }}>
            🎉 都找到啦！点点小猫头鹰，看看它怎么了
          </div>
        </>
      )}
    </div>
  );
}

function OwlClueScene({ onClose, onSolved }) {
  const CLUES = [
    { id:'heart', label:'心跳变快',     icon:'❤️' },
    { id:'breath',label:'呼吸变快',     icon:'💨' },
    { id:'sweat', label:'手心冒汗',     icon:'💧' },
    { id:'eyes',  label:'不敢看别人',   icon:'🙈' },
  ];
  const [open, setOpen] = React.useState(new Set());
  const allOpen = open.size === CLUES.length;
  const positions = [{x:18,y:18},{x:18,y:52},{x:82,y:18},{x:82,y:52}];
  const QUIZ = [
    { id:'nervous',  label:'紧张', icon:'😰' },
    { id:'happy',    label:'高兴', icon:'😄' },
    { id:'angry',    label:'生气', icon:'😠' },
    { id:'surprise', label:'惊讶', icon:'😲' },
  ];
  const [showQuiz, setShowQuiz] = React.useState(false);
  const [picked, setPicked] = React.useState(null);
  const [listening, setListening] = React.useState(false);
  const [voiceText, setVoiceText] = React.useState('');
  const [voiceErr, setVoiceErr] = React.useState('');
  const recRef = React.useRef(null);

  React.useEffect(() => {
    if (allOpen) { const id = setTimeout(()=>setShowQuiz(true), 700); return ()=>clearTimeout(id); }
  }, [allOpen]);

  const pick = (em) => {
    setPicked(em);
    try {
      const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      if (em === 'nervous') {
        [523.25,659.25,783.99].forEach((f,i)=>{ const o=ctx.createOscillator(),g=ctx.createGain();
          o.frequency.value=f; o.type='triangle'; o.connect(g); g.connect(ctx.destination);
          const t=ctx.currentTime+i*.12; g.gain.setValueAtTime(.001,t);
          g.gain.exponentialRampToValueAtTime(.2,t+.02); g.gain.exponentialRampToValueAtTime(.001,t+.3);
          o.start(t); o.stop(t+.32); });
      } else {
        const o=ctx.createOscillator(),g=ctx.createGain(); o.frequency.value=180; o.type='sawtooth';
        o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.15,ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.35); o.start(); o.stop(ctx.currentTime+.4);
      }
    } catch(_){}
    if (em === 'nervous') setTimeout(()=>onSolved && onSolved(), 1200);
  };

  const startVoice = async () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setVoiceErr('浏览器不支持语音，请用点选'); return; }
    try { const s = await navigator.mediaDevices.getUserMedia({ audio:true }); s.getTracks().forEach(tr=>tr.stop()); }
    catch(e) { setVoiceErr('🎙 请允许使用麦克风'); return; }
    const r = new SR(); r.lang='zh-CN'; r.interimResults=true; r.continuous=true;
    r.onstart=()=>{ setVoiceErr(''); setListening(true); };
    r.onresult=(e)=>{ let text=window.RR_punctuate(e.results); setVoiceText(text);
      const tt=text.toLowerCase();
      if (/紧张|害怕紧张|nervous/i.test(tt)) { pick('nervous'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/生气|愤怒|angry/i.test(tt)) { pick('angry'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/高兴|开心|快乐|happy/i.test(tt)) { pick('happy'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/惊讶|惊奇|surprise/i.test(tt)) { pick('surprise'); try{r._wantStop=true;r.stop();}catch(_){} } };
    r.onerror=(e)=>{ setListening(false); setVoiceErr(e.error==='no-speech'?'🤫 没听到，再说一次？':''); };
    r.onend=()=>{ if(r._wantStop){ setListening(false); return; } try{ r.start(); }catch(_){ setListening(false); } }; recRef.current=r;
    try { r.start(); } catch(_){ setListening(false); }
  };

  return (
    <div style={{ position:'fixed', inset:0, zIndex:400,
      background:'linear-gradient(180deg,#FFE9D2 0%,#FFA56B 60%,#E0793F 100%)', overflow:'hidden' }}>
      <div style={{ position:'absolute', left:20, top:18, zIndex:5,
        background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
        padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
        fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>🦉 找找小猫头鹰的情绪线索</div>
      <button onClick={onClose} aria-label="返回"
        style={{ position:'absolute', right:20, top:18, zIndex:5,
          width:54, height:54, background:'#fff', border:'3px solid #3a2818',
          borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div style={{ position:'absolute', left:'5%', right:'5%', top:90,
        bottom: showQuiz ? '38%' : '14%', display:'grid', placeItems:'center', transition:'bottom .4s ease' }}>
        <div style={{ position:'relative', width:'100%', height:'100%' }}>
          <img src={RES("assets/owl-full.png")} alt="小猫头鹰"
            style={{ position:'absolute', left:'25%', top:'4%', width:'50%', height:'92%',
              objectFit:'contain', userSelect:'none', zIndex:1,
              filter:'drop-shadow(0 12px 20px rgba(180,110,50,.45))',
              animation:'bob 2.6s ease-in-out infinite' }}/>
          {CLUES.map((c, i) => {
            const opened = open.has(c.id); const p = positions[i];
            return (
              <button key={c.id} onClick={()=>{ setOpen(s => new Set(s).add(c.id));
                try { const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
                  const o=ctx.createOscillator(),g=ctx.createGain(); o.frequency.value=880; o.type='sine';
                  o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.18,ctx.currentTime);
                  g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.18); o.start(); o.stop(ctx.currentTime+.2);
                } catch(_){} }}
              aria-label={c.label}
              style={{ position:'absolute', left:`${p.x}%`, top:`${p.y}%`, transform:'translate(-50%,-50%)',
                padding:'14px 22px', borderRadius:20,
                background: opened ? '#FFA56B' : '#fff', color: opened ? '#fff' : '#3a2818',
                border:'3px solid #3a2818', boxShadow: opened ? '0 4px 0 #E0793F' : '0 4px 0 #3a2818',
                cursor:'pointer', fontFamily:'var(--font-disp)', fontWeight:900, fontSize:17,
                display:'flex', alignItems:'center', gap:10,
                animation: opened ? 'pop-in .4s' : `clue-pulse 1.6s ease-in-out ${i*.2}s infinite`,
                zIndex:4, minWidth:210, justifyContent:'center' }}>
                <span style={{ fontSize:24 }}>{opened ? c.icon : '❓'}</span>
                {opened ? c.label : '情绪线索'}
              </button>
            );
          })}
        </div>
      </div>
      {!allOpen && (
        <div style={{ position:'absolute', left:'50%', bottom:'3%', transform:'translateX(-50%)',
          background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:18,
          padding:'10px 22px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
          fontSize:18, boxShadow:'0 4px 0 #3a2818', animation:'bob-x 2.2s ease-in-out infinite, rr-delay .35s ease .5s both' }}>
          🔎 点开 4 个线索（{open.size}/4），看看小猫头鹰怎么了
        </div>
      )}
      {showQuiz && (
        <div style={{ position:'absolute', left:0, right:0, bottom:0, top:'62%',
          background:'rgba(255,255,255,.96)', borderTop:'3px solid #3a2818',
          padding:'18px 24px', display:'flex', flexDirection:'column', alignItems:'center', gap:12,
          animation:'pop-in .4s cubic-bezier(.34,1.56,.64,1)', zIndex:6 }}>
          <div className="h2" style={{ fontSize:22, color:'#3a2818' }}>🌟 你猜小猫头鹰现在是什么心情？</div>
          <div className="tx-en" style={{ color:'#7a5a3a' }}>点一下答案，或对着麦克风说出来 🎙️</div>
          <div className="row" style={{ flexWrap:'wrap', gap:12, justifyContent:'center' }}>
            {QUIZ.map(q => { const sel=picked===q.id; const right=sel&&q.id==='nervous'; const wrong=sel&&q.id!=='nervous';
              return (
                <button key={q.id} onClick={()=>pick(q.id)}
                  style={{ minWidth:130, padding:'12px 20px',
                    background: right?'#7FC97A':wrong?'#FFB6B6':'#FFFBF2', color: right||wrong?'#fff':'#3a2818',
                    border:'3px solid #3a2818', borderRadius:18,
                    boxShadow:`0 5px 0 ${right?'#4a8a4a':wrong?'#a86060':'#3a2818'}`,
                    fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer',
                    display:'flex', flexDirection:'column', alignItems:'center', gap:2 }}>
                  <div style={{ fontSize:28 }}>{q.icon}</div>{q.label}
                </button>
              ); })}
            <button onClick={listening ? ()=>{ if(recRef.current) recRef.current._wantStop=true; try{recRef.current?.stop();}catch(_){}; setListening(false); } : startVoice}
              style={{ width:66, height:66, borderRadius:'50%', background: listening?'#FFB6B6':'#FFD24D',
                border:'3px solid #3a2818', cursor:'pointer', boxShadow:'0 5px 0 #3a2818', fontSize:28,
                animation: listening ? 'clue-pulse 1s infinite' : 'none' }} aria-label="语音回答">{listening?'🛑':'🎙️'}</button>
          </div>
          {(listening || voiceText) && (
            <div style={{ background:'#FFF6D9', border:'3px dashed #C9881C', borderRadius:14, padding:'10px 18px',
              fontSize:18, fontFamily:'var(--font-disp)', fontWeight:700, color:'#7A4F0F', maxWidth:720, textAlign:'center' }}>
              {listening && !voiceText && '🎙️ 聆听中… 请说话'}{voiceText && <span style={{ fontSize:22 }}>"{voiceText}"</span>}
            </div>
          )}
          {voiceErr && !listening && <div style={{ color:'#C44E4E', fontSize:14 }}>{voiceErr}</div>}
          {picked && picked !== 'nervous' && (
            <div style={{ color:'#C44E4E', fontWeight:700, fontSize:15 }}>再看看线索，心跳快、手心冒汗、不敢看别人…是哪种心情呢？</div>
          )}
          {picked === 'nervous' && <div style={{ color:'#4a8a4a', fontWeight:800, fontSize:18 }}>🎉 答对啦！</div>}
        </div>
      )}
    </div>
  );
}

function OwlKnowledgeCard({ onContinue }) {
  const [step, setStep] = React.useState('ask');
  const [extra, setExtra] = React.useState('');
  return (
    <div style={{ position:'fixed', inset:0, zIndex:420,
      background:'linear-gradient(180deg,#FFE9D2 0%,#FFA56B 100%)',
      padding:'24px 32px', display:'flex', flexDirection:'column', overflow:'hidden' }}>
      <button onClick={()=>onContinue('back')} aria-label="返回上一页"
        style={{ position:'absolute', right:20, top:20, zIndex:10, width:56, height:56, background:'#fff',
          border:'3px solid #3a2818', borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:24, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div style={{ alignSelf:'center', background:'#FFA56B', border:'3px solid #3a2818',
        borderRadius:18, padding:'10px 28px', fontFamily:'var(--font-disp)', fontWeight:900, fontSize:28,
        color:'#fff', boxShadow:'0 5px 0 #E0793F' }}>情绪卡片：紧张 😰</div>
      <div style={{ display:'flex', gap:24, marginTop:18, flex:1, minHeight:0 }}>
        <div style={{ flex:'1 1 50%', background:'linear-gradient(160deg,#FFFBF2,#FFE2C6)', borderRadius:22,
          border:'4px solid #E0793F', boxShadow:'0 6px 0 #E0793F', padding:20, position:'relative',
          display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
          <div style={{ position:'absolute', top:'7%', left:0, right:0, textAlign:'center',
            fontFamily:'var(--font-disp)', fontWeight:900, fontSize:24, color:'#E0793F' }}>💡 紧张的原因</div>
          <video src={RES("assets/owl-nervous.mp4")} controls playsInline preload="metadata"
            style={{ width:'85%', maxHeight:'53%', objectFit:'contain', marginTop:'auto', marginBottom:'-5%', borderRadius:18,
              filter:'drop-shadow(0 10px 16px rgba(224,121,63,.35))' }}/>
          <div style={{ marginTop:'auto', background:'#fff', border:'3px solid #3a2818', borderRadius:22,
            padding:'14px 18px', maxWidth:'92%', fontFamily:'var(--font-hand)', fontSize:20.6, textAlign:'center',
            boxShadow:'0 4px 0 #3a2818', lineHeight:1.5 }}>
            🦉 这是我第一次上台演出。下面有那么多人一直看着我，我的心都"扑通扑通"跳个不停……</div>
        </div>
        <div style={{ flex:'1 1 50%', background:'linear-gradient(160deg,#FFE2C6,#FFD0A8)', borderRadius:22,
          border:'4px solid #E0793F', boxShadow:'0 6px 0 #E0793F', padding:22,
          display:'flex', flexDirection:'column', overflow:'auto' }}>
          <div style={{ fontFamily:'var(--font-disp)', fontWeight:900, color:'#E0793F',
            fontSize:26, textAlign:'center', marginTop:8 }}>🌟 紧张的身体线索</div>
          <div style={{ display:'flex', alignItems:'center', gap:14, marginTop:'auto', marginBottom:'auto', marginLeft:'-3%' }}><img src={RES("assets/owl-full.png")} alt="" style={{ width:'82.3%', maxHeight:415, objectFit:'contain' }}/><ul style={{ margin:0, padding:0, paddingLeft:18, marginLeft:'-15%', fontSize:21.3, lineHeight:1.9, color:'#3a2818', flex:1 }}>
            <li>心跳变快 ❤️</li>
            <li>呼吸变快 💨</li>
            <li>手心冒汗 💧</li>
            <li>不敢看别人 🙈</li>
          </ul>
          </div>
          {step === 'ask' && (
            <div style={{ display:'flex', gap:12, flexWrap:'wrap', marginTop:'auto' }}>
              <button onClick={()=>onContinue('me-too')}
                style={{ flex:'1 1 40%', padding:16, background:'#7FC97A', color:'#fff', border:'3px solid #3a2818',
                  borderRadius:14, boxShadow:'0 4px 0 #4a8a4a', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
                🤝 我也有这种感觉
              </button>
              <button onClick={()=>setStep('otherInput')}
                style={{ flex:'1 1 40%', padding:16, background:'#FFB6E1', color:'#3a2818', border:'3px solid #3a2818',
                  borderRadius:14, boxShadow:'0 4px 0 #b87099', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
                💭 我有另一种感觉
              </button>
            </div>
          )}
          {step === 'otherInput' && (
            <div style={{ display:'flex', flexDirection:'column', gap:10, marginTop:20 }}>
              <VoiceTextArea value={extra} onChange={setExtra} placeholder="比如：我会肚子怪怪的、声音发抖…"/>
              <button onClick={()=>{ setStep('thanks'); setTimeout(()=>onContinue('other', extra), 1500); }} disabled={!extra.trim()}
                style={{ padding:14, background:extra.trim()?'#FFA56B':'#eee', color:'#fff', border:'3px solid #3a2818',
                  borderRadius:14, boxShadow:'0 4px 0 #E0793F', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18,
                  cursor:extra.trim()?'pointer':'not-allowed' }}>✨ 把我的感受告诉小猫头鹰</button>
            </div>
          )}
          {step === 'thanks' && (
            <div className="pop-in" style={{ marginTop:18, padding:'18px 20px', background:'#EFF8E5',
              border:'3px solid #7FC97A', borderRadius:14, fontFamily:'var(--font-disp)', fontWeight:800,
              color:'#4a8a4a', fontSize:18, textAlign:'center', boxShadow:'0 4px 0 #4a8a4a' }}>
              🦉 谢谢您，小猫头鹰听到了你的感受！
            </div>
          )}
        </div>
      </div>
    </div>);
}

function OwlResponseQuiz({ onDone, onBack, onVisitOthers }) {
  const OPTIONS = [
    { id:'a', text:'别紧张，慢慢来，你一定可以的！', good:true },
    { id:'b', text:'有什么好紧张的，真胆小。' },
    { id:'c', text:'你肯定会演砸的。' },
    { id:'d', text:'快点，大家都在等你！' },
  ];
  const [picked, setPicked] = React.useState(null);
  const correct = picked && OPTIONS.find(o=>o.id===picked).good;
  const pick = (id) => {
    setPicked(id); const good = OPTIONS.find(o=>o.id===id).good;
    try { const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      if (good) { [523.25,659.25,783.99].forEach((f,i)=>{ const o=ctx.createOscillator(),g=ctx.createGain();
        o.frequency.value=f; o.type='triangle'; o.connect(g); g.connect(ctx.destination); const t=ctx.currentTime+i*.12;
        g.gain.setValueAtTime(.001,t); g.gain.exponentialRampToValueAtTime(.2,t+.02); g.gain.exponentialRampToValueAtTime(.001,t+.3);
        o.start(t); o.stop(t+.32); }); }
      else { const o=ctx.createOscillator(),g=ctx.createGain(); o.frequency.value=180; o.type='sawtooth';
        o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.15,ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.35); o.start(); o.stop(ctx.currentTime+.4); }
    } catch(_){}
  };
  const BADGES = makeBadges('nervous');
  return (
    <div style={{ position:'fixed', inset:0, zIndex:430,
      background:'linear-gradient(180deg,#FFE2C6 0%, #FFD0A8 100%)',
      padding:'24px 28px', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'space-evenly', gap:8, overflow:'hidden' }}>
      <button onClick={onBack} aria-label="返回上一页"
        style={{ position:'absolute', right:20, top:20, zIndex:10, width:56, height:56, background:'#fff',
          border:'3px solid #3a2818', borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:24, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div className="h1" style={{ fontSize:24, color:'#E0793F', textAlign:'center' }}>💬 小猫头鹰很紧张，你会对它说什么？</div>
      <img src={RES("assets/owl-full.png")} alt="小猫头鹰" style={{ height:'30vh', maxHeight:340, maxWidth:'80%', objectFit:'contain', objectFit:'contain', animation:'bob 2.4s ease-in-out infinite' }}/>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, width:'min(720px,92vw)', marginTop:30 }}>
        {OPTIONS.map(o => { const sel=picked===o.id; const isC=sel&&o.good; const isW=sel&&!o.good;
          return (
            <button key={o.id} onClick={()=>pick(o.id)}
              style={{ padding:16, background: isC?'#7FC97A':isW?'#FFB6B6':'#FFFBF2', color: isC||isW?'#fff':'#3a2818',
                border:'3px solid #3a2818', borderRadius:18, boxShadow:`0 5px 0 ${isC?'#4a8a4a':isW?'#a86060':'#3a2818'}`,
                cursor:'pointer', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:20 }}>{o.text}</button>
          ); })}
      </div>
      {picked && !correct && (
        <div className="panel pop-in" style={{ maxWidth:520, textAlign:'center', background:'#FFFBF2', border:'3px dashed #C44E4E' }}>
          <div className="h3" style={{ color:'#C44E4E' }}>{window.RR_wrongFb(picked)}</div>
          <button className="btn ghost" style={{ marginTop:10 }} onClick={()=>setPicked(null)}>再想想</button>
        </div>
      )}
      {correct && (
        <div className="panel pop-in" style={{ width:'min(720px,92vw)', textAlign:'center', background:'#EFF8E5', border:'3px solid #7FC97A' }}>
          <div className="h2" style={{ color:'#4a8a4a' }}>🎉 真是温暖的小朋友！</div>
          <div style={{ marginTop:8, color:'#3a2818' }}>{(()=>{const g=BADGES.filter(b=>b.got).length;return g>=12?'太棒啦！12 种情绪你全都认识啦 🌈🎊':`你已经认识了 ${g}/12 种情绪，继续探索吧 🌈`;})()}</div>
          <div style={{ marginTop:14, display:'grid', gridTemplateColumns:'repeat(6, 1fr)', gap:8 }}>
            {BADGES.map(b => (
              <div key={b.id} style={{ background: b.got?'#FFD24D':'#fff', border:`3px solid ${b.got?'#C9881C':'#bbb'}`,
                borderRadius:14, padding:'8px 4px', fontFamily:'var(--font-disp)', fontWeight:800,
                color: b.got?'#7A4F0F':'#999', fontSize:13, opacity: b.got?1:.6,
                animation: b.got?'spot-pulse 1.6s ease-in-out infinite':'none',
                boxShadow: b.got?'0 3px 0 #C9881C':'0 3px 0 #bbb' }}>
                <BadgeIcon b={b}/>{b.label}{b.got?' ✓':''}
              </div>
            ))}
          </div>
          <div style={{ display:'flex', gap:10, marginTop:16, justifyContent:'center', flexWrap:'wrap' }}>
            <button onClick={onVisitOthers}
              style={{ padding:'14px 22px', background:'#FFA56B', color:'#fff', border:'3px solid #3a2818',
                borderRadius:14, boxShadow:'0 4px 0 #E0793F', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
              🏘️ 去其他小动物家做客
            </button>
            <button onClick={onDone}
              style={{ padding:'14px 22px', background:'#7FC97A', color:'#fff', border:'3px solid #3a2818',
                borderRadius:14, boxShadow:'0 4px 0 #4a8a4a', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
              🚂 邀请解锁的小动物上车，前往下一站
            </button>
          </div>
        </div>
      )}
    </div>);
}

function PeacockRoom({ onClose, onClue }) {
  // 帮孔雀制作演出邀请卡：拖贴纸装饰 → 盖金印章 → 邀请卡飞出窗外
  const STICKERS = [
    { id:'star',    e:'⭐' },
    { id:'feather', e:'🪶' },
    { id:'note',    e:'🎵' },
    { id:'rainbow', e:'🌈' },
    { id:'sparkle', e:'✨' },
    { id:'flower',  e:'🌸' },
  ];
  const [placed, setPlaced] = React.useState([]); // {e, x, y} in % of card
  const [cardOpen, setCardOpen] = React.useState(false);
  const [stamped, setStamped] = React.useState(false);
  const [flyAway, setFlyAway] = React.useState(false);
  const [particles, setParticles] = React.useState([]);
  const [dragE, setDragE] = React.useState(null);
  const cardRef = React.useRef(null);
  const idRef = React.useRef(0);
  const ding = (freq, type, dur) => { try { const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
    const o=ctx.createOscillator(),g=ctx.createGain(); o.frequency.value=freq; o.type=type||'sine';
    o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.18,ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+(dur||.18)); o.start(); o.stop(ctx.currentTime+(dur||.18)+.02); } catch(_){} };
  const dropOnCard = (clientX, clientY) => {
    if (!dragE || !cardRef.current) return;
    const r = cardRef.current.getBoundingClientRect();
    const x = ((clientX - r.left) / r.width) * 100;
    const y = ((clientY - r.top) / r.height) * 100;
    if (x < 0 || x > 100 || y < 0 || y > 100) { setDragE(null); return; }
    setPlaced(p => [...p, { id: idRef.current++, e: dragE, x, y }]);
    ding(720 + Math.random()*300, 'triangle');
    setDragE(null);
  };
  const stamp = () => {
    if (stamped) return;
    setStamped(true);
    ding(160, 'square', .25); // "啪" thud
    setTimeout(()=>{ [523,659,784,1046].forEach((f,i)=>setTimeout(()=>ding(f,'triangle',.2), i*70)); }, 120);
    // golden particle burst
    const burst = Array.from({length:24}, (_,i)=>({ id:i, a:(i/24)*Math.PI*2, d:30+Math.random()*120, s:10+Math.random()*16 }));
    setParticles(burst);
    setTimeout(()=>{
      setFlyAway(true);
      // distant applause + music
      try { const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
        for (let i=0;i<22;i++){ const o=ctx.createOscillator(),g=ctx.createGain(); o.type='triangle';
          o.frequency.value=2000+Math.random()*1500; o.connect(g); g.connect(ctx.destination);
          const t=ctx.currentTime+Math.random()*1.0; g.gain.setValueAtTime(.04,t);
          g.gain.exponentialRampToValueAtTime(.001,t+.08); o.start(t); o.stop(t+.1); }
        [392,523,659].forEach((f,i)=>{ const o=ctx.createOscillator(),g=ctx.createGain(); o.type='sine';
          o.frequency.value=f; o.connect(g); g.connect(ctx.destination); const t=ctx.currentTime+i*.18;
          g.gain.setValueAtTime(.001,t); g.gain.exponentialRampToValueAtTime(.12,t+.05);
          g.gain.exponentialRampToValueAtTime(.001,t+.5); o.start(t); o.stop(t+.55); });
      } catch(_){}
    }, 900);
  };
  return (
    <div style={{ position:'fixed', inset:0, zIndex:300, background:'#000', overflow:'hidden' }}
      onMouseUp={(e)=>dropOnCard(e.clientX, e.clientY)}
      onTouchEnd={(e)=>{ const tt=e.changedTouches&&e.changedTouches[0]; if(tt) dropOnCard(tt.clientX, tt.clientY); }}>
      <img src={RES("assets/peacock-room.png")} alt="孔雀的家"
        style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover',
          objectPosition:'center', userSelect:'none', filter:'brightness(1.03)' }}/>
      <div style={{ position:'absolute', left:20, top:18, zIndex:10, pointerEvents:'none',
        background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
        padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
        fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>🦚 小孔雀的家</div>
      <button onClick={onClose} aria-label="返回邻居街"
        style={{ position:'absolute', right:20, top:18, zIndex:10, width:54, height:54, background:'#fff',
          border:'3px solid #3a2818', borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>

      {!flyAway && !cardOpen && (
        <>
          {/* notebook hotspot (red-box area, bottom-right) opens the card */}
          <button onClick={()=>{ setCardOpen(true); ding(720,'sine'); }} aria-label="桌上的本子" className="find-hot"
            style={{ position:'absolute', left:'72%', top:'88%', transform:'translate(-50%,-50%)',
              width:'16%', height:'11%', borderRadius:14, cursor:'pointer', zIndex:8 }}/>
          <div style={{ position:'absolute', left:'75%', top:'72%', transform:'translateX(-50%)', zIndex:9,
            background:'rgba(255,255,255,.94)', border:'3px solid #3a2818', borderRadius:16,
            padding:'10px 18px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
            fontSize:16, boxShadow:'0 4px 0 #3a2818', textAlign:'center', maxWidth:'40%',
            animation:'bob-x 2.2s ease-in-out infinite, rr-delay .35s ease .5s both' }}>
            📖 点点本子，帮小孔雀装饰一张演出邀请卡
          </div>
        </>
      )}

      {!flyAway && cardOpen && (
        <div style={{ position:'absolute', left:'40%', top:'30%', transform:'translateX(-50%)', zIndex:9,
          background:'rgba(255,255,255,.94)', border:'3px solid #3a2818', borderRadius:16,
          padding:'10px 22px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
          fontSize:17, boxShadow:'0 4px 0 #3a2818', textAlign:'center', maxWidth:'52%',
          animation:'bob-x 2.2s ease-in-out infinite' }}>
          {stamped ? '✨ 邀请卡做好啦！' : (placed.length===0
            ? '💌 把贴纸拖到卡片上，装饰这张演出邀请卡吧'
            : '🔴 再点红色印章，盖个章就完成啦！')}
        </div>
      )}

      {/* sticker tray */}
      {!stamped && cardOpen && (
        <div style={{ position:'absolute', left:'50%', bottom:'4%', transform:'translateX(-50%)', zIndex:9,
          display:'flex', gap:10, background:'rgba(255,255,255,.9)', border:'3px solid #3a2818',
          borderRadius:18, padding:'8px 14px', boxShadow:'0 4px 0 #3a2818' }}>
          {STICKERS.map(s => (
            <div key={s.id} draggable
              onDragStart={()=>setDragE(s.e)}
              onMouseDown={()=>setDragE(s.e)}
              onTouchStart={()=>setDragE(s.e)}
              style={{ fontSize:38, cursor:'grab', userSelect:'none', lineHeight:1,
                transform: dragE===s.e?'scale(1.25)':'scale(1)', transition:'transform .1s' }}>{s.e}</div>
          ))}
        </div>
      )}

      {/* invitation card on the table */}
      {!flyAway && cardOpen && (
        <div ref={cardRef}
          style={{ position:'absolute', left:'40%', top:'56%', transform:'translate(-50%,-50%) rotate(-3deg)',
            width:'24%', height:'36%', background:'linear-gradient(160deg,#FFFDF5,#FCEFD6)',
            border:'4px solid #E0B96A', borderRadius:14, zIndex:7,
            boxShadow:'0 8px 18px rgba(0,0,0,.35), inset 0 0 0 3px #fff5e0',
            display:'flex', flexDirection:'column', alignItems:'center', padding:'16px 18px' }}>
          <div style={{ fontFamily:'var(--font-disp)', fontWeight:900, color:'#C98A2A', fontSize:'min(2.1vw,21px)', textAlign:'center' }}>
            🎭 演出邀请卡
          </div>
          <div style={{ marginTop:9, fontFamily:'var(--font-hand)', color:'#5a3a10',
            fontSize:'min(1.7vw,17px)', lineHeight:1.55, textAlign:'center' }}>
            朋友们，我终于学会最难的开屏舞啦！欢迎来星光音乐森林，看我的闪亮表演！
          </div>
          {placed.map(p => (
            <div key={p.id} style={{ position:'absolute', left:`${p.x}%`, top:`${p.y}%`,
              transform:'translate(-50%,-50%)', fontSize:30, pointerEvents:'none',
              filter:'drop-shadow(0 1px 2px rgba(0,0,0,.2))' }}>{p.e}</div>
          ))}
          {/* red wax/ink stamp */}
          {stamped && (
            <div style={{ position:'absolute', right:'12%', bottom:'10%',
              width:62, height:62, borderRadius:'50%',
              background:'radial-gradient(circle at 40% 35%, #E8556B, #B41E36)',
              border:'3px solid #8E1528', display:'grid', placeItems:'center',
              color:'#FFE3E8', fontFamily:'var(--font-disp)', fontWeight:900, fontSize:15,
              textAlign:'center', lineHeight:1.08, transform:'rotate(-12deg)',
              boxShadow:'0 2px 6px rgba(140,20,40,.5)', animation:'stamp-press .35s cubic-bezier(.34,1.6,.5,1)' }}>
              闪亮<br/>认证
            </div>
          )}
        </div>
      )}

      {/* particle burst */}
      {particles.length>0 && !flyAway && (
        <div style={{ position:'absolute', left:'40%', top:'56%', zIndex:8, pointerEvents:'none' }}>
          {particles.map(pt => (
            <div key={pt.id} style={{ position:'absolute', left:0, top:0, fontSize:pt.s,
              animation:'sparkle-fly .9s ease-out forwards',
              ['--dx']:`${Math.cos(pt.a)*pt.d}px`, ['--dy']:`${Math.sin(pt.a)*pt.d}px` }}>✨</div>
          ))}
        </div>
      )}

      {/* dragging sticker follows nothing fancy — drop on mouseup; ghost cursor */}
      {dragE && (
        <div style={{ position:'fixed', left:0, top:0, pointerEvents:'none', zIndex:50, opacity:0 }}>{dragE}</div>
      )}

      {/* stamp button */}
      {!stamped && cardOpen && placed.length>0 && (
        <button onClick={stamp} aria-label="盖红色印章"
          style={{ position:'absolute', left:'59%', top:'54%', transform:'translate(-50%,-50%)', zIndex:9,
            width:93, height:93, borderRadius:'50%',
            background:'radial-gradient(circle at 40% 35%, #E8556B, #B41E36)',
            border:'4px solid #8E1528', cursor:'pointer', color:'#FFE3E8',
            fontFamily:'var(--font-disp)', fontWeight:900, fontSize:18, lineHeight:1.1,
            boxShadow:'0 6px 0 #6E1020, 0 0 26px rgba(220,40,70,.6)',
            animation:'clue-pulse 1.4s ease-in-out infinite' }}>🔴<br/>盖章</button>
      )}

      {/* flying envelope */}
      {flyAway && (
        <>
          <div style={{ position:'absolute', left:'40%', top:'58%', fontSize:60, zIndex:9,
            filter:'drop-shadow(0 0 18px rgba(255,210,90,.95))',
            animation:'envelope-fly 2s ease-in forwards' }}>💌</div>
          <button onClick={onClue} aria-label="点击小孔雀"
            style={{ position:'absolute', left:'45%', top:'52%', transform:'translate(-50%,-50%)',
              width:'26%', height:'48%', background:'transparent', border:'none', cursor:'pointer',
              borderRadius:'20%', zIndex:7 }}/>
          <div style={{ position:'absolute', left:'50%', top:'9%', transform:'translateX(-50%)', zIndex:9,
            background:'rgba(255,255,255,.94)', border:'3px solid #3a2818', borderRadius:16,
            padding:'10px 22px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
            fontSize:17, boxShadow:'0 4px 0 #3a2818', pointerEvents:'none', textAlign:'center',
            animation:'bob-x 2.2s ease-in-out infinite' }}>
            🎉 邀请卡飞向了大家！点点小孔雀，看看它怎么了
          </div>
        </>
      )}
    </div>
  );
}

function PeacockClueScene({ onClose, onSolved }) {
  const CLUES = [
    { id:'chest', label:'挺胸抬头',         icon:'🦚' },
    { id:'eye',   label:'眼睛亮亮的',       icon:'✨' },
    { id:'smile', label:'嘴角上扬',         icon:'😊' },
    { id:'show',  label:'喜欢展示自己的作品', icon:'🎨' },
  ];
  const [open, setOpen] = React.useState(new Set());
  const allOpen = open.size === CLUES.length;
  const positions = [{x:18,y:18},{x:18,y:52},{x:82,y:18},{x:82,y:52}];
  const QUIZ = [
    { id:'pride',  label:'骄傲', icon:'😎' },
    { id:'calm',   label:'平静', icon:'😌' },
    { id:'shy',    label:'害羞', icon:'🙈' },
    { id:'sad',    label:'难过', icon:'😢' },
  ];
  const [showQuiz, setShowQuiz] = React.useState(false);
  const [picked, setPicked] = React.useState(null);
  const [listening, setListening] = React.useState(false);
  const [voiceText, setVoiceText] = React.useState('');
  const [voiceErr, setVoiceErr] = React.useState('');
  const recRef = React.useRef(null);

  React.useEffect(() => {
    if (allOpen) { const id = setTimeout(()=>setShowQuiz(true), 700); return ()=>clearTimeout(id); }
  }, [allOpen]);

  const pick = (em) => {
    setPicked(em);
    try {
      const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      if (em === 'pride') {
        [523.25,659.25,783.99].forEach((f,i)=>{ const o=ctx.createOscillator(),g=ctx.createGain();
          o.frequency.value=f; o.type='triangle'; o.connect(g); g.connect(ctx.destination);
          const t=ctx.currentTime+i*.12; g.gain.setValueAtTime(.001,t);
          g.gain.exponentialRampToValueAtTime(.2,t+.02); g.gain.exponentialRampToValueAtTime(.001,t+.3);
          o.start(t); o.stop(t+.32); });
      } else {
        const o=ctx.createOscillator(),g=ctx.createGain(); o.frequency.value=180; o.type='sawtooth';
        o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.15,ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.35); o.start(); o.stop(ctx.currentTime+.4);
      }
    } catch(_){}
    if (em === 'pride') setTimeout(()=>onSolved && onSolved(), 1200);
  };

  const startVoice = async () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setVoiceErr('浏览器不支持语音，请用点选'); return; }
    try { const s = await navigator.mediaDevices.getUserMedia({ audio:true }); s.getTracks().forEach(tr=>tr.stop()); }
    catch(e) { setVoiceErr('🎙 请允许使用麦克风'); return; }
    const r = new SR(); r.lang='zh-CN'; r.interimResults=true; r.continuous=true;
    r.onstart=()=>{ setVoiceErr(''); setListening(true); };
    r.onresult=(e)=>{ let text=window.RR_punctuate(e.results); setVoiceText(text);
      const tt=text.toLowerCase();
      if (/骄傲|自豪|pride/i.test(tt)) { pick('pride'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/平静|放松|安静|calm/i.test(tt)) { pick('calm'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/害羞|不好意思|shy/i.test(tt)) { pick('shy'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/难过|伤心|悲伤|sad/i.test(tt)) { pick('sad'); try{r._wantStop=true;r.stop();}catch(_){} } };
    r.onerror=(e)=>{ setListening(false); setVoiceErr(e.error==='no-speech'?'🤫 没听到，再说一次？':''); };
    r.onend=()=>{ if(r._wantStop){ setListening(false); return; } try{ r.start(); }catch(_){ setListening(false); } }; recRef.current=r;
    try { r.start(); } catch(_){ setListening(false); }
  };

  return (
    <div style={{ position:'fixed', inset:0, zIndex:400,
      background:'linear-gradient(180deg,#CFF0E6 0%,#3FB6C4 55%,#2A7FA0 100%)', overflow:'hidden' }}>
      <div style={{ position:'absolute', left:20, top:18, zIndex:5,
        background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
        padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
        fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>🦚 找找小孔雀的情绪线索</div>
      <button onClick={onClose} aria-label="返回"
        style={{ position:'absolute', right:20, top:18, zIndex:5,
          width:54, height:54, background:'#fff', border:'3px solid #3a2818',
          borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div style={{ position:'absolute', left:'5%', right:'5%', top:90,
        bottom: showQuiz ? '38%' : '14%', display:'grid', placeItems:'center', transition:'bottom .4s ease' }}>
        <div style={{ position:'relative', width:'100%', height:'100%' }}>
          <img src={RES("assets/peacock-full.png")} alt="小孔雀"
            style={{ position:'absolute', left:'25%', top:'4%', width:'50%', height:'92%',
              objectFit:'contain', userSelect:'none', zIndex:1,
              filter:'drop-shadow(0 12px 20px rgba(40,110,140,.45))',
              animation:'bob 2.6s ease-in-out infinite' }}/>
          {CLUES.map((c, i) => {
            const opened = open.has(c.id); const p = positions[i];
            return (
              <button key={c.id} onClick={()=>{ setOpen(s => new Set(s).add(c.id));
                try { const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
                  const o=ctx.createOscillator(),g=ctx.createGain(); o.frequency.value=880; o.type='sine';
                  o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.18,ctx.currentTime);
                  g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.18); o.start(); o.stop(ctx.currentTime+.2);
                } catch(_){} }}
              aria-label={c.label}
              style={{ position:'absolute', left:`${p.x}%`, top:`${p.y}%`, transform:'translate(-50%,-50%)',
                padding:'14px 22px', borderRadius:20,
                background: opened ? '#3FB6C4' : '#fff', color: opened ? '#fff' : '#3a2818',
                border:'3px solid #3a2818', boxShadow: opened ? '0 4px 0 #2A7FA0' : '0 4px 0 #3a2818',
                cursor:'pointer', fontFamily:'var(--font-disp)', fontWeight:900, fontSize:17,
                display:'flex', alignItems:'center', gap:10,
                animation: opened ? 'pop-in .4s' : `clue-pulse 1.6s ease-in-out ${i*.2}s infinite`,
                zIndex:4, minWidth:210, justifyContent:'center' }}>
                <span style={{ fontSize:24 }}>{opened ? c.icon : '❓'}</span>
                {opened ? c.label : '情绪线索'}
              </button>
            );
          })}
        </div>
      </div>
      {!allOpen && (
        <div style={{ position:'absolute', left:'50%', bottom:'3%', transform:'translateX(-50%)',
          background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:18,
          padding:'10px 22px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
          fontSize:18, boxShadow:'0 4px 0 #3a2818', animation:'bob-x 2.2s ease-in-out infinite, rr-delay .35s ease .5s both' }}>
          🔎 点开 4 个线索（{open.size}/4），看看小孔雀怎么了
        </div>
      )}
      {showQuiz && (
        <div style={{ position:'absolute', left:0, right:0, bottom:0, top:'62%',
          background:'rgba(255,255,255,.96)', borderTop:'3px solid #3a2818',
          padding:'18px 24px', display:'flex', flexDirection:'column', alignItems:'center', gap:12,
          animation:'pop-in .4s cubic-bezier(.34,1.56,.64,1)', zIndex:6 }}>
          <div className="h2" style={{ fontSize:22, color:'#3a2818' }}>🌟 你猜小孔雀现在是什么心情？</div>
          <div className="tx-en" style={{ color:'#7a5a3a' }}>点一下答案，或对着麦克风说出来 🎙️</div>
          <div className="row" style={{ flexWrap:'wrap', gap:12, justifyContent:'center' }}>
            {QUIZ.map(q => { const sel=picked===q.id; const right=sel&&q.id==='pride'; const wrong=sel&&q.id!=='pride';
              return (
                <button key={q.id} onClick={()=>pick(q.id)}
                  style={{ minWidth:130, padding:'12px 20px',
                    background: right?'#7FC97A':wrong?'#FFB6B6':'#FFFBF2', color: right||wrong?'#fff':'#3a2818',
                    border:'3px solid #3a2818', borderRadius:18,
                    boxShadow:`0 5px 0 ${right?'#4a8a4a':wrong?'#a86060':'#3a2818'}`,
                    fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer',
                    display:'flex', flexDirection:'column', alignItems:'center', gap:2 }}>
                  <div style={{ fontSize:28 }}>{q.icon}</div>{q.label}
                </button>
              ); })}
            <button onClick={listening ? ()=>{ if(recRef.current) recRef.current._wantStop=true; try{recRef.current?.stop();}catch(_){}; setListening(false); } : startVoice}
              style={{ width:66, height:66, borderRadius:'50%', background: listening?'#FFB6B6':'#FFD24D',
                border:'3px solid #3a2818', cursor:'pointer', boxShadow:'0 5px 0 #3a2818', fontSize:28,
                animation: listening ? 'clue-pulse 1s infinite' : 'none' }} aria-label="语音回答">{listening?'🛑':'🎙️'}</button>
          </div>
          {(listening || voiceText) && (
            <div style={{ background:'#FFF6D9', border:'3px dashed #C9881C', borderRadius:14, padding:'10px 18px',
              fontSize:18, fontFamily:'var(--font-disp)', fontWeight:700, color:'#7A4F0F', maxWidth:720, textAlign:'center' }}>
              {listening && !voiceText && '🎙️ 聆听中… 请说话'}{voiceText && <span style={{ fontSize:22 }}>"{voiceText}"</span>}
            </div>
          )}
          {voiceErr && !listening && <div style={{ color:'#C44E4E', fontSize:14 }}>{voiceErr}</div>}
          {picked && picked !== 'pride' && (
            <div style={{ color:'#C44E4E', fontWeight:700, fontSize:15 }}>再看看线索，挺胸抬头、眼睛亮亮、爱展示作品…是哪种心情呢？</div>
          )}
          {picked === 'pride' && <div style={{ color:'#4a8a4a', fontWeight:800, fontSize:18 }}>🎉 答对啦！</div>}
        </div>
      )}
    </div>
  );
}

function PeacockKnowledgeCard({ onContinue }) {
  const [step, setStep] = React.useState('ask');
  const [extra, setExtra] = React.useState('');
  return (
    <div style={{ position:'fixed', inset:0, zIndex:420,
      background:'linear-gradient(180deg,#CFF0E6 0%,#3FB6C4 100%)',
      padding:'24px 32px', display:'flex', flexDirection:'column', overflow:'hidden' }}>
      <button onClick={()=>onContinue('back')} aria-label="返回上一页"
        style={{ position:'absolute', right:20, top:20, zIndex:10, width:56, height:56, background:'#fff',
          border:'3px solid #3a2818', borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:24, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div style={{ alignSelf:'center', background:'#3FB6C4', border:'3px solid #3a2818',
        borderRadius:18, padding:'10px 28px', fontFamily:'var(--font-disp)', fontWeight:900, fontSize:28,
        color:'#fff', boxShadow:'0 5px 0 #2A7FA0' }}>情绪卡片：骄傲 😎</div>
      <div style={{ display:'flex', gap:24, marginTop:18, flex:1, minHeight:0 }}>
        <div style={{ flex:'1 1 50%', background:'linear-gradient(160deg,#FFFBF2,#E2F6F2)', borderRadius:22,
          border:'4px solid #2A7FA0', boxShadow:'0 6px 0 #2A7FA0', padding:20, position:'relative',
          display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
          <div style={{ position:'absolute', top:'5%', left:0, right:0, textAlign:'center',
            fontFamily:'var(--font-disp)', fontWeight:900, fontSize:24, color:'#2A7FA0' }}>💡 骄傲的原因</div>
          <video src={RES("assets/peacock-pride.mp4")} controls playsInline preload="metadata"
            style={{ width:'85%', maxHeight:'53%', objectFit:'contain', marginTop:'auto', marginBottom:'-5%', borderRadius:18,
              filter:'drop-shadow(0 10px 16px rgba(42,127,160,.35))' }}/>
          <div style={{ marginTop:'auto', background:'#fff', border:'3px solid #3a2818', borderRadius:22,
            padding:'12px 16px', maxWidth:'96%', fontFamily:'var(--font-hand)', fontSize:15.5, textAlign:'left',
            boxShadow:'0 4px 0 #3a2818', lineHeight:1.55, maxHeight:'34%', overflow:'auto' }}>
            🦚 我以前总觉得自己跳舞不好看，可是我每天都偷偷练习！今天，我终于能完整跳完舞啦！我觉得自己做得真好！</div>
        </div>
        <div style={{ flex:'1 1 50%', background:'linear-gradient(160deg,#E2F6F2,#C6ECE6)', borderRadius:22,
          border:'4px solid #2A7FA0', boxShadow:'0 6px 0 #2A7FA0', padding:22,
          display:'flex', flexDirection:'column', overflow:'auto' }}>
          <div style={{ fontFamily:'var(--font-disp)', fontWeight:900, color:'#2A7FA0',
            fontSize:26, textAlign:'center', marginTop:8 }}>🌟 骄傲的身体线索</div>
          <div style={{ display:'flex', alignItems:'center', gap:14, marginTop:'auto', marginBottom:'auto', marginLeft:'-6%' }}><img src={RES("assets/peacock-full.png")} alt="" style={{ width:'68%', maxHeight:343, objectFit:'contain', marginLeft:'-5%' }}/><ul style={{ margin:0, padding:0, paddingLeft:18, marginLeft:'-14%', fontSize:21.3, lineHeight:1.9, color:'#3a2818', flex:1 }}>
            <li>挺胸抬头 🦚</li>
            <li>眼睛亮亮的 ✨</li>
            <li>嘴角上扬 😊</li>
            <li>喜欢展示自己的作品 🎨</li>
          </ul>
          </div>
          {step === 'ask' && (
            <div style={{ display:'flex', gap:12, flexWrap:'wrap', marginTop:'auto' }}>
              <button onClick={()=>onContinue('me-too')}
                style={{ flex:'1 1 40%', padding:16, background:'#7FC97A', color:'#fff', border:'3px solid #3a2818',
                  borderRadius:14, boxShadow:'0 4px 0 #4a8a4a', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
                🤝 我也有这种感觉
              </button>
              <button onClick={()=>setStep('otherInput')}
                style={{ flex:'1 1 40%', padding:16, background:'#FFB6E1', color:'#3a2818', border:'3px solid #3a2818',
                  borderRadius:14, boxShadow:'0 4px 0 #b87099', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
                💭 我有另一种感觉
              </button>
            </div>
          )}
          {step === 'otherInput' && (
            <div style={{ display:'flex', flexDirection:'column', gap:10, marginTop:20 }}>
              <VoiceTextArea value={extra} onChange={setExtra} placeholder="比如：我想给大家看、心里美滋滋…"/>
              <button onClick={()=>{ setStep('thanks'); setTimeout(()=>onContinue('other', extra), 1500); }} disabled={!extra.trim()}
                style={{ padding:14, background:extra.trim()?'#3FB6C4':'#eee', color:'#fff', border:'3px solid #3a2818',
                  borderRadius:14, boxShadow:'0 4px 0 #2A7FA0', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18,
                  cursor:extra.trim()?'pointer':'not-allowed' }}>✨ 把我的感受告诉小孔雀</button>
            </div>
          )}
          {step === 'thanks' && (
            <div className="pop-in" style={{ marginTop:18, padding:'18px 20px', background:'#EFF8E5',
              border:'3px solid #7FC97A', borderRadius:14, fontFamily:'var(--font-disp)', fontWeight:800,
              color:'#4a8a4a', fontSize:18, textAlign:'center', boxShadow:'0 4px 0 #4a8a4a' }}>
              🦚 谢谢您，小孔雀听到了你的感受！
            </div>
          )}
        </div>
      </div>
    </div>);
}

function PeacockResponseQuiz({ onDone, onBack, onVisitOthers }) {
  const OPTIONS = [
    { id:'a', text:'你练习了这么久，真的很棒！', good:true },
    { id:'b', text:'有什么好得意的。' },
    { id:'c', text:'骄傲使人落后哦。' },
    { id:'d', text:'这没什么了不起。' },
  ];
  const [picked, setPicked] = React.useState(null);
  const correct = picked && OPTIONS.find(o=>o.id===picked).good;
  const pick = (id) => {
    setPicked(id); const good = OPTIONS.find(o=>o.id===id).good;
    try { const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      if (good) { [523.25,659.25,783.99].forEach((f,i)=>{ const o=ctx.createOscillator(),g=ctx.createGain();
        o.frequency.value=f; o.type='triangle'; o.connect(g); g.connect(ctx.destination); const t=ctx.currentTime+i*.12;
        g.gain.setValueAtTime(.001,t); g.gain.exponentialRampToValueAtTime(.2,t+.02); g.gain.exponentialRampToValueAtTime(.001,t+.3);
        o.start(t); o.stop(t+.32); }); }
      else { const o=ctx.createOscillator(),g=ctx.createGain(); o.frequency.value=180; o.type='sawtooth';
        o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.15,ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.35); o.start(); o.stop(ctx.currentTime+.4); }
    } catch(_){}
  };
  const BADGES = makeBadges('pride');
  return (
    <div style={{ position:'fixed', inset:0, zIndex:430,
      background:'linear-gradient(180deg,#E2F6F2 0%, #C6ECE6 100%)',
      padding:'24px 28px', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'space-evenly', gap:8, overflow:'hidden' }}>
      <button onClick={onBack} aria-label="返回上一页"
        style={{ position:'absolute', right:20, top:20, zIndex:10, width:56, height:56, background:'#fff',
          border:'3px solid #3a2818', borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:24, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div className="h1" style={{ fontSize:24, color:'#2A7FA0', textAlign:'center' }}>💬 小孔雀很骄傲，你会对它说什么？</div>
      <img src={RES("assets/peacock-full.png")} alt="小孔雀" style={{ height:'24vh', maxHeight:255, maxWidth:'56%', objectFit:'contain', objectFit:'contain', animation:'bob 2.4s ease-in-out infinite' }}/>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, width:'min(720px,92vw)', marginTop:30 }}>
        {OPTIONS.map(o => { const sel=picked===o.id; const isC=sel&&o.good; const isW=sel&&!o.good;
          return (
            <button key={o.id} onClick={()=>pick(o.id)}
              style={{ padding:16, background: isC?'#7FC97A':isW?'#FFB6B6':'#FFFBF2', color: isC||isW?'#fff':'#3a2818',
                border:'3px solid #3a2818', borderRadius:18, boxShadow:`0 5px 0 ${isC?'#4a8a4a':isW?'#a86060':'#3a2818'}`,
                cursor:'pointer', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:20 }}>{o.text}</button>
          ); })}
      </div>
      {picked && !correct && (
        <div className="panel pop-in" style={{ maxWidth:520, textAlign:'center', background:'#FFFBF2', border:'3px dashed #C44E4E' }}>
          <div className="h3" style={{ color:'#C44E4E' }}>{window.RR_wrongFb(picked)}</div>
          <button className="btn ghost" style={{ marginTop:10 }} onClick={()=>setPicked(null)}>再想想</button>
        </div>
      )}
      {correct && (
        <div className="panel pop-in" style={{ width:'min(720px,92vw)', textAlign:'center', background:'#EFF8E5', border:'3px solid #7FC97A' }}>
          <div className="h2" style={{ color:'#4a8a4a' }}>🎉 真是温暖的小朋友！</div>
          <div style={{ marginTop:8, color:'#3a2818' }}>{(()=>{const g=BADGES.filter(b=>b.got).length;return g>=12?'太棒啦！12 种情绪你全都认识啦 🌈🎊':`你已经认识了 ${g}/12 种情绪，继续探索吧 🌈`;})()}</div>
          <div style={{ marginTop:14, display:'grid', gridTemplateColumns:'repeat(6, 1fr)', gap:8 }}>
            {BADGES.map(b => (
              <div key={b.id} style={{ background: b.got?'#FFD24D':'#fff', border:`3px solid ${b.got?'#C9881C':'#bbb'}`,
                borderRadius:14, padding:'8px 4px', fontFamily:'var(--font-disp)', fontWeight:800,
                color: b.got?'#7A4F0F':'#999', fontSize:13, opacity: b.got?1:.6,
                animation: b.got?'spot-pulse 1.6s ease-in-out infinite':'none',
                boxShadow: b.got?'0 3px 0 #C9881C':'0 3px 0 #bbb' }}>
                <BadgeIcon b={b}/>{b.label}{b.got?' ✓':''}
              </div>
            ))}
          </div>
          <div style={{ display:'flex', gap:10, marginTop:16, justifyContent:'center', flexWrap:'wrap' }}>
            <button onClick={onVisitOthers}
              style={{ padding:'14px 22px', background:'#3FB6C4', color:'#fff', border:'3px solid #3a2818',
                borderRadius:14, boxShadow:'0 4px 0 #2A7FA0', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
              🏘️ 去其他小动物家做客
            </button>
            <button onClick={onDone}
              style={{ padding:'14px 22px', background:'#7FC97A', color:'#fff', border:'3px solid #3a2818',
                borderRadius:14, boxShadow:'0 4px 0 #4a8a4a', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
              🚂 邀请解锁的小动物上车，前往下一站
            </button>
          </div>
        </div>
      )}
    </div>);
}

function DogRoom({ onClose, onClue }) {
  const REPLIES = [
    '宝贝，爸爸妈妈也很想你！周末就回去看你～',
    '乖宝宝，记得好好吃饭哦，我们爱你！💕',
    '看到你的消息真开心，今晚我们视频好不好？',
    '想你啦！要照顾好自己，我们很快就回来～',
    '宝贝真棒！爸爸妈妈为你骄傲，远远地抱抱你！🤗',
    '收到啦宝贝～天冷多穿衣服，我们一直都在哦。',
  ];
  const [phoneOpen, setPhoneOpen] = React.useState(false);
  const [msgs, setMsgs] = React.useState([]); // {from:'me'|'parent', text}
  const [input, setInput] = React.useState('');
  const [listening, setListening] = React.useState(false);
  const [gotReply, setGotReply] = React.useState(false);
  const recRef = React.useRef(null);
  const scrollRef = React.useRef(null);
  React.useEffect(()=>{ if(scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, [msgs]);
  const ding = (freq) => { try { const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
    const o=ctx.createOscillator(),g=ctx.createGain(); o.frequency.value=freq; o.type='sine';
    o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.16,ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.18); o.start(); o.stop(ctx.currentTime+.2); } catch(_){} };
  const send = () => {
    const text = input.trim(); if (!text) return;
    setMsgs(m => [...m, { from:'me', text }]); setInput(''); ding(880);
    if (listening) { if(recRef.current) recRef.current._wantStop=true; try{recRef.current?.stop();}catch(_){} setListening(false); }
    setTimeout(()=>{ const r = REPLIES[Math.floor(Math.random()*REPLIES.length)];
      setMsgs(m => [...m, { from:'parent', text:r }]); ding(660); setGotReply(true); }, 900);
  };
  const startVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    const r = new SR(); r.lang='zh-CN'; r.interimResults=true; r.continuous=true;
    r._wantStop=false; r._base = input ? input.trim()+' ' : ''; r._full = r._base;
    r.onresult=(e)=>{ const txt=(window.RR_punctuate?window.RR_punctuate(e.results):''); r._full=r._base+txt; setInput(r._full.trim()); };
    r.onerror=()=>{};
    r.onend=()=>{ if(r._wantStop){ setListening(false); return; } r._base=r._full?r._full.trim()+' ':''; try{r.start();}catch(_){ setListening(false); } };
    recRef.current=r; setListening(true); try{ r.start(); }catch(_){ setListening(false); }
  };
  return (
    <div style={{ position:'fixed', inset:0, zIndex:300, background:'#000', overflow:'hidden' }}>
      <img src={RES("assets/dog-room.png")} alt="小狗的家"
        style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover',
          objectPosition:'center', userSelect:'none', filter:'brightness(1.03)' }}/>
      <div style={{ position:'absolute', left:20, top:18, zIndex:10, pointerEvents:'none',
        background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
        padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
        fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>🐶 小狗的家</div>
      <button onClick={onClose} aria-label="返回邻居街"
        style={{ position:'absolute', right:20, top:18, zIndex:10, width:54, height:54, background:'#fff',
          border:'3px solid #3a2818', borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>

      {/* phone hotspot on the table */}
      {!gotReply && (
        <button onClick={()=>setPhoneOpen(true)} aria-label="桌上的手机" className="find-hot"
          style={{ position:'absolute', left:'69%', top:'60%', transform:'translate(-50%,-50%)',
            width:'9%', height:'20%', borderRadius:14, cursor:'pointer', zIndex:7 }}/>
      )}

      {!phoneOpen && !gotReply && (
        <div style={{ position:'absolute', left:'71%', top:'45%', transform:'translateX(-50%)', zIndex:9,
          background:'rgba(255,255,255,.94)', border:'3px solid #3a2818', borderRadius:16,
          padding:'10px 22px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
          fontSize:17, boxShadow:'0 4px 0 #3a2818', textAlign:'center', maxWidth:'40%',
          animation:'bob-x 2.2s ease-in-out infinite, rr-delay .35s ease .5s both' }}>
          📱 小狗很想念爸爸妈妈，点点桌上的手机，帮它发一条微信吧
        </div>
      )}

      {/* WeChat phone modal */}
      {phoneOpen && (
        <div style={{ position:'absolute', inset:0, zIndex:20, background:'rgba(0,0,0,.45)',
          display:'grid', placeItems:'center', animation:'fade-in .25s ease' }}>
          <div style={{ width:'min(360px,90vw)', height:'min(640px,86vh)', background:'#EDEDED',
            borderRadius:32, border:'8px solid #1a1a1a', boxShadow:'0 20px 50px rgba(0,0,0,.5)',
            display:'flex', flexDirection:'column', overflow:'hidden', position:'relative' }}>
            {/* header */}
            <div style={{ background:'#3a7d44', color:'#fff', padding:'14px 16px', display:'flex',
              alignItems:'center', gap:10, fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18 }}>
              <button onClick={()=>setPhoneOpen(false)} aria-label="关闭"
                style={{ background:'transparent', border:'none', color:'#fff', fontSize:22, cursor:'pointer' }}>‹</button>
              💚 爸爸妈妈
              <button onClick={()=>setPhoneOpen(false)} aria-label="关闭微信"
                style={{ marginLeft:'auto', width:30, height:30, borderRadius:'50%',
                  background:'rgba(255,255,255,.25)', border:'none', color:'#fff', fontSize:18,
                  cursor:'pointer', display:'grid', placeItems:'center', lineHeight:1 }}>✕</button>
            </div>
            {/* chat */}
            <div ref={scrollRef} style={{ flex:1, overflowY:'auto', padding:'14px', display:'flex',
              flexDirection:'column', gap:12, background:'#EDEDED' }}>
              <div style={{ alignSelf:'center', background:'#d4d4d4', color:'#555', fontSize:12,
                padding:'2px 10px', borderRadius:8 }}>给爸爸妈妈发消息吧 🐾</div>
              {msgs.map((m,i) => (
                <div key={i} style={{ display:'flex', justifyContent: m.from==='me'?'flex-end':'flex-start', gap:8 }}>
                  {m.from==='parent' && <div style={{ fontSize:26 }}>👨‍👩‍👧</div>}
                  <div style={{ maxWidth:'72%', padding:'9px 13px', borderRadius:14, fontSize:15, lineHeight:1.45,
                    background: m.from==='me'?'#95EC69':'#fff', color:'#1a1a1a',
                    fontFamily:'var(--font-disp)', boxShadow:'0 1px 2px rgba(0,0,0,.1)' }}>{m.text}</div>
                  {m.from==='me' && <div style={{ fontSize:26 }}>🐶</div>}
                </div>
              ))}
            </div>
            {/* input */}
            <div style={{ display:'flex', gap:6, padding:'10px', background:'#F7F7F7', alignItems:'center' }}>
              <button onClick={listening?()=>{ if(recRef.current) recRef.current._wantStop=true; try{recRef.current?.stop();}catch(_){} setListening(false); }:startVoice}
                aria-label="语音" style={{ width:40, height:40, flexShrink:0, borderRadius:'50%',
                  background:listening?'#FFB6B6':'#fff', border:'2px solid #999', cursor:'pointer', fontSize:18 }}>{listening?'🛑':'🎙️'}</button>
              <input value={input} onChange={e=>setInput(e.target.value)}
                onKeyDown={e=>{ if(e.key==='Enter') send(); }}
                placeholder="说点想对爸爸妈妈说的话…"
                style={{ flex:1, padding:'10px 12px', borderRadius:18, border:'2px solid #ccc',
                  fontSize:15, fontFamily:'var(--font-disp)', outline:'none' }}/>
              <button onClick={send} disabled={!input.trim()}
                style={{ padding:'10px 16px', borderRadius:14, background:input.trim()?'#3a7d44':'#bbb', color:'#fff',
                  border:'none', cursor:input.trim()?'pointer':'not-allowed', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:15 }}>发送</button>
            </div>
            {gotReply && (
              <button onClick={()=>{ setPhoneOpen(false); }}
                style={{ position:'absolute', left:'50%', bottom:74, transform:'translateX(-50%)',
                  padding:'10px 20px', background:'#FFD24D', color:'#7A4F0F', border:'3px solid #3a2818',
                  borderRadius:14, boxShadow:'0 4px 0 #C9881C', fontFamily:'var(--font-disp)', fontWeight:800,
                  fontSize:15, cursor:'pointer', whiteSpace:'nowrap' }}>💛 收到回复啦，去看看小狗</button>
            )}
          </div>
        </div>
      )}

      {gotReply && !phoneOpen && (
        <>
          <button onClick={onClue} aria-label="点击小狗"
            style={{ position:'absolute', left:'34%', top:'62%', transform:'translate(-50%,-50%)',
              width:'18%', height:'40%', background:'transparent', border:'none', cursor:'pointer',
              borderRadius:'20%', zIndex:7 }}/>
          <div style={{ position:'absolute', left:'50%', top:'9%', transform:'translateX(-50%)', zIndex:9,
            background:'rgba(255,255,255,.94)', border:'3px solid #3a2818', borderRadius:16,
            padding:'10px 22px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
            fontSize:17, boxShadow:'0 4px 0 #3a2818', pointerEvents:'none', textAlign:'center',
            animation:'bob-x 2.2s ease-in-out infinite' }}>
            💛 点点小狗，看看它怎么了
          </div>
        </>
      )}
    </div>
  );
}

function DogClueScene({ onClose, onSolved }) {
  const CLUES = [
    { id:'sit',   label:'独自安静待着',   icon:'🪑' },
    { id:'corner',label:'喜欢缩在小角落', icon:'🫥' },
    { id:'hug',   label:'抱着自己或玩偶', icon:'🧸' },
    { id:'quiet', label:'没精神，不想说话', icon:'💤' },
  ];
  const [open, setOpen] = React.useState(new Set());
  const allOpen = open.size === CLUES.length;
  const positions = [{x:18,y:18},{x:18,y:52},{x:82,y:18},{x:82,y:52}];
  const QUIZ = [
    { id:'lonely', label:'孤单', icon:'🥲' },
    { id:'angry',  label:'生气', icon:'😠' },
    { id:'rage',   label:'愤怒', icon:'😡' },
    { id:'calm',   label:'平静', icon:'😌' },
  ];
  const [showQuiz, setShowQuiz] = React.useState(false);
  const [picked, setPicked] = React.useState(null);
  const [listening, setListening] = React.useState(false);
  const [voiceText, setVoiceText] = React.useState('');
  const [voiceErr, setVoiceErr] = React.useState('');
  const recRef = React.useRef(null);
  React.useEffect(() => {
    if (allOpen) { const id = setTimeout(()=>setShowQuiz(true), 700); return ()=>clearTimeout(id); }
  }, [allOpen]);
  const pick = (em) => {
    setPicked(em);
    try {
      const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      if (em === 'lonely') {
        [523.25,659.25,783.99].forEach((f,i)=>{ const o=ctx.createOscillator(),g=ctx.createGain();
          o.frequency.value=f; o.type='triangle'; o.connect(g); g.connect(ctx.destination);
          const t=ctx.currentTime+i*.12; g.gain.setValueAtTime(.001,t);
          g.gain.exponentialRampToValueAtTime(.2,t+.02); g.gain.exponentialRampToValueAtTime(.001,t+.3);
          o.start(t); o.stop(t+.32); });
      } else {
        const o=ctx.createOscillator(),g=ctx.createGain(); o.frequency.value=180; o.type='sawtooth';
        o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.15,ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.35); o.start(); o.stop(ctx.currentTime+.4);
      }
    } catch(_){}
    if (em === 'lonely') setTimeout(()=>onSolved && onSolved(), 1200);
  };
  const startVoice = async () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setVoiceErr('浏览器不支持语音，请用点选'); return; }
    try { const s = await navigator.mediaDevices.getUserMedia({ audio:true }); s.getTracks().forEach(tr=>tr.stop()); }
    catch(e) { setVoiceErr('🎙 请允许使用麦克风'); return; }
    const r = new SR(); r.lang='zh-CN'; r.interimResults=true; r.continuous=true;
    r.onstart=()=>{ setVoiceErr(''); setListening(true); };
    r.onresult=(e)=>{ let text=window.RR_punctuate(e.results); setVoiceText(text);
      const tt=text.toLowerCase();
      if (/孤单|寂寞|孤独|想.*妈|lonely/i.test(tt)) { pick('lonely'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/害怕|怕|fear/i.test(tt)) { pick('fear'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/生气|愤怒|angry/i.test(tt)) { pick('angry'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/平静|放松|calm/i.test(tt)) { pick('calm'); try{r._wantStop=true;r.stop();}catch(_){} } };
    r.onerror=(e)=>{ setListening(false); setVoiceErr(e.error==='no-speech'?'🤫 没听到，再说一次？':''); };
    r.onend=()=>{ if(r._wantStop){ setListening(false); return; } try{ r.start(); }catch(_){ setListening(false); } }; recRef.current=r;
    try { r.start(); } catch(_){ setListening(false); }
  };
  return (
    <div style={{ position:'fixed', inset:0, zIndex:400,
      background:'linear-gradient(180deg,#DCE6F0 0%,#88A8C8 60%,#5A7898 100%)', overflow:'hidden' }}>
      <div style={{ position:'absolute', left:20, top:18, zIndex:5,
        background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
        padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
        fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>🐶 找找小狗的情绪线索</div>
      <button onClick={onClose} aria-label="返回"
        style={{ position:'absolute', right:20, top:18, zIndex:5,
          width:54, height:54, background:'#fff', border:'3px solid #3a2818',
          borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div style={{ position:'absolute', left:'5%', right:'5%', top:90,
        bottom: showQuiz ? '38%' : '14%', display:'grid', placeItems:'center', transition:'bottom .4s ease' }}>
        <div style={{ position:'relative', width:'100%', height:'100%' }}>
          <img src={RES("assets/dog-full.png")} alt="小狗"
            style={{ position:'absolute', left:'25%', top:'4%', width:'50%', height:'92%',
              objectFit:'contain', userSelect:'none', zIndex:1,
              filter:'drop-shadow(0 12px 20px rgba(60,90,130,.45))',
              animation:'bob 2.6s ease-in-out infinite' }}/>
          {CLUES.map((c, i) => {
            const opened = open.has(c.id); const p = positions[i];
            return (
              <button key={c.id} onClick={()=>{ setOpen(s => new Set(s).add(c.id));
                try { const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
                  const o=ctx.createOscillator(),g=ctx.createGain(); o.frequency.value=880; o.type='sine';
                  o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.18,ctx.currentTime);
                  g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.18); o.start(); o.stop(ctx.currentTime+.2);
                } catch(_){} }}
              aria-label={c.label}
              style={{ position:'absolute', left:`${p.x}%`, top:`${p.y}%`, transform:'translate(-50%,-50%)',
                padding:'14px 22px', borderRadius:20,
                background: opened ? '#88A8C8' : '#fff', color: opened ? '#fff' : '#3a2818',
                border:'3px solid #3a2818', boxShadow: opened ? '0 4px 0 #5A7898' : '0 4px 0 #3a2818',
                cursor:'pointer', fontFamily:'var(--font-disp)', fontWeight:900, fontSize:17,
                display:'flex', alignItems:'center', gap:10,
                animation: opened ? 'pop-in .4s' : `clue-pulse 1.6s ease-in-out ${i*.2}s infinite`,
                zIndex:4, minWidth:210, justifyContent:'center' }}>
                <span style={{ fontSize:24 }}>{opened ? c.icon : '❓'}</span>
                {opened ? c.label : '情绪线索'}
              </button>
            );
          })}
        </div>
      </div>
      {!allOpen && (
        <div style={{ position:'absolute', left:'50%', bottom:'3%', transform:'translateX(-50%)',
          background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:18,
          padding:'10px 22px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
          fontSize:18, boxShadow:'0 4px 0 #3a2818', animation:'bob-x 2.2s ease-in-out infinite, rr-delay .35s ease .5s both' }}>
          🔎 点开 4 个线索（{open.size}/4），看看小狗怎么了
        </div>
      )}
      {showQuiz && (
        <div style={{ position:'absolute', left:0, right:0, bottom:0, top:'62%',
          background:'rgba(255,255,255,.96)', borderTop:'3px solid #3a2818',
          padding:'18px 24px', display:'flex', flexDirection:'column', alignItems:'center', gap:12,
          animation:'pop-in .4s cubic-bezier(.34,1.56,.64,1)', zIndex:6 }}>
          <div className="h2" style={{ fontSize:22, color:'#3a2818' }}>🌟 你猜小狗现在是什么心情？</div>
          <div className="tx-en" style={{ color:'#7a5a3a' }}>点一下答案，或对着麦克风说出来 🎙️</div>
          <div className="row" style={{ flexWrap:'wrap', gap:12, justifyContent:'center' }}>
            {QUIZ.map(q => { const sel=picked===q.id; const right=sel&&q.id==='lonely'; const wrong=sel&&q.id!=='lonely';
              return (
                <button key={q.id} onClick={()=>pick(q.id)}
                  style={{ minWidth:130, padding:'12px 20px',
                    background: right?'#7FC97A':wrong?'#FFB6B6':'#FFFBF2', color: right||wrong?'#fff':'#3a2818',
                    border:'3px solid #3a2818', borderRadius:18,
                    boxShadow:`0 5px 0 ${right?'#4a8a4a':wrong?'#a86060':'#3a2818'}`,
                    fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer',
                    display:'flex', flexDirection:'column', alignItems:'center', gap:2 }}>
                  <div style={{ fontSize:28 }}>{q.icon}</div>{q.label}
                </button>
              ); })}
            <button onClick={listening ? ()=>{ if(recRef.current) recRef.current._wantStop=true; try{recRef.current?.stop();}catch(_){}; setListening(false); } : startVoice}
              style={{ width:66, height:66, borderRadius:'50%', background: listening?'#FFB6B6':'#FFD24D',
                border:'3px solid #3a2818', cursor:'pointer', boxShadow:'0 5px 0 #3a2818', fontSize:28,
                animation: listening ? 'clue-pulse 1s infinite' : 'none' }} aria-label="语音回答">{listening?'🛑':'🎙️'}</button>
          </div>
          {(listening || voiceText) && (
            <div style={{ background:'#FFF6D9', border:'3px dashed #C9881C', borderRadius:14, padding:'10px 18px',
              fontSize:18, fontFamily:'var(--font-disp)', fontWeight:700, color:'#7A4F0F', maxWidth:720, textAlign:'center' }}>
              {listening && !voiceText && '🎙️ 聆听中… 请说话'}{voiceText && <span style={{ fontSize:22 }}>"{voiceText}"</span>}
            </div>
          )}
          {voiceErr && !listening && <div style={{ color:'#C44E4E', fontSize:14 }}>{voiceErr}</div>}
          {picked && picked !== 'lonely' && (
            <div style={{ color:'#C44E4E', fontWeight:700, fontSize:15 }}>再看看线索，一个人待着、看着全家福、想有人陪…是哪种心情呢？</div>
          )}
          {picked === 'lonely' && <div style={{ color:'#4a8a4a', fontWeight:800, fontSize:18 }}>🎉 答对啦！</div>}
        </div>
      )}
    </div>
  );
}

function DogKnowledgeCard({ onContinue }) {
  const [step, setStep] = React.useState('ask');
  const [extra, setExtra] = React.useState('');
  return (
    <div style={{ position:'fixed', inset:0, zIndex:420,
      background:'linear-gradient(180deg,#DCE6F0 0%,#88A8C8 100%)',
      padding:'24px 32px', display:'flex', flexDirection:'column', overflow:'hidden' }}>
      <button onClick={()=>onContinue('back')} aria-label="返回上一页"
        style={{ position:'absolute', right:20, top:20, zIndex:10, width:56, height:56, background:'#fff',
          border:'3px solid #3a2818', borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:24, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div style={{ alignSelf:'center', background:'#88A8C8', border:'3px solid #3a2818',
        borderRadius:18, padding:'10px 28px', fontFamily:'var(--font-disp)', fontWeight:900, fontSize:28,
        color:'#fff', boxShadow:'0 5px 0 #5A7898' }}>情绪卡片：孤单 🥲</div>
      <div style={{ display:'flex', gap:24, marginTop:18, flex:1, minHeight:0 }}>
        <div style={{ flex:'1 1 50%', background:'linear-gradient(160deg,#FFFBF2,#E8EEF6)', borderRadius:22,
          border:'4px solid #5A7898', boxShadow:'0 6px 0 #5A7898', padding:20, position:'relative',
          display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
          <div style={{ position:'absolute', top:'7%', left:0, right:0, textAlign:'center',
            fontFamily:'var(--font-disp)', fontWeight:900, fontSize:24, color:'#5A7898' }}>💡 孤单的原因</div>
          <video src={RES("assets/dog-lonely.mp4")} controls playsInline preload="metadata"
            style={{ width:'85%', maxHeight:'53%', objectFit:'contain', marginTop:'auto', marginBottom:'-5%', borderRadius:18,
              filter:'drop-shadow(0 10px 16px rgba(90,120,150,.35))' }}/>
          <div style={{ marginTop:'auto', background:'#fff', border:'3px solid #3a2818', borderRadius:22,
            padding:'13px 17px', maxWidth:'95%', fontFamily:'var(--font-hand)', fontSize:16.5, textAlign:'left',
            boxShadow:'0 4px 0 #3a2818', lineHeight:1.55 }}>
            🐶 我已经会自己吃饭、自己睡觉啦。可每到晚上，我还是会有想爸爸妈妈。如果能听到他们的声音，我的心就不会空空的了。</div>
        </div>
        <div style={{ flex:'1 1 50%', background:'linear-gradient(160deg,#E8EEF6,#D2DEEC)', borderRadius:22,
          border:'4px solid #5A7898', boxShadow:'0 6px 0 #5A7898', padding:22,
          display:'flex', flexDirection:'column', overflow:'auto' }}>
          <div style={{ fontFamily:'var(--font-disp)', fontWeight:900, color:'#5A7898',
            fontSize:26, textAlign:'center', marginTop:8 }}>🌟 孤单的身体线索</div>
          <div style={{ display:'flex', alignItems:'center', gap:14, marginTop:'auto', marginBottom:'auto', marginLeft:'-3%' }}><img src={RES("assets/dog-full.png")} alt="" style={{ width:'68%', maxHeight:343, objectFit:'contain' }}/><ul style={{ margin:0, padding:0, paddingLeft:18, marginLeft:'-15%', fontSize:21.3, lineHeight:1.9, color:'#3a2818', flex:1 }}>
            <li>独自安静待着 🪑</li>
            <li>喜欢缩在小角落 🫥</li>
            <li>抱着自己或玩偶 🧸</li>
            <li>没精神，不想说话 💤</li>
          </ul>
          </div>
          {step === 'ask' && (
            <div style={{ display:'flex', gap:12, flexWrap:'wrap', marginTop:'auto' }}>
              <button onClick={()=>onContinue('me-too')}
                style={{ flex:'1 1 40%', padding:16, background:'#7FC97A', color:'#fff', border:'3px solid #3a2818',
                  borderRadius:14, boxShadow:'0 4px 0 #4a8a4a', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
                🤝 我也有这种感觉
              </button>
              <button onClick={()=>setStep('otherInput')}
                style={{ flex:'1 1 40%', padding:16, background:'#FFB6E1', color:'#3a2818', border:'3px solid #3a2818',
                  borderRadius:14, boxShadow:'0 4px 0 #b87099', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
                💭 我有另一种感觉
              </button>
            </div>
          )}
          {step === 'otherInput' && (
            <div style={{ display:'flex', flexDirection:'column', gap:10, marginTop:20 }}>
              <VoiceTextArea value={extra} onChange={setExtra} placeholder="比如：我会想给他们打电话…"/>
              <button onClick={()=>{ setStep('thanks'); setTimeout(()=>onContinue('other', extra), 1500); }} disabled={!extra.trim()}
                style={{ padding:14, background:extra.trim()?'#88A8C8':'#eee', color:'#fff', border:'3px solid #3a2818',
                  borderRadius:14, boxShadow:'0 4px 0 #5A7898', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18,
                  cursor:extra.trim()?'pointer':'not-allowed' }}>✨ 把我的感受告诉小狗</button>
            </div>
          )}
          {step === 'thanks' && (
            <div className="pop-in" style={{ marginTop:18, padding:'18px 20px', background:'#EFF8E5',
              border:'3px solid #7FC97A', borderRadius:14, fontFamily:'var(--font-disp)', fontWeight:800,
              color:'#4a8a4a', fontSize:18, textAlign:'center', boxShadow:'0 4px 0 #4a8a4a' }}>
              🐶 谢谢您，小狗听到了你的感受！
            </div>
          )}
        </div>
      </div>
    </div>);
}

function DogResponseQuiz({ onDone, onBack, onVisitOthers }) {
  const OPTIONS = [
    { id:'a', text:'我来陪陪你吧，我们一起玩！', good:true },
    { id:'b', text:'孤单怕什么，自己待着呗。' },
    { id:'c', text:'别想爸爸妈妈了。' },
    { id:'d', text:'这有什么好难过的。' },
  ];
  const [picked, setPicked] = React.useState(null);
  const correct = picked && OPTIONS.find(o=>o.id===picked).good;
  const pick = (id) => {
    setPicked(id); const good = OPTIONS.find(o=>o.id===id).good;
    try { const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      if (good) { [523.25,659.25,783.99].forEach((f,i)=>{ const o=ctx.createOscillator(),g=ctx.createGain();
        o.frequency.value=f; o.type='triangle'; o.connect(g); g.connect(ctx.destination); const t=ctx.currentTime+i*.12;
        g.gain.setValueAtTime(.001,t); g.gain.exponentialRampToValueAtTime(.2,t+.02); g.gain.exponentialRampToValueAtTime(.001,t+.3);
        o.start(t); o.stop(t+.32); }); }
      else { const o=ctx.createOscillator(),g=ctx.createGain(); o.frequency.value=180; o.type='sawtooth';
        o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.15,ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.35); o.start(); o.stop(ctx.currentTime+.4); }
    } catch(_){}
  };
  const BADGES = makeBadges('lonely');
  return (
    <div style={{ position:'fixed', inset:0, zIndex:430,
      background:'linear-gradient(180deg,#E8EEF6 0%, #D2DEEC 100%)',
      padding:'24px 28px', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'space-evenly', gap:8, overflow:'hidden' }}>
      <button onClick={onBack} aria-label="返回上一页"
        style={{ position:'absolute', right:20, top:20, zIndex:10, width:56, height:56, background:'#fff',
          border:'3px solid #3a2818', borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:24, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div className="h1" style={{ fontSize:24, color:'#5A7898', textAlign:'center' }}>💬 小狗很孤单，你会对它说什么？</div>
      <img src={RES("assets/dog-full.png")} alt="小狗" style={{ height:'14vh', maxHeight:150, maxWidth:'44%', objectFit:'contain', objectFit:'contain', animation:'bob 2.4s ease-in-out infinite' }}/>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, width:'min(720px,92vw)', marginTop:30 }}>
        {OPTIONS.map(o => { const sel=picked===o.id; const isC=sel&&o.good; const isW=sel&&!o.good;
          return (
            <button key={o.id} onClick={()=>pick(o.id)}
              style={{ padding:16, background: isC?'#7FC97A':isW?'#FFB6B6':'#FFFBF2', color: isC||isW?'#fff':'#3a2818',
                border:'3px solid #3a2818', borderRadius:18, boxShadow:`0 5px 0 ${isC?'#4a8a4a':isW?'#a86060':'#3a2818'}`,
                cursor:'pointer', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:20 }}>{o.text}</button>
          ); })}
      </div>
      {picked && !correct && (
        <div className="panel pop-in" style={{ maxWidth:520, textAlign:'center', background:'#FFFBF2', border:'3px dashed #C44E4E' }}>
          <div className="h3" style={{ color:'#C44E4E' }}>{window.RR_wrongFb(picked)}</div>
          <button className="btn ghost" style={{ marginTop:10 }} onClick={()=>setPicked(null)}>再想想</button>
        </div>
      )}
      {correct && (
        <div className="panel pop-in" style={{ width:'min(720px,92vw)', textAlign:'center', background:'#EFF8E5', border:'3px solid #7FC97A' }}>
          <div className="h2" style={{ color:'#4a8a4a' }}>🎉 真是温暖的小朋友！</div>
          <div style={{ marginTop:8, color:'#3a2818' }}>{(()=>{const g=BADGES.filter(b=>b.got).length;return g>=12?'太棒啦！12 种情绪你全都认识啦 🌈🎊':`你已经认识了 ${g}/12 种情绪，继续探索吧 🌈`;})()}</div>
          <div style={{ marginTop:14, display:'grid', gridTemplateColumns:'repeat(6, 1fr)', gap:8 }}>
            {BADGES.map(b => (
              <div key={b.id} style={{ background: b.got?'#FFD24D':'#fff', border:`3px solid ${b.got?'#C9881C':'#bbb'}`,
                borderRadius:14, padding:'8px 4px', fontFamily:'var(--font-disp)', fontWeight:800,
                color: b.got?'#7A4F0F':'#999', fontSize:13, opacity: b.got?1:.6,
                animation: b.got?'spot-pulse 1.6s ease-in-out infinite':'none',
                boxShadow: b.got?'0 3px 0 #C9881C':'0 3px 0 #bbb' }}>
                <BadgeIcon b={b}/>{b.label}{b.got?' ✓':''}
              </div>
            ))}
          </div>
          <div style={{ display:'flex', gap:10, marginTop:16, justifyContent:'center', flexWrap:'wrap' }}>
            <button onClick={onVisitOthers}
              style={{ padding:'14px 22px', background:'#88A8C8', color:'#fff', border:'3px solid #3a2818',
                borderRadius:14, boxShadow:'0 4px 0 #5A7898', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
              🏘️ 去其他小动物家做客
            </button>
            <button onClick={onDone}
              style={{ padding:'14px 22px', background:'#7FC97A', color:'#fff', border:'3px solid #3a2818',
                borderRadius:14, boxShadow:'0 4px 0 #4a8a4a', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
              🚂 邀请解锁的小动物上车，前往下一站
            </button>
          </div>
        </div>
      )}
    </div>);
}

function CatRoom({ onClose, onClue }) {
  const ENCOURAGE = ['加油','你可以','别害怕','不要害怕','我想听','真棒','勇敢','相信','你最棒','弹给我听','慢慢来','没关系'];
  const [phase, setPhase] = React.useState('idle'); // idle | listening | success
  const [hint, setHint] = React.useState('');
  const [heard, setHeard] = React.useState('');
  const [particles, setParticles] = React.useState([]);
  const [flash, setFlash] = React.useState(false);
  const recRef = React.useRef(null);
  const guitarAudioRef = React.useRef(null);
  const succeededRef = React.useRef(false);
  const playGuitar = () => {
    try {
      const a = new Audio(RES("assets/cat-guitar.mp3"));
      a.volume = 0.85;
      guitarAudioRef.current = a;
      a.play().catch(()=>{});
    } catch(_){}
  };
  React.useEffect(()=>()=>{ try{ guitarAudioRef.current && guitarAudioRef.current.pause(); }catch(_){} }, []);
  const succeed = () => {
    if (succeededRef.current) return;
    succeededRef.current = true;
    setPhase('success'); setHint(''); setFlash(true);
    setTimeout(()=>setFlash(false), 600);
    if (recRef.current) { recRef.current._wantStop=true; try{recRef.current.stop();}catch(_){} }
    setTimeout(playGuitar, 900);
    setParticles(Array.from({length:30},(_,i)=>({ id:i, x:Math.random()*100, y:30+Math.random()*60, d:Math.random()*2 })));
  };
  const startListen = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setHint('这个浏览器不支持语音，悄悄点一下小猫也可以哦～'); return; }
    const r = new SR(); r.lang='zh-CN'; r.interimResults=true; r.continuous=true; r._wantStop=false;
    r.onstart=()=>{ setPhase('listening'); setHint('🎙️ 对小猫说句鼓励的话吧，比如"你可以的！"'); };
    r.onresult=(e)=>{ let txt=''; for(const res of e.results) txt+=res[0].transcript; setHeard(txt);
      if (ENCOURAGE.some(k=>txt.includes(k))) succeed();
    };
    r.onerror=(e)=>{ if(e.error==='no-speech') setHint('🤫 没听清，再温柔地说一次好吗？'); };
    r.onend=()=>{ if(r._wantStop) return; try{r.start();}catch(_){} };
    recRef.current=r; try{ r.start(); }catch(_){ setHint('请允许使用麦克风哦～'); }
  };
  React.useEffect(()=>()=>{ if(recRef.current){ recRef.current._wantStop=true; try{recRef.current.stop();}catch(_){} } },[]);
  return (
    <div style={{ position:'fixed', inset:0, zIndex:300, background:'#000', overflow:'hidden' }}>
      <img src={RES(phase==='success' ? "assets/cat-room-guitar.png" : "assets/cat-room.png")} alt="小猫的家"
        style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover',
          objectPosition:'center', userSelect:'none', filter:'brightness(1.03)', transition:'opacity .4s' }}/>
      {phase==='success' && false && (
        <div style={{ position:'absolute', inset:0, background:'radial-gradient(circle at 50% 45%, rgba(255,225,150,.45), transparent 65%)', pointerEvents:'none', zIndex:5, animation:'fade-in 1s' }}/>
      )}
      {flash && (
        <div style={{ position:'absolute', inset:0, background:'#fff', zIndex:30, pointerEvents:'none',
          animation:'cat-flash .6s ease-out forwards' }}/>
      )}
      <div style={{ position:'absolute', left:20, top:18, zIndex:10, pointerEvents:'none',
        background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
        padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
        fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>🐱 小猫的家</div>
      <button onClick={onClose} aria-label="返回邻居街"
        style={{ position:'absolute', right:20, top:18, zIndex:10, width:54, height:54, background:'#fff',
          border:'3px solid #3a2818', borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>

      {/* microphone hotspot (on the stage, center-right) */}
      {phase==='idle' && (
        <>
          <button onClick={startListen} aria-label="麦克风" className="find-hot"
            style={{ position:'absolute', left:'76%', top:'15%', transform:'translate(-50%,-50%)',
              width:'10%', height:'58%', borderRadius:14, cursor:'pointer', zIndex:8 }}/>
          <div style={{ position:'absolute', left:'64%', top:'40%', transform:'translate(-50%,-50%)', zIndex:9,
            background:'rgba(255,255,255,.94)', border:'3px solid #3a2818', borderRadius:16,
            padding:'10px 18px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
            fontSize:16, boxShadow:'0 4px 0 #3a2818', textAlign:'center', maxWidth:'34%',
            animation:'bob-center 2.2s ease-in-out infinite, rr-delay .35s ease .5s both' }}>
            🎤 点点麦克风，对小猫说句鼓励的话，它就会为你弹吉他哦～
          </div>
        </>
      )}

      {(phase==='listening') && (
        <div style={{ position:'absolute', left:'50%', top:'8%', transform:'translateX(-50%)', zIndex:9,
          background:'rgba(255,255,255,.95)', border:'3px solid #3a2818', borderRadius:16,
          padding:'12px 24px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
          fontSize:18, boxShadow:'0 4px 0 #3a2818', textAlign:'center', maxWidth:'80%' }}>
          {hint}{heard && <div style={{ marginTop:6, fontFamily:'var(--font-hand)', color:'#B5739E' }}>"{heard}"</div>}
          <div style={{ marginTop:6, fontSize:13, color:'#8a7a6a' }}>试试："加油" / "你可以的" / "别害怕" / "我想听你演奏"</div>
        </div>
      )}

      {/* guitar performance on success */}
      {phase==='success' && (
        <>
          <div style={{ position:'absolute', left:'50%', top:'13%', transform:'translateX(-50%)', zIndex:10,
            background:'rgba(255,255,255,.95)', border:'3px solid #3a2818', borderRadius:16,
            padding:'10px 22px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
            fontSize:18, boxShadow:'0 4px 0 #3a2818', textAlign:'center' }}>
            🎸 小猫鼓起勇气，为你弹起了吉他～
          </div>
          <button onClick={onClue} aria-label="点击小猫"
            style={{ position:'absolute', inset:0, background:'transparent', border:'none', cursor:'pointer',
              zIndex:9 }}/>
          <div style={{ position:'absolute', left:'50%', top:'40%', transform:'translate(-50%,-50%)', zIndex:10,
            background:'rgba(255,255,255,.94)', border:'3px solid #3a2818', borderRadius:16,
            padding:'8px 18px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
            fontSize:16, boxShadow:'0 4px 0 #3a2818', pointerEvents:'none', textAlign:'center',
            animation:'bob-center 2.2s ease-in-out infinite' }}>
            💕 点点小猫，看看它怎么了
          </div>
        </>
      )}
    </div>
  );
}

function CatClueScene({ onClose, onSolved }) {
  const CLUES = [
    { id:'eye',    label:'不敢看别人眼睛',   icon:'👀' },
    { id:'voice',  label:'说话声音小小的',   icon:'🤏' },
    { id:'hide',   label:'喜欢躲在别人后面', icon:'🙈' },
    { id:'blush',  label:'脸红红的，缩起来', icon:'😳' },
  ];
  const [open, setOpen] = React.useState(new Set());
  const allOpen = open.size === CLUES.length;
  const positions = [{x:18,y:18},{x:18,y:52},{x:82,y:18},{x:82,y:52}];
  const QUIZ = [
    { id:'shy',    label:'害羞', icon:'🙈' },
    { id:'happy',  label:'高兴', icon:'😄' },
    { id:'angry',  label:'生气', icon:'😠' },
    { id:'calm',   label:'平静', icon:'😌' },
  ];
  const [showQuiz, setShowQuiz] = React.useState(false);
  const [picked, setPicked] = React.useState(null);
  const [listening, setListening] = React.useState(false);
  const [voiceText, setVoiceText] = React.useState('');
  const [voiceErr, setVoiceErr] = React.useState('');
  const recRef = React.useRef(null);
  React.useEffect(() => {
    if (allOpen) { const id = setTimeout(()=>setShowQuiz(true), 700); return ()=>clearTimeout(id); }
  }, [allOpen]);
  const pick = (em) => {
    setPicked(em);
    try {
      const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      if (em === 'shy') {
        [523.25,659.25,783.99].forEach((f,i)=>{ const o=ctx.createOscillator(),g=ctx.createGain();
          o.frequency.value=f; o.type='triangle'; o.connect(g); g.connect(ctx.destination);
          const t=ctx.currentTime+i*.12; g.gain.setValueAtTime(.001,t);
          g.gain.exponentialRampToValueAtTime(.2,t+.02); g.gain.exponentialRampToValueAtTime(.001,t+.3);
          o.start(t); o.stop(t+.32); });
      } else {
        const o=ctx.createOscillator(),g=ctx.createGain(); o.frequency.value=180; o.type='sawtooth';
        o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.15,ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.35); o.start(); o.stop(ctx.currentTime+.4);
      }
    } catch(_){}
    if (em === 'shy') setTimeout(()=>onSolved && onSolved(), 1200);
  };
  const startVoice = async () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setVoiceErr('浏览器不支持语音，请用点选'); return; }
    try { const s = await navigator.mediaDevices.getUserMedia({ audio:true }); s.getTracks().forEach(tr=>tr.stop()); }
    catch(e) { setVoiceErr('🎙 请允许使用麦克风'); return; }
    const r = new SR(); r.lang='zh-CN'; r.interimResults=true; r.continuous=true;
    r.onstart=()=>{ setVoiceErr(''); setListening(true); };
    r.onresult=(e)=>{ let text=window.RR_punctuate(e.results); setVoiceText(text);
      const tt=text.toLowerCase();
      if (/害羞|不好意思|害臊|shy/i.test(tt)) { pick('shy'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/高兴|开心|快乐|happy/i.test(tt)) { pick('happy'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/生气|愤怒|angry/i.test(tt)) { pick('angry'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/平静|放松|calm/i.test(tt)) { pick('calm'); try{r._wantStop=true;r.stop();}catch(_){} } };
    r.onerror=(e)=>{ setListening(false); setVoiceErr(e.error==='no-speech'?'🤫 没听到，再说一次？':''); };
    r.onend=()=>{ if(r._wantStop){ setListening(false); return; } try{ r.start(); }catch(_){ setListening(false); } }; recRef.current=r;
    try { r.start(); } catch(_){ setListening(false); }
  };
  return (
    <div style={{ position:'fixed', inset:0, zIndex:400,
      background:'linear-gradient(180deg,#FFF0F6 0%,#FFD6E8 60%,#FFC2DC 100%)', overflow:'hidden' }}>
      <div style={{ position:'absolute', left:20, top:18, zIndex:5,
        background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
        padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
        fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>🐱 找找小猫的情绪线索</div>
      <button onClick={onClose} aria-label="返回"
        style={{ position:'absolute', right:20, top:18, zIndex:5,
          width:54, height:54, background:'#fff', border:'3px solid #3a2818',
          borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div style={{ position:'absolute', left:'5%', right:'5%', top:90,
        bottom: showQuiz ? '38%' : '14%', display:'grid', placeItems:'center', transition:'bottom .4s ease' }}>
        <div style={{ position:'relative', width:'100%', height:'100%' }}>
          <img src={RES("assets/cat-full.png")} alt="小猫"
            style={{ position:'absolute', left:'25%', top:'4%', width:'50%', height:'92%',
              objectFit:'contain', userSelect:'none', zIndex:1,
              filter:'drop-shadow(0 12px 20px rgba(200,130,160,.45))',
              animation:'bob 2.6s ease-in-out infinite' }}/>
          {CLUES.map((c, i) => {
            const opened = open.has(c.id); const p = positions[i];
            return (
              <button key={c.id} onClick={()=>{ setOpen(s => new Set(s).add(c.id));
                try { const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
                  const o=ctx.createOscillator(),g=ctx.createGain(); o.frequency.value=880; o.type='sine';
                  o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.18,ctx.currentTime);
                  g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.18); o.start(); o.stop(ctx.currentTime+.2);
                } catch(_){} }}
              aria-label={c.label}
              style={{ position:'absolute', left:`${p.x}%`, top:`${p.y}%`, transform:'translate(-50%,-50%)',
                padding:'14px 22px', borderRadius:20,
                background: opened ? '#E48FBA' : '#fff', color: opened ? '#fff' : '#3a2818',
                border:'3px solid #3a2818', boxShadow: opened ? '0 4px 0 #B5739E' : '0 4px 0 #3a2818',
                cursor:'pointer', fontFamily:'var(--font-disp)', fontWeight:900, fontSize:17,
                display:'flex', alignItems:'center', gap:10,
                animation: opened ? 'pop-in .4s' : `clue-pulse 1.6s ease-in-out ${i*.2}s infinite`,
                zIndex:4, minWidth:210, justifyContent:'center' }}>
                <span style={{ fontSize:24 }}>{opened ? c.icon : '❓'}</span>
                {opened ? c.label : '情绪线索'}
              </button>
            );
          })}
        </div>
      </div>
      {!allOpen && (
        <div style={{ position:'absolute', left:'50%', bottom:'3%', transform:'translateX(-50%)',
          background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:18,
          padding:'10px 22px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
          fontSize:18, boxShadow:'0 4px 0 #3a2818', animation:'bob-x 2.2s ease-in-out infinite, rr-delay .35s ease .5s both' }}>
          🔎 点开 4 个线索（{open.size}/4），看看小猫怎么了
        </div>
      )}
      {showQuiz && (
        <div style={{ position:'absolute', left:0, right:0, bottom:0, top:'62%',
          background:'rgba(255,255,255,.96)', borderTop:'3px solid #3a2818',
          padding:'18px 24px', display:'flex', flexDirection:'column', alignItems:'center', gap:12,
          animation:'pop-in .4s cubic-bezier(.34,1.56,.64,1)', zIndex:6 }}>
          <div className="h2" style={{ fontSize:22, color:'#3a2818' }}>🌟 你猜小猫现在是什么心情？</div>
          <div className="tx-en" style={{ color:'#7a5a3a' }}>点一下答案，或对着麦克风说出来 🎙️</div>
          <div className="row" style={{ flexWrap:'wrap', gap:12, justifyContent:'center' }}>
            {QUIZ.map(q => { const sel=picked===q.id; const right=sel&&q.id==='shy'; const wrong=sel&&q.id!=='shy';
              return (
                <button key={q.id} onClick={()=>pick(q.id)}
                  style={{ minWidth:130, padding:'12px 20px',
                    background: right?'#7FC97A':wrong?'#FFB6B6':'#FFFBF2', color: right||wrong?'#fff':'#3a2818',
                    border:'3px solid #3a2818', borderRadius:18,
                    boxShadow:`0 5px 0 ${right?'#4a8a4a':wrong?'#a86060':'#3a2818'}`,
                    fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer',
                    display:'flex', flexDirection:'column', alignItems:'center', gap:2 }}>
                  <div style={{ fontSize:28 }}>{q.icon}</div>{q.label}
                </button>
              ); })}
            <button onClick={listening ? ()=>{ if(recRef.current) recRef.current._wantStop=true; try{recRef.current?.stop();}catch(_){}; setListening(false); } : startVoice}
              style={{ width:66, height:66, borderRadius:'50%', background: listening?'#FFB6B6':'#FFD24D',
                border:'3px solid #3a2818', cursor:'pointer', boxShadow:'0 5px 0 #3a2818', fontSize:28,
                animation: listening ? 'clue-pulse 1s infinite' : 'none' }} aria-label="语音回答">{listening?'🛑':'🎙️'}</button>
          </div>
          {(listening || voiceText) && (
            <div style={{ background:'#FFF6D9', border:'3px dashed #C9881C', borderRadius:14, padding:'10px 18px',
              fontSize:18, fontFamily:'var(--font-disp)', fontWeight:700, color:'#7A4F0F', maxWidth:720, textAlign:'center' }}>
              {listening && !voiceText && '🎙️ 聆听中… 请说话'}{voiceText && <span style={{ fontSize:22 }}>"{voiceText}"</span>}
            </div>
          )}
          {voiceErr && !listening && <div style={{ color:'#C44E4E', fontSize:14 }}>{voiceErr}</div>}
          {picked && picked !== 'shy' && (
            <div style={{ color:'#C44E4E', fontWeight:700, fontSize:15 }}>再看看线索，不敢看人、声音小小的、躲起来、脸红红…是哪种心情呢？</div>
          )}
          {picked === 'shy' && <div style={{ color:'#4a8a4a', fontWeight:800, fontSize:18 }}>🎉 答对啦！</div>}
        </div>
      )}
    </div>
  );
}

function CatKnowledgeCard({ onContinue }) {
  const [step, setStep] = React.useState('ask');
  const [extra, setExtra] = React.useState('');
  return (
    <div style={{ position:'fixed', inset:0, zIndex:420,
      background:'linear-gradient(180deg,#FFF0F6 0%,#FFD6E8 100%)',
      padding:'24px 32px', display:'flex', flexDirection:'column', overflow:'hidden' }}>
      <button onClick={()=>onContinue('back')} aria-label="返回上一页"
        style={{ position:'absolute', right:20, top:20, zIndex:10, width:56, height:56, background:'#fff',
          border:'3px solid #3a2818', borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:24, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div style={{ alignSelf:'center', background:'#E48FBA', border:'3px solid #3a2818',
        borderRadius:18, padding:'10px 28px', fontFamily:'var(--font-disp)', fontWeight:900, fontSize:28,
        color:'#fff', boxShadow:'0 5px 0 #B5739E' }}>情绪卡片：害羞 🙈</div>
      <div style={{ display:'flex', gap:24, marginTop:18, flex:1, minHeight:0 }}>
        <div style={{ flex:'1 1 50%', background:'linear-gradient(160deg,#FFFBF2,#FCE4F0)', borderRadius:22,
          border:'4px solid #E48FBA', boxShadow:'0 6px 0 #B5739E', padding:20, position:'relative',
          display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
          <div style={{ position:'absolute', top:'7%', left:0, right:0, textAlign:'center',
            fontFamily:'var(--font-disp)', fontWeight:900, fontSize:24, color:'#B5739E' }}>💡 害羞的原因</div>
          <video src={RES("assets/cat-shy.mp4")} controls playsInline preload="metadata"
            style={{ width:'85%', maxHeight:'53%', objectFit:'contain', marginTop:'auto', marginBottom:'-5%', borderRadius:18,
              filter:'drop-shadow(0 10px 16px rgba(181,115,158,.35))' }}/>
          <div style={{ marginTop:'auto', background:'#fff', border:'3px solid #3a2818', borderRadius:22,
            padding:'13px 17px', maxWidth:'95%', fontFamily:'var(--font-hand)', fontSize:16.5, textAlign:'left',
            boxShadow:'0 4px 0 #3a2818', lineHeight:1.55 }}>
            🐱 其实我已经练习得很好啦！可是大家一看着我，我的脸就会热热的。我总怕自己弹错，被别人听见……</div>
        </div>
        <div style={{ flex:'1 1 50%', background:'linear-gradient(160deg,#FCE4F0,#F8D2E6)', borderRadius:22,
          border:'4px solid #E48FBA', boxShadow:'0 6px 0 #B5739E', padding:22,
          display:'flex', flexDirection:'column', overflow:'auto' }}>
          <div style={{ fontFamily:'var(--font-disp)', fontWeight:900, color:'#B5739E',
            fontSize:26, textAlign:'center', marginTop:8 }}>🌟 害羞的身体线索</div>
          <div style={{ display:'flex', alignItems:'center', gap:14, marginTop:'auto', marginBottom:'auto', marginLeft:'-10%' }}><img src={RES("assets/cat-full.png")} alt="" style={{ width:'68%', maxHeight:343, objectFit:'contain' }}/><ul style={{ margin:0, padding:0, paddingLeft:18, marginLeft:'-15%', fontSize:21.3, lineHeight:1.9, color:'#3a2818', flex:1 }}>
            <li>不敢看别人眼睛 👀</li>
            <li>说话声音小小的 🤏</li>
            <li>喜欢躲在别人后面 🙈</li>
            <li>脸红红的，身体缩起来 😳</li>
          </ul>
          </div>
          {step === 'ask' && (
            <div style={{ display:'flex', gap:12, flexWrap:'wrap', marginTop:'auto' }}>
              <button onClick={()=>onContinue('me-too')}
                style={{ flex:'1 1 40%', padding:16, background:'#7FC97A', color:'#fff', border:'3px solid #3a2818',
                  borderRadius:14, boxShadow:'0 4px 0 #4a8a4a', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
                🤝 我也有这种感觉
              </button>
              <button onClick={()=>setStep('otherInput')}
                style={{ flex:'1 1 40%', padding:16, background:'#FFB6E1', color:'#3a2818', border:'3px solid #3a2818',
                  borderRadius:14, boxShadow:'0 4px 0 #b87099', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
                💭 我有另一种感觉
              </button>
            </div>
          )}
          {step === 'otherInput' && (
            <div style={{ display:'flex', flexDirection:'column', gap:10, marginTop:20 }}>
              <VoiceTextArea value={extra} onChange={setExtra} placeholder="比如：我想先小声练习…"/>
              <button onClick={()=>{ setStep('thanks'); setTimeout(()=>onContinue('other', extra), 1500); }} disabled={!extra.trim()}
                style={{ padding:14, background:extra.trim()?'#E48FBA':'#eee', color:'#fff', border:'3px solid #3a2818',
                  borderRadius:14, boxShadow:'0 4px 0 #B5739E', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18,
                  cursor:extra.trim()?'pointer':'not-allowed' }}>✨ 把我的感受告诉小猫</button>
            </div>
          )}
          {step === 'thanks' && (
            <div className="pop-in" style={{ marginTop:18, padding:'18px 20px', background:'#EFF8E5',
              border:'3px solid #7FC97A', borderRadius:14, fontFamily:'var(--font-disp)', fontWeight:800,
              color:'#4a8a4a', fontSize:18, textAlign:'center', boxShadow:'0 4px 0 #4a8a4a' }}>
              🐱 谢谢您，小猫听到了你的感受！
            </div>
          )}
        </div>
      </div>
    </div>);
}

function CatResponseQuiz({ onDone, onBack, onVisitOthers }) {
  const OPTIONS = [
    { id:'a', text:'慢慢来，我会一直陪着你听～', good:true },
    { id:'b', text:'害羞什么呀，快点弹！' },
    { id:'c', text:'大家都在看你哦。' },
    { id:'d', text:'弹错了会被笑话的。' },
  ];
  const [picked, setPicked] = React.useState(null);
  const correct = picked && OPTIONS.find(o=>o.id===picked).good;
  const pick = (id) => {
    setPicked(id); const good = OPTIONS.find(o=>o.id===id).good;
    try { const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      if (good) { [523.25,659.25,783.99].forEach((f,i)=>{ const o=ctx.createOscillator(),g=ctx.createGain();
        o.frequency.value=f; o.type='triangle'; o.connect(g); g.connect(ctx.destination); const t=ctx.currentTime+i*.12;
        g.gain.setValueAtTime(.001,t); g.gain.exponentialRampToValueAtTime(.2,t+.02); g.gain.exponentialRampToValueAtTime(.001,t+.3);
        o.start(t); o.stop(t+.32); }); }
      else { const o=ctx.createOscillator(),g=ctx.createGain(); o.frequency.value=180; o.type='sawtooth';
        o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.15,ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.35); o.start(); o.stop(ctx.currentTime+.4); }
    } catch(_){}
  };
  const BADGES = makeBadges('shy');
  return (
    <div style={{ position:'fixed', inset:0, zIndex:430,
      background:'linear-gradient(180deg,#FCE4F0 0%, #F8D2E6 100%)',
      padding:'24px 28px', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'space-evenly', gap:8, overflow:'hidden' }}>
      <button onClick={onBack} aria-label="返回上一页"
        style={{ position:'absolute', right:20, top:20, zIndex:10, width:56, height:56, background:'#fff',
          border:'3px solid #3a2818', borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:24, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div className="h1" style={{ fontSize:24, color:'#B5739E', textAlign:'center' }}>💬 小猫有点害羞，你会对它说什么？</div>
      <img src={RES("assets/cat-full.png")} alt="小猫" style={{ height:'14vh', maxHeight:150, maxWidth:'44%', objectFit:'contain', objectFit:'contain', animation:'bob 2.4s ease-in-out infinite' }}/>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, width:'min(720px,92vw)', marginTop:30 }}>
        {OPTIONS.map(o => { const sel=picked===o.id; const isC=sel&&o.good; const isW=sel&&!o.good;
          return (
            <button key={o.id} onClick={()=>pick(o.id)}
              style={{ padding:16, background: isC?'#7FC97A':isW?'#FFB6B6':'#FFFBF2', color: isC||isW?'#fff':'#3a2818',
                border:'3px solid #3a2818', borderRadius:18, boxShadow:`0 5px 0 ${isC?'#4a8a4a':isW?'#a86060':'#3a2818'}`,
                cursor:'pointer', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:20 }}>{o.text}</button>
          ); })}
      </div>
      {picked && !correct && (
        <div className="panel pop-in" style={{ maxWidth:520, textAlign:'center', background:'#FFFBF2', border:'3px dashed #C44E4E' }}>
          <div className="h3" style={{ color:'#C44E4E' }}>{window.RR_wrongFb(picked)}</div>
          <button className="btn ghost" style={{ marginTop:10 }} onClick={()=>setPicked(null)}>再想想</button>
        </div>
      )}
      {correct && (
        <div className="panel pop-in" style={{ width:'min(720px,92vw)', textAlign:'center', background:'#EFF8E5', border:'3px solid #7FC97A' }}>
          <div className="h2" style={{ color:'#4a8a4a' }}>🎉 温柔的鼓励让小猫勇敢起来啦！</div>
          <div style={{ marginTop:8, color:'#3a2818' }}>{(()=>{const g=BADGES.filter(b=>b.got).length;return g>=12?'太棒啦！12 种情绪你全都认识啦 🌈🎊':`你已经认识了 ${g}/12 种情绪，继续探索吧 🌈`;})()}</div>
          <div style={{ marginTop:14, display:'grid', gridTemplateColumns:'repeat(6, 1fr)', gap:8 }}>
            {BADGES.map(b => (
              <div key={b.id} style={{ background: b.got?'#FFD24D':'#fff', border:`3px solid ${b.got?'#C9881C':'#bbb'}`,
                borderRadius:14, padding:'8px 4px', fontFamily:'var(--font-disp)', fontWeight:800,
                color: b.got?'#7A4F0F':'#999', fontSize:13, opacity: b.got?1:.6,
                animation: b.got?'spot-pulse 1.6s ease-in-out infinite':'none',
                boxShadow: b.got?'0 3px 0 #C9881C':'0 3px 0 #bbb' }}>
                <BadgeIcon b={b}/>{b.label}{b.got?' ✓':''}
              </div>
            ))}
          </div>
          <div style={{ display:'flex', gap:10, marginTop:16, justifyContent:'center', flexWrap:'wrap' }}>
            <button onClick={onVisitOthers}
              style={{ padding:'14px 22px', background:'#E48FBA', color:'#fff', border:'3px solid #3a2818',
                borderRadius:14, boxShadow:'0 4px 0 #B5739E', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
              🏘️ 去其他小动物家做客
            </button>
            <button onClick={onDone}
              style={{ padding:'14px 22px', background:'#7FC97A', color:'#fff', border:'3px solid #3a2818',
                borderRadius:14, boxShadow:'0 4px 0 #4a8a4a', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
              🚂 邀请解锁的小动物上车，前往下一站
            </button>
          </div>
        </div>
      )}
    </div>);
}

function PenguinRoom({ onClose, onClue }) {
  const [hits, setHits] = React.useState(0); // 0..3
  const [shards, setShards] = React.useState([]);
  const broken = hits >= 3;
  const ice = (kind) => {
    try {
      const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      if (kind === 'crack') {
        for (let i=0;i<5;i++){ const o=ctx.createOscillator(),g=ctx.createGain();
          o.type='triangle'; o.frequency.value=1800+Math.random()*1800;
          o.connect(g); g.connect(ctx.destination); const t=ctx.currentTime+i*0.03;
          g.gain.setValueAtTime(.16,t); g.gain.exponentialRampToValueAtTime(.001,t+.12);
          o.start(t); o.stop(t+.14); }
      } else { // shatter
        for (let i=0;i<18;i++){ const o=ctx.createOscillator(),g=ctx.createGain();
          o.type='triangle'; o.frequency.value=1200+Math.random()*2600;
          o.connect(g); g.connect(ctx.destination); const t=ctx.currentTime+Math.random()*0.5;
          g.gain.setValueAtTime(.12,t); g.gain.exponentialRampToValueAtTime(.001,t+.18);
          o.start(t); o.stop(t+.2); }
        const o=ctx.createOscillator(),g=ctx.createGain(); o.type='sine'; o.frequency.value=120;
        o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.2,ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.5); o.start(); o.stop(ctx.currentTime+.55);
      }
    } catch(_){}
  };
  const hit = () => {
    if (broken) return;
    const n = hits + 1; setHits(n);
    if (n < 3) { ice('crack'); }
    else {
      ice('shatter');
      setShards(Array.from({length:26},(_,i)=>({ id:i, x:Math.random()*100, y:Math.random()*100,
        a:(Math.random()*2-1)*60, d:60+Math.random()*180, s:14+Math.random()*26, r:Math.random()*360 })));
    }
  };
  // crack overlay strength grows with hits
  return (
    <div style={{ position:'fixed', inset:0, zIndex:300, background:'#0a1026', overflow:'hidden',
      cursor: broken ? 'default' : "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='88' height='88' viewBox='0 0 88 88'%3E%3Ctext y='68' font-size='68'%3E%F0%9F%94%A8%3C/text%3E%3C/svg%3E\") 16 72, pointer" }}>
      {/* broken (warm) room underneath */}
      <img src={RES("assets/penguin-room-broken.png")} alt="企鹅的家"
        style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover',
          objectPosition:'center', userSelect:'none' }}/>
      {/* iced room on top, fades/cracks away as you hit */}
      {!broken && (
        <img src={RES("assets/penguin-room.png")} alt="结冰的房间" onClick={hit}
          style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover',
            objectPosition:'center', userSelect:'none', cursor:'inherit',
            opacity: hits===0?1:hits===1?0.82:0.6,
            filter:`brightness(${1+hits*0.05}) contrast(${1+hits*0.05})`,
            transition:'opacity .4s, filter .4s',
            animation: hits>0 ? 'ice-shake .35s' : 'none' }}/>
      )}
      {/* crack lines overlay */}
      {!broken && hits>0 && (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" onClick={hit}
          style={{ position:'absolute', inset:0, width:'100%', height:'100%', zIndex:3, cursor:'inherit', pointerEvents:'auto' }}>
          {[['M50,0 L48,30 L54,48 L46,70 L50,100'],
            ['M50,40 L25,38 L8,30','M50,40 L75,42 L92,32'],
            ['M50,55 L30,70 L14,92','M50,55 L72,72 L88,94','M48,30 L70,18 L88,8','M48,30 L28,16 L10,8']
           ][Math.min(hits-1,2)].map((d,i)=>(
            <path key={i} d={d} stroke="rgba(220,240,255,.9)" strokeWidth={0.5+hits*0.2} fill="none"
              style={{ filter:'drop-shadow(0 0 2px rgba(180,220,255,.9))' }}/>
          ))}
        </svg>
      )}
      {/* cold mist */}
      {!broken && (
        <div style={{ position:'absolute', inset:0, zIndex:4, pointerEvents:'none',
          background:`radial-gradient(circle at 50% 60%, rgba(200,225,255,${0.05+hits*0.04}), transparent 60%)` }}/>
      )}
      {/* shatter shards */}
      {shards.map(s=>(
        <div key={s.id} style={{ position:'absolute', left:`${s.x}%`, top:`${s.y}%`, zIndex:6,
          width:s.s, height:s.s, pointerEvents:'none',
          background:'linear-gradient(135deg, rgba(220,240,255,.95), rgba(160,200,255,.4))',
          clipPath:'polygon(50% 0,100% 38%,82% 100%,18% 100%,0 38%)',
          transform:`rotate(${s.r}deg)`, animation:'shatter-fly .9s ease-out forwards',
          ['--dx']:`${(s.x<50?-1:1)*s.d}px`, ['--dy']:`${s.d*0.8}px` }}/>
      ))}

      <div style={{ position:'absolute', left:20, top:18, zIndex:10, pointerEvents:'none',
        background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
        padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
        fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>🐧 小企鹅的家</div>
      <button onClick={onClose} aria-label="返回邻居街"
        style={{ position:'absolute', right:20, top:18, zIndex:10, width:54, height:54, background:'#fff',
          border:'3px solid #3a2818', borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>

      {!broken && (
        <div style={{ position:'absolute', left:'50%', top:'8%', transform:'translateX(-50%)', zIndex:9,
          background:'rgba(255,255,255,.94)', border:'3px solid #3a2818', borderRadius:16,
          padding:'10px 22px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
          fontSize:17, boxShadow:'0 4px 0 #3a2818', textAlign:'center', maxWidth:'82%',
          animation:'bob-x 2.2s ease-in-out infinite, rr-delay .35s ease .5s both' }}>
          🧊 房间被冰封住了，敲一敲冰墙，帮小企鹅打开吧（{hits}/3）
        </div>
      )}

      {broken && (
        <>
          <button onClick={onClue} aria-label="点击小企鹅"
            style={{ position:'absolute', left:'50%', top:'62%', transform:'translate(-50%,-50%)',
              width:'18%', height:'34%', background:'transparent', border:'none', cursor:'pointer',
              borderRadius:'20%', zIndex:11 }}/>
          <div style={{ position:'absolute', left:'50%', top:'12%', transform:'translateX(-50%)', zIndex:10,
            background:'rgba(255,255,255,.94)', border:'3px solid #3a2818', borderRadius:16,
            padding:'10px 22px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
            fontSize:17, boxShadow:'0 4px 0 #3a2818', pointerEvents:'none', textAlign:'center',
            animation:'bob-x 2.2s ease-in-out infinite' }}>
            🧊 冰墙碎开啦！点点小企鹅，看看它怎么了
          </div>
        </>
      )}
    </div>
  );
}

function PenguinClueScene({ onClose, onSolved }) {
  const CLUES = [
    { id:'head',  label:'低着头，不想说话', icon:'😔' },
    { id:'eye',   label:'眼神变暗了',       icon:'🌑' },
    { id:'curl',  label:'身体缩起来没精神', icon:'🫥' },
    { id:'push',  label:'把喜欢的东西推远', icon:'🎹' },
  ];
  const [open, setOpen] = React.useState(new Set());
  const allOpen = open.size === CLUES.length;
  const positions = [{x:18,y:18},{x:18,y:52},{x:82,y:18},{x:82,y:52}];
  const QUIZ = [
    { id:'disappoint', label:'失望', icon:'😞' },
      { id:'happy',      label:'高兴', icon:'😄' },
      { id:'pride',      label:'骄傲', icon:'😎' },
      { id:'calm',       label:'平静', icon:'😌' },
  ];
  const [showQuiz, setShowQuiz] = React.useState(false);
  const [picked, setPicked] = React.useState(null);
  const [listening, setListening] = React.useState(false);
  const [voiceText, setVoiceText] = React.useState('');
  const [voiceErr, setVoiceErr] = React.useState('');
  const recRef = React.useRef(null);
  React.useEffect(() => {
    if (allOpen) { const id = setTimeout(()=>setShowQuiz(true), 700); return ()=>clearTimeout(id); }
  }, [allOpen]);
  const pick = (em) => {
    setPicked(em);
    try {
      const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      if (em === 'disappoint') {
        [523.25,659.25,783.99].forEach((f,i)=>{ const o=ctx.createOscillator(),g=ctx.createGain();
          o.frequency.value=f; o.type='triangle'; o.connect(g); g.connect(ctx.destination);
          const t=ctx.currentTime+i*.12; g.gain.setValueAtTime(.001,t);
          g.gain.exponentialRampToValueAtTime(.2,t+.02); g.gain.exponentialRampToValueAtTime(.001,t+.3);
          o.start(t); o.stop(t+.32); });
      } else {
        const o=ctx.createOscillator(),g=ctx.createGain(); o.frequency.value=180; o.type='sawtooth';
        o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.15,ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.35); o.start(); o.stop(ctx.currentTime+.4);
      }
    } catch(_){}
    if (em === 'disappoint') setTimeout(()=>onSolved && onSolved(), 1200);
  };
  const startVoice = async () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setVoiceErr('浏览器不支持语音，请用点选'); return; }
    try { const s = await navigator.mediaDevices.getUserMedia({ audio:true }); s.getTracks().forEach(tr=>tr.stop()); }
    catch(e) { setVoiceErr('🎙 请允许使用麦克风'); return; }
    const r = new SR(); r.lang='zh-CN'; r.interimResults=true; r.continuous=true;
    r.onstart=()=>{ setVoiceErr(''); setListening(true); };
    r.onresult=(e)=>{ let text=window.RR_punctuate(e.results); setVoiceText(text);
      const tt=text.toLowerCase();
      if (/失望|灰心|泄气|disappoint/i.test(tt)) { pick('disappoint'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/高兴|开心|快乐|happy/i.test(tt)) { pick('happy'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/骄傲|自豪|pride/i.test(tt)) { pick('pride'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/平静|放松|calm/i.test(tt)) { pick('calm'); try{r._wantStop=true;r.stop();}catch(_){} } };
    r.onerror=(e)=>{ setListening(false); setVoiceErr(e.error==='no-speech'?'🤫 没听到，再说一次？':''); };
    r.onend=()=>{ if(r._wantStop){ setListening(false); return; } try{ r.start(); }catch(_){ setListening(false); } }; recRef.current=r;
    try { r.start(); } catch(_){ setListening(false); }
  };
  return (
    <div style={{ position:'fixed', inset:0, zIndex:400,
      background:'linear-gradient(180deg,#EDE9FB 0%,#C9BEEC 60%,#A89BD4 100%)', overflow:'hidden' }}>
      <div style={{ position:'absolute', left:20, top:18, zIndex:5,
        background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
        padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
        fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>🐧 找找小企鹅的情绪线索</div>
      <button onClick={onClose} aria-label="返回"
        style={{ position:'absolute', right:20, top:18, zIndex:5,
          width:54, height:54, background:'#fff', border:'3px solid #3a2818',
          borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div style={{ position:'absolute', left:'5%', right:'5%', top:90,
        bottom: showQuiz ? '38%' : '14%', display:'grid', placeItems:'center', transition:'bottom .4s ease' }}>
        <div style={{ position:'relative', width:'100%', height:'100%' }}>
          <img src={RES("assets/penguin-full.png")} alt="小企鹅"
            style={{ position:'absolute', left:'25%', top:'4%', width:'50%', height:'92%',
              objectFit:'contain', userSelect:'none', zIndex:1,
              filter:'drop-shadow(0 12px 20px rgba(120,110,170,.45))',
              animation:'bob 2.6s ease-in-out infinite' }}/>
          {CLUES.map((c, i) => {
            const opened = open.has(c.id); const p = positions[i];
            return (
              <button key={c.id} onClick={()=>{ setOpen(s => new Set(s).add(c.id));
                try { const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
                  const o=ctx.createOscillator(),g=ctx.createGain(); o.frequency.value=880; o.type='sine';
                  o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.18,ctx.currentTime);
                  g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.18); o.start(); o.stop(ctx.currentTime+.2);
                } catch(_){} }}
              aria-label={c.label}
              style={{ position:'absolute', left:`${p.x}%`, top:`${p.y}%`, transform:'translate(-50%,-50%)',
                padding:'14px 22px', borderRadius:20,
                background: opened ? '#9183C4' : '#fff', color: opened ? '#fff' : '#3a2818',
                border:'3px solid #3a2818', boxShadow: opened ? '0 4px 0 #6E5FA0' : '0 4px 0 #3a2818',
                cursor:'pointer', fontFamily:'var(--font-disp)', fontWeight:900, fontSize:17,
                display:'flex', alignItems:'center', gap:10,
                animation: opened ? 'pop-in .4s' : `clue-pulse 1.6s ease-in-out ${i*.2}s infinite`,
                zIndex:4, minWidth:210, justifyContent:'center' }}>
                <span style={{ fontSize:24 }}>{opened ? c.icon : '❓'}</span>
                {opened ? c.label : '情绪线索'}
              </button>
            );
          })}
        </div>
      </div>
      {!allOpen && (
        <div style={{ position:'absolute', left:'50%', bottom:'3%', transform:'translateX(-50%)',
          background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:18,
          padding:'10px 22px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
          fontSize:18, boxShadow:'0 4px 0 #3a2818', animation:'bob-x 2.2s ease-in-out infinite, rr-delay .35s ease .5s both' }}>
          🔎 点开 4 个线索（{open.size}/4），看看小企鹅怎么了
        </div>
      )}
      {showQuiz && (
        <div style={{ position:'absolute', left:0, right:0, bottom:0, top:'62%',
          background:'rgba(255,255,255,.96)', borderTop:'3px solid #3a2818',
          padding:'18px 24px', display:'flex', flexDirection:'column', alignItems:'center', gap:12,
          animation:'pop-in .4s cubic-bezier(.34,1.56,.64,1)', zIndex:6 }}>
          <div className="h2" style={{ fontSize:22, color:'#3a2818' }}>🌟 你猜小企鹅现在是什么心情？</div>
          <div className="tx-en" style={{ color:'#7a5a3a' }}>点一下答案，或对着麦克风说出来 🎙️</div>
          <div className="row" style={{ flexWrap:'wrap', gap:12, justifyContent:'center' }}>
            {QUIZ.map(q => { const sel=picked===q.id; const right=sel&&q.id==='disappoint'; const wrong=sel&&q.id!=='disappoint';
              return (
                <button key={q.id} onClick={()=>pick(q.id)}
                  style={{ minWidth:130, padding:'12px 20px',
                    background: right?'#7FC97A':wrong?'#FFB6B6':'#FFFBF2', color: right||wrong?'#fff':'#3a2818',
                    border:'3px solid #3a2818', borderRadius:18,
                    boxShadow:`0 5px 0 ${right?'#4a8a4a':wrong?'#a86060':'#3a2818'}`,
                    fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer',
                    display:'flex', flexDirection:'column', alignItems:'center', gap:2 }}>
                  <div style={{ fontSize:28 }}>{q.icon}</div>{q.label}
                </button>
              ); })}
            <button onClick={listening ? ()=>{ if(recRef.current) recRef.current._wantStop=true; try{recRef.current?.stop();}catch(_){}; setListening(false); } : startVoice}
              style={{ width:66, height:66, borderRadius:'50%', background: listening?'#FFB6B6':'#FFD24D',
                border:'3px solid #3a2818', cursor:'pointer', boxShadow:'0 5px 0 #3a2818', fontSize:28,
                animation: listening ? 'clue-pulse 1s infinite' : 'none' }} aria-label="语音回答">{listening?'🛑':'🎙️'}</button>
          </div>
          {(listening || voiceText) && (
            <div style={{ background:'#FFF6D9', border:'3px dashed #C9881C', borderRadius:14, padding:'10px 18px',
              fontSize:18, fontFamily:'var(--font-disp)', fontWeight:700, color:'#7A4F0F', maxWidth:720, textAlign:'center' }}>
              {listening && !voiceText && '🎙️ 聆听中… 请说话'}{voiceText && <span style={{ fontSize:22 }}>"{voiceText}"</span>}
            </div>
          )}
          {voiceErr && !listening && <div style={{ color:'#C44E4E', fontSize:14 }}>{voiceErr}</div>}
          {picked && picked !== 'disappoint' && (
            <div style={{ color:'#C44E4E', fontWeight:700, fontSize:15 }}>再看看线索，低着头、眼神暗暗的、把喜欢的东西推远…是哪种心情呢？</div>
          )}
          {picked === 'disappoint' && <div style={{ color:'#4a8a4a', fontWeight:800, fontSize:18 }}>🎉 答对啦！</div>}
        </div>
      )}
    </div>
  );
}

function PenguinKnowledgeCard({ onContinue }) {
  const [step, setStep] = React.useState('ask');
  const [extra, setExtra] = React.useState('');
  return (
    <div style={{ position:'fixed', inset:0, zIndex:420,
      background:'linear-gradient(180deg,#EDE9FB 0%,#C9BEEC 100%)',
      padding:'24px 32px', display:'flex', flexDirection:'column', overflow:'hidden' }}>
      <button onClick={()=>onContinue('back')} aria-label="返回上一页"
        style={{ position:'absolute', right:20, top:20, zIndex:10, width:56, height:56, background:'#fff',
          border:'3px solid #3a2818', borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:24, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div style={{ alignSelf:'center', background:'#9183C4', border:'3px solid #3a2818',
        borderRadius:18, padding:'10px 28px', fontFamily:'var(--font-disp)', fontWeight:900, fontSize:28,
        color:'#fff', boxShadow:'0 5px 0 #6E5FA0' }}>情绪卡片：失望 😞</div>
      <div style={{ display:'flex', gap:24, marginTop:18, flex:1, minHeight:0 }}>
        <div style={{ flex:'1 1 50%', background:'linear-gradient(160deg,#FFFBF2,#EDE9FB)', borderRadius:22,
          border:'4px solid #9183C4', boxShadow:'0 6px 0 #6E5FA0', padding:20, position:'relative',
          display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
          <div style={{ position:'absolute', top:'7%', left:0, right:0, textAlign:'center',
            fontFamily:'var(--font-disp)', fontWeight:900, fontSize:24, color:'#6E5FA0' }}>💡 失望的原因</div>
          <video src={RES("assets/penguin-disappoint.mp4")} controls playsInline preload="metadata"
            style={{ width:'85%', maxHeight:'53%', objectFit:'contain', marginTop:'auto', marginBottom:'-5%', borderRadius:18,
              filter:'drop-shadow(0 10px 16px rgba(110,95,160,.35))' }}/>
          <div style={{ marginTop:'auto', background:'#fff', border:'3px solid #3a2818', borderRadius:22,
            padding:'13px 17px', maxWidth:'95%', fontFamily:'var(--font-hand)', fontSize:16, textAlign:'left',
            boxShadow:'0 4px 0 #3a2818', lineHeight:1.5 }}>
            🐧 不知道为什么，我最近总是越练越容易出错，我对自己很失望。现在，我连乐器都不想碰了，只想把自己藏起来。</div>
        </div>
        <div style={{ flex:'1 1 50%', background:'linear-gradient(160deg,#EDE9FB,#DCD3F2)', borderRadius:22,
          border:'4px solid #9183C4', boxShadow:'0 6px 0 #6E5FA0', padding:22,
          display:'flex', flexDirection:'column', overflow:'auto' }}>
          <div style={{ fontFamily:'var(--font-disp)', fontWeight:900, color:'#6E5FA0',
            fontSize:26, textAlign:'center', marginTop:8 }}>🌟 失望的身体线索</div>
          <div style={{ display:'flex', alignItems:'center', gap:14, marginTop:'auto', marginBottom:'auto', marginLeft:'-6%' }}><img src={RES("assets/penguin-full.png")} alt="" style={{ width:'68%', maxHeight:343, objectFit:'contain' }}/><ul style={{ margin:0, padding:0, paddingLeft:18, marginLeft:'-15%', fontSize:21.3, lineHeight:1.9, color:'#3a2818', flex:1 }}>
            <li>低着头，不想说话 😔</li>
            <li>眼神变暗了 🌑</li>
            <li>身体缩起来，没精神 🫥</li>
            <li>把原本喜欢的东西推远 🎹</li>
          </ul>
          </div>
          {step === 'ask' && (
            <div style={{ display:'flex', gap:12, flexWrap:'wrap', marginTop:'auto' }}>
              <button onClick={()=>onContinue('me-too')}
                style={{ flex:'1 1 40%', padding:16, background:'#7FC97A', color:'#fff', border:'3px solid #3a2818',
                  borderRadius:14, boxShadow:'0 4px 0 #4a8a4a', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
                🤝 我也有这种感觉
              </button>
              <button onClick={()=>setStep('otherInput')}
                style={{ flex:'1 1 40%', padding:16, background:'#FFB6E1', color:'#3a2818', border:'3px solid #3a2818',
                  borderRadius:14, boxShadow:'0 4px 0 #b87099', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
                💭 我有另一种感觉
              </button>
            </div>
          )}
          {step === 'otherInput' && (
            <div style={{ display:'flex', flexDirection:'column', gap:10, marginTop:20 }}>
              <VoiceTextArea value={extra} onChange={setExtra} placeholder="比如：我会想休息一下再试…"/>
              <button onClick={()=>{ setStep('thanks'); setTimeout(()=>onContinue('other', extra), 1500); }} disabled={!extra.trim()}
                style={{ padding:14, background:extra.trim()?'#9183C4':'#eee', color:'#fff', border:'3px solid #3a2818',
                  borderRadius:14, boxShadow:'0 4px 0 #6E5FA0', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18,
                  cursor:extra.trim()?'pointer':'not-allowed' }}>✨ 把我的感受告诉小企鹅</button>
            </div>
          )}
          {step === 'thanks' && (
            <div className="pop-in" style={{ marginTop:18, padding:'18px 20px', background:'#EFF8E5',
              border:'3px solid #7FC97A', borderRadius:14, fontFamily:'var(--font-disp)', fontWeight:800,
              color:'#4a8a4a', fontSize:18, textAlign:'center', boxShadow:'0 4px 0 #4a8a4a' }}>
              🐧 谢谢您，小企鹅听到了你的感受！
            </div>
          )}
        </div>
      </div>
    </div>);
}

function PenguinResponseQuiz({ onDone, onBack, onVisitOthers }) {
  const OPTIONS = [
    { id:'a', text:'没练好没关系，慢慢来，我陪你一起。', good:true },
    { id:'b', text:'练这么久还不行，你太笨啦。' },
    { id:'c', text:'别人都比你厉害多了。' },
    { id:'d', text:'不想练就别练了呗。' },
  ];
  const [picked, setPicked] = React.useState(null);
  const correct = picked && OPTIONS.find(o=>o.id===picked).good;
  const pick = (id) => {
    setPicked(id); const good = OPTIONS.find(o=>o.id===id).good;
    try { const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      if (good) { [523.25,659.25,783.99].forEach((f,i)=>{ const o=ctx.createOscillator(),g=ctx.createGain();
        o.frequency.value=f; o.type='triangle'; o.connect(g); g.connect(ctx.destination); const t=ctx.currentTime+i*.12;
        g.gain.setValueAtTime(.001,t); g.gain.exponentialRampToValueAtTime(.2,t+.02); g.gain.exponentialRampToValueAtTime(.001,t+.3);
        o.start(t); o.stop(t+.32); }); }
      else { const o=ctx.createOscillator(),g=ctx.createGain(); o.frequency.value=180; o.type='sawtooth';
        o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.15,ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.35); o.start(); o.stop(ctx.currentTime+.4); }
    } catch(_){}
  };
  const BADGES = makeBadges('disappoint');
  return (
    <div style={{ position:'fixed', inset:0, zIndex:430,
      background:'linear-gradient(180deg,#EDE9FB 0%, #DCD3F2 100%)',
      padding:'24px 28px', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'space-evenly', gap:8, overflow:'hidden' }}>
      <button onClick={onBack} aria-label="返回上一页"
        style={{ position:'absolute', right:20, top:20, zIndex:10, width:56, height:56, background:'#fff',
          border:'3px solid #3a2818', borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:24, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div className="h1" style={{ fontSize:24, color:'#6E5FA0', textAlign:'center' }}>💬 小企鹅很失望，你会对它说什么？</div>
      <img src={RES("assets/penguin-full.png")} alt="小企鹅" style={{ height:'14vh', maxHeight:150, maxWidth:'44%', objectFit:'contain', objectFit:'contain', animation:'bob 2.4s ease-in-out infinite' }}/>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, width:'min(720px,92vw)', marginTop:30 }}>
        {OPTIONS.map(o => { const sel=picked===o.id; const isC=sel&&o.good; const isW=sel&&!o.good;
          return (
            <button key={o.id} onClick={()=>pick(o.id)}
              style={{ padding:16, background: isC?'#7FC97A':isW?'#FFB6B6':'#FFFBF2', color: isC||isW?'#fff':'#3a2818',
                border:'3px solid #3a2818', borderRadius:18, boxShadow:`0 5px 0 ${isC?'#4a8a4a':isW?'#a86060':'#3a2818'}`,
                cursor:'pointer', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:20 }}>{o.text}</button>
          ); })}
      </div>
      {picked && !correct && (
        <div className="panel pop-in" style={{ maxWidth:520, textAlign:'center', background:'#FFFBF2', border:'3px dashed #C44E4E' }}>
          <div className="h3" style={{ color:'#C44E4E' }}>{window.RR_wrongFb(picked)}</div>
          <button className="btn ghost" style={{ marginTop:10 }} onClick={()=>setPicked(null)}>再想想</button>
        </div>
      )}
      {correct && (
        <div className="panel pop-in" style={{ width:'min(720px,92vw)', textAlign:'center', background:'#EFF8E5', border:'3px solid #7FC97A' }}>
          <div className="h2" style={{ color:'#4a8a4a' }}>🎉 你的鼓励让小企鹅又有了勇气！</div>
          <div style={{ marginTop:8, color:'#3a2818' }}>{(()=>{const g=BADGES.filter(b=>b.got).length;return g>=12?'太棒啦！12 种情绪你全都认识啦 🌈🎊':`你已经认识了 ${g}/12 种情绪，继续探索吧 🌈`;})()}</div>
          <div style={{ marginTop:14, display:'grid', gridTemplateColumns:'repeat(6, 1fr)', gap:8 }}>
            {BADGES.map(b => (
              <div key={b.id} style={{ background: b.got?'#FFD24D':'#fff', border:`3px solid ${b.got?'#C9881C':'#bbb'}`,
                borderRadius:14, padding:'8px 4px', fontFamily:'var(--font-disp)', fontWeight:800,
                color: b.got?'#7A4F0F':'#999', fontSize:13, opacity: b.got?1:.6,
                animation: b.got?'spot-pulse 1.6s ease-in-out infinite':'none',
                boxShadow: b.got?'0 3px 0 #C9881C':'0 3px 0 #bbb' }}>
                <BadgeIcon b={b}/>{b.label}{b.got?' ✓':''}
              </div>
            ))}
          </div>
          <div style={{ display:'flex', gap:10, marginTop:16, justifyContent:'center', flexWrap:'wrap' }}>
            <button onClick={onVisitOthers}
              style={{ padding:'14px 22px', background:'#9183C4', color:'#fff', border:'3px solid #3a2818',
                borderRadius:14, boxShadow:'0 4px 0 #6E5FA0', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
              🏘️ 去其他小动物家做客
            </button>
            <button onClick={onDone}
              style={{ padding:'14px 22px', background:'#7FC97A', color:'#fff', border:'3px solid #3a2818',
                borderRadius:14, boxShadow:'0 4px 0 #4a8a4a', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
              🚂 邀请解锁的小动物上车，前往下一站
            </button>
          </div>
        </div>
      )}
    </div>);
}

function TurtleRoom({ onClose, onClue }) {
  const [phase, setPhase] = React.useState('idle'); // idle | pond
  const [ripples, setRipples] = React.useState([]);
  const [touches, setTouches] = React.useState(0);
  const idRef = React.useRef(0);
  const pondRef = React.useRef(null);
  const lit = touches >= 5;
  // soft bell with long sustain + gentle echo (延音), low volume, ethereal
  const chime = (freqs, vol, dur) => {
    try {
      const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      const V = vol == null ? 0.05 : vol;
      const D = dur == null ? 1.8 : dur;
      const master = ctx.createGain(); master.gain.value = 1; master.connect(ctx.destination);
      // simple echo for ethereal tail
      const delay = ctx.createDelay(); delay.delayTime.value = 0.28;
      const fb = ctx.createGain(); fb.gain.value = 0.32;
      delay.connect(fb); fb.connect(delay); delay.connect(master);
      freqs.forEach((f,i)=>{
        const o=ctx.createOscillator(), g=ctx.createGain();
        o.type='sine'; o.frequency.value=f;
        o.connect(g); g.connect(master); g.connect(delay);
        const t=ctx.currentTime + i*0.07;
        g.gain.setValueAtTime(.0001,t);
        g.gain.exponentialRampToValueAtTime(V, t+0.04);   // soft attack
        g.gain.exponentialRampToValueAtTime(.0001, t+D);  // long sustain/decay
        o.start(t); o.stop(t+D+0.1);
      });
    } catch(_){}
  };
  const drip = () => {
    // gentle water "ploink": softly varied pitch each time, very quiet
    const f = [1175,1318,1480,988][Math.floor(Math.random()*4)];
    chime([f], 0.026, 1.3);
  };
  // objects floating on the pond (positions in % of pond box) + their signature chime
  const OBJ = [
    { id:'lotus1', x:33, y:24, e:'🌸', kind:'lotus' },
    { id:'lotus2', x:62, y:30, e:'🌸', kind:'lotus' },
    { id:'lotus3', x:30, y:62, e:'🌸', kind:'lotus' },
    { id:'lotus4', x:60, y:72, e:'🌸', kind:'lotus' },
    { id:'lamp1',  x:46, y:38, e:'🏮', kind:'lamp' },
    { id:'lamp2',  x:74, y:46, e:'🏮', kind:'lamp' },
    { id:'lamp3',  x:42, y:82, e:'🏮', kind:'lamp' },
    { id:'pad1',   x:52, y:34, e:'🍃', kind:'pad' },
    { id:'pad2',   x:24, y:46, e:'🍃', kind:'pad' },
    { id:'pad3',   x:66, y:60, e:'🍃', kind:'pad' },
  ];
  const playObj = (kind) => {
    // healing palette: each object picks a random soothing variant
    if (kind==='lotus') {
      // singing-bowl / crystal bell shimmer
      const v = [[1568,2093],[1760,2349],[1318,1976],[2093,3136]][Math.floor(Math.random()*4)];
      chime(v, 0.04, 2.6);
    } else if (kind==='lamp') {
      // warm gentle chord (钵/和弦)
      const v = [[392,523,659],[349,440,523],[294,440,587]][Math.floor(Math.random()*3)];
      chime(v, 0.034, 3.0);
    } else if (kind==='pad') {
      // wood-fish "tok" — short, dry, low
      woodfish();
    }
  };
  // wooden-fish / temple-block knock: very short low pluck
  const woodfish = () => {
    try {
      const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      const o=ctx.createOscillator(), g=ctx.createGain();
      o.type='triangle'; o.frequency.setValueAtTime(320,ctx.currentTime);
      o.frequency.exponentialRampToValueAtTime(150, ctx.currentTime+0.08);
      o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(.0001,ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(.06, ctx.currentTime+0.008);
      g.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime+0.22);
      o.start(); o.stop(ctx.currentTime+0.26);
    } catch(_){}
  };
  const [hitObjs, setHitObjs] = React.useState({}); // id -> last-hit time for glow
  const lastRef = React.useRef(0);
  const touchWater = (e) => {
    if (!pondRef.current) return;
    const now = performance.now();
    if (now - lastRef.current < 280) return; lastRef.current = now;
    const r = pondRef.current.getBoundingClientRect();
    const p = e.touches ? e.touches[0] : e;
    const x = ((p.clientX - r.left)/r.width)*100;
    const y = ((p.clientY - r.top)/r.height)*100;
    if (x<0||x>100||y<0||y>100) return;
    const id = idRef.current++;
    setRipples(rs => [...rs, { id, x, y }]);
    setTimeout(()=>setRipples(rs => rs.filter(r=>r.id!==id)), 2600);
    setTouches(t => t+1);
    // exactly one sound per ripple: nearest object's chime if close, otherwise a water drip
    let nearest = null, nd = 99;
    OBJ.forEach(o => { const d = Math.hypot(o.x - x, o.y - y); if (d < nd) { nd = d; nearest = o; } });
    if (nearest && nd < 16) {
      playObj(nearest.kind);
      setHitObjs(h => ({ ...h, [nearest.id]: Date.now() }));
    } else {
      drip();
    }
  };
  if (phase === 'idle') {
    return (
      <div style={{ position:'fixed', inset:0, zIndex:300, background:'#000', overflow:'hidden' }}>
        <img src={RES("assets/turtle-room.png")} alt="乌龟的家"
          style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover',
            objectPosition:'center', userSelect:'none', filter:'brightness(1.03)' }}/>
        <div style={{ position:'absolute', left:20, top:18, zIndex:10, pointerEvents:'none',
          background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
          padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
          fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>🐢 小乌龟的家</div>
        <button onClick={onClose} aria-label="返回邻居街"
          style={{ position:'absolute', right:20, top:18, zIndex:10, width:54, height:54, background:'#fff',
            border:'3px solid #3a2818', borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
            display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
        <button onClick={()=>setPhase('pond')} aria-label="水池" className="find-hot"
          style={{ position:'absolute', left:'30%', top:'58%', transform:'translate(-50%,-50%)',
            width:'40%', height:'30%', borderRadius:'50%', cursor:'pointer', zIndex:8 }}/>
        <div style={{ position:'absolute', left:'45%', top:'42%', transform:'translate(-50%,-50%)', zIndex:9,
          background:'rgba(255,255,255,.94)', border:'3px solid #3a2818', borderRadius:16,
          padding:'10px 18px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
          fontSize:16, boxShadow:'0 4px 0 #3a2818', textAlign:'center', maxWidth:'46%',
          animation:'bob-center 2.2s ease-in-out infinite, rr-delay .35s ease .5s both' }}>
          💧 点点水池，和小乌龟一起静静地玩水吧
        </div>
      </div>
    );
  }
  // pond interaction
  return (
    <div onMouseMove={touchWater} onTouchMove={touchWater} onClick={touchWater}
      style={{ position:'fixed', inset:0, zIndex:300, overflow:'hidden', background:'#000',
        cursor:"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'%3E%3Ctext y='44' font-size='44'%3E%F0%9F%91%86%3C/text%3E%3C/svg%3E\") 14 6, pointer" }}>
      <img src={RES("assets/turtle-pond.png")} alt="水池"
        style={{ position:'absolute', inset:0, width:'100%', height:'100%', objectFit:'cover',
          objectPosition:'center', userSelect:'none', pointerEvents:'none' }}/>

      <div style={{ position:'absolute', left:20, top:18, zIndex:10, pointerEvents:'none',
        background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
        padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
        fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>🐢 静静的水池</div>
      <button onClick={onClose} aria-label="返回邻居街"
        style={{ position:'absolute', right:20, top:18, zIndex:10, width:54, height:54, background:'#fff',
          border:'3px solid #3a2818', borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>

      {/* the pond — overlaid on the artwork's pond area */}
      <div ref={pondRef} style={{ position:'absolute', left:'50%', top:'52%', transform:'translate(-50%,-50%)',
        width:'62%', height:'80%', borderRadius:'50%', zIndex:4, overflow:'hidden' }}>
        {ripples.map(r=>(
          <React.Fragment key={r.id}>
            <div style={{ position:'absolute', left:`${r.x}%`, top:`${r.y}%`,
              transform:'translate(-50%,-50%)', width:20, height:20, borderRadius:'50%',
              border:'3px solid rgba(255,255,255,.9)', pointerEvents:'none',
              animation:'ripple-spread 2.6s ease-out forwards' }}/>
            <div style={{ position:'absolute', left:`${r.x}%`, top:`${r.y}%`,
              transform:'translate(-50%,-50%)', width:20, height:20, borderRadius:'50%',
              border:'2px solid rgba(255,255,255,.6)', pointerEvents:'none',
              animation:'ripple-spread 2.6s ease-out .25s forwards' }}/>
            <div style={{ position:'absolute', left:`${r.x}%`, top:`${r.y}%`,
              transform:'translate(-50%,-50%)', width:20, height:20, borderRadius:'50%',
              border:'1.5px solid rgba(255,255,255,.4)', pointerEvents:'none',
              animation:'ripple-spread 2.6s ease-out .5s forwards' }}/>
          </React.Fragment>
        ))}
      </div>
      {/* floating glow particles */}
      {ripples.slice(-6).map(r=>(
        <div key={'p'+r.id} style={{ position:'absolute', left:`calc(50% + ${(r.x-50)*0.62}%)`, top:`calc(52% + ${(r.y-50)*0.8}%)`,
          fontSize:16, pointerEvents:'none', zIndex:6, animation:'float-up 2.4s ease-out forwards' }}>✨</div>
      ))}

      {!lit && (
        <div style={{ position:'absolute', left:'50%', top:'8%', transform:'translateX(-50%)', zIndex:9,
          background:'rgba(255,255,255,.94)', border:'3px solid #3a2818', borderRadius:16,
          padding:'10px 22px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
          fontSize:16, boxShadow:'0 4px 0 #3a2818', textAlign:'center', maxWidth:'70%',
          animation:'bob-x 2.2s ease-in-out infinite' }}>
          👆 用手指轻轻划过水面，听听叮咚声～（{Math.min(touches,5)}/5）
        </div>
      )}
      {lit && (
        <>
          <button onClick={onClue} aria-label="点击小乌龟"
            style={{ position:'absolute', left:'50%', bottom:'4%', transform:'translateX(-50%)', zIndex:11,
              padding:'14px 28px', background:'#7FC97A', color:'#fff', border:'3px solid #3a2818',
              borderRadius:16, boxShadow:'0 5px 0 #4a8a4a', cursor:'pointer',
              fontFamily:'var(--font-disp)', fontWeight:900, fontSize:18,
              animation:'bob-x 2s ease-in-out infinite' }}>
            🐢 问候小乌龟
          </button>
        </>
      )}
    </div>
  );
}

function TurtleClueScene({ onClose, onSolved }) {
  const CLUES = [
    { id:'slow',  label:'动作慢慢的，不着急', icon:'🐢' },
    { id:'breath',label:'呼吸轻轻的，很放松', icon:'🌬️' },
    { id:'eye',   label:'眼神柔和安静',       icon:'😌' },
    { id:'relax', label:'身体舒展开，不紧绷', icon:'🧘' },
  ];
  const [open, setOpen] = React.useState(new Set());
  const allOpen = open.size === CLUES.length;
  const positions = [{x:18,y:18},{x:18,y:52},{x:82,y:18},{x:82,y:52}];
  const QUIZ = [
    { id:'calm',   label:'平静', icon:'😌' },
    { id:'happy',  label:'高兴', icon:'😄' },
    { id:'angry',  label:'生气', icon:'😠' },
    { id:'sad',    label:'难过', icon:'😢' },
  ];
  const [showQuiz, setShowQuiz] = React.useState(false);
  const [picked, setPicked] = React.useState(null);
  const [listening, setListening] = React.useState(false);
  const [voiceText, setVoiceText] = React.useState('');
  const [voiceErr, setVoiceErr] = React.useState('');
  const recRef = React.useRef(null);
  React.useEffect(() => {
    if (allOpen) { const id = setTimeout(()=>setShowQuiz(true), 700); return ()=>clearTimeout(id); }
  }, [allOpen]);
  const pick = (em) => {
    setPicked(em);
    try {
      const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      if (em === 'calm') {
        [523.25,659.25,783.99].forEach((f,i)=>{ const o=ctx.createOscillator(),g=ctx.createGain();
          o.frequency.value=f; o.type='triangle'; o.connect(g); g.connect(ctx.destination);
          const t=ctx.currentTime+i*.12; g.gain.setValueAtTime(.001,t);
          g.gain.exponentialRampToValueAtTime(.2,t+.02); g.gain.exponentialRampToValueAtTime(.001,t+.3);
          o.start(t); o.stop(t+.32); });
      } else {
        const o=ctx.createOscillator(),g=ctx.createGain(); o.frequency.value=180; o.type='sawtooth';
        o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.15,ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.35); o.start(); o.stop(ctx.currentTime+.4);
      }
    } catch(_){}
    if (em === 'calm') setTimeout(()=>onSolved && onSolved(), 1200);
  };
  const startVoice = async () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setVoiceErr('浏览器不支持语音，请用点选'); return; }
    try { const s = await navigator.mediaDevices.getUserMedia({ audio:true }); s.getTracks().forEach(tr=>tr.stop()); }
    catch(e) { setVoiceErr('🎙 请允许使用麦克风'); return; }
    const r = new SR(); r.lang='zh-CN'; r.interimResults=true; r.continuous=true;
    r.onstart=()=>{ setVoiceErr(''); setListening(true); };
    r.onresult=(e)=>{ let text=window.RR_punctuate(e.results); setVoiceText(text);
      const tt=text.toLowerCase();
      if (/平静|放松|安静|舒服|calm/i.test(tt)) { pick('calm'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/高兴|开心|快乐|happy/i.test(tt)) { pick('happy'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/生气|愤怒|angry/i.test(tt)) { pick('angry'); try{r._wantStop=true;r.stop();}catch(_){} }
      else if (/难过|伤心|sad/i.test(tt)) { pick('sad'); try{r._wantStop=true;r.stop();}catch(_){} } };
    r.onerror=(e)=>{ setListening(false); setVoiceErr(e.error==='no-speech'?'🤫 没听到，再说一次？':''); };
    r.onend=()=>{ if(r._wantStop){ setListening(false); return; } try{ r.start(); }catch(_){ setListening(false); } }; recRef.current=r;
    try { r.start(); } catch(_){ setListening(false); }
  };
  return (
    <div style={{ position:'fixed', inset:0, zIndex:400,
      background:'linear-gradient(180deg,#E6F6EC 0%,#BFE6CC 60%,#9CD4B0 100%)', overflow:'hidden' }}>
      <div style={{ position:'absolute', left:20, top:18, zIndex:5,
        background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
        padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
        fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>🐢 找找小乌龟的情绪线索</div>
      <button onClick={onClose} aria-label="返回"
        style={{ position:'absolute', right:20, top:18, zIndex:5,
          width:54, height:54, background:'#fff', border:'3px solid #3a2818',
          borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div style={{ position:'absolute', left:'5%', right:'5%', top:90,
        bottom: showQuiz ? '38%' : '14%', display:'grid', placeItems:'center', transition:'bottom .4s ease' }}>
        <div style={{ position:'relative', width:'100%', height:'100%' }}>
          <img src={RES("assets/turtle-full.png")} alt="小乌龟"
            style={{ position:'absolute', left:'25%', top:'4%', width:'50%', height:'92%',
              objectFit:'contain', userSelect:'none', zIndex:1,
              filter:'drop-shadow(0 12px 20px rgba(110,160,130,.45))',
              animation:'bob 3s ease-in-out infinite' }}/>
          {CLUES.map((c, i) => {
            const opened = open.has(c.id); const p = positions[i];
            return (
              <button key={c.id} onClick={()=>{ setOpen(s => new Set(s).add(c.id));
                try { const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
                  const o=ctx.createOscillator(),g=ctx.createGain(); o.frequency.value=880; o.type='sine';
                  o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.18,ctx.currentTime);
                  g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.18); o.start(); o.stop(ctx.currentTime+.2);
                } catch(_){} }}
              aria-label={c.label}
              style={{ position:'absolute', left:`${p.x}%`, top:`${p.y}%`, transform:'translate(-50%,-50%)',
                padding:'14px 22px', borderRadius:20,
                background: opened ? '#7FC4A0' : '#fff', color: opened ? '#fff' : '#3a2818',
                border:'3px solid #3a2818', boxShadow: opened ? '0 4px 0 #5A9A78' : '0 4px 0 #3a2818',
                cursor:'pointer', fontFamily:'var(--font-disp)', fontWeight:900, fontSize:17,
                display:'flex', alignItems:'center', gap:10,
                animation: opened ? 'pop-in .4s' : `clue-pulse 1.6s ease-in-out ${i*.2}s infinite`,
                zIndex:4, minWidth:220, justifyContent:'center' }}>
                <span style={{ fontSize:24 }}>{opened ? c.icon : '❓'}</span>
                {opened ? c.label : '情绪线索'}
              </button>
            );
          })}
        </div>
      </div>
      {!allOpen && (
        <div style={{ position:'absolute', left:'50%', bottom:'3%', transform:'translateX(-50%)',
          background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:18,
          padding:'10px 22px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
          fontSize:18, boxShadow:'0 4px 0 #3a2818', animation:'bob-x 2.2s ease-in-out infinite, rr-delay .35s ease .5s both' }}>
          🔎 点开 4 个线索（{open.size}/4），看看小乌龟怎么了
        </div>
      )}
      {showQuiz && (
        <div style={{ position:'absolute', left:0, right:0, bottom:0, top:'62%',
          background:'rgba(255,255,255,.96)', borderTop:'3px solid #3a2818',
          padding:'18px 24px', display:'flex', flexDirection:'column', alignItems:'center', gap:12,
          animation:'pop-in .4s cubic-bezier(.34,1.56,.64,1)', zIndex:6 }}>
          <div className="h2" style={{ fontSize:22, color:'#3a2818' }}>🌟 你猜小乌龟现在是什么心情？</div>
          <div className="tx-en" style={{ color:'#7a5a3a' }}>点一下答案，或对着麦克风说出来 🎙️</div>
          <div className="row" style={{ flexWrap:'wrap', gap:12, justifyContent:'center' }}>
            {QUIZ.map(q => { const sel=picked===q.id; const right=sel&&q.id==='calm'; const wrong=sel&&q.id!=='calm';
              return (
                <button key={q.id} onClick={()=>pick(q.id)}
                  style={{ minWidth:130, padding:'12px 20px',
                    background: right?'#7FC97A':wrong?'#FFB6B6':'#FFFBF2', color: right||wrong?'#fff':'#3a2818',
                    border:'3px solid #3a2818', borderRadius:18,
                    boxShadow:`0 5px 0 ${right?'#4a8a4a':wrong?'#a86060':'#3a2818'}`,
                    fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer',
                    display:'flex', flexDirection:'column', alignItems:'center', gap:2 }}>
                  <div style={{ fontSize:28 }}>{q.icon}</div>{q.label}
                </button>
              ); })}
            <button onClick={listening ? ()=>{ if(recRef.current) recRef.current._wantStop=true; try{recRef.current?.stop();}catch(_){}; setListening(false); } : startVoice}
              style={{ width:66, height:66, borderRadius:'50%', background: listening?'#FFB6B6':'#FFD24D',
                border:'3px solid #3a2818', cursor:'pointer', boxShadow:'0 5px 0 #3a2818', fontSize:28,
                animation: listening ? 'clue-pulse 1s infinite' : 'none' }} aria-label="语音回答">{listening?'🛑':'🎙️'}</button>
          </div>
          {(listening || voiceText) && (
            <div style={{ background:'#FFF6D9', border:'3px dashed #C9881C', borderRadius:14, padding:'10px 18px',
              fontSize:18, fontFamily:'var(--font-disp)', fontWeight:700, color:'#7A4F0F', maxWidth:720, textAlign:'center' }}>
              {listening && !voiceText && '🎙️ 聆听中… 请说话'}{voiceText && <span style={{ fontSize:22 }}>"{voiceText}"</span>}
            </div>
          )}
          {voiceErr && !listening && <div style={{ color:'#C44E4E', fontSize:14 }}>{voiceErr}</div>}
          {picked && picked !== 'calm' && (
            <div style={{ color:'#C44E4E', fontWeight:700, fontSize:15 }}>再看看线索，动作慢慢的、呼吸轻轻的、身体很放松…是哪种心情呢？</div>
          )}
          {picked === 'calm' && <div style={{ color:'#4a8a4a', fontWeight:800, fontSize:18 }}>🎉 答对啦！</div>}
        </div>
      )}
    </div>
  );
}

function TurtleKnowledgeCard({ onContinue }) {
  const [step, setStep] = React.useState('ask');
  const [extra, setExtra] = React.useState('');
  return (
    <div style={{ position:'fixed', inset:0, zIndex:420,
      background:'linear-gradient(180deg,#E6F6EC 0%,#BFE6CC 100%)',
      padding:'24px 32px', display:'flex', flexDirection:'column', overflow:'hidden' }}>
      <button onClick={()=>onContinue('back')} aria-label="返回上一页"
        style={{ position:'absolute', right:20, top:20, zIndex:10, width:56, height:56, background:'#fff',
          border:'3px solid #3a2818', borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:24, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div style={{ alignSelf:'center', background:'#7FC4A0', border:'3px solid #3a2818',
        borderRadius:18, padding:'10px 28px', fontFamily:'var(--font-disp)', fontWeight:900, fontSize:28,
        color:'#fff', boxShadow:'0 5px 0 #5A9A78' }}>情绪卡片：平静 😌</div>
      <div style={{ display:'flex', gap:24, marginTop:18, flex:1, minHeight:0 }}>
        <div style={{ flex:'1 1 50%', background:'linear-gradient(160deg,#FFFBF2,#E6F6EC)', borderRadius:22,
          border:'4px solid #7FC4A0', boxShadow:'0 6px 0 #5A9A78', padding:20, position:'relative',
          display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
          <div style={{ position:'absolute', top:'7%', left:0, right:0, textAlign:'center',
            fontFamily:'var(--font-disp)', fontWeight:900, fontSize:24, color:'#5A9A78' }}>💡 平静的原因</div>
          <video src={RES("assets/turtle-calm.mp4")} controls playsInline preload="metadata"
            style={{ width:'85%', maxHeight:'53%', objectFit:'contain', marginTop:'auto', marginBottom:'-5%', borderRadius:18,
              filter:'drop-shadow(0 10px 16px rgba(90,154,120,.35))' }}/>
          <div style={{ marginTop:'auto', background:'#fff', border:'3px solid #3a2818', borderRadius:22,
            padding:'14px 18px', maxWidth:'92%', fontFamily:'var(--font-hand)', fontSize:20.6, textAlign:'center',
            boxShadow:'0 4px 0 #3a2818', lineHeight:1.6 }}>
            🐢 我总是喜欢安安静静地待一会儿。看着水面的时候，我的心也会变得很平静。</div>
        </div>
        <div style={{ flex:'1 1 50%', background:'linear-gradient(160deg,#E6F6EC,#D2EEDC)', borderRadius:22,
          border:'4px solid #7FC4A0', boxShadow:'0 6px 0 #5A9A78', padding:22,
          display:'flex', flexDirection:'column', overflow:'auto' }}>
          <div style={{ fontFamily:'var(--font-disp)', fontWeight:900, color:'#5A9A78',
            fontSize:26, textAlign:'center', marginTop:8 }}>🌟 平静的身体线索</div>
          <div style={{ display:'flex', alignItems:'center', gap:14, marginTop:'auto', marginBottom:'auto', marginLeft:'-6%' }}><img src={RES("assets/turtle-full.png")} alt="" style={{ width:'68%', maxHeight:343, objectFit:'contain' }}/><ul style={{ margin:0, padding:0, paddingLeft:18, marginLeft:'-15%', fontSize:21.3, lineHeight:1.9, color:'#3a2818', flex:1 }}>
            <li>动作慢慢的，不着急 🐢</li>
            <li>呼吸轻轻的，很放松 🌬️</li>
            <li>眼神柔和安静 😌</li>
            <li>身体舒展开，不紧绷 🧘</li>
          </ul>
          </div>
          {step === 'ask' && (
            <div style={{ display:'flex', gap:12, flexWrap:'wrap', marginTop:'auto' }}>
              <button onClick={()=>onContinue('me-too')}
                style={{ flex:'1 1 40%', padding:16, background:'#7FC97A', color:'#fff', border:'3px solid #3a2818',
                  borderRadius:14, boxShadow:'0 4px 0 #4a8a4a', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
                🤝 我也有这种感觉
              </button>
              <button onClick={()=>setStep('otherInput')}
                style={{ flex:'1 1 40%', padding:16, background:'#FFB6E1', color:'#3a2818', border:'3px solid #3a2818',
                  borderRadius:14, boxShadow:'0 4px 0 #b87099', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
                💭 我有另一种感觉
              </button>
            </div>
          )}
          {step === 'otherInput' && (
            <div style={{ display:'flex', flexDirection:'column', gap:10, marginTop:20 }}>
              <VoiceTextArea value={extra} onChange={setExtra} placeholder="比如：安静的时候我喜欢…"/>
              <button onClick={()=>{ setStep('thanks'); setTimeout(()=>onContinue('other', extra), 1500); }} disabled={!extra.trim()}
                style={{ padding:14, background:extra.trim()?'#7FC4A0':'#eee', color:'#fff', border:'3px solid #3a2818',
                  borderRadius:14, boxShadow:'0 4px 0 #5A9A78', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18,
                  cursor:extra.trim()?'pointer':'not-allowed' }}>✨ 把我的感受告诉小乌龟</button>
            </div>
          )}
          {step === 'thanks' && (
            <div className="pop-in" style={{ marginTop:18, padding:'18px 20px', background:'#EFF8E5',
              border:'3px solid #7FC97A', borderRadius:14, fontFamily:'var(--font-disp)', fontWeight:800,
              color:'#4a8a4a', fontSize:18, textAlign:'center', boxShadow:'0 4px 0 #4a8a4a' }}>
              🐢 谢谢您，小乌龟听到了你的感受！
            </div>
          )}
        </div>
      </div>
    </div>);
}

function TurtleResponseQuiz({ onDone, onBack, onVisitOthers }) {
  const OPTIONS = [
    { id:'a', text:'我也来陪你静静地坐一会儿吧～', good:true },
    { id:'b', text:'快点啊，别发呆了！' },
    { id:'c', text:'安静有什么好的，无聊死了。' },
    { id:'d', text:'你怎么一直不说话呀？' },
  ];
  const [picked, setPicked] = React.useState(null);
  const correct = picked && OPTIONS.find(o=>o.id===picked).good;
  const pick = (id) => {
    setPicked(id); const good = OPTIONS.find(o=>o.id===id).good;
    try { const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      if (good) { [523.25,659.25,783.99].forEach((f,i)=>{ const o=ctx.createOscillator(),g=ctx.createGain();
        o.frequency.value=f; o.type='triangle'; o.connect(g); g.connect(ctx.destination); const t=ctx.currentTime+i*.12;
        g.gain.setValueAtTime(.001,t); g.gain.exponentialRampToValueAtTime(.2,t+.02); g.gain.exponentialRampToValueAtTime(.001,t+.3);
        o.start(t); o.stop(t+.32); }); }
      else { const o=ctx.createOscillator(),g=ctx.createGain(); o.frequency.value=180; o.type='sawtooth';
        o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.15,ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.35); o.start(); o.stop(ctx.currentTime+.4); }
    } catch(_){}
  };
  const BADGES = makeBadges('calm');
  return (
    <div style={{ position:'fixed', inset:0, zIndex:430,
      background:'linear-gradient(180deg,#E6F6EC 0%, #D2EEDC 100%)',
      padding:'24px 28px', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'space-evenly', gap:8, overflow:'hidden' }}>
      <button onClick={onBack} aria-label="返回上一页"
        style={{ position:'absolute', right:20, top:20, zIndex:10, width:56, height:56, background:'#fff',
          border:'3px solid #3a2818', borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:24, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
      <div className="h1" style={{ fontSize:24, color:'#5A9A78', textAlign:'center' }}>💬 小乌龟很平静，你会对它说什么？</div>
      <img src={RES("assets/turtle-full.png")} alt="小乌龟" style={{ height:'14vh', maxHeight:150, maxWidth:'44%', objectFit:'contain', objectFit:'contain', animation:'bob 3s ease-in-out infinite' }}/>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, width:'min(720px,92vw)', marginTop:30 }}>
        {OPTIONS.map(o => { const sel=picked===o.id; const isC=sel&&o.good; const isW=sel&&!o.good;
          return (
            <button key={o.id} onClick={()=>pick(o.id)}
              style={{ padding:16, background: isC?'#7FC97A':isW?'#FFB6B6':'#FFFBF2', color: isC||isW?'#fff':'#3a2818',
                border:'3px solid #3a2818', borderRadius:18, boxShadow:`0 5px 0 ${isC?'#4a8a4a':isW?'#a86060':'#3a2818'}`,
                cursor:'pointer', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:20 }}>{o.text}</button>
          ); })}
      </div>
      {picked && !correct && (
        <div className="panel pop-in" style={{ maxWidth:520, textAlign:'center', background:'#FFFBF2', border:'3px dashed #C44E4E' }}>
          <div className="h3" style={{ color:'#C44E4E' }}>{window.RR_wrongFb(picked)}</div>
          <button className="btn ghost" style={{ marginTop:10 }} onClick={()=>setPicked(null)}>再想想</button>
        </div>
      )}
      {correct && (
        <div className="panel pop-in" style={{ width:'min(720px,92vw)', textAlign:'center', background:'#EFF8E5', border:'3px solid #7FC97A' }}>
          <div className="h2" style={{ color:'#4a8a4a' }}>🎉 你和小乌龟一起享受了安静的时光！</div>
          <div style={{ marginTop:8, color:'#3a2818' }}>{(()=>{const g=BADGES.filter(b=>b.got).length;return g>=12?'太棒啦！12 种情绪你全都认识啦 🌈🎊':`你已经认识了 ${g}/12 种情绪，继续探索吧 🌈`;})()}</div>
          <div style={{ marginTop:14, display:'grid', gridTemplateColumns:'repeat(6, 1fr)', gap:8 }}>
            {BADGES.map(b => (
              <div key={b.id} style={{ background: b.got?'#FFD24D':'#fff', border:`3px solid ${b.got?'#C9881C':'#bbb'}`,
                borderRadius:14, padding:'8px 4px', fontFamily:'var(--font-disp)', fontWeight:800,
                color: b.got?'#7A4F0F':'#999', fontSize:13, opacity: b.got?1:.6,
                animation: b.got?'spot-pulse 1.6s ease-in-out infinite':'none',
                boxShadow: b.got?'0 3px 0 #C9881C':'0 3px 0 #bbb' }}>
                <BadgeIcon b={b}/>{b.label}{b.got?' ✓':''}
              </div>
            ))}
          </div>
          <div style={{ display:'flex', gap:10, marginTop:16, justifyContent:'center', flexWrap:'wrap' }}>
            <button onClick={onVisitOthers}
              style={{ padding:'14px 22px', background:'#7FC4A0', color:'#fff', border:'3px solid #3a2818',
                borderRadius:14, boxShadow:'0 4px 0 #5A9A78', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
              🏘️ 去其他小动物家做客
            </button>
            <button onClick={onDone}
              style={{ padding:'14px 22px', background:'#7FC97A', color:'#fff', border:'3px solid #3a2818',
                borderRadius:14, boxShadow:'0 4px 0 #4a8a4a', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
              🚂 邀请解锁的小动物上车，前往下一站
            </button>
          </div>
        </div>
      )}
    </div>);
}

function RecognitionScreen({ t, onComplete, onCapture, tier, onHome }) {
  const [tab, setTab] = React.useState('doors');
  const [openRoom, setOpenRoom] = React.useState(null);
  const [learned, setLearned] = React.useState(new Set());
  const ANIMAL_EMO = { fox:'happy', bear:'sad', lion:'angry', rabbit:'fear', hog:'surprise', squirrel:'grievance', owl:'nervous', peacock:'pride', dog:'lonely', cat:'shy', penguin:'disappoint', turtle:'calm' };
  const [unlockTick, setUnlockTick] = React.useState(0);
  React.useEffect(() => {
    const h = () => setUnlockTick(t => t + 1);
    window.addEventListener('rr-unlock-changed', h);
    return () => window.removeEventListener('rr-unlock-changed', h);
  }, []);
  const unlockedEmos = (window.RR_unlockedEmotions ? window.RR_unlockedEmotions(tier) : ['happy','sad','angry','fear','surprise','grievance','nervous','pride','lonely','shy','disappoint','calm']);
  const isUnlocked = (animalId) => unlockedEmos.includes(ANIMAL_EMO[animalId]);
  const [unlockPrompt, setUnlockPrompt] = React.useState(false);
  const [pendingAnimal, setPendingAnimal] = React.useState(null);
  const openAnimal = (id) => {
    if (id === 'fox') { setShowHome('fox'); }
    else if (id === 'bear') { setBearLit(false); setShowHome('bear'); }
    else if (id === 'lion') { setLionStep('drum'); setShowHome('lion'); }
    else if (id === 'rabbit') { setRabbitStep('room'); setShowHome('rabbit'); }
    else if (id === 'hog') { setHogStep('room'); setShowHome('hog'); }
    else if (id === 'squirrel') { setSqStep('room'); setShowHome('squirrel'); }
    else if (id === 'owl') { setOwlStep('room'); setShowHome('owl'); }
    else if (id === 'peacock') { setPeacockStep('room'); setShowHome('peacock'); }
    else if (id === 'dog') { setDogStep('room'); setShowHome('dog'); }
    else if (id === 'cat') { setCatStep('room'); setShowHome('cat'); }
    else if (id === 'penguin') { setPenguinStep('room'); setShowHome('penguin'); }
    else if (id === 'turtle') { setTurtleStep('room'); setShowHome('turtle'); }
  };
  const [showIntro, setShowIntro] = React.useState(true);
  const [showHome, setShowHome] = React.useState(null);
  const [bearLit, setBearLit] = React.useState(false);
  const [bearClue, setBearClue] = React.useState(false);
  const [bearKnow, setBearKnow] = React.useState(false);
  const [bearResp, setBearResp] = React.useState(false);
  const [lionStep, setLionStep] = React.useState('drum'); // drum | clue | know | resp
  const [rabbitStep, setRabbitStep] = React.useState('room'); // room | clue | know | resp
  const [hogStep, setHogStep] = React.useState('room'); // room | clue | know | resp
  const [sqStep, setSqStep] = React.useState('room'); // room | clue | know | resp
  const [owlStep, setOwlStep] = React.useState('room'); // room | clue | know | resp
  const [peacockStep, setPeacockStep] = React.useState('room'); // room | clue | know | resp
  const [dogStep, setDogStep] = React.useState('room'); // room | clue | know | resp
  const [catStep, setCatStep] = React.useState('room'); // room | clue | know | resp
  const [penguinStep, setPenguinStep] = React.useState('room'); // room | clue | know | resp
  const [turtleStep, setTurtleStep] = React.useState('room'); // room | clue | know | resp
  const [foxClue, setFoxClue] = React.useState(false);
  const [foxKnow, setFoxKnow] = React.useState(false);
  const [foxResp, setFoxResp] = React.useState(false);

  // ── Log each animal-home emotion recognition for the report (心情纪念册)
  React.useEffect(() => {
    if (!window.RR_log) return;
    const map = [
      [foxResp, 'fox', 'happy', '高兴'],
      [bearResp, 'bear', 'sad', '难过'],
      [lionStep === 'resp', 'lion', 'angry', '生气'],
      [rabbitStep === 'resp', 'rabbit', 'fear', '害怕'],
      [hogStep === 'resp', 'hog', 'surprise', '惊讶'],
      [sqStep === 'resp', 'squirrel', 'grievance', '委屈'],
      [owlStep === 'resp', 'owl', 'nervous', '紧张'],
      [peacockStep === 'resp', 'peacock', 'pride', '骄傲'],
      [dogStep === 'resp', 'dog', 'lonely', '孤单'],
      [catStep === 'resp', 'cat', 'shy', '害羞'],
      [penguinStep === 'resp', 'penguin', 'disappoint', '失望'],
      [turtleStep === 'resp', 'turtle', 'calm', '平静'],
    ];
    map.forEach(([active, animal, emotion, zh]) => {
      if (active) window.RR_log('recognize', { zone: 'neighborhood', animal, emotion, emotionZh: zh });
    });
  }, [foxResp, bearResp, lionStep, rabbitStep, hogStep, sqStep, owlStep, peacockStep, dogStep, catStep, penguinStep, turtleStep]);

  const learn = (em, choice, text) => {
    const next = new Set(learned);next.add(em);
    setLearned(next);
    setOpenRoom(null);
    if (next.size >= 4) {
      onComplete && onComplete({ completed: true, score: next.size, total: 6, choice, text });
    }
  };

  return (
    <div className="col scroll" style={{ padding: '24px 80px 40px', height: '100%', overflowY: 'auto' }}>
      {showIntro &&
      <div style={{ position: 'fixed', inset: 0, zIndex: 200, background: '#9BD3F0' }}>
          <img src={RES("assets/rainbow-street.png")} alt="彩虹邻居街"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%',
          objectFit: 'cover', objectPosition: 'center', userSelect: 'none' }} />
          {/* Fox hotspot now in array below */}
          {/* Other house hotspots — no glow */}
          {[
        { left: 10, top: 30, w: 14, h: 26, id:'owl' },
        { left: 27, top: 30, w: 14, h: 26, id:'peacock' },
        { left: 43, top: 30, w: 14, h: 26, id:'dog' },
        { left: 59, top: 30, w: 14, h: 26, id:'cat' },
        { left: 75, top: 30, w: 14, h: 26, id:'penguin' },
        { left: 90, top: 30, w: 14, h: 26, id:'turtle' },
        { left: 10, top: 70, w: 14, h: 28, id:'fox' },
        { left: 27, top: 70, w: 14, h: 28, id:'bear' },
        { left: 43, top: 70, w: 14, h: 28, id:'lion' },
        { left: 59, top: 70, w: 14, h: 28, id:'rabbit' },
        { left: 75, top: 70, w: 14, h: 28, id:'hog' },
        { left: 91, top: 70, w: 14, h: 28, id:'squirrel' }].
        map((h, i) =>
        <button key={i}
        onClick={(e) => { e.stopPropagation();
          if (!isUnlocked(h.id)) { setPendingAnimal(h.id); return; }
          openAnimal(h.id);
        }}
        aria-label={h.id === 'fox' ? '小狐狸的家' : h.id === 'bear' ? '小熊的家' : h.id === 'lion' ? '小狮子的家' : h.id === 'rabbit' ? '小兔子的家' : h.id === 'hog' ? '小刺猬的家' : h.id === 'squirrel' ? '小松鼠的家' : h.id === 'owl' ? '小猫头鹰的家' : h.id === 'peacock' ? '小孔雀的家' : h.id === 'dog' ? '小狗的家' : h.id === 'cat' ? '小猫的家' : h.id === 'penguin' ? '小企鹅的家' : h.id === 'turtle' ? '小乌龟的家' : '小动物的家'}
        style={{
          position: 'absolute',
          left: `${h.left - h.w / 2}%`, top: `${h.top - h.h / 2}%`,
          width: `${h.w}%`, height: `${h.h}%`,
          zIndex: 3, background: 'transparent', border: 'none',
          cursor: 'pointer', borderRadius: '14%'
        }} className="find-hot">
        </button>
        )}
          {window.ScenePanda && <window.ScenePanda storageKey="recognition" text="嘘——彩虹友邻会的大门打开啦！12位小动物朋友正在等你呢！有的小动物开心得停不下来，有的却悄悄躲进了房间里……快去敲敲门，看看它们到底发生了什么吧！"/>}
          {/* Top-left small title */}
          <div style={{ position: 'absolute', left: 20, top: 18, zIndex: 4, pointerEvents: 'none',
          background: 'rgba(255,255,255,.92)', border: '3px solid #3a2818', borderRadius: 14,
          padding: '8px 16px', fontFamily: 'var(--font-disp)', fontWeight: 800, color: '#3a2818',
          fontSize: 18, letterSpacing: 1, boxShadow: '0 4px 0 #3a2818' }}>🌈 彩虹友邻会</div>
          {/* Top-right back */}
          <button onClick={(e) => {e.stopPropagation();setShowIntro(false);onHome && onHome();}}
        aria-label="返回小镇"
        style={{ position: 'absolute', right: 20, top: 18, zIndex: 5,
          width: 54, height: 54, background: '#fff', border: '3px solid #3a2818',
          borderRadius: '50%', cursor: 'pointer', boxShadow: '0 4px 0 #3a2818',
          display: 'grid', placeItems: 'center', fontSize: 22, color: '#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
          {/* Tiered unlock prompt — appears when all unlocked emotions are learned & more remain */}
          {(() => {
            if (window.RR_unlockedGroupCount && window.RR_unlockedGroupCount(tier) >= 3) return null;
            let learnedEmos = [];
            try {
              const log = JSON.parse(localStorage.getItem('rr-activity') || '[]');
              learnedEmos = [...new Set(log.filter(a => a.category === 'recognize').map(a => a.emotion))];
            } catch (e) {}
            const allDone = unlockedEmos.every(em => learnedEmos.includes(em));
            if (true || !allDone) return null;
            return (
              <div style={{ position:'absolute', inset:0, zIndex:30, background:'rgba(40,28,12,.55)',
                display:'grid', placeItems:'center' }}>
                <div style={{ background:'#FFFBF2', border:'4px solid #FFD24D', borderRadius:24,
                  padding:'26px 32px', maxWidth:'80%', textAlign:'center', boxShadow:'0 12px 36px rgba(0,0,0,.4)',
                  fontFamily:'var(--font-disp)' }}>
                  <div style={{ fontSize:48 }}>🎉🔓</div>
                  <div style={{ fontWeight:900, fontSize:22, color:'#7A4F0F', margin:'10px 0' }}>
                    这一组情绪你都认识啦！是否解锁更多情绪？
                  </div>
                  <div style={{ display:'flex', gap:12, justifyContent:'center', marginTop:14, flexWrap:'wrap' }}>
                    <button onClick={()=>{ if(window.RR_unlockMore) window.RR_unlockMore(); }}
                      style={{ padding:'12px 26px', background:'#7FC97A', color:'#fff', border:'3px solid #3a2818',
                        borderRadius:14, boxShadow:'0 4px 0 #4a8a4a', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
                      🔓 解锁更多情绪
                    </button>
                    <button onClick={()=>{ setShowIntro(false); onHome && onHome(); }}
                      style={{ padding:'12px 26px', background:'#fff', color:'#7A4F0F', border:'3px solid #3a2818',
                        borderRadius:14, boxShadow:'0 4px 0 #C9881C', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
                      回小镇
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}
          {/* Locked-animal confirm dialog */}
          {pendingAnimal && (() => {
            const rec = tier <= 1
              ? '建议 3~4 岁的小朋友只拜访狐狸（高兴）、小熊（难过）、狮子（生气）、小兔（害怕）的家哦'
              : '建议 4~5 岁的小朋友只拜访狐狸（高兴）、小熊（难过）、狮子（生气）、小兔（害怕）、刺猬（惊讶）、松鼠（委屈）、猫头鹰（紧张）、孔雀（骄傲）的家哦';
            return (
              <div style={{ position:'absolute', inset:0, zIndex:40, background:'rgba(40,28,12,.55)',
                display:'grid', placeItems:'center' }}>
                <div style={{ position:'relative', background:'#FFFBF2', border:'4px solid #FFD24D', borderRadius:24,
                  padding:'28px 30px 24px', maxWidth:'76%', textAlign:'center', boxShadow:'0 12px 36px rgba(0,0,0,.4)',
                  fontFamily:'var(--font-disp)' }}>
                  <button onClick={()=>setPendingAnimal(null)} aria-label="关闭"
                    style={{ position:'absolute', right:12, top:12, width:34, height:34, borderRadius:'50%',
                      background:'#fff', border:'2px solid #3a2818', boxShadow:'0 2px 0 #3a2818', cursor:'pointer',
                      fontSize:16, color:'#3a2818', display:'grid', placeItems:'center', padding:0, lineHeight:1 }}>✕</button>
                  <div style={{ fontSize:40 }}>🔒✨</div>
                  <div style={{ fontWeight:800, fontSize:19, color:'#7A4F0F', margin:'12px 6px', lineHeight:1.6 }}>
                    {rec}，您确定要解锁这间小屋吗？
                  </div>
                  <div style={{ display:'flex', gap:12, justifyContent:'center', marginTop:14, flexWrap:'wrap' }}>
                    <button onClick={()=>{ const id=pendingAnimal; setPendingAnimal(null); openAnimal(id); }}
                      style={{ padding:'12px 26px', background:'#7FC97A', color:'#fff', border:'3px solid #3a2818',
                        borderRadius:14, boxShadow:'0 4px 0 #4a8a4a', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
                      🔓 解锁
                    </button>
                    <button onClick={()=>{ setPendingAnimal(null); setShowIntro(false); onHome && onHome(); }}
                      style={{ padding:'12px 26px', background:'#fff', color:'#7A4F0F', border:'3px solid #3a2818',
                        borderRadius:14, boxShadow:'0 4px 0 #C9881C', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
                      算了，前往下一站
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}
          {/* Centered hint removed */}
        </div>
      }
      {showHome === 'rabbit' && rabbitStep === 'room' && (
        <RabbitRoom onClose={()=>setShowHome(null)} onClue={()=>setRabbitStep('clue')}/>
      )}
      {showHome === 'rabbit' && rabbitStep === 'clue' && (
        <RabbitClueScene onClose={()=>setRabbitStep('room')} onSolved={()=>setRabbitStep('know')}/>
      )}
      {showHome === 'rabbit' && rabbitStep === 'know' && (
        <RabbitKnowledgeCard onContinue={(kind)=>{ if (kind==='back') setRabbitStep('clue'); else setRabbitStep('resp'); }}/>
      )}
      {showHome === 'rabbit' && rabbitStep === 'resp' && (
        <RabbitResponseQuiz
          onDone={()=>{ setShowHome(null); setShowIntro(false); if(onHome)onHome(); }}
          onVisitOthers={()=>{ setShowHome(null); setShowIntro(true); }}
          onBack={()=>setRabbitStep('know')}/>
      )}
      {showHome === 'hog' && hogStep === 'room' && (
        <HedgehogGiftRoom onClose={()=>setShowHome(null)} onClue={()=>setHogStep('clue')}/>
      )}
      {showHome === 'hog' && hogStep === 'clue' && (
        <HedgehogClueScene onClose={()=>setHogStep('room')} onSolved={()=>setHogStep('know')}/>
      )}
      {showHome === 'hog' && hogStep === 'know' && (
        <HedgehogKnowledgeCard onContinue={(kind)=>{ if (kind==='back') setHogStep('clue'); else setHogStep('resp'); }}/>
      )}
      {showHome === 'hog' && hogStep === 'resp' && (
        <HedgehogResponseQuiz
          onDone={()=>{ setShowHome(null); setShowIntro(false); if(onHome)onHome(); }}
          onVisitOthers={()=>{ setShowHome(null); setShowIntro(true); }}
          onBack={()=>setHogStep('know')}/>
      )}
      {showHome === 'squirrel' && sqStep === 'room' && (
        <SquirrelRoom onClose={()=>setShowHome(null)} onClue={()=>setSqStep('clue')}/>
      )}
      {showHome === 'squirrel' && sqStep === 'clue' && (
        <SquirrelClueScene onClose={()=>setSqStep('room')} onSolved={()=>setSqStep('know')}/>
      )}
      {showHome === 'squirrel' && sqStep === 'know' && (
        <SquirrelKnowledgeCard onContinue={(kind)=>{ if (kind==='back') setSqStep('clue'); else setSqStep('resp'); }}/>
      )}
      {showHome === 'squirrel' && sqStep === 'resp' && (
        <SquirrelResponseQuiz
          onDone={()=>{ setShowHome(null); setShowIntro(false); if(onHome)onHome(); }}
          onVisitOthers={()=>{ setShowHome(null); setShowIntro(true); }}
          onBack={()=>setSqStep('know')}/>
      )}
      {showHome === 'owl' && owlStep === 'room' && (
        <OwlRoom onClose={()=>setShowHome(null)} onClue={()=>setOwlStep('clue')}/>
      )}
      {showHome === 'owl' && owlStep === 'clue' && (
        <OwlClueScene onClose={()=>setOwlStep('room')} onSolved={()=>setOwlStep('know')}/>
      )}
      {showHome === 'owl' && owlStep === 'know' && (
        <OwlKnowledgeCard onContinue={(kind)=>{ if (kind==='back') setOwlStep('clue'); else setOwlStep('resp'); }}/>
      )}
      {showHome === 'owl' && owlStep === 'resp' && (
        <OwlResponseQuiz
          onDone={()=>{ setShowHome(null); setShowIntro(false); if(onHome)onHome(); }}
          onVisitOthers={()=>{ setShowHome(null); setShowIntro(true); }}
          onBack={()=>setOwlStep('know')}/>
      )}
      {showHome === 'peacock' && peacockStep === 'room' && (
        <PeacockRoom onClose={()=>setShowHome(null)} onClue={()=>setPeacockStep('clue')}/>
      )}
      {showHome === 'peacock' && peacockStep === 'clue' && (
        <PeacockClueScene onClose={()=>setPeacockStep('room')} onSolved={()=>setPeacockStep('know')}/>
      )}
      {showHome === 'peacock' && peacockStep === 'know' && (
        <PeacockKnowledgeCard onContinue={(kind)=>{ if (kind==='back') setPeacockStep('clue'); else setPeacockStep('resp'); }}/>
      )}
      {showHome === 'peacock' && peacockStep === 'resp' && (
        <PeacockResponseQuiz
          onDone={()=>{ setShowHome(null); setShowIntro(false); if(onHome)onHome(); }}
          onVisitOthers={()=>{ setShowHome(null); setShowIntro(true); }}
          onBack={()=>setPeacockStep('know')}/>
      )}
      {showHome === 'dog' && dogStep === 'room' && (
        <DogRoom onClose={()=>setShowHome(null)} onClue={()=>setDogStep('clue')}/>
      )}
      {showHome === 'dog' && dogStep === 'clue' && (
        <DogClueScene onClose={()=>setDogStep('room')} onSolved={()=>setDogStep('know')}/>
      )}
      {showHome === 'dog' && dogStep === 'know' && (
        <DogKnowledgeCard onContinue={(kind)=>{ if (kind==='back') setDogStep('clue'); else setDogStep('resp'); }}/>
      )}
      {showHome === 'dog' && dogStep === 'resp' && (
        <DogResponseQuiz
          onDone={()=>{ setShowHome(null); setShowIntro(false); if(onHome)onHome(); }}
          onVisitOthers={()=>{ setShowHome(null); setShowIntro(true); }}
          onBack={()=>setDogStep('know')}/>
      )}
      {showHome === 'cat' && catStep === 'room' && (
        <CatRoom onClose={()=>setShowHome(null)} onClue={()=>setCatStep('clue')}/>
      )}
      {showHome === 'cat' && catStep === 'clue' && (
        <CatClueScene onClose={()=>setCatStep('room')} onSolved={()=>setCatStep('know')}/>
      )}
      {showHome === 'cat' && catStep === 'know' && (
        <CatKnowledgeCard onContinue={(kind)=>{ if (kind==='back') setCatStep('clue'); else setCatStep('resp'); }}/>
      )}
      {showHome === 'cat' && catStep === 'resp' && (
        <CatResponseQuiz
          onDone={()=>{ setShowHome(null); setShowIntro(false); if(onHome)onHome(); }}
          onVisitOthers={()=>{ setShowHome(null); setShowIntro(true); }}
          onBack={()=>setCatStep('know')}/>
      )}
      {showHome === 'penguin' && penguinStep === 'room' && (
        <PenguinRoom onClose={()=>setShowHome(null)} onClue={()=>setPenguinStep('clue')}/>
      )}
      {showHome === 'penguin' && penguinStep === 'clue' && (
        <PenguinClueScene onClose={()=>setPenguinStep('room')} onSolved={()=>setPenguinStep('know')}/>
      )}
      {showHome === 'penguin' && penguinStep === 'know' && (
        <PenguinKnowledgeCard onContinue={(kind)=>{ if (kind==='back') setPenguinStep('clue'); else setPenguinStep('resp'); }}/>
      )}
      {showHome === 'penguin' && penguinStep === 'resp' && (
        <PenguinResponseQuiz
          onDone={()=>{ setShowHome(null); setShowIntro(false); if(onHome)onHome(); }}
          onVisitOthers={()=>{ setShowHome(null); setShowIntro(true); }}
          onBack={()=>setPenguinStep('know')}/>
      )}
      {showHome === 'turtle' && turtleStep === 'room' && (
        <TurtleRoom onClose={()=>setShowHome(null)} onClue={()=>setTurtleStep('clue')}/>
      )}
      {showHome === 'turtle' && turtleStep === 'clue' && (
        <TurtleClueScene onClose={()=>setTurtleStep('room')} onSolved={()=>setTurtleStep('know')}/>
      )}
      {showHome === 'turtle' && turtleStep === 'know' && (
        <TurtleKnowledgeCard onContinue={(kind)=>{ if (kind==='back') setTurtleStep('clue'); else setTurtleStep('resp'); }}/>
      )}
      {showHome === 'turtle' && turtleStep === 'resp' && (
        <TurtleResponseQuiz
          onDone={()=>{ setShowHome(null); setShowIntro(false); if(onHome)onHome(); }}
          onVisitOthers={()=>{ setShowHome(null); setShowIntro(true); }}
          onBack={()=>setTurtleStep('know')}/>
      )}
      {showHome === 'bear' && (
        <div style={{ position:'fixed', inset:0, zIndex:300, background:'#0c0e1a' }}>
          <img src={bearLit ? RES('assets/home-bear-light.png') : RES('assets/home-bear-dark.jpg')}
            alt="小熊的家"
            style={{ position:'absolute', inset:0, width:'100%', height:'100%',
              objectFit:'cover', objectPosition:'center', userSelect:'none',
              transition:'opacity .4s ease' }}/>
          {/* Title */}
          <div style={{ position:'absolute', left:20, top:18, zIndex:4, pointerEvents:'none',
            background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
            padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
            fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>🐻 小熊的家</div>
          {/* Back */}
          <button onClick={()=>setShowHome(null)} aria-label="返回邻居街"
            style={{ position:'absolute', right:20, top:18, zIndex:5,
              width:54, height:54, background:'#fff', border:'3px solid #3a2818',
              borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
              display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
          {/* Hint while dark — centered */}
          {!bearLit && (
            <div style={{ position:'absolute', left:'50%', top:'47%', transform:'translate(-50%,-50%)', zIndex:5,
              background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:18,
              padding:'12px 26px', fontFamily:'var(--font-disp)', fontWeight:800,
              color:'#3a2818', fontSize:22, boxShadow:'0 5px 0 #3a2818',
              animation:'bob-center 2.2s ease-in-out infinite, rr-delay .35s ease .5s both', pointerEvents:'none', textAlign:'center', whiteSpace:'nowrap' }}>
              🐻 小熊的家发生了什么？开灯看看吧！
            </div>
          )}
          {bearLit && (
            <button onClick={()=>{ setShowHome(null); setBearClue(true); }}
              aria-label="点击小熊"
              style={{ position:'absolute', left:'61%', top:'48%', width:'14%', height:'34%',
                zIndex:6, background:'transparent', border:'none', cursor:'pointer',
                borderRadius:'20%' }}/>
          )}
          {bearLit && (
            <div onClick={()=>{ setShowHome(null); setBearClue(true); }}
              style={{ position:'absolute', left:'50%', top:'47%', transform:'translate(-50%,-50%)', zIndex:7,
                background:'#FFD24D', border:'3px solid #3a2818', borderRadius:18,
                padding:'12px 26px', fontFamily:'var(--font-disp)', fontWeight:800,
                color:'#3a2818', fontSize:22, boxShadow:'0 5px 0 #3a2818', cursor:'pointer',
                animation:'bob-center 2.2s ease-in-out infinite, rr-delay .35s ease .5s both', textAlign:'center', whiteSpace:'nowrap' }}>
              👆 点击小熊，问问它怎么了
            </div>
          )}
          {/* Light switch — wall toggle */}
          {!bearLit && (
            <div style={{ position:'absolute', right:'5%', top:'38%', zIndex:6,
              display:'flex', flexDirection:'column', alignItems:'center', gap:12 }}>
              <button aria-label="开灯"
                onClick={()=>{
                  try { const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
                    const o=ctx.createOscillator(), g=ctx.createGain();
                    o.frequency.value=900; o.type='sine'; o.connect(g); g.connect(ctx.destination);
                    g.gain.setValueAtTime(.2,ctx.currentTime); g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.25);
                    o.start(); o.stop(ctx.currentTime+.3);
                  } catch(_){}
                  setTimeout(()=>setBearLit(true), 350);
                }}
                style={{ width:74, height:104, background:'linear-gradient(180deg,#FFF8E8,#EAD9B0)',
                  border:'4px solid #8b6a3a', borderRadius:14, cursor:'pointer', padding:0,
                  boxShadow:'0 6px 0 #6b4f28, 0 10px 18px rgba(0,0,0,.35)', position:'relative',
                  display:'flex', flexDirection:'column', justifyContent:'flex-end',
                  animation:'bob 1.6s ease-in-out infinite' }}>
                {/* rocker — currently OFF (down) */}
                <div style={{ position:'absolute', left:'50%', top:8, transform:'translateX(-50%)',
                  width:46, height:80, background:'#3a2a18', borderRadius:8, boxShadow:'inset 0 0 0 2px rgba(255,255,255,.12)' }}>
                  <div style={{ position:'absolute', left:0, right:0, bottom:4, height:36,
                    background:'linear-gradient(180deg,#5a4630,#2a1f12)', borderRadius:6,
                    boxShadow:'0 -2px 4px rgba(0,0,0,.4)' }}/>
                  <div style={{ position:'absolute', left:'50%', bottom:42, transform:'translateX(-50%)',
                    color:'#9a8a6a', fontSize:11, fontWeight:800 }}>○</div>
                </div>
              </button>
              <div style={{ background:'#fff', border:'3px solid #3a2818', borderRadius:14,
                padding:'8px 18px', fontFamily:'var(--font-disp)', fontWeight:800,
                color:'#3a2818', fontSize:16, boxShadow:'0 3px 0 #3a2818' }}>💡 开灯</div>
            </div>
          )}
        </div>
      )}
      {showHome === 'fox' &&
        <FoxHomeGlass
          onClose={() => setShowHome(null)}
          onFound={() => { setShowHome(null); setFoxClue(true); }} />
      }
      {foxClue &&
      <FoxClueScene onClose={() => {setFoxClue(false);setShowHome('fox');}}
      onSolved={() => {setFoxClue(false);setFoxKnow(true);}} />
      }
      {foxKnow &&
      <FoxKnowledgeCard onContinue={() => {setFoxKnow(false);setFoxResp(true);}} />
      }
      {foxResp &&
      <FoxResponseQuiz
        onDone={() => {setFoxResp(false);setShowIntro(false);if(onHome)onHome();}}
        onVisitOthers={() => {setFoxResp(false);setShowHome(null);setShowIntro(true);}}
        onBack={() => {setFoxResp(false);setFoxKnow(true);}} />
      }
      {bearClue && (
        <BearClueScene
          onClose={()=>{ setBearClue(false); setShowHome('bear'); }}
          onSolved={()=>{ setBearClue(false); setBearKnow(true); }}/>
      )}
      {bearKnow && (
        <BearKnowledgeCard onContinue={(kind)=>{
          if (kind === 'back') { setBearKnow(false); setBearClue(true); }
          else { setBearKnow(false); setBearResp(true); }
        }}/>
      )}
      {bearResp && (
        <BearResponseQuiz
          onDone={()=>{ setBearResp(false); setShowIntro(false); if(onHome)onHome(); }}
          onVisitOthers={()=>{ setBearResp(false); setShowHome(null); setShowIntro(true); }}
          onBack={()=>{ setBearResp(false); setBearKnow(true); }}/>
      )}
      {showHome === 'lion' && lionStep === 'drum' && (
        <LionDrumRoom
          onClose={()=>setShowHome(null)}
          onProceed={()=>setLionStep('clue')}/>
      )}
      {showHome === 'lion' && lionStep === 'clue' && (
        <LionClueScene
          onClose={()=>setLionStep('drum')}
          onSolved={()=>setLionStep('know')}/>
      )}
      {showHome === 'lion' && lionStep === 'know' && (
        <LionKnowledgeCard onContinue={(kind)=>{
          if (kind === 'back') setLionStep('clue');
          else setLionStep('resp');
        }}/>
      )}
      {showHome === 'lion' && lionStep === 'resp' && (
        <LionResponseQuiz
          onDone={()=>{ setShowHome(null); setShowIntro(false); if(onHome)onHome(); }}
          onVisitOthers={()=>{ setShowHome(null); setShowIntro(true); }}
          onBack={()=>setLionStep('know')}/>
      )}
      {/* shared 跳过 button — jumps straight to the emotion card (know step) */}
      {showHome && (() => {
        const skip = {
          fox: ()=>{ setFoxClue(false); setFoxKnow(true); },
          bear: ()=>{ setBearClue(false); setBearKnow(true); },
          lion: ()=>setLionStep('know'), rabbit: ()=>setRabbitStep('know'),
          hog: ()=>setHogStep('know'), squirrel: ()=>setSqStep('know'),
          owl: ()=>setOwlStep('know'), peacock: ()=>setPeacockStep('know'),
          dog: ()=>setDogStep('know'), cat: ()=>setCatStep('know'),
          penguin: ()=>setPenguinStep('know'), turtle: ()=>setTurtleStep('know'),
        }[showHome];
        const cur = { fox: foxKnow||foxResp, bear: bearKnow||bearResp, lion:['know','resp'].includes(lionStep),
          rabbit:['know','resp'].includes(rabbitStep), hog:['know','resp'].includes(hogStep),
          squirrel:['know','resp'].includes(sqStep), owl:['know','resp'].includes(owlStep),
          peacock:['know','resp'].includes(peacockStep), dog:['know','resp'].includes(dogStep),
          cat:['know','resp'].includes(catStep), penguin:['know','resp'].includes(penguinStep),
          turtle:['know','resp'].includes(turtleStep) }[showHome];
        if (!skip || cur) return null;
        return (
          <button onClick={skip} aria-label="跳过"
            style={{ position:'fixed', right:18, bottom:16, zIndex:460,
              padding:'7px 16px', background:'rgba(255,255,255,.82)', color:'#7a6a4a',
              border:'2px solid #b6a888', borderRadius:999, cursor:'pointer',
              fontFamily:'var(--font-disp)', fontWeight:800, fontSize:14, boxShadow:'0 2px 0 #b6a888' }}>
            跳过 ⏭
          </button>
        );
      })()}
    </div>);

}

Object.assign(window, { RecognitionScreen });

// 狐狸的家 - 擦玻璃互动：模糊玻璃图(canvas) 擦掉露出干净图，找到小狐狸
function FoxHomeGlass({ onClose, onFound }) {
  const wrapRef = React.useRef(null);
  const canvasRef = React.useRef(null);
  const fogRef = React.useRef(null);
  const drawingRef = React.useRef(false);
  const foxWipesRef = React.useRef(0);
  const [cloth, setCloth] = React.useState({ x: -200, y: -200, show: false });
  const [foxFound, setFoxFound] = React.useState(false);
  const [foxHover, setFoxHover] = React.useState(false);

  // Fox window region (fraction of canvas) — where the fox appears in the clean image
  const FOX = { x0: 0.57, x1: 0.80, y0: 0.16, y1: 0.66 };

  React.useEffect(() => {
    const canvas = canvasRef.current, wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const drawFog = () => {
      const img = fogRef.current; if (!img) return;
      const ctx = canvas.getContext('2d');
      const cw = canvas.width, ch = canvas.height;
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, cw, ch);
      const ir = img.width / img.height, cr = cw / ch;
      let dw, dh, dx, dy;
      if (ir > cr) { dh = ch; dw = ch * ir; dx = (cw - dw) / 2; dy = 0; }
      else { dw = cw; dh = cw / ir; dx = 0; dy = (ch - dh) / 2; }
      ctx.drawImage(img, dx, dy, dw, dh);
    };
    const resize = () => {
      const r = wrap.getBoundingClientRect();
      canvas.width = r.width; canvas.height = r.height;
      drawFog();
    };
    const img = new Image();
    img.onload = () => { fogRef.current = img; resize(); };
    img.src = RES("assets/fox-home-foggy.jpg");
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  const wipeAt = (clientX, clientY) => {
    const canvas = canvasRef.current; if (!canvas) return;
    const r = canvas.getBoundingClientRect();
    const x = clientX - r.left, y = clientY - r.top;
    const ctx = canvas.getContext('2d');
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, Math.max(46, canvas.width * 0.045), 0, Math.PI * 2);
    ctx.fill();
    setCloth({ x, y, show: true });
    // track wiping over the fox region
    const fx = x / canvas.width, fy = y / canvas.height;
    if (!foxFound && fx > FOX.x0 && fx < FOX.x1 && fy > FOX.y0 && fy < FOX.y1) {
      foxWipesRef.current += 1;
      if (foxWipesRef.current > 18) setFoxFound(true);
    }
  };

  const onDown = (e) => { drawingRef.current = true; const t = e.touches ? e.touches[0] : e; wipeAt(t.clientX, t.clientY); };
  const onMove = (e) => {
    const t = e.touches ? e.touches[0] : e;
    setCloth(c => ({ ...c, x: c.x, y: c.y })); // noop keep
    if (drawingRef.current) { if (e.touches) e.preventDefault(); wipeAt(t.clientX, t.clientY); }
    else {
      const canvas = canvasRef.current; if (!canvas) return;
      const r = canvas.getBoundingClientRect();
      setCloth({ x: t.clientX - r.left, y: t.clientY - r.top, show: true });
    }
  };
  const onUp = () => { drawingRef.current = false; };

  return (
    <div ref={wrapRef} style={{ position: 'fixed', inset: 0, zIndex: 300, background: '#FFE9C7', overflow: 'hidden' }}>
      {/* clean image underneath */}
      <img src={RES("assets/fox-home-clean.jpg")} alt="狐狸的家"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%',
          objectFit: 'cover', objectPosition: 'center', userSelect: 'none', pointerEvents: 'none' }} />
      {/* foggy glass canvas on top — wipe to reveal */}
      <canvas ref={canvasRef}
        onMouseDown={onDown} onMouseMove={onMove} onMouseUp={onUp} onMouseLeave={() => { onUp(); setCloth(c => ({ ...c, show: false })); }}
        onTouchStart={onDown} onTouchMove={onMove} onTouchEnd={onUp}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', cursor: 'none', touchAction: 'none' }} />

      {/* cloth (抹布) cursor */}
      {cloth.show &&
        <div style={{ position: 'absolute', left: cloth.x, top: cloth.y, transform: 'translate(-50%,-50%) rotate(-12deg)',
          width: 78, height: 60, zIndex: 6, pointerEvents: 'none',
          background: 'repeating-linear-gradient(45deg,#7FC7FF 0 10px,#A8DBFF 10px 20px)',
          border: '4px solid #fff', borderRadius: 12,
          boxShadow: '0 6px 14px rgba(0,0,0,.3), inset 0 0 0 2px rgba(255,255,255,.5)' }}>
          <div style={{ position: 'absolute', inset: 6, border: '2px dashed rgba(255,255,255,.7)', borderRadius: 8 }} />
        </div>
      }

      {/* title */}
      <div style={{ position: 'absolute', left: 20, top: 18, zIndex: 4, pointerEvents: 'none',
        background: 'rgba(255,255,255,.92)', border: '3px solid #3a2818', borderRadius: 14,
        padding: '8px 16px', fontFamily: 'var(--font-disp)', fontWeight: 800, color: '#3a2818',
        fontSize: 18, letterSpacing: 1, boxShadow: '0 4px 0 #3a2818' }}>🦊 小狐狸的家</div>

      {/* back */}
      <button onClick={onClose} aria-label="返回邻居街"
        style={{ position: 'absolute', right: 20, top: 18, zIndex: 7,
          width: 52, height: 52, background: '#fff', border: '3px solid #3a2818',
          borderRadius: '50%', cursor: 'pointer', boxShadow: '0 4px 0 #3a2818',
          display: 'grid', placeItems: 'center', fontSize: 22, color: '#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>

      {/* hint while searching */}
      {!foxFound &&
        <div style={{ position: 'absolute', left: '50%', top: '47%', transform: 'translate(-50%,-50%)', zIndex: 5,
          background: 'rgba(255,255,255,.92)', border: '3px solid #3a2818', borderRadius: 18,
          padding: '12px 26px', fontFamily: 'var(--font-disp)', fontWeight: 800,
          color: '#3a2818', fontSize: 22, boxShadow: '0 5px 0 #3a2818',
          animation: 'bob-center 2.2s ease-in-out infinite, rr-delay .35s ease .5s both', pointerEvents: 'none', textAlign: 'center', whiteSpace: 'nowrap' }}>
          🧽 找找小狐狸在哪里
        </div>
      }

      {/* fox found → click to talk (no pulse) */}
      {foxFound &&
        <button onClick={onFound} aria-label="看看小狐狸怎么了"
          style={{ position: 'absolute', left: `${(FOX.x0 + FOX.x1) / 2 * 100}%`, top: `${(FOX.y0 + FOX.y1) / 2 * 100}%`,
            transform: 'translate(-50%,-50%)', width: '24%', height: '54%',
            zIndex: 8, background: 'transparent', border: 'none', cursor: 'pointer',
            borderRadius: '24%' }} />
      }
      {foxFound &&
        <div onClick={onFound} style={{ position: 'absolute', left: '50%', top: '47%', transform: 'translate(-50%,-50%)', zIndex: 9,
          background: '#FFD24D', border: '3px solid #3a2818', borderRadius: 18,
          padding: '12px 26px', fontFamily: 'var(--font-disp)', fontWeight: 800,
          color: '#3a2818', fontSize: 22, boxShadow: '0 5px 0 #3a2818', cursor: 'pointer',
          animation: 'bob-center 2.2s ease-in-out infinite, rr-delay .35s ease .5s both', textAlign: 'center', whiteSpace: 'nowrap' }}>
          🔎 找到小狐狸啦！点它看看它怎么了 ✨
        </div>
      }
    </div>
  );
}