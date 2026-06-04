// Town homepage — uses the rendered diorama image as background,
// overlays invisible clickable hotspots over each station.

const TURTLE_QUIZ = [
  { q:'当你像乌龟一样"缩进壳里"的时候，应该做什么事情？',
    opts:['先大喊大叫','先停下来、安静一下','去推别人'], correct:1,
    exp:'乌龟情绪管理法的第一步就是像乌龟一样"缩起来"，让自己先停下来，不再继续吵闹或做伤人的事。' },
  { q:'生气的时候，乌龟情绪管理法教我们先做哪一件事？',
    opts:['深呼吸，让自己慢慢冷静下来','立刻打人或摔东西','假装没看见别人'], correct:0,
    exp:'停下来后，要做深呼吸，慢慢吸气、慢慢呼气，帮助身体和情绪都慢慢安静下来。' },
  { q:'用乌龟情绪管理法时，下面哪一种做法是对的？',
    opts:['想一想发生了什么事，怎么解决','一直生气，不说话，也不想办法','把责任都推给别人'], correct:0,
    exp:'情绪慢慢平静后，要开始"用脑袋想一想"：发生了什么？我可以怎么做才更好？' },
  { q:'如果你还是很难过或很生气，可以怎么做？',
    opts:['找老师或家长说一说，请他们帮忙','躲起来一个人越想越生气','去欺负别的小朋友'], correct:0,
    exp:'当自己还解决不了情绪和问题时，可以请大人帮忙，用说一说、聊一聊的方式。' },
  { q:'乌龟情绪管理法做完一整套步骤后，你应该是什么样子？',
    opts:['情绪平静多了，能好好说话、想办法','比刚才更生气','乱发脾气，让大家都不开心'], correct:0,
    exp:'运用乌龟情绪管理法，就是从很生气、很难过，慢慢变得平静，能用嘴巴好好说、用脑袋想办法。' },
];

function beep(freq, dur, type) {
  try { const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
    const o=ctx.createOscillator(), g=ctx.createGain(); o.type=type||'sine'; o.frequency.value=freq;
    o.connect(g); g.connect(ctx.destination); g.gain.setValueAtTime(.18,ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+dur); o.start(); o.stop(ctx.currentTime+dur+.02);
  } catch(_){}
}

