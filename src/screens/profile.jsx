// 幼儿学习档案 - Profile onboarding
// Step 1: name, Step 2: age group → tier, Step 3: current mood

function ProfileScreen({ t, lang, onLang, onDone }) {
  const [step, setStep] = React.useState(0);
  const [name, setName] = React.useState('小朋友');
  const [age, setAge] = React.useState(null); // age object
  const [mood, setMood] = React.useState(null); // mood object

  const next = () => setStep((s) => s + 1);
  const finish = (soothe) => onDone({ childName: name, age, mood, tier: age.tier, soothe: !!soothe });
  const DIFFICULT = ['annoyed','sad','angry','fear','nervous'];
  const [askSoothe, setAskSoothe] = React.useState(false);

  return (
    <div className="modal-back" style={{
      background: 'linear-gradient(180deg, #FFE9B0 0%, #FFD98A 40%, #FFE8C4 70%, #C5E4A8 100%)'
    }}>
      <div className="card pop-in" style={{ padding: 28, maxWidth: 620, textAlign: 'center', position: 'relative', background: 'rgba(255,251,242,.96)', fontFamily: "system-ui" }}>
        <button className="btn icon" style={{ position: 'absolute', top: 14, right: 14 }} onClick={onLang}>
          {lang === 'zh' ? '中/EN' : 'EN/中'}
        </button>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 4 }}>
          {[0, 1, 2].map((i) =>
          <div key={i} style={{
            width: 30, height: 6, borderRadius: 3,
            background: step >= i ? 'var(--sun)' : 'var(--line)'
          }} />
          )}
        </div>

        {step === 0 &&
        <>
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: 4, height: 200 }}>
              <img src={RES("assets/profile-trio.png")} alt="动物伙伴"
            style={{ maxHeight: 200, maxWidth: '100%', objectFit: 'contain', animation: 'bob 3s ease-in-out infinite' }} />
            </div>
            <div className="h1" style={{ marginTop: 8 }}>☁️ 彩虹心情小镇 ☁️</div>
            <div className="tx-en" style={{ fontSize: 14 }}>Rainbow Feelings Town</div>
            <div style={{ marginTop: 18, fontSize: 22, fontFamily: "\"PingFang SC\"" }}>
              {lang === 'zh' ? '你好呀！请问你叫什么名字？' : "Hi! What's your name?"}
            </div>
            <input type="text" defaultValue={name} onChange={(e) => setName(e.target.value || '小朋友')}
          style={{ marginTop: 16, padding: '12px 18px', fontSize: 18, border: '2px solid var(--line)',
            borderRadius: 999, fontFamily: 'var(--font-disp)', textAlign: 'center',
            background: 'var(--bg-paper)', width: '80%', outline: 'none' }} />
            <div style={{ marginTop: 16 }}>
              <button className="btn primary lg" onClick={next}>{lang === 'zh' ? '下一步 ▶' : 'Next ▶'}</button>
            </div>
          </>
        }

        {step === 1 &&
        <>
            <div className="h1" style={{ marginTop: 16 }}>{lang === 'zh' ? `${name}，你几岁啦？` : `How old are you, ${name}?`}</div>
            <div className="tx-en" style={{ fontSize: 13, marginTop: 4 }}>
              {lang === 'zh' ? '我们会按你的年龄准备适合的小任务' : "We'll match tasks to your age"}
            </div>
            <div className="row" style={{ flexWrap: 'wrap', gap: 14, justifyContent: 'center', marginTop: 18 }}>
              {AGE_GROUPS.map((a) => {
              const tier = TIERS[a.tier];
              const sel = age?.id === a.id;
              return (
                <button key={a.id} className={`animal-card ${sel ? 'selected' : ''}`}
                onClick={() => setAge(a)} style={{ width: 150, padding: 14 }}>
                    <div style={{ fontSize: 36 }}>{tier.emoji}</div>
                    <div className="name" style={{ marginTop: 6, fontSize: "24px" }}>{lang === 'zh' ? a.zh : a.en}</div>
                  </button>);

            })}
            </div>
            <div className="row" style={{ marginTop: 18, justifyContent: 'center', gap: 8 }}>
              <button className="btn ghost" onClick={() => setStep(0)}>{lang === 'zh' ? '◀ 上一步' : '◀ Back'}</button>
              <button className="btn primary lg" disabled={!age} onClick={next} style={{ opacity: age ? 1 : .4 }}>
                {lang === 'zh' ? '下一步 ▶' : 'Next ▶'}
              </button>
            </div>
          </>
        }

        {step === 2 &&
        <>
            <div className="h1" style={{ marginTop: 16 }}>
              {lang === 'zh' ? '现在的心情怎么样？' : 'How do you feel right now?'}
            </div>
            <div className="tx-en" style={{ fontSize: 13, marginTop: 4 }}>
              {lang === 'zh' ? '不管哪种感觉都很好，告诉我们就行' : 'All feelings are okay, just tell us'}
            </div>
            <div className="row" style={{ flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginTop: 18 }}>
              {MOOD_OPTIONS.map((m) => {
              const sel = mood?.id === m.id;
              return (
                <button key={m.id} className={`animal-card ${sel ? 'selected' : ''}`}
                onClick={() => setMood(m)} style={{ width: 110, padding: 12 }}>
                    <div style={{ fontSize: 36 }}>{m.icon}</div>
                    <div className="name" style={{ fontSize: 14 }}>{lang === 'zh' ? m.zh : m.en}</div>
                  </button>);

            })}
            </div>
            {mood && (mood.id === 'angry' || mood.id === 'sad' || mood.id === 'fear') && false &&
          <div className="panel pop-in" style={{ marginTop: 14, background: '#FFF6E6', textAlign: 'left' }}>
                <div style={{ fontSize: 14 }}>
                  {lang === 'zh' ?
              `🌸 谢谢告诉我们～小镇会先带你去做一个让自己舒服一些的小游戏。` :
              `🌸 Thanks for sharing — we'll start with something gentle.`}
                </div>
              </div>
          }
            <div className="row" style={{ marginTop: 18, justifyContent: 'center', gap: 8 }}>
              <button className="btn ghost" onClick={() => setStep(1)}>{lang === 'zh' ? '◀ 上一步' : '◀ Back'}</button>
              <button className="btn primary lg" disabled={!mood} onClick={() => { if (DIFFICULT.includes(mood.id)) setAskSoothe(true); else finish(false); }} style={{ opacity: mood ? 1 : .4 }}>
                🚪 {lang === 'zh' ? '走进小镇' : 'Enter Town'}
              </button>
            </div>
            {askSoothe && (
              <div style={{ position:'fixed', inset:0, zIndex:120, background:'rgba(40,28,12,.5)',
                display:'grid', placeItems:'center', padding:'4vw' }}>
                <div style={{ position:'relative', background:'#FFFBF2', border:'4px solid #FFD24D', borderRadius:24,
                  padding:'28px 30px', maxWidth:420, textAlign:'center', boxShadow:'0 12px 36px rgba(0,0,0,.4)',
                  fontFamily:'var(--font-disp)' }}>
                  <div style={{ fontSize:40 }}>🌸</div>
                  <div style={{ fontWeight:800, fontSize:19, color:'#7A4F0F', margin:'12px 6px', lineHeight:1.6 }}>
                    谢谢告诉我们～需不需要先做一个让自己舒服一些的小游戏？
                  </div>
                  <div style={{ display:'flex', gap:12, justifyContent:'center', marginTop:14, flexWrap:'wrap' }}>
                    <button onClick={() => finish(true)}
                      style={{ padding:'12px 28px', background:'#7FC97A', color:'#fff', border:'3px solid #3a2818',
                        borderRadius:14, boxShadow:'0 4px 0 #4a8a4a', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
                      好的
                    </button>
                    <button onClick={() => finish(false)}
                      style={{ padding:'12px 28px', background:'#fff', color:'#7A4F0F', border:'3px solid #3a2818',
                        borderRadius:14, boxShadow:'0 4px 0 #C9881C', fontFamily:'var(--font-disp)', fontWeight:800, fontSize:18, cursor:'pointer' }}>
                      不用了
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        }
      </div>
    </div>);

}

Object.assign(window, { ProfileScreen });