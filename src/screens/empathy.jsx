// 共情树洞 - Empathy Tree Hollow
// Multiple-choice scenarios about helping a friend

function EmpathyScreen({ t, onComplete }) {
  const [idx, setIdx] = React.useState(0);
  const [picks, setPicks] = React.useState({}); // qid -> [optionIdx]
  const [feedback, setFeedback] = React.useState(null);

  const cur = EMPATHY[idx];
  const myPicks = picks[cur.id] || [];

  const choose = (i) => {
    if (myPicks.includes(i)) return;
    const np = { ...picks, [cur.id]: [...myPicks, i] };
    setPicks(np);
    setFeedback(cur.options[i]);
  };

  const advance = () => {
    setFeedback(null);
    if (idx + 1 >= EMPATHY.length) {
      // count good picks
      let good = 0;
      EMPATHY.forEach(q => {
        const ps = picks[q.id] || [];
        if (ps.some(p => q.options[p].good)) good++;
      });
      onComplete && onComplete({ good, total: EMPATHY.length, picks });
    } else {
      setIdx(i => i + 1);
    }
  };

  React.useEffect(() => {
    const handler = (e) => { if (e.detail === 'next' && (myPicks.length >= 1)) advance(); };
    window.addEventListener('voice-cmd', handler);
    return () => window.removeEventListener('voice-cmd', handler);
  });

  return (
    <div className="col scroll" style={{ padding: 80, height:'100%', overflowY:'auto', alignItems:'center', gap: 18 }}>
      <div className="h2">🌳 {t.lang === 'zh' ? '共情树洞' : 'Empathy Tree'}</div>
      <div className="tx-en">{t.lang === 'zh' ? '朋友难过的时候，你能做什么？' : 'When a friend is down, what can you do?'}</div>

      <div className="row" style={{ gap: 12 }}>
        <div className="chip">{`${idx+1}/${EMPATHY.length}`}</div>
      </div>

      <div className="card" style={{ padding: 22, width: '100%', maxWidth: 640 }}>
        <div className="row" style={{ gap: 16, alignItems:'flex-start' }}>
          <div className="bob-rot">
            <Animal id={cur.actor} size={130} mood={cur.actorMood} expression={cur.actorMood}/>
          </div>
          <div className="grow">
            <div className="bubble" style={{ marginTop: 14 }}>
              {t.lang === 'zh' ? cur.zh : cur.en}
            </div>
          </div>
        </div>

        <div className="col" style={{ marginTop: 18, gap: 8 }}>
          {cur.options.map((o, i) => {
            const picked = myPicks.includes(i);
            const isFB = feedback && o === feedback;
            return (
              <button key={i}
                onClick={() => choose(i)}
                className="panel"
                style={{
                  padding: 14, textAlign:'left', cursor: 'pointer',
                  background: picked ? (o.good ? '#D4F0C5' : '#FFD8D0') : 'var(--bg-paper)',
                  borderColor: picked ? (o.good ? '#7DBE6C' : '#E87B5B') : 'var(--line)',
                  display:'flex', justifyContent:'space-between', alignItems:'center', gap: 10,
                  fontSize: 15, fontWeight: 600,
                }}>
                <span>{t.lang === 'zh' ? o.zh : o.en}</span>
                {picked && (o.good ? '💚' : '🤍')}
              </button>
            );
          })}
        </div>

        {feedback && (
          <div className="panel pop-in" style={{ marginTop: 12, background: feedback.good ? '#EFF8E5' : '#FFF0EC' }}>
            <div className="h3" style={{ color: feedback.good ? '#5A9F58' : '#E87B5B' }}>
              {feedback.good
                ? (t.lang === 'zh' ? '🌟 真是个温柔的朋友！' : '🌟 Such a kind friend!')
                : (t.lang === 'zh' ? '🌱 试试别的办法看看？' : '🌱 Try a kinder one?')}
            </div>
            <div style={{ fontSize: 14, color:'var(--ink-soft)', marginTop: 4 }}>
              {feedback.hint}
            </div>
            <div className="row" style={{ marginTop: 10, gap: 8 }}>
              <button className="btn primary" onClick={advance}>
                {idx + 1 >= EMPATHY.length
                  ? (t.lang === 'zh' ? '完成 ✓' : 'Done ✓')
                  : (t.lang === 'zh' ? '下一题 ▶' : 'Next ▶')}
              </button>
              {!feedback.good && (
                <button className="btn ghost" onClick={() => setFeedback(null)}>
                  {t.lang === 'zh' ? '再选一个' : 'Pick another'}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

Object.assign(window, { EmpathyScreen });
