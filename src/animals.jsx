// Animal SVG characters - original kawaii geometric designs
// Each animal has multiple expressions tied to emotions
// Style: soft geometric shapes, large heads, oversized eyes (kawaii)

const ANIMALS = {
  fox: {
    id: 'fox',
    name: '小狐狸 Mochi',
    name_en: 'Mochi Fox',
    emotion: 'happy',
    color: '#FFB347',
    soft: '#FFE2B0',
    label_zh: '高兴',
    label_en: 'Happy',
    body_zh: '心里像有阳光，想跳起来！',
    body_en: 'Sunshine in my heart — I want to jump!',
    body_feel: '嘴巴上扬、心跳轻快、想笑',
  },
  bear: {
    id: 'bear',
    name: '小熊 Pudding',
    name_en: 'Pudding Bear',
    emotion: 'sad',
    color: '#8FA8C9',
    soft: '#D6E0EE',
    label_zh: '悲伤',
    label_en: 'Sad',
    body_zh: '心里凉凉的、眼睛发酸，想找个抱抱。',
    body_en: 'Heart feels cool, eyes sting, I want a hug.',
    body_feel: '低头、肩膀垮、想哭',
  },
  lion: {
    id: 'lion',
    name: '小狮 Roro',
    name_en: 'Roro Lion',
    emotion: 'angry',
    color: '#E87B5B',
    soft: '#F8C8B6',
    label_zh: '愤怒',
    label_en: 'Angry',
    body_zh: '身体好烫，拳头握紧，像火山要爆！',
    body_en: 'Body feels hot, fists clench, like a volcano!',
    body_feel: '脸热、拳头紧、心跳快',
  },
  owl: {
    id: 'owl',
    name: '猫头鹰 Hoo',
    name_en: 'Hoo Owl',
    emotion: 'surprise',
    color: '#B89FE5',
    soft: '#E2D5F4',
    label_zh: '惊讶',
    label_en: 'Surprise',
    body_zh: '眼睛瞪大、嘴巴张开，"哇！"',
    body_en: 'Eyes wide, mouth open — "Wow!"',
    body_feel: '眼睛圆、屏住呼吸',
  },
  rabbit: {
    id: 'rabbit',
    name: '小兔 Mimi',
    name_en: 'Mimi Bunny',
    emotion: 'fear',
    color: '#88D0B0',
    soft: '#CFEEE0',
    label_zh: '害怕',
    label_en: 'Scared',
    body_zh: '心咚咚跳、想躲起来。',
    body_en: 'Heart pounds, I want to hide.',
    body_feel: '发抖、心跳快、肚子紧',
  },
  hedgehog: {
    id: 'hedgehog',
    name: '小刺猬 Plum',
    name_en: 'Plum Hedgehog',
    emotion: 'grievance',
    color: '#E5A8B5',
    soft: '#F5D5DC',
    label_zh: '委屈',
    label_en: 'Wronged',
    body_zh: '鼻子酸酸的，想缩成小球。',
    body_en: 'Nose tingles, I want to curl up.',
    body_feel: '撅嘴、低眉、想哭',
  },
};

const EMOTION_LIST = ['happy', 'sad', 'angry', 'surprise', 'fear', 'grievance'];
const ANIMAL_LIST = ['fox', 'bear', 'lion', 'owl', 'rabbit', 'hedgehog'];

// Get animal by emotion
function animalByEmotion(em) {
  return Object.values(ANIMALS).find(a => a.emotion === em);
}

