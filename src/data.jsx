// Data: scenarios, regulation tips, empathy questions, etc.

const T = {
  app_title: { zh: '彩虹心情小镇', en: 'Rainbow Feelings Town' },
  start: { zh: '开始探险', en: 'Start' },
  next: { zh: '下一题', en: 'Next' },
  done: { zh: '完成', en: 'Done' },
  back_home: { zh: '回小镇', en: 'Back to Town' },
};

// Scenarios for emotion trigger garden
const SCENARIOS = [
  { id:'s1', emotion:'happy', zh:'生日那天，朋友送你一个大蛋糕。', en:'On your birthday, a friend gives you a big cake.', icon:'🎂' },
  { id:'s2', emotion:'sad', zh:'最喜欢的玩具不小心摔坏了。', en:'Your favorite toy accidentally breaks.', icon:'🧸' },
  { id:'s3', emotion:'angry', zh:'有人没经过你同意拿走了你的画。', en:'Someone takes your drawing without asking.', icon:'🎨' },
  { id:'s4', emotion:'surprise', zh:'打开盒子，里面跳出一只可爱小狗！', en:'You open a box and a puppy jumps out!', icon:'🎁' },
  { id:'s5', emotion:'fear', zh:'晚上一个人在房间，外面突然有声音。', en:'Alone at night, a sudden noise outside.', icon:'🌙' },
  { id:'s6', emotion:'grievance', zh:'明明没做错事，却被妈妈批评了。', en:"You didn't do wrong, but got scolded.", icon:'💧' },
  { id:'s7', emotion:'happy', zh:'第一次自己骑会了小自行车。', en:'You ride a bike on your own for the first time.', icon:'🚲' },
  { id:'s8', emotion:'fear', zh:'要在很多人面前唱歌。', en:'You have to sing in front of lots of people.', icon:'🎤' },
];

// Regulation tips per emotion
const REGULATION = {
  angry: [
    { zh:'深呼吸 5 次', en:'Take 5 deep breaths', icon:'🌬️', tag:'breathe' },
    { zh:'数到 10', en:'Count to 10', icon:'🔢', tag:'count' },
    { zh:'捏一捏小泡泡', en:'Pop some bubbles', icon:'🫧', tag:'pop' },
    { zh:'撕一张废纸', en:'Tear scrap paper', icon:'📄', tag:'tear' },
  ],
  sad: [
    { zh:'抱一抱玩偶', en:'Hug your plush', icon:'🤗', tag:'hug' },
    { zh:'画出难过', en:'Draw your sadness', icon:'🖍️', tag:'draw' },
    { zh:'告诉信任的人', en:'Tell someone you trust', icon:'🗣️', tag:'tell' },
    { zh:'听一首温柔的歌', en:'Listen to a gentle song', icon:'🎵', tag:'music' },
  ],
  fear: [
    { zh:'抱住自己', en:'Hug yourself', icon:'🫂', tag:'self-hug' },
    { zh:'打开一盏小灯', en:'Turn on a small light', icon:'💡', tag:'light' },
    { zh:'呼吸像吹蜡烛', en:'Breathe like blowing candles', icon:'🕯️', tag:'breathe' },
    { zh:'找大人陪伴', en:'Find a grown-up', icon:'👨‍👩‍👧', tag:'adult' },
  ],
  grievance: [
    { zh:'说出"我难过了"', en:"Say 'I feel hurt'", icon:'💬', tag:'speak' },
    { zh:'写/画下来', en:'Write or draw it', icon:'📝', tag:'write' },
    { zh:'抱抱自己', en:'Hug yourself', icon:'🫂', tag:'self-hug' },
    { zh:'喝点温水', en:'Sip warm water', icon:'🥛', tag:'water' },
  ],
  surprise: [
    { zh:'眨眨眼睛', en:'Blink slowly', icon:'👁️', tag:'blink' },
    { zh:'笑一笑', en:'Smile', icon:'😊', tag:'smile' },
    { zh:'告诉朋友你的发现', en:'Share with a friend', icon:'🗣️', tag:'share' },
  ],
  happy: [
    { zh:'记下来这一刻', en:'Capture this moment', icon:'📔', tag:'note' },
    { zh:'分享给朋友', en:'Share with a friend', icon:'🤝', tag:'share' },
    { zh:'跳一跳', en:'Do a little jump', icon:'🦘', tag:'jump' },
  ],
};

