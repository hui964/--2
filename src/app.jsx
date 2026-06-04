// ── Tiered emotion unlock: which of the 12 emotions are available, by age tier + progress.
// Group order: A(3-4 base) · B · C. tier1 starts with A; tier2 with A+B; tier3 all.
// Extra groups unlocked (after finishing the current set) persist in localStorage.
window.RR_EMO_GROUPS = [
  ['happy','sad','angry','fear'],
  ['surprise','grievance','nervous','pride'],
  ['lonely','shy','disappoint','calm'],
];
window.RR_baseGroups = function (tier) { return tier >= 3 ? 3 : tier >= 2 ? 2 : 1; };
window.RR_extraGroups = function () { try { return +localStorage.getItem('rr-unlock-extra') || 0; } catch (e) { return 0; } };
window.RR_unlockedGroupCount = function (tier) { return Math.min(3, window.RR_baseGroups(tier) + window.RR_extraGroups()); };
window.RR_unlockedEmotions = function (tier) {
  return window.RR_EMO_GROUPS.slice(0, window.RR_unlockedGroupCount(tier)).flat();
};
window.RR_unlockMore = function () {
  try { localStorage.setItem('rr-unlock-extra', String(window.RR_extraGroups() + 1)); } catch (e) {}
  window.dispatchEvent(new CustomEvent('rr-unlock-changed'));
};

// Main app: state, routing, top bar, voice command listener

// ── Shared: turn SpeechRecognition results into punctuated text.
// Treats each finalized phrase (speaker pause) as a clause → adds 「，」 between
// clauses and 「。」/「？」 at the end; appends any in-progress interim text raw.
window.RR_punctuate = function (results) {
  // join each recognized segment with a space → RR_addPunct turns the gaps into 「，」,
  // so pauses between phrases become commas (plus connector/sentence-end punctuation).
  const segs = [];
  for (let i = 0; i < results.length; i++) {
    const s = ((results[i][0] && results[i][0].transcript) || '').trim();
    if (s) segs.push(s);
  }
  return window.RR_addPunct(segs.join(' '));
};
// Heuristic Chinese punctuation: insert 「，」 at clause boundaries (connector words,
// pauses) and end with 。/！/？ based on tone words. Imperfect but gives real punctuation.
window.RR_addPunct = function (raw) {
  let t = (raw || '').replace(/[。，！？、]/g, '').trim();
  if (!t) return '';
  // any whitespace = a pause → clause boundary
  t = t.replace(/\s+/g, '，');
  // 「，」 BEFORE clause-starting connectors (skip if already preceded by 「，」 or at start)
  t = t.replace(/(.)(然后|后来|可是|但是|不过|因为|所以|于是|结果|而且|还有|接着|突然|忽然|要不然|要是|如果)/g,
    (m, p, c) => (p === '，' ? m : p + '，' + c));
  // 「，」 AFTER these lead-ins
  t = t.replace(/(的时候|以后|的话|first|首先)(?!，)/g, '$1，');
  // collapse / trim stray commas
  t = t.replace(/，{2,}/g, '，').replace(/^，/, '').replace(/，$/, '');
  if (!t) return '';
  // end punctuation
  let end = '。';
  if (/[吗呢吧]$/.test(t)) end = '？';
  else if (/[啊呀哇耶]$/.test(t) || /(太|好|真|最|超|特别|非常|爱|讨厌)[^，]{0,8}了$/.test(t) || /(太|好棒|真棒|加油|好开心|好难过|好生气)$/.test(t)) end = '！';
  return t + end;
};
// When available, use Claude for grammar-correct punctuation (called on STOP);
// falls back to the heuristic offline. Never changes the words, only adds punctuation.
window.RR_smartPunct = async function (text) {
  const fallback = window.RR_addPunct(text || '');
  try {
    if (!(window.claude && window.claude.complete) || !text || !text.trim()) return fallback;
    const prompt = '你是中文标点助手。请给下面这段语音转写的中文文字加上符合现代汉语规范的标点符号'
      + '（逗号、句号、问号、感叹号、顿号等），只能添加标点，不能增删或改动任何字词，也不要加引号或解释。'
      + '直接输出加好标点的文字：\n\n' + text.trim();
    const out = await window.claude.complete(prompt);
    const cleaned = (out || '').trim().replace(/^["「『]|["」』]$/g, '');
    // sanity: same characters minus punctuation/space should match
    const strip = (s) => (s || '').replace(/[\s，。！？、；：,.!?;:"'「」『』…—\-]/g, '');
    if (cleaned && strip(cleaned) === strip(text)) return cleaned;
    return fallback;
  } catch (e) { return fallback; }
};

// ── Video that lands EXACTLY on a screen drawn inside an object-fit:cover background.
// rect = {x,y,w,h} as fractions of the natural background image; replicates the
// cover-crop math so the video tracks the white screen on any viewport.
function CoverFitVideo({ src, title, imgW, imgH, rect, duckBgm }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    if (duckBgm && window.RR_bgm) { window.RR_bgm.push(null); return () => window.RR_bgm.pop(); }
  }, [duckBgm]);
  React.useEffect(() => {
    const place = () => {
      const el = ref.current; if (!el) return;
      const vw = window.innerWidth, vh = window.innerHeight;
      const scale = Math.max(vw / imgW, vh / imgH);
      const rW = imgW * scale, rH = imgH * scale;
      const offX = (vw - rW) / 2, offY = (vh - rH) / 2;
      el.style.left = (offX + rect.x * rW) + 'px';
      el.style.top = (offY + rect.y * rH) + 'px';
      el.style.width = (rect.w * rW) + 'px';
      el.style.height = (rect.h * rH) + 'px';
    };
    place();
    window.addEventListener('resize', place);
    const id = setInterval(place, 500);
    return () => { window.removeEventListener('resize', place); clearInterval(id); };
  }, [imgW, imgH, rect.x, rect.y, rect.w, rect.h]);
  return <video ref={ref} src={src} title={title} controls playsInline
    style={{ position:'absolute', zIndex:4, border:'none', borderRadius:8, background:'#000', objectFit:'fill' }}/>;
}
window.CoverFitVideo = CoverFitVideo;