// Eye pair - rendered based on expression
function Eyes({ expression = 'normal', cx1 = 35, cx2 = 65, cy = 45, r = 6, fill = '#2A1F12' }) {
  // expression types: normal, happy (^^), closed (-), wide (O), sad (>_<), wink, teary
  if (expression === 'happy' || expression === 'closed') {
    return (
      <g fill="none" stroke={fill} strokeWidth="3" strokeLinecap="round">
        <path d={`M ${cx1-r} ${cy+1} Q ${cx1} ${cy-r-1} ${cx1+r} ${cy+1}`} />
        <path d={`M ${cx2-r} ${cy+1} Q ${cx2} ${cy-r-1} ${cx2+r} ${cy+1}`} />
      </g>
    );
  }
  if (expression === 'wide' || expression === 'surprise') {
    return (
      <g>
        <circle cx={cx1} cy={cy} r={r+2} fill="#fff" stroke={fill} strokeWidth="2" />
        <circle cx={cx2} cy={cy} r={r+2} fill="#fff" stroke={fill} strokeWidth="2" />
        <circle cx={cx1} cy={cy} r={r-1} fill={fill} />
        <circle cx={cx2} cy={cy} r={r-1} fill={fill} />
        <circle cx={cx1-1} cy={cy-2} r="1.5" fill="#fff" />
        <circle cx={cx2-1} cy={cy-2} r="1.5" fill="#fff" />
      </g>
    );
  }
  if (expression === 'sad' || expression === 'teary') {
    return (
      <g>
        <ellipse cx={cx1} cy={cy} rx={r-1} ry={r} fill={fill} />
        <ellipse cx={cx2} cy={cy} rx={r-1} ry={r} fill={fill} />
        {expression === 'teary' && (
          <g fill="#7BB8DC">
            <path d={`M ${cx1+2} ${cy+r} Q ${cx1+4} ${cy+r+8} ${cx1+1} ${cy+r+10} Q ${cx1-1} ${cy+r+8} ${cx1+2} ${cy+r}`} />
            <path d={`M ${cx2+2} ${cy+r} Q ${cx2+4} ${cy+r+8} ${cx2+1} ${cy+r+10} Q ${cx2-1} ${cy+r+8} ${cx2+2} ${cy+r}`} />
          </g>
        )}
      </g>
    );
  }
  if (expression === 'angry') {
    return (
      <g fill={fill}>
        <path d={`M ${cx1-r-1} ${cy-r} L ${cx1+r-1} ${cy-2} L ${cx1+r-2} ${cy+1} Z`} fill="#3A2818"/>
        <path d={`M ${cx2-r+1} ${cy-2} L ${cx2+r+1} ${cy-r} L ${cx2-r+2} ${cy+1} Z`} fill="#3A2818"/>
        <ellipse cx={cx1} cy={cy+2} rx={r-2} ry={r-2} fill={fill} />
        <ellipse cx={cx2} cy={cy+2} rx={r-2} ry={r-2} fill={fill} />
      </g>
    );
  }
  if (expression === 'wink') {
    return (
      <g>
        <ellipse cx={cx1} cy={cy} rx={r-1} ry={r} fill={fill} />
        <circle cx={cx1-1} cy={cy-2} r="1.5" fill="#fff" />
        <path d={`M ${cx2-r} ${cy+1} Q ${cx2} ${cy-r-1} ${cx2+r} ${cy+1}`} fill="none" stroke={fill} strokeWidth="3" strokeLinecap="round" />
      </g>
    );
  }
  // normal
  return (
    <g>
      <ellipse cx={cx1} cy={cy} rx={r-1} ry={r} fill={fill} />
      <ellipse cx={cx2} cy={cy} rx={r-1} ry={r} fill={fill} />
      <circle cx={cx1-1} cy={cy-2} r="1.4" fill="#fff" />
      <circle cx={cx2-1} cy={cy-2} r="1.4" fill="#fff" />
    </g>
  );
}

