// ==================== 参悟 v28 · 3D 风水实景学堂（俯瞰全局 + 第一人称进屋 + 5大经典场景） ====================
const FS3D_SCENES = [
  {
    id: 'luantou',
    name: '1.山水峦头',
    title: '传统山水峦头 · 四象寻龙沙盘',
    books: '《葬书》（郭璞）·《撼龙经》（杨筠松）·《雪心赋》',
    intro: '先用「俯瞰」看清背山面水、左青龙右白虎格局，再切「第一人称」站在宅前亲眼看明堂与玉带水。',
    viewBird: { yaw: 0.55, pitch: 0.68, dist: 16.5, tx: 0, ty: 0.4, tz: 0 },
    viewFirst: { yaw: 0.05, pitch: 0.22, dist: 6.2, tx: 0, ty: 1.5, tz: 0.8 },
    blocks: [
      // 玄武靠山（后方正北高大主峰）
      { type: 'hill', x: 0, y: 0, z: -5.2, w: 7.2, h: 3.8, d: 3.4, color: '#4B635B', label: '玄武靠山' },
      // 左青龙砂（东侧绵延略高于白虎）
      { type: 'hill', x: -5.2, y: 0, z: -0.6, w: 2.6, h: 2.5, d: 7.8, color: '#5A7A6B', label: '青龙砂' },
      // 右白虎砂（西侧驯服略低）
      { type: 'hill', x: 5.2, y: 0, z: 0.2, w: 2.5, h: 1.8, d: 6.6, color: '#8A8476', label: '白虎砂' },
      // 前方案山（正南低平如几案）
      { type: 'hill', x: 0, y: 0, z: 6.4, w: 5.6, h: 1.35, d: 2.0, color: '#6E7F78', label: '朱雀案山' },
      // 玉带环腰水（弯抱明堂）
      { type: 'water', x: 0, y: 0.04, z: 3.4, w: 8.6, h: 0.08, d: 1.35, color: '#4A8AA8' },
      // 主宅穴位
      { type: 'box', x: 0, y: 0, z: -1.2, w: 2.4, h: 1.25, d: 1.8, color: '#C8A97E', roof: '#8E3224', label: '主宅' }
    ],
    hotspots: [
      { no: 1, title: '玄武垂头（靠山）', x: 0, y: 3.6, z: -5.0, fpYaw: 3.1,
        src: '《葬书》：「藏风聚气，得水为上」',
        points: ['房子后方有高大圆润靠山（或稳定高楼）挡住北风，叫「有靠」，主贵人撑腰、根基稳。', '忌讳：靠山破碎、悬崖或后方空荡下陷，主孤立无援、易漏气。'] },
      { no: 2, title: '青龙蜿蜒（左侧）', x: -5.0, y: 2.4, z: -0.5, fpYaw: -1.1,
        src: '《雪心赋》：「宁叫青龙高万丈，莫叫白虎抬头望」',
        points: ['站在屋前朝外看，左手边为青龙方，宜绵延环抱、略高于右侧白虎，主男主人事业顺、多贵人。', '口诀：青龙喜动喜生旺，高大有情最利文昌功名。'] },
      { no: 3, title: '白虎驯俯（右侧）', x: 5.0, y: 1.8, z: 0.2, fpYaw: 1.1,
        src: '《地理五诀》',
        points: ['右手边为白虎方，宜低平温顺、微微护卫，最忌「白虎抬头」（右边比左边高大逼压），易招口舌是非或血光破财。', '化解：若白虎偏高，可在左侧青龙方补高大绿植或稳重摆件平衡。'] },
      { no: 4, title: '朱雀明堂与玉带水', x: 0, y: 0.7, z: 3.4, fpYaw: 0.0,
        src: '《撼龙经》：「明堂容万马，水口要关锁」',
        points: ['屋前开阔平缓的区域叫「明堂」，前面有河流或道路呈半圆形环抱（玉带环腰），最能聚财留气！', '大忌：若弧线反过来凸向房子叫「反弓水/反弓路」，主散财伤丁。'] }
    ]
  },
  {
    id: 'city',
    name: '2.城市形煞',
    title: '现代城市外局 · 买房租房避坑 3D 街区',
    books: '《阳宅集成》·《地理五诀》· 现代形峦实战',
    intro: '俯瞰看整片街区道路与楼宇位置，切「第一人称」站阳台一眼看清天斩煞、路冲与壁刀。',
    viewBird: { yaw: 0.62, pitch: 0.66, dist: 16.5, tx: 0, ty: 0.5, tz: 0 },
    viewFirst: { yaw: 0.0, pitch: 0.08, dist: 4.5, tx: 0, ty: 1.6, tz: 0.4 },
    blocks: [
      // 主宅楼
      { type: 'box', x: 0, y: 0, z: -2.4, w: 3.2, h: 2.8, d: 2.2, color: '#D6C6AE', roof: '#8E3224', label: '我方住宅' },
      // 直冲马路（枪煞/路冲）
      { type: 'road', x: 0, y: 0.03, z: 3.0, w: 1.5, h: 0.05, d: 7.4, color: '#6E7275' },
      // 对面两栋高楼夹缝（天斩煞）
      { type: 'box', x: -2.2, y: 0, z: 4.4, w: 2.3, h: 5.2, d: 2.0, color: '#7D878E', label: '高楼A' },
      { type: 'box', x: 2.2, y: 0, z: 4.4, w: 2.3, h: 5.2, d: 2.0, color: '#7D878E', label: '高楼B' },
      // 右侧斜切高楼（壁刀煞）
      { type: 'box', x: 4.6, y: 0, z: -0.6, w: 1.2, h: 4.4, d: 3.6, color: '#9E7369', label: '壁刀楼' },
      // 左侧小公园明堂
      { type: 'water', x: -4.4, y: 0.03, z: -0.4, w: 3.0, h: 0.06, d: 3.4, color: '#6A9976', label: '绿地明堂' }
    ],
    hotspots: [
      { no: 1, title: '直路冲宅（枪煞/路冲）', x: 0, y: 0.5, z: 2.2, fpYaw: 0.0,
        src: '《阳宅集成》：「一条直路一条枪」',
        points: ['笔直马路正冲大门或阳台，车流气流直扑而来，主家宅不宁、易有突发意外或破财。', '化解：阳台/门口设常绿阔叶植物屏障、玄关屏风缓冲，或挂凸面八卦镜（慎用，勿正对邻家门）。'] },
      { no: 2, title: '两楼夹缝（天斩煞）', x: 0, y: 3.2, z: 4.4, fpYaw: 0.0,
        src: '现代阳宅形煞重忌',
        points: ['对面两栋高楼之间留出一条窄缝正对自家窗户，强风如刀劈来（狭管效应），易致头痛失眠、事业受阻。', '化解：常拉厚窗帘、窗台摆茂密绿植或铜麒麟/泰山石敢当稳气。'] },
      { no: 3, title: '墙角直切（壁刀煞）', x: 4.2, y: 2.5, z: -0.6, fpYaw: 1.2,
        src: '《雪心赋》尖射形煞',
        points: ['邻楼薄墙侧面像刀刃一样正切向自家阳台或卧室，主家人易有开刀外伤或官非口舌。', '化解：切中卧室应调整床位避开直切线，并在窗边放置高大植物遮挡。'] },
      { no: 4, title: '绿地公园（吉明堂）', x: -4.4, y: 0.4, z: -0.4, fpYaw: -1.1,
        src: '《葬书》聚气明堂法',
        points: ['楼旁开阔绿化公园、广场无高大逼压，是最好的城市「明堂」，能缓冲煞气、聚人气财气。', '买房秘诀：优先选阳台朝向开阔公园、水景且无直路顶冲的楼栋！'] }
    ]
  },
  {
    id: 'house3',
    name: '3.三室两厅',
    title: '标准三室两厅 · 阳宅内部 3D 格局',
    books: '《阳宅三要》（门主灶）·《八宅明镜》·《沈氏玄空学》',
    intro: '俯瞰直接叠加九宫方位网，看清门、主卧、厨房位置；切「第一人称」进屋检查穿堂煞与财位！',
    viewBird: { yaw: 0.45, pitch: 0.82, dist: 15.5, tx: 0, ty: 0.2, tz: 0 },
    viewFirst: { yaw: 0.05, pitch: 0.12, dist: 4.2, tx: 0, ty: 1.1, tz: 2.8 },
    blocks: [
      // 地板底盘
      { type: 'floor', x: 0, y: 0, z: 0, w: 9.6, h: 0.12, d: 8.4, color: '#EFE9DC' },
      // 外墙（半高透视，方便俯瞰与第一人称看内部）
      { type: 'box', x: 0, y: 0.1, z: -4.1, w: 9.6, h: 1.6, d: 0.22, color: '#CFC6B6' },
      { type: 'box', x: -4.7, y: 0.1, z: 0, w: 0.22, h: 1.6, d: 8.4, color: '#CFC6B6' },
      { type: 'box', x: 4.7, y: 0.1, z: 0, w: 0.22, h: 1.6, d: 8.4, color: '#CFC6B6' },
      // 入户大门（正南）
      { type: 'box', x: 0, y: 0.1, z: 4.1, w: 1.6, h: 1.7, d: 0.24, color: '#A63A2B', label: '大门' },
      // 客厅沙发与明财位（中南）
      { type: 'box', x: -1.8, y: 0.1, z: 1.4, w: 2.2, h: 0.75, d: 1.0, color: '#8CA39A', label: '客厅' },
      { type: 'box', x: 2.6, y: 0.1, z: 2.8, w: 0.8, h: 1.1, d: 0.8, color: '#5A8F6B', label: '明财位' },
      // 主卧大床（西北乾位）
      { type: 'box', x: -2.8, y: 0.1, z: -2.4, w: 2.4, h: 0.65, d: 2.2, color: '#C9A87C', label: '主卧床' },
      // 厨房灶台（东北/东）
      { type: 'box', x: 3.1, y: 0.1, z: -2.6, w: 2.2, h: 0.9, d: 1.6, color: '#D47B5A', label: '厨房灶' },
      // 卫生间（正西/中偏右）
      { type: 'box', x: 3.2, y: 0.1, z: 0.2, w: 1.8, h: 1.0, d: 1.6, color: '#6D8BA0', label: '卫生间' },
      // 北阳台落地窗
      { type: 'water', x: 0, y: 0.15, z: -3.9, w: 3.2, h: 1.2, d: 0.15, color: '#8EC1D6', label: '北阳台' }
    ],
    hotspots: [
      { no: 1, title: '大门直通阳台（穿堂煞）', x: 0, y: 1.2, z: 3.8, fpYaw: 0.0,
        src: '《阳宅三要》：「门为气口，直出则泄」',
        points: ['一推开入户大门一眼望穿北阳台窗户，叫「穿堂煞」，吉气进门直接穿走留不住，主漏财难存钱。', '化解：在门口加设不透光玄关柜、屏风，或摆一盆高大阔叶绿植，让气流「曲则有情」绕进客厅！'] },
      { no: 2, title: '客厅对角线（明财位）', x: 2.6, y: 1.1, z: 2.8, fpYaw: 0.6,
        src: '《八宅明镜》聚气财位法',
        points: ['进门斜对角 45° 靠实墙的角落就是「明财位」，宜明亮、整洁、背后有实墙，放常绿发财树或保险柜最佳。', '大忌：财位放垃圾桶、空调直吹、背后是透明落地窗或堆满杂物。'] },
      { no: 3, title: '主卧床头（阳宅三要·主）', x: -2.8, y: 1.0, z: -2.4, fpYaw: -0.6,
        src: '《阳宅三要》：「主房宜静宜靠」',
        points: ['床头必须紧靠实墙（有靠山），忌背靠窗户、忌正对房门（门冲床）、忌头顶横梁压顶。', '忌讳：床头背面不要紧贴卫生间马桶墙或厨房灶台火墙。'] },
      { no: 4, title: '厨房灶台（阳宅三要·灶）', x: 3.1, y: 1.1, z: -2.6, fpYaw: 0.5,
        src: '《阳宅三要》：「灶主食禄与健康」',
        points: ['忌「开门见灶」（进门直接看到燃气灶主钱财多耗）、忌「水火相冲」（水槽紧贴灶头或正对冰箱）。', '宜：灶台靠实墙、通风洁净，尽量压在八宅凶方而火门朝向吉方。'] },
      { no: 5, title: '卫生间位置（忌占中宫）', x: 3.2, y: 1.1, z: 0.2, fpYaw: 1.0,
        src: '《沈氏玄空学》中宫皇极法',
        points: ['全屋正中央（太极中宫）最忌放卫生间或重物压住，叫「污秽中宫」，最伤家人肠胃与财运。', '卫生间门忌正对大门、卧室床头或餐桌，平时务必随手关门并保持排风干燥。'] }
    ]
  },
  {
    id: 'studio',
    name: '4.小户型避坑',
    title: '一居室/单身公寓 · 3D 租房避坑实景',
    books: '《八宅明镜》· 现代小户型实战',
    intro: '年轻人租房/买小户型最常踩的 4 大雷区，3D 视角一眼看透怎么用低成本软装化解。',
    viewBird: { yaw: 0.5, pitch: 0.78, dist: 13.5, tx: 0, ty: 0.2, tz: 0 },
    viewFirst: { yaw: 0.0, pitch: 0.12, dist: 3.8, tx: 0, ty: 1.0, tz: 2.2 },
    blocks: [
      { type: 'floor', x: 0, y: 0, z: 0, w: 7.4, h: 0.12, d: 7.4, color: '#EFE9DC' },
      { type: 'box', x: 0, y: 0.1, z: 3.6, w: 1.3, h: 1.6, d: 0.2, color: '#A63A2B', label: '入户门' },
      { type: 'box', x: -2.0, y: 0.1, z: -1.6, w: 2.2, h: 0.6, d: 2.4, color: '#C9A87C', label: '睡床' },
      { type: 'box', x: 0.6, y: 0.1, z: -1.6, w: 0.18, h: 1.5, d: 1.4, color: '#87B4C9', label: '对床镜' },
      { type: 'box', x: 2.2, y: 0.1, z: 1.8, w: 1.8, h: 1.0, d: 1.6, color: '#6D8BA0', label: '卫生间' },
      { type: 'box', x: -2.2, y: 0.1, z: 1.8, w: 1.8, h: 0.85, d: 0.9, color: '#7D9B8A', label: '文昌书桌' }
    ],
    hotspots: [
      { no: 1, title: '镜子正对睡床', x: 0.6, y: 1.2, z: -1.6, fpYaw: 0.3,
        src: '《阳宅集成》寝室禁忌',
        points: ['夜里半梦半醒看到镜中人影，极易受惊失眠、消耗心神，感情也易生猜忌。', '低成本化解：把镜子移到衣柜门内侧，或晚上睡觉时用布帘盖住。'] },
      { no: 2, title: '入户门紧贴卫生间', x: 2.2, y: 1.1, z: 1.8, fpYaw: 0.8,
        src: '《阳宅三要》气口避秽',
        points: ['小户型常见一进门右手就是厕所，秽气直接混入进门吉气。', '化解：厕所门常关、门口挂过膝棉麻门帘，内部放一盆耐阴绿萝或活性炭吸味。'] },
      { no: 3, title: '文昌书桌摆放（学习/事业）', x: -2.2, y: 1.0, z: 1.8, fpYaw: -0.7,
        src: '《沈氏玄空学》四绿文昌位',
        points: ['书桌最忌「背门而坐」（背后有人走动心神不宁、职场防小人），最好坐实墙、斜看房门与窗户。', '加分：桌左（青龙方）放台灯或书架略高于右侧，助专注力与考运！'] }
    ]
  },
  {
    id: 'shop',
    name: '5.商铺办公',
    title: '商铺 / 办公室招财布局 · 3D 实景',
    books: '《阳宅三要》·《沈氏玄空学》商业纳气法',
    intro: '做生意开店、摆老板桌的核心秘诀：前有明堂聚客、后有实墙靠山、收银台守在财位动线上。',
    viewBird: { yaw: 0.42, pitch: 0.76, dist: 14.5, tx: 0, ty: 0.2, tz: 0 },
    viewFirst: { yaw: 0.0, pitch: 0.12, dist: 4.4, tx: 0, ty: 1.1, tz: 2.8 },
    blocks: [
      { type: 'floor', x: 0, y: 0, z: 0, w: 8.8, h: 0.12, d: 8.2, color: '#EFE9DC' },
      { type: 'box', x: 0, y: 0.1, z: 4.0, w: 2.6, h: 1.7, d: 0.22, color: '#A63A2B', label: '宽敞店门' },
      { type: 'water', x: 0, y: 0.14, z: 2.2, w: 4.2, h: 0.05, d: 2.2, color: '#C6D9CE', label: '聚客明堂' },
      { type: 'box', x: 2.6, y: 0.1, z: -0.6, w: 2.0, h: 1.0, d: 1.2, color: '#C89B54', label: '收银/财台' },
      { type: 'box', x: -2.2, y: 0.1, z: -2.5, w: 2.6, h: 0.9, d: 1.3, color: '#5A6E68', label: '老板位' },
      { type: 'box', x: -2.2, y: 0.1, z: -3.9, w: 3.4, h: 1.8, d: 0.25, color: '#8C7A68', label: '背后靠墙' }
    ],
    hotspots: [
      { no: 1, title: '门前宽敞明堂（纳人气）', x: 0, y: 0.6, z: 2.4, fpYaw: 0.0,
        src: '商铺风水第一铁律：「气口宽敞，人流自聚」',
        points: ['店门内外一定要留出宽敞明亮的缓冲空间（内明堂），忌一进门就被柱子、货架堵死视线。', '灯光要明亮暖和，门前地面平整无积水坑洼。'] },
      { no: 2, title: '收银台（守财库位）', x: 2.6, y: 1.2, z: -0.6, fpYaw: 0.8,
        src: '《八宅明镜》白虎方迎客、财位守库',
        points: ['收银台宜设在进门斜对角有实墙依靠处，忌正对大门直冲（财来财去留不住），高度以齐胸护财为佳。', '台面保持整洁，忌放杂乱账单与枯萎花草。'] },
      { no: 3, title: '老板桌（坐实朝空）', x: -2.2, y: 1.2, z: -2.5, fpYaw: -0.5,
        src: '《阳宅三要》君主坐镇法',
        points: ['老板位必须在全局最稳的「坐实朝空」位置：背后靠实墙（忌背窗、背过道），眼观全店大门与财台，方能掌控全局、得下属信服。', '若背后迫不得已是窗户，必须拉厚百叶帘并在椅后放稳重矮柜作假靠山。'] }
    ]
  }
];