// ── Central activity logger: every zone appends learning events here.
// Report (心情纪念册) reads from this + per-feature logs to build today's report.
window.RR_log = function (category, payload) {
  try {
    const log = JSON.parse(localStorage.getItem('rr-activity') || '[]');
    log.push(Object.assign({ category, ts: Date.now() }, payload || {}));
    localStorage.setItem('rr-activity', JSON.stringify(log.slice(-300)));
  } catch (e) {}
};
// Start a fresh session: clear all of today's accumulated records.
window.RR_resetSession = function (childName, profile) {
  try {
    ['rr-activity', 'tricks-log', 'wheel-log', 'body-doodles', 'rr-unlock-extra'].forEach(k => localStorage.removeItem(k));
    localStorage.setItem('rr-profile', JSON.stringify({
      childName, age: profile?.age?.zh || profile?.age || '', tier: profile?.tier || 1,
      mood: profile?.mood || null, sessionStart: Date.now(),
    }));
  } catch (e) {}
};

// ── Text-to-speech: read dialogs / questions / options aloud (browser SpeechSynthesis).
// Picks the most natural Chinese voice available; mute-aware via Tweaks soundOn.
window.RR_tts = (function () {
  let muted = false;
  let preferred = null;
  function pickVoice() {
    if (!window.speechSynthesis) return null;
    const vs = window.speechSynthesis.getVoices() || [];
    if (!vs.length) return null;
    const zh = vs.filter(v => /zh|cmn|Chinese/i.test(v.lang + ' ' + v.name));
    if (!zh.length) { preferred = null; return null; }
    // rank by naturalness: Google online > Apple natural voices > others > robotic MS locals
    const score = (v) => {
      const n = v.name || '';
      let s = 0;
      if (/Google/i.test(n)) s += 100;                 // Chrome online voice — most natural
      if (v.localService === false) s += 40;            // any network voice
      if (/Tingting|Ting-?Ting|婷婷|Sinji|Meijia|美佳|Yueyue|Yu-?shu|Lili/i.test(n)) s += 30;
      if (/Premium|Enhanced|Natural|Neural/i.test(n)) s += 25;
      if (/Microsoft|Huihui|Kangkang|Yaoyao/i.test(n)) s -= 20; // robotic MS local voices
      if (/zh-CN|cmn-Hans|zh_CN/i.test(v.lang)) s += 5;
      return s;
    };
    zh.sort((a, b) => score(b) - score(a));
    preferred = zh[0];
    return preferred;
  }
  if (window.speechSynthesis) {
    pickVoice();
    window.speechSynthesis.onvoiceschanged = pickVoice;
  }
  function speak(text, opts) {
    opts = opts || {};
    if (muted && !opts.force) return;
    if (!window.speechSynthesis || !text) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text));
      let v = preferred || pickVoice();
      // optional male voice for elderly/grandpa profile
      if (opts.male && window.speechSynthesis) {
        const vs = window.speechSynthesis.getVoices() || [];
        const zh = vs.filter(x => /zh|cmn|Chinese/i.test(x.lang + ' ' + x.name));
        const male = zh.find(x => /Kangkang|Yunyang|Yunxi|Yunye|Yunjian|male|男|Liang|Daniel/i.test(x.name));
        if (male) v = male;
      }
      if (v) u.voice = v;
      u.lang = (v && v.lang) || 'zh-CN';
      u.rate = opts.rate != null ? opts.rate : 0.92;
      u.pitch = opts.pitch != null ? opts.pitch : 1.12;
      u.volume = 1;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }
  function stop() { try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {} }
  function setMuted(m) { muted = !!m; if (muted) stop(); }
  function isMuted() { return muted; }
  return { speak, stop, setMuted, isMuted };
})();

