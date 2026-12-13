// ==================== 参悟 v26 · 六爻射覆专精模块（从零入门课 + 取象速查表 + 实战盲盒台） ====================
const SHEFU_STATE = {
  sub: 'learn',
  tableTab: 'wuxing',
  mode: 'solo', // solo | friend
  diff: 'easy', // easy | hard
  secretItem: null,
  revealed: false,
  hexRec: null,
  guessMat: '',
  guessShape: '',
  guessColor: '',
  guessName: '',
  friendRealItem: '',
  playedCount: 0,
  hitCount: 0
};

// 1. 从零入门 6 节系统课（融汇《易林补遗》《梅花易数》《易冒》《增删卜易》）
const SHEFU_LESSONS = [
  {
    no: 1, title: '什么是射覆？为什么它是取象最快捷径', tag: '必读入门',
    src: '《易林补遗·射覆章》《梅花易数》',
    points: [
      '<strong>名字意思：</strong>「射」是猜，「覆」是用碗或盒子盖住。合起来就是<strong>不看实物，靠起卦推断盖子底下藏着什么东西</strong>。',
      '<strong>为什么一定要练：</strong>普通算命要等几天甚至几个月才验证，而射覆<strong>3 分钟就能掀盖对答案</strong>，是古代高手磨炼「看卦出画面（取象）」最快、最上瘾的练功法。',
      '<strong>核心秘诀：</strong>射覆绝不是瞎蒙！高手都是先定<strong>材质 → 形状 → 颜色质感 → 大小新旧</strong>，四条线索一交叉，答案自然浮出来。'
    ]
  },
  {
    no: 2, title: '第一步：在六爻盘里抓「藏物主角」', tag: '找准标的',
    src: '《易林补遗》《易冒》《增删卜易》',
    points: [
      '<strong>首选动爻（神兆机于动）：</strong>卦里如果有<span class="hl">独发之动爻</span>，十有八九藏着的东西就是它！变爻代表这东西的<strong>最终用途或外层包装</strong>。',
      '<strong>次选妻财爻（财为物）：</strong>若是静卦，优先找<span class="hl">妻财爻</span>，因为六爻里「财」代表具体的器物、日用品。',
      '<strong>兼看应爻与上下卦：</strong>应爻代表对方藏的东西；<strong>上卦代表物品的外壳/上半部，下卦代表内部/下半部</strong>（比如上离下乾=外壳空心或发光、里面圆硬）。'
    ]
  },
  {
    no: 3, title: '第二步：五行定材质 + 八卦定形状虚实', tag: '核心铁律',
    src: '《梅花易数·万物类象》《易林补遗》',
    points: [
      '<strong>五行定材质：</strong><span class="hl">金</span>=金属硬物（钥匙/硬币/剪刀）；<span class="hl">木</span>=木竹纸布植物（笔/纸巾/梳子）；<span class="hl">水</span>=液体/透明玻璃/软物；<span class="hl">火</span>=电子发光发热/塑料文书（耳机/打火机）；<span class="hl">土</span>=陶瓷玉石/厚重块状/食品干果。',
      '<strong>八卦定形状：</strong><span class="hl">乾</span>圆硬、<span class="hl">坤</span>方软、<span class="hl">巽</span>细长轻飘（线/笔）、<span class="hl">艮</span>块状小巧、<span class="hl">兑</span>有缺口或开口（杯子/指甲钳）。',
      '<strong>一眼辨空心还是实心：</strong><span class="hl">离卦中虚</span>=空心、带壳、盒套盒、屏幕；<span class="hl">坎卦中满</span>=里面装液体、有核、外软内硬！'
    ]
  },
  {
    no: 4, title: '第三步：六神定颜色质感 + 旺衰定大小新旧', tag: '细节还原',
    src: '《易冒》《古筮真诠》',
    points: [
      '<strong>六神定颜色与气质：</strong><span class="hl">青龙</span>=崭新精致/青绿色；<span class="hl">白虎</span>=白色银色/坚硬锋利；<span class="hl">朱雀</span>=红色/带字/能发声；<span class="hl">玄武</span>=黑色深色/暗哑/液体；<span class="hl">勾陈</span>=土黄褐色/老旧厚重；<span class="hl">螣蛇</span>=细长弯曲/缠绕/花纹。',
      '<strong>旺衰定大小新旧：</strong>主角爻得月建日辰生扶（<span class="hl">旺相</span>）= 体积较大、崭新、完整；<span class="hl">休囚无气</span> = 个头小、旧的、用过一阵子。',
      '<strong>旬空与月破定残缺：</strong>主角逢<span class="hl">旬空</span> = 空心的、透明的、里面没装东西的壳；逢<span class="hl">月破</span> = 有缺口、碎裂、剪开或残缺之物！'
    ]
  },
  {
    no: 5, title: '第四步：四维合象拼图法（3 个现代实战示范）', tag: '手把手教',
    src: '《古筮真诠》合象实战法',
    points: [
      '<strong>示范 1（白虎 + 申金 + 兑卦 + 休囚）：</strong>申金（金属）+ 白虎（银白锋利）+ 兑卦（有缺口开口）+ 休囚（很小） → 一拼就是<strong>钥匙、指甲钳或小剪刀</strong>！',
      '<strong>示范 2（朱雀 + 巳火 + 离卦 + 动）：</strong>巳火（电子/发火）+ 离卦（外硬中空/发光）+ 朱雀（红色/发声/带字） → 一拼就是<strong>打火机、蓝牙耳机或带字红盒</strong>！',
      '<strong>示范 3（勾陈 + 辰土 + 坎卦 + 旺相）：</strong>辰土（陶瓷/容器）+ 坎卦（装水/中满）+ 勾陈（厚重实用） → 一拼就是<strong>装水的陶瓷杯或保温杯</strong>！'
    ]
  },
  {
    no: 6, title: '权威古籍经典射覆名例精讲', tag: '古例开悟',
    src: '《易林补遗》《梅花易数》',
    points: [
      '<strong>古例 1（猜瓷碗）：</strong>得卦土金相生、外艮内坤、见兑口。土经火炼成瓷，艮为覆碗之象，兑为上面开口，故直断为<strong>陶瓷碗杯</strong>。',
      '<strong>古例 2（猜铜钱/硬币）：</strong>得卦乾金当令、临白虎、外圆内方（乾圆坤方）。金主金属，外圆内方正合古铜钱形制，故断为<strong>铜钱/硬币</strong>。',
      '<strong>古例 3（猜毛笔/钢笔）：</strong>得卦巽木临青龙/朱雀、细长直立、兼带坎水。巽木为细长竹木杆，朱雀主文书写字，坎水为墨汁，故断为<strong>笔</strong>！'
    ]
  }
];