const FS3D_STATE = {
  sceneIdx: 0,
  mode: 'bird', // bird | first
  showGrid: true,
  yaw: 0.55,
  pitch: 0.68,
  dist: 16.5,
  tx: 0, ty: 0.4, tz: 0,
  activeHotspot: 0,
  screenPoints: [],
  rafId: null
};

function openFengshui3DModal(sceneIdx = 0) {
  FS3D_STATE.sceneIdx = sceneIdx;
  selectFS3DScene(sceneIdx, false);
  openOverlay('fengshui3dOverlay');
  setTimeout(() => {
    bindFS3DCanvasEvents();
    drawFS3DCanvas();
  }, 40);
}

function closeFengshui3DModal() {
  closeOverlay('fengshui3dOverlay');
}

function selectFS3DScene(idx, redraw = true) {
  FS3D_STATE.sceneIdx = Math.max(0, Math.min(FS3D_SCENES.length - 1, idx));
  FS3D_STATE.mode = 'bird';
  FS3D_STATE.activeHotspot = 0;
  const sc = FS3D_SCENES[FS3D_STATE.sceneIdx];
  Object.assign(FS3D_STATE, sc.viewBird);
  renderFS3DChrome();
  if (redraw) drawFS3DCanvas();
}

function setFS3DViewMode(mode) {
  FS3D_STATE.mode = mode === 'first' ? 'first' : 'bird';
  const sc = FS3D_SCENES[FS3D_STATE.sceneIdx];
  const target = FS3D_STATE.mode === 'first' ? sc.viewFirst : sc.viewBird;
  Object.assign(FS3D_STATE, target);
  renderFS3DChrome();
  drawFS3DCanvas();
}

