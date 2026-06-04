// Full-body kawaii animals — round AC-inspired bodies with arms/legs/tail
// Each renders at width × height, with emotion-driven facial expression and bobbing arms.

function FullFox({ size = 240, em = 'happy' }) {
  // Mochi Fox - happy
  const blink = em === 'fear';
  return (
    <svg width={size} height={size*1.1} viewBox="0 0 240 270">
      <defs>
        <radialGradient id="fxBody" cx=".5" cy=".4" r=".6"><stop offset="0" stopColor="#FFD9A8"/><stop offset="1" stopColor="#FFB347"/></radialGradient>
        <radialGradient id="fxBelly" cx=".5" cy=".4" r=".6"><stop offset="0" stopColor="#FFFBF2"/><stop offset="1" stopColor="#FFE8D2"/></radialGradient>
      </defs>
      <ellipse cx="120" cy="258" rx="62" ry="6" fill="#000" opacity=".18"/>
      {/* tail */}
      <g style={{ transformOrigin:'160px 200px', animation:'bob 1.5s ease-in-out infinite' }}>
        <path d="M 158 200 Q 200 170 210 130 Q 218 100 200 90 Q 180 110 175 145 Q 168 180 158 200 Z" fill="url(#fxBody)" stroke="#3A2818" strokeWidth="3" strokeLinejoin="round"/>
        <path d="M 200 96 Q 210 92 215 105 Q 210 120 198 118 Q 196 108 200 96 Z" fill="#FFFBF2"/>
      </g>
      {/* legs */}
      <ellipse cx="92" cy="248" rx="14" ry="10" fill="#3A2818"/>
      <ellipse cx="142" cy="248" rx="14" ry="10" fill="#3A2818"/>
      <rect x="80" y="220" width="24" height="28" rx="10" fill="url(#fxBody)" stroke="#3A2818" strokeWidth="3"/>
      <rect x="130" y="220" width="24" height="28" rx="10" fill="url(#fxBody)" stroke="#3A2818" strokeWidth="3"/>
      {/* body */}
      <ellipse cx="120" cy="200" rx="58" ry="48" fill="url(#fxBody)" stroke="#3A2818" strokeWidth="3.5"/>
      <ellipse cx="120" cy="208" rx="36" ry="28" fill="url(#fxBelly)"/>
      {/* arms */}
      <g style={{ transformOrigin:'72px 196px', animation: em==='happy' ? 'wave 1.2s ease-in-out infinite' : 'bob 2.2s ease-in-out infinite' }}>
        <ellipse cx="64" cy="200" rx="14" ry="22" fill="url(#fxBody)" stroke="#3A2818" strokeWidth="3"/>
        <circle cx="62" cy="218" r="9" fill="#FFFBF2" stroke="#3A2818" strokeWidth="2.5"/>
      </g>
      <g style={{ transformOrigin:'168px 196px', animation:'bob 2.4s ease-in-out infinite' }}>
        <ellipse cx="176" cy="200" rx="14" ry="22" fill="url(#fxBody)" stroke="#3A2818" strokeWidth="3"/>
        <circle cx="178" cy="218" r="9" fill="#FFFBF2" stroke="#3A2818" strokeWidth="2.5"/>
      </g>
      {/* head */}
      <g style={{ transformOrigin:'120px 110px', animation:'bob 2.4s ease-in-out infinite' }}>
        {/* ears */}
        <path d="M 70 90 L 78 40 L 102 78 Z" fill="url(#fxBody)" stroke="#3A2818" strokeWidth="3" strokeLinejoin="round"/>
        <path d="M 78 56 L 82 44 L 92 70" fill="#3A2818" opacity=".6"/>
        <path d="M 170 90 L 162 40 L 138 78 Z" fill="url(#fxBody)" stroke="#3A2818" strokeWidth="3" strokeLinejoin="round"/>
        <path d="M 162 56 L 158 44 L 148 70" fill="#3A2818" opacity=".6"/>
        {/* face */}
        <ellipse cx="120" cy="110" rx="58" ry="54" fill="url(#fxBody)" stroke="#3A2818" strokeWidth="3.5"/>
        <path d="M 80 124 Q 120 156 160 124 Q 145 100 120 100 Q 95 100 80 124 Z" fill="#FFFBF2"/>
        {/* cheeks */}
        <ellipse cx="84" cy="128" rx="9" ry="6" fill="#FF9F8C" opacity=".7"/>
        <ellipse cx="156" cy="128" rx="9" ry="6" fill="#FF9F8C" opacity=".7"/>
        <Face em={em} cx={120} cy={110}/>
      </g>
    </svg>
  );
}