function TurtleQuiz({ onClose }) {
  const [i, setI] = React.useState(0);
  const [picked, setPicked] = React.useState(null);
  const SpeakButton = window.SpeakButton;
  const [score, setScore] = React.useState(0);
  const [done, setDone] = React.useState(false);
  const cur = TURTLE_QUIZ[i];
  const pick = (idx) => {
    if (picked !== null) return;
    setPicked(idx);
    if (idx === cur.correct) { setScore(s=>s+1); [523,659,784].forEach((f,k)=>setTimeout(()=>beep(f,.25,'triangle'),k*90)); }
    else beep(180,.35,'sawtooth');
  };
  const next = () => {
    if (i+1 >= TURTLE_QUIZ.length) { setDone(true); try{ localStorage.setItem('turtle-method-done','1'); }catch(e){} }
    else { setI(i+1); setPicked(null); }
  };
  const restart = () => { setI(0); setPicked(null); setScore(0); setDone(false); };
  const LETTERS = ['A','B','C'];
  return (
    <div style={{ position:'fixed', inset:0, zIndex:340, background:'rgba(40,28,60,.72)',
      display:'flex', alignItems:'center', justifyContent:'center', padding:'2vw' }}>
      <div style={{ width:'min(92vw,720px)', maxHeight:'92vh', overflowY:'auto', position:'relative',
        background:'linear-gradient(180deg,#FFFDF6,#F3ECFF)', border:'4px solid #6a4eb5',
        borderRadius:24, boxShadow:'0 16px 40px rgba(0,0,0,.4)', padding:'26px 30px',
        fontFamily:'var(--font-disp)' }}>
        <button onClick={onClose} aria-label="关闭测验" title="关闭测验"
          style={{ position:'absolute', right:16, top:16, width:44, height:44, borderRadius:'50%',
            background:'#fff', border:'3px solid #3a2818', cursor:'pointer', boxShadow:'0 3px 0 #3a2818',
            display:'grid', placeItems:'center', zIndex:5, fontSize:22, color:'#3a2818', lineHeight:1 }}>
          ✕
        </button>

        {!done ? (
          <>
            <div style={{ textAlign:'center', fontWeight:900, fontSize:20, color:'#6a4eb5' }}>
              🐢 乌龟情绪小测验
            </div>
            <div style={{ textAlign:'center', color:'#8a7aa8', fontWeight:700, fontSize:14, margin:'4px 0 14px' }}>
              第 {i+1} / {TURTLE_QUIZ.length} 题
            </div>
            <div style={{ display:'flex', alignItems:'flex-start', gap:10, marginBottom:16 }}>
              <SpeakButton size={34} text={`${i+1}. ${cur.q}。${LETTERS.slice(0,cur.opts.length).map((L,k)=>L+'：'+cur.opts[k]).join('。')}`}/>
              <div style={{ fontWeight:900, fontSize:21, color:'#3a2818', lineHeight:1.5, textWrap:'pretty', flex:1 }}>
                {i+1}. {cur.q}
              </div>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
              {cur.opts.map((o,idx)=>{
                const isCorrect = picked!==null && idx===cur.correct;
                const isWrong = picked===idx && idx!==cur.correct;
                return (
                  <button key={idx} onClick={()=>pick(idx)} disabled={picked!==null}
                    style={{ display:'flex', alignItems:'center', gap:12, textAlign:'left',
                      padding:'14px 18px', borderRadius:16, cursor: picked!==null?'default':'pointer',
                      border:'3px solid '+(isCorrect?'#4a9a4a':isWrong?'#c44e4e':'#c9a8e8'),
                      background: isCorrect?'#E6F7E6':isWrong?'#FCE4E4':'#fff',
                      fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, color:'#3a2818',
                      boxShadow:'0 3px 0 '+(isCorrect?'#4a9a4a':isWrong?'#c44e4e':'#b094e0') }}>
                    <span style={{ width:34, height:34, flexShrink:0, borderRadius:'50%',
                      background:isCorrect?'#4a9a4a':isWrong?'#c44e4e':'#EDE3FF', color:isCorrect||isWrong?'#fff':'#6a4eb5',
                      display:'grid', placeItems:'center', fontWeight:900 }}>{LETTERS[idx]}</span>
                    <span style={{ flex:1 }}>{o}</span>
                    {isCorrect && <span style={{ fontSize:22 }}>✅</span>}
                    {isWrong && <span style={{ fontSize:22 }}>❌</span>}
                  </button>
                );
              })}
            </div>
            {picked!==null && (
              <div className="pop-in" style={{ marginTop:16, background:'#FFF8E6',
                border:'2px dashed #C9881C', borderRadius:14, padding:'12px 16px',
                fontFamily:'var(--font-hand)', fontSize:17, color:'#5a3818', lineHeight:1.5 }}>
                {picked===cur.correct ? '🌟 答对啦！' : '💡 正确答案是 '+LETTERS[cur.correct]+'。'}
                <div style={{ marginTop:4 }}>{cur.exp}</div>
              </div>
            )}
            {picked!==null && (
              <div style={{ textAlign:'center', marginTop:18 }}>
                <button onClick={next}
                  style={{ padding:'12px 30px', background:'#FFD24D', color:'#7A4F0F',
                    border:'3px solid #8b5a1f', borderRadius:16, boxShadow:'0 4px 0 #8b5a1f',
                    fontFamily:'var(--font-disp)', fontWeight:900, fontSize:18, cursor:'pointer' }}>
                  {i+1>=TURTLE_QUIZ.length ? '看看结果 🎉' : '下一题 ▶'}
                </button>
              </div>
            )}
          </>
        ) : (
          <div style={{ textAlign:'center', padding:'10px 0' }}>
            <div style={{ fontSize:56 }}>🐢🌟</div>
            <div style={{ fontWeight:900, fontSize:24, color:'#6a4eb5', marginTop:8 }}>
              答对 {score} / {TURTLE_QUIZ.length} 题！
            </div>
            <div style={{ fontFamily:'var(--font-hand)', fontSize:18, color:'#5a3818', marginTop:10, lineHeight:1.5 }}>
              {score>=4 ? '太棒啦！你已经学会用乌龟情绪管理法照顾自己的心情啦～'
                : score>=2 ? '做得不错！再看一遍乌龟动画，会记得更牢哦～'
                : '没关系，我们再一起看看乌龟是怎么做的吧～'}
            </div>
            <div style={{ display:'flex', gap:12, justifyContent:'center', marginTop:20, flexWrap:'wrap' }}>
              <button onClick={restart}
                style={{ padding:'12px 24px', background:'#fff', color:'#6a4eb5',
                  border:'3px solid #6a4eb5', borderRadius:16, boxShadow:'0 4px 0 #b094e0',
                  fontFamily:'var(--font-disp)', fontWeight:900, fontSize:16, cursor:'pointer' }}>
                🔄 再测一次
              </button>
              <button onClick={onClose}
                style={{ padding:'12px 24px', background:'#FFD24D', color:'#7A4F0F',
                  border:'3px solid #8b5a1f', borderRadius:16, boxShadow:'0 4px 0 #8b5a1f',
                  fontFamily:'var(--font-disp)', fontWeight:900, fontSize:16, cursor:'pointer' }}>
                返回小剧场
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function TownMap({ t, onGoto, progress, allowed, childName, profile, onOverlayChange }) {
  const SpeakButton = window.SpeakButton;
  const [showMagicBook, setShowMagicBook] = React.useState(false);
  const [showCloud, setShowCloud] = React.useState(false);
  const [showCloudSub, setShowCloudSub] = React.useState(null);
  const [showMail, setShowMail] = React.useState(false);
  const [showForest, setShowForest] = React.useState(false);
  const [showGarden, setShowGarden] = React.useState(false);
  const [showMusic, setShowMusic] = React.useState(false);
  const [showMemory, setShowMemory] = React.useState(false);
  const [showTheaterQuiz, setShowTheaterQuiz] = React.useState(false);
  const overlayOpen = showMagicBook || showCloud || !!showCloudSub || showMail || showForest || showGarden || showMusic || showMemory || showTheaterQuiz;
  React.useEffect(() => { onOverlayChange && onOverlayChange(overlayOpen); }, [overlayOpen]);
  // 彩虹留言亭内景背景音乐
  React.useEffect(() => {
    if (!window.RR_bgm) return;
    if (showMail) { window.RR_bgm.push('assets/bgm-mail.mp3', 0.35); return () => window.RR_bgm.pop(); }
  }, [showMail]);
  // 心情纪念册内景背景音乐（第一层子场景就开始）
  React.useEffect(() => {
    if (!window.RR_bgm) return;
    if (showMemory) { window.RR_bgm.push('assets/bgm-report.mp3', 0.3); return () => window.RR_bgm.pop(); }
  }, [showMemory]);
  React.useEffect(() => {
    const close = () => { setShowMagicBook(false); setShowCloud(false); setShowCloudSub(null); setShowMail(false); setShowForest(false); setShowGarden(false); setShowMusic(false); setShowMemory(false); setShowTheaterQuiz(false); };
    window.addEventListener('rr-home', close);
    return () => window.removeEventListener('rr-home', close);
  }, []);
  const [questOpen, setQuestOpen] = React.useState(false);
  const [questSeen, setQuestSeen] = React.useState(() => {
    try {return localStorage.getItem('quest-seen') === '1';} catch (e) {return false;}
  });
  const [showPanda, setShowPanda] = React.useState(() => !window.__pandaShown);
  const [pandaReady, setPandaReady] = React.useState(false);
  React.useEffect(()=>{ const id=setTimeout(()=>setPandaReady(true), 650); return ()=>clearTimeout(id); }, []);
  const [pandaSeen, setPandaSeen] = React.useState(() => {
    try {return localStorage.getItem('panda-seen') === '1';} catch(e){return false;}
  });
  const openQuest = () => {
    setQuestOpen(true);
    setQuestSeen(true);
    try {localStorage.setItem('quest-seen', '1');} catch (e) {}
  };

  // Hotspot positions over the background image (in % of the rendered image area)
  // Numbered to match the labels baked into the artwork.
  const HOTSPOTS = [
  { id: 'recognition', num: 1, label: '彩虹邻居街', left: 49, top: 22, w: 26, h: 22 },
  { id: 'garden', num: 2, label: '心情魔法书屋', left: 74, top: 27, w: 20, h: 24 },
  { id: 'regulation', num: 3, label: '云朵暖心站', left: 90, top: 48, w: 14, h: 22 },
  { id: 'empathy', num: 5, label: '星光音乐森林', left: 53, top: 87, w: 22, h: 22 },
  { id: 'diary', num: 4, label: '彩虹留言亭', left: 86, top: 81, w: 14, h: 22 },
  { id: 'report', num: 6, label: '彩虹心情纪念册', left: 18, top: 78, w: 18, h: 22 }];


  return (
    <div className="town" style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#9bd5f0' }}>
      {/* The diorama background image — fills viewport, preserves aspect */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'url("'+RES("assets/town-bg.png")+'")',
        backgroundSize: '103% 100%',
        backgroundPosition: 'right center',
        backgroundRepeat: 'no-repeat',
        zIndex: 0
      }} />

      {/* Aspect-ratio container so hotspots line up with the artwork */}
      <div style={{
        position: 'absolute', inset: 0,
        display: 'grid', placeItems: 'center',
        pointerEvents: 'none'
      }}>
        <div style={{
          position: 'relative',
          width: 'min(100vw, calc(100vh * 1.776))',
          height: 'min(100vh, calc(100vw / 1.776))',
          pointerEvents: 'none'
        }}>
          {HOTSPOTS.map((h) => {
            const locked = allowed && !allowed.includes(h.id);
            const done = progress[h.id] === 'done';
            return (
              <button key={h.id}
              onClick={() => { if (locked) return;
                if (h.id === 'garden') setShowMagicBook(true);
                else if (h.id === 'regulation') setShowCloud(true);
                else if (h.id === 'diary') setShowMail(true);
                else if (h.id === 'empathy') setShowForest(true);
                else if (h.id === 'report') setShowMemory(true);
                else onGoto(h.id);
              }}
              disabled={locked}
              aria-label={h.label}
              style={{
                position: 'absolute',
                left: `${h.left - h.w / 2}%`,
                top: `${h.top - h.h / 2}%`,
                width: `${h.w}%`,
                height: `${h.h}%`,
                background: 'transparent',
                border: 'none',
                cursor: locked ? 'not-allowed' : 'pointer',
                pointerEvents: 'auto',
                borderRadius: '14%',
                outline: 'none',
                transition: 'transform .2s ease, filter .2s ease, box-shadow .2s ease',
                filter: locked ? 'grayscale(.7)' : 'none'
              }}
              onMouseEnter={(e) => {
                if (locked) return;
                e.currentTarget.style.transform = 'translateY(-6px) scale(1.04)';
                e.currentTarget.style.boxShadow = '0 0 0 4px rgba(255,210,77,.7), 0 0 32px rgba(255,210,77,.85)';
                e.currentTarget.style.background = 'rgba(255,250,180,.18)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0) scale(1)';
                e.currentTarget.style.boxShadow = 'none';
                e.currentTarget.style.background = 'transparent';
              }}>
                {/* Done badge */}
                {done &&
                <div style={{
                  position: 'absolute', top: -12, right: -12, width: 42, height: 42,
                  background: '#FFD24D', borderRadius: '50%', border: '3px solid #C9881C',
                  display: 'grid', placeItems: 'center', fontSize: 18, fontWeight: 800, color: '#7A4F0F',
                  boxShadow: '0 4px 0 #C9881C'
                }}>✓</div>
                }
                {/* Lock badge */}
                {locked &&
                <div style={{
                  position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
                  background: '#fff', borderRadius: '50%', width: 54, height: 54,
                  display: 'grid', placeItems: 'center', fontSize: 26,
                  border: '3px solid #3a2818', boxShadow: '0 4px 0 #3a2818'
                }}>🔒</div>
                }
              </button>);

          })}
        </div>
      </div>

      {/* Floating dream bubbles — pink, erratic drift */}
      {[...Array(18)].map((_,i) => {
        const size = 22 + (i*7 % 38);
        const startLeft = (i*17 + 3) % 96;
        const dur = 12 + (i*3 % 10);
        const delay = (i*1.3) % 9;
        return (
          <div key={`bub${i}`} style={{
            position:'absolute',
            left:`${startLeft}%`,
            bottom:`-${50 + (i%6)*10}px`,
            width: size, height: size,
            borderRadius:'50%',
            background:'radial-gradient(circle at 30% 30%, rgba(255,255,255,.9), rgba(255,200,225,.65) 40%, rgba(255,140,190,.4) 80%)',
            border:'2px solid rgba(255,200,225,.85)',
            boxShadow:'inset -3px -4px 8px rgba(220,120,170,.3), 0 0 14px rgba(255,180,210,.7)',
            pointerEvents:'none', zIndex: 9,
            animation:`drift-${i%6} ${dur}s ease-in-out ${delay}s infinite`,
            opacity: .85,
          }}/>
        );
      })}

      {/* Panda glowing iris — click to show dialog */}
      {/* Panda mayor NPC dialog — auto shows on landing */}
      {showPanda && pandaReady && (
        <div style={{ position:'fixed', left:0, right:0, bottom:'2.5vh', zIndex:120,
          display:'flex', justifyContent:'center', pointerEvents:'none',
          animation:'fade-in .3s ease-out' }}>
          <div style={{ position:'relative', display:'flex', alignItems:'flex-end', gap:0, pointerEvents:'auto',
            width:'min(820px, 94vw)', animation:'scroll-pop .5s cubic-bezier(.34,1.56,.64,1)' }}>
            {/* Panda */}
            <img src={RES('assets/panda-mayor.png')} alt="镇长爷爷"
              style={{ width:'clamp(110px,16vw,180px)', height:'auto', flexShrink:0,
                filter:'drop-shadow(0 8px 14px rgba(0,0,0,.3))', marginBottom:-6, marginRight:-10, zIndex:2,
                animation:'bob 2.6s ease-in-out infinite' }}/>
            {/* Speech bubble */}
            <div style={{ flex:1, position:'relative', background:'rgba(255,255,255,.9)', backdropFilter:'blur(3px)', WebkitBackdropFilter:'blur(3px)', border:'4px solid #3a2818',
              borderRadius:24, padding:'22px 26px', boxShadow:'0 8px 0 #3a2818',
              fontFamily:'var(--font-hand)', fontSize:'clamp(15px,1.7vw,20px)', lineHeight:1.7, color:'#3a2818' }}>
              <div style={{ position:'absolute', left:-16, bottom:40, width:0, height:0,
                borderTop:'13px solid transparent', borderBottom:'13px solid transparent', borderRight:'20px solid #3a2818' }}/>
              <div style={{ position:'absolute', left:-11, bottom:42, width:0, height:0,
                borderTop:'11px solid transparent', borderBottom:'11px solid transparent', borderRight:'16px solid #fff' }}/>
              <div style={{ position:'absolute', right:14, top:14, display:'flex', gap:8 }}>
                <SpeakButton size={34} profile="grandpa" text={`${childName || '小朋友'}，欢迎来到彩虹心情小镇！我是镇长爷爷。今天小动物们要坐彩虹列车办音乐会啦！可是，列车快出发了，还没有一只小动物上车。它们都去哪里了？发生了什么？你愿意去看一看小动物们，帮助大家顺利上车吗？`}/>
                <button onClick={()=>{ window.__pandaShown = true; setShowPanda(false); }} aria-label="关闭"
                  style={{ width:34, height:34, borderRadius:'50%', background:'#fff', border:'2px solid #3a2818',
                    boxShadow:'0 2px 0 #3a2818', cursor:'pointer', fontSize:16, color:'#3a2818',
                    display:'grid', placeItems:'center', padding:0, lineHeight:1 }}>✕</button>
              </div>
              <b style={{ color:'#7A4F0F', fontSize:'1.1em' }}>{childName || '小朋友'}</b>，欢迎来到彩虹心情小镇！我是 <b>镇长爷爷</b>。<br/>
              今天小动物们要坐彩虹列车办音乐会啦！可是，列车快出发了，还没有一只小动物上车。<br/>
              它们都去哪里了？发生了什么？<br/>
              <b>你愿意去看一看小动物们，帮助大家顺利上车吗？</b>
              <div style={{ display:'flex', gap:12, marginTop:16, flexWrap:'wrap' }}>
                <button onClick={()=>{ window.__pandaShown = true; setShowPanda(false); onGoto && onGoto('recognition'); }}
                  style={{ flex:'1 1 auto', padding:'12px 18px', background:'#FFD24D', color:'#7A4F0F',
                    border:'3px solid #3a2818', borderRadius:14, boxShadow:'0 4px 0 #C9881C',
                    fontFamily:'var(--font-disp)', fontWeight:800, fontSize:'clamp(14px,1.6vw,18px)', cursor:'pointer' }}>
                  🚂 愿意，前往彩虹友邻会
                </button>
                <button onClick={()=>{ window.__pandaShown = true; setShowPanda(false); }}
                  style={{ padding:'12px 22px', background:'#fff', color:'#3a2818',
                    border:'3px solid #3a2818', borderRadius:14, boxShadow:'0 4px 0 #3a2818',
                    fontFamily:'var(--font-disp)', fontWeight:800, fontSize:'clamp(14px,1.6vw,18px)', cursor:'pointer' }}>
                  留在主页
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Greeting bubble - removed */}

      {/* Quest scroll button */}
      {showMagicBook && (
        <MagicBookHouse onClose={()=>setShowMagicBook(false)}/>
      )}
      {showCloud && (
        <div style={{ position:'fixed', inset:0, zIndex:300, background:'#9BD3F0' }}>
          <img src={RES("assets/cloud-station.png")} alt="云朵暖心站"
            style={{ position:'absolute', inset:0, width:'100%', height:'100%',
              objectFit:'cover', objectPosition:'center', userSelect:'none' }}/>
          <div style={{ position:'absolute', left:20, top:18, zIndex:5, pointerEvents:'none',
            background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
            padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
            fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>☁️ 云朵暖心站</div>
          <button onClick={()=>setShowCloud(false)} aria-label="返回小镇"
            style={{ position:'absolute', right:20, top:18, zIndex:5,
              width:54, height:54, background:'#fff', border:'3px solid #3a2818',
              borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
              display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
          {/* Breathing yoga - left arch */}
          <button onClick={()=>setShowCloudSub('breathing')}
            aria-label="呼吸瑜伽馆"
            style={{ position:'absolute', left:'18%', top:'58%', transform:'translate(-50%,-50%)',
              width:'24%', height:'56%', background:'transparent', border:'none',
              cursor:'pointer', borderRadius:'14%', zIndex:6 }}/>
          {/* Tips workshop - center arch */}
          <button onClick={()=>setShowCloudSub('tricks')}
            aria-label="心情妙招坊"
            style={{ position:'absolute', left:'50%', top:'58%', transform:'translate(-50%,-50%)',
              width:'24%', height:'56%', background:'transparent', border:'none',
              cursor:'pointer', borderRadius:'14%', zIndex:6 }}/>
          {/* Cloud theater - right arch */}
          <button onClick={()=>setShowCloudSub('theater')}
            aria-label="云朵小剧场"
            style={{ position:'absolute', left:'82%', top:'58%', transform:'translate(-50%,-50%)',
              width:'24%', height:'56%', background:'transparent', border:'none',
              cursor:'pointer', borderRadius:'14%', zIndex:6 }}/>
          {window.ScenePanda && <window.ScenePanda storageKey="cloud" text="欢迎来到云朵暖心站！在呼吸瑜伽馆，你可以跟着云朵慢慢呼吸。在心情妙招坊，你可以抽取神奇的妙招卡牌。还能去云朵小剧场看看小乌龟是怎么让心静下来的呢！"/>}
        </div>
      )}
      {showCloudSub === 'tricks' && (
        <TricksWorkshop onClose={()=>setShowCloudSub(null)}/>
      )}
      {showCloudSub === 'breathing' && (
        <div style={{ position:'fixed', inset:0, zIndex:310 }}>
          <RegulationScreen t={t} onComplete={()=>{}}/>
          <button onClick={()=>setShowCloudSub(null)} aria-label="返回云朵暖心站"
            style={{ position:'absolute', right:20, top:18, zIndex:30,
              width:54, height:54, background:'#fff', border:'3px solid #3a2818',
              borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
              display:'grid', placeItems:'center' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg>
          </button>
        </div>
      )}
      {showCloudSub === 'theater' && (
        <div style={{ position:'fixed', inset:0, zIndex:310 }}>
          <img src={RES("assets/cloud-theater.png")} alt="云朵小剧场"
            style={{ position:'absolute', inset:0, width:'100%', height:'100%',
              objectFit:'cover', objectPosition:'center', userSelect:'none' }}/>
          <CoverFitVideo
            src={RES("assets/turtle-method.mp4")}
            title="乌龟情绪管理法"
            imgW={1536} imgH={1024}
            duckBgm
            rect={{ x:0.1517, y:0.1592, w:0.6966, h:0.5635 }}/>
          <div style={{ position:'absolute', left:20, top:18, zIndex:5, pointerEvents:'none',
            background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
            padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
            fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>🎭 云朵小剧场</div>
          <button onClick={()=>setShowTheaterQuiz(true)} aria-label="乌龟情绪小测验"
            style={{ position:'absolute', left:'50%', bottom:'4%', transform:'translateX(-50%)', zIndex:6,
              padding:'12px 28px', background:'#FFD24D', color:'#7A4F0F',
              border:'3px solid #8b5a1f', borderRadius:18, boxShadow:'0 5px 0 #8b5a1f',
              fontFamily:'var(--font-disp)', fontWeight:900, fontSize:19, cursor:'pointer',
              animation:'bob-x 2.2s ease-in-out infinite, rr-delay .35s ease .5s both', whiteSpace:'nowrap' }}>
            📝 看完啦，来做 5 道小测验！
          </button>
          {showTheaterQuiz && <TurtleQuiz onClose={()=>setShowTheaterQuiz(false)}/>}
          <button onClick={()=>setShowCloudSub(null)} aria-label="返回云朵暖心站"
            style={{ position:'absolute', right:20, top:18, zIndex:5,
              width:54, height:54, background:'#fff', border:'3px solid #3a2818',
              borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
              display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
        </div>
      )}
      {showMail && (
        <div style={{ position:'fixed', inset:0, zIndex:310 }}>
          <img src={RES("assets/mail-booth.png")} alt="彩虹留言亭"
            style={{ position:'absolute', inset:0, width:'100%', height:'100%',
              objectFit:'cover', objectPosition:'center', userSelect:'none' }}/>
          <div style={{ position:'absolute', left:20, top:18, zIndex:5, pointerEvents:'none',
            background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
            padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
            fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>💌 彩虹留言亭</div>
          <button onClick={()=>setShowMail(false)} aria-label="返回小镇"
            style={{ position:'absolute', right:20, top:18, zIndex:5,
              width:54, height:54, background:'#fff', border:'3px solid #3a2818',
              borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
              display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
          <button onClick={()=>{ setShowMail(false); onGoto('diary'); }}
            aria-label="翻开我的心情日记本"
            style={{ position:'absolute', left:'34%', top:'64%', transform:'translate(-50%,-50%)',
              width:'21%', height:'12%', background:'transparent', border:'none',
              cursor:'pointer', borderRadius:'14%', zIndex:6,
              animation:'hot-pulse 1.4s ease-in-out infinite, rr-delay .35s ease .5s both' }}/>
          <div style={{ position:'absolute', left:'50%', top:'42%', transform:'translate(-50%,-50%)',
            background:'rgba(255,255,255,.95)', border:'3px solid #3a2818', borderRadius:18,
            padding:'10px 22px', fontFamily:'var(--font-disp)', fontWeight:800,
            color:'#3a2818', fontSize:19, boxShadow:'0 5px 0 #3a2818',
            animation:'bob-center 2.2s ease-in-out infinite, rr-delay .35s ease .5s both', pointerEvents:'none',
            zIndex:7, textAlign:'center', whiteSpace:'nowrap' }}>
            📔 翻开我的心情日记本
          </div>
          {window.ScenePanda && <window.ScenePanda storageKey="mail" text="叮咚～彩虹留言亭收到新的心情啦！今天发生了什么特别的事呢？快把你的心情留下来吧！这里会收藏你的声音、画画，还有今天的小秘密哦～"/>}
        </div>
      )}
      {showForest && (
        <div style={{ position:'fixed', inset:0, zIndex:310 }}>
          <img src={RES("assets/forest-stage.png")} alt="星光音乐森林"
            style={{ position:'absolute', inset:0, width:'100%', height:'100%',
              objectFit:'cover', objectPosition:'center', userSelect:'none' }}/>
          <div style={{ position:'absolute', left:20, top:18, zIndex:5, pointerEvents:'none',
            background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
            padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
            fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>🎤 星光音乐森林</div>
          <button onClick={()=>setShowForest(false)} aria-label="返回小镇"
            style={{ position:'absolute', right:20, top:18, zIndex:5,
              width:54, height:54, background:'#fff', border:'3px solid #3a2818',
              borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
              display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
          {/* Garden entrance — right */}
          <button onClick={()=>setShowGarden(true)}
            aria-label="心晴花园"
            style={{ position:'absolute', left:'70%', top:'56%', transform:'translate(-50%,-50%)',
              width:'24%', height:'48%', background:'transparent', border:'none',
              cursor:'pointer', borderRadius:'14%', zIndex:6 }}/>
          {/* Music stage entrance — left */}
          <button onClick={()=>setShowMusic(true)}
            aria-label="音乐舞台"
            style={{ position:'absolute', left:'30%', top:'56%', transform:'translate(-50%,-50%)',
              width:'24%', height:'48%', background:'transparent', border:'none',
              cursor:'pointer', borderRadius:'14%', zIndex:6 }}/>
          {window.ScenePanda && <window.ScenePanda storageKey="forest" text="星光音乐森林亮起来啦！快去音乐舞台试试不同乐器吧，说不定森林会跟着你的音乐一起变化呢！心晴花园里的小花，也正等你把它们慢慢种出来哦～"/>}
        </div>
      )}
      {showGarden && <HeartGarden onClose={()=>setShowGarden(false)}/>}
      {showMusic && <MusicStage onClose={()=>setShowMusic(false)}/>}
      {showMemory && (
        <div style={{ position:'fixed', inset:0, zIndex:310 }}>
          <img src={RES("assets/memory-book.png")} alt="彩虹心情纪念册"
            style={{ position:'absolute', inset:0, width:'100%', height:'100%',
              objectFit:'cover', objectPosition:'center', userSelect:'none' }}/>
          <div style={{ position:'absolute', left:20, top:18, zIndex:5, pointerEvents:'none',
            background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
            padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
            fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>⭐ 彩虹心情纪念册</div>
          <button onClick={()=>setShowMemory(false)} aria-label="返回小镇"
            style={{ position:'absolute', right:20, top:18, zIndex:5,
              width:54, height:54, background:'#fff', border:'3px solid #3a2818',
              borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
              display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>
          <button onClick={()=>{ setShowMemory(false); onGoto('report'); }}
            aria-label="翻开心情纪念册"
            style={{ position:'absolute', left:'50%', top:'50%', transform:'translate(-50%,-50%)',
              width:'24%', height:'46%', background:'transparent', border:'none',
              cursor:'pointer', borderRadius:'14%', zIndex:6 }}/>
          {window.ScenePanda && <window.ScenePanda storageKey="memory" text="你的心情纪念册已经悄悄更新啦！今天，你认识了哪些新的心情？学会了哪些调节情绪的办法？快翻开看看，心情旅程里藏着好多闪闪发光的回忆哦！"/>}
          <div style={{ position:'absolute', left:'50%', top:'29%', transform:'translate(-50%,-50%)',
            background:'rgba(255,255,255,.95)', border:'3px solid #3a2818', borderRadius:18,
            padding:'10px 22px', fontFamily:'var(--font-disp)', fontWeight:800,
            color:'#3a2818', fontSize:19, boxShadow:'0 5px 0 #3a2818',
            animation:'bob-center 2.2s ease-in-out infinite, rr-delay .35s ease .5s both', pointerEvents:'none',
            zIndex:7, textAlign:'center', whiteSpace:'nowrap' }}>
            📖 翻开心情纪念册
          </div>
        </div>
      )}
    </div>);

}

Object.assign(window, { TownMap });