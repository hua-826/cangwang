// ==================== 参悟 v32 · 真实六爻实战案例库（240例古今权威 + 双维度筛选 + 书库抽例） ====================
// 每一例均由 engine.js 现场装盘并运行 runLiuyaoPhysicalExam() 自动演算真实技法标签（绝不假标）

const CASE_CATEGORIES = [
  '全部',
  '求财买卖', '投资理财', '感情婚姻', '求职跳槽', '升迁考学', '疾病健康',
  '失物寻人', '出行旅游', '官司纠纷', '买房家宅', '合作合伙', '天时杂占'
];

const CASE_TECH_TAGS = [
  '全部',
  '月破', '旬空', '暗动', '日破',
  '化进神', '化退神', '回头生', '回头克',
  '六冲', '六合', '三合局', '伏神',
  '入墓', '反吟伏吟', '游魂归魂', '静卦'
];

const CASE_MU_MAP = { '木': '未', '火': '戌', '金': '丑', '水': '辰', '土': '辰' };

function hydrateRawCaseTuple(t) {
  if (!Array.isArray(t)) return t;
  return {
    id: t[0],
    cat: t[1],
    era: t[2],
    source: t[3],
    title: t[4],
    monthGz: t[5],
    dayGz: t[6],
    mainKey: t[7],
    moving: Array.isArray(t[8]) ? t[8] : [],
    bg: t[9],
    outcome: t[10],
    steps: Array.isArray(t[11]) ? t[11] : []
  };
}

let _BASE_CASES_CACHE = null;
function getBaseRealCases() {
  if (_BASE_CASES_CACHE) return _BASE_CASES_CACHE;
  const p1 = Array.isArray(window.REAL_CASES_PART1) ? window.REAL_CASES_PART1 : [];
  const p2 = Array.isArray(window.REAL_CASES_PART2) ? window.REAL_CASES_PART2 : [];
  _BASE_CASES_CACHE = [...p1, ...p2].map(hydrateRawCaseTuple);
  return _BASE_CASES_CACHE;
}

function getAllRealCases() {
  const custom = Array.isArray(state?.settings?.customCases) ? state.settings.customCases : [];
  return [...custom, ...getBaseRealCases()];
}

// 保持兼容旧引用的 REAL_CASES 代理访问（首次读取时自动装配 240 例）
const REAL_CASES = getBaseRealCases();

function getCaseAutoTags(c) {
  if (Array.isArray(c._autoTags)) return c._autoTags;
  const tags = new Set();
  try {
    const mainHex = HEX_DATA?.byKey?.[c.mainKey];
    if (!mainHex) { c._autoTags = []; return []; }
    const movArr = Array.isArray(c.moving) ? c.moving : [];
    const xunkong = getXunKongOfGz(c.dayGz);
    const dayBr = (c.dayGz || '')[1] || '';
    const exam = runLiuyaoPhysicalExam(mainHex, new Set(movArr), c.monthGz, dayBr, xunkong);

    if (movArr.length === 0) tags.add('静卦');
    if (mainHex.isChong || exam.bianHex?.isChong) tags.add('六冲');
    if (mainHex.isHe || exam.bianHex?.isHe) tags.add('六合');
    if (mainHex.genIndex === 6 || mainHex.genIndex === 7) tags.add('游魂归魂');
    if (exam.sanheHits && exam.sanheHits.some(h => h.startsWith('成'))) tags.add('三合局');

    exam.examRows.forEach(r => {
      if (r.tags.includes('月破')) tags.add('月破');
      if (r.tags.includes('旬空') || r.tags.includes('化空')) tags.add('旬空');
      if (r.tags.includes('暗动')) tags.add('暗动');
      if (r.tags.includes('日破')) tags.add('日破');
      if (r.tags.includes('化进神')) tags.add('化进神');
      if (r.tags.includes('化退神')) tags.add('化退神');
      if (r.tags.includes('回头生')) tags.add('回头生');
      if (r.tags.includes('回头克')) tags.add('回头克');
      if (r.fushen) tags.add('伏神');
      if (r.tags.includes('反吟冲')) tags.add('反吟伏吟');
      if (r.isMov && r.bian) {
        if (r.bian.branch === r.branch) tags.add('反吟伏吟');
        if (CASE_MU_MAP[r.wx] === r.bian.branch) tags.add('入墓');
      }
      if (CASE_MU_MAP[r.wx] === dayBr && (r.isMov || r.isShi || r.isYing)) {
        tags.add('入墓');
      }
    });
  } catch (e) {
    // 忽略异常
  }
  // 按 CASE_TECH_TAGS 固定顺序排列，便于阅读
  c._autoTags = CASE_TECH_TAGS.filter(t => t !== '全部' && tags.has(t));
  return c._autoTags;
}