function FullBear({ size = 240, em = 'sad' }) {
  return (
    <svg width={size} height={size*1.1} viewBox="0 0 240 270">
      <defs>
        <radialGradient id="brBody" cx=".5" cy=".4" r=".6"><stop offset="0" stopColor="#D4A878"/><stop offset="1" stopColor="#A87B4A"/></radialGradient>
      </defs>
      <ellipse cx="120" cy="258" rx="62" ry="6" fill="#000" opacity=".18"/>
      {/* legs */}
      <ellipse cx="92" cy="252" rx="16" ry="10" fill="#3A2818"/>
      <ellipse cx="148" cy="252" rx="16" ry="10" fill="#3A2818"/>
      <rect x="78" y="220" width="28" height="32" rx="12" fill="url(#brBody)" stroke="#3A2818" strokeWidth="3"/>
      <rect x="134" y="220" width="28" height="32" rx="12" fill="url(#brBody)" stroke="#3A2818" strokeWidth="3"/>
      {/* body */}
      <ellipse cx="120" cy="198" rx="62" ry="50" fill="url(#brBody)" stroke="#3A2818" strokeWidth="3.5"/>
      <ellipse cx="120" cy="206" rx="38" ry="30" fill="#FFE8D2"/>
      {/* arms — droopy when sad */}
      <g style={{ transformOrigin:'70px 196px', animation: em==='sad' ? 'droop 3s ease-in-out infinite' : 'bob 2.4s ease-in-out infinite' }}>
        <ellipse cx="60" cy="208" rx="15" ry="24" fill="url(#brBody)" stroke="#3A2818" strokeWidth="3"/>
        <circle cx="58" cy="228" r="10" fill="#FFE8D2" stroke="#3A2818" strokeWidth="2.5"/>
      </g>
      <g style={{ transformOrigin:'170px 196px', animation: em==='sad' ? 'droop 3s ease-in-out infinite .4s' : 'bob 2.6s ease-in-out infinite' }}>
        <ellipse cx="180" cy="208" rx="15" ry="24" fill="url(#brBody)" stroke="#3A2818" strokeWidth="3"/>
        <circle cx="182" cy="228" r="10" fill="#FFE8D2" stroke="#3A2818" strokeWidth="2.5"/>
      </g>
      {/* head */}
      <g style={{ transformOrigin:'120px 110px', animation: em==='sad' ? 'sag 4s ease-in-out infinite' : 'bob 2.4s ease-in-out infinite' }}>
        {/* ears */}
        <circle cx="74" cy="68" r="20" fill="url(#brBody)" stroke="#3A2818" strokeWidth="3"/>
        <circle cx="74" cy="68" r="10" fill="#F8C8A8"/>
        <circle cx="166" cy="68" r="20" fill="url(#brBody)" stroke="#3A2818" strokeWidth="3"/>
        <circle cx="166" cy="68" r="10" fill="#F8C8A8"/>
        {/* face */}
        <circle cx="120" cy="112" r="58" fill="url(#brBody)" stroke="#3A2818" strokeWidth="3.5"/>
        <ellipse cx="120" cy="130" rx="32" ry="24" fill="#FFE8D2"/>
        <ellipse cx="84" cy="124" rx="8" ry="5" fill="#FF9F8C" opacity=".55"/>
        <ellipse cx="156" cy="124" rx="8" ry="5" fill="#FF9F8C" opacity=".55"/>
        <Face em={em} cx={120} cy={112}/>
      </g>
    </svg>
  );
}