// Mouth helper
function Mouth({ kind = 'smile', cx = 50, cy = 65, fill = '#3A2818' }) {
  if (kind === 'smile') return <path d={`M ${cx-7} ${cy} Q ${cx} ${cy+8} ${cx+7} ${cy}`} fill="none" stroke={fill} strokeWidth="2.5" strokeLinecap="round" />;
  if (kind === 'big-smile') return <path d={`M ${cx-9} ${cy-2} Q ${cx} ${cy+10} ${cx+9} ${cy-2} Q ${cx} ${cy+3} ${cx-9} ${cy-2} Z`} fill="#E87B5B" stroke={fill} strokeWidth="2" />;
  if (kind === 'frown') return <path d={`M ${cx-7} ${cy+4} Q ${cx} ${cy-3} ${cx+7} ${cy+4}`} fill="none" stroke={fill} strokeWidth="2.5" strokeLinecap="round" />;
  if (kind === 'o') return <ellipse cx={cx} cy={cy+2} rx="5" ry="6" fill="#7A2D1F" />;
  if (kind === 'small-frown') return <path d={`M ${cx-4} ${cy+2} Q ${cx} ${cy-1} ${cx+4} ${cy+2}`} fill="none" stroke={fill} strokeWidth="2.5" strokeLinecap="round" />;
  if (kind === 'angry') return <path d={`M ${cx-7} ${cy+3} Q ${cx} ${cy-4} ${cx+7} ${cy+3} Q ${cx} ${cy} ${cx-7} ${cy+3}`} fill="#7A2D1F" stroke={fill} strokeWidth="2" />;
  if (kind === 'shake') return <path d={`M ${cx-6} ${cy+2} q 2 -3 4 0 q 2 3 4 0`} fill="none" stroke={fill} strokeWidth="2.5" strokeLinecap="round" />;
  return <line x1={cx-5} y1={cy} x2={cx+5} y2={cy} stroke={fill} strokeWidth="2.5" strokeLinecap="round" />;
}

function Cheek({ cx, cy, color = '#F8B4C4', r = 5 }) {
  return <ellipse cx={cx} cy={cy} rx={r} ry={r-1.5} fill={color} opacity=".75" />;
}

// ============ FOX (happy) ============
function FoxAvatar({ size = 120, expression = 'happy', style = {}, mood = 'happy' }) {
  const mouthMap = { happy: 'big-smile', sad: 'frown', angry: 'angry', surprise: 'o', fear: 'shake', grievance: 'small-frown' };
  const eyeMap = { happy: 'happy', sad: 'sad', angry: 'angry', surprise: 'wide', fear: 'wide', grievance: 'sad' };
  const m = expression === 'happy' ? 'big-smile' : (mouthMap[mood] || 'smile');
  const e = expression === 'happy' ? 'happy' : (eyeMap[mood] || 'normal');
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} style={style}>
      {/* Ears */}
      <path d="M 22 28 L 14 8 L 36 22 Z" fill="#FF9A3D" stroke="#3A2818" strokeWidth="2" strokeLinejoin="round"/>
      <path d="M 78 28 L 86 8 L 64 22 Z" fill="#FF9A3D" stroke="#3A2818" strokeWidth="2" strokeLinejoin="round"/>
      <path d="M 22 26 L 17 14 L 30 22 Z" fill="#FFD8A8" />
      <path d="M 78 26 L 83 14 L 70 22 Z" fill="#FFD8A8" />
      {/* Head */}
      <ellipse cx="50" cy="55" rx="34" ry="32" fill="#FFB347" stroke="#3A2818" strokeWidth="2.5"/>
      {/* Face mask */}
      <path d="M 30 50 Q 50 90 70 50 Q 60 60 50 60 Q 40 60 30 50" fill="#FFF1D8"/>
      {/* Eyes */}
      <Eyes expression={e} />
      {/* Cheeks */}
      <Cheek cx="26" cy="62" />
      <Cheek cx="74" cy="62" />
      {/* Nose */}
      <ellipse cx="50" cy="60" rx="3" ry="2.4" fill="#3A2818"/>
      {/* Mouth */}
      <Mouth kind={m} cx={50} cy={68} />
      {/* tuft of fur */}
      <path d="M 45 24 Q 50 18 55 24 Q 50 22 45 24" fill="#FFD8A8" />
    </svg>
  );
}

