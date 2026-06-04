// 心情魔法书屋 - Magic Book House
// 翻开的巨型绘本：目录页（12 种情绪入口）→ 单情绪页（左：动物 + 摄像头镜子；右：语音 + 身体贴纸）

const EMOTIONS_12 = [
  { id:'happy',     zh:'高兴',  emoji:'😄', animal:'fox',      animalZh:'小狐狸',
    bg:'#FFE89A', hint:['眼睛弯弯','嘴巴上扬','蹦蹦跳跳'],
    image:RES('assets/fox-happy.png'),
    voiceQ:'什么时候会让你开心得想跳起来呢？',
    stickers:['☀️','✨','🌟','💛'] },
  { id:'sad',       zh:'难过',  emoji:'😢', animal:'bear',     animalZh:'小熊',
    bg:'#BCD7E8', hint:['眼泪汪汪','低着头','抱住自己'],
    image:RES('assets/bear-sad.png'),
    voiceQ:'你什么时候会难过呢？',
    stickers:['💧','☁️','💙','🌧️'] },
  { id:'angry',     zh:'生气',  emoji:'😠', animal:'lion',     animalZh:'小狮子',
    bg:'#FFC9B0', hint:['眉毛皱皱','瞪大眼睛','拳头紧紧'],
    image:RES('assets/lion-angry.png'),
    voiceQ:'你什么时候会生气呀？',
    stickers:['🔥','💥','❤️','⚡'] },
  { id:'fear',      zh:'害怕',  emoji:'😨', animal:'rabbit',   animalZh:'小兔子',
    bg:'#D5E5DA', hint:['缩起来','耳朵垂下','心咚咚'],
    image:'assets/rabbit-fear.png',
    voiceQ:'你什么时候会害怕呢？',
    stickers:['🌑','☁️','💜','🫧'] },
  { id:'surprise',  zh:'惊讶',  emoji:'😲', animal:'hedgehog', animalZh:'小刺猬',
    bg:'#FFE08A', hint:['眼睛大大','嘴巴 O 型','哇～'],
    image:'assets/hedgehog-surprised.png',
    voiceQ:'什么事会让你惊讶得叫起来？',
    stickers:['⭐','✨','💫','🎉'] },
  { id:'grievance', zh:'委屈',  emoji:'🥺', animal:'squirrel', animalZh:'小松鼠',
    bg:'#E8D5E0', hint:['撅小嘴巴','想缩成球','鼻子酸酸'],
    image:'assets/squirrel-grievance.png',
    voiceQ:'什么时候你会觉得很委屈呢？',
    stickers:['💧','🥀','🌫️','🥺'] },
  { id:'nervous',   zh:'紧张',  emoji:'😰', animal:'deer',     animalZh:'小鹿',
    bg:'#FFE2CC', hint:['心跳快','手发抖','想躲'],
    voiceQ:'什么时候你会紧张呢？',
    stickers:['🌀','💦','😰','⚡'] },
  { id:'pride',     zh:'骄傲',  emoji:'😎', animal:'peacock',  animalZh:'孔雀',
    bg:'#FFE89A', hint:['挺胸','下巴抬高','闪亮'],
    voiceQ:'什么时候你会觉得自己很棒？',
    stickers:['👑','✨','🌟','💛'] },
  { id:'lonely',    zh:'孤单',  emoji:'🥲', animal:'penguin',  animalZh:'小企鹅',
    bg:'#C8DCEC', hint:['一个人','低头','小手垂'],
    voiceQ:'什么时候你会觉得有点孤单？',
    stickers:['🌙','☁️','💙','🌑'] },
  { id:'shy',       zh:'害羞',  emoji:'🙈', animal:'cat',      animalZh:'小猫',
    bg:'#FFD8E8', hint:['脸红红','想躲','偷偷笑'],
    voiceQ:'什么时候你会觉得有点害羞？',
    stickers:['🌸','💗','🌷','✨'] },
  { id:'disappoint',zh:'失望',  emoji:'😞', animal:'dog',      animalZh:'小狗',
    bg:'#DCD0E8', hint:['垂头','耳朵低','叹气'],
    voiceQ:'什么时候你会觉得很失望呢？',
    stickers:['🍂','💧','☁️','🥀'] },
  { id:'calm',      zh:'平静',  emoji:'😌', animal:'turtle',   animalZh:'乌龟',
    bg:'#C8E8C8', hint:['轻轻微笑','慢慢呼吸','放松松'],
    voiceQ:'什么时候你会觉得心里很平静？',
    stickers:['🍃','🌿','💚','🌊'] },
];


const CLUES4 = {
  happy:['眼睛弯弯','嘴巴上扬','脸圆鼓鼓','手舞足蹈'],
  sad:['眼泪汪汪','嘴角下垂','低头不语','抱住自己'],
  angry:['眉毛紧皱','眼睛瞪大','嘴巴鼓鼓','拳头紧握'],
  fear:['身体缩起','紧抱东西','眼睛睁大','躲进角落'],
  surprise:['眼睛圆圆','嘴巴张O','身体停住','发出哇声'],
  grievance:['低头不看','双手抱身','眼睛湿湿','小声说话'],
  nervous:['心跳很快','双手发抖','坐立不安','想要躲开'],
  pride:['抬头挺胸','下巴抬高','满脸笑容','闪闪发光'],
  lonely:['一个人待','低头不语','小手垂下','安安静静'],
  shy:['脸蛋红红','偷偷躲藏','小声说话','偷偷地笑'],
  disappoint:['垂头丧气','耳朵低垂','轻轻叹气','没有力气'],
  calm:['轻轻微笑','慢慢呼吸','全身放松','安安静静'],
};

const BODY_PARTS = [
  { id:'head',  label:'头',  x:50, y:14 },
  { id:'eye',   label:'眼睛', x:50, y:22 },
  { id:'mouth', label:'嘴',  x:50, y:30 },
  { id:'heart', label:'心口', x:50, y:46 },
  { id:'belly', label:'肚子', x:50, y:60 },
  { id:'hand',  label:'手',  x:20, y:54 },
  { id:'foot',  label:'脚',  x:50, y:88 },
];

function MagicBookHouse({ onClose }) {
  const [hallOpen, setHallOpen] = React.useState(true);
  const tier = (() => { try { return JSON.parse(localStorage.getItem('rr-profile')||'null')?.tier || 3; } catch(e){ return 3; } })();
  const [unlockTick, setUnlockTick] = React.useState(0);
  React.useEffect(() => { const h=()=>setUnlockTick(t=>t+1); window.addEventListener('rr-unlock-changed',h); return ()=>window.removeEventListener('rr-unlock-changed',h); }, []);
  const unlockedEmos = (window.RR_unlockedEmotions ? window.RR_unlockedEmotions(tier) : EMOTIONS_12.map(e=>e.id));
  const [openEmotion, setOpenEmotion] = React.useState(null);
  // 心情博物馆及其所有子场景的背景音乐
  React.useEffect(() => {
    if (window.RR_bgm) window.RR_bgm.push('assets/bgm-museum.mp3', 0.35, { startAt: 3, noFade: true });
    return () => { if (window.RR_bgm) window.RR_bgm.pop(); };
  }, []);
  const [rouletteEmo, setRouletteEmo] = React.useState(null); // roulette-picked emotion → write page
  const [showSaved, setShowSaved] = React.useState(false);
  // 不持久化 - 每次打开重新认识
  const [done, setDone] = React.useState(new Set());
  const [flipping, setFlipping] = React.useState(false);

  const markDone = (id) => {
    const next = new Set(done); next.add(id);
    setDone(next);
  };

  const flipTo = (target) => {
    setFlipping(true);
    setTimeout(()=>{ setOpenEmotion(target); setFlipping(false); }, 500);
  };
  const flipToWrite = (emo) => {
    setFlipping(true);
    setTimeout(()=>{ setRouletteEmo(emo); setFlipping(false); }, 500);
  };

  return (
    <div style={{ position:'fixed', inset:0, zIndex:300, overflow:'hidden',
      background:'radial-gradient(ellipse at 50% 40%, #4a3a8c 0%, #1a1538 70%, #0a0820 100%)' }}>
      {/* Floating star particles */}
      {[...Array(30)].map((_,i)=>(
        <div key={i} style={{
          position:'absolute', left:`${(i*13)%100}%`, top:`${(i*17)%90}%`,
          fontSize: 10 + (i%4)*4, color:'#FFE89A', opacity:.4 + (i%3)*.2,
          pointerEvents:'none',
          animation:`twinkle ${3+(i%4)}s ease-in-out ${i*.2}s infinite`,
        }}>{i%3===0?'⭐':i%3===1?'✨':'·'}</div>
      ))}

      <div style={{ position:'absolute', left:20, top:18, zIndex:30, pointerEvents:'none',
        background:'rgba(255,255,255,.92)', border:'3px solid #3a2818', borderRadius:14,
        padding:'8px 16px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#3a2818',
        fontSize:18, boxShadow:'0 4px 0 #3a2818' }}>📖 心情博物馆</div>
      <button onClick={onClose} aria-label="返回小镇"
        style={{ position:'absolute', right:20, top:18, zIndex:30,
          width:54, height:54, background:'#fff', border:'3px solid #3a2818',
          borderRadius:'50%', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
          display:'grid', placeItems:'center', fontSize:22, color:'#3a2818' }}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/></svg></button>

      {hallOpen && (
        <div style={{ position:'absolute', inset:0, zIndex:25 }}>
          <img src={RES("assets/museum-hall.png")} alt="心情博物馆"
            style={{ position:'absolute', inset:0, width:'100%', height:'100%',
              objectFit:'cover', objectPosition:'center', userSelect:'none' }}/>
          {/* Pulse hotspot on the open book at center (no glow, just clickable) */}
          <button onClick={()=>setHallOpen(false)}
            aria-label="打开藏书"
            style={{ position:'absolute', left:'50%', top:'72%', transform:'translate(-50%,-50%)',
              width:'18%', height:'20%', background:'transparent', border:'none',
              cursor:'pointer', borderRadius:'14%', zIndex:27 }}/>
          <div style={{ position:'absolute', left:'50%', top:'56%', transform:'translate(-50%,-50%)',
            background:'rgba(255,255,255,.95)', border:'3px solid #3a2818', borderRadius:18,
            padding:'10px 22px', fontFamily:'var(--font-disp)', fontWeight:800,
            color:'#3a2818', fontSize:19, boxShadow:'0 5px 0 #3a2818',
            animation:'bob-center 2.2s ease-in-out infinite, rr-delay .35s ease .5s both', pointerEvents:'none',
            zIndex:28, textAlign:'center', whiteSpace:'nowrap' }}>
            📖 点击打开镇长爷爷的藏书
          </div>
          {window.ScenePanda && <window.ScenePanda storageKey="museum" text="欢迎来到心情博物馆！这里藏着好多关于心情的小秘密。我的情绪藏书会偷偷发光，情绪转盘里还藏着连大人都不一定认识的特别情绪哦～你敢来探索吗？"/>}
        </div>
      )}

      {/* The open book */}
      {!hallOpen && (
      <div style={{
        position:'absolute', left:'50%', top:'52%', transform:'translate(-50%,-50%)',
        width:'min(94vw, 1280px)', height:'min(82vh, 760px)',
        display:'flex',
        filter:'drop-shadow(0 30px 50px rgba(0,0,0,.7)) drop-shadow(0 0 80px rgba(255,210,77,.15))',
        perspective:'1800px',
      }}>
        {/* Left page */}
        <div style={{
          flex:1,
          background:'linear-gradient(135deg, #fff9ec 0%, #fbeed0 40%, #f0dba8 100%)',
          borderRadius:'24px 6px 6px 24px',
          border:'5px solid #6b4218',
          borderRight:'3px solid #a07840',
          padding:'30px 24px',
          position:'relative', overflow:'hidden',
          transformOrigin:'right center',
          transform: flipping ? 'rotateY(-12deg)' : 'rotateY(-2deg)',
          transition:'transform .5s ease',
          boxShadow:'inset 25px 0 35px -25px rgba(80,40,10,.5), inset 0 0 60px rgba(180,130,60,.15), 0 0 0 8px #4a2810',
        }}>
          {/* Page edge stripes (book pages stack) */}
          <div style={{ position:'absolute', left:0, top:0, bottom:0, width:14,
            background:'repeating-linear-gradient(180deg, #e8d09a 0 2px, #d4b878 2px 4px, #c0a060 4px 6px)',
            borderRight:'2px solid #8b5a1f', pointerEvents:'none' }}/>
          {rouletteEmo ? (
            <WriteLeftPage emotion={rouletteEmo}/>
          ) : openEmotion === null ? (
            <DirectoryLeft onPick={flipTo} done={done} unlockedEmos={unlockedEmos} tier={tier}/>
          ) : (
            <EmotionLeft emotion={EMOTIONS_12.find(e=>e.id===openEmotion)}/>
          )}
        </div>
        {/* Spine deep shadow */}
        <div style={{
          width:14,
          background:'linear-gradient(to right, rgba(40,20,5,.0), rgba(40,20,5,.7) 30%, rgba(60,30,8,.9) 50%, rgba(40,20,5,.7) 70%, rgba(40,20,5,.0))',
          pointerEvents:'none',
          zIndex: 5,
        }}/>
        {/* Right page */}
        <div style={{
          flex:1,
          background:'linear-gradient(225deg, #fff9ec 0%, #fbeed0 40%, #f0dba8 100%)',
          borderRadius:'6px 24px 24px 6px',
          border:'5px solid #6b4218',
          borderLeft:'3px solid #a07840',
          padding:'30px 24px',
          position:'relative', overflow:'hidden',
          transformOrigin:'left center',
          transform: flipping ? 'rotateY(12deg)' : 'rotateY(2deg)',
          transition:'transform .5s ease',
          boxShadow:'inset -25px 0 35px -25px rgba(80,40,10,.5), inset 0 0 60px rgba(180,130,60,.15), 0 0 0 8px #4a2810',
        }}>
          <div style={{ position:'absolute', right:0, top:0, bottom:0, width:14,
            background:'repeating-linear-gradient(180deg, #e8d09a 0 2px, #d4b878 2px 4px, #c0a060 4px 6px)',
            borderLeft:'2px solid #8b5a1f', pointerEvents:'none' }}/>
          {rouletteEmo ? (
            <WriteRightPage emotion={rouletteEmo} onBack={()=>setRouletteEmo(null)}/>
          ) : openEmotion === null ? (
            <DirectoryRight onWrite={(emo)=>flipToWrite(emo)}/>
          ) : (
            <EmotionRight emotion={EMOTIONS_12.find(e=>e.id===openEmotion)}
              onDone={()=>markDone(openEmotion)}
              onBack={()=>flipTo(null)}
              onNext={()=>{
                markDone(openEmotion);
                const i = EMOTIONS_12.findIndex(e=>e.id===openEmotion);
                const next = EMOTIONS_12[(i+1)%EMOTIONS_12.length];
                flipTo(next.id);
              }}/>
          )}
        </div>
      </div>
      )}

      {/* 翻到下一页：我写进书里的内容 — only on catalog/wheel view */}
      {!hallOpen && openEmotion === null && !rouletteEmo && (
        <button onClick={()=>setShowSaved(true)}
          style={{ position:'absolute', right:24, bottom:24, zIndex:42,
            background:'#FFF6E0', border:'3px solid #8b5a1f', borderRadius:16,
            padding:'10px 18px', fontFamily:'var(--font-disp)', fontWeight:800, color:'#7A4F0F',
            fontSize:15, boxShadow:'0 4px 0 #8b5a1f', cursor:'pointer',
            animation:'bob 2.4s ease-in-out infinite' }}>
          📑 翻到「我写进书里的内容」▶
        </button>
      )}
      {showSaved && <SavedContentBook onClose={()=>setShowSaved(false)}/>}

      {/* All done banner */}
      {done.size >= EMOTIONS_12.length && openEmotion === null && (
        <div style={{ position:'absolute', left:'50%', bottom:30, transform:'translateX(-50%)',
          zIndex:40, background:'#FFD24D', border:'3px solid #3a2818', borderRadius:18,
          padding:'14px 28px', fontFamily:'var(--font-disp)', fontWeight:900, color:'#7A4F0F',
          fontSize:20, boxShadow:'0 6px 0 #C9881C', animation:'bob 2s ease-in-out infinite' }}>
          🎉 你已经参观完情绪博物馆啦！下一站「云朵暖心站」已解锁 ☁️
        </div>
      )}
    </div>
  );
}