// Empathy questions
const EMPATHY = [
  {
    id:'e1',
    zh:'兔妹妹的气球飞走了，她在哭。你会怎么做？',
    en:"Bunny's balloon flew away. She is crying. What would you do?",
    actor: 'rabbit',
    actorMood: 'sad',
    options: [
      { zh:'走过去抱抱她', en:'Go and hug her', good: true, hint:'温柔的抱抱让她感到安全 💛' },
      { zh:'说"别哭，这有什么"', en:'Say "stop crying, it\'s nothing"', good: false, hint:'这会让她更难过' },
      { zh:'分享我的玩具给她', en:'Share my toy with her', good: true, hint:'分享让她感到被关心 ✨' },
      { zh:'走开不理她', en:'Walk away', good: false, hint:'她会更孤单' },
    ],
  },
  {
    id:'e2',
    zh:'小狮的积木被推倒了，他很生气。你会怎么做？',
    en:"Lion's blocks got knocked over. He's angry. What would you do?",
    actor: 'lion',
    actorMood: 'angry',
    options: [
      { zh:'帮他一起重建', en:'Help rebuild together', good: true, hint:'陪伴是最好的礼物' },
      { zh:'笑话他生气的样子', en:'Laugh at him', good: false, hint:'这会让他更生气' },
      { zh:'告诉他："我懂你的难过"', en:'Say "I understand"', good: true, hint:'共情先于解决问题' },
    ],
  },
  {
    id:'e3',
    zh:'刺猬被冤枉了，自己缩成了一团。你会怎么做？',
    en:"Hedgehog got blamed unfairly and curled up. What would you do?",
    actor: 'hedgehog',
    actorMood: 'grievance',
    options: [
      { zh:'安静地坐在他旁边', en:'Sit quietly nearby', good: true, hint:'有时候陪伴就够了' },
      { zh:'说："我相信你"', en:'Say "I believe you"', good: true, hint:'被相信的感觉真好' },
      { zh:'让他自己哭一会儿就好', en:"Let him cry alone", good: false, hint:'孤单的难过最难受' },
    ],
  },
];

// Recognition items - guess emotion from animal face
const RECOGNITION = [
  { animalId: 'fox',     correctEmotion: 'happy',     hint_zh:'嘴角往上翘，眼睛弯弯的', hint_en:'Mouth up, eyes curved' },
  { animalId: 'bear',    correctEmotion: 'sad',       hint_zh:'眼里有泪、嘴往下', hint_en:'Tears in eyes, frown' },
  { animalId: 'lion',    correctEmotion: 'angry',     hint_zh:'眉毛皱、嘴鼓鼓', hint_en:'Furrowed brows, puffy mouth' },
  { animalId: 'owl',     correctEmotion: 'surprise',  hint_zh:'眼睛瞪大、嘴张开', hint_en:'Eyes wide, mouth open' },
  { animalId: 'rabbit',  correctEmotion: 'fear',      hint_zh:'眼睛大、嘴在抖', hint_en:'Eyes wide, mouth trembling' },
  { animalId: 'hedgehog',correctEmotion: 'grievance', hint_zh:'撅嘴、低头', hint_en:'Pout, head low' },
];

// Emotion display names (the feeling itself, not the color)
const EMOTION_NAME = {
  happy:     { zh:'高兴', en:'happy' },
  sad:       { zh:'悲伤', en:'sad' },
  angry:     { zh:'生气', en:'angry' },
  surprise:  { zh:'惊讶', en:'surprised' },
  fear:      { zh:'害怕', en:'scared' },
  grievance: { zh:'委屈', en:'wronged' },
};

// Color mapping for "emotion → color"
const EMOTION_COLOR = {
  happy: { zh:'阳光黄', en:'Sunny yellow', color:'#FFB347' },
  sad: { zh:'安静蓝', en:'Quiet blue', color:'#8FA8C9' },
  angry: { zh:'火山红', en:'Volcano red', color:'#E87B5B' },
  surprise: { zh:'闪电紫', en:'Lightning purple', color:'#B89FE5' },
  fear: { zh:'薄荷绿', en:'Mint green', color:'#88D0B0' },
  grievance: { zh:'樱桃粉', en:'Cherry pink', color:'#E5A8B5' },
};

// Stations on the town map (positions in % of stage)
const STATIONS = [
  { id: 'recognition', x: 22, y: 38, label_zh:'情绪识别馆', label_en:'Mirror Hall', emoji:'🪞', tone:'#FFB347' },
  { id: 'garden',      x: 50, y: 30, label_zh:'情绪触发花园', label_en:'Trigger Garden', emoji:'🌷', tone:'#88D0B0' },
  { id: 'regulation',  x: 76, y: 40, label_zh:'情绪调节屋', label_en:'Calming Cottage', emoji:'🏠', tone:'#B89FE5' },
  { id: 'diary',       x: 30, y: 62, label_zh:'心情日记本', label_en:'Mood Diary', emoji:'📖', tone:'#F8B4C4' },
  { id: 'empathy',     x: 60, y: 65, label_zh:'共情树洞', label_en:'Empathy Tree', emoji:'🌳', tone:'#7DBE6C' },
  { id: 'report',      x: 85, y: 70, label_zh:'今日报告', label_en:'Today\'s Report', emoji:'⭐', tone:'#FFD24D' },
];

// Pet name sayings - for personalization
const SAYINGS = {
  welcome: { zh: (n)=>`欢迎回到小镇，${n}！`, en: (n)=>`Welcome back, ${n}!` },
};