function FullLion({ size = 240, em = 'angry' }) {
  return (
    <svg width={size} height={size*1.1} viewBox="0 0 240 270">
      <defs>
        <radialGradient id="lnBody" cx=".5" cy=".4" r=".6"><stop offset="0" stopColor="#FFD9A8"/><stop offset="1" stopColor="#E8A766"/></radialGradient>
        <radialGradient id="lnMane" cx=".5" cy=".5" r=".7"><stop offset="0" stopColor="#FFB347"/><stop offset="1" stopColor="#C44E4E"/></radialGradient>
      </defs>
      <ellipse cx="120" cy="258" rx="62" ry="6" fill="#000" opacity=".18"/>
      <ellipse cx="92" cy="252" rx="14" ry="9" fill="#3A2818"/>
      <ellipse cx="148" cy="252" rx="14" ry="9" fill="#3A2818"/>
      <rect x="80" y="222" width="24" height="30" rx="10" fill="url(#lnBody)" stroke="#3A2818" strokeWidth="3"/>
      <rect x="136" y="222" width="24" height="30" rx="10" fill="url(#lnBody)" stroke="#3A2818" strokeWidth="3"/>
      <ellipse cx="120" cy="200" rx="56" ry="46" fill="url(#lnBody)" stroke="#3A2818" strokeWidth="3.5"/>
      <ellipse cx="120" cy="208" rx="34" ry="26" fill="#FFFBF2"/>
      {/* fists */}
      <g style={{ transformOrigin:'68px 196px', animation:'shake .3s ease-in-out infinite' }}>
        <ellipse cx="60" cy="210" rx="14" ry="20" fill="url(#lnBody)" stroke="#3A2818" strokeWidth="3"/>
        <circle cx="58" cy="226" r="12" fill="#E87B5B" stroke="#3A2818" strokeWidth="2.5"/>
      </g>
      <g style={{ transformOrigin:'172px 196px', animation:'shake .3s ease-in-out infinite .15s' }}>
        <ellipse cx="180" cy="210" rx="14" ry="20" fill="url(#lnBody)" stroke="#3A2818" strokeWidth="3"/>
        <circle cx="182" cy="226" r="12" fill="#E87B5B" stroke="#3A2818" strokeWidth="2.5"/>
      </g>
      {/* mane + head */}
      <g style={{ transformOrigin:'120px 108px', animation:'shake .25s ease-in-out infinite' }}>
        <g>
          {[...Array(14)].map((_,i) => {
            const a = (i/14)*Math.PI*2;
            const cx = 120 + Math.cos(a)*70, cy = 108 + Math.sin(a)*60;
            return <circle key={i} cx={cx} cy={cy} r="18" fill="url(#lnMane)" stroke="#3A2818" strokeWidth="2.5"/>;
          })}
        </g>
        <circle cx="120" cy="108" r="56" fill="url(#lnBody)" stroke="#3A2818" strokeWidth="3.5"/>
        <ellipse cx="120" cy="126" rx="30" ry="22" fill="#FFFBF2"/>
        <ellipse cx="86" cy="126" rx="8" ry="5" fill="#E87B5B" opacity=".7"/>
        <ellipse cx="154" cy="126" rx="8" ry="5" fill="#E87B5B" opacity=".7"/>
        <Face em={em} cx={120} cy={108}/>
      </g>
      {/* steam */}
      {em==='angry' && [54,186].map((x,i) => (
        <g key={i} style={{ animation:'rise 1.2s ease-out infinite', transformOrigin:`${x}px 70px` }}>
          <path d={`M ${x} 60 q -4 -4 0 -8 q 4 -4 0 -8`} stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".85"/>
        </g>
      ))}
    </svg>
  );
}

