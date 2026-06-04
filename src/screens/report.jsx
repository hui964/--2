// 彩虹心情纪念册 - 幼儿情绪成长画像报告
// 真实数据驱动：rr-activity / tricks-log / tricks-fav / wheel-log / body-doodles
//   / mirror-photos / rr-profile + app state(diary)
// 24 种情绪：12 常见(动物房间) + 12 复杂(情绪转盘)

// ── 12 常见情绪（彩虹友邻会动物房间）
const RPT_BASIC = {
  happy:     { zh:'高兴', emoji:'😄', color:'#FFD24D' },
  sad:       { zh:'难过', emoji:'😢', color:'#5B9BD5' },
  angry:     { zh:'生气', emoji:'😠', color:'#E85A5A' },
  fear:      { zh:'害怕', emoji:'😨', color:'#9D7AD9' },
  surprise:  { zh:'惊讶', emoji:'😲', color:'#FF8AB8' },
  grievance: { zh:'委屈', emoji:'🥺', color:'#D8B4D8' },
  nervous:   { zh:'紧张', emoji:'😰', color:'#FFA56B' },
  pride:     { zh:'骄傲', emoji:'😎', color:'#FFC34D' },
  lonely:    { zh:'孤单', emoji:'🥲', color:'#88A8C8' },
  shy:       { zh:'害羞', emoji:'🙈', color:'#FFB6E1' },
  disappoint:{ zh:'失望', emoji:'😞', color:'#A89BB8' },
  calm:      { zh:'平静', emoji:'😌', color:'#7FC97A' },
};
// ── 12 复杂情绪（情绪转盘）
const RPT_COMPLEX = {
  admire:'羡慕', expect:'期待', bored:'无聊', reassured:'放心', regret:'后悔',
  embarrassed:'不好意思', secure:'安心', irritated:'烦躁', lost:'失落', moved:'感动',
  anxious:'着急', jealous:'嫉妒', awkward:'尴尬', worried:'担心', satisfied:'满足',
};
const RPT_COMPLEX_EMOJI = {
  admire:'😍', expect:'🤩', bored:'😑', reassured:'😌', regret:'😔',
  embarrassed:'😳', secure:'🥰', irritated:'😤', lost:'😞', moved:'🥹',
  anxious:'😣', jealous:'😒', awkward:'😬', worried:'😟', satisfied:'😊',
};
const RPT_BASIC_IDS = Object.keys(RPT_BASIC);
const RPT_COMPLEX_IDS = Object.keys(RPT_COMPLEX);

// 动物 → 帮助行为
const RPT_HELP = {
  fox:      { zh:'小狐狸', emo:'高兴', act:'我们一起去音乐会吧！' },
  bear:     { zh:'小熊',   emo:'难过', act:'我陪你一起找乐谱吧。' },
  lion:     { zh:'小狮子', emo:'生气', act:'我陪你一起想办法修好它。' },
  rabbit:   { zh:'小兔子', emo:'害怕', act:'别怕，我陪着你，我们一起看看。' },
  hog:      { zh:'小刺猬', emo:'惊讶', act:'哇，恭喜你！你真的很棒！' },
  squirrel: { zh:'小松鼠', emo:'委屈', act:'我相信你，我们一起跟大家解释。' },
  owl:      { zh:'猫头鹰', emo:'紧张', act:'别紧张，慢慢来，你一定可以的！' },
  peacock:  { zh:'小孔雀', emo:'骄傲', act:'你练习了这么久，真的很棒！' },
  dog:      { zh:'小狗',   emo:'孤单', act:'我来陪陪你吧，我们一起玩！' },
  cat:      { zh:'小猫',   emo:'害羞', act:'慢慢来，我会一直陪着你听～' },
  penguin:  { zh:'小企鹅', emo:'失望', act:'没练好没关系，慢慢来，我陪你一起。' },
  turtle:   { zh:'小乌龟', emo:'平静', act:'我也来陪你静静地坐一会儿吧～' },
};
const RPT_COMFORT = {
  hug:'抱抱我', listen:'听我说', play:'和我玩', quiet:'安静一下', cheer:'给我鼓励',
  breathe:'一起深呼吸', hold:'牵牵我的手', company:'陪我坐一坐', story:'给我讲故事', other:'其他',
};
const RPT_TIER = { 1:'3–4 岁', 2:'4–5 岁', 3:'5–6 岁' };
function rptRead(k){ try { return JSON.parse(localStorage.getItem(k)||'[]'); } catch(e){ return []; } }