// Reusable 🔊 read-aloud button — click to read, click again to stop.
function SpeakButton({ text, size, style, profile }) {
  const s = size || 30;
  const [speaking, setSpeaking] = React.useState(false);
  // keep button state in sync if speech ends on its own
  React.useEffect(() => {
    if (!speaking) return;
    const iv = setInterval(() => {
      if (!window.speechSynthesis || !window.speechSynthesis.speaking) setSpeaking(false);
    }, 300);
    return () => clearInterval(iv);
  }, [speaking]);
  const onClick = (e) => {
    e.stopPropagation();
    if (!window.RR_tts) return;
    if (speaking || (window.speechSynthesis && window.speechSynthesis.speaking)) {
      window.RR_tts.stop();
      setSpeaking(false);
    } else {
      // grandpa profile: low pitch, slow rate, male voice
      const opts = profile === 'grandpa'
        ? { force: true, male: true, pitch: 1.0, rate: 1.0 }
        : { force: true };
      window.RR_tts.speak(text, opts);
      setSpeaking(true);
    }
  };
  return (
    <button
      onClick={onClick}
      aria-label={speaking ? '停止朗读' : '朗读'} title={speaking ? '停止朗读' : '朗读'}
      style={Object.assign({
        width: s, height: s, flexShrink: 0, borderRadius: '50%',
        background: speaking ? '#FFB6B6' : '#fff',
        border: '2px solid #8b5a1f', boxShadow: '0 2px 0 #8b5a1f', cursor: 'pointer',
        display: 'inline-grid', placeItems: 'center', fontSize: Math.round(s * 0.5), padding: 0,
        lineHeight: 1,
      }, style || {})}>
      {speaking ? '⏹️' : '🔊'}
    </button>
  );
}
window.SpeakButton = SpeakButton;