function FullOwl({ size = 240, em = 'surprise' }) {
  return (
    <svg width={size} height={size*1.1} viewBox="0 0 240 270">
      <defs>
        <radialGradient id="owBody" cx=".5" cy=".4" r=".6"><stop offset="0" stopColor="#D5C5F2"/><stop offset="1" stopColor="#9D85C8"/></radialGradient>
      </defs>
      <ellipse cx="120" cy="258" rx="60" ry="6" fill="#000" opacity=".18"/>
      {/* feet */}
      <path d="M 96 244 l -6 12 m 0 -12 l 0 12 m 6 -12 l 6 12" stroke="#FFB347" strokeWidth="3" strokeLinecap="round" fill="none"/>
      <path d="M 144 244 l -6 12 m 6 -12 l 0 12 m 6 -12 l 6 12" stroke="#FFB347" strokeWidth="3" strokeLinecap="round" fill="none"/>
      {/* body / round egg shape */}
      <ellipse cx="120" cy="170" rx="76" ry="80" fill="url(#owBody)" stroke="#3A2818" strokeWidth="3.5"/>
      {/* belly feathers */}
      <ellipse cx="120" cy="190" rx="44" ry="48" fill="#F0E5FF"/>
      {[160,180,200].map((y,i) => (
        <g key={i}>
          {[100,120,140].map(x => <ellipse key={x} cx={x} cy={y+i*2} rx="6" ry="4" fill="#fff" opacity=".5"/>)}
        </g>
      ))}
      {/* wings */}
      <g style={{ transformOrigin:'56px 170px', animation: em==='surprise' ? 'flap .5s ease-in-out infinite' : 'bob 2.2s ease-in-out infinite' }}>
        <path d="M 50 130 Q 30 170 56 220 Q 70 200 70 160 Z" fill="url(#owBody)" stroke="#3A2818" strokeWidth="3"/>
      </g>
      <g style={{ transformOrigin:'184px 170px', animation: em==='surprise' ? 'flap .5s ease-in-out infinite .2s' : 'bob 2.4s ease-in-out infinite' }}>
        <path d="M 190 130 Q 210 170 184 220 Q 170 200 170 160 Z" fill="url(#owBody)" stroke="#3A2818" strokeWidth="3"/>
      </g>
      {/* tufts (ears) */}
      <path d="M 70 100 L 60 70 L 90 95 Z" fill="url(#owBody)" stroke="#3A2818" strokeWidth="3"/>
      <path d="M 170 100 L 180 70 L 150 95 Z" fill="url(#owBody)" stroke="#3A2818" strokeWidth="3"/>
      {/* face disc */}
      <g style={{ transformOrigin:'120px 132px', animation:'bob 2.4s ease-in-out infinite' }}>
        <ellipse cx="92" cy="138" rx="32" ry="36" fill="#FFFBF2" stroke="#3A2818" strokeWidth="3"/>
        <ellipse cx="148" cy="138" rx="32" ry="36" fill="#FFFBF2" stroke="#3A2818" strokeWidth="3"/>
        <Face em={em} cx={120} cy={138} owl/>
        <path d="M 114 156 L 120 168 L 126 156 Z" fill="#FFB347" stroke="#3A2818" strokeWidth="2"/>
      </g>
    </svg>
  );
}