const CASES_STATE = {
  filterTab: 'cat', // 'cat' 按所问之事 | 'tech' 按知识点专攻
  cat: '全部',
  tech: '全部',
  readFilter: 'all', // all | unread | read
  query: '',
  activeId: null,
  revealed: false,
  pageLimit: 40
};

function getReadCaseIdSet() {
  return new Set(Array.isArray(state.settings.readCaseIds) ? state.settings.readCaseIds : []);
}

async function toggleCaseReadStatus(caseId, silent = false) {
  const cur = new Set(getReadCaseIdSet());
  const wasRead = cur.has(caseId);
  if (wasRead) cur.delete(caseId);
  else cur.add(caseId);
  state.settings.readCaseIds = Array.from(cur);
  await saveSettingsMeta();
  if (!silent) showToast(wasRead ? '已取消已看标记' : '已标记为已看（列表将自动变灰）');
  renderCasesDetailBody();
  if (state.mainTab === 'study' && state.studySub === 'cases') {
    renderCasesListView(document.getElementById('studyScrollArea'));
  }
}

function getFilteredCases() {
  const all = getAllRealCases();
  const readSet = getReadCaseIdSet();
  const kw = (CASES_STATE.query || '').trim().toLowerCase();
  return all.filter(c => {
    if (CASES_STATE.cat !== '全部' && c.cat !== CASES_STATE.cat) return false;
    const autoTags = getCaseAutoTags(c);
    if (CASES_STATE.tech !== '全部' && !autoTags.includes(CASES_STATE.tech)) return false;
    const isRead = readSet.has(c.id);
    if (CASES_STATE.readFilter === 'unread' && isRead) return false;
    if (CASES_STATE.readFilter === 'read' && !isRead) return false;
    if (kw) {
      const mh = HEX_DATA?.byKey?.[c.mainKey]?.name || '';
      const blob = `${c.title} ${c.cat} ${c.source} ${c.era} ${c.bg} ${mh} ${autoTags.join(' ')}`.toLowerCase();
      if (!blob.includes(kw)) return false;
    }
    return true;
  });
}

function jumpToCaseTechFilter(techTag) {
  CASES_STATE.filterTab = 'tech';
  CASES_STATE.tech = techTag;
  CASES_STATE.pageLimit = 40;
  closeOverlay('caseDetailOverlay');
  if (state.mainTab === 'study' && state.studySub === 'cases') {
    renderCasesListView(document.getElementById('studyScrollArea'));
    const sa = document.getElementById('studyScrollArea');
    if (sa) sa.scrollTop = 0;
  }
  showToast(`已筛出含「${techTag}」的全部真实案例`);
}

function onCasesSearchInput(val) {
  CASES_STATE.query = val;
  CASES_STATE.pageLimit = 40;
  const clrBtn = document.getElementById('casesSearchClearBtn');
  if (clrBtn) clrBtn.style.display = val ? '' : 'none';
  renderCasesDynamicArea();
}

function clearCasesSearchInput() {
  CASES_STATE.query = '';
  CASES_STATE.pageLimit = 40;
  const inp = document.getElementById('casesSearchInput');
  if (inp) { inp.value = ''; inp.focus(); }
  const clrBtn = document.getElementById('casesSearchClearBtn');
  if (clrBtn) clrBtn.style.display = 'none';
  renderCasesDynamicArea();
}