// ── Reusable scene NPC dialog: 镇长熊猫爷爷, bottom-center, with read-aloud + close.
function ScenePanda({ text, storageKey }){
  const [open, setOpen] = React.useState(()=>{ if(!storageKey) return true; try{ return !sessionStorage.getItem('panda-'+storageKey); }catch(e){ return true; } });
  const [ready, setReady] = React.useState(false);
  React.useEffect(()=>{ const id=setTimeout(()=>setReady(true), 650); return ()=>clearTimeout(id); }, []);
  if (!open || !ready) return null;
  const close = ()=>{ setOpen(false); try{ if(storageKey) sessionStorage.setItem('panda-'+storageKey,'1'); }catch(e){} try{ window.RR_tts&&window.RR_tts.stop(); }catch(e){} };
  return (
    <div style={{ position:'fixed', left:0, right:0, bottom:'2.5vh', zIndex:130,
      display:'flex', justifyContent:'center', pointerEvents:'none' }}>
      <div style={{ position:'relative', display:'flex', alignItems:'flex-end', gap:0,
        width:'min(820px, 94vw)', pointerEvents:'auto', animation:'scroll-pop .45s cubic-bezier(.34,1.56,.64,1)' }}>
        <img src={RES('assets/panda-mayor.png')} alt="镇长爷爷"
          style={{ width:'clamp(110px,16vw,180px)', height:'auto', flexShrink:0,
            filter:'drop-shadow(0 8px 14px rgba(0,0,0,.3))', marginBottom:-6, marginRight:-10, zIndex:2,
            animation:'bob 2.6s ease-in-out infinite' }}/>
        <div style={{ flex:1, position:'relative', background:'rgba(255,255,255,.9)', backdropFilter:'blur(3px)', WebkitBackdropFilter:'blur(3px)', border:'4px solid #3a2818', borderRadius:24,
          boxShadow:'0 8px 0 #3a2818', padding:'22px 26px',
          fontFamily:'var(--font-hand)', fontSize:'clamp(15px,1.7vw,20px)', lineHeight:1.7, color:'#3a2818' }}>
          <div style={{ position:'absolute', left:-16, bottom:40, width:0, height:0,
            borderTop:'13px solid transparent', borderBottom:'13px solid transparent', borderRight:'20px solid #3a2818' }}/>
          <div style={{ position:'absolute', left:-11, bottom:42, width:0, height:0,
            borderTop:'11px solid transparent', borderBottom:'11px solid transparent', borderRight:'16px solid #fff' }}/>
          <div style={{ position:'absolute', right:14, top:14, display:'flex', gap:8 }}>
            <SpeakButton size={34} profile="grandpa" text={text}/>
            <button onClick={close} aria-label="关闭"
              style={{ width:34, height:34, borderRadius:'50%', background:'#fff', border:'2px solid #3a2818',
                boxShadow:'0 2px 0 #3a2818', cursor:'pointer', fontSize:16, color:'#3a2818',
                display:'grid', placeItems:'center', padding:0, lineHeight:1 }}>✕</button>
          </div>
          <div style={{ paddingRight:80 }}>
            <div style={{ fontFamily:'var(--font-disp)', fontWeight:900, color:'#C98A2A', fontSize:'clamp(14px,1.5vw,17px)', marginBottom:4 }}>🐼 镇长爷爷</div>
            {text}
          </div>
          <button onClick={close}
            style={{ display:'block', width:'100%', marginTop:12, padding:'9px 20px', background:'#FFD24D', color:'#7A4F0F',
              border:'3px solid #3a2818', borderRadius:14, boxShadow:'0 4px 0 #3a2818',
              fontFamily:'var(--font-disp)', fontWeight:900, fontSize:16, cursor:'pointer' }}>
            去探索 ▶
          </button>
        </div>
      </div>
    </div>
  );
}
window.ScenePanda = ScenePanda;