function DirectoryLeft({ onPick, done, unlockedEmos, tier }) {
  const isUnlocked = (id) => !unlockedEmos || unlockedEmos.includes(id);
  const [pending, setPending] = React.useState(null);
  const IMG = { happy:'fox-happy', sad:'bear-sad', angry:'lion-angry', fear:'rabbit-fear',
    surprise:'hedgehog-surprised', grievance:'squirrel-grievance', nervous:'owl-full',
    pride:'peacock-full', lonely:'dog-full', shy:'cat-full', disappoint:'penguin-full', calm:'turtle-full' };
  const recText = (tier<=1
    ? '建议 3~4 岁的小朋友只翻开高兴、难过、生气、害怕这 4 页哦'
    : '建议 4~5 岁的小朋友只翻开高兴、难过、生气、害怕、惊讶、委屈、紧张、骄傲这 8 页哦');
  return (
    <div style={{ height:'100%', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'flex-start', gap:10 }}>
      <div style={{ fontFamily:'var(--font-disp)', fontWeight:900, color:'#7A4F0F',
        fontSize:24, marginTop:2, textShadow:'1px 1px 0 #fff',
        borderBottom:'3px double #8b5a1f', padding:'0 16px 4px' }}>
        📖 目录
      </div>
      <div style={{ fontFamily:'var(--font-hand)', color:'#5a4020', fontSize:13 }}>
        ✿ 点点表情，开启它的故事页 ✿
      </div>
      <div style={{ flex:1, display:'grid', gridTemplateColumns:'1fr 1fr', gridAutoRows:'1fr', gap:8, width:'100%', padding:'4px 8px' }}>
        {EMOTIONS_12.map((e,i) => (
          <button key={e.id} onClick={()=>{ if(isUnlocked(e.id)) onPick(e.id); else setPending(e.id); }}
            className=""
            title=""
            style={{ padding:'8px 7px', background: done.has(e.id)?'#E8C97A':'#FBF0D8',
              border:'2px solid #C9A86A', borderRadius:9,
              boxShadow:done.has(e.id)?'0 2px 0 #B8923F':'0 2px 0 #C9A86A',
              cursor: 'pointer', fontFamily:'var(--font-disp)', fontWeight:800,
              display:'flex', alignItems:'center', justifyContent:'center', gap:6, position:'relative' }}>
            <span style={{ fontSize:22 }}>{e.emoji}</span>
            <span style={{ fontSize:16, color:'#5a4020' }}>{i+1}. {e.zh}</span>
            {done.has(e.id) && <span style={{ position:'absolute', top:1, right:5, fontSize:10, color:'#7A4F0F' }}>✓</span>}
          </button>
        ))}
      </div>
      {pending && (
        <div style={{ position:'absolute', inset:0, zIndex:50, background:'rgba(40,28,12,.55)',
          display:'grid', placeItems:'center' }}>
          <div style={{ position:'relative', background:'#FFFBF2', border:'4px solid #FFD24D', borderRadius:22,
            padding:'24px 26px 20px', maxWidth:'82%', textAlign:'center', boxShadow:'0 12px 36px rgba(0,0,0,.4)',
            fontFamily:'var(--font-disp)' }}>
            <button onClick={()=>setPending(null)} aria-label="关闭"
              style={{ position:'absolute', right:10, top:10, width:32, height:32, borderRadius:'50%',
                background:'#fff', border:'2px solid #3a2818', boxShadow:'0 2px 0 #3a2818', cursor:'pointer',
                fontSize:15, color:'#3a2818', display:'grid', placeItems:'center', padding:0, lineHeight:1 }}>✕</button>
            <div style={{ fontSize:34 }}>🔒✨</div>
            <div style={{ fontWeight:800, fontSize:16, color:'#7A4F0F', margin:'10px 4px', lineHeight:1.6 }}>
              {recText}，您确定要解锁这一页吗？
            </div>
            <div style={{ display:'flex', gap:10, justifyContent:'center', marginTop:12, flexWrap:'wrap' }}>
              <button onClick={()=>{ const id=pending; setPending(null); onPick(id); }}
                style={{ padding:'10px 22px', background:'#7FC97A', color:'#fff', border:'3px solid #3a2818',
                  borderRadius:12, boxShadow:'0 3px 0 #4a8a4a', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:16, cursor:'pointer' }}>
                🔓 解锁
              </button>
              <button onClick={()=>setPending(null)}
                style={{ padding:'10px 22px', background:'#fff', color:'#7A4F0F', border:'3px solid #3a2818',
                  borderRadius:12, boxShadow:'0 3px 0 #C9881C', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:16, cursor:'pointer' }}>
                算了，前往下一站
              </button>
            </div>
          </div>
        </div>
      )}
      <div style={{ fontFamily:'var(--font-hand)', color:'#8b5a1f', fontSize:12, fontStyle:'italic' }}>
        — 心情博物馆 · 镇长爷爷藏书 —
      </div>
    </div>
  );
}

const ROULETTE_EMOTIONS = [
  { id:'admire',     zh:'羡慕',     emoji:'😍', color:'#FFB6E1', def:'羡慕就是觉得别人拥有的东西很好，自己也想要。' },
  { id:'expect',     zh:'期待',     emoji:'🤩', color:'#FFD24D', def:'期待就是很想知道接下来会发生什么。' },
  { id:'bored',      zh:'无聊',     emoji:'😑', color:'#C8C8D8', def:'无聊就是觉得没意思，不知道玩什么。' },
  { id:'reassured',  zh:'放心',     emoji:'😌', color:'#A8E0B8', def:'放心就是觉得不用担心了，心里轻松了。' },
  { id:'regret',     zh:'后悔',     emoji:'😔', color:'#9FB4D8', def:'后悔就是觉得自己之前不应该那样做。' },
  { id:'embarrassed',zh:'不好意思', emoji:'😳', color:'#FFB8B8', def:'不好意思就是觉得有点难为情，不太自在。' },
  { id:'secure',     zh:'安心',     emoji:'🥰', color:'#FFD8B0', def:'安心就是觉得很放心，很安全。' },
  { id:'irritated',  zh:'烦躁',     emoji:'😤', color:'#FF9F7B', def:'烦躁就是觉得事情很多，心里乱乱的。' },
  { id:'lost',       zh:'失落',     emoji:'😞', color:'#B8B8D0', def:'失落就是觉得心里空空的，有点提不起劲。' },
  { id:'moved',      zh:'感动',     emoji:'🥹', color:'#FFC8D8', def:'感动就是觉得心里暖暖的，很被触动。' },
  { id:'anxious',    zh:'着急',     emoji:'😣', color:'#FFAE7B', def:'着急就是很想快点，等不及了。' },
  { id:'jealous',    zh:'嫉妒',     emoji:'😒', color:'#A8D0A0', def:'嫉妒就是看到别人比自己好，心里有点不舒服。' },
  { id:'awkward',    zh:'尴尬',     emoji:'😬', color:'#E0CCAA', def:'尴尬就是觉得有点不知道怎么办。' },
  { id:'worried',    zh:'担心',     emoji:'😟', color:'#B8C8E0', def:'担心就是害怕不好的事情会发生。' },
  { id:'satisfied',  zh:'满足',     emoji:'😊', color:'#FFE8A0', def:'满足就是觉得现在这样很好。' },
];