// ============ BEAR (sad) ============
function BearAvatar({ size = 120, expression = 'sad', style = {}, mood = 'sad' }) {
  const mouthMap = { happy: 'smile', sad: 'frown', angry: 'angry', surprise: 'o', fear: 'shake', grievance: 'small-frown' };
  const eyeMap = { happy: 'happy', sad: 'teary', angry: 'angry', surprise: 'wide', fear: 'wide', grievance: 'sad' };
  const m = expression === 'sad' ? 'frown' : (mouthMap[mood] || 'smile');
  const e = expression === 'sad' ? 'teary' : (eyeMap[mood] || 'normal');
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} style={style}>
      {/* Ears */}
      <circle cx="22" cy="22" r="11" fill="#A37A55" stroke="#3A2818" strokeWidth="2"/>
      <circle cx="78" cy="22" r="11" fill="#A37A55" stroke="#3A2818" strokeWidth="2"/>
      <circle cx="22" cy="22" r="5" fill="#E5BFA0"/>
      <circle cx="78" cy="22" r="5" fill="#E5BFA0"/>
      {/* Head */}
      <circle cx="50" cy="55" r="34" fill="#C99B6B" stroke="#3A2818" strokeWidth="2.5"/>
      {/* Snout */}
      <ellipse cx="50" cy="65" rx="14" ry="10" fill="#F5DDB8"/>
      {/* Eyes */}
      <Eyes expression={e} cy={48}/>
      {/* Cheeks */}
      <Cheek cx="22" cy="58" color="#F8B4C4" />
      <Cheek cx="78" cy="58" color="#F8B4C4" />
      {/* Nose */}
      <ellipse cx="50" cy="60" rx="4" ry="3" fill="#3A2818"/>
      {/* Mouth */}
      <Mouth kind={m} cx={50} cy={70}/>
    </svg>
  );
}

// ============ LION (angry) ============
function LionAvatar({ size = 120, expression = 'angry', style = {}, mood = 'angry' }) {
  const mouthMap = { happy: 'big-smile', sad: 'frown', angry: 'angry', surprise: 'o', fear: 'shake', grievance: 'small-frown' };
  const eyeMap = { happy: 'happy', sad: 'sad', angry: 'angry', surprise: 'wide', fear: 'wide', grievance: 'sad' };
  const m = expression === 'angry' ? 'angry' : (mouthMap[mood] || 'smile');
  const e = expression === 'angry' ? 'angry' : (eyeMap[mood] || 'normal');
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} style={style}>
      {/* Mane - puffy circles around */}
      <g fill="#C66A35" stroke="#3A2818" strokeWidth="1.5">
        <circle cx="20" cy="40" r="12"/>
        <circle cx="20" cy="62" r="11"/>
        <circle cx="80" cy="40" r="12"/>
        <circle cx="80" cy="62" r="11"/>
        <circle cx="32" cy="22" r="11"/>
        <circle cx="68" cy="22" r="11"/>
        <circle cx="50" cy="18" r="11"/>
        <circle cx="32" cy="80" r="10"/>
        <circle cx="68" cy="80" r="10"/>
      </g>
      {/* Head */}
      <circle cx="50" cy="52" r="28" fill="#FFCC80" stroke="#3A2818" strokeWidth="2.5"/>
      {/* Snout */}
      <ellipse cx="50" cy="60" rx="12" ry="8" fill="#FFE5B8"/>
      {/* Eyes */}
      <Eyes expression={e} cy={48}/>
      {/* Cheeks */}
      <Cheek cx="26" cy="55" color="#E87B5B" />
      <Cheek cx="74" cy="55" color="#E87B5B" />
      {/* Nose - heart shape */}
      <path d="M 46 56 Q 44 53 46 52 Q 50 53 50 57 Q 50 53 54 52 Q 56 53 54 56 L 50 60 Z" fill="#3A2818"/>
      {/* Mouth */}
      <Mouth kind={m} cx={50} cy={68}/>
      {/* Anger marks if angry */}
      {expression === 'angry' && (
        <g fill="#E87B5B">
          <path d="M 14 18 L 22 18 M 14 22 L 20 26 M 18 14 L 22 20" stroke="#E87B5B" strokeWidth="2" strokeLinecap="round"/>
        </g>
      )}
    </svg>
  );
}