// Body sensations - where in the body do you feel this?
const BODY_SENSATIONS = {
  happy: [
    { zh:'嘴巴像小月亮一样翘起来', en:'Mouth curves up like a moon', anchor:'mouth' },
    { zh:'心里轻轻跳，像小鼓', en:'Heart taps lightly', anchor:'chest' },
    { zh:'手脚想动来动去', en:'Arms and legs want to move', anchor:'hand' },
  ],
  sad: [
    { zh:'眼睛酸酸的，要流眼泪', en:'Eyes sting, tears come', anchor:'eye' },
    { zh:'肩膀垮下来', en:'Shoulders droop', anchor:'shoulder' },
    { zh:'胸口闷闷的', en:'Chest feels heavy', anchor:'chest' },
  ],
  angry: [
    { zh:'脸热热的', en:'Face feels hot', anchor:'face' },
    { zh:'心脏跳得很快', en:'Heart pounds fast', anchor:'chest' },
    { zh:'拳头握得紧紧的', en:'Fists clench tight', anchor:'hand' },
  ],
  surprise: [
    { zh:'眼睛睁得大大的', en:'Eyes open wide', anchor:'eye' },
    { zh:'嘴巴张成"O"', en:'Mouth forms an O', anchor:'mouth' },
    { zh:'屏住呼吸', en:'Holding breath', anchor:'chest' },
  ],
  fear: [
    { zh:'肚子紧紧的', en:'Tummy feels tight', anchor:'belly' },
    { zh:'手发抖', en:'Hands tremble', anchor:'hand' },
    { zh:'心跳咚咚', en:'Heart thumps loud', anchor:'chest' },
  ],
  grievance: [
    { zh:'鼻子酸酸的', en:'Nose tingles', anchor:'nose' },
    { zh:'撅起小嘴巴', en:'Lips pout', anchor:'mouth' },
    { zh:'想缩成小球', en:'Want to curl up', anchor:'curl' },
  ],
};

const TIERS = {
  1: { id:1, label_zh:'认识情绪', label_en:'Know Feelings', age:'3–4', emoji:'🌱',
       description_zh:'看表情、说名字、感受身体的变化',
       description_en:'Spot faces, name feelings, notice body cues',
       stations: ['recognition', 'diary', 'report'] },
  2: { id:2, label_zh:'理解情绪', label_en:'Understand', age:'4–5', emoji:'🌿',
       description_zh:'什么事会带来什么情绪？',
       description_en:'What things bring which feelings?',
       stations: ['recognition', 'garden', 'diary', 'report'] },
  3: { id:3, label_zh:'调节与共情', label_en:'Regulate & Empathize', age:'5–6', emoji:'🌳',
       description_zh:'冷静一下、帮助朋友',
       description_en:'Calm down, help friends',
       stations: ['recognition', 'garden', 'regulation', 'diary', 'empathy', 'report'] },
};

const MOOD_OPTIONS = [
  { id:'calm',    zh:'平静',   en:'Calm',         icon:'😊', emotion:'happy' },
  { id:'happy',   zh:'高兴',   en:'Happy',        icon:'😄', emotion:'happy' },
  { id:'annoyed', zh:'有点烦', en:'A bit annoyed',icon:'😤', emotion:'angry' },
  { id:'sad',     zh:'难过',   en:'Sad',          icon:'😢', emotion:'sad' },
  { id:'angry',   zh:'生气',   en:'Angry',        icon:'😠', emotion:'angry' },
  { id:'fear',    zh:'害怕',   en:'Scared',       icon:'😨', emotion:'fear' },
  { id:'nervous', zh:'紧张',   en:'Nervous',      icon:'😰', emotion:'fear' },
  { id:'other',   zh:'其他',   en:'Other',        icon:'🤔', emotion:'surprise' },
];

const AGE_GROUPS = [
  { id:'34', zh:'3 – 4 岁', en:'Age 3–4', tier:1 },
  { id:'45', zh:'4 – 5 岁', en:'Age 4–5', tier:2 },
  { id:'56', zh:'5 – 6 岁', en:'Age 5–6', tier:3 },
];

const IMITATION_HINTS = {
  happy: { zh:'嘴角往上翘，像小月亮 🌙', en:'Lift mouth corners like a moon 🌙' },
  sad: { zh:'嘴角往下，眉毛塌塌', en:'Mouth down, brows soft' },
  angry: { zh:'眉头皱起来，鼓起腮帮', en:'Furrow brow, puff cheeks' },
  surprise: { zh:'嘴张成 O，眼睛瞪圆', en:'Mouth O, eyes wide' },
  fear: { zh:'眉毛往上挑，咬咬嘴唇', en:'Brows up, bite lip' },
  grievance: { zh:'撅起小嘴巴，低低头', en:'Pout lips, head low' },
};

Object.assign(window, {
  BODY_SENSATIONS, TIERS, MOOD_OPTIONS, AGE_GROUPS, IMITATION_HINTS, EMOTION_NAME,
});