function DirectoryRight({ onWrite }) {
  const [spinning, setSpinning] = React.useState(false);
  const [rotation, setRotation] = React.useState(0);
  const [landed, setLanded] = React.useState(null);
  const rafRef = React.useRef(null);
  const velRef = React.useRef(0);

  const N = ROULETTE_EMOTIONS.length;
  const sliceAngle = 360 / N;
  const tickIdxRef = React.useRef(-1);

  const blip = (freq, dur, vol, type) => {
    try {
      const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = freq; o.type = type || 'square';
      o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(.001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(vol||.12, ctx.currentTime + .005);
      g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + (dur||.05));
      o.start(); o.stop(ctx.currentTime + (dur||.05) + .02);
    } catch(_){}
  };
  const playTick = () => blip(1200, .04, .1, 'square');      // 转动到新格子
  const playStartSfx = () => { blip(330,.08,.16,'sawtooth'); setTimeout(()=>blip(560,.1,.14,'sawtooth'),60); }; // 点击开始转
  const playStopSfx = () => { blip(700,.09,.16,'triangle'); setTimeout(()=>blip(420,.12,.14,'triangle'),70); }; // 点击暂停

  const playTone = (i) => {
    try {
      const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      const base = 440 + i * 35;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = base; o.type = 'triangle';
      o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(.001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(.2, ctx.currentTime + .02);
      g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + .5);
      o.start(); o.stop(ctx.currentTime + .55);
    } catch(_){}
  };

  const startSpin = () => {
    if (spinning) {
      playStopSfx();
      // Stop with gradual deceleration
      const loop = () => {
        velRef.current *= 0.96;
        setRotation(r => {
          const nr = r + velRef.current;
          const norm = ((nr % 360) + 360) % 360;
          const pa = (360 - norm) % 360;
          const ci = Math.floor(pa / sliceAngle) % N;
          if (ci !== tickIdxRef.current) { tickIdxRef.current = ci; playTick(); }
          return nr;
        });
        if (velRef.current < .3) {
          velRef.current = 0;
          setSpinning(false);
          // Determine landed slice using final rotation
          setRotation(r => {
            const norm = ((r % 360) + 360) % 360;
            const pointerAngle = (360 - norm) % 360;
            const idx = Math.floor(pointerAngle / sliceAngle) % N;
            const emo = ROULETTE_EMOTIONS[idx];
            setLanded(emo);
            playTone(idx);
            return r;
          });
          return;
        }
        rafRef.current = requestAnimationFrame(loop);
      };
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(loop);
    } else {
      setLanded(null);
      setSpinning(true);
      playStartSfx();
      velRef.current = 18 + Math.random()*8;
      const loop = () => {
        setRotation(r => {
          const nr = r + velRef.current;
          const norm = ((nr % 360) + 360) % 360;
          const pa = (360 - norm) % 360;
          const ci = Math.floor(pa / sliceAngle) % N;
          if (ci !== tickIdxRef.current) { tickIdxRef.current = ci; playTick(); }
          return nr;
        });
        rafRef.current = requestAnimationFrame(loop);
      };
      rafRef.current = requestAnimationFrame(loop);
    }
  };

  React.useEffect(()=>()=>cancelAnimationFrame(rafRef.current), []);

  // Build wheel slices with SVG
  const cx = 50, cy = 50, r = 46;
  const slices = ROULETTE_EMOTIONS.map((e, i) => {
    const a0 = (i * sliceAngle - 90) * Math.PI/180;
    const a1 = ((i+1) * sliceAngle - 90) * Math.PI/180;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const large = sliceAngle > 180 ? 1 : 0;
    return { d: `M ${cx} ${cy} L ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1} Z`,
      color: e.color, emoji: e.emoji, zh: e.zh, mid: (i + .5) * sliceAngle };
  });

  return (
    <div style={{ height:'100%', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'flex-start', gap:10, overflow:'hidden' }}>
      <div style={{ fontFamily:'var(--font-disp)', fontWeight:900, color:'#7A4F0F',
        fontSize:24, marginTop:2, borderBottom:'3px double #8b5a1f', padding:'0 12px 4px' }}>
        🎡 情绪转盘
      </div>
      <div style={{ fontFamily:'var(--font-hand)', color:'#5a4020', fontSize:13, textAlign:'center' }}>
        还有哪些情绪？转动转盘，写进书里
      </div>
      <div style={{ fontFamily:'var(--font-hand)', color:'#5a4020', fontSize:11 }}>
        点击中央按钮启动 · 再点一次让它停下
      </div>

      <div style={{ position:'relative', width:'min(100%, 360px)', aspectRatio:'1', marginTop:6,
        transform:'perspective(900px) rotateX(20deg)',
        filter:'drop-shadow(0 22px 30px rgba(0,0,0,.45)) drop-shadow(0 0 40px rgba(255,210,77,.35))' }}>
        {/* Pointer */}
        <div style={{ position:'absolute', left:'50%', top:-6, transform:'translateX(-50%)',
          zIndex:5, width:0, height:0,
          borderLeft:'15px solid transparent',
          borderRight:'15px solid transparent',
          borderTop:'28px solid #C44E4E',
          filter:'drop-shadow(0 3px 3px rgba(0,0,0,.5))' }}/>
        <svg viewBox="0 0 100 100" style={{ width:'100%', height:'100%',
          transform:`rotate(${rotation}deg)`, transition: spinning?'none':'transform .3s ease',
          filter:'drop-shadow(0 0 6px rgba(0,0,0,.25))' }}>
          <defs>
            <radialGradient id="rouletteShine" cx=".38" cy=".32" r=".7">
              <stop offset="0" stopColor="rgba(255,255,255,.7)"/>
              <stop offset=".45" stopColor="rgba(255,255,255,.12)"/>
              <stop offset="1" stopColor="rgba(0,0,0,.4)"/>
            </radialGradient>
            <radialGradient id="hubGrad" cx=".4" cy=".35" r=".7">
              <stop offset="0" stopColor="#FFF3C8"/>
              <stop offset="1" stopColor="#E8A93C"/>
            </radialGradient>
          </defs>
          {/* outer rim */}
          <circle cx="50" cy="50" r="49" fill="#6b4218"/>
          <circle cx="50" cy="50" r="47" fill="#8b5a1f"/>
          {slices.map((s,i) => {
            const labelR = r*.74;
            const lx = cx + labelR * Math.cos((s.mid-90)*Math.PI/180);
            const ly = cy + labelR * Math.sin((s.mid-90)*Math.PI/180);
            return (
              <g key={i}>
                <path d={s.d} fill={s.color} stroke="#fff" strokeWidth=".6"/>
                <text x={cx + (r*.62) * Math.cos((s.mid-90)*Math.PI/180)}
                      y={cy + (r*.62) * Math.sin((s.mid-90)*Math.PI/180)}
                      fontSize="2.75" textAnchor="middle" dominantBaseline="middle"
                      fill="#3a2818"
                      transform={`rotate(${s.mid} ${cx + (r*.62) * Math.cos((s.mid-90)*Math.PI/180)} ${cy + (r*.62) * Math.sin((s.mid-90)*Math.PI/180)})`}>
                  {s.emoji}
                </text>
                <text x={cx + (r*.78) * Math.cos((s.mid-90)*Math.PI/180)}
                      y={cy + (r*.78) * Math.sin((s.mid-90)*Math.PI/180)}
                      fontSize="3.9" textAnchor="middle" dominantBaseline="middle"
                      fontWeight="900" fill="#3a2818"
                      transform={`rotate(${s.mid} ${cx + (r*.78) * Math.cos((s.mid-90)*Math.PI/180)} ${cy + (r*.78) * Math.sin((s.mid-90)*Math.PI/180)})`}>
                  {s.zh}
                </text>
              </g>
            );
          })}
          {/* glossy 3D dome overlay */}
          <circle cx="50" cy="50" r="47" fill="url(#rouletteShine)" style={{ mixBlendMode:'soft-light' }} pointerEvents="none"/>
          <circle cx={cx} cy={cy} r="10" fill="url(#hubGrad)" stroke="#8b5a1f" strokeWidth=".8"/>
          <circle cx={cx} cy={cy} r="5" fill="#fff" opacity=".6"/>
        </svg>
        <button onClick={startSpin}
          style={{ position:'absolute', left:'50%', top:'50%', transform:'translate(-50%,-50%)',
            width:64, height:64, borderRadius:'50%', zIndex:6,
            background: spinning?'#FF8AA8':'radial-gradient(circle at 40% 35%, #FFE89A, #FFC34D)', color:'#7A4F0F',
            border:'3px solid #8b5a1f', boxShadow:'0 4px 0 #8b5a1f, inset 0 2px 10px rgba(255,255,255,.6)',
            cursor:'pointer', fontSize:18, fontWeight:900,
            fontFamily:'var(--font-disp)' }}>
          {spinning?'停':'转'}
        </button>
      </div>

      {landed && !spinning && (
        <div className="pop-in" style={{ textAlign:'center',
          padding:'10px 20px', background:landed.color, marginTop:10,
          border:'3px solid #8b5a1f', borderRadius:16, boxShadow:'0 4px 0 #8b5a1f',
          display:'flex', alignItems:'center', gap:14 }}>
          <div style={{ fontSize:46 }}>{landed.emoji}</div>
          <div>
            <div style={{ fontFamily:'var(--font-disp)', fontWeight:900, fontSize:26, color:'#3a2818' }}>
              {landed.zh}
            </div>
            <button onClick={()=>onWrite(landed)}
              style={{ marginTop:6, padding:'7px 16px', background:'#fff', color:'#7A4F0F',
                border:'2px solid #8b5a1f', borderRadius:10, boxShadow:'0 2px 0 #8b5a1f',
                fontFamily:'var(--font-disp)', fontWeight:800, fontSize:15, cursor:'pointer' }}>
              ✍️ 写进书里
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// 写情绪 - 左页：上=语音"这是什么情绪？"  下=小镜子拍照
function WriteLeftPage({ emotion }) {
  const [recName, setRecName] = React.useState('');
  React.useEffect(()=>{ window.__wheelClue = ''; }, []);
  const [listeningName, setListeningName] = React.useState(false);
  const recRef = React.useRef(null);
  const wantStopRef = React.useRef(false);
  const baseRef = React.useRef('');
  const fullRef = React.useRef('');
  const videoRef = React.useRef(null);
  const [stream, setStream] = React.useState(null);
  const [photos, setPhotos] = React.useState([]);
  const [photoSaved, setPhotoSaved] = React.useState(false);
  const savePhoto = () => {
    if (!photos.length) return;
    try {
      const all = JSON.parse(localStorage.getItem('mirror-photos')||'[]');
      all.push({ id:emotion.id, emotion:emotion.zh, url:photos[photos.length-1], ts:Date.now() });
      localStorage.setItem('mirror-photos', JSON.stringify(all.slice(-30)));
    } catch(_){}
    setPhotoSaved(true);
    setTimeout(()=>setPhotoSaved(false), 1800);
  };

  const startVoice = async () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio:true });
      s.getTracks().forEach(t=>t.stop());
    } catch(_){ return; }
    const r = new SR(); r.lang='zh-CN'; r.interimResults=true; r.continuous=true;
    wantStopRef.current = false;
    baseRef.current = recName ? recName.trim()+' ' : '';
    fullRef.current = baseRef.current;
    r.onresult=(e)=>{ const txt = window.RR_punctuate(e.results); fullRef.current = baseRef.current + txt; setRecName(fullRef.current.trim()); window.__wheelClue = fullRef.current.trim(); };
    r.onerror=()=>{};
    r.onend=()=>{ let x=(fullRef.current||'').trim(); if(x&&!/[，。！？、]$/.test(x)) x+='，'; if (wantStopRef.current) { if(x){x=x.replace(/，$/,'。'); setRecName(x);} setListeningName(false); return; } baseRef.current = x? x+' ':''; fullRef.current=baseRef.current; try{ r.start(); }catch(_){ setListeningName(false); } };
    recRef.current = r; setListeningName(true);
    try { r.start(); } catch(_){ setListeningName(false); }
  };
  const stopVoice = () => { wantStopRef.current = true; try{ recRef.current?.stop(); }catch(_){} setListeningName(false); };

  const startCam = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video:{ width:320, height:240 } });
      setStream(s);
    } catch(_){}
  };
  React.useEffect(() => {
    if (stream && videoRef.current) {
      videoRef.current.srcObject = stream;
      const tryPlay = () => videoRef.current?.play().catch(()=>{});
      tryPlay();
      videoRef.current.onloadedmetadata = tryPlay;
    }
  }, [stream]);
  React.useEffect(()=>()=>{ if (stream) stream.getTracks().forEach(t=>t.stop()); }, [stream]);
  const snap = () => {
    if (!videoRef.current) return;
    const c = document.createElement('canvas'); c.width=120; c.height=90;
    const cx = c.getContext('2d');
    cx.translate(120,0); cx.scale(-1,1);
    cx.drawImage(videoRef.current,0,0,120,90);
    const url = c.toDataURL('image/jpeg',.75);
    setPhotos([...photos, url].slice(-4));
    try { const all=JSON.parse(localStorage.getItem('mirror-photos')||'[]');
      all.push({ id:emotion.id, emotion:emotion.zh, url, ts:Date.now() });
      localStorage.setItem('mirror-photos', JSON.stringify(all.slice(-30))); } catch(_){}
  };

  return (
    <div style={{ height:'100%', display:'flex', flexDirection:'column', gap:8 }}>
      <div style={{ fontFamily:'var(--font-disp)', fontWeight:900, fontSize:18, color:'#7A4F0F', textAlign:'center' }}>
        ✍️ 写下「{emotion.zh}」
      </div>
      {/* TOP: 情绪解释 (bottom edge -10%) */}
      <div style={{ flex:0.55, background:'rgba(255,251,232,.8)', border:'2px solid #C9881C', borderRadius:12, padding:14,
        minHeight:0, overflow:'hidden',
        display:'flex', flexDirection:'column', justifyContent:'center', gap:8 }}>
        <div style={{ fontFamily:'var(--font-disp)', fontWeight:900, fontSize:18, color:'#7A4F0F' }}>
          {emotion.emoji} {emotion.zh}就是……
        </div>
        <div style={{ fontFamily:'var(--font-hand)', fontSize:18, lineHeight:1.6, color:'#3a2818' }}>
          {emotion.def || ''}
        </div>
      </div>
      {/* MIDDLE: small mirror (top edge -10%) */}
      <div style={{ flex:1.45, background:'rgba(232,232,255,.6)', border:'2px solid #C9881C', borderRadius:12, padding:10,
        minHeight:0, overflow:'hidden',
        display:'flex', flexDirection:'column', alignItems:'center', gap:6 }}>
        <div style={{ fontFamily:'var(--font-disp)', fontWeight:800, fontSize:14, color:'#7A4F0F' }}>
          🪞 打开小镜子
        </div>
        {!stream && (
          <button onClick={startCam}
            style={{ padding:'6px 14px', background:'#FFD24D', color:'#7A4F0F',
              border:'2px solid #8b5a1f', borderRadius:10, boxShadow:'0 2px 0 #8b5a1f',
              fontFamily:'var(--font-disp)', fontWeight:800, fontSize:13, cursor:'pointer' }}>
            🎥 打开摄像头
          </button>
        )}
        <video ref={videoRef} autoPlay playsInline muted
          onLoadedMetadata={(ev)=>ev.currentTarget.play().catch(()=>{})}
          style={{ width:210, height:158, borderRadius:10, border:'3px solid #8b5a1f',
            transform:'scaleX(-1)', background:'#000', display: stream?'block':'none' }}/>
        {stream && (
          <>
            <div style={{ display:'flex', gap:6 }}>
              <button onClick={snap}
                style={{ padding:'4px 10px', background:'#FFB6E1', color:'#3a2818',
                  border:'2px solid #8b5a1f', borderRadius:8, fontWeight:800, fontSize:12, cursor:'pointer' }}>
                📸 拍下我{emotion.zh}的表情
              </button>
            </div>
            <div style={{ display:'flex', gap:4 }}>
              {photos.map((p,i)=><img key={i} src={p} alt="" style={{ width:40, height:30, objectFit:'cover',
                border:'2px solid #8b5a1f', borderRadius:4, transform:`rotate(${(i-1.5)*4}deg)` }}/>)}
            </div>
          </>
        )}
      </div>
      {/* BOTTOM: 情绪线索 (文字或语音输入) */}
      <div style={{ flex:1, background:'rgba(255,251,232,.8)', border:'2px solid #C9881C', borderRadius:12, padding:10,
        minHeight:0, overflow:'hidden', display:'flex', flexDirection:'column', gap:6 }}>
        <div style={{ fontFamily:'var(--font-disp)', fontWeight:800, fontSize:14, color:'#7A4F0F' }}>
          ✏️ 情绪线索（说一说 / 写一写）
        </div>
        <div style={{ display:'flex', gap:8, flex:1, minHeight:0 }}>
          <button onClick={listeningName ? stopVoice : startVoice} title={listeningName?'点击结束':'点击说话'}
            style={{ width:44, height:44, flexShrink:0, borderRadius:'50%',
              background: listeningName?'#FFB6B6':'#FFD24D', border:'2px solid #8b5a1f',
              cursor:'pointer', fontSize:18 }}>{listeningName?'🛑':'🎙️'}</button>
          <textarea value={recName} onChange={e=>{ setRecName(e.target.value); window.__wheelClue = e.target.value; }}
            placeholder={listeningName?'🎙️ 聆听中…（点🛑结束）':'说说或写写：身体有什么感觉？比如心里乱乱的…'}
            style={{ flex:1, minHeight:0, padding:'6px 10px', background:'#fff',
              border:'2px dashed #8b5a1f', borderRadius:10,
              fontFamily:'var(--font-hand)', fontSize:15, color:'#3a2818', resize:'none', outline:'none' }}/>
        </div>
      </div>
    </div>
  );
}