// ── Background-music manager: one looping track at a time, fade-in, mute-aware.
window.RR_bgm = (function () {
  let cur = null, curSrc = null, target = 0.4, muted = false, raf = null;
  let baseSrc = null, baseVol = 0.4, overrideSrc = null, overrideVol = 0.4, hasOverride = false;
  const path = (p) => (window.RES ? window.RES(p) : p);
  function clearFade() { if (raf) { cancelAnimationFrame(raf); raf = null; } }
  function fade(a, to) {
    clearFade();
    const step = () => {
      if (!a) return;
      const d = to - a.volume;
      if (Math.abs(d) < 0.03) { a.volume = Math.max(0, Math.min(1, to)); raf = null; return; }
      a.volume = Math.max(0, Math.min(1, a.volume + d * 0.22));
      raf = requestAnimationFrame(step);
    };
    step();
  }
  function stop() { if (cur) { try { cur.pause(); } catch (e) {} } cur = null; curSrc = null; clearFade(); }
  // play a track now; if same src already playing, don't restart (seamless).
  function play(src, vol, opts) {
    opts = opts || {};
    target = (vol == null ? 0.4 : vol);
    if (!src) { stop(); return; }
    const full = path(src);
    if (curSrc === full && cur) { if (!muted && cur.paused) { cur.play().catch(() => {}); if(!opts.noFade) fade(cur, target); else cur.volume = muted?0:target; } return; }
    stop();
    const a = new Audio(full); a.loop = true; cur = a; curSrc = full;
    if (opts.startAt) { a.currentTime = opts.startAt; a.addEventListener('loadedmetadata', () => { try { a.currentTime = opts.startAt; } catch(e){} }); }
    if (opts.noFade) {
      a.volume = muted ? 0 : Math.min(1, target);
      if (!muted) a.play().catch(() => {});
    } else {
      a.volume = muted ? 0 : Math.min(1, target * 0.7);
      if (!muted) { a.play().catch(() => {}); fade(a, target); }
    }
  }
  // The "active" track = override if set, else base. apply() makes it so.
  function apply() {
    if (hasOverride) play(overrideSrc, overrideVol, overrideOpts);
    else play(baseSrc, baseVol);
  }
  function setBase(src, vol) { baseSrc = src; baseVol = (vol == null ? 0.4 : vol); if (!hasOverride) apply(); }
  let popTimer = null;
  let overrideOpts = {};
  function cancelPop() { if (popTimer) { clearTimeout(popTimer); popTimer = null; } }
  // A scene takes over the music; null = silence the base while this scene is open.
  function push(src, vol, opts) { cancelPop(); hasOverride = true; overrideSrc = src || null; overrideVol = (vol == null ? 0.4 : vol); overrideOpts = opts || {}; apply(); }
  // Scene closed → restore base, but DEFER briefly: if the next layer pushes the
  // same track within the gap, the restore is cancelled so the music never restarts.
  function pop() {
    cancelPop();
    popTimer = setTimeout(() => { popTimer = null; hasOverride = false; overrideSrc = null; apply(); }, 140);
  }
  function setMuted(m) {
    muted = !!m;
    if (!cur) { if (!muted) apply(); return; }
    if (muted) { try { cur.pause(); } catch (e) {} }
    else { cur.play().catch(() => {}); fade(cur, target); }
  }
  return { play, stop, setBase, push, pop, setMuted };
})();



function useVoiceCommand({ enabled = true } = {}) {
  React.useEffect(() => {
    if (!enabled) return;
    const Sp = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Sp) return;
    const r = new Sp();
    r.lang = 'zh-CN';
    r.continuous = true;
    r.interimResults = false;
    r.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const tx = e.results[i][0].transcript.trim();
        if (/下一[题道]|next/i.test(tx)) {
          window.dispatchEvent(new CustomEvent('voice-cmd', { detail: 'next' }));
        }
        if (/回(到)?(小镇|首页)|home/i.test(tx)) {
          window.dispatchEvent(new CustomEvent('voice-cmd', { detail: 'home' }));
        }
      }
    };
    r.onend = () => { try { r.start(); } catch (e) {} };
    try { r.start(); } catch (e) {}
    return () => { try { r.stop(); } catch (e) {} };
  }, [enabled]);
}

function TopBar({ t, screen, onHome, onLang, voiceOn, onVoice, childName }) {
  const screenLabel = {
    town:        { zh: '小镇地图', en: 'Town Map' },
    recognition: { zh: '情绪识别馆', en: 'Mirror Hall' },
    garden:      { zh: '情绪触发花园', en: 'Trigger Garden' },
    regulation:  { zh: '情绪调节屋', en: 'Calming Cottage' },
    diary:       { zh: '心情日记本', en: 'Mood Diary' },
    empathy:     { zh: '共情树洞', en: 'Empathy Tree' },
    report:      { zh: '今日报告', en: "Today's Report" },
  }[screen] || { zh: '', en: '' };

  return (
    <div className="top-bar">
      {screen !== 'town' ? (
        <button className="btn" onClick={onHome}>← {t.lang === 'zh' ? '回小镇' : 'Home'}</button>
      ) : (
        <div className="crumb">🐾 <b>{childName}</b> · {t.lang === 'zh' ? '情绪小镇' : 'Town'}</div>
      )}
      <div className="grow"/>
      <div className="crumb">{t.lang === 'zh' ? screenLabel.zh : screenLabel.en}</div>
      <button className="btn icon" onClick={onVoice} title={t.lang === 'zh' ? '语音指令' : 'Voice'}
              style={{ background: voiceOn ? 'var(--mint)' : 'var(--bg-paper)' }}>
        {voiceOn ? '🎙️' : '🔇'}
      </button>
      <button className="btn icon" onClick={onLang}>{t.lang === 'zh' ? '中/EN' : 'EN/中'}</button>
    </div>
  );
}

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "theme": "warm",
  "font": "round",
  "animalStyle": "fluffy",
  "soundOn": true,
  "density": "regular"
}/*EDITMODE-END*/;