function FullRabbit({ size = 240, em = 'fear' }) {
  return (
    <svg width={size} height={size*1.1} viewBox="0 0 240 270">
      <defs>
        <radialGradient id="rbBody" cx=".5" cy=".4" r=".6"><stop offset="0" stopColor="#F5F0E5"/><stop offset="1" stopColor="#D8D0C0"/></radialGradient>
      </defs>
      <ellipse cx="120" cy="258" rx="60" ry="6" fill="#000" opacity=".18"/>
      <g style={{ animation: em==='fear' ? 'tremble .15s ease-in-out infinite' : 'bob 2s ease-in-out infinite' }}>
        <ellipse cx="92" cy="248" rx="16" ry="10" fill="#3A2818"/>
        <ellipse cx="148" cy="248" rx="16" ry="10" fill="#3A2818"/>
        <rect x="78" y="218" width="28" height="32" rx="14" fill="url(#rbBody)" stroke="#3A2818" strokeWidth="3"/>
        <rect x="134" y="218" width="28" height="32" rx="14" fill="url(#rbBody)" stroke="#3A2818" strokeWidth="3"/>
        <ellipse cx="120" cy="198" rx="58" ry="50" fill="url(#rbBody)" stroke="#3A2818" strokeWidth="3.5"/>
        <ellipse cx="120" cy="206" rx="34" ry="28" fill="#FFFBF2"/>
        <ellipse cx="60" cy="208" rx="13" ry="22" fill="url(#rbBody)" stroke="#3A2818" strokeWidth="3"/>
        <ellipse cx="180" cy="208" rx="13" ry="22" fill="url(#rbBody)" stroke="#3A2818" strokeWidth="3"/>
        <circle cx="58" cy="226" r="8" fill="#FFFBF2" stroke="#3A2818" strokeWidth="2.5"/>
        <circle cx="182" cy="226" r="8" fill="#FFFBF2" stroke="#3A2818" strokeWidth="2.5"/>
        {/* long ears */}
        <ellipse cx="92" cy="56" rx="14" ry="40" fill="url(#rbBody)" stroke="#3A2818" strokeWidth="3" transform="rotate(-10 92 56)"/>
        <ellipse cx="92" cy="60" rx="6" ry="28" fill="#FFD5DC" transform="rotate(-10 92 60)"/>
        <ellipse cx="148" cy="56" rx="14" ry="40" fill="url(#rbBody)" stroke="#3A2818" strokeWidth="3" transform="rotate(10 148 56)"/>
        <ellipse cx="148" cy="60" rx="6" ry="28" fill="#FFD5DC" transform="rotate(10 148 60)"/>
        {/* head */}
        <circle cx="120" cy="118" r="54" fill="url(#rbBody)" stroke="#3A2818" strokeWidth="3.5"/>
        <ellipse cx="120" cy="132" rx="30" ry="22" fill="#FFFBF2"/>
        <ellipse cx="86" cy="132" rx="8" ry="5" fill="#FFB6B6" opacity=".7"/>
        <ellipse cx="154" cy="132" rx="8" ry="5" fill="#FFB6B6" opacity=".7"/>
        <Face em={em} cx={120} cy={118}/>
      </g>
    </svg>
  );
}

function FullHedgehog({ size = 240, em = 'grievance' }) {
  return (
    <svg width={size} height={size*1.1} viewBox="0 0 240 270">
      <defs>
        <radialGradient id="hgBody" cx=".5" cy=".4" r=".6"><stop offset="0" stopColor="#FFE2D2"/><stop offset="1" stopColor="#F8C2A8"/></radialGradient>
        <radialGradient id="hgSpike" cx=".5" cy=".5" r=".7"><stop offset="0" stopColor="#A87B4A"/><stop offset="1" stopColor="#7A5530"/></radialGradient>
      </defs>
      <ellipse cx="120" cy="258" rx="62" ry="6" fill="#000" opacity=".18"/>
      {/* feet */}
      <ellipse cx="92" cy="248" rx="14" ry="9" fill="#3A2818"/>
      <ellipse cx="148" cy="248" rx="14" ry="9" fill="#3A2818"/>
      <rect x="80" y="220" width="24" height="28" rx="10" fill="url(#hgBody)" stroke="#3A2818" strokeWidth="3"/>
      <rect x="136" y="220" width="24" height="28" rx="10" fill="url(#hgBody)" stroke="#3A2818" strokeWidth="3"/>
      {/* spiky body */}
      <ellipse cx="120" cy="180" rx="86" ry="64" fill="url(#hgSpike)" stroke="#3A2818" strokeWidth="3.5"/>
      {[...Array(40)].map((_,i) => {
        const a = (i/40)*Math.PI - Math.PI/2;
        const x1 = 120 + Math.cos(a)*86, y1 = 180 + Math.sin(a)*64;
        const x2 = 120 + Math.cos(a)*100, y2 = 180 + Math.sin(a)*72;
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#5A3818" strokeWidth="2" strokeLinecap="round"/>;
      })}
      {/* belly */}
      <ellipse cx="120" cy="220" rx="44" ry="22" fill="url(#hgBody)"/>
      {/* arms */}
      <ellipse cx="58" cy="208" rx="13" ry="20" fill="url(#hgBody)" stroke="#3A2818" strokeWidth="3"/>
      <ellipse cx="182" cy="208" rx="13" ry="20" fill="url(#hgBody)" stroke="#3A2818" strokeWidth="3"/>
      {/* head front */}
      <g style={{ transformOrigin:'120px 132px', animation: em==='grievance' ? 'sag 3.5s ease-in-out infinite' : 'bob 2.4s ease-in-out infinite' }}>
        <ellipse cx="120" cy="142" rx="48" ry="42" fill="url(#hgBody)" stroke="#3A2818" strokeWidth="3.5"/>
        <ellipse cx="84" cy="148" rx="8" ry="5" fill="#E5A8B5" opacity=".75"/>
        <ellipse cx="156" cy="148" rx="8" ry="5" fill="#E5A8B5" opacity=".75"/>
        <Face em={em} cx={120} cy={142}/>
        {/* tiny snout */}
        <circle cx="120" cy="160" r="6" fill="#3A2818"/>
      </g>
    </svg>
  );
}