// ============ OWL (surprise) ============
function OwlAvatar({ size = 120, expression = 'surprise', style = {}, mood = 'surprise' }) {
  const mouthMap = { happy: 'smile', sad: 'frown', angry: 'angry', surprise: 'o', fear: 'shake', grievance: 'small-frown' };
  const m = expression === 'surprise' ? 'o' : (mouthMap[mood] || 'smile');
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} style={style}>
      {/* Head/body merged */}
      <ellipse cx="50" cy="56" rx="36" ry="34" fill="#B89FE5" stroke="#3A2818" strokeWidth="2.5"/>
      {/* Tufts */}
      <path d="M 22 28 L 14 14 L 30 22 Z" fill="#9580C4" stroke="#3A2818" strokeWidth="2" strokeLinejoin="round"/>
      <path d="M 78 28 L 86 14 L 70 22 Z" fill="#9580C4" stroke="#3A2818" strokeWidth="2" strokeLinejoin="round"/>
      {/* Belly */}
      <ellipse cx="50" cy="68" rx="22" ry="18" fill="#E2D5F4"/>
      {/* Eye disks - large */}
      <circle cx="34" cy="48" r="14" fill="#FFFBF2" stroke="#3A2818" strokeWidth="2"/>
      <circle cx="66" cy="48" r="14" fill="#FFFBF2" stroke="#3A2818" strokeWidth="2"/>
      {/* Pupils based on expression */}
      {expression === 'surprise' || mood === 'surprise' ? (
        <g>
          <circle cx="34" cy="48" r="6" fill="#3A2818"/>
          <circle cx="66" cy="48" r="6" fill="#3A2818"/>
          <circle cx="32" cy="46" r="2" fill="#fff"/>
          <circle cx="64" cy="46" r="2" fill="#fff"/>
        </g>
      ) : (
        <g>
          <circle cx="34" cy="48" r="3.5" fill="#3A2818"/>
          <circle cx="66" cy="48" r="3.5" fill="#3A2818"/>
        </g>
      )}
      {/* Beak */}
      <path d="M 46 60 L 54 60 L 50 70 Z" fill="#FFB347" stroke="#3A2818" strokeWidth="1.5" strokeLinejoin="round"/>
      {/* Cheeks */}
      <Cheek cx="22" cy="62" />
      <Cheek cx="78" cy="62" />
    </svg>
  );
}

// ============ RABBIT (fear) ============
function RabbitAvatar({ size = 120, expression = 'fear', style = {}, mood = 'fear' }) {
  const mouthMap = { happy: 'smile', sad: 'frown', angry: 'angry', surprise: 'o', fear: 'shake', grievance: 'small-frown' };
  const eyeMap = { happy: 'happy', sad: 'sad', angry: 'angry', surprise: 'wide', fear: 'wide', grievance: 'sad' };
  const m = expression === 'fear' ? 'shake' : (mouthMap[mood] || 'smile');
  const e = expression === 'fear' ? 'wide' : (eyeMap[mood] || 'normal');
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} style={style}>
      {/* Ears */}
      <ellipse cx="36" cy="18" rx="6" ry="16" fill="#FFFBF2" stroke="#3A2818" strokeWidth="2"/>
      <ellipse cx="64" cy="18" rx="6" ry="16" fill="#FFFBF2" stroke="#3A2818" strokeWidth="2"/>
      <ellipse cx="36" cy="20" rx="2.5" ry="10" fill="#F8B4C4"/>
      <ellipse cx="64" cy="20" rx="2.5" ry="10" fill="#F8B4C4"/>
      {/* Head */}
      <ellipse cx="50" cy="58" rx="32" ry="30" fill="#FFFBF2" stroke="#3A2818" strokeWidth="2.5"/>
      {/* Eyes */}
      <Eyes expression={e} cy={52}/>
      {/* Cheeks */}
      <Cheek cx="22" cy="64" />
      <Cheek cx="78" cy="64" />
      {/* Nose */}
      <path d="M 46 62 L 54 62 L 50 66 Z" fill="#F8B4C4" stroke="#3A2818" strokeWidth="1.5"/>
      {/* Mouth - tiny Y */}
      <path d="M 50 67 L 50 70 M 50 70 Q 46 73 44 71 M 50 70 Q 54 73 56 71" fill="none" stroke="#3A2818" strokeWidth="1.8" strokeLinecap="round"/>
      {/* Whiskers */}
      <g stroke="#A89880" strokeWidth="1" strokeLinecap="round">
        <line x1="14" y1="68" x2="32" y2="66"/>
        <line x1="14" y1="72" x2="32" y2="70"/>
        <line x1="86" y1="68" x2="68" y2="66"/>
        <line x1="86" y1="72" x2="68" y2="70"/>
      </g>
      {/* Shake mark if fear */}
      {expression === 'fear' && (
        <g fill="#88D0B0">
          <text x="80" y="22" fontSize="14" fontWeight="900">!</text>
        </g>
      )}
    </svg>
  );
}