function renderCasesListView(wrap) {
  if (!wrap) return;
  const all = getAllRealCases();
  const readSet = getReadCaseIdSet();
  const totalCount = all.length;
  const readCount = all.filter(c => readSet.has(c.id)).length;

  wrap.innerHTML = `
    <div class="flat-section" style="padding-top:4px;padding-bottom:8px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;flex-wrap:wrap;">
        <span style="font-size:13px;font-weight:700;color:var(--text);">真实案例库 · <span style="color:var(--accent);">已看 ${readCount} / ${totalCount}</span></span>
        <div style="display:flex;gap:4px;align-items:center;">
          ${[['all','全部'],['unread','未看'],['read','已看']].map(([k, lbl]) => `<button class="pill-mini xs ${CASES_STATE.readFilter===k?'accent':''}" onclick="CASES_STATE.readFilter='${k}';CASES_STATE.pageLimit=40;renderCasesListView(document.getElementById('studyScrollArea'))">${lbl}</button>`).join('')}
          <button class="pill-mini xs" style="border-style:dashed;color:var(--accent);" onclick="openExtractCaseModal()">+ 录新例</button>
        </div>
      </div>

      <div style="display:flex;gap:6px;align-items:center;margin-bottom:9px;">
        <input id="casesSearchInput" type="text" class="form-input" style="padding:8px 12px;font-size:13.5px;background:var(--surface);" placeholder="搜事项/技法/出处（如：月破、讨账、增删、伏神）..." value="${escapeHtml(CASES_STATE.query)}" oninput="onCasesSearchInput(this.value)" />
        <button id="casesSearchClearBtn" class="pill-mini xs" style="${CASES_STATE.query ? '' : 'display:none;'}" onclick="clearCasesSearchInput()">清空</button>
      </div>

      <div id="casesDynamicArea"></div>
    </div>
  `;
  renderCasesDynamicArea();
}