// Common face renderer
function Face({ em, cx, cy, owl }) {
  const eyeY = cy - 6;
  const eyeR = owl ? 9 : 5;
  const lx = cx - (owl ? 28 : 16), rx = cx + (owl ? 28 : 16);
  return (
    <g>
      {/* eyes */}
      {em === 'happy' && (
        <>
          <path d={`M ${lx-6} ${eyeY} q 6 -8 12 0`} stroke="#3A2818" strokeWidth="3" fill="none" strokeLinecap="round"/>
          <path d={`M ${rx-6} ${eyeY} q 6 -8 12 0`} stroke="#3A2818" strokeWidth="3" fill="none" strokeLinecap="round"/>
          <path d={`M ${cx-12} ${eyeY+18} q 12 14 24 0`} stroke="#3A2818" strokeWidth="3" fill="#FF9F8C" strokeLinecap="round"/>
        </>
      )}
      {em === 'sad' && (
        <>
          <ellipse cx={lx} cy={eyeY} rx={eyeR} ry={eyeR+1} fill="#3A2818"/>
          <ellipse cx={rx} cy={eyeY} rx={eyeR} ry={eyeR+1} fill="#3A2818"/>
          <path d={`M ${lx-2} ${eyeY+4} q 4 8 0 12`} stroke="#7BC4D8" strokeWidth="3" fill="#7BC4D8" strokeLinecap="round"/>
          <path d={`M ${rx+2} ${eyeY+4} q -4 8 0 12`} stroke="#7BC4D8" strokeWidth="3" fill="#7BC4D8" strokeLinecap="round"/>
          <path d={`M ${cx-10} ${eyeY+22} q 10 -8 20 0`} stroke="#3A2818" strokeWidth="3" fill="none" strokeLinecap="round"/>
        </>
      )}
      {em === 'angry' && (
        <>
          <path d={`M ${lx-6} ${eyeY-4} l 12 4`} stroke="#3A2818" strokeWidth="3.5" strokeLinecap="round"/>
          <path d={`M ${rx-6} ${eyeY} l 12 -4`} stroke="#3A2818" strokeWidth="3.5" strokeLinecap="round"/>
          <ellipse cx={lx} cy={eyeY+2} rx={eyeR} ry={eyeR-1} fill="#3A2818"/>
          <ellipse cx={rx} cy={eyeY+2} rx={eyeR} ry={eyeR-1} fill="#3A2818"/>
          <path d={`M ${cx-12} ${eyeY+22} q 6 -6 12 0 q 6 6 12 0`} stroke="#3A2818" strokeWidth="3" fill="none" strokeLinecap="round"/>
        </>
      )}
      {em === 'surprise' && (
        <>
          <circle cx={lx} cy={eyeY} r={eyeR+2} fill="#fff" stroke="#3A2818" strokeWidth="2"/>
          <circle cx={rx} cy={eyeY} r={eyeR+2} fill="#fff" stroke="#3A2818" strokeWidth="2"/>
          <circle cx={lx} cy={eyeY} r={eyeR-1} fill="#3A2818"/>
          <circle cx={rx} cy={eyeY} r={eyeR-1} fill="#3A2818"/>
          <ellipse cx={cx} cy={eyeY+22} rx="6" ry="9" fill="#3A2818"/>
        </>
      )}
      {em === 'fear' && (
        <>
          <circle cx={lx} cy={eyeY} r={eyeR+1} fill="#fff" stroke="#3A2818" strokeWidth="2"/>
          <circle cx={rx} cy={eyeY} r={eyeR+1} fill="#fff" stroke="#3A2818" strokeWidth="2"/>
          <circle cx={lx-1} cy={eyeY+1} r={eyeR-2} fill="#3A2818"/>
          <circle cx={rx-1} cy={eyeY+1} r={eyeR-2} fill="#3A2818"/>
          <path d={`M ${cx-10} ${eyeY+22} q 4 4 8 0 q 4 -4 8 0 q 4 4 8 0`} stroke="#3A2818" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
        </>
      )}
      {em === 'grievance' && (
        <>
          <ellipse cx={lx} cy={eyeY} rx={eyeR} ry={eyeR+1} fill="#3A2818"/>
          <ellipse cx={rx} cy={eyeY} rx={eyeR} ry={eyeR+1} fill="#3A2818"/>
          <path d={`M ${lx-7} ${eyeY-8} q 7 -3 14 2`} stroke="#3A2818" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
          <path d={`M ${rx-7} ${eyeY-6} q 7 -5 14 -2`} stroke="#3A2818" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
          <path d={`M ${cx-9} ${eyeY+22} q 9 -6 18 0`} stroke="#3A2818" strokeWidth="3" fill="#E5A8B5" strokeLinecap="round"/>
        </>
      )}
    </g>
  );
}