// 写情绪 - 右页：上=语音"你什么时候会XX" 下=身体涂鸦
function WriteRightPage({ emotion, onBack }) {
  const [recWhen, setRecWhen] = React.useState('');
  const [listening, setListening] = React.useState(false);
  const recRef = React.useRef(null);
  const canvasRef = React.useRef(null);
  const drawingRef = React.useRef(false);
  const [color, setColor] = React.useState('#FF6B6B');
  const [brushSize, setBrushSize] = React.useState(4);
  const [strokes, setStrokes] = React.useState([]);

  const COLORS = ['#FF6B6B','#4D9EE6','#FFD24D','#7FC97A','#9D7AD9','#FF8AB8','#3a2818'];

  const startVoice = async () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    const r = new SR(); r.lang='zh-CN'; r.interimResults=true; r.continuous=true;
    r._wantStop=false; r._base = recWhen ? recWhen.trim()+' ' : ''; r._full = r._base;
    r.onresult=(e)=>{ const txt = (window.RR_punctuate?window.RR_punctuate(e.results):Array.from(e.results).map(x=>x[0].transcript).join('')); r._full = r._base + txt; setRecWhen(r._full.trim()); };
    r.onerror=()=>{};
    r.onend=()=>{ let x=(r._full||'').trim(); if(x&&!/[，。！？、]$/.test(x)) x+='，'; if (r._wantStop) { if(x){x=x.replace(/，$/,'。'); setRecWhen(x);} setListening(false); return; } r._base = x? x+' ':''; r._full=r._base; try{ r.start(); }catch(_){ setListening(false); } };
    recRef.current = r; setListening(true);
    try { r.start(); } catch(_){ setListening(false); }
  };

  React.useEffect(() => {
    const c = canvasRef.current; if (!c) return;
    const ctx = c.getContext('2d');
    ctx.clearRect(0,0,c.width,c.height);
    for (const s of strokes) {
      ctx.globalAlpha = .35; ctx.fillStyle = s.color;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.size, 0, Math.PI*2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }, [strokes]);

  const addStroke = (ev) => {
    const c = canvasRef.current; if (!c) return;
    const rect = c.getBoundingClientRect();
    const p = ev.touches ? ev.touches[0] : ev;
    const x = ((p.clientX - rect.left) / rect.width) * 220;
    const y = ((p.clientY - rect.top) / rect.height) * 280;
    setStrokes(prev => [...prev, { x, y, color, size: brushSize }]);
  };
  const onStart = (ev) => { drawingRef.current = true; addStroke(ev); };
  const onMove = (ev) => { if (drawingRef.current) { ev.preventDefault(); addStroke(ev); } };
  const onEnd = () => { drawingRef.current = false; };
  const [saved, setSaved] = React.useState(false);
  const save = () => {
    const finish = (doodle) => {
      try {
        const log = JSON.parse(localStorage.getItem('wheel-log')||'[]');
        log.push({ id:emotion.id, name:emotion.zh, when:recWhen, clue:(window.__wheelClue||''), doodle, ts:Date.now() });
        localStorage.setItem('wheel-log', JSON.stringify(log.slice(-40)));
      } catch(_){}
    };
    try {
      const c = canvasRef.current;
      const out = document.createElement('canvas'); out.width = c.width; out.height = c.height;
      const cx = out.getContext('2d');
      cx.fillStyle = '#fff'; cx.fillRect(0,0,out.width,out.height);
      const img = new Image();
      img.onload = () => { cx.drawImage(img,0,0,out.width,out.height); cx.drawImage(c,0,0);
        finish(out.toDataURL('image/png')); };
      img.onerror = () => { cx.drawImage(c,0,0); finish(out.toDataURL('image/png')); };
      img.src = RES('assets/body-outline.png');
    } catch(_){ try { finish(canvasRef.current.toDataURL('image/png')); } catch(e){} }
    setSaved(true);
    try {
      const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
      [659,784,988].forEach((f,i)=>{ const o=ctx.createOscillator(),g=ctx.createGain();
        o.frequency.value=f; o.type='triangle'; o.connect(g); g.connect(ctx.destination);
        const t=ctx.currentTime+i*.1; g.gain.setValueAtTime(.001,t);
        g.gain.exponentialRampToValueAtTime(.2,t+.02); g.gain.exponentialRampToValueAtTime(.001,t+.3);
        o.start(t); o.stop(t+.32); });
    } catch(_){}
    setTimeout(()=>setSaved(false), 2200);
  };

  return (
    <div style={{ height:'100%', display:'flex', flexDirection:'column', gap:8 }}>
      <button onClick={onBack}
        style={{ position:'absolute', right:6, top:6, padding:'4px 10px',
          background:'#fff', color:'#3a2818', border:'2px solid #8b5a1f', borderRadius:8,
          fontWeight:800, fontSize:11, cursor:'pointer', zIndex:5 }}>
        ↩ 回转盘
      </button>
      <div style={{ fontFamily:'var(--font-disp)', fontWeight:900, fontSize:18, color:'#7A4F0F', textAlign:'center' }}>
        {emotion.emoji} 关于「{emotion.zh}」
      </div>
      {/* TOP: 你什么时候会XX (voice → text) — bottom edge +10% then -5% */}
      <div style={{ flex:1.1, background:'rgba(255,232,232,.7)', border:'2px solid #C9881C', borderRadius:12, padding:10, minHeight:0, overflow:'hidden', display:'flex', flexDirection:'column' }}>
        <div style={{ fontFamily:'var(--font-disp)', fontWeight:800, fontSize:14, color:'#7A4F0F', marginBottom:6 }}>
          🤔 你什么时候会{emotion.zh}？
        </div>
        <div style={{ display:'flex', gap:6, flex:1, minHeight:0 }}>
          <button onClick={listening ? ()=>{ if(recRef.current) recRef.current._wantStop=true; try{recRef.current?.stop();}catch(_){} setListening(false); if(window.RR_smartPunct){ const cur=(recWhen||'').trim(); if(cur) window.RR_smartPunct(cur).then(p=>{ if(p) setRecWhen(p); }); } } : startVoice}
            style={{ width:40, height:40, flexShrink:0, borderRadius:'50%',
              background:listening?'#FFB6B6':'#FFD24D',
              border:'2px solid #8b5a1f', cursor:'pointer', fontSize:18 }}>
            {listening?'🛑':'🎙️'}
          </button>
          <textarea value={recWhen} onChange={e=>setRecWhen(e.target.value)}
            placeholder={listening?'🎙️ 聆听中…（点🛑结束）':'点🎙️说一句话，或直接打字～'}
            style={{ flex:1, minHeight:0, padding:'6px 10px', background:'#fff',
              border:'2px dashed #8b5a1f', borderRadius:10,
              fontFamily:'var(--font-hand)', fontSize:16, color:'#3a2818', resize:'none', outline:'none' }}/>
        </div>
      </div>
      {/* BOTTOM: body doodle */}
      <div style={{ fontFamily:'var(--font-hand)', fontSize:13, color:'#5a4020', textAlign:'center', lineHeight:1.3 }}>
        🎨 用彩笔给有感觉的身体部位涂色。颜色越深 = 感觉越强烈
      </div>
      <div style={{ flex:1, background:'#fff', border:'2px solid #C9881C', borderRadius:12,
        minHeight:0, overflow:'hidden',
        padding:6, display:'flex', gap:6 }}>
        <div style={{ display:'flex', flexDirection:'column', gap:3, width:42, alignItems:'center' }}>
          <div style={{ fontSize:10, fontWeight:800, color:'#5a4020' }}>蜡笔</div>
          {COLORS.map(co => (
            <button key={co} onClick={()=>setColor(co)}
              style={{ width:22, height:22, borderRadius:'50%', background:co,
                border: color===co?'3px solid #3a2818':'2px solid #8b5a1f', cursor:'pointer' }}/>
          ))}
          <input type="range" min="2" max="20" value={brushSize}
            onChange={ev=>setBrushSize(+ev.target.value)} style={{ width:36 }}/>
          <button onClick={()=>setStrokes([])}
            style={{ padding:'2px 4px', fontSize:9, background:'#fff', border:'2px solid #8b5a1f',
              borderRadius:6, cursor:'pointer', color:'#5a4020', fontWeight:800 }}>清除</button>
        </div>
        <div style={{ flex:1, position:'relative', minHeight:0 }}>
          <img src={RES("assets/body-outline.png")} alt="身体小人"
            style={{ position:'absolute', inset:0, width:'100%', height:'100%',
              objectFit:'contain', objectPosition:'center', pointerEvents:'none' }}/>
          <canvas ref={canvasRef} width={220} height={280}
            onMouseDown={onStart} onMouseMove={onMove} onMouseUp={onEnd} onMouseLeave={onEnd}
            onTouchStart={onStart} onTouchMove={onMove} onTouchEnd={onEnd}
            style={{ position:'absolute', inset:0, width:'100%', height:'100%',
              cursor:'crosshair', touchAction:'none', zIndex:1 }}/>
        </div>
      </div>
      {/* SAVE */}
      <div style={{ display:'flex', justifyContent:'center', alignItems:'center', gap:10 }}>
        <button onClick={save}
          style={{ padding:'8px 22px', background:'#7FC97A', color:'#fff',
            border:'3px solid #3a2818', borderRadius:12, boxShadow:'0 3px 0 #4a8a4a',
            fontFamily:'var(--font-disp)', fontWeight:800, fontSize:15, cursor:'pointer' }}>
          💾 保存
        </button>
        {saved && (
          <span className="pop-in" style={{ padding:'6px 12px', background:'#EFF8E5',
            border:'2px solid #7FC97A', borderRadius:10, fontFamily:'var(--font-disp)',
            fontWeight:800, color:'#4a8a4a', fontSize:13 }}>✓ 已写进书里</span>
        )}
      </div>
    </div>
  );
}