// ============ HEDGEHOG (grievance) ============
function HedgehogAvatar({ size = 120, expression = 'grievance', style = {}, mood = 'grievance' }) {
  const mouthMap = { happy: 'smile', sad: 'frown', angry: 'angry', surprise: 'o', fear: 'shake', grievance: 'small-frown' };
  const eyeMap = { happy: 'happy', sad: 'teary', angry: 'angry', surprise: 'wide', fear: 'wide', grievance: 'sad' };
  const m = expression === 'grievance' ? 'small-frown' : (mouthMap[mood] || 'smile');
  const e = expression === 'grievance' ? 'sad' : (eyeMap[mood] || 'normal');
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} style={style}>
      {/* Spiky body */}
      <g fill="#8D6E4D" stroke="#3A2818" strokeWidth="1.5" strokeLinejoin="round">
        <polygon points="20,40 12,32 24,30"/>
        <polygon points="22,28 18,16 30,22"/>
        <polygon points="34,18 32,8 42,18"/>
        <polygon points="50,12 48,4 58,18"/>
        <polygon points="66,18 70,8 72,18"/>
        <polygon points="78,28 84,16 76,22"/>
        <polygon points="80,40 88,32 76,30"/>
        <polygon points="80,54 90,52 78,46"/>
        <polygon points="78,68 88,72 76,62"/>
      </g>
      {/* Body */}
      <ellipse cx="50" cy="58" rx="32" ry="28" fill="#A37A55" stroke="#3A2818" strokeWidth="2.5"/>
      {/* Face area lighter */}
      <ellipse cx="50" cy="62" rx="22" ry="20" fill="#F5DDB8"/>
      {/* Eyes */}
      <Eyes expression={e} cy={56}/>
      {/* Cheeks */}
      <Cheek cx="28" cy="66" />
      <Cheek cx="72" cy="66" />
      {/* Nose - small black point */}
      <ellipse cx="50" cy="68" rx="3" ry="2.4" fill="#3A2818"/>
      {/* Mouth */}
      <Mouth kind={m} cx={50} cy={75}/>
    </svg>
  );
}

const ANIMAL_AVATARS = {
  fox: FoxAvatar,
  bear: BearAvatar,
  lion: LionAvatar,
  owl: OwlAvatar,
  rabbit: RabbitAvatar,
  hedgehog: HedgehogAvatar,
};

function Animal({ id, mood, expression, size = 120, style = {} }) {
  const C = ANIMAL_AVATARS[id];
  if (!C) return null;
  return <C size={size} mood={mood || ANIMALS[id].emotion} expression={expression || ANIMALS[id].emotion} style={style} />;
}

// Export to global so other babel scripts can use
Object.assign(window, {
  ANIMALS, ANIMAL_LIST, EMOTION_LIST, animalByEmotion,
  Animal, FoxAvatar, BearAvatar, LionAvatar, OwlAvatar, RabbitAvatar, HedgehogAvatar,
  Eyes, Mouth, Cheek,
});