const FULL_BODY = { fox:FullFox, bear:FullBear, lion:FullLion, owl:FullOwl, rabbit:FullRabbit, hedgehog:FullHedgehog };

function FullBodyAnimal({ id, em, size = 240 }) {
  const Comp = FULL_BODY[id] || FullFox;
  return <Comp size={size} em={em}/>;
}

// Body part anchors per animal — named so each sensation can target the right spot.
// Coords are in the animal's 240×270 viewBox.
const BODY_ANCHORS = {
  fox:      { face:[120,110], eye:[104,104], mouth:[120,128], nose:[120,124], chest:[120,200], shoulder:[80,176], hand:[64,218], belly:[120,210], curl:[120,230] },
  bear:     { face:[120,112], eye:[104,108], mouth:[120,134], nose:[120,128], chest:[120,200], shoulder:[78,178], hand:[58,228], belly:[120,212], curl:[120,232] },
  lion:     { face:[120,108], eye:[104,104], mouth:[120,130], nose:[120,124], chest:[120,200], shoulder:[80,176], hand:[58,226], belly:[120,210], curl:[120,228] },
  owl:      { face:[120,138], eye:[92,138],  mouth:[120,164], nose:[120,156], chest:[120,180], shoulder:[60,140], hand:[56,200], belly:[120,190], curl:[120,220] },
  rabbit:   { face:[120,118], eye:[104,114], mouth:[120,138], nose:[120,134], chest:[120,200], shoulder:[80,178], hand:[58,226], belly:[120,210], curl:[120,228] },
  hedgehog: { face:[120,142], eye:[104,138], mouth:[120,156], nose:[120,160], chest:[120,200], shoulder:[78,180], hand:[58,210], belly:[120,218], curl:[120,232] },
};

Object.assign(window, { FullBodyAnimal, BODY_ANCHORS });