function DirectoryLeftOld({ onPick, done }) {
  return (
    <div style={{ height:'100%', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'flex-start', gap:14 }}>
      <div style={{ fontFamily:'var(--font-disp)', fontWeight:900, color:'#7A4F0F',
        fontSize:24, marginTop:4, borderBottom:'3px double #8b5a1f', padding:'0 16px 6px' }}>
        ✨ 已认识 {done.size} / 12 ✨
      </div>
      <div style={{ fontFamily:'var(--font-hand)', color:'#5a4020', fontSize:15 }}>
        每翻开一页，就多懂一种心情
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginTop:6, width:'100%', padding:'0 18px' }}>
        {EMOTIONS_12.slice(6,12).map((e,i) => (
          <button key={e.id} onClick={()=>onPick(e.id)}
            style={{ padding:'10px 12px', background:done.has(e.id)?'#FFE89A':'#fff',
              border:'2px solid #8b5a1f', borderRadius:14,
              boxShadow:done.has(e.id)?'0 3px 0 #C9881C':'0 3px 0 #8b5a1f',
              cursor:'pointer', fontFamily:'var(--font-disp)', fontWeight:800,
              display:'flex', alignItems:'center', gap:10,
              }}>
            <span style={{ fontSize:28 }}>{e.emoji}</span>
            <span style={{ flex:1, textAlign:'left', fontSize:17, color:'#3a2818' }}>{i+7}. {e.zh}</span>
            {done.has(e.id) && <span style={{ fontSize:14, color:'#7A4F0F' }}>✓</span>}
          </button>
        ))}
      </div>
      <div style={{ marginTop:'auto', fontFamily:'var(--font-hand)', color:'#8b5a1f', fontSize:14, fontStyle:'italic' }}>
        — 心情博物馆 · 镇长爷爷藏书 —
      </div>
    </div>
  );
}

const EMOTION_DEF = {
  happy:'高兴就是觉得很开心，很快乐。',
  sad:'难过就是觉得心里不舒服，有点伤心。',
  angry:'生气就是觉得很不高兴，想发脾气。',
  fear:'害怕就是觉得不安全，有点不敢。',
  surprise:'惊讶就是觉得事情和自己想的不一样。',
  grievance:'委屈就是觉得别人没有理解自己。',
  nervous:'紧张就是觉得心里慌慌的，很怕做不好。',
  disappoint:'失望就是觉得结果没有自己期待的那么好。',
  pride:'骄傲就是觉得自己做得很好，很棒。',
  lonely:'孤单就是觉得只有自己一个人。',
  shy:'害羞就是觉得有点不好意思，不太敢表现自己。',
  calm:'平静就是觉得心里很安静，很放松。',
};