// 2. 射覆专用四张取象速查表
const SHEFU_TABLES = {
  wuxing: [
    ['金（申酉 · 乾兑）', '材质：金属、铁铜银钢、硬塑料、珠宝首饰 ｜ 常见物：钥匙、硬币、手表、指甲钳、剪刀、耳机金属件'],
    ['木（寅卯 · 震巽）', '材质：木头、竹子、纸张、布料、花草蔬果 ｜ 常见物：笔、纸巾、书本、梳子、手串、苹果/水果'],
    ['水（亥子 · 坎）', '材质：液体、透明玻璃、柔软流动物、油墨 ｜ 常见物：矿泉水、眼药水、香水、玻璃瓶、墨水、饮料'],
    ['火（巳午 · 离）', '材质：电子数码、发光发热、塑料外壳、文书证件 ｜ 常见物：打火机、手机、充电宝、耳机、身份证、卡片'],
    ['土（辰戌丑未 · 坤艮）', '材质：陶瓷、玉石、泥土、厚重块状、干果糕点 ｜ 常见物：陶瓷杯、玉佩、石头、核桃、饼干、印章']
  ],
  bagua: [
    ['乾 ☰（天）', '形状：圆形、球形、坚硬高档、金属壳（硬币、手表、戒指、球）'],
    ['坤 ☷（地）', '形状：方形、扁平、柔软、布类、能装东西（纸巾、钱包、抹布、方盒）'],
    ['离 ☲（火）', '形状：外硬内空、中空带壳、发光屏幕、鲜艳（核桃、耳机盒、打火机、卡）'],
    ['坎 ☵（水）', '形状：外软内硬、带核、里面装水/液体、弯曲（水果、瓶装水、滴眼液）'],
    ['兑 ☱（泽）', '形状：有缺口、有开口、成双成对、能吃/发声（杯子、剪刀、零食、铃铛）'],
    ['巽 ☴（风）', '形状：细长、轻飘、带线、能卷曲（数据线、笔、绳子、梳子、纸条）'],
    ['艮 ☶（山）', '形状：块状、凸起、小巧坚硬、带盖扣住（橡皮、印章、U盘、石头、小盒子）'],
    ['震 ☳（雷）', '形状：长条硬物、会响会震动、带壳种子（闹钟、电动牙刷、瓜子、竹筷）']
  ],
  liushen: [
    ['青龙', '颜色：青、绿、浅蓝 ｜ 质感：崭新、高档、精致、体面、完整'],
    ['朱雀', '颜色：红、橙、紫 ｜ 质感：表面印有文字/图案、能发声、轻巧明亮'],
    ['勾陈', '颜色：黄、褐、土色 ｜ 质感：厚重、老旧、粗糙、方正、平时常放着不动'],
    ['螣蛇', '颜色：杂色、花纹、灰褐 ｜ 质感：细长、弯曲、缠绕、软韧（如数据线、绳、带花纹）'],
    ['白虎', '颜色：白、银、浅灰 ｜ 质感：坚硬、锋利、冰凉、金属质感强'],
    ['玄武', '颜色：黑、深蓝、深灰 ｜ 质感：暗沉、不透明、潮湿、滑腻或装液体']
  ],
  wangshuai: [
    ['临月建 / 日辰（极旺）', '大小：体积较大或分量重 ｜ 状态：崭新、完好无损、正经大件'],
    ['旺相得生扶', '大小：中等大小、趁手 ｜ 状态：较新、完整、平时天天用'],
    ['休囚无气', '大小：个头很小、轻巧 ｜ 状态：用旧了、不起眼的小物件'],
    ['逢旬空', '特征：空心的、透明的、里面没装东西（如空盒、空瓶、环状中空）'],
    ['逢月破 / 日破', '特征：有缺口、破损、拆开用过一半、或本身就是带豁口的物件']
  ]
};