function focusFS3DHotspot(hIdx) {
  const sc = FS3D_SCENES[FS3D_STATE.sceneIdx];
  if (!sc || !sc.hotspots[hIdx]) return;
  FS3D_STATE.activeHotspot = hIdx;
  const h = sc.hotspots[hIdx];
  if (FS3D_STATE.mode === 'first' && typeof h.fpYaw === 'number') {
    FS3D_STATE.yaw = h.fpYaw;
  } else {
    FS3D_STATE.yaw = Math.atan2(h.x, h.z) * 0.45 + 0.35;
  }
  renderFS3DChrome();
  drawFS3DCanvas();
}

function renderFS3DChrome() {
  const sc = FS3D_SCENES[FS3D_STATE.sceneIdx];
  const tabsEl = document.getElementById('fs3dSceneTabs');
  if (tabsEl) {
    tabsEl.innerHTML = FS3D_SCENES.map((s, i) => `<button class="chip ${i===FS3D_STATE.sceneIdx?'accent':''}" style="flex-shrink:0;padding:5px 11px;font-size:12.5px;" onclick="selectFS3DScene(${i})">${s.name}</button>`).join('');
  }
  const modeBar = document.getElementById('fs3dModeBar');
  if (modeBar) {
    modeBar.innerHTML = `
      <button class="pill-mini xs ${FS3D_STATE.mode==='bird'?'accent':''}" onclick="setFS3DViewMode('bird')">上帝俯瞰</button>
      <button class="pill-mini xs ${FS3D_STATE.mode==='first'?'seal':''}" onclick="setFS3DViewMode('first')">第一人称进屋</button>
      <button class="pill-mini xs ${FS3D_STATE.showGrid?'accent':''}" onclick="FS3D_STATE.showGrid=!FS3D_STATE.showGrid;renderFS3DChrome();drawFS3DCanvas()">九宫方位网</button>
    `;
  }
  const infoEl = document.getElementById('fs3dLessonBody');
  if (infoEl && sc) {
    const hs = sc.hotspots[FS3D_STATE.activeHotspot] || sc.hotspots[0];
    infoEl.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">
        <strong style="font-family:'Songti SC',serif;font-size:15.5px;">${sc.title}</strong>
        <button class="pill-mini xs accent" onclick="askAiAboutFS3D()">问 AI 深讲</button>
      </div>
      <div style="font-size:11.5px;color:var(--text-3);margin-bottom:8px;">权威依据：${sc.books}</div>
      <div class="no-scrollbar" style="display:flex;gap:6px;overflow-x:auto;padding-bottom:8px;">
        ${sc.hotspots.map((h, i) => `<button class="chip ${i===FS3D_STATE.activeHotspot?'seal':''}" style="flex-shrink:0;padding:4.5px 10px;font-size:12px;" onclick="focusFS3DHotspot(${i})">${h.no}. ${h.title.split('（')[0]}</button>`).join('')}
      </div>
      ${hs ? `
        <div class="kp-list">
          <div class="kp-item"><span class="kp-num hot">${hs.no}</span><div class="kp-body"><strong>${hs.title}</strong><div style="font-size:11.5px;color:var(--accent);margin:2px 0 4px;">原典：${hs.src}</div>${hs.points.map((p, k) => `<div style="margin-top:3px;">${k + 1}. ${p}</div>`).join('')}</div></div>
        </div>
      ` : ''}
    `;
  }
}

function askAiAboutFS3D() {
  const sc = FS3D_SCENES[FS3D_STATE.sceneIdx];
  const hs = sc?.hotspots?.[FS3D_STATE.activeHotspot];
  const prompt = `我正在「3D 风水实景学堂」学习【${sc.title}】中的「${hs?.title || ''}」，请结合 ${sc.books}，用 1、2、3 直观重点讲透：1. 怎么用肉眼和罗盘一眼认出；2. 现实生活里容易应验什么事；3. 最实用的低成本化解与布局法（不要废话）。`;
  openCanwuPanel(prompt, true);
}

function bindFS3DCanvasEvents() {
  const cv = document.getElementById('fs3dCanvas');
  if (!cv || cv._fs3dBound) return;
  cv._fs3dBound = true;
  let dragging = false, moved = false, lx = 0, ly = 0;
  cv.addEventListener('pointerdown', e => {
    dragging = true; moved = false; lx = e.clientX; ly = e.clientY;
    cv.setPointerCapture?.(e.pointerId);
  });
  cv.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - lx, dy = e.clientY - ly;
    if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
    lx = e.clientX; ly = e.clientY;
    FS3D_STATE.yaw -= dx * 0.011;
    FS3D_STATE.pitch = Math.max(0.06, Math.min(1.28, FS3D_STATE.pitch + dy * 0.008));
    drawFS3DCanvas();
  });
  cv.addEventListener('pointerup', e => {
    if (!moved) {
      const r = cv.getBoundingClientRect();
      const px = e.clientX - r.left, py = e.clientY - r.top;
      let hit = -1, bestD = 26;
      FS3D_STATE.screenPoints.forEach(sp => {
        const d = Math.hypot(sp.x - px, sp.y - py);
        if (d < bestD) { bestD = d; hit = sp.idx; }
      });
      if (hit >= 0) focusFS3DHotspot(hit);
    }
    dragging = false;
  });
  cv.addEventListener('pointercancel', () => { dragging = false; });
}

function drawFS3DCanvas() {
  const cv = document.getElementById('fs3dCanvas');
  if (!cv) return;
  const rect = cv.getBoundingClientRect();
  const W = Math.max(280, Math.round(rect.width)), H = Math.max(220, Math.round(rect.height));
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (cv.width !== W * dpr || cv.height !== H * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
  const ctx = cv.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const isNight = document.documentElement.getAttribute('data-theme') === 'night';
  // 水墨宣纸渐变天空
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  if (isNight) { sky.addColorStop(0, '#161A19'); sky.addColorStop(1, '#222826'); }
  else { sky.addColorStop(0, '#ECE7DC'); sky.addColorStop(1, '#F7F4ED'); }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  const { yaw, pitch, dist, tx, ty, tz } = FS3D_STATE;
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const fov = Math.min(W, H) * 1.15;

  const project = (x, y, z) => {
    const dx = x - tx, dy = y - ty, dz = z - tz;
    const rx = dx * cy - dz * sy;
    const rz1 = dx * sy + dz * cy;
    const ry = dy * cp - rz1 * sp;
    const rz = dy * sp + rz1 * cp + dist;
    if (rz < 0.35) return null;
    const s = fov / rz;
    return { x: W / 2 + rx * s, y: H / 2 - ry * s, z: rz, s };
  };

  // 绘制九宫八卦方位网格（北玄武、南朱雀、东青龙、西白虎）
  if (FS3D_STATE.showGrid) {
    ctx.strokeStyle = isNight ? 'rgba(156,224,208,0.16)' : 'rgba(58,95,86,0.18)';
    ctx.lineWidth = 1;
    for (let i = -6; i <= 6; i += 2) {
      const a = project(i, 0, -6), b = project(i, 0, 6);
      if (a && b) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
      const c = project(-6, 0, i), d = project(6, 0, i);
      if (c && d) { ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.stroke(); }
    }
    const dirs = [['北·坎(后)', 0, -7.2], ['南·离(前)', 0, 7.2], ['东·震(左)', -7.2, 0], ['西·兑(右)', 7.2, 0]];
    ctx.font = '600 11px "Songti SC", serif';
    ctx.fillStyle = isNight ? '#9CE0D0' : '#3A6B62';
    ctx.textAlign = 'center';
    dirs.forEach(([lbl, gx, gz]) => {
      const p = project(gx, 0.05, gz);
      if (p) ctx.fillText(lbl, p.x, p.y);
    });
  }

  // 构造所有 3D 面片并按深度排序（画家算法）
  const sc = FS3D_SCENES[FS3D_STATE.sceneIdx];
  const faces = [];
  const pushQuad = (pts3, fill, stroke, label, labelPos) => {
    const ps = pts3.map(p => project(p[0], p[1], p[2]));
    if (ps.some(p => !p)) return;
    const avgZ = ps.reduce((a, p) => a + p.z, 0) / ps.length;
    faces.push({ ps, fill, stroke, avgZ, label, labelPt: labelPos ? project(...labelPos) : null });
  };
  const shade = (hex, pct) => {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.min(255, Math.max(0, (n >> 16) + pct));
    const g = Math.min(255, Math.max(0, ((n >> 8) & 255) + pct));
    const b = Math.min(255, Math.max(0, (n & 255) + pct));
    return `rgb(${r},${g},${b})`;
  };

  (sc.blocks || []).forEach(b => {
    const x0 = b.x - b.w / 2, x1 = b.x + b.w / 2, y0 = b.y, y1 = b.y + b.h, z0 = b.z - b.d / 2, z1 = b.z + b.d / 2;
    const stroke = isNight ? 'rgba(255,255,255,0.14)' : 'rgba(30,34,32,0.18)';
    if (b.type === 'hill') {
      // 四棱锥山峰
      const peak = [b.x, y1, b.z];
      pushQuad([[x0,y0,z0],[x1,y0,z0],peak,peak], shade(b.color, -18), stroke);
      pushQuad([[x1,y0,z0],[x1,y0,z1],peak,peak], shade(b.color, -6), stroke);
      pushQuad([[x1,y0,z1],[x0,y0,z1],peak,peak], shade(b.color, 12), stroke);
      pushQuad([[x0,y0,z1],[x0,y0,z0],peak,peak], shade(b.color, 4), stroke, b.label, [b.x, y1 + 0.35, b.z]);
    } else {
      const topCol = b.roof || shade(b.color, 18);
      pushQuad([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]], topCol, stroke, b.label, [b.x, y1 + 0.25, b.z]);
      if (b.h > 0.14) {
        pushQuad([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]], shade(b.color, 6), stroke);
        pushQuad([[x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0]], shade(b.color, -10), stroke);
        pushQuad([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]], shade(b.color, -18), stroke);
        pushQuad([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]], shade(b.color, -4), stroke);
      }
    }
  });

  faces.sort((a, b) => b.avgZ - a.avgZ);
  faces.forEach(f => {
    ctx.beginPath();
    ctx.moveTo(f.ps[0].x, f.ps[0].y);
    for (let i = 1; i < f.ps.length; i++) ctx.lineTo(f.ps[i].x, f.ps[i].y);
    ctx.closePath();
    ctx.fillStyle = f.fill;
    ctx.fill();
    ctx.strokeStyle = f.stroke;
    ctx.lineWidth = 0.8;
    ctx.stroke();
    if (f.label && f.labelPt) {
      ctx.font = '600 11px "PingFang SC", sans-serif';
      ctx.fillStyle = isNight ? '#F2EFE8' : '#242927';
      ctx.textAlign = 'center';
      ctx.fillText(f.label, f.labelPt.x, f.labelPt.y);
    }
  });

  // 绘制可点击的教学热点红标
  FS3D_STATE.screenPoints = [];
  (sc.hotspots || []).forEach((h, idx) => {
    const p = project(h.x, h.y, h.z);
    if (!p) return;
    FS3D_STATE.screenPoints.push({ x: p.x, y: p.y, idx });
    const isAct = idx === FS3D_STATE.activeHotspot;
    ctx.beginPath();
    ctx.arc(p.x, p.y, isAct ? 13 : 10.5, 0, Math.PI * 2);
    ctx.fillStyle = isAct ? '#B32613' : 'rgba(179, 38, 19, 0.82)';
    ctx.fill();
    ctx.lineWidth = isAct ? 2.5 : 1.5;
    ctx.strokeStyle = '#FAF8F3';
    ctx.stroke();
    ctx.font = '700 11px sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(h.no), p.x, p.y + 0.5);
  });
}