function TweaksUI({ t }) {
  const [tw, setTweak] = useTweaks(TWEAK_DEFAULTS);

  React.useEffect(() => {
    document.documentElement.dataset.theme = tw.theme === 'warm' ? 'warm' : tw.theme;
    document.documentElement.dataset.font = tw.font;
    if (tw.theme === 'warm') document.documentElement.removeAttribute('data-theme');
  }, [tw.theme, tw.font]);

  // Background music follows the sound toggle
  React.useEffect(() => {
    if (window.RR_bgm) window.RR_bgm.setMuted(!tw.soundOn);
    if (window.RR_tts) window.RR_tts.setMuted(!tw.soundOn);
  }, [tw.soundOn]);

  return (
    <TweaksPanel title="Tweaks">
      <TweakSection label={t.lang === 'zh' ? '主题色' : 'Theme'}/>
      <TweakRadio label={t.lang === 'zh' ? '色调' : 'Tone'} value={tw.theme}
                  options={['warm', 'cool', 'neutral']}
                  onChange={v => setTweak('theme', v)}/>
      <TweakSection label={t.lang === 'zh' ? '字体' : 'Font'}/>
      <TweakRadio label={t.lang === 'zh' ? '风格' : 'Style'} value={tw.font}
                  options={['round', 'hand', 'standard']}
                  onChange={v => setTweak('font', v)}/>
      <TweakSection label={t.lang === 'zh' ? '动物风格' : 'Animal'}/>
      <TweakSelect label={t.lang === 'zh' ? '形象' : 'Look'} value={tw.animalStyle}
                   options={['fluffy', 'plush', 'lineart']}
                   onChange={v => setTweak('animalStyle', v)}/>
      <TweakSection label={t.lang === 'zh' ? '音效 / 密度' : 'Audio · Density'}/>
      <TweakToggle label={t.lang === 'zh' ? '音效' : 'Sound'} value={tw.soundOn}
                   onChange={v => setTweak('soundOn', v)}/>
      <TweakRadio label={t.lang === 'zh' ? '效果' : 'FX'} value={tw.density}
                  options={['minimal', 'regular', 'lively']}
                  onChange={v => setTweak('density', v)}/>
    </TweaksPanel>
  );
}

function ThickBackIcon({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M14.5 5 L7.5 12 L14.5 19" stroke="#3a2818" strokeWidth="3.4"
        strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M8 12 H18.5" stroke="#3a2818" strokeWidth="3.4" strokeLinecap="round"/>
    </svg>
  );
}

// Reusable top-right control cluster: 返回上一页 · 返回主页 · 声音 · 中/EN
function NavCluster({ onBack, onHome, onLang, bgmMuted, onToggleBgm }) {
  const ibtn = {
    width: 46, height: 46, borderRadius: '50%', background: '#fff',
    border: '3px solid #3a2818', cursor: 'pointer', boxShadow: '0 4px 0 #3a2818',
    display: 'grid', placeItems: 'center', fontSize: 20, color: '#3a2818', padding: 0,
  };
  return (
    <div data-navcluster="1" style={{ position: 'fixed', top: 14, right: 16, zIndex: 1500,
      display: 'flex', gap: 8, alignItems: 'center' }}>
      <button onClick={onBack} aria-label="上一页" title="返回上一页" style={ibtn}><ThickBackIcon/></button>
      <button onClick={onHome} aria-label="主页" title="返回主页" style={ibtn}>🏠</button>
      <button onClick={onToggleBgm} aria-label="声音" title="声音"
        style={{ ...ibtn, background: bgmMuted ? '#fff' : '#FFE08A' }}>{bgmMuted ? '🔇' : '🔊'}</button>
      <button onClick={onLang} aria-label="语言" title="中文 / English"
        style={{ ...ibtn, fontSize: 13, fontWeight: 900, fontFamily: 'var(--font-disp)' }}>
        中/EN
      </button>
    </div>
  );
}
window.NavCluster = NavCluster;
window.ThickBackIcon = ThickBackIcon;