// 3. 实战盲盒实物库（入门 16 种 + 进阶 12 种）
const SHEFU_ITEMS = {
  easy: [
    { name: '一把金属钥匙', mat: '金', shape: '细长带缺口（兑/巽）', color: '银白坚硬（白虎）', wxTip: '金属性（申酉/乾兑）+ 金属硬物 + 缺口齿痕' },
    { name: '一枚硬币', mat: '金', shape: '圆形扁平（乾）', color: '银白/黄铜（白虎/勾陈）', wxTip: '乾为圆为金，小巧硬实，休囚更显个头小' },
    { name: '一个打火机', mat: '火', shape: '方长中空装液（离/坎）', color: '鲜艳带字（朱雀）', wxTip: '离火发火 + 内部装液（坎）+ 塑料外壳' },
    { name: '一支签字笔', mat: '木', shape: '细长直立（巽）', color: '黑/蓝带墨（玄武/青龙）', wxTip: '巽为细长，朱雀主写字文书，内含墨水（坎）' },
    { name: '一杯清水/陶瓷杯', mat: '土', shape: '有开口装水（兑/坎）', color: '白/素雅（白虎/勾陈）', wxTip: '土为陶瓷，兑为杯口，坎为里面装的水' },
    { name: '一包纸巾', mat: '木', shape: '方形柔软（坤）', color: '白色轻软（白虎）', wxTip: '木化为纸，坤为方为软，轻飘洁白' },
    { name: '一副蓝牙耳机（带盒）', mat: '火', shape: '盒套盒中空（离/兑）', color: '白色精致（白虎/青龙）', wxTip: '离火电子 + 离中虚盒内藏物 + 兑主声音' },
    { name: '一根手机数据线', mat: '火', shape: '细长弯曲缠绕（巽/螣蛇）', color: '白/黑（白虎/玄武）', wxTip: '螣蛇主细长缠绕，巽为线，火主通电' },
    { name: '一颗苹果', mat: '木', shape: '圆形带核（乾/坎）', color: '红色鲜亮（朱雀）', wxTip: '木为水果，乾为圆，朱雀为红，内有果核' },
    { name: '一颗核桃', mat: '土', shape: '外硬内空有纹（离/艮）', color: '褐色粗糙（勾陈/螣蛇）', wxTip: '外硬壳内藏仁（离中虚），纹路如螣蛇，土色如勾陈' },
    { name: '一把指甲钳', mat: '金', shape: '小巧带开口（兑/艮）', color: '银白锋利（白虎）', wxTip: '金为金属，白虎锋利，兑为开口咬合' },
    { name: '一瓶眼药水', mat: '水', shape: '小瓶装液体（坎/艮）', color: '透明/蓝白（玄武/青龙）', wxTip: '坎水为液体，子孙为医药，小巧带盖' },
    { name: '一块橡皮擦', mat: '土', shape: '方形小块（坤/艮）', color: '白色软韧（白虎）', wxTip: '坤为方，艮为小块，常带擦拭磨损（月破/旧）' },
    { name: '一张银行卡/身份证', mat: '火', shape: '薄片方形带字（坤/离）', color: '彩色带字（朱雀）', wxTip: '父母为证件，坤为方扁，离火朱雀为印字卡片' },
    { name: '一把木梳子', mat: '木', shape: '带齿细长（震/巽）', color: '木黄（勾陈/青龙）', wxTip: '木为材质，带齿有缺口（兑），日常理发之物' },
    { name: '一枚玉佩/手串', mat: '土', shape: '圆润中空（乾/艮）', color: '青绿/温润（青龙）', wxTip: '艮土为玉石，乾为圆，青龙为贵重温润' }
  ],
  hard: [
    { name: '一串两把钥匙加金属扣', mat: '金', shape: '成串带环（兑/巽）', color: '银白带响（白虎/朱雀）', wxTip: '金重且动则作响，环环相扣' },
    { name: '半瓶喝剩的矿泉水', mat: '水', shape: '透明圆柱中空半满（坎/离）', color: '透明（玄武/旬空）', wxTip: '坎水装液，逢空破主喝过一半未满' },
    { name: '一副折叠眼镜', mat: '火', shape: '双圆带腿透明（离/兑）', color: '黑框透明（玄武/离）', wxTip: '离为目为明，两片对称，金属/塑料架' },
    { name: '一个 U 盘', mat: '火', shape: '极小方长块（艮/离）', color: '金属/黑色（白虎/玄武）', wxTip: '艮为小块，离火电子存储文书（父母）' },
    { name: '一盒薄荷糖', mat: '金', shape: '小铁盒内装多粒（离/兑）', color: '清爽青蓝（青龙）', wxTip: '离中虚为盒，晃动发声（震/朱雀），兑为入口之物' },
    { name: '一块机械手表', mat: '金', shape: '圆形带表带（乾/巽）', color: '银白/深色（白虎/青龙）', wxTip: '乾金为圆为高档，震动嘀嗒走时不停' },
    { name: '一支口红/润唇膏', mat: '火', shape: '圆柱带盖（巽/艮）', color: '红色/精致（朱雀/青龙）', wxTip: '兑为口唇，朱雀为红，外硬管内软膏' },
    { name: '一包未拆封的湿巾', mat: '水', shape: '方形含水柔软（坤/坎）', color: '蓝白（青龙/白虎）', wxTip: '坤方软布纸，坎水湿润，封闭未开' },
    { name: '一枚印章', mat: '土', shape: '方柱刻字（艮/离）', color: '红泥/石色（朱雀/勾陈）', wxTip: '父母为印绶，艮土为石，朱雀为红印泥' },
    { name: '一根断了的橡皮筋', mat: '木', shape: '细软弯曲残缺（巽/螣蛇/破）', color: '黑/黄（玄武/勾陈）', wxTip: '螣蛇弯曲，逢月破日破主断口残缺' }
  ]
};