function renderCasesDynamicArea() {
  const area = document.getElementById('casesDynamicArea');
  if (!area) return;
  const all = getAllRealCases();
  const readSet = getReadCaseIdSet();
  const totalCount = all.length;
  const filtered = getFilteredCases();

  const catCounts = {};
  const techCounts = {};
  CASE_CATEGORIES.forEach(x => catCounts[x] = 0);
  CASE_TECH_TAGS.forEach(x => techCounts[x] = 0);
  catCounts['全部'] = totalCount;
  techCounts['全部'] = totalCount;
  all.forEach(c => {
    if (catCounts[c.cat] !== undefined) catCounts[c.cat]++;
    getCaseAutoTags(c).forEach(t => {
      if (techCounts[t] !== undefined) techCounts[t]++;
    });
  });

  const shown = filtered.slice(0, CASES_STATE.pageLimit);
  const hasActiveDual = CASES_STATE.cat !== '全部' || CASES_STATE.tech !== '全部';

  area.innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;padding:3px;border-radius:10px;background:var(--surface);border:1px solid var(--border);">
      <button class="pill-mini ${CASES_STATE.filterTab==='cat'?'accent':''}" style="border:none;padding:6px 8px;font-size:12.5px;font-weight:700;border-radius:7px;" onclick="CASES_STATE.filterTab='cat';renderCasesDynamicArea()">
        按所问之事（12类）${CASES_STATE.cat!=='全部'?` · ${CASES_STATE.cat}`:''}
      </button>
      <button class="pill-mini ${CASES_STATE.filterTab==='tech'?'accent':''}" style="border:none;padding:6px 8px;font-size:12.5px;font-weight:700;border-radius:7px;" onclick="CASES_STATE.filterTab='tech';renderCasesDynamicArea()">
        按知识点专攻（16技）${CASES_STATE.tech!=='全部'?` · ${CASES_STATE.tech}`:''}
      </button>
    </div>

    ${CASES_STATE.filterTab === 'cat' ? `
      <div class="no-scrollbar" style="display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;">
        ${CASE_CATEGORIES.map(c => `<button class="chip ${CASES_STATE.cat===c?'accent':''}" style="flex-shrink:0;padding:5px 10px;font-size:12.5px;" onclick="CASES_STATE.cat='${c}';CASES_STATE.pageLimit=40;renderCasesDynamicArea()">${c} (${catCounts[c] || 0})</button>`).join('')}
      </div>
    ` : `
      <div style="font-size:11.5px;color:var(--text-3);margin-bottom:6px;line-height:1.45;">每例均由引擎真实装盘演算，一卦多技自动全标，点任意薄弱点即可专攻：</div>
      <div class="no-scrollbar" style="display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;">
        ${CASE_TECH_TAGS.map(t => `<button class="chip ${CASES_STATE.tech===t?'accent':''}" style="flex-shrink:0;padding:5px 10px;font-size:12.5px;" onclick="CASES_STATE.tech='${t}';CASES_STATE.pageLimit=40;renderCasesDynamicArea()">${t} (${techCounts[t] || 0})</button>`).join('')}
      </div>
    `}

    ${hasActiveDual ? `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:8px;padding:6px 10px;border-radius:9px;background:var(--accent-soft);font-size:12px;">
        <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;color:var(--text-2);">
          <span>当前命中 <strong style="color:var(--accent);">${filtered.length}</strong> 例：</span>
          ${CASES_STATE.cat !== '全部' ? `<span class="pill-mini xs accent" onclick="CASES_STATE.cat='全部';renderCasesDynamicArea()">${CASES_STATE.cat} ×</span>` : ''}
          ${CASES_STATE.tech !== '全部' ? `<span class="pill-mini xs accent" onclick="CASES_STATE.tech='全部';renderCasesDynamicArea()">${CASES_STATE.tech} ×</span>` : ''}
        </div>
        <button class="pill-mini xs" onclick="CASES_STATE.cat='全部';CASES_STATE.tech='全部';CASES_STATE.pageLimit=40;renderCasesDynamicArea()">重置</button>
      </div>
    ` : ''}

    ${!filtered.length ? `
      <div class="card empty-box" style="margin-top:10px;"><p>当前组合筛选下暂无案例，点上方「重置」查看全部 ${totalCount} 例真实卦案。</p></div>
    ` : `<div style="display:flex;flex-direction:column;gap:9px;padding-top:10px;padding-bottom:18px;">
      ${shown.map(c => {
        const isRead = readSet.has(c.id);
        const mh = HEX_DATA?.byKey?.[c.mainKey];
        const idxNo = all.findIndex(x => x.id === c.id) + 1;
        const autoTags = getCaseAutoTags(c);
        const showTags = CASES_STATE.tech !== '全部'
          ? [CASES_STATE.tech, ...autoTags.filter(t => t !== CASES_STATE.tech)].slice(0, 4)
          : autoTags.slice(0, 4);
        return `<div class="case-list-card ${isRead ? 'seen' : ''}" onclick="openCaseDetail('${c.id}')">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:5px;">
            <div style="display:flex;align-items:center;gap:5px;min-width:0;overflow:hidden;">
              <span class="pill-mini xs ${isRead ? '' : 'accent'}" style="flex-shrink:0;">${escapeHtml(c.cat)}</span>
              <span style="font-size:11.5px;color:var(--text-3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(c.source)}</span>
            </div>
            <div style="display:flex;align-items:center;gap:5px;flex-shrink:0;">
              ${mh ? `<span style="font-size:11.5px;color:var(--text-3);font-family:'Songti SC',serif;">${mh.name}</span>` : ''}
              ${isRead ? `<span class="pill-mini xs" style="opacity:0.75;">✓ 已看</span>` : `<span style="width:6px;height:6px;border-radius:50%;background:var(--seal);"></span>`}
            </div>
          </div>
          <div style="font-size:15px;font-weight:700;color:var(--text);line-height:1.45;margin-bottom:5px;">${idxNo}. ${escapeHtml(c.title)}</div>
          ${showTags.length ? `<div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:5px;">
            ${showTags.map(t => `<span style="font-size:11px;padding:1.5px 6px;border-radius:5px;background:${CASES_STATE.tech===t?'var(--accent)':'var(--surface-2, rgba(128,128,128,0.12))'};color:${CASES_STATE.tech===t?'var(--primary-fg)':'var(--text-2)'};">${escapeHtml(t)}</span>`).join('')}
            ${autoTags.length > 4 ? `<span style="font-size:11px;color:var(--text-3);">+${autoTags.length - 4}</span>` : ''}
          </div>` : ''}
          <div style="font-size:12.5px;color:var(--text-3);line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${escapeHtml(c.bg)}</div>
        </div>`;
      }).join('')}

      ${filtered.length > CASES_STATE.pageLimit ? `
        <button class="btn-secondary" style="width:100%;margin-top:4px;" onclick="CASES_STATE.pageLimit+=40;renderCasesDynamicArea()">
          加载更多案例（已显示 ${shown.length} / ${filtered.length} 例）
        </button>
      ` : ''}
    </div>`}
  `;
}

function openCaseDetail(caseId) {
  CASES_STATE.activeId = caseId;
  CASES_STATE.revealed = false;
  renderCasesDetailBody();
  openOverlay('caseDetailOverlay');
  const body = document.getElementById('caseDetailBody');
  if (body) body.scrollTop = 0;
}

function renderCasesDetailBody() {
  const all = getAllRealCases();
  const c = all.find(x => x.id === CASES_STATE.activeId);
  if (!c) return;
  const filtered = getFilteredCases();
  const listForNav = filtered.some(x => x.id === c.id) ? filtered : all;
  const navIdx = listForNav.findIndex(x => x.id === c.id);
  const prevCase = navIdx > 0 ? listForNav[navIdx - 1] : null;
  const nextCase = navIdx < listForNav.length - 1 ? listForNav[navIdx + 1] : null;
  const globalIdx = all.findIndex(x => x.id === c.id);
  const isRead = getReadCaseIdSet().has(c.id);
  const autoTags = getCaseAutoTags(c);

  const mainHex = HEX_DATA.byKey[c.mainKey];
  const xunkong = getXunKongOfGz(c.dayGz);
  const exam = runLiuyaoPhysicalExam(mainHex, new Set(c.moving || []), c.monthGz, c.dayGz[1], xunkong);
  const lsStart = LIU_SHEN_START[c.dayGz[0]] || 0;

  const tEl = document.getElementById('caseDetailTitle');
  if (tEl) tEl.textContent = `案例 ${navIdx + 1} / ${listForNav.length} · ${c.cat}`;

  const body = document.getElementById('caseDetailBody');
  if (!body) return;
  body.innerHTML = `
    <div class="flat-section" style="padding-top:4px;">
      <div style="display:flex;align-items:center;gap:6px;margin-bottom:6px;flex-wrap:wrap;">
        <span class="pill-mini xs accent">${escapeHtml(c.cat)}</span>
        <span class="pill-mini xs">${escapeHtml(c.era)}</span>
        <span style="font-size:12px;font-weight:600;color:var(--seal);padding:2px 8px;border-radius:6px;background:rgba(166,44,43,0.08);">出处：${escapeHtml(c.source)}</span>
      </div>
      <div style="font-family:'Songti SC',serif;font-size:19px;font-weight:700;line-height:1.4;margin-bottom:8px;">${escapeHtml(c.title)}</div>

      ${autoTags.length ? `
        <div style="margin-bottom:9px;">
          <div style="font-size:11.5px;color:var(--text-3);margin-bottom:4px;">本卦实含知识点（点击可专攻同类）：</div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;">
            ${autoTags.map(t => `<button class="pill-mini xs ${CASES_STATE.tech===t?'accent':''}" onclick="jumpToCaseTechFilter('${escapeHtml(t)}')">#${escapeHtml(t)}</button>`).join('')}
          </div>
        </div>
      ` : ''}

      <div style="padding:10px 12px;border-radius:12px;background:var(--surface);border:1px solid var(--border);font-size:13.5px;color:var(--text-2);line-height:1.68;margin-bottom:10px;">
        <strong>【真实背景】</strong>${escapeHtml(c.bg)}
      </div>

      <div class="ly-gz-grid">
        <div class="ly-gz-cell"><span class="ly-gz-lbl">编号</span><span class="ly-gz-val">#${globalIdx + 1}</span></div>
        <div class="ly-gz-cell hi"><span class="ly-gz-lbl">月建</span><span class="ly-gz-val">${escapeHtml(c.monthGz)}月</span></div>
        <div class="ly-gz-cell hi"><span class="ly-gz-lbl">日辰</span><span class="ly-gz-val">${escapeHtml(c.dayGz)}日</span></div>
        <div class="ly-gz-cell"><span class="ly-gz-lbl">动爻</span><span class="ly-gz-val">${(c.moving||[]).length ? c.moving.join('·') + '爻' : '静卦'}</span></div>
        <div class="ly-gz-cell xk"><span class="ly-gz-lbl">旬空</span><span class="ly-gz-val">${escapeHtml(xunkong)}</span></div>
      </div>

      <div class="ly-square-frame">
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:14px;font-weight:700;padding:10px;border-bottom:1px solid var(--border);font-family:'Songti SC',serif;">
          <span>主卦 · ${mainHex.name}<span style="font-size:11.5px;font-weight:500;color:var(--text-3);margin-left:4px;">(${mainHex.palaceName}${mainHex.genIndex===6?'·游魂':mainHex.genIndex===7?'·归魂':''})</span></span>
          <span style="${exam.bianHex ? 'color:var(--seal);' : 'color:var(--text-3);font-weight:500;'}">${exam.bianHex ? `变卦 · ${exam.bianHex.name}` : '静卦无变'}</span>
        </div>
        <div class="ly-grid-head"><span>六神</span><span>伏神</span><span>本卦六爻</span><span style="text-align:center;">动</span><span>变卦六爻</span></div>
        ${[5,4,3,2,1,0].map(i => {
          const r = exam.examRows[i], ls = LIU_SHEN[(lsStart + i) % 6], b = r.bian;
          const fuHtml = r.fushen
            ? `<span class="fushen-tap" style="font-size:10.5px;letter-spacing:-0.02em;" onclick="event.stopPropagation();openFushenPop('${escapeHtml(r.fushen.label)}','${escapeHtml(r.liuqin+r.branch+r.wx)}','${POS_CN[r.pos]}','${escapeHtml(r.fushen.wx || r.fushen.label.slice(-1))}','${r.wx}')">${escapeHtml(r.fushen.label)}</span>`
            : '';
          return `<div class="ly-row ${r.isMov?'mov-row':''}" style="cursor:default;">
            <span style="color:var(--text-2);font-size:11.5px;">${ls}</span>
            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${fuHtml}</span>
            <div class="ly-main-cell">
              <span class="yao-svg ${r.bit?'yang':'yin'} ${r.isMov?'mov':''}"></span>
              <span class="ly-yao-txt">${r.liuqin}${r.branch}${r.wx}</span>
              ${r.isShi?'<span class="yao-badge shi">世</span>':(r.isYing?'<span class="yao-badge ying">应</span>':'')}
              ${r.isKong?'<span class="yao-badge kong">空</span>':''}
            </div>
            <span style="text-align:center;color:var(--seal);font-weight:700;font-size:13px;">${r.isMov ? (r.bit ? '○' : '×') : ''}</span>
            <div class="ly-bian-cell">${b ? `<span class="yao-svg sm ${b.bit?'yang':'yin'} ${r.isMov?'mov':''}"></span><span class="ly-bian-txt">${b.liuqin}${b.branch}${b.wx}</span>` : ''}</div>
          </div>`;
        }).join('')}
      </div>
    </div>

    <div class="flat-section">
      ${!CASES_STATE.revealed ? `
        <div style="text-align:center;padding:6px 0;">
          <div style="font-size:12.5px;color:var(--text-3);margin-bottom:10px;">先自己看盘思考 30 秒：取哪爻为用神？成败如何？想好再点下方揭晓：</div>
          <button class="btn-primary" style="width:100%;" onclick="CASES_STATE.revealed=true;renderCasesDetailBody()">揭晓真实结局与 1·2·3 拆解</button>
        </div>
      ` : `
        <div style="padding:12px 14px;border-radius:14px;background:var(--accent-soft);border:1px solid var(--accent);margin-bottom:12px;">
          <div style="font-size:12px;font-weight:700;color:var(--accent);margin-bottom:4px;">真实应验结局</div>
          <div style="font-size:14.5px;font-weight:600;color:var(--text);line-height:1.65;">${escapeHtml(c.outcome)}</div>
        </div>
        <div style="font-size:14.5px;font-weight:700;margin-bottom:8px;">为什么这么断？（1·2·3 详拆）</div>
        <div class="kp-list">
          ${c.steps.map((st, k) => `<div class="kp-item"><span class="kp-num ${k===1?'hot':''}">${k + 1}</span><div class="kp-body">${st}</div></div>`).join('')}
        </div>
      `}
    </div>

    <div class="flat-section" style="padding-bottom:36px;">
      <button class="${isRead ? 'btn-secondary' : 'btn-primary'}" style="width:100%;margin-bottom:10px;${isRead ? 'color:var(--accent);font-weight:600;' : ''}" onclick="toggleCaseReadStatus('${c.id}')">
        ${isRead ? '✓ 已看完（已变灰标记 · 点此取消）' : '✓ 我看完了（标记已看，列表变灰）'}
      </button>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <button class="btn-secondary" ${prevCase ? `onclick="openCaseDetail('${prevCase.id}')"` : 'disabled style="opacity:0.4;"'}>‹ 上一例</button>
        <button class="btn-secondary" ${nextCase ? `onclick="openCaseDetail('${nextCase.id}')"` : 'disabled style="opacity:0.4;"'}>下一例 ›</button>
      </div>
      ${String(c.id || '').startsWith('c_my_') ? `<button class="btn-secondary" style="width:100%;margin-top:10px;color:var(--seal);" onclick="deleteCustomRealCase('${c.id}')">删除此条自录案例</button>` : ''}
    </div>
  `;
}

function askAiAboutActiveCase() {
  const c = getAllRealCases().find(x => x.id === CASES_STATE.activeId);
  if (!c) { openCanwuPanel(); return; }
  const mh = HEX_DATA.byKey[c.mainKey];
  const xk = getXunKongOfGz(c.dayGz);
  const tags = getCaseAutoTags(c);
  const prompt = `我正在学习真实六爻案例【${c.title}】（出处：${c.source}；${c.monthGz}月 ${c.dayGz}日，空${xk}，主卦${mh?.name || ''}，动爻：${(c.moving||[]).join('、')||'静卦'}；包含知识点：${tags.join('、')||'无'}）。
背景：${c.bg}
真实结果：${c.outcome}
请用 1、2、3 直观重点再给我深挖一下这卦的细节取象、生克关键和同类卦怎么举一反三（不要废话）：`;
  openCanwuPanel(prompt, true);
}

// ==================== 个人书库/自定义录入新案例 ====================
function openExtractCaseModal() {
  const existing = document.getElementById('extractCaseModal');
  if (existing) existing.remove();
  const hexOpts = HEX_DATA.list.map(h => `<option value="${h.key}">${h.name}（${h.palaceName}）</option>`).join('');
  const catOpts = CASE_CATEGORIES.filter(x => x !== '全部').map(c => `<option value="${c}">${c}</option>`).join('');
  const m = document.createElement('div');
  m.id = 'extractCaseModal';
  m.style.cssText = 'position:fixed;inset:0;z-index:720;background:rgba(0,0,0,0.52);display:flex;align-items:flex-end;justify-content:center;';
  m.onclick = (e) => { if (e.target === m) m.remove(); };
  m.innerHTML = `
    <div style="width:100%;max-width:520px;max-height:88vh;overflow-y:auto;background:var(--bg);border-radius:18px 18px 0 0;padding:18px 16px 28px;border-top:1px solid var(--border);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <div style="font-size:16px;font-weight:700;">录入自己的真实卦例</div>
        <button class="pill-mini xs" onclick="document.getElementById('extractCaseModal')?.remove()">关闭</button>
      </div>
      <div style="font-size:12px;color:var(--text-3);margin-bottom:10px;line-height:1.5;">你在书里或实战中遇到的好卦例，填进这里就会自动装盘、自动打上全部知识点标签，并永久存入云端同步！</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;">
        <div><label style="font-size:12px;color:var(--text-3);">分类</label><select id="ncCat" class="form-input" style="margin-top:3px;">${catOpts}</select></div>
        <div><label style="font-size:12px;color:var(--text-3);">出处（书名/自占）</label><input id="ncSource" class="form-input" style="margin-top:3px;" placeholder="如：《增删卜易》或自占反馈" value="个人藏书/自占实录" /></div>
      </div>
      <div style="margin-bottom:8px;"><label style="font-size:12px;color:var(--text-3);">案例标题</label><input id="ncTitle" class="form-input" style="margin-top:3px;" placeholder="如：寅月甲子日占合作开店" /></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;">
        <div><label style="font-size:12px;color:var(--text-3);">月建(单字)</label><input id="ncMonth" class="form-input" style="margin-top:3px;" value="寅" maxlength="1" /></div>
        <div><label style="font-size:12px;color:var(--text-3);">日干支</label><input id="ncDay" class="form-input" style="margin-top:3px;" value="甲子" maxlength="2" /></div>
      </div>
      <div style="margin-bottom:8px;"><label style="font-size:12px;color:var(--text-3);">主卦</label><select id="ncHex" class="form-input" style="margin-top:3px;">${hexOpts}</select></div>
      <div style="margin-bottom:8px;"><label style="font-size:12px;color:var(--text-3);">动爻（填 1-6 用逗号隔开，静卦留空）</label><input id="ncMov" class="form-input" style="margin-top:3px;" placeholder="例如：2,5 或留空" /></div>
      <div style="margin-bottom:8px;"><label style="font-size:12px;color:var(--text-3);">背景描述</label><textarea id="ncBg" class="form-input" rows="2" style="margin-top:3px;" placeholder="问什么事、当时什么情况..."></textarea></div>
      <div style="margin-bottom:8px;"><label style="font-size:12px;color:var(--text-3);">真实结局</label><textarea id="ncOutcome" class="form-input" rows="2" style="margin-top:3px;" placeholder="最后应验结果..."></textarea></div>
      <div style="margin-bottom:12px;"><label style="font-size:12px;color:var(--text-3);">断卦要点（每行一条）</label><textarea id="ncSteps" class="form-input" rows="3" style="margin-top:3px;" placeholder="1. 用神旺衰...&#10;2. 动变关键..."></textarea></div>
      <button class="btn-primary" style="width:100%;" onclick="saveCustomRealCase()">保存到我的案例库</button>
    </div>
  `;
  document.body.appendChild(m);
}

async function saveCustomRealCase() {
  const cat = document.getElementById('ncCat')?.value || '求财买卖';
  const source = (document.getElementById('ncSource')?.value || '').trim() || '个人收录';
  const title = (document.getElementById('ncTitle')?.value || '').trim();
  const monthGz = (document.getElementById('ncMonth')?.value || '寅').trim().slice(0, 1);
  const dayGz = (document.getElementById('ncDay')?.value || '甲子').trim().slice(0, 2);
  const mainKey = document.getElementById('ncHex')?.value || '7_7';
  const movRaw = (document.getElementById('ncMov')?.value || '').trim();
  const moving = movRaw ? movRaw.split(/[,，、\s]+/).map(Number).filter(n => n >= 1 && n <= 6) : [];
  const bg = (document.getElementById('ncBg')?.value || '').trim();
  const outcome = (document.getElementById('ncOutcome')?.value || '').trim();
  const stepsRaw = (document.getElementById('ncSteps')?.value || '').trim();
  if (!title || !bg || !outcome) { showToast('请把标题、背景和真实结局填完整'); return; }
  if (!BRANCHES.includes(monthGz) || dayGz.length !== 2 || !STEMS.includes(dayGz[0]) || !BRANCHES.includes(dayGz[1])) {
    showToast('月建请填单个地支（如寅），日辰请填合法干支（如甲子）'); return;
  }
  const steps = stepsRaw
    ? stepsRaw.split(/\n+/).map(s => escapeHtml(s.trim())).filter(Boolean)
    : ['<strong>自录要点：</strong>可点击右上角 AI 让参悟帮你补充 1·2·3 步详拆。'];
  const newItem = {
    id: uid('c_my'),
    cat,
    era: '个人收录',
    source,
    title,
    monthGz,
    dayGz,
    mainKey,
    moving: Array.from(new Set(moving)).sort((a, b) => a - b),
    bg,
    outcome,
    steps
  };
  if (!Array.isArray(state.settings.customCases)) state.settings.customCases = [];
  state.settings.customCases.unshift(newItem);
  await saveSettingsMeta();
  document.getElementById('extractCaseModal')?.remove();
  showToast('已收录到真实案例库，并自动标好知识点！');
  renderCasesListView(document.getElementById('studyScrollArea'));
  openCaseDetail(newItem.id);
}

async function deleteCustomRealCase(caseId) {
  if (!Array.isArray(state.settings.customCases)) return;
  state.settings.customCases = state.settings.customCases.filter(x => x.id !== caseId);
  await saveSettingsMeta();
  closeOverlay('caseDetailOverlay');
  showToast('已删除该条自录案例');
  renderCasesListView(document.getElementById('studyScrollArea'));
}