// ════════ 小组件 ════════
function DimCard({ icon, title, subtitle, color, score, max, children }){
  const pct = max ? Math.round(Math.min(1, score/max)*100) : (score>0?100:0);
  return (
    <div className="report-card rpt-card" style={{ width:'100%', maxWidth:840, borderColor:color }}>
      <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:subtitle?4:10 }}>
        <div style={{ width:48, height:48, borderRadius:16, background:color+'22',
          display:'grid', placeItems:'center', fontSize:27, flexShrink:0 }}>{icon}</div>
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ fontFamily:'var(--font-disp)', fontWeight:900, fontSize:19, color:'#5a3818' }}>{title}</div>
          <div style={{ height:9, background:'#eee5d0', borderRadius:6, overflow:'hidden', marginTop:5 }}>
            <div style={{ width:pct+'%', height:'100%', background:color, transition:'width .5s' }}/>
          </div>
        </div>
        <div style={{ fontFamily:'var(--font-disp)', fontWeight:900, fontSize:26, color:color, flexShrink:0 }}>
          {score}{max ? <span style={{ fontSize:14, color:'#9a8a6a' }}>/{max}</span> : ''}
        </div>
      </div>
      {subtitle && <div style={{ fontFamily:'var(--font-hand)', color:'#7a6a4a', fontSize:14, lineHeight:1.6, margin:'2px 0 12px' }}>{subtitle}</div>}
      {children}
    </div>
  );
}
function Chip({ children, tone, dim }){
  return (
    <span style={{ display:'inline-flex', alignItems:'center', gap:5, padding:'5px 12px',
      background: dim?'#f1ece0':(tone||'#FFD24D')+'26', border:'2px solid '+(dim?'#d8cdb6':(tone||'#C9881C')),
      borderRadius:999, fontFamily:'var(--font-disp)', fontWeight:700, fontSize:14,
      color: dim?'#b3a99a':'#5a3818', opacity: dim?0.7:1 }}>
      {children}
    </span>
  );
}
function SectionLabel({ children }){
  return <div style={{ fontFamily:'var(--font-disp)', fontWeight:800, fontSize:13, color:'#5a3818', marginBottom:6, marginTop:2 }}>{children}</div>;
}