function switchShefuSub(sub) {
  SHEFU_STATE.sub = ['learn', 'table', 'play'].includes(sub) ? sub : 'learn';
  const map = { learn: 0, table: 100, play: 200 };
  const sl = document.getElementById('shefuSlider');
  if (sl) sl.style.transform = `translateX(${map[SHEFU_STATE.sub] || 0}%)`;
  document.querySelectorAll('#view-shefu .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.sfsub === SHEFU_STATE.sub));
  renderShefuView();
}

function renderShefuView() {
  const wrap = document.getElementById('shefuScrollArea');
  if (!wrap) return;
  const badge = document.getElementById('shefuScoreBadge');
  if (badge) badge.textContent = SHEFU_STATE.playedCount ? `已练 ${SHEFU_STATE.playedCount} 局` : '';

  if (SHEFU_STATE.sub === 'table') {
    renderShefuTableSub(wrap);
  } else if (SHEFU_STATE.sub === 'play') {
    renderShefuPlaySub(wrap);
  } else {
    renderShefuLearnSub(wrap);
  }
}

function renderShefuLearnSub(wrap) {
  wrap.innerHTML = `
    <div style="padding:4px 2px 10px;font-size:12.5px;color:var(--text-3);line-height:1.6;">
      零基础也能学会！融汇《易林补遗》《梅花易数》《易冒》《增删卜易》，按下面 6 课一步步吃透射覆：
    </div>
    <details style="margin-bottom:12px;padding:12px 13px;border-radius:14px;background:var(--surface);border:1px solid var(--border);">
      <summary style="font-size:14px;font-weight:700;color:var(--accent);cursor:pointer;">展开精读：《易林补遗·射覆章》与《易冒》原典核心口诀</summary>
      <div class="kp-list" style="margin-top:10px;">
        <div class="kp-item"><span class="kp-num">1</span><div class="kp-body"><strong>《易林补遗》定物总诀：</strong>「先看八卦定其形，次察五行辨其质，再观六亲明其用，终以旺衰空破定其大小新旧与虚实。」</div></div>
        <div class="kp-item"><span class="kp-num">2</span><div class="kp-body"><strong>《易冒》表里虚实法：</strong>外卦为外壳包装、内卦为内里实质；动爻所化之变卦，往往揭示物件的<strong>最终功能、颜色变化或内藏之物</strong>（如木化火=木盒里装发光电子物，土化水=陶瓷杯里装水）。</div></div>
        <div class="kp-item"><span class="kp-num">3</span><div class="kp-body"><strong>《梅花易数》生克辨真伪：</strong>体用比和或相生，物品多完整崭新、成套好用；体用相克或逢冲破，物品多为带尖刃、拆封用过、残缺或异形之物。</div></div>
      </div>
    </details>
    ${SHEFU_LESSONS.map(ls => `
      <div class="flat-section" style="padding-top:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:4px;">
          <strong style="font-family:'Songti SC',serif;font-size:16px;">第 ${ls.no} 课 · ${ls.title}</strong>
          <span class="pill-mini xs accent">${ls.tag}</span>
        </div>
        <div style="font-size:11.5px;color:var(--text-3);margin-bottom:8px;">原典依据：${escapeHtml(ls.src)}</div>
        <div class="kp-list">
          ${ls.points.map((p, idx) => `<div class="kp-item"><span class="kp-num">${idx + 1}</span><div class="kp-body">${p}</div></div>`).join('')}
        </div>
        <div style="margin-top:8px;text-align:right;">
          <button class="pill-mini xs" style="color:var(--accent);" onclick="openCanwuPanel('我正在学射覆第${ls.no}课「${ls.title}」，请用最通俗的 1、2、3 重点再举 2 个生活例子教我吃透这一课（不要废话）：', true)">让参悟 AI 再举例子讲透 ›</button>
        </div>
      </div>
    `).join('')}
    <div style="padding:14px 0 8px;">
      <button class="btn-primary" style="width:100%;" onclick="switchShefuSub('play')">学完去「实战台」开盲盒练一局 ›</button>
    </div>
  `;
}

function renderShefuTableSub(wrap) {
  const tabs = [['wuxing','1.五行材质'],['bagua','2.八卦形状'],['liushen','3.六神颜色'],['wangshuai','4.旺衰大小']];
  const rows = SHEFU_TABLES[SHEFU_STATE.tableTab] || SHEFU_TABLES.wuxing;
  wrap.innerHTML = `
    <div class="flat-section" style="padding-top:4px;">
      <div class="no-scrollbar" style="display:flex;gap:6px;overflow-x:auto;padding-bottom:10px;">
        ${tabs.map(([k, lbl]) => `<button class="chip ${SHEFU_STATE.tableTab===k?'accent':''}" onclick="SHEFU_STATE.tableTab='${k}';renderShefuView()">${lbl}</button>`).join('')}
      </div>
      <div class="kp-list">
        ${rows.map(([k, v], i) => `<div class="kp-item"><span class="kp-num">${i + 1}</span><div class="kp-body"><strong>${k}：</strong>${v}</div></div>`).join('')}
      </div>
    </div>
  `;
}

function startNewShefuRound() {
  const pool = SHEFU_ITEMS[SHEFU_STATE.diff] || SHEFU_ITEMS.easy;
  const pick = pool[Math.floor(Math.random() * pool.length)];
  SHEFU_STATE.secretItem = pick;
  SHEFU_STATE.revealed = false;
  SHEFU_STATE.guessMat = '';
  SHEFU_STATE.guessShape = '';
  SHEFU_STATE.guessColor = '';
  SHEFU_STATE.guessName = '';
  SHEFU_STATE.friendRealItem = '';
  // 同时起一卦真实六爻盘
  castShefuHexagram();
}

function castShefuHexagram() {
  const dt = new Date(), info = getAstroDayInfo(dt);
  const rolls = [];
  for (let i = 0; i < 6; i++) {
    const c = [Math.random() < 0.5 ? 1 : 0, Math.random() < 0.5 ? 1 : 0, Math.random() < 0.5 ? 1 : 0];
    rolls.push([9, 8, 7, 6][c[0] + c[1] + c[2]]);
  }
  const bits = rolls.map(v => (v === 7 || v === 9) ? 1 : 0);
  const movArr = [];
  rolls.forEach((v, i) => { if (v === 6 || v === 9) movArr.push(i + 1); });
  const mainKey = (bits[3] + (bits[4] << 1) + (bits[5] << 2)) + '_' + (bits[0] + (bits[1] << 1) + (bits[2] << 2));
  const mainHex = HEX_DATA.byKey[mainKey] || HEX_DATA.byKey['7_7'];
  const exam = runLiuyaoPhysicalExam(mainHex, new Set(movArr), info.month.b, info.day.b, info.xunkong);
  SHEFU_STATE.hexRec = {
    mainHex, exam, movArr,
    yearGz: info.year.gz, monthGz: info.month.gz, dayGz: info.day.gz, hourGz: info.hour.gz,
    xunkong: info.xunkong, lsStart: LIU_SHEN_START[info.day.s] || 0
  };
  playStoneSound(true);
  renderShefuView();
}

function revealShefuAnswer() {
  if (SHEFU_STATE.mode === 'solo' && !SHEFU_STATE.secretItem) return;
  SHEFU_STATE.revealed = true;
  SHEFU_STATE.playedCount++;
  renderShefuView();
  setTimeout(() => {
    const area = document.getElementById('shefuScrollArea');
    if (area) area.scrollTo({ top: area.scrollHeight, behavior: 'smooth' });
  }, 60);
}

function askAiAboutShefuRound() {
  const hr = SHEFU_STATE.hexRec;
  if (!hr) return openCanwuPanel();
  const realName = SHEFU_STATE.mode === 'solo' ? (SHEFU_STATE.secretItem?.name || '') : (SHEFU_STATE.friendRealItem || '未填');
  const posCn = ['','初爻','二爻','三爻','四爻','五爻','上爻'];
  const linesTxt = [5,4,3,2,1,0].map(i => {
    const r = hr.exam.examRows[i], ls = LIU_SHEN[(hr.lsStart + i) % 6];
    const b = r.bian ? ` 化 ${r.bian.liuqin}${r.bian.branch}${r.bian.wx}` : '';
    return `${posCn[r.pos]} ${ls} ${r.liuqin}${r.branch}${r.wx}${r.isShi?'(世)':(r.isYing?'(应)':'')}${r.isKong?'(空)':''}${r.isMov?(r.bit?' ○':' ×'):''}${b}`;
  }).join('\n');
  const prompt = `请按《易林补遗》和《梅花易数》射覆法，用 1、2、3 直观重点帮我复盘这局射覆：
干支：${hr.monthGz}月 ${hr.dayGz}日（空${hr.xunkong}）
主卦：${hr.mainHex.name}（${hr.mainHex.palaceName}）${hr.exam.bianHex ? ` 变 ${hr.exam.bianHex.name}` : '（静卦）'}
${linesTxt}
我猜的是：材质[${SHEFU_STATE.guessMat||'未选'}] 形状[${SHEFU_STATE.guessShape||'未选'}] 颜色[${SHEFU_STATE.guessColor||'未选'}] 物品[${SHEFU_STATE.guessName||'未填'}]
掀盖真实物品：${SHEFU_STATE.revealed ? realName : '尚未掀盖（先别猜谜底，帮我按卦象推它的材质、形状、颜色和可能物品）'}`;
  openCanwuPanel(prompt, true);
}

function renderShefuPlaySub(wrap) {
  const hr = SHEFU_STATE.hexRec;
  const matOpts = ['金(金属硬物)','木(木纸布)','水(液体玻璃)','火(电子发光)','土(陶瓷玉石)'];
  const shapeOpts = ['圆形','方形','细长','有开口/缺口','中空/带壳','块状小巧'];
  const colorOpts = ['白/银','红/暖色','黑/深色','青/绿','黄/褐'];

  let boardHtml = '';
  if (!hr) {
    boardHtml = `
      <div class="card" style="text-align:center;padding:24px 16px;">
        <div style="font-family:'Songti SC',serif;font-size:18px;font-weight:700;margin-bottom:6px;">${SHEFU_STATE.mode === 'solo' ? '盲盒已备好，等你起卦猜物' : '请朋友把小物件扣在碗底'}</div>
        <div style="font-size:13px;color:var(--text-3);margin-bottom:16px;line-height:1.6;">
          ${SHEFU_STATE.mode === 'solo' ? '系统会暗中藏好一件日常物品，起卦后按「材质→形状→颜色」四步推理，再掀盖对答案！' : '朋友扣好物品后，你点下方起卦并记录推理，掀开碗后填入实物即可复盘。'}
        </div>
        <button class="btn-primary" style="width:100%;" onclick="startNewShefuRound()">${SHEFU_STATE.mode === 'solo' ? '藏好一物并立即起卦' : '朋友已藏好，立即起卦'}</button>
      </div>
    `;
  } else {
    const hexRowsHtml = [5,4,3,2,1,0].map(i => {
      const r = hr.exam.examRows[i], ls = LIU_SHEN[(hr.lsStart + i) % 6], b = r.bian;
      return `<div class="ly-row ${r.isMov?'mov-row':''}" style="cursor:default;">
        <span style="color:var(--text-3);font-size:12px;">${ls}</span>
        <span style="font-size:10.5px;color:var(--text-3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${r.fushen ? r.fushen.label : ''}</span>
        <div class="ly-main-cell">
          <span class="yao-svg ${r.bit?'yang':'yin'} ${r.isMov?'mov':''}"></span>
          <span class="ly-yao-txt">${r.liuqin}${r.branch}${r.wx}</span>
          ${r.isShi?'<span class="yao-badge shi">世</span>':(r.isYing?'<span class="yao-badge ying">应</span>':'')}
          ${r.isKong?'<span class="yao-badge kong">空</span>':''}
        </div>
        <span style="text-align:center;color:var(--seal);font-weight:700;font-size:13px;">${r.isMov ? (r.bit ? '○' : '×') : ''}</span>
        <div class="ly-bian-cell">${b ? `<span class="yao-svg sm ${b.bit?'yang':'yin'} ${r.isMov?'mov':''}"></span><span class="ly-bian-txt">${b.liuqin}${b.branch}${b.wx}</span>` : ''}</div>
      </div>`;
    }).join('');

    boardHtml = `
      <div class="ly-gz-grid">
        <div class="ly-gz-cell"><span class="ly-gz-lbl">年柱</span><span class="ly-gz-val">${hr.yearGz}</span></div>
        <div class="ly-gz-cell hi"><span class="ly-gz-lbl">月建</span><span class="ly-gz-val">${hr.monthGz}</span></div>
        <div class="ly-gz-cell hi"><span class="ly-gz-lbl">日辰</span><span class="ly-gz-val">${hr.dayGz}</span></div>
        <div class="ly-gz-cell"><span class="ly-gz-lbl">时柱</span><span class="ly-gz-val">${hr.hourGz}</span></div>
        <div class="ly-gz-cell xk"><span class="ly-gz-lbl">旬空</span><span class="ly-gz-val">${hr.xunkong}</span></div>
      </div>
      <div class="ly-square-frame">
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:14px;font-weight:700;padding:10px;border-bottom:1px solid var(--border);font-family:'Songti SC',serif;">
          <span>主卦 · ${hr.mainHex.name}（${hr.mainHex.palaceName}）</span>
          <span style="${hr.exam.bianHex?'color:var(--seal);':'color:var(--text-3);font-weight:500;'}">${hr.exam.bianHex ? `变卦 · ${hr.exam.bianHex.name}` : '静卦无变'}</span>
        </div>
        <div class="ly-grid-head"><span>六神</span><span>伏神</span><span>本卦六爻</span><span style="text-align:center;">动</span><span>变卦六爻</span></div>
        ${hexRowsHtml}
      </div>

      <div class="flat-section" style="padding-bottom:46px;">
        <div style="font-size:14px;font-weight:700;margin-bottom:8px;">按 4 步引导推理（不瞎蒙）</div>
        <div style="font-size:12px;color:var(--text-3);margin-bottom:5px;">1. 推材质（看动爻/财爻五行）</div>
        <div class="xiang-chip-wrap" style="margin-bottom:9px;">
          ${matOpts.map(m => `<button class="xiang-chip ${SHEFU_STATE.guessMat===m?'active':''}" onclick="SHEFU_STATE.guessMat='${m}';renderShefuView()">${m}</button>`).join('')}
        </div>
        <div style="font-size:12px;color:var(--text-3);margin-bottom:5px;">2. 推形状与虚实（看上下卦）</div>
        <div class="xiang-chip-wrap" style="margin-bottom:9px;">
          ${shapeOpts.map(s => `<button class="xiang-chip ${SHEFU_STATE.guessShape===s?'active':''}" onclick="SHEFU_STATE.guessShape='${s}';renderShefuView()">${s}</button>`).join('')}
        </div>
        <div style="font-size:12px;color:var(--text-3);margin-bottom:5px;">3. 推颜色质感（看六神）</div>
        <div class="xiang-chip-wrap" style="margin-bottom:9px;">
          ${colorOpts.map(c => `<button class="xiang-chip ${SHEFU_STATE.guessColor===c?'active':''}" onclick="SHEFU_STATE.guessColor='${c}';renderShefuView()">${c}</button>`).join('')}
        </div>
        <div style="font-size:12px;color:var(--text-3);margin-bottom:5px;">4. 写下你猜的具体物品</div>
        <input type="text" class="form-input" style="margin-bottom:12px;background:var(--surface);" placeholder="如：钥匙、陶瓷杯、打火机..." value="${escapeHtml(SHEFU_STATE.guessName)}" oninput="SHEFU_STATE.guessName=this.value" />

        ${!SHEFU_STATE.revealed ? `
          <div style="display:grid;grid-template-columns:1fr auto;gap:8px;">
            <button class="btn-primary" style="width:100%;" onclick="revealShefuAnswer()">掀开盖子 · 揭晓实物</button>
            <button class="btn-secondary" onclick="askAiAboutShefuRound()">请 AI 提示</button>
          </div>
        ` : `
          <div class="xiang-result-box" style="margin-top:0;margin-bottom:12px;">
            ${SHEFU_STATE.mode === 'solo' ? `
              <div style="font-family:'Songti SC',serif;font-size:18px;font-weight:700;color:var(--seal);margin-bottom:6px;">谜底揭晓：${escapeHtml(SHEFU_STATE.secretItem.name)}</div>
              <div><strong>1. 实物材质：</strong>${escapeHtml(SHEFU_STATE.secretItem.mat)}（你推：${escapeHtml(SHEFU_STATE.guessMat || '未选')}）</div>
              <div><strong>2. 实物形状：</strong>${escapeHtml(SHEFU_STATE.secretItem.shape)}（你推：${escapeHtml(SHEFU_STATE.guessShape || '未选')}）</div>
              <div><strong>3. 实物颜色与取象要点：</strong>${escapeHtml(SHEFU_STATE.secretItem.color)} · ${escapeHtml(SHEFU_STATE.secretItem.wxTip)}</div>
            ` : `
              <div style="font-weight:700;color:var(--seal);margin-bottom:6px;">朋友已掀盖 · 记录真实物件</div>
              <input type="text" class="form-input" style="background:var(--bg);" placeholder="输入碗底真实物件..." value="${escapeHtml(SHEFU_STATE.friendRealItem)}" oninput="SHEFU_STATE.friendRealItem=this.value" />
            `}
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button class="btn-primary" onclick="startNewShefuRound()">再来一局</button>
            <button class="btn-secondary" style="color:var(--accent);font-weight:600;" onclick="askAiAboutShefuRound()">请参悟 AI 复盘点评</button>
          </div>
        `}
      </div>
    `;
  }

  wrap.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:4px 0 10px;">
      <div style="display:flex;gap:6px;">
        <button class="chip ${SHEFU_STATE.mode==='solo'?'accent':''}" onclick="SHEFU_STATE.mode='solo';SHEFU_STATE.hexRec=null;renderShefuView()">单人盲盒</button>
        <button class="chip ${SHEFU_STATE.mode==='friend'?'accent':''}" onclick="SHEFU_STATE.mode='friend';SHEFU_STATE.hexRec=null;renderShefuView()">双人面玩</button>
      </div>
      ${SHEFU_STATE.mode === 'solo' ? `
        <div style="display:flex;gap:5px;">
          <button class="pill-mini xs ${SHEFU_STATE.diff==='easy'?'seal':''}" onclick="SHEFU_STATE.diff='easy';SHEFU_STATE.hexRec=null;renderShefuView()">入门物</button>
          <button class="pill-mini xs ${SHEFU_STATE.diff==='hard'?'seal':''}" onclick="SHEFU_STATE.diff='hard';SHEFU_STATE.hexRec=null;renderShefuView()">进阶物</button>
        </div>
      ` : ''}
    </div>
    ${boardHtml}
  `;
}