function App() {
  const [screen, setScreen] = React.useState('town');
  const [lang, setLang] = React.useState('zh');
  const [bgmMuted, setBgmMuted] = React.useState(false);
  const [voiceOn, setVoiceOn] = React.useState(false);
  const [childName, setChildName] = React.useState('小朋友');
  const [profile, setProfile] = React.useState(null); // {age, mood, tier}
  const [showProfile, setShowProfile] = React.useState(true);
  const [streak, setStreak] = React.useState({ correct: 0, wrong: 0 });

  const [recognition, setRecognition] = React.useState({});
  const [garden, setGarden] = React.useState({});
  const [regulation, setRegulation] = React.useState({ tools: [] });
  const [diary, setDiary] = React.useState({});
  const [empathy, setEmpathy] = React.useState({});
  const [townOverlayOpen, setTownOverlayOpen] = React.useState(false);

  const t = { lang };
  const tier = profile?.tier || 1;
  const allowedStations = ['recognition','garden','regulation','diary','empathy','report'];

  const goto = (id) => {
    if (!allowedStations.includes(id)) return;
    setScreen(id);
  };
  const home = () => { setScreen('town'); setTownOverlayOpen(false); window.dispatchEvent(new CustomEvent('rr-home')); };
  const back = () => {
    try {
      const btns = [...document.querySelectorAll('button[aria-label]')].filter(b => {
        if (b.closest('[data-navcluster]')) return false;
        const al = b.getAttribute('aria-label') || '';
        if (!/返回|上一页|回目录|回转盘/.test(al)) return false;
        return b.offsetParent !== null;
      });
      if (btns.length) { btns[btns.length - 1].click(); return; }
    } catch (e) {}
    home();
  };
  const toggleBgm = () => { setBgmMuted(m => { const nm = !m; if (window.RR_bgm) window.RR_bgm.setMuted(nm); if (window.RR_tts) window.RR_tts.setMuted(nm); return nm; }); };
  const toggleLang = () => setLang(l => l === 'zh' ? 'en' : 'zh');

  useVoiceCommand({ enabled: voiceOn });
  React.useEffect(() => {
    const handler = (e) => { if (e.detail === 'home') home(); };
    window.addEventListener('voice-cmd', handler);
    return () => window.removeEventListener('voice-cmd', handler);
  }, []);

  const progress = {
    recognition: recognition.completed ? 'done' : null,
    garden: garden.completed ? 'done' : null,
    regulation: (regulation.tools?.length || 0) >= 1 ? 'done' : null,
    diary: diary.emotion ? 'done' : null,
    empathy: empathy.completed ? 'done' : null,
    report: null,
  };

  const print = () => window.print();

  // Home track is the BASE music — plays on 主页 and continues seamlessly into
  // 彩虹友邻会 / 云朵暖心站 / 星光音乐森林 first scenes. Deeper scenes push their
  // own track and pop back to this on exit.
  React.useEffect(() => {
    if (!showProfile && window.RR_bgm) window.RR_bgm.setBase('assets/bgm-home.mp3', 0.4);
  }, [showProfile]);

  // Global hover + click sound effects on interactive elements.
  React.useEffect(() => {
    const sfx = (freq, dur, type, vol) => {
      try {
        const ctx = window.__audio || (window.__audio = new (window.AudioContext||window.webkitAudioContext)());
        if (ctx.state === 'suspended') ctx.resume();
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = type || 'sine'; o.frequency.value = freq;
        o.connect(g); g.connect(ctx.destination);
        const t = ctx.currentTime;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol || 0.08, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.08));
        o.start(t); o.stop(t + (dur || 0.08) + 0.02);
      } catch (e) {}
    };
    const sel = 'button, a, [role="button"]';
    let lastHover = 0;
    const onOver = (e) => {
      const el = e.target.closest && e.target.closest(sel);
      if (!el) return;
      const now = performance.now(); if (now - lastHover < 70) return; lastHover = now;
      sfx(1250, 0.05, 'sine', 0.05);
    };
    const onClick = (e) => {
      const el = e.target.closest && e.target.closest(sel);
      if (!el) return;
      if (el.closest('[data-no-click-sfx]')) return; // diary emotion picks keep their own tone
      sfx(620, 0.09, 'triangle', 0.11);
    };
    document.addEventListener('pointerover', onOver, true);
    document.addEventListener('click', onClick, true);
    return () => { document.removeEventListener('pointerover', onOver, true); document.removeEventListener('click', onClick, true); };
  }, []);

  // If user reported a difficult mood at start, suggest regulation first
  React.useEffect(() => {
    if (profile?.mood && ['angry','sad','fear'].includes(profile.mood.id) && tier >= 3) {
      // Auto-suggest is in onboard message; here, set a soft flag
    }
  }, [profile, tier]);

  return (
    <div className="app-stage">
      {!showProfile && screen === 'town' && !townOverlayOpen && (
        <div style={{ position:'fixed', top:14, right:16, zIndex:1500, display:'flex', gap:8 }}>
          <button onClick={toggleBgm} aria-label="声音" title="声音"
            style={{ width:46, height:46, borderRadius:'50%', background: bgmMuted ? '#fff' : '#FFE08A',
              border:'3px solid #3a2818', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
              display:'grid', placeItems:'center', fontSize:20, padding:0 }}>{bgmMuted ? '🔇' : '🔊'}</button>
          <button onClick={toggleLang} aria-label="语言" title="中文 / English"
            style={{ width:46, height:46, borderRadius:'50%', background:'#fff',
              border:'3px solid #3a2818', cursor:'pointer', boxShadow:'0 4px 0 #3a2818',
              display:'grid', placeItems:'center', fontSize:13, fontWeight:900,
              fontFamily:'var(--font-disp)', color:'#3a2818', padding:0 }}>中/EN</button>
        </div>
      )}
      {!showProfile && (screen !== 'town' || townOverlayOpen) && (
        <NavCluster
          onBack={back}
          onHome={home}
          onLang={toggleLang}
          bgmMuted={bgmMuted}
          onToggleBgm={toggleBgm}/>
      )}

      {screen === 'town' && (
        <TownMap t={t} onGoto={goto} progress={progress} allowed={allowedStations} childName={childName} profile={profile}
          onOverlayChange={setTownOverlayOpen}/>
      )}

      {screen === 'recognition' && (
        <RecognitionScreen t={t} tier={tier}
          onComplete={(r) => setRecognition({ completed: true, ...r })}
          onCapture={(em) => setRecognition(r => ({ ...r, mirroredEmotion: em }))}
          onHome={home}/>
      )}
      {screen === 'garden' && <GardenScreen t={t} onComplete={(r) => setGarden({ completed: true, ...r })}/>}
      {screen === 'regulation' && (
        <RegulationScreen t={t}
          onComplete={(r) => setRegulation(s => ({ ...s, tools: Array.from(new Set([...(s.tools||[]), r.tool])), last: r }))}/>
      )}
      {screen === 'diary' && <DiaryScreen t={t} onSave={(d) => { setDiary(d); home(); }}/>}
      {screen === 'empathy' && <EmpathyScreen t={t} onComplete={(r) => setEmpathy({ completed: true, ...r })}/>}
      {screen === 'report' && (
        <ReportScreen t={t} state={{ childName, recognition, garden, regulation, diary, empathy, profile }} onPrint={print}/>
      )}

      {showProfile && (
        <ProfileScreen t={t} lang={lang} onLang={() => setLang(l => l === 'zh' ? 'en' : 'zh')}
          onDone={(p) => { setChildName(p.childName); setProfile(p); setShowProfile(false);
            if (window.RR_resetSession) window.RR_resetSession(p.childName, p);
            // route to a soothing game if the child opted in for it
            if (p.soothe) { setScreen('regulation'); }
          }}/>
      )}

      <TweaksUI t={t}/>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App/>);