function ReportScreen({ t, state, onPrint }){
  const { childName, garden, regulation, diary, empathy, profile } = state;

  React.useEffect(()=>{
    if (window.RR_bgm) window.RR_bgm.push('assets/bgm-report.mp3', 0.3);
    return ()=>{ if (window.RR_bgm) window.RR_bgm.pop(); };
  }, []);

  // ── 数据汇总
  const activity = rptRead('rr-activity');
  const tricks   = rptRead('tricks-log');
  const favs     = rptRead('tricks-fav');
  const wheel    = rptRead('wheel-log');
  const bodyDoodles = rptRead('body-doodles');
  const gardenPhotos = rptRead('garden-photos');
  const musicPhotos = rptRead('music-photos');
  const mirrorPhotos = rptRead('mirror-photos');
  const prof = (()=>{ try { return JSON.parse(localStorage.getItem('rr-profile')||'null'); } catch(e){ return null; } })();
  const byCat = (c)=>activity.filter(a=>a.category===c);

  const name = childName || prof?.childName || '小朋友';
  const tier = profile?.tier || prof?.tier || 1;
  const ageLabel = (profile?.age && (profile.age.zh||profile.age)) || prof?.age || RPT_TIER[tier];
  const startMood = profile?.mood || prof?.mood || null;

  // ── reportData（真实互动数据）
  const recHome = byCat('recognize');
  const helpedAnimals = [...new Set(recHome.map(a=>a.animal).filter(Boolean))];   // 帮助过的动物
  const exploredBasic = [...new Set(recHome.map(a=>a.emotion).filter(b=>RPT_BASIC[b]))];
  const wheelSaved = wheel.filter(w=>w.when || w.doodle);                          // 真正保存过的转盘记录
  const exploredComplex = [...new Set(wheelSaved.map(w=>w.id).filter(id=>RPT_COMPLEX[id]))];
  const wheelBasic = [...new Set(wheelSaved.map(w=>w.id).filter(id=>RPT_BASIC[id]))];
  const exploredBasicAll = [...new Set([...exploredBasic, ...wheelBasic, ...bodyDoodles.map(d=>d.id).filter(id=>RPT_BASIC[id])])];
  const exploredAll = [...exploredBasicAll, ...exploredComplex];

  // 理解原因：保存了"什么时候会"或身体线索图
  const reasonRecords = [
    ...wheelSaved.filter(w=>w.when).map(w=>({ id:w.id, name:w.name, when:w.when })),
    ...bodyDoodles.filter(d=>d.when).map(d=>({ id:d.id, name:d.emotion, when:d.when })),
  ];
  const bodyMaps = [...wheel.filter(w=>w.doodle).map(w=>({ name:w.name, url:w.doodle })),
                    ...bodyDoodles.filter(d=>d.url).map(d=>({ name:d.emotion, url:d.url }))];

  // 命名情绪：所有真正接触并保存过名字的情绪
  const diaryEmos = (diary?.emotions||[]);
  const namedSet = [...new Set([
    ...exploredBasicAll.map(id=>RPT_BASIC[id].zh),
    ...exploredComplex.map(id=>RPT_COMPLEX[id]),
    ...diaryEmos.map(id=>(RPT_BASIC[id]||{}).zh || RPT_COMPLEX[id] || id),
  ])];

  // 表达情绪：彩虹留言亭
  const expressDrawings = [];
  if (diary?.drawingURL) expressDrawings.push({ url:diary.drawingURL, tag:'心情画' });
  const comforts = (diary?.comfort||[]).map(id=>RPT_COMFORT[id]||id);
  const expressionRecords = diaryEmos.length + (diary?.transcript?1:0) + expressDrawings.length;

  // 调节情绪：云朵暖心站
  const breathCount = byCat('regulate').length;
  const tricksUsed = [...new Set(tricks.map(tk=>tk.cardName).filter(Boolean))];
  const tricksDone = tricks.filter(tk=>tk.completed).length;
  const favNames = [...new Set(favs.map(f=>f.cardName).filter(Boolean))];
  const customTips = [...new Set(rptRead('tricks-custom').map(c=>c.text).filter(Boolean))];
  const turtleWatched = (()=>{ try { return localStorage.getItem('turtle-method-done')==='1'; } catch(e){ return false; } })();
  const calmingMethods = [...new Set([
    ...(breathCount>0?['云朵深呼吸']:[]),
    ...(turtleWatched?['乌龟情绪管理法']:[]),
    ...tricksUsed,
    ...customTips,
  ])];

  // 星光音乐森林：艺术疗愈
  const instruments = [...new Set(byCat('music').map(a=>a.instrumentZh).filter(Boolean))];
  const gardenActs = byCat('garden');
  const planted = gardenActs.filter(a=>a.action==='plant');
  const plantedFlowers = planted.map(a=>a.flower).filter(Boolean);
  const plantedCount = planted.length + (garden?.planted||0);
  const gardenExprs = [...new Set(gardenActs.filter(a=>a.action==='expression').map(a=>a.expressionZh).filter(Boolean))];

  // ── 六大能力得分
  const dims = {
    recognize: exploredBasicAll.length,
    understand: reasonRecords.length + bodyMaps.length,
    name: namedSet.length,
    express: expressionRecords,
    regulate: calmingMethods.length + favNames.length,
    empathy: helpedAnimals.length,
  };
  const dimZh = { recognize:'认识情绪', understand:'理解情绪', name:'命名情绪', express:'表达情绪', regulate:'调节情绪', empathy:'共情能力' };

  // ── 顶部总览
  const overview = [
    { n:(exploredAll.length+'/27'), l:'已探索情绪', c:'#FFB347', icon:'🌈' },
    { n:reasonRecords.length, l:'已理解原因', c:'#88D0B0', icon:'🌱' },
    { n:namedSet.length, l:'已命名情绪', c:'#FF8AB8', icon:'🏷️' },
    { n:expressionRecords, l:'已表达心情', c:'#7FC97A', icon:'🎨' },
    { n:calmingMethods.length, l:'调节方法', c:'#B89FE5', icon:'🌬️' },
  ];

  // ── 场馆参与
  const venues = [
    { zh:'🏘️ 彩虹友邻会', detail: helpedAnimals.length>0 ? ('探索了 '+helpedAnimals.length+' 位小动物') : '还没去拜访' },
    { zh:'📖 心情博物馆', detail: reasonRecords.length+exploredComplex.length>0 ? ('深入学习了 '+reasonRecords.length+' 条情绪 · 认识 '+exploredComplex.length+' 个新情绪词') : '还没去翻书' },
    { zh:'💌 彩虹留言亭', detail: expressionRecords>0 ? ('保存了 '+diaryEmos.length+' 种心情 · '+expressDrawings.length+' 幅画 · '+(diary?.transcript?'1 段故事':'0 段故事')) : '还没去写日记' },
    { zh:'☁️ 云朵暖心站', detail: calmingMethods.length>0 ? ('学习了 '+calmingMethods.length+' 种调节方法') : '还没去练习' },
    { zh:'🎵 星光音乐森林', detail: (instruments.length+plantedCount)>0 ? ('演奏 '+instruments.length+' 种乐器 · 种下 '+plantedCount+' 朵花') : '还没去玩' },
  ];

  // ════════ 个性化建议 ════════
  const weak = Object.entries(dims).filter(([,v])=>v===0).map(([k])=>k);
  const strong = Object.entries(dims).filter(([,v])=>v>=2).map(([k])=>k);
  const parentAdvice = [];
  const teacherAdvice = [];

  if (strong.length){
    parentAdvice.push(`今天 Ta 在「${strong.slice(0,3).map(k=>dimZh[k]).join('、')}」上特别投入。可以用具体的话肯定 Ta，比如"我看到你认真地认识了好几种心情，真棒"。`);
    teacherAdvice.push(`该幼儿在「${strong.slice(0,3).map(k=>dimZh[k]).join('、')}」维度参与度高，可邀请其在小组中分享，发挥示范作用。`);
  }
  if (diaryEmos.length){
    const zhs2 = diaryEmos.map(id=>(RPT_BASIC[id]||{}).zh||RPT_COMPLEX[id]||id);
    const first = zhs2[0]||'';
    parentAdvice.push(`Ta 记录下今天的心情是${zhs2.map(z=>`「${z}」`).join('')}。回家后可以轻声问一句"今天你有'${first}'的感觉，后来怎么样啦？"，帮 Ta 回顾与表达。`);
  } else if (startMood){
    const m = startMood.zh||startMood.id;
    parentAdvice.push(`Ta 进入小镇时的心情是「${m}」。回家后可以轻声问一句"今天那个'${m}'的感觉，后来怎么样啦？"，帮 Ta 回顾与表达。`);
  }
  if (diaryEmos.length){
    const zhs = diaryEmos.map(id=>(RPT_BASIC[id]||{}).zh||RPT_COMPLEX[id]||id);
    parentAdvice.push(`Ta 在日记里记下了 ${zhs.join('、')}${diary?.transcript?`，还说："${diary.transcript}"`:''}。请先接纳这些情绪，再一起聊聊原因，不急着评判对错。`);
  }
  if (comforts.length){
    parentAdvice.push(`Ta 希望被陪伴的方式是：${comforts.join('、')}。${comforts.includes('听我说')?`可以每天留一段固定的"专心听 Ta 说话"时间。`:''}${comforts.includes('一起深呼吸')?`可以和 Ta 一起建立睡前深呼吸的小仪式。`:''}`);
    teacherAdvice.push(`该幼儿表达的被安抚偏好为「${comforts.join('、')}」，可据此调整课堂安抚策略。`);
  }
  if (helpedAnimals.length){
    parentAdvice.push(`Ta 今天帮助了 ${helpedAnimals.map(a=>RPT_HELP[a]?.zh).filter(Boolean).join('、')}。共情是慢慢长出来的，可以多问 Ta"如果是你，你希望别人怎么帮你呀？"`);
  }
  const weakSug = {
    recognize:{ p:'和 Ta 玩"猜表情"游戏，对着镜子做不同表情让 Ta 命名。', t:'增加表情卡片配对、情绪绘本共读，强化基础情绪识别。' },
    understand:{ p:'读绘本时停下来问"小熊为什么难过呀？"，帮 Ta 把"事情"和"情绪"连起来。', t:'设计"情境—情绪"配对游戏，引导理解情绪的触发原因。' },
    name:{ p:'日常多用情绪词："你看起来有点失望"，帮 Ta 积累情绪词汇。', t:'晨间圈用"今天我感觉……"句式，扩展幼儿情绪词库。' },
    express:{ p:'鼓励 Ta 用画画、说话、身体动作表达感受，不强求"用对词"。', t:'提供绘画角、情绪日记、贴纸等多通道表达机会。' },
    regulate:{ p:'平静时先和 Ta 玩熟"云朵深呼吸"，生气时才用得上。', t:'设固定"冷静角"，示范深呼吸、握紧放松等可操作方法。' },
    empathy:{ p:'看到家人有情绪时，引导 Ta"我们可以为 Ta 做点什么呢？"', t:'设置互助任务，让幼儿练习关注并回应同伴的情绪。' },
  };
  weak.forEach(k=>{ if(weakSug[k]){ parentAdvice.push(`💡 ${dimZh[k]}：${weakSug[k].p}`); teacherAdvice.push(`💡 ${dimZh[k]}：${weakSug[k].t}`); } });
  const tierTip = {
    1:{ p:`${ageLabel}的孩子以"认识基础情绪"为主，多陪 Ta 看表情、说感受就很好，不必追求"调节方法"。`, t:`${ageLabel}阶段重点是情绪识别与命名，活动宜短、直观、可重复。` },
    2:{ p:`${ageLabel}的孩子开始理解"为什么会这样"，可多和 Ta 讨论事情的来龙去脉。`, t:`${ageLabel}阶段可加入"情境—情绪"理解与简单换位思考。` },
    3:{ p:`${ageLabel}的孩子已能学习"调节"与"共情"，鼓励 Ta 自己选一个小妙招，并关心身边的人。`, t:`${ageLabel}阶段可引导自主选择调节策略，开展同伴互助/角色扮演。` },
  }[tier];
  if (tierTip){ parentAdvice.push(tierTip.p); teacherAdvice.push(tierTip.t); }
  if (calmingMethods.includes('云朵深呼吸')){
    parentAdvice.push(`Ta 今天练习了云朵深呼吸。可以和 Ta 约定一个"深呼吸暗号"，下次 Ta 情绪激动时，一起做几次深呼吸再说话。`);
  }
  if (plantedCount>0 || instruments.length>0){
    parentAdvice.push(`Ta 喜欢在星光音乐森林里${plantedCount>0?'种花':''}${plantedCount>0&&instruments.length>0?'、':''}${instruments.length>0?'演奏乐器':''}。这类艺术活动能温柔地安放情绪，回家后也可以多给 Ta 一些画画、听音乐、照顾植物的机会。`);
    teacherAdvice.push(`该幼儿对${plantedCount>0?'园艺':''}${instruments.length>0?'音乐':''}类活动投入度高，可在班级中增设艺术疗愈角。`);
  }
  if (exploredComplex.length>=2){
    teacherAdvice.push(`该幼儿已能接触"${exploredComplex.slice(0,3).map(id=>RPT_COMPLEX[id]).join('、')}"等较细腻的情绪词，可适当引导其区分相近情绪（如难过/失望、害怕/紧张）。`);
  }
  if (helpedAnimals.length>=3){
    teacherAdvice.push(`该幼儿主动帮助了 ${helpedAnimals.length} 位同伴角色，共情萌芽明显，可安排"小帮手"角色，鼓励其在真实情境中关心同伴。`);
  }

  const todayStr = new Date().toLocaleDateString('zh-CN', { year:'numeric', month:'long', day:'numeric' });

  // 情绪探索墙单元
  const EmoCell = ({ id, zh, emoji, got }) => (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:2,
      padding:'6px 2px', borderRadius:12, width:'100%',
      background: got?'#FFF6E0':'#f3efe6', border:`2px solid ${got?'#FFD24D':'#e2dac8'}`,
      opacity: got?1:0.55 }}>
      <div style={{ fontSize:22, filter: got?'none':'grayscale(1)' }}>{emoji}</div>
      <div style={{ fontSize:11, fontWeight:700, color: got?'#7A4F0F':'#a99' }}>{zh}</div>
    </div>
  );

  return (
    <div className="col scroll rpt-root" style={{ padding:'70px 36px 60px', height:'100%', overflowY:'auto', alignItems:'center', gap:16 }}>
      <div style={{ textAlign:'center' }}>
        <div className="h1">📔 {name} 的彩虹心情纪念册</div>
        <div style={{ color:'#9a8a6a', fontFamily:'var(--font-disp)', fontWeight:700, marginTop:4 }}>
          {todayStr} · {ageLabel}{startMood?` · 入场心情：${startMood.emoji||''}${startMood.zh||''}`:''}
        </div>
        <div style={{ fontFamily:'var(--font-hand)', color:'#8a7a5a', fontSize:15, marginTop:6, maxWidth:560 }}>
          这是 {name} 今天在情绪世界里的一段成长旅程 🌿
        </div>
      </div>

      <div className="row rpt-hide-print" style={{ gap:8 }}>
        <button className="btn primary" onClick={onPrint}>🖨️ 保存 / 打印完整报告</button>
      </div>

      {/* 顶部总览 */}
      <div className="report-card" style={{ width:'100%', maxWidth:840, background:'linear-gradient(135deg,#FFF7E6,#FFEFC9)', borderColor:'#FFD24D' }}>
        <div style={{ display:'flex', flexWrap:'wrap', gap:14, justifyContent:'space-around', textAlign:'center' }}>
          {overview.map((s,i)=>(
            <div key={i} style={{ minWidth:96 }}>
              <div style={{ fontSize:20 }}>{s.icon}</div>
              <div style={{ fontFamily:'var(--font-disp)', fontWeight:900, fontSize:30, color:s.c, lineHeight:1.1 }}>{s.n}</div>
              <div style={{ fontSize:13, color:'#7a6a4a', fontWeight:700 }}>{s.l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 场馆参与 */}
      <div className="report-card" style={{ width:'100%', maxWidth:840 }}>
        <h4>📊 今日各场馆参与情况</h4>
        <div style={{ display:'flex', flexDirection:'column', gap:8, marginTop:6 }}>
          {venues.map((z,i)=>(
            <div key={i} style={{ display:'flex', justifyContent:'space-between', gap:14, alignItems:'baseline',
              borderBottom:'1px dashed #e7ddc8', paddingBottom:6 }}>
              <div style={{ color:'#5a3818', fontWeight:700, flexShrink:0 }}>{z.zh}</div>
              <div style={{ textAlign:'right', fontFamily:'var(--font-hand)', fontSize:14,
                color: z.detail.startsWith('还没') ? '#bbb' : '#4a8a4a' }}>{z.detail}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 24 种情绪探索墙 */}
      {/* 1. 认识情绪 + 情绪探索墙 */}
      <DimCard icon="🪞" title="1. 认识情绪 · 彩虹友邻会" color="#FFB347" score={exploredBasicAll.length} max={27}
        subtitle={exploredBasicAll.length>0?('今天 Ta 走进小动物的家，从表情、动作和房间线索里，认识了 '+exploredBasicAll.map(id=>RPT_BASIC[id].zh).join('、')+'。Ta 开始发现：情绪不只在脸上，也藏在动作和环境里。'):'还没去拜访小动物，去彩虹友邻会看看小动物们的心情吧～'}>
        <div style={{ paddingTop:4 }}>
          <SectionLabel>基本情绪（动物小屋 · 12）</SectionLabel>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(56px, 1fr))', gap:6 }}>
            {RPT_BASIC_IDS.map(id=><EmoCell key={id} id={id} zh={RPT_BASIC[id].zh} emoji={RPT_BASIC[id].emoji} got={exploredBasicAll.includes(id)}/>)}
          </div>
          <SectionLabel>复杂情绪（情绪转盘 · 15）</SectionLabel>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(56px, 1fr))', gap:6 }}>
            {RPT_COMPLEX_IDS.map(id=><EmoCell key={id} id={id} zh={RPT_COMPLEX[id]} emoji={RPT_COMPLEX_EMOJI[id]||'🌈'} got={exploredComplex.includes(id)}/>)}
          </div>
        </div>
      </DimCard>

      {/* 2. 理解情绪 */}
      <DimCard icon="🌱" title="2. 理解情绪 · 心情博物馆" color="#88D0B0" score={reasonRecords.length+bodyMaps.length}
        subtitle={(reasonRecords.length+bodyMaps.length)>0?'Ta 开始明白：情绪背后通常都有原因。例如，害怕可能来自误会，失望可能来自努力后的失败，委屈可能来自被人误解。':'去心情博物馆翻翻镇长爷爷的藏书，填一填"什么时候会这样"吧～'}>
        {reasonRecords.length>0 && (
          <>
            <SectionLabel>🗣️ Ta 写下的"什么时候会这样"</SectionLabel>
            {reasonRecords.map((r,i)=>(
              <div key={i} style={{ fontFamily:'var(--font-hand)', fontSize:15, color:'#3a2818',
                background:'#F4FBF4', border:'1px dashed #88D0B0', borderRadius:10, padding:'6px 12px', marginBottom:5 }}>
                「{r.name}」：{r.when}
              </div>
            ))}
          </>
        )}
        {bodyMaps.length>0 && (
          <>
            <SectionLabel>🧍 我的情绪身体图</SectionLabel>
            <div style={{ display:'flex', flexWrap:'wrap', gap:10 }}>
              {bodyMaps.map((b,i)=>(
                <div key={i} style={{ textAlign:'center' }}>
                  <img src={b.url} alt={b.name} style={{ width:96, height:110, objectFit:'contain', background:'#fff', border:'2px solid #88D0B0', borderRadius:10 }}/>
                  <div style={{ fontSize:11, color:'#7a6a4a', marginTop:2 }}>{b.name}</div>
                </div>
              ))}
            </div>
          </>
        )}
      </DimCard>

      {/* 3. 命名情绪 */}
      <DimCard icon="🏷️" title="3. 命名情绪 · 给心情起名字" color="#FF8AB8" score={namedSet.length} max={27}
        subtitle={namedSet.length>0?('除了高兴、难过、生气这些基础情绪，Ta 也通过情绪转盘接触了更细腻的心情名字。'+(exploredComplex.length>0?('今天新认识：'+exploredComplex.map(id=>RPT_COMPLEX[id]).join('、')+'。'):'')):'转动情绪转盘，认识更多心情的名字吧～'}>
        {namedSet.length>0 && (
          <div style={{ display:'flex', flexWrap:'wrap', gap:7 }}>
            {namedSet.map((e,i)=><Chip key={i} tone="#FF8AB8">{e}</Chip>)}
          </div>
        )}
        {exploredComplex.length>0 && (
          <div style={{ marginTop:10, fontSize:13, color:'#7a6a4a', fontFamily:'var(--font-hand)' }}>
            💡 这些心情有点像，需要慢慢分清：难过 vs 失望 · 害怕 vs 紧张 · 孤单 vs 害羞
          </div>
        )}
      </DimCard>

      {/* 4. 表达情绪 */}
      <DimCard icon="🎨" title="4. 表达情绪 · 彩虹留言亭" color="#7FC97A" score={expressionRecords}
        subtitle={expressionRecords>0?'Ta 试着把今天发生的事说出来、画出来。Ta 开始学习：心情可以被表达，而不用一直藏在心里。':'去彩虹留言亭说说今天的事、画一画心情吧～'}>
        {diaryEmos.length>0 && (
          <div style={{ marginBottom:8 }}>
            <span style={{ fontSize:13, fontWeight:800, color:'#5a3818' }}>今天的心情：</span>
            <span style={{ display:'inline-flex', flexWrap:'wrap', gap:6, marginLeft:6, verticalAlign:'middle' }}>
              {diaryEmos.map((id,i)=><Chip key={i} tone={(RPT_BASIC[id]||{}).color}>{(RPT_BASIC[id]||{}).emoji||'🌟'} {(RPT_BASIC[id]||{}).zh||RPT_COMPLEX[id]||id}</Chip>)}
            </span>
            {typeof diary?.intensity==='number' && <span style={{ marginLeft:8, fontSize:13, color:'#7a6a4a' }}>· 心情温度 {diary.intensity}°</span>}
          </div>
        )}
        {diary?.transcript && (
          <div style={{ fontFamily:'var(--font-hand)', fontSize:17, color:'#3a2818', lineHeight:1.5,
            background:'#FFFBF2', border:'2px dashed #C9881C', borderRadius:12, padding:'8px 14px', marginBottom:8 }}>
            🗣️ Ta 今天发生的事："{diary.transcript}"
          </div>
        )}
        {expressDrawings.length>0 && (
          <>
            <SectionLabel>🖼️ 今天保存的心情画</SectionLabel>
            <div style={{ display:'flex', flexWrap:'wrap', gap:10 }}>
              {expressDrawings.map((d,i)=>(
                <div key={i} style={{ textAlign:'center' }}>
                  <img src={d.url} alt={d.tag} style={{ width:130, height:100, objectFit:'contain', background:'#fff', border:'2px solid #C9881C', borderRadius:10 }}/>
                  <div style={{ fontSize:11, color:'#7a6a4a', marginTop:2 }}>{d.tag}</div>
                </div>
              ))}
            </div>
          </>
        )}
        {comforts.length>0 && (
          <div style={{ marginTop:10 }}>
            <SectionLabel>💛 Ta 希望别人这样陪 Ta（也学着这样陪别人）</SectionLabel>
            <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>{comforts.map((c,i)=><Chip key={i} tone="#7FC97A">{c}</Chip>)}</div>
          </div>
        )}
      </DimCard>

      {/* 5. 调节情绪 */}
      <DimCard icon="🌬️" title="5. 调节情绪 · 云朵暖心站" color="#B89FE5" score={calmingMethods.length+favNames.length}
        subtitle={(calmingMethods.length+favNames.length)>0?'Ta 学习了让身体慢慢安静下来的方法。Ta 开始知道：生气、难过或紧张的时候，可以先照顾自己的身体和心情。':'去云朵暖心站做做深呼吸、抽一张心情妙招卡吧～'}>
        {breathCount>0 && <div style={{ marginBottom:8, fontSize:14, color:'#7a6a4a' }}>🌬️ 今天完成了 <b style={{color:'#9B7FD0'}}>{breathCount}</b> 次云朵深呼吸</div>}
        {(calmingMethods.length>0 || favNames.length>0) && (
          <>
            <SectionLabel>🧺 我的情绪小妙招盒子</SectionLabel>
            <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
              {calmingMethods.map((m,i)=><Chip key={'c'+i} tone="#B89FE5">💡 {m}</Chip>)}
              {favNames.filter(f=>!calmingMethods.includes(f)).map((f,i)=><Chip key={'f'+i} tone="#FF8AB8">💖 {f}</Chip>)}
            </div>
          </>
        )}
        {tricksDone>0 && <div style={{ marginTop:8, fontSize:13, color:'#7a6a4a' }}>✅ 亲手试做了 {tricksDone} 个小妙招{favNames.length>0?` · 收藏了 ${favNames.length} 张妙招卡`:''}</div>}
      </DimCard>

      {/* 6. 共情能力 */}
      <DimCard icon="💗" title="6. 共情能力 · 我会关心别人" color="#7DBE6C" score={helpedAnimals.length} max={12}
        subtitle={helpedAnimals.length>0?'今天 Ta 不仅认识了自己的情绪，也尝试理解别人的心情，并伸出手帮助了小动物们。':'去帮助小动物们吧——读懂它们的心情，陪在它们身边～'}>
        {helpedAnimals.length>0 ? (
          <>
            <SectionLabel>💝 暖心帮助记录卡 · Ta 对小动物说的话</SectionLabel>
            <div style={{ display:'flex', flexDirection:'column', gap:7 }}>
              {helpedAnimals.map((a,i)=>{ const h=RPT_HELP[a]; if(!h) return null; return (
                <div key={i} style={{ display:'flex', gap:10, alignItems:'flex-start',
                  background:'#F3FBEF', border:'1px solid #cdeac0', borderRadius:12, padding:'8px 12px' }}>
                  <div style={{ fontFamily:'var(--font-disp)', fontWeight:800, color:'#4a8a4a', fontSize:14, flexShrink:0, minWidth:74 }}>{h.zh}·{h.emo}</div>
                  <div style={{ fontSize:14, color:'#3a2818', lineHeight:1.5 }}>“{h.act}”</div>
                </div>
              ); })}
            </div>
          </>
        ) : null}
      </DimCard>

      {/* 星光音乐森林 · 艺术疗愈 */}
      <div className="report-card" style={{ width:'100%', maxWidth:840, background:'linear-gradient(135deg,#F2F7FF,#EFF9F0)', borderColor:'#A8C8E8' }}>
        <h4>🎨 艺术疗愈体验</h4>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }} className="rpt-art-grid">
          <div style={{ background:'#fff', borderRadius:14, border:'2px solid #B6D0EC', padding:'12px 14px' }}>
            <div style={{ fontFamily:'var(--font-disp)', fontWeight:800, color:'#5a7ba8', marginBottom:6 }}>🎹 音乐疗愈 · 音乐舞台</div>
            {instruments.length>0 ? (
              <>
                <div style={{ fontSize:13, color:'#7a6a4a', marginBottom:6 }}>Ta 演奏了这些乐器，让心情跟着音乐流动：</div>
                <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>{instruments.map((m,i)=><Chip key={i} tone="#8FB8E0">🎶 {m}</Chip>)}</div>
              </>
            ) : <div style={{ color:'#9a8a6a', fontSize:13 }}>还没去音乐舞台演奏～</div>}
            {musicPhotos.length>0 && (
              <div style={{ display:'flex', flexWrap:'wrap', gap:8, marginTop:8 }}>
                {musicPhotos.map((p,i)=>(
                  <img key={i} src={p.url} alt="演奏照片" style={{ width:110, height:82, objectFit:'cover', borderRadius:8, border:'2px solid #B6D0EC' }}/>
                ))}
              </div>
            )}
          </div>
          <div style={{ background:'#fff', borderRadius:14, border:'2px solid #BEE0C0', padding:'12px 14px' }}>
            <div style={{ fontFamily:'var(--font-disp)', fontWeight:800, color:'#5a9a6a', marginBottom:6 }}>🌷 园艺疗愈 · 心晴花园</div>
            {(plantedCount>0||gardenExprs.length>0) ? (
              <>
                {plantedCount>0 && <div style={{ fontSize:13, color:'#7a6a4a', marginBottom:6 }}>🌱 种下了 <b style={{color:'#5a9a6a'}}>{plantedCount}</b> 朵花{plantedFlowers.length>0?`（${[...new Set(plantedFlowers)].join('、')}）`:''}，陪它们慢慢长大。</div>}
                {gardenExprs.length>0 && <div style={{ fontSize:13, color:'#7a6a4a' }}>😊 表情让花园变{gardenExprs.map(e=>`「${e}」`).join('')}。</div>}
              </>
            ) : <div style={{ color:'#9a8a6a', fontSize:13 }}>还没去心晴花园种花～</div>}
            {gardenPhotos.length>0 && (
              <div style={{ display:'flex', flexWrap:'wrap', gap:8, marginTop:8 }}>
                {gardenPhotos.map((p,i)=>(
                  <img key={i} src={p.url} alt="花园照片" style={{ width:120, height:75, objectFit:'cover', borderRadius:8, border:'2px solid #BEE0C0' }}/>
                ))}
              </div>
            )}
          </div>
        </div>
        <div style={{ fontFamily:'var(--font-hand)', color:'#7a8a9a', fontSize:14, marginTop:10, lineHeight:1.6 }}>
          🌟 在星光音乐森林里，音乐会改变心情，花朵会慢慢长大。Ta 在这个过程中，也在慢慢学会照顾自己的心情。
        </div>
      </div>

      {/* 家长建议 */}
      <div className="report-card" style={{ width:'100%', maxWidth:840, background:'#FFFBF2', borderColor:'#FFD24D' }}>
        <h4>👨‍👩‍👧 给家长的悄悄话</h4>
        <ul style={{ margin:'6px 0 0 18px', padding:0, lineHeight:1.75, color:'#3a2818' }}>
          {parentAdvice.map((a,i)=><li key={i} style={{ marginBottom:8 }}>{a}</li>)}
        </ul>
      </div>

      {/* 教师建议 */}
      <div className="report-card" style={{ width:'100%', maxWidth:840, background:'#F3F8FF', borderColor:'#88B0E0' }}>
        <h4>👩‍🏫 给老师的专业建议</h4>
        <ul style={{ margin:'6px 0 0 18px', padding:0, lineHeight:1.75, color:'#3a2818' }}>
          {teacherAdvice.map((a,i)=><li key={i} style={{ marginBottom:8 }}>{a}</li>)}
        </ul>
        <div style={{ marginTop:10, paddingTop:10, borderTop:'1px dashed #C9d6ea', fontSize:12, color:'#8a96a8' }}>
          本报告依据 {name}（{ageLabel}）今天在彩虹心情小镇里的真实互动、填写与保存内容自动生成，是 Ta 情绪成长旅程的一份温柔记录，仅供参考。
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { ReportScreen });