function EmotionLeft({ emotion }) {
  const e = emotion;
  const videoRef = React.useRef(null);
  const canvasRef = React.useRef(null);
  const [stream, setStream] = React.useState(null);
  const [modelReady, setModelReady] = React.useState(false);
  const [loadingModel, setLoadingModel] = React.useState(false);
  const [expressions, setExpressions] = React.useState(null);
  const [success, setSuccess] = React.useState(false);
  const [photos, setPhotos] = React.useState([]);

  // 12-emotion mapping derived from face-api's 7 raw outputs
  // Returns dict: { happy, sad, angry, fear, surprise, grievance, nervous, disappoint, pride, lonely, shy, calm }
  const deriveTwelve = (raw) => {
    if (!raw) return null;
    const r = (k) => raw[k] || 0;
    const d = {
      happy:      r('happy'),
      sad:        r('sad') * 0.85,
      angry:      r('angry'),
      fear:       r('fearful'),
      surprise:   r('surprised'),
      grievance:  r('sad') * 0.5 + r('fearful') * 0.25 + r('disgusted') * 0.2,
      nervous:    r('fearful') * 0.7 + r('surprised') * 0.2 + r('angry') * 0.1,
      disappoint: r('sad') * 0.55 + r('disgusted') * 0.25,
      pride:      r('happy') * 0.55 + r('neutral') * 0.15,
      lonely:     r('sad') * 0.6 + r('neutral') * 0.2,
      shy:        r('neutral') * 0.4 + r('happy') * 0.25 + r('fearful') * 0.15,
      calm:       r('neutral') * 0.9,
    };
    return d;
  };

  const TWELVE_LABELS = {
    happy:'高兴', sad:'难过', angry:'生气', fear:'害怕',
    surprise:'惊讶', grievance:'委屈', nervous:'紧张', pride:'骄傲',
    lonely:'孤单', shy:'害羞', disappoint:'失望', calm:'平静',
  };
  const TWELVE_COLORS = {
    happy:'#FFD24D', sad:'#7AAED9', angry:'#E87B5B', fear:'#9D7AD9',
    surprise:'#FFB347', grievance:'#D8B4D8', nervous:'#FFA56B', disappoint:'#A89BB8',
    pride:'#FFC95E', lonely:'#88A8C8', shy:'#FFB6E1', calm:'#88C4A8',
  };

  const targetKey = e.id;
  const SUCCESS_THRESHOLD = 0.45;

  React.useEffect(() => {
    if (stream && videoRef.current) {
      videoRef.current.srcObject = stream;
      const tryPlay = () => videoRef.current?.play().catch(()=>{});
      tryPlay();
      videoRef.current.onloadedmetadata = tryPlay;
    }
  }, [stream]);

  const loadFaceApi = async () => {
    if (window.faceapi && modelReady) return true;
    setLoadingModel(true);
    return new Promise((resolve) => {
      const tryLoad = async () => {
        try {
          const sources = [
            'https://justadudewhohacks.github.io/face-api.js/weights',
            'https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@master/weights',
            'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights',
          ];
          for (const url of sources) {
            try {
              await window.faceapi.nets.tinyFaceDetector.loadFromUri(url);
              await window.faceapi.nets.faceExpressionNet.loadFromUri(url);
              setLoadingModel(false); setModelReady(true); resolve(true); return;
            } catch(e){ continue; }
          }
          setLoadingModel(false); resolve(false);
        } catch(err) { setLoadingModel(false); resolve(false); }
      };
      if (window.faceapi) { tryLoad(); return; }
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/dist/face-api.min.js';
      s.onload = tryLoad;
      s.onerror = () => { setLoadingModel(false); resolve(false); };
      document.body.appendChild(s);
    });
  };

  const start = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video:{ width:480, height:360 } });
      setStream(s);
      if (videoRef.current) videoRef.current.srcObject = s;
    } catch(_){ return; }
    loadFaceApi();
  };

  React.useEffect(() => {
    if (!stream || !modelReady || !videoRef.current) return;
    let stopped = false;
    const detect = async () => {
      if (stopped) return;
      try {
        const det = await window.faceapi
          .detectSingleFace(videoRef.current, new window.faceapi.TinyFaceDetectorOptions({ inputSize:224, scoreThreshold:.4 }))
          .withFaceExpressions();
        if (det && det.expressions) {
          const twelve = deriveTwelve(det.expressions);
          setExpressions(twelve);
          if (twelve[targetKey] >= SUCCESS_THRESHOLD && !success) {
            setSuccess(true);
          }
        }
      } catch(_){}
      requestAnimationFrame(detect);
    };
    detect();
    return () => { stopped = true; };
  }, [stream, modelReady, targetKey, success]);

  React.useEffect(()=>()=>{ if (stream) stream.getTracks().forEach(t=>t.stop()); }, [stream]);

  const snap = () => {
    if (!videoRef.current) return;
    const v = videoRef.current;
    const c = document.createElement('canvas');
    c.width = 120; c.height = 90;
    const cx = c.getContext('2d');
    cx.translate(120, 0); cx.scale(-1, 1);
    cx.drawImage(v, 0, 0, 120, 90);
    const url = c.toDataURL('image/jpeg', .75);
    setPhotos([...photos, url].slice(-3));
    try { const all=JSON.parse(localStorage.getItem('mirror-photos')||'[]');
      all.push({ id:e.id, emotion:e.zh, url, ts:Date.now() });
      localStorage.setItem('mirror-photos', JSON.stringify(all.slice(-30))); } catch(_){}
  };

  return (
    <div style={{ height:'100%', display:'flex', flexDirection:'column', gap:8 }}>
      <div style={{ fontFamily:'var(--font-disp)', fontWeight:900, fontSize:24, color:'#7A4F0F', textAlign:'center' }}>
        {e.emoji} {e.zh}
      </div>

      {/* Top row: animal image (left) + definition (right), borderless, aligned with rows below */}
      <div style={{ display:'flex', gap:10, alignItems:'stretch' }}>
        <div style={{ flex:'0 0 50%', display:'flex', alignItems:'center', justifyContent:'center',
          padding:6, minHeight:140 }}>
          {(e.image || RES("assets/"+({happy:'fox-happy',sad:'bear-sad',angry:'lion-angry',fear:'rabbit-fear',surprise:'hedgehog-surprised',grievance:'squirrel-grievance',nervous:'owl-full',pride:'peacock-full',lonely:'dog-full',shy:'cat-full',disappoint:'penguin-full',calm:'turtle-full'}[e.id])+".png")) ? (
            <img src={e.image || RES("assets/"+({happy:'fox-happy',sad:'bear-sad',angry:'lion-angry',fear:'rabbit-fear',surprise:'hedgehog-surprised',grievance:'squirrel-grievance',nervous:'owl-full',pride:'peacock-full',lonely:'dog-full',shy:'cat-full',disappoint:'penguin-full',calm:'turtle-full'}[e.id])+".png")} alt={e.animalZh}
              style={{ maxHeight:140, maxWidth:'100%', objectFit:'contain',
                filter:'drop-shadow(0 4px 6px rgba(0,0,0,.18))', animation:'bob 2.6s ease-in-out infinite' }}/>
          ) : (
            <span style={{ fontSize:64, animation:'bob 2.6s ease-in-out infinite' }}>{e.emoji}</span>
          )}
        </div>
        <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center',
          background:e.bg, borderRadius:12, padding:'10px 14px' }}>
          <div style={{ fontFamily:'var(--font-hand)', fontWeight:700, fontSize:18, lineHeight:1.5, color:'#3a2818', textAlign:'center' }}>
            {EMOTION_DEF[e.id] || ''}
          </div>
        </div>
      </div>

      <div style={{ display:'flex', gap:10, flex:1, minHeight:0 }}>
        {/* Left: mirror */}
        <div style={{ flex:'0 0 50%', display:'flex', flexDirection:'column', alignItems:'center', gap:6 }}>
          {!stream && (
            <>
              <div style={{ fontFamily:'var(--font-hand)', color:'#5a4020', fontSize:14, textAlign:'center' }}>
                🪞 学一学{e.animalZh}的表情吧！
              </div>
              <button onClick={start}
                style={{ padding:'8px 16px', background:'#FFD24D', color:'#7A4F0F',
                  border:'3px solid #8b5a1f', borderRadius:12, boxShadow:'0 3px 0 #8b5a1f',
                  fontFamily:'var(--font-disp)', fontWeight:800, fontSize:15, cursor:'pointer' }}>
                🪞 打开小镜子
              </button>
            </>
          )}
          {stream && (
            <>
              <video ref={videoRef} autoPlay playsInline muted
                onLoadedMetadata={(ev)=>{ ev.currentTarget.play().catch(()=>{}); }}
                style={{ width:240, height:180, borderRadius:12, border:'3px solid #8b5a1f',
                  transform:'scaleX(-1)', background:'#000', display:'block' }}/>
              {loadingModel && <div style={{ color:'#7A4F0F', fontSize:11 }}>✨ 识别模型加载中…</div>}
              {!modelReady && !loadingModel && (
                <button onClick={()=>loadFaceApi()}
                  style={{ padding:'4px 10px', background:'#FFD24D', color:'#7A4F0F',
                    border:'2px solid #8b5a1f', borderRadius:10,
                    fontFamily:'var(--font-disp)', fontWeight:800, fontSize:11, cursor:'pointer' }}>
                  🔄 重新加载识别模型
                </button>
              )}
              <div style={{ display:'flex', gap:6, alignItems:'center' }}>
                <button onClick={snap}
                  style={{ padding:'6px 12px', background:'#FFB6E1', color:'#3a2818',
                    border:'2px solid #8b5a1f', borderRadius:10, boxShadow:'0 2px 0 #8b5a1f',
                    fontFamily:'var(--font-disp)', fontWeight:800, fontSize:12, cursor:'pointer' }}>
                  📸 拍下我{e.zh}的表情
                </button>
                {photos.length > 0 && (
                  <div style={{ display:'flex', gap:4 }}>
                    {photos.map((p,i)=>(
                      <img key={i} src={p} alt="" style={{ width:46, height:34, objectFit:'cover',
                        border:'2px solid #8b5a1f', borderRadius:5, transform:`rotate(${(i-1)*4}deg)` }}/>
                    ))}
                  </div>
                )}
              </div>
              {success && (
                <div style={{ padding:'4px 12px', background:'#EFF8E5', border:'2px solid #7FC97A',
                  borderRadius:10, fontSize:13, color:'#4a8a4a', fontWeight:800 }}>
                  做出了{e.zh}的表情！
                </div>
              )}
            </>
          )}
        </div>

        {/* Right: 12 expression bars */}
        <div style={{ flex:1, display:'flex', flexDirection:'column', justifyContent:'space-between', overflow:'hidden',
          background:'rgba(255,251,232,.6)', borderRadius:10, padding:'8px 10px',
          border:'2px solid #c0a060' }}>
          <div style={{ fontFamily:'var(--font-disp)', fontWeight:800, fontSize:13, color:'#5a4020', textAlign:'center', marginBottom:2 }}>
            🎭 表情识别
          </div>
          {Object.entries(TWELVE_LABELS).map(([k,label])=>{
            const v = expressions ? (expressions[k]||0) : 0;
            const isTarget = k === targetKey;
            return (
              <div key={k} style={{ display:'flex', alignItems:'center', gap:6, lineHeight:1, flex:1 }}>
                <div style={{ width:40, fontSize:13,
                  color: isTarget ? '#7A4F0F' : '#5a4020',
                  fontWeight: isTarget ? 900 : 700 }}>{label}</div>
                <div style={{ flex:1, height:11, background:'#eee', borderRadius:5, overflow:'hidden',
                  border: isTarget ? '1.5px solid #FFD24D' : '1px solid #ccc' }}>
                  <div style={{ width:`${Math.min(100, Math.round(v*100))}%`, height:'100%',
                    background: TWELVE_COLORS[k],
                    transition:'width .25s' }}/>
                </div>
                <div style={{ width:38, fontSize:11, textAlign:'right', color:'#5a4020', whiteSpace:'nowrap' }}>
                  {Math.round(v*100)}%
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom hint chips */}
      <div style={{ display:'flex', gap:6, flexWrap:'wrap', justifyContent:'center' }}>
        {(CLUES4[e.id]||e.hint).map((h,i)=>(
          <div key={i} style={{ background:e.bg, border:'2px solid #8b5a1f', borderRadius:10,
            padding:'3px 8px', fontFamily:'var(--font-disp)', fontWeight:800,
            color:'#3a2818', fontSize:12 }}>{h}</div>
        ))}
      </div>
    </div>
  );
}
function EmotionRight({ emotion, onDone, onBack, onNext }) {
  const e = emotion;
  const [story, setStory] = React.useState([]);
  const [listening, setListening] = React.useState(false);
  const [typed, setTyped] = React.useState('');
  const canvasRef = React.useRef(null);
  const drawingRef = React.useRef(false);
  const [color, setColor] = React.useState('#FF6B6B');
  const [feedback, setFeedback] = React.useState('');
  const recRef = React.useRef(null);

  const COLORS = [
    { c:'#FF6B6B', name:'红色', desc:'热热的、气呼呼的' },
    { c:'#4D9EE6', name:'蓝色', desc:'沉沉的、难过的' },
    { c:'#FFD24D', name:'黄色', desc:'亮亮的、开心的' },
    { c:'#7FC97A', name:'绿色', desc:'安静舒服的' },
    { c:'#9D7AD9', name:'紫色', desc:'紧张害怕的' },
    { c:'#FF8AB8', name:'粉色', desc:'害羞的' },
    { c:'#3a2818', name:'黑色', desc:'重重的' },
  ];
  const [brushSize, setBrushSize] = React.useState(4);

  // Body region map: maps approximate pixel coords on small canvas (220x320 viewBox) to part names
  const REGIONS = [
    { id:'head',  label:'头',   cx:110, cy:50,  r:42 },
    { id:'eye',   label:'眼睛', cx:110, cy:42,  r:18 },
    { id:'mouth', label:'嘴',   cx:110, cy:62,  r:14 },
    { id:'chest', label:'胸口', cx:110, cy:130, r:38 },
    { id:'belly', label:'肚子', cx:110, cy:175, r:32 },
    { id:'handL', label:'左手', cx:50,  cy:150, r:24 },
    { id:'handR', label:'右手', cx:170, cy:150, r:24 },
    { id:'footL', label:'左脚', cx:90,  cy:280, r:20 },
    { id:'footR', label:'右脚', cx:130, cy:280, r:20 },
  ];

  // Save body painting strokes
  const [strokes, setStrokes] = React.useState([]);
  const saveStrokes = (next) => setStrokes(next);
  const [saved, setSaved] = React.useState(false);
  const saveDoodle = () => {
    try {
      const c = canvasRef.current; if (!c) return;
      // Composite body + strokes into one image
      const out = document.createElement('canvas'); out.width = 220; out.height = 320;
      const cx = out.getContext('2d');
      cx.fillStyle = '#fff'; cx.fillRect(0,0,220,320);
      const img = new Image();
      img.onload = () => {
        cx.drawImage(img, 0, 0, 220, 320);
        cx.drawImage(c, 0, 0);
        const url = out.toDataURL('image/png');
        try {
          const all = JSON.parse(localStorage.getItem('body-doodles')||'[]');
          const whenAll = [...(story||[]), ...(typed && typed.trim() ? [typed.trim()] : [])].join('；');
          all.push({ id:e.id, emotion:e.zh, url, when: whenAll, ts:Date.now() });
          localStorage.setItem('body-doodles', JSON.stringify(all.slice(-30)));
        } catch(_){}
        setSaved(true);
        setTimeout(()=>setSaved(false), 2200);
      };
      img.src = RES('assets/body-outline.png');
    } catch(_){}
  };

  // Redraw canvas
  React.useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);
    // draw stroke as colored circles inside body — clipped to body silhouette via composite-over body mask drawn beneath
    for (const s of strokes) {
      ctx.globalAlpha = .35;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size || 16, 0, Math.PI*2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }, [strokes]);

  const findRegion = (x, y) => {
    let best = null, bestD = Infinity;
    for (const r of REGIONS) {
      const d = Math.hypot(r.cx - x, r.cy - y);
      if (d < r.r && d < bestD) { best = r; bestD = d; }
    }
    return best;
  };

  const addStroke = (ev) => {
    const c = canvasRef.current;
    const rect = c.getBoundingClientRect();
    const point = ev.touches ? ev.touches[0] : ev;
    const x = ((point.clientX - rect.left) / rect.width) * 220;
    const y = ((point.clientY - rect.top) / rect.height) * 320;
    const region = findRegion(x, y);
    if (!region) return;
    // Snap to region center if too far
    const dx = Math.max(-region.r*.7, Math.min(region.r*.7, x - region.cx));
    const dy = Math.max(-region.r*.7, Math.min(region.r*.7, y - region.cy));
    const next = [...strokes, { x: region.cx+dx, y: region.cy+dy, color, region: region.id, size: brushSize }];
    saveStrokes(next);


  };

  const onMove = (ev) => { if (drawingRef.current) { ev.preventDefault(); addStroke(ev); } };
  const onStart = (ev) => { drawingRef.current = true; addStroke(ev); };
  const onEnd = () => { drawingRef.current = false; };

  const clearMap = () => saveStrokes([]);

  const startVoice = async () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setStory([...story, ['玩具坏了','被夸奖','一个人睡觉'][story.length%3]]);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio:true });
      stream.getTracks().forEach(t=>t.stop());
    } catch(_){ return; }
    const r = new SR();
    r.lang='zh-CN'; r.interimResults=true; r.continuous=true;
    r._wantStop=false; r._full='';
    r.onresult=(ev)=>{ r._full = window.RR_punctuate(ev.results); };
    r.onend=()=>{
      if (r._full) { setStory(s=>[...s, r._full]); r._full=''; }
      if (r._wantStop) { setListening(false); return; }
      try { r.start(); } catch(_){ setListening(false); }
    };
    r.onerror=()=>{};
    recRef.current = r;
    setListening(true);
    try { r.start(); } catch(_){ setListening(false); }
  };

  // Activated regions by stroke counts
  const regionCounts = strokes.reduce((acc,s)=>{ acc[s.region]=(acc[s.region]||0)+1; return acc; }, {});

  return (
    <div style={{ height:'100%', display:'flex', flexDirection:'column', gap:8 }}>
      {/* Voice section - larger */}
      <div style={{ background:e.bg, border:'3px solid #8b5a1f', borderRadius:16, padding:'14px 18px',
        boxShadow:'0 3px 0 #8b5a1f' }}>
        <div style={{ fontFamily:'var(--font-disp)', fontWeight:900, color:'#3a2818', fontSize:18, textAlign:'center' }}>
          🎤 {e.voiceQ}
        </div>
        <div style={{ display:'flex', gap:10, marginTop:10, alignItems:'center', justifyContent:'center', flexWrap:'wrap' }}>
          <button onClick={listening ? ()=>{ if(recRef.current) recRef.current._wantStop=true; try{recRef.current?.stop();}catch(_){} } : startVoice}
            style={{ width:48, height:48, borderRadius:'50%',
              background:listening?'#FFB6B6':'#FFD24D',
              border:'3px solid #8b5a1f', cursor:'pointer', fontSize:22,
              animation: listening?'clue-pulse 1s infinite':'none' }}>
            {listening?'🛑':'🎙️'}
          </button>
          <input type="text" value={typed} onChange={ev=>setTyped(ev.target.value)}
            onKeyDown={ev=>{ if(ev.key==='Enter' && typed.trim()){ setStory(s=>[...s, typed.trim()]); setTyped(''); } }}
            placeholder="也可以打字，回车添加～"
            style={{ flex:'1 1 160px', minWidth:120, padding:'8px 12px', fontSize:15,
              border:'2px solid #8b5a1f', borderRadius:12, fontFamily:'var(--font-disp)', outline:'none' }}/>
          <button onClick={()=>{ if(typed.trim()){ setStory(s=>[...s, typed.trim()]); setTyped(''); } }}
            style={{ padding:'8px 14px', background:'#FFD24D', color:'#7A4F0F', border:'2px solid #8b5a1f',
              borderRadius:12, cursor:'pointer', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:14 }}>添加</button>
          {story.length > 0 && (
            <div style={{ display:'flex', flexWrap:'wrap', gap:6, flex:'1 1 100%' }}>
              {story.slice(-3).map((s,i)=>(
                <div key={i} style={{ padding:'4px 10px', background:'#fff',
                  border:'2px dashed #8b5a1f', borderRadius:10, fontFamily:'var(--font-hand)',
                  fontSize:14, color:'#3a2818', transform:`rotate(${(i%2?-1:1)*2}deg)` }}>
                  "{s}"
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Body map painting section - small body fits with save button */}
      <div style={{ background:'#fff', border:'2px solid #8b5a1f', borderRadius:14, padding:8,
        display:'flex', gap:8, flex:1, minHeight: 0 }}>
        <div style={{ display:'flex', flexDirection:'column', gap:4, alignItems:'center', width:50, flexShrink:0 }}>
          <div style={{ fontFamily:'var(--font-disp)', fontWeight:800, fontSize:10, color:'#5a4020' }}>蜡笔</div>
          {COLORS.map(co => (
            <button key={co.c} onClick={()=>setColor(co.c)} title={co.name+' · '+co.desc}
              style={{ width:26, height:26, borderRadius:'50%', background:co.c,
                border: color===co.c ? '3px solid #3a2818' : '2px solid #8b5a1f',
                cursor:'pointer', flexShrink:0 }}/>
          ))}
          <div style={{ fontFamily:'var(--font-disp)', fontWeight:800, fontSize:9, color:'#5a4020' }}>粗细</div>
          <input type="range" min="2" max="20" value={brushSize}
            onChange={ev=>setBrushSize(+ev.target.value)}
            style={{ width:42 }}/>
          <button onClick={clearMap}
            style={{ padding:'2px 6px', fontSize:10, background:'#fff', border:'2px solid #8b5a1f',
              borderRadius:6, cursor:'pointer', color:'#5a4020', fontWeight:800 }}>清除</button>
        </div>
        <div style={{ flex:1, display:'flex', flexDirection:'column', minWidth:0 }}>
          <div style={{ fontFamily:'var(--font-hand)', fontSize:11, color:'#5a4020',
            padding:'2px 4px', lineHeight:1.3, marginBottom:2 }}>
            用彩笔给有感觉的身体部位涂色。颜色越深=感觉越强烈
          </div>
          <div style={{ flex:1, position:'relative', minHeight:0 }}>
            <img src={RES("assets/body-outline.png")} alt="身体小人"
              style={{ position:'absolute', inset:0, width:'100%', height:'100%',
                objectFit:'contain', objectPosition:'center', pointerEvents:'none',
                filter:'drop-shadow(0 4px 8px rgba(0,0,0,.15))' }}/>
            <canvas ref={canvasRef} width={220} height={320}
              onMouseDown={onStart} onMouseMove={onMove} onMouseUp={onEnd} onMouseLeave={onEnd}
              onTouchStart={onStart} onTouchMove={onMove} onTouchEnd={onEnd}
              style={{ position:'absolute', inset:0, width:'100%', height:'100%',
                cursor:'crosshair', touchAction:'none', zIndex:1 }}/>
            <button onClick={saveDoodle}
              style={{ display:'none' }}>
              💾 保存
            </button>
          </div>
          {saved && (
            <div className="pop-in" style={{ position:'absolute', bottom:6, left:'50%',
              transform:'translateX(-50%)', background:'#EFF8E5', border:'2px solid #7FC97A',
              borderRadius:10, padding:'4px 12px', fontSize:13, color:'#4a8a4a', fontWeight:800,
              zIndex:5 }}>
              ✓ 已保存到「我的心情记录册」
            </div>
          )}
        </div>
      </div>

      

      <div style={{ display:'flex', gap:8, justifyContent:'space-between', alignItems:'center' }}>
        <button onClick={saveDoodle}
          style={{ padding:'6px 14px', background: saved?'#7FC97A':'#FFD24D', color: saved?'#fff':'#7A4F0F',
            border:'3px solid #8b5a1f', borderRadius:10, boxShadow:'0 3px 0 #8b5a1f',
            fontFamily:'var(--font-disp)', fontWeight:800, fontSize:13, cursor:'pointer' }}>
          {saved?'✓ 已保存整页':'💾 保存整页'}
        </button>
        <button onClick={onBack}
          style={{ display:'none' }}>
          ↩ 回目录
        </button>
        <button onClick={()=>{ onDone && onDone(); onBack(); }}
          style={{ padding:'6px 12px', background:'#FFD24D', color:'#7A4F0F',
            border:'3px solid #8b5a1f', borderRadius:10, boxShadow:'0 3px 0 #8b5a1f',
            fontFamily:'var(--font-disp)', fontWeight:800, fontSize:13, cursor:'pointer',
            marginLeft:'auto' }}>
          📚 返回目录
        </button>
      </div>
    </div>
  );
}

function SavedContentBook({ onClose }){
  const EMO = { happy:'高兴', sad:'难过', angry:'生气', fear:'害怕', surprise:'惊讶', grievance:'委屈',
    nervous:'紧张', pride:'骄傲', lonely:'孤单', shy:'害羞', disappoint:'失望', calm:'平静' };
  const DEF = Object.assign({}, EMOTION_DEF);
  const EMOJI = {}; try { EMOTIONS_12.forEach(e=>{ EMOJI[e.id]=e.emoji; }); } catch(e){}
  try { ROULETTE_EMOTIONS.forEach(e=>{ DEF[e.id]=e.def; EMO[e.id]=e.zh; EMOJI[e.id]=e.emoji; }); } catch(e){}
  const read = (k)=>{ try { return JSON.parse(localStorage.getItem(k)||'[]'); } catch(e){ return []; } };
  const photos = read('mirror-photos');
  const photoFor = (id)=>{ const p = photos.filter(x=>x.id===id); return p.length?p[p.length-1].url:null; };
  const [tick, setTick] = React.useState(0);
  const pages = React.useMemo(()=>(
    read('body-doodles').map(d=>({ id:d.id, name:d.emotion||EMO[d.id]||d.id, when:d.when, url:d.url, ts:d.ts, from:'基本情绪' }))
    .concat(read('wheel-log').filter(w=>w.when||w.doodle||w.clue).map(w=>({ id:w.id, name:w.name, when:w.when, clue:w.clue, url:w.doodle, ts:w.ts, from:'复杂情绪' })))
    .sort((a,b)=>(a.ts||0)-(b.ts||0))
  ), [tick]);
  const delEntry = (p)=>{
    const key = p.from==='基本情绪' ? 'body-doodles' : 'wheel-log';
    try {
      const arr = read(key).filter(x=>x.ts!==p.ts);
      localStorage.setItem(key, JSON.stringify(arr));
    } catch(_){}
    setSel(s=>Math.max(0, s-1));
    setTick(t=>t+1);
  };
  const [sel, setSel] = React.useState(Math.max(0, read('body-doodles').length + read('wheel-log').filter(w=>w.when||w.doodle||w.clue).length - 1));
  const cur = pages[Math.min(sel, pages.length-1)];
  const printAll = () => {
    const esc = (s)=>String(s||'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
    const cards = pages.map((p,i)=>`
      <div class="card">
        <div class="ttl">${EMOJI[p.id]||'🌟'} ${esc(p.name)} <span class="tag">${esc(p.from)}</span></div>
        ${DEF[p.id]?`<div class="row"><b>${esc(p.name)}就是…</b>${esc(DEF[p.id])}</div>`:''}
        ${CLUES4[p.id]?`<div class="row"><b>身体线索</b>${CLUES4[p.id].map(esc).join('、')}</div>`:''}
        ${p.clue?`<div class="row"><b>情绪线索</b>${esc(p.clue)}</div>`:''}
        ${p.when?`<div class="row"><b>什么时候会${esc(p.name)}</b>${esc(p.when)}</div>`:''}
        <div class="imgs">
          ${photoFor(p.id)?`<img class="mir" src="${photoFor(p.id)}"/>`:''}
          ${p.url?`<img src="${p.url}"/>`:''}
        </div>
      </div>`).join('');
    const w = window.open('', '_blank');
    if (!w) return;
    w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>我写进书里的内容</title>
      <style>
        @page{ size:A4 portrait; margin:10mm; }
        body{ font-family:"PingFang SC","Microsoft YaHei",sans-serif; color:#3a2818; margin:0; padding:6mm; background:#fff; }
        h1{ text-align:center; color:#7A4F0F; font-size:20px; margin:0 0 10px; }
        .grid{ display:grid; grid-template-columns:1fr 1fr; gap:8px; }
        .card{ border:2px solid #C9A86A; border-radius:10px; padding:8px 10px; background:#FFFBF2;
          break-inside:avoid; page-break-inside:avoid; }
        .ttl{ font-weight:800; font-size:15px; color:#7A4F0F; margin-bottom:4px; }
        .tag{ font-size:11px; color:#9a8a6a; font-weight:400; }
        .row{ font-size:12px; line-height:1.5; margin:3px 0; }
        .row b{ color:#5a3818; margin-right:4px; }
        .imgs{ display:flex; gap:6px; flex-wrap:wrap; margin-top:5px; }
        .imgs img{ height:80px; border:1px solid #C9881C; border-radius:6px; }
        .imgs img.mir{ transform:scaleX(-1); }
      </style></head><body>
      <h1>📔 我写进书里的内容</h1>
      <div class="grid">${cards||'<p>还没有内容</p>'}</div>
      <script>window.onload=()=>{ setTimeout(()=>window.print(), 350); };<\/script>
      </body></html>`);
    w.document.close();
  };
  return (
    <div style={{ position:'fixed', inset:0, zIndex:120, background:'rgba(40,24,8,.62)',
      display:'grid', placeItems:'center', padding:'3vh 3vw' }}>
      <div style={{ width:'min(900px,94vw)', height:'min(620px,92vh)', display:'flex',
        background:'linear-gradient(180deg,#fff9ec,#f0dba8)', border:'6px solid #6b4218', borderRadius:18,
        boxShadow:'0 16px 50px rgba(0,0,0,.5)', overflow:'hidden', position:'relative' }}>
        <button onClick={printAll} aria-label="打印保存"
          style={{ position:'absolute', right:66, top:14, zIndex:5, height:44, padding:'0 14px', borderRadius:14,
            background:'#FFD24D', border:'3px solid #3a2818', boxShadow:'0 3px 0 #3a2818', cursor:'pointer',
            fontSize:14, fontWeight:800, color:'#7A4F0F', fontFamily:'var(--font-disp)' }}>🖨️ 打印/保存</button>
        <button onClick={onClose} aria-label="合上"
          style={{ position:'absolute', right:14, top:14, zIndex:5, width:44, height:44, borderRadius:'50%',
            background:'#fff', border:'3px solid #3a2818', boxShadow:'0 3px 0 #3a2818', cursor:'pointer',
            fontSize:18, color:'#3a2818', display:'grid', placeItems:'center' }}>✕</button>
        {/* 左：目录（窄一半） */}
        <div className="scroll" style={{ width:'19%', minWidth:120, borderRight:'3px double #c9a86a', padding:'18px 8px',
          overflowY:'auto', background:'rgba(255,251,232,.6)' }}>
          <div style={{ fontFamily:'var(--font-disp)', fontWeight:900, fontSize:16, color:'#7A4F0F',
            borderBottom:'3px double #8b5a1f', paddingBottom:6, marginBottom:10 }}>📑 目录</div>
          {pages.length===0 && <div style={{ fontFamily:'var(--font-hand)', color:'#9a8a6a', fontSize:13 }}>还没有写进书里的内容～</div>}
          {pages.map((p,i)=>(
            <div key={i} className="rr-saved-item" style={{ position:'relative', marginBottom:6 }}>
              <button onClick={()=>setSel(i)}
                style={{ display:'flex', flexDirection:'column', alignItems:'center', width:'100%',
                  padding:'7px 6px', borderRadius:9, cursor:'pointer', gap:2,
                  background: i===sel?'#FFD24D':'#FBF0D8', border:'2px solid #C9A86A',
                  fontFamily:'var(--font-disp)', fontWeight:800, fontSize:13, color:'#5a4020', lineHeight:1.25, textAlign:'center' }}>
                <span style={{ fontSize:20 }}>{EMOJI[p.id]||'🌟'}</span>
                <span>{i+1}. {p.name}</span>
                <span style={{ fontSize:10, color:'#9a8a6a' }}>{p.from}</span>
              </button>
              <button onClick={()=>{ if(window.confirm('删除这条记录吗？')) delEntry(p); }} aria-label="删除"
                className="rr-saved-del"
                style={{ position:'absolute', right:2, top:2, width:20, height:20, borderRadius:'50%',
                  background:'#fff', border:'2px solid #C44E4E', color:'#C44E4E', cursor:'pointer',
                  fontSize:11, fontWeight:900, lineHeight:1, display:'grid', placeItems:'center', padding:0,
                  opacity:0, transition:'opacity .15s' }}>✕</button>
            </div>
          ))}
        </div>
        {/* 右：内容 */}
        <div className="scroll" style={{ flex:1, padding:'22px 26px', overflowY:'auto',
          display:'flex', flexDirection:'column', justifyContent:'flex-start', gap:14 }}>
          {cur ? (
            <>
              <div style={{ fontFamily:'var(--font-disp)', fontWeight:900, fontSize:24, color:'#7A4F0F', textAlign:'center' }}>
                {EMOJI[cur.id]||'🌟'} {cur.name}<span style={{ fontSize:13, color:'#9a8a6a', marginLeft:8 }}>· {cur.from}</span>
              </div>
              {DEF[cur.id] && (
                <div>
                  <div style={{ fontWeight:800, fontSize:14, color:'#5a3818', marginBottom:4 }}>📖 {cur.name}就是……</div>
                  <div style={{ fontFamily:'var(--font-hand)', fontSize:16, color:'#3a2818', lineHeight:1.6,
                    background:'#FBF0D8', borderRadius:12, padding:'8px 14px' }}>{DEF[cur.id]}</div>
                </div>
              )}
              {CLUES4[cur.id] && (
                <div>
                  <div style={{ fontWeight:800, fontSize:14, color:'#5a3818', marginBottom:4 }}>🌟 {cur.name}的身体线索</div>
                  <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                    {CLUES4[cur.id].map((c,i)=>(
                      <span key={i} style={{ background:'#FFF6E0', border:'2px solid #C9A86A', borderRadius:999,
                        padding:'5px 12px', fontFamily:'var(--font-disp)', fontWeight:700, fontSize:14, color:'#5a4020' }}>{c}</span>
                    ))}
                  </div>
                </div>
              )}
              {cur.clue && (
                <div>
                  <div style={{ fontWeight:800, fontSize:14, color:'#5a3818', marginBottom:4 }}>✏️ 我写的情绪线索</div>
                  <div style={{ fontFamily:'var(--font-hand)', fontSize:16, color:'#3a2818', lineHeight:1.6,
                    background:'#FFF6E0', border:'2px dashed #C9A86A', borderRadius:12, padding:'8px 14px' }}>{cur.clue}</div>
                </div>
              )}
              {cur.when && (
                <div>
                  <div style={{ fontWeight:800, fontSize:14, color:'#5a3818', marginBottom:4 }}>🗣️ 我写的「什么时候会{cur.name}」</div>
                  <div style={{ fontFamily:'var(--font-hand)', fontSize:17, color:'#3a2818', lineHeight:1.6,
                    background:'#FFFBF2', border:'2px dashed #C9881C', borderRadius:12, padding:'10px 14px' }}>{cur.when}</div>
                </div>
              )}
              <div style={{ display:'flex', gap:14, flexWrap:'wrap' }}>
                {photoFor(cur.id) && (
                  <div>
                    <div style={{ fontWeight:800, fontSize:14, color:'#5a3818', marginBottom:4 }}>📸 我学{cur.name}的表情</div>
                    <img src={photoFor(cur.id)} alt="表情" style={{ height:170, maxWidth:'100%', objectFit:'contain',
                      transform:'scaleX(-1)', background:'#fff', border:'2px solid #C9881C', borderRadius:12 }}/>
                  </div>
                )}
                {cur.url && (
                  <div>
                    <div style={{ fontWeight:800, fontSize:14, color:'#5a3818', marginBottom:4 }}>🧍 我的情绪身体图</div>
                    <img src={cur.url} alt={cur.name} style={{ height:170, maxWidth:'100%', objectFit:'contain',
                      background:'#fff', border:'2px solid #C9881C', borderRadius:12 }}/>
                  </div>
                )}
              </div>
              <div style={{ fontFamily:'var(--font-hand)', color:'#9a8a6a', fontSize:13 }}>
                ✨ 这些内容也会一起出现在「彩虹心情纪念册」里哦
              </div>
            </>
          ) : <div style={{ fontFamily:'var(--font-hand)', color:'#9a8a6a' }}>点左边的目录看看吧～</div>}
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { MagicBookHouse });
