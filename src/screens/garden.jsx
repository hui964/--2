// 情绪触发花园 - Emotion Trigger Garden
// Match scenario → emotion. Plant a flower for each correct match.

function GardenScreen({ t, onComplete }) {
  const [idx, setIdx] = React.useState(0);
  const [picked, setPicked] = React.useState(null);
  const [planted, setPlanted] = React.useState([]); // {emotion, x, y}
  const cur = SCENARIOS[idx];
  const correct = picked === cur.emotion;

  const advance = () => {
    if (correct) {
      setPlanted(p => [...p, { emotion: cur.emotion, x: 8 + Math.random() * 84, y: 60 + Math.random() * 30 }]);
    }
    if (idx + 1 >= SCENARIOS.length) {
      onComplete && onComplete({ planted: planted.length + (correct ? 1 : 0), total: SCENARIOS.length });
    } else {
      setIdx(i => i + 1);
      setPicked(null);
    }
  };

  React.useEffect(() => {
    const handler = (e) => { if (e.detail === 'next' && picked) advance(); };
    window.addEventListener('voice-cmd', handler);
    return () => window.removeEventListener('voice-cmd', handler);
  });

  return (
    <div style={{ padding: 80, height:'100%', overflowY:'auto', position:'relative' }} className="scroll">
      <div className="col" style={{ alignItems:'center', gap: 18, maxWidth: 760, margin:'0 auto' }}>
        <div className="h2">🌷 {t.lang === 'zh' ? '情绪触发花园' : 'Trigger Garden'}</div>
        <div className="tx-en">
          {t.lang === 'zh'
            ? '什么事情让我们有这种感觉？答对一题就开一朵花！'
            : 'What feeling does this bring? Each match grows a flower!'}
        </div>

        <div className="row" style={{ gap: 12 }}>
          <div className="chip">{t.lang === 'zh' ? `${idx+1}/${SCENARIOS.length}` : `${idx+1}/${SCENARIOS.length}`}</div>
          <div className="chip glow">🌼 {planted.length}</div>
        </div>

        <div className="card" style={{ padding: 22, width: '100%', textAlign:'center' }}>
          <div style={{ fontSize: 60, marginBottom: 8 }}>{cur.icon}</div>
          <div className="h2" style={{ marginBottom: 4 }}>
            {t.lang === 'zh' ? cur.zh : cur.en}
          </div>
          <div className="tx-en" style={{ fontSize: 13 }}>
            {t.lang === 'zh' ? cur.en : cur.zh}
          </div>
        </div>

        <div className="row" style={{ flexWrap:'wrap', gap: 10, justifyContent:'center' }}>
          {EMOTION_LIST.map(em => {
            const isPicked = picked === em;
            const isCorrect = picked && em === cur.emotion;
            const isWrong = isPicked && em !== cur.emotion;
            return (
              <button key={em}
                onClick={() => { if (!picked) setPicked(em); }}
                className="animal-card"
                style={{
                  width: 110,
                  background: isWrong ? '#FFD8D0' : isCorrect ? '#D4F0C5' : 'var(--bg-paper)',
                  borderColor: isWrong ? '#E87B5B' : isCorrect ? '#7DBE6C' : 'var(--line)',
                  opacity: picked && !isPicked && !isCorrect ? .4 : 1,
                }}>
                <Animal id={animalByEmotion(em).id} size={70} mood={em} expression={em}/>
                <div className="name" style={{ fontSize: 14 }}>
                  {t.lang === 'zh' ? ANIMALS[animalByEmotion(em).id].label_zh : ANIMALS[animalByEmotion(em).id].label_en}
                </div>
              </button>
            );
          })}
        </div>

        {picked && (
          <div className="panel pop-in" style={{ width: '100%' }}>
            <div className="h3" style={{ color: correct ? '#5A9F58' : '#E87B5B' }}>
              {correct
                ? (t.lang === 'zh' ? '🌸 开了一朵花！' : '🌸 A flower bloomed!')
                : (t.lang === 'zh' ? '🤍 也许是这种感觉～再想想？' : '🤍 Maybe a different feeling?')}
            </div>
            <div style={{ fontSize: 14, color:'var(--ink-soft)', marginTop: 6 }}>
              {t.lang === 'zh'
                ? `这个故事最常让小朋友感到 ${ANIMALS[animalByEmotion(cur.emotion).id].label_zh}。`
                : `Children most often feel ${ANIMALS[animalByEmotion(cur.emotion).id].label_en} here.`}
            </div>
            <button className="btn primary" style={{ marginTop: 12 }} onClick={advance}>
              {idx+1 >= SCENARIOS.length
                ? (t.lang === 'zh' ? '完成 ✓' : 'Done ✓')
                : (t.lang === 'zh' ? '下一题 ▶' : 'Next ▶')}
            </button>
          </div>
        )}
      </div>

      {/* Planted flowers floating */}
      {planted.map((p, i) => (
        <div key={i} className="pop-in" style={{
          position:'absolute', left:`${p.x}%`, top:`${p.y}%`, pointerEvents:'none', zIndex: 1,
        }}>
          <svg width="44" height="44" viewBox="0 0 36 36">
            <circle cx="18" cy="10" r="5" fill={EMOTION_COLOR[p.emotion].color}/>
            <circle cx="10" cy="18" r="5" fill={EMOTION_COLOR[p.emotion].color}/>
            <circle cx="26" cy="18" r="5" fill={EMOTION_COLOR[p.emotion].color}/>
            <circle cx="14" cy="26" r="5" fill={EMOTION_COLOR[p.emotion].color}/>
            <circle cx="22" cy="26" r="5" fill={EMOTION_COLOR[p.emotion].color}/>
            <circle cx="18" cy="18" r="4" fill="#FFD24D"/>
          </svg>
        </div>
      ))}
    </div>
  );
}

Object.assign(window, { GardenScreen });
