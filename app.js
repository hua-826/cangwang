// ==================== 参悟 V11 · 多AI引擎、照片识图、事后反推、档案拖拽与全局串联 (app.js) ====================

// ==================== 1. 多 AI 模型引擎与照片识图 / OCR 兜底 ====================
const AI_PRESETS = {
  deepseek: { name: 'DeepSeek 主力', baseUrl: 'https://api.deepseek.com', flashModel: 'deepseek-chat', proModel: 'deepseek-reasoner' },
  qwen: { name: '通义千问', baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1', flashModel: 'qwen-plus', proModel: 'qwen-max' },
  zhipu: { name: '智谱清言', baseUrl: 'https://open.bigmodel.cn/api/paas/v4', flashModel: 'glm-4-flash', proModel: 'glm-4-plus' },
  kimi: { name: 'Kimi (月之暗面)', baseUrl: 'https://api.moonshot.cn/v1', flashModel: 'moonshot-v1-8k', proModel: 'moonshot-v1-32k' },
  gemini_oai: { name: '中转/Gemini', baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai', flashModel: 'gemini-2.5-flash', proModel: 'gemini-2.5-pro' }
};
const VISION_PRESETS = {
  zhipu_v: { baseUrl: 'https://open.bigmodel.cn/api/paas/v4', model: 'glm-4v-flash' },
  qwen_v: { baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1', model: 'qwen-vl-plus' }
};

function getActiveAiProfile() {
  const s = state.settings;
  if (!Array.isArray(s.aiProfiles) || !s.aiProfiles.length) {
    s.aiProfiles = [{ id: 'p_ds', name: 'DeepSeek 主力', apiKey: s.apiKey || '', baseUrl: s.baseUrl || 'https://api.deepseek.com', flashModel: s.flashModel || 'deepseek-chat', proModel: s.proModel || 'deepseek-reasoner' }];
    s.activeProfileId = 'p_ds';
  }
  const prof = s.aiProfiles.find(p => p.id === s.activeProfileId) || s.aiProfiles[0];
  s.apiKey = prof.apiKey || s.apiKey || '';
  s.baseUrl = prof.baseUrl || 'https://api.deepseek.com';
  s.flashModel = prof.flashModel || 'deepseek-chat';
  s.proModel = prof.proModel || 'deepseek-reasoner';
  return prof;
}

function updateCanwuModelBadge() {
  const el = document.getElementById('canwuModelBadge'); if (!el) return;
  const prof = getActiveAiProfile();
  const tierLabel = state.settings.useTier === 'pro' ? '深度' : '极速';
  el.textContent = `${(prof.name || 'AI').slice(0, 8)}·${tierLabel}`;
}

function ensureApiKey() {
  const prof = getActiveAiProfile();
  if (!prof.apiKey) {
    showToast('请先在设置里填入你的 API Key（支持 DeepSeek / 千问 / 智谱等）');
    openSettings();
    return false;
  }
  return true;
}

function redactPrivateText(text) {
  if (state.settings.redactNames === false) return text;
  let out = String(text || '').replace(/1[3-9]\d{9}/g, '[已隐藏]');
  state.archives.forEach(a => { if (a.personName && a.personName.length >= 2) out = out.split(a.personName).join('命主'); });
  return out;
}

async function callLLM(messages, { stream = false, tier = null, onChunk = null } = {}) {
  const s = state.settings, prof = getActiveAiProfile();
  const model = (tier || s.useTier) === 'pro' ? (prof.proModel || 'deepseek-reasoner') : (prof.flashModel || 'deepseek-chat');
  const base = (prof.baseUrl || 'https://api.deepseek.com').replace(/\/$/, '');
  const endpoint = base.endsWith('/chat/completions') ? base : `${base}/chat/completions`;
  const resp = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${prof.apiKey}` },
    body: JSON.stringify({ model, messages: messages.map(m => ({ role: m.role, content: typeof m.content === 'string' ? redactPrivateText(m.content) : m.content })), stream, temperature: 0.62 })
  });
  if (!resp.ok) throw new Error(`接口失败(${resp.status})`);
  if (!stream) {
    const d = await resp.json();
    if (d.usage) { s.tokensIn += d.usage.prompt_tokens || 0; s.tokensOut += d.usage.completion_tokens || 0; saveSettingsMeta(); }
    return d.choices?.[0]?.message?.content || '';
  }
  const reader = resp.body.getReader(), dec = new TextDecoder();
  let full = '', buf = '';
  while (true) {
    const { done, value } = await reader.read(); if (done) break;
    buf += dec.decode(value, { stream: true });
    const lines = buf.split('\n'); buf = lines.pop() || '';
    for (const ln of lines) {
      const t = ln.trim(); if (!t.startsWith('data:')) continue;
      const p = t.slice(5).trim(); if (p === '[DONE]') continue;
      try { const delta = JSON.parse(p).choices?.[0]?.delta?.content || ''; if (delta) { full += delta; if (onChunk) onChunk(full); } } catch (e) {}
    }
  }
  s.tokensIn += Math.round(JSON.stringify(messages).length * 0.6);
  s.tokensOut += Math.round(full.length * 0.8);
  saveSettingsMeta();
  return full;
}

function hasVisionConfig() {
  const s = state.settings, prof = getActiveAiProfile();
  if (s.visionModel && (s.visionApiKey || prof.apiKey)) return true;
  const activeM = (prof.flashModel || '').toLowerCase();
  if (/vl|4v|vision|gpt-4o|gemini|claude/.test(activeM) && prof.apiKey) return true;
  return false;
}

async function callVisionLLM(dataUrl, userPrompt, sysPrompt = '') {
  const s = state.settings, prof = getActiveAiProfile();
  const useCustom = Boolean(s.visionModel && (s.visionApiKey || prof.apiKey));
  const vKey = useCustom ? (s.visionApiKey || prof.apiKey) : prof.apiKey;
  const vBase = (useCustom ? (s.visionBaseUrl || prof.baseUrl) : prof.baseUrl || 'https://open.bigmodel.cn/api/paas/v4').replace(/\/$/, '');
  const vModel = useCustom ? s.visionModel : prof.flashModel;
  const endpoint = vBase.endsWith('/chat/completions') ? vBase : `${vBase}/chat/completions`;
  const msgs = [];
  if (sysPrompt) msgs.push({ role: 'system', content: sysPrompt });
  msgs.push({
    role: 'user',
    content: [
      { type: 'text', text: redactPrivateText(userPrompt || '请详细看懂这张图片并给出专业术数分析。') },
      { type: 'image_url', image_url: { url: dataUrl } }
    ]
  });
  const resp = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${vKey}` },
    body: JSON.stringify({ model: vModel, messages: msgs, temperature: 0.35 })
  });
  if (!resp.ok) throw new Error(`识图接口失败(${resp.status})`);
  const d = await resp.json();
  if (d.usage) { s.tokensIn += d.usage.prompt_tokens || 0; s.tokensOut += d.usage.completion_tokens || 0; saveSettingsMeta(); }
  return d.choices?.[0]?.message?.content || '';
}

function loadExternalScriptFallback(urls, checkFn, timeoutMs = 8000) {
  if (checkFn()) return Promise.resolve();
  return new Promise((resolve, reject) => {
    let idx = 0;
    const tryNext = () => {
      if (checkFn()) return resolve();
      if (idx >= urls.length) return reject(new Error('网络线路超时，请检查网络或切换 Wi-Fi'));
      const src = urls[idx++];
      const s = document.createElement('script');
      s.src = src;
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        s.remove();
        tryNext();
      }, timeoutMs);
      s.onload = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (checkFn()) resolve();
        else tryNext();
      };
      s.onerror = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        s.remove();
        tryNext();
      };
      document.head.appendChild(s);
    };
    tryNext();
  });
}

async function extractTextFromImage(dataUrl, customPrompt = '') {
  if (hasVisionConfig()) {
    return (await callVisionLLM(dataUrl, customPrompt || '请准确提取图片中的全部文字与排盘信息，保持原有结构，不要添加多余废话。')).replace(/\*/g, '').trim();
  }
  if (confirm('扫描图识字需要配置视觉模型（本地离线识字对古籍容易出乱码，已移除）。\n推荐免费配置智谱识图模型（glm-4v-flash）；或者直接按原版 PDF 高清看书即可。\n\n现在去配置免费识图模型吗？')) {
    openSettings('ai');
    applyVisionPreset('zhipu_v');
  }
  throw new Error('未配置视觉识图模型（可直接用高清原版 PDF 浏览）');
}

// 聊天图片压缩与预览
function handleChatImageSelect(e) {
  const file = e.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const maxW = 960, scale = Math.min(1, maxW / img.width);
      const c = document.createElement('canvas'); c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      state.pendingChatImg = c.toDataURL('image/jpeg', 0.8);
      document.getElementById('chatImgPreviewEl').src = state.pendingChatImg;
      document.getElementById('chatImgPreviewBar').classList.add('show');
      document.getElementById('chatImgModeHint').textContent = hasVisionConfig()
        ? '已附照片 · 将直接调用视觉模型看图分析'
        : '已附照片 · 未配视觉模型，将自动本地识字后交主力 AI 分析';
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
  e.target.value = '';
}
function clearPendingChatImage() {
  state.pendingChatImg = null;
  document.getElementById('chatImgPreviewBar')?.classList.remove('show');
  const el = document.getElementById('chatImgPreviewEl'); if (el) el.src = '';
}

// ==================== 2. 文本渲染、检索与盘面摘要（含完整六爻/八字细盘） ====================
// 问师全宽沉浸样式已统一维护在 index.html 中（无 !important 注入）
function ensureCanwuGeminiStyle() {}

function formatRichText(text) {
  let html = escapeHtml(text || '').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/【([^】]+)】/g, '<strong>【$1】</strong>').replace(/\*/g, '');
  html = html.replace(/《([^》]+)》第(\d+)页/g, `<span class="ref-jump" onclick="jumpToBookPage('$1',$2)">《$1》第$2页</span>`);
  html = html.replace(/\[应期[:：](\d{4}-\d{2}-\d{2})\]/g, `<span class="ref-jump" onclick="flagYingqiDate('$1')">标记应期 $1</span>`);
  return html.replace(/\n/g, '<br/>');
}

function jumpToBookPage(t, p) {
  const b = state.books.find(x => x.title.includes(t) || t.includes(x.title));
  if (b) openReader(b.id, Number(p));
  else showToast(`书房中未找到《${t}》`);
}

async function flagYingqiDate(dStr) {
  if (state.currentResult) {
    state.currentResult.yingqiDates = Array.from(new Set([...(state.currentResult.yingqiDates || []), dStr]));
    await saveCurrentResultToArchive();
  }
  state.calSelectedDate = dStr;
  const [y, m] = dStr.split('-').map(Number);
  state.calYear = y; state.calMonth = m - 1;
  showToast(`已将 ${dStr} 标记到万年干支历`);
}

const DOMAIN_KEY_TERMS = ['月破','暗动','日破','旬空','伏神','飞神','进神','退神','回头克','回头生','三合','六合','六冲','反吟','伏吟','用神','世爻','应爻','独发','随鬼入墓','游魂','归魂','调候','用神','忌神','喜神','相穿','羊刃','七杀','伤官','食神','财库','官库','岁运并临','值符','值使','门迫','击刑','入墓','马星','体用','三传','四课','四化'];

const SEARCH_SYNONYMS = [
  ['空亡', '旬空', '真空', '假空', '出空', '冲空', '填实', '避空'],
  ['暗动', '日冲', '日破', '旺相静爻'],
  ['月破', '月冲', '实破', '合破', '破而有救'],
  ['化进', '化进神', '进神', '亥化子', '寅化卯', '巳化午', '申化酉', '丑化辰', '辰化未', '未化戌', '戌化丑'],
  ['化退', '化退神', '退神', '子化亥', '卯化寅', '午化巳', '酉化申'],
  ['回头克', '回头生', '变爻克', '动化克', '化克'],
  ['伏神', '飞神', '出伏', '伏藏'],
  ['入墓', '随鬼入墓', '动化墓', '日墓', '冲墓'],
  ['反吟', '伏吟', '反复'],
  ['三合', '三合局', '申子辰', '亥卯未', '寅午戌', '巳酉丑'],
  ['六冲', '六合', '冲散', '合绊', '合起'],
  ['用神', '原神', '忌神', '仇神', '世爻', '应爻'],
  ['应期', '断应期', '何时应', '哪日应'],
  ['调候', '寒暖', '燥湿', '穷通', '病药'],
  ['格局', '月令', '透干', '通根', '成格', '破格'],
  ['喜用', '喜用神', '忌神', '扶抑', '通关']
];

const QUERY_STOP_RE = /^(?:什么|怎么|如何|区别|相同|不同|对比|一下|请帮|告诉我|为什么|请问|意思|理解|书里|原书|分别|以及|哪些|这个|那个|有没有|是不是|能不能)$/;

function expandQueryTermsForBooks(qText) {
  const q = String(qText || '');
  const simpQ = typeof convertTradToSimp === 'function' ? convertTradToSimp(q) : q;
  const exactSet = new Set();
  const synSet = new Set();
  const domainHits = DOMAIN_KEY_TERMS.filter(t => q.includes(t) || simpQ.includes(t));
  domainHits.forEach(t => exactSet.add(t));
  // 2~4字中文切词
  const chunks = simpQ.match(/[\u4e00-\u9fa5]{2,}/g) || [];
  chunks.forEach(ch => {
    if (ch.length <= 4 && !QUERY_STOP_RE.test(ch)) exactSet.add(ch);
    else if (ch.length > 4) {
      for (let i = 0; i <= ch.length - 2; i++) {
        const sub2 = ch.slice(i, i + 2);
        if (!QUERY_STOP_RE.test(sub2)) exactSet.add(sub2);
        if (i + 3 <= ch.length) {
          const sub3 = ch.slice(i, i + 3);
          if (!QUERY_STOP_RE.test(sub3)) exactSet.add(sub3);
        }
      }
    }
  });
  // 同义术数词自动扩展
  SEARCH_SYNONYMS.forEach(group => {
    if (group.some(w => simpQ.includes(w))) {
      group.forEach(w => { if (!exactSet.has(w)) synSet.add(w); });
    }
  });
  return {
    domainHits: [...new Set(domainHits)].slice(0, 12),
    exactTokens: [...exactSet].slice(0, 20),
    synTokens: [...synSet].slice(0, 16)
  };
}

// NotebookLM 级多书精准段落窗口检索：支持 1 本～N 本公平分配配额，定位关键词真实上下文而非只截开头
function retrieveFromSelectedBooks(bookIds, qText) {
  const tbs = state.books.filter(b => bookIds.includes(b.id));
  if (!tbs.length) return '';
  const { domainHits, exactTokens, synTokens } = expandQueryTermsForBooks(qText);
  const totalBudget = 13500;
  const perBookBudget = Math.max(900, Math.min(3400, Math.floor(totalBudget / tbs.length)));
  const maxChunksPerBook = tbs.length <= 2 ? 4 : (tbs.length <= 5 ? 3 : 2);
  const perChunkLen = Math.max(360, Math.min(820, Math.floor(perBookBudget / maxChunksPerBook)));

  return tbs.map(b => {
    const chs = state.chapters.filter(c => c.bookId === b.id && c.content && c.content.trim().length > 18);
    if (!chs.length) {
      return `【书房原书：《${b.title}》】\n（该书当前为纯扫描图片 PDF，尚无提取文字，无法直接检索）`;
    }
    const candidates = [];
    for (const c of chs) {
      const rawTxt = c.content || '';
      const normTitle = typeof convertTradToSimp === 'function' ? convertTradToSimp(c.title || '') : (c.title || '');
      const paras = rawTxt.split(/\n+/).map(s => s.trim()).filter(Boolean);
      let titleBonus = 0;
      domainHits.forEach(tm => { if (normTitle.includes(tm)) titleBonus += 9; });
      exactTokens.forEach(tk => { if (normTitle.includes(tk)) titleBonus += 4; });

      let bestParaIdx = 0, bestParaScore = -1;
      for (let pi = 0; pi < paras.length; pi++) {
        const pNorm = typeof convertTradToSimp === 'function' ? convertTradToSimp(paras[pi]) : paras[pi];
        let ps = 0;
        for (const tm of domainHits) if (pNorm.includes(tm)) ps += 6;
        for (const tk of exactTokens) if (pNorm.includes(tk)) ps += 3;
        for (const sy of synTokens) if (pNorm.includes(sy)) ps += 2;
        if (ps > bestParaScore) { bestParaScore = ps; bestParaIdx = pi; }
      }
      const totalScore = bestParaScore + titleBonus;
      if (totalScore > 0) {
        // 抽取命中段落及其前后相邻段落，确保上下文完整不腰斩
        const startI = Math.max(0, bestParaIdx - 1);
        const endI = Math.min(paras.length, bestParaIdx + 3);
        const snippet = paras.slice(startI, endI).join('\n').slice(0, perChunkLen);
        candidates.push({ c, score: totalScore, snippet });
      }
    }
    candidates.sort((a, b2) => b2.score - a.score);
    const picked = candidates.slice(0, maxChunksPerBook);
    if (!picked.length) {
      // 通用总结类问题（如“理一套看盘顺序”“对比书的异同”）兜底取目录前两节核心概论
      if (/总论|核心|顺序|框架|异同|分歧|目录|总结|概览/.test(qText)) {
        const intro = chs.slice(0, 2).map(c => `《${b.title}》第${c.pageNum}页（${c.title || ''}）：${(c.content || '').slice(0, Math.min(550, perChunkLen))}`).join('\n');
        return `【书房原书：《${b.title}》（目录概论节选）】\n${intro}`;
      }
      return `【书房原书：《${b.title}》】\n（本书现有正文中未直接检索到与该问题匹配的原话）`;
    }
    return `【书房原书：《${b.title}》】\n` + picked.map(({ c, snippet }) =>
      `《${b.title}》第${c.pageNum}页（${c.title || ''}）：\n${snippet}`
    ).join('\n---\n');
  }).join('\n========\n');
}

function buildChartDigestForAI(rec) {
  if (rec.category === '六爻') {
    const d = rec.data, mh = HEX_DATA.byKey[d.mainKey];
    const exam = runLiuyaoPhysicalExam(mh, new Set(d.moving || []), d.monthGz[1], d.dayGz[1], d.xunkong);
    const lsStart = LIU_SHEN_START[d.dayGz[0]] || 0;
    const rows = [5,4,3,2,1,0].map(i => {
      const r = exam.examRows[i];
      const yinYangSym = r.bit ? '▅▅▅▅▅' : '▅▅  ▅▅';
      const movStr = r.isMov ? (r.bit ? ' ○ 变 ' : ' × 变 ') + (r.bian ? `${r.bian.liuqin}${r.bian.branch}${r.bian.wx}` : '') : ' (静)';
      const tagsAll = [...r.tags, ...(r.relTags || [])].join('、');
      return `${POS_CN[r.pos]} ${LIU_SHEN[(lsStart+i)%6]} ${r.fushen ? '[伏'+r.fushen.label+'] ' : ''}${yinYangSym} ${r.liuqin}${r.branch}${r.wx}${r.isShi?'[世]':(r.isYing?'[应]':'')}${r.isKong?'[空]':''}${d.lockedYongshenPos===r.pos?'[指定用神]':''}${movStr} | 状态：${tagsAll}`;
    }).join('\n');
    return `【六爻排盘】\n求测问题：${rec.question || rec.title}（${rec.dir || '一事一问'} · ${rec.gender}）\n起卦时间：${rec.castTimeStr || ''} | 农历：${rec.lunarFull || rec.lunarStr || ''}\n背景处境：${rec.contextText || '未填'}\n四柱干支：${d.yearGz}年 ${d.monthGz}月 ${d.dayGz}日 ${d.hourGz}时（旬空：${d.xunkong}）\n主卦：${mh.name}（${mh.palaceName}）${exam.bianHex ? ' → 变卦：' + exam.bianHex.name + '（' + exam.bianHex.palaceName + '）' : '（静卦无变）'}\n三合局：${exam.sanheHits.join('、') || '无'}\n完整六爻：\n${rows}`;
  }
  if (rec.category === '八字') {
    const d = rec.data, ps = d.pillars;
    const pInfo = d.patternInfo || (typeof analyzeBaziPattern === 'function' ? analyzeBaziPattern(ps, ps[2].s, ps[2].swx) : null);
    const pTxt = ps.map((p, i) => `${['年柱','月柱','日柱','时柱'][i]}：${p.gz}（${p.shishen}｜藏:${(p.hiddenList||[]).map(h=>h.s+h.tg).join(' ')}｜星运:${p.xingyun||''}｜自坐:${p.zizuo||''}｜纳音:${p.nayin||''}｜空:${p.kongwang||''}｜神煞:${(p.shensha||[]).join('/')}）`).join('\n');
    const dy = (d.dayun || [])[state.bzSelDyIdx || 0], ln = dy?.liunian?.[state.bzSelLnIdx || 0];
    let lyStr = '';
    if (ln && typeof state.bzSelLyIdx === 'number' && state.bzSelLyIdx >= 0) {
      const lnYearStartS = [2,4,6,8,0][STEMS.indexOf(ln.s) % 5];
      const lyGz = STEMS[(lnYearStartS + state.bzSelLyIdx) % 10] + BRANCHES[(2 + state.bzSelLyIdx) % 12];
      lyStr = ` / ${lyGz}流月`;
    }
    const patStr = pInfo ? `\n格局与旺衰：${pInfo.patternName}（${pInfo.patternNote}）｜${pInfo.strengthLevel}（${pInfo.deLing}·得地${pInfo.deDiCount}/4·得势${pInfo.deShiCount}/3）\n扶抑喜用参考：喜 ${pInfo.xiWx}；忌 ${pInfo.jiWx}` : '';
    return `【八字命盘】\n命主：${rec.title}（${rec.gender==='男'?'乾造':'坤造'}）\n公历/干支：${rec.castTimeStr} | 农历：${rec.lunarFull || ''}\n人元司令：${d.renYuan || ''} | 节气：${d.jieqiDesc || ''}\n起运交运：${d.startYunDesc || ''}${d.jiaoYunDesc ? ' · ' + d.jiaoYunDesc : ''}\n胎元：${d.taiYuan || ''} | 胎息：${d.taiXi || ''} | 命宫：${d.mingGong || ''} | 身宫：${d.shenGong || ''}${patStr}\n四柱明细：\n${pTxt}\n原局天干：${(d.origInter?.stems||[]).join('、')||'平和'}\n原局地支：${(d.origInter?.branches||[]).join('、')||'平和'}\n当前选中岁运：${dy ? dy.gz+'大运('+dy.age+'岁起)' : ''} / ${ln ? ln.year+' '+ln.gz+'流年' : ''}${lyStr}\n穷通宝鉴参考：${d.qiongtong || ''}`;
  }
  return `【${rec.category}排盘】\n事项：${rec.title}\n时间：${rec.castTimeStr || ''} ${rec.lunarFull || ''}\n排盘硬数据：${JSON.stringify(rec.data)}`;
}

function getWeakSpotsPrompt() {
  const ws = (state.settings.weakSpots || []).slice(-6);
  if (!ws.length) return '';
  return `\n【用户历史练习薄弱点】：${ws.map(w => w.tag).join('、')}。如果本次盘面或问题恰好踩中其中某一点，请在开头先提醒他留意这个老盲区。`;
}

function getRecentArchivesDigest(cat, limit = 5) {
  const list = state.archives
    .filter(a => !cat || a.category === cat)
    .sort((a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0))
    .slice(0, limit);
  if (!list.length) return '';
  return '\n【用户近期实战档案库参考（可直接前后对照）】\n' + list.map((a, idx) => {
    const vMap = { hit: '已应验', miss: '有偏差', pending: '待验证' };
    const outStr = a.outcome ? `｜实际结果：${a.outcome.slice(0, 40)}` : '';
    return `${idx + 1}. [${a.category}·${vMap[a.verdict] || '待验证'}] ${a.title}（${(a.castTimeStr || '').slice(0, 11)}）${outStr}`;
  }).join('\n');
}

async function runSelectedBooksAnalysis() {
  if (!ensureApiKey()) return;
  const rec = state.currentResult; if (!rec) return;
  const btn = document.getElementById('runChartAiBtn'); if (btn) { btn.disabled = true; btn.textContent = '参悟推演中...'; }
  const chosen = state.books.filter(b => state.selectedBookIds.includes(b.id));
  const label = chosen.length === 0 ? '经典断' : (chosen.length === 1 ? `《${chosen[0].title}》` : `多书对照(${chosen.length}本)`);
  const digest = buildChartDigestForAI(rec);
  const bookCtx = retrieveFromSelectedBooks(state.selectedBookIds, digest + ' ' + rec.title);
  const mems = state.memories.filter(m => m.category === rec.category).slice(0, 12).map((m, i) => `${i + 1}. ${m.text}`).join('\n');
  const selfBlock = (state.showSelfJudge && state.selfReason.trim()) ? `\n【用户盲断自判】：用户判「${state.selfVerdict}」，理由：「${state.selfReason.trim()}」。请务必在回复最前面单列【思路对照】，客观肯定他看准的地方，并直接指出他看漏或断反的关键理法！` : '';

  const sys = `你是用户的私人术数实战教练「参悟」，今日公历 ${formatDateKey(new Date())}。
铁律：
1. 严禁说「总体有波折保持心态就会好」这种两头堵的算命废话，严禁无脑吹捧，全程说人话、讲硬证据。
2. 所有旺衰、月破、暗动、旬空、冲合刑穿、化进退神已由底层代码算死，严禁自行篡改。
3. 先给核心定论，再分三层清晰展开：【第一层·吉凶定性】（引用参考书须标《书名》第X页）、【第二层·细节象意】（结合现实处境与六神/十神/神煞）、【第三层·具体应期】（换算公历并用 [应期:YYYY-MM-DD] 标注）。
4. 严禁在回复中使用任何星号符号。${mems ? '\n【用户个人备忘要求】\n' + mems : ''}${getWeakSpotsPrompt()}${getRecentArchivesDigest(rec.category, 3)}${selfBlock}`;

  try {
    const content = (await callLLM([{ role: 'system', content: sys }, { role: 'user', content: `请精准剖析以下盘面：\n${digest}\n\n${bookCtx ? '书房参考原文：\n' + bookCtx : ''}` }])).replace(/\*/g, '').trim();
    const yqs = Array.from(content.matchAll(/\[应期[:：](\d{4}-\d{2}-\d{2})\]/g)).map(m => m[1]);
    if (yqs.length) rec.yingqiDates = Array.from(new Set([...(rec.yingqiDates || []), ...yqs]));
    rec.reports.push({ id: uid('rep'), label, content, createdAt: Date.now() });
    state.activeReportTab = rec.reports.length - 1;
    await saveCurrentResultToArchive();
    renderResultOverlay();
  } catch (e) { showToast('分析失败：' + e.message); }
  finally { if (btn) { btn.disabled = false; btn.textContent = '+ 再做一份对比分析'; } }
}

// 事后「AI 反推复盘」（错一卦长一寸）
async function runOutcomeRetrospective() {
  if (!ensureApiKey()) return;
  const rec = state.currentResult; if (!rec) return;
  if (!(rec.outcome || '').trim()) return showToast('请先在上方填写「真实应验结果」，再点反推');
  const btn = document.getElementById('retroAiBtn'); if (btn) { btn.disabled = true; btn.textContent = 'AI 反推复盘中...'; }
  const digest = buildChartDigestForAI(rec);
  try {
    const prompt = `你是一位严厉且实事求是的术数复盘教练。下面这份排盘已经出了真实结果，请你拿着既成事实倒推原盘（严禁马后炮瞎圆、严禁星号）：
${digest}

【当时个人思路】：${rec.note || '未填'}
【当时 AI 剖析】：${(rec.reports?.[0]?.content || '无').slice(0, 500)}
【真实应验结果】：${rec.outcome}（判定：${rec.verdict === 'hit' ? '已应验' : (rec.verdict === 'miss' ? '有偏差' : '待定')}）

请输出三部分：
【一、事后倒推真因】：对照真实结果，盘面里真正起决定作用的那个关键信号是哪一爻/哪一柱？
【二、当时漏看/误判点】：直截了当指出当时思维里的盲区。
【三、提炼成一条实战铁律】：用 25 字以内总结一条下次绝不再犯的经验（前面加上 ###教训### 标记）。`;
    const raw = (await callLLM([{ role: 'user', content: prompt }])).replace(/\*/g, '').trim();
    const [mainText, lessonPart] = raw.split('###教训###');
    const cleanReport = (mainText || raw).trim() + (lessonPart ? `\n\n【已自动记入备忘的铁律】${lessonPart.trim()}` : '');
    rec.reports.push({ id: uid('rep'), label: '事后反推', content: cleanReport, createdAt: Date.now() });
    state.activeReportTab = rec.reports.length - 1;
    if (lessonPart && lessonPart.trim()) {
      await saveMemoryItem(rec.category, 'retro', `【反推教训】${lessonPart.trim().slice(0, 80)}`);
    }
    await saveCurrentResultToArchive();
    renderResultOverlay();
    showToast('事后反推完成，实战教训已自动写入 AI 备忘');
  } catch (e) { showToast('反推失败：' + e.message); }
  finally { if (btn) { btn.disabled = false; btn.textContent = 'AI 事后反推（错一卦长一寸）'; } }
}

function followUpFromResult() { const r = state.currentResult; if (!r) return; closeOverlay('resultOverlay'); switchMainTab('canwu'); switchCanwuRoom(r.category); document.getElementById('chatInput').value = `承接刚排的「${r.title}」，我想继续追问：`; }
function askSelectedBooksAboutChart() {
  const r = state.currentResult;
  if (!r) return;
  const digest = buildChartDigestForAI(r);
  closeOverlay('resultOverlay');
  switchMainTab('canwu');
  switchCanwuRoom(r.category);
  const ids = getActiveCanwuBookIds();
  const picked = state.books.filter(b => ids.includes(b.id));
  const bookNote = picked.length
    ? `请严格结合我勾选的 ${picked.length} 本书（${picked.slice(0, 3).map(b => '《' + b.title + '》').join('、')}${picked.length > 3 ? '等' : ''}）来直断此盘，标明原书出处，如有各书分歧请一并点明：`
    : `请直接干脆利落拆解下面这个排盘的核心吉凶、关键生克主线与应期：`;
  const inp = document.getElementById('chatInput');
  if (inp) {
    inp.value = `${bookNote}\n\n${digest}`;
    autoResizeInput(inp);
    sendCanwuMessage();
  }
}
async function feedbackResultToBrain() { const r = state.currentResult; if (!r) return; const fix = prompt('写下这次发现的规律或纠偏，存入 AI 备忘：'); if (!fix?.trim()) return; await saveMemoryItem(r.category, 'fix', fix.trim()); showToast('已记入 AI 备忘'); }

// ==================== 3. 参悟问答页（多书知识源任意勾选 + 多书异同对比 + 极简直答 + 深度思考秒切） ====================
function getActiveCanwuBookIds() {
  const validIds = new Set(state.books.map(b => b.id));
  if (Array.isArray(state.settings.canwuBookIds)) {
    return state.settings.canwuBookIds.filter(id => validIds.has(id));
  }
  // 首次默认勾选当前门类的全部有字书籍（不限数量）
  return state.books.filter(b => b.category === state.canwuRoom || b.category === '其他').map(b => b.id);
}

function updateCanwuSourceBarUI() {
  const ids = getActiveCanwuBookIds();
  const picked = state.books.filter(b => ids.includes(b.id));
  const sumEl = document.getElementById('canwuSourceSummary');
  if (sumEl) {
    if (!state.books.length) sumEl.textContent = '书房暂无书籍（先去书房导入）';
    else if (!picked.length) sumEl.textContent = '未选书（自由问答 · 点此选书）';
    else if (picked.length === 1) sumEl.textContent = `《${picked[0].title}》`;
    else if (picked.length === 2) sumEl.textContent = `已选 2 本：${picked.map(b => b.title.slice(0, 6)).join('、')}`;
    else sumEl.textContent = `已选 ${picked.length} 本书（${picked.slice(0, 2).map(b => b.title.slice(0, 5)).join('、')}等）`;
  }
  const strictOn = state.settings.canwuStrictBooks !== false;
  const stBtn = document.getElementById('canwuStrictBtn');
  if (stBtn) {
    stBtn.classList.toggle('active', strictOn && picked.length > 0);
    stBtn.textContent = strictOn ? '仅限原书' : '原书+拓展';
  }
  const tierBtn = document.getElementById('canwuTierBtn');
  if (tierBtn) {
    const isPro = (state.settings.useTier || 'flash') === 'pro';
    tierBtn.textContent = isPro ? '深度思考' : '极速';
    tierBtn.classList.toggle('seal', isPro);
  }
  const conBtn = document.getElementById('canwuConciseBtn');
  if (conBtn) {
    const isCon = state.settings.canwuConcise !== false;
    conBtn.textContent = isCon ? '精简直答' : '展开细讲';
    conBtn.classList.toggle('active', !isCon);
  }
}

async function toggleCanwuTierQuick() {
  state.settings.useTier = (state.settings.useTier || 'flash') === 'pro' ? 'flash' : 'pro';
  await saveSettingsMeta();
  updateCanwuSourceBarUI();
  updateCanwuModelBadge();
  showToast(state.settings.useTier === 'pro' ? '已切至【深度思考档】（复杂多书对比/难卦更聪明）' : '已切至【极速直答档】（日常响应更快）');
}

async function toggleCanwuConciseMode() {
  state.settings.canwuConcise = state.settings.canwuConcise === false;
  await saveSettingsMeta();
  updateCanwuSourceBarUI();
  showToast(state.settings.canwuConcise ? '已切至【精简直答】：结论先行，不讲废话' : '已切至【展开细讲】：保留完整推理与原书长细节');
}

async function toggleCanwuStrictBooks() {
  state.settings.canwuStrictBooks = state.settings.canwuStrictBooks === false;
  await saveSettingsMeta();
  updateCanwuSourceBarUI();
  showToast(state.settings.canwuStrictBooks ? '已锁定【仅限所选原书】：书里没写就直说未载，绝不乱串流派' : '已切为【原书优先 + 综合拓展】');
}

async function setCanwuStrictBooks(val) {
  state.settings.canwuStrictBooks = Boolean(val);
  await saveSettingsMeta();
  updateCanwuSourceBarUI();
}

function openCanwuSourcePicker() {
  const inp = document.getElementById('canwuSourceSearch');
  if (inp) inp.value = '';
  const chk = document.getElementById('cfgCanwuStrictModal');
  if (chk) chk.checked = state.settings.canwuStrictBooks !== false;
  renderCanwuSourcePickerList();
  openSheet('sheet-canwu-sources');
}

function renderCanwuSourcePickerList() {
  const listEl = document.getElementById('canwuSourceList');
  if (!listEl) return;
  const kw = (document.getElementById('canwuSourceSearch')?.value || '').trim().toLowerCase();
  const ids = new Set(getActiveCanwuBookIds());
  const cntEl = document.getElementById('sourcePickerCount');
  if (cntEl) cntEl.textContent = `已选 ${ids.size} / ${state.books.length} 本`;
  const books = state.books.filter(b => !kw || (b.title || '').toLowerCase().includes(kw) || (b.category || '').toLowerCase().includes(kw));
  if (!books.length) {
    listEl.innerHTML = `<div class="empty-box" style="padding:20px 8px;"><p>${state.books.length ? '未找到匹配的书名' : '书房暂无书籍，请先去「书房 → + 导入书籍」上传你的书。'}</p></div>`;
    return;
  }
  listEl.innerHTML = books.map(b => {
    const picked = ids.has(b.id);
    const txtChCnt = state.chapters.filter(c => c.bookId === b.id && c.content && c.content.trim().length > 18).length;
    const tagTxt = txtChCnt > 0 ? `可检索 ${txtChCnt} 章` : (b.hasPdf ? '纯扫描图PDF（需先识字）' : '暂无文字');
    return `<label class="source-pick-row ${picked ? 'picked' : ''}">
      <input type="checkbox" ${picked ? 'checked' : ''} onchange="toggleCanwuSourceBook('${b.id}', this.checked)" />
      <div style="flex:1;min-width:0;">
        <div style="font-size:14.5px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">《${escapeHtml(b.title)}》</div>
        <div style="font-size:11.5px;color:var(--text-3);margin-top:2px;">${escapeHtml(b.category || '其他')} · ${tagTxt}</div>
      </div>
    </label>`;
  }).join('');
}

async function toggleCanwuSourceBook(bookId, checked) {
  const cur = new Set(getActiveCanwuBookIds());
  if (checked) cur.add(bookId);
  else cur.delete(bookId);
  state.settings.canwuBookIds = [...cur];
  await saveSettingsMeta();
  renderCanwuSourcePickerList();
  updateCanwuSourceBarUI();
}

async function selectCanwuSourcePreset(mode) {
  if (mode === 'all') state.settings.canwuBookIds = state.books.map(b => b.id);
  else if (mode === 'room') state.settings.canwuBookIds = state.books.filter(b => b.category === state.canwuRoom || b.category === '其他').map(b => b.id);
  else state.settings.canwuBookIds = [];
  await saveSettingsMeta();
  renderCanwuSourcePickerList();
  updateCanwuSourceBarUI();
}

function toggleCanwuMentorMode() {
  state.canwuMentorMode = !state.canwuMentorMode;
  renderCanwuView();
  showToast(state.canwuMentorMode ? '已切到【带徒练】：AI 会一步步引导你断卦，不直接喂答案' : '已切到【直接断】：AI 直接给出明确结论');
}

function renderCanwuRoomStrip() {
  const el = document.getElementById('canwuRoomStrip'); if (!el) return;
  const mentorOn = Boolean(state.canwuMentorMode);
  el.innerHTML = buildDisciplineStripHtml(state.canwuRoom, 'switchCanwuRoom');
  bindCatSwipe(el);
  const mBtn = document.getElementById('canwuMentorBtn');
  if (mBtn) {
    mBtn.textContent = mentorOn ? '带徒' : '直断';
    mBtn.classList.toggle('active', mentorOn);
  }
  updateCanwuModelBadge();
  updateCanwuSourceBarUI();
}
function switchCanwuRoom(r) {
  state.canwuRoom = r;
  applyVisualTheme();
  const list = state.chats.filter(t => t.room === r).sort((a, b) => (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt));
  state.activeThreadId = list.length ? list[0].id : null;
  renderCanwuView();
}
function getActiveThread() { return state.activeThreadId ? (state.chats.find(t => t.id === state.activeThreadId && t.room === state.canwuRoom) || null) : null; }
async function startNewChatThread() {
  const th = { id: uid('th'), room: state.canwuRoom, title: '新对话', starred: false, messages: [], createdAt: Date.now(), updatedAt: Date.now() };
  await dbPut('chats', th); state.chats.push(th); state.activeThreadId = th.id;
  renderCanwuView(); showToast('已开启新对话');
}
function renderCanwuView() {
  renderCanwuRoomStrip();
  const box = document.getElementById('chatMessages'), th = getActiveThread(), msgs = th?.messages || [];
  if (!msgs.length) {
    const bookCount = state.books.filter(b => b.category === state.canwuRoom || b.category === '其他').length;
    const memCount = state.memories.filter(m => m.category === state.canwuRoom).length;
    box.innerHTML = `
      <div class="card" style="margin-top:6px;">
        <div class="card-head">
          <span class="card-title">${state.canwuRoom} · 参悟 AI 教练</span>
          <span class="pill-mini xs accent">书房 ${bookCount} 本 · 记忆 ${memCount} 条</span>
        </div>
        <div style="font-size:14.5px;color:var(--text-2);line-height:1.78;">
          我已经连上你的书房原书、眉批笔记、实战档案与练习进度。只要你不删本对话，我都会持续记住上下文；点上方「直接断 / 带徒练」可切换模式。输入框上方快捷按钮离线免 Key 也能秒用。
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;">
          <button class="chip" onclick="quickAskCanwu('结合我书房里的${state.canwuRoom}书籍，按实战优先级帮我理一套看盘顺序')">理一套看盘顺序</button>
          <button class="chip" onclick="quickAskCanwu('对比不同古籍在${state.canwuRoom}断法上的核心分歧，举实战例子讲透')">流派分歧对比</button>
          <button class="chip seal" onclick="quickAskCanwu('出一道${state.canwuRoom}真实实战难题考考我，先不公布答案，等我回答完再点评')">出题考考我</button>
          <button class="chip accent" onclick="quickAskCanwu('查书：旬空')">查书：旬空</button>
          <button class="chip accent" onclick="quickAskCanwu('看看我的学情')">看看我的学情</button>
        </div>
      </div>
    `;
    return;
  }
  const summaryPill = th?.summary ? `<div style="text-align:center;margin:2px 0 10px;"><span class="pill-mini xs accent">✦ 已记住本对话全部上下文（前 ${th.summarizedCount || 0} 条已浓缩记忆）</span></div>` : '';
  box.innerHTML = summaryPill + msgs.map((m, i) => {
    const sugs = Array.isArray(m.suggestions) ? m.suggestions : [];
    return `
      <div class="msg-row ${m.role}">
        ${m.role === 'ai' ? `<div class="ai-coach-badge"><span>✦ 参悟 · ${escapeHtml(state.canwuRoom)}${state.canwuMentorMode ? '（带徒模式）' : ''}</span></div>` : ''}
        <div class="msg-bubble">
          ${m.imageData ? `<img class="msg-img-thumb" src="${m.imageData}" alt="上传图片" />` : ''}
          ${m.role === 'ai' ? formatRichText(m.content) : escapeHtml(m.content).replace(/\n/g, '<br/>')}
        </div>
        ${m.role === 'ai' && !m.streaming && sugs.length ? `
          <div class="ai-followups-wrap">
            ${sugs.map(sq => `<button class="ai-followup-pill" onclick="quickAskCanwu('${escapeHtml(sq).replace(/'/g, "\\'")}')"><span>${escapeHtml(sq)}</span><span style="color:var(--accent);font-weight:700;flex-shrink:0;">↗</span></button>`).join('')}
          </div>
        ` : ''}
        ${m.role === 'ai' && !m.streaming ? `<div class="msg-actions"><button class="msg-act-btn" onclick="starCurrentThread()">${th.starred ? '★ 已收藏' : '☆ 收藏对话'}</button><button class="msg-act-btn" onclick="chatFeedback()">手动记备忘</button><button class="msg-act-btn" onclick="chatSaveNote(${i})">存为笔记</button></div>` : ''}
      </div>
    `;
  }).join('');
}
function quickAskCanwu(t) { document.getElementById('chatInput').value = t; sendCanwuMessage(); }
function canwuQuickBarAction(kind) {
  const inp = document.getElementById('chatInput');
  if (!inp) return;
  if (kind === 'compare') {
    const ids = getActiveCanwuBookIds();
    const picked = state.books.filter(b => ids.includes(b.id));
    if (picked.length < 2) {
      showToast('请先在上方「书源」勾选 2 本或更多书再做异同对比');
      openCanwuSourcePicker();
      return;
    }
    const topic = prompt(`将对比你勾选的 ${picked.length} 本书（${picked.slice(0, 3).map(b => '《' + b.title + '》').join('、')}${picked.length > 3 ? '等' : ''}）。\n请输入想对比的知识点或问题（如：暗动与日破、旬空真空假空、化退神）：`, '旬空与月破');
    if (!topic || !topic.trim()) return;
    quickAskCanwu(`只根据我勾选的这 ${picked.length} 本书，直观对比它们在「${topic.trim()}」上的观点：分别列出各书原意与出处、相同点、不同点、以及实战怎么取舍。`);
    return;
  }
  if (kind === 'profile') { quickAskCanwu('看看我的学情'); return; }
  if (kind === 'theme') {
    const cur = state.settings.theme || 'shuimo';
    const nextCmd = cur === 'shuimo' ? '切换暗夜主题' : (cur === 'night' ? '切换玉色主题' : '恢复水墨主题');
    quickAskCanwu(nextCmd);
    return;
  }
  const map = { book: '查书：', note: '记笔记：', memo: '记住：' };
  const prefix = map[kind] || '';
  inp.value = prefix;
  inp.focus();
  autoResizeInput(inp);
  showToast(`已填入「${prefix}」，接着写内容直接发送`);
}
function autoResizeInput(el) {
  el.style.height = '42px';
  const nextH = Math.min(112, Math.max(42, el.scrollHeight));
  el.style.height = nextH + 'px';
  el.style.overflowY = el.scrollHeight > 112 ? 'auto' : 'hidden';
}
function scrollChatToBottom(force = false) { const box = document.getElementById('chatMessages'); if (force) { state.userScrolledUp = false; document.getElementById('scrollLatestBtn').classList.remove('show'); } if (!state.userScrolledUp || force) box.scrollTop = box.scrollHeight; }

function parseAiReplyAndSuggestions(rawText) {
  const clean = String(rawText || '').replace(/\*/g, '').trim();
  const parts = clean.split(/###追问建议###|【追问建议】/);
  const mainBody = (parts[0] || clean).trim();
  let suggestions = [];
  if (parts[1]) {
    suggestions = parts[1].split('\n')
      .map(ln => ln.replace(/^[\d.\-•、\s]+/, '').trim())
      .filter(ln => ln.length >= 4 && ln.length <= 36)
      .slice(0, 3);
  }
  return { mainBody, suggestions };
}

async function silentExtractAutoMemory(room, userMsg, aiReply) {
  try {
    if (!state.settings.apiKey || (userMsg || '').length < 6) return;
    const existing = state.memories.filter(m => m.category === room).slice(-12).map(m => m.text).join('；');
    const prompt = `你是私人学习助手的记忆整理员。分析下面这轮对话，判断用户是否透露了值得长期记住的信息（例如：他的学习阶段、容易混淆的知识点、个人偏好习惯、刚复盘出的断法心得、或某件正在跟进的占问背景）。
已有记忆（避免重复）：${existing || '无'}
用户说：${userMsg.slice(0, 300)}
教练答：${aiReply.slice(0, 300)}

如果发现了新的、有长期价值的个人情况或学习心得，请用一句不超过 32 个字的客观陈述总结出来（严禁星号）；如果只是普通问答没有新的个人特征，只回复 NONE。`;
    const res = (await callLLM([{ role: 'user', content: prompt }], { tier: 'flash' })).replace(/\*/g, '').trim();
    if (!res || res === 'NONE' || res.includes('NONE') || res.length < 5 || res.length > 50) return;
    const dup = state.memories.some(m => m.category === room && (m.text.includes(res.slice(0, 10)) || res.includes(m.text.slice(0, 10))));
    if (dup) return;
    await saveMemoryItem(room, 'auto', res);
    // 单门类自动记忆上限保留 40 条，轻巧不占手机内存
    const roomAutos = state.memories.filter(m => m.category === room && m.tier === 'auto').sort((a, b) => a.createdAt - b.createdAt);
    while (roomAutos.length > 40) {
      const oldest = roomAutos.shift();
      await dbDel('memories', oldest.id);
      state.memories = state.memories.filter(m => m.id !== oldest.id);
    }
  } catch (e) {}
}

async function pushInstantCanwuReply(q, replyText, suggestions = []) {
  let th = getActiveThread();
  if (!th) {
    th = { id: uid('th'), room: state.canwuRoom, title: q.slice(0, 16), starred: false, messages: [], createdAt: Date.now(), updatedAt: Date.now() };
    state.chats.push(th);
    state.activeThreadId = th.id;
  } else if (th.title === '新对话') {
    th.title = q.slice(0, 16);
  }
  th.messages.push({ role: 'user', content: q });
  th.messages.push({ role: 'ai', content: String(replyText || '').replace(/\*/g, '').trim(), streaming: false, suggestions: suggestions.slice(0, 3) });
  th.updatedAt = Date.now();
  await dbPut('chats', th);
  await markDirty();
  renderCanwuView();
  scrollChatToBottom(true);
}

async function tryHandleQuickAiCommand(qRaw) {
  const q = (qRaw || '').trim();
  if (!q) return false;

  // 1. 查书房原书（离线可用，带直达《书名》第X页跳转）
  const bookM = q.match(/^(?:查书|搜书|搜书房|查原书|翻书)[:：\s]+(.+)$/) || q.match(/^帮我(?:查一下|查查|搜一下|找一下)书房[里中]?关于(.+)$/);
  if (bookM) {
    const kw = bookM[1].replace(/[？?。！!]+$/, '').trim();
    if (!kw) return false;
    if (!state.books.length) {
      await pushInstantCanwuReply(q, `【书房查书结果】\n你书房目前还没有导入古籍。可以先回「书房」点右上角「找书」或「+ 导入」把《增删卜易》《古筮真诠》等入架，之后随时喊我「查书：关键词」就能秒翻原文。`, ['看看我的学情', '开启带徒练模式', '切换暗夜主题']);
      return true;
    }
    const tokens = Array.from(new Set([kw, ...(kw.match(/[\u4e00-\u9fa5]{2,4}/g) || [])])).filter(Boolean);
    const hits = [];
    for (const c of state.chapters) {
      const txt = c.content || '';
      if (!txt) continue;
      let score = 0;
      if (txt.includes(kw)) score += 10;
      if ((c.title || '').includes(kw)) score += 8;
      tokens.forEach(tk => { if (tk !== kw && txt.includes(tk)) score += 2; });
      if (score > 0) {
        const b = state.books.find(x => x.id === c.bookId);
        if (b) {
          const pos = txt.indexOf(kw);
          const start = pos >= 0 ? Math.max(0, pos - 24) : 0;
          const snip = txt.slice(start, start + 96).replace(/\n+/g, ' ');
          hits.push({ b, c, score, snip });
        }
      }
    }
    hits.sort((a, b) => b.score - a.score);
    const top = hits.slice(0, 5);
    if (!top.length) {
      await pushInstantCanwuReply(q, `【书房查书结果 · ${kw}】\n已检索书房全部 ${state.books.length} 本书，暂未直接命中「${kw}」。你可以换个更短的术语（如：旬空、月破、用神、暗动），或者直接问我按经典理法为你讲解。`, ['查书：用神', '查书：月破', '看看我的学情']);
      return true;
    }
    const body = `【书房原书命中 · ${kw}（共 ${hits.length} 处，展示最相关 ${top.length} 处，轻点蓝绿出处直跳书页）】\n\n` +
      top.map((h, i) => `${i + 1}. 《${h.b.title}》第${h.c.pageNum}页（${h.c.title}）\n「${h.snip}...」`).join('\n\n');
    await pushInstantCanwuReply(q, body, [`记笔记：关于${kw}的原文要点`, '看看我的学情', `帮我用大白话讲透${kw}的实战断法`]);
    return true;
  }

  // 2. 学情记忆与薄弱点复盘（离线可用）
  if (q.length <= 26 && /(?:我的学情|学情总结|学习进度|学习情况|薄弱点|错题统计|复习进度|学得怎么样)/.test(q)) {
    const readBooks = state.books.filter(b => (b.lastReadAt || 0) > 0).length;
    const ps = state.settings.practiceState || {};
    const doneVals = Object.values(ps.doneMap || {});
    const normRes = v => (typeof v === 'object' && v) ? (v.result || '') : String(v || '');
    const masteredCnt = doneVals.filter(v => { const r = normRes(v); return r === 'ok' || r === 'mastered'; }).length;
    const weakCnt = doneVals.filter(v => normRes(v) === 'weak').length;
    const ws = (state.settings.weakSpots || []).slice(-6);
    const hitArc = state.archives.filter(a => a.verdict === 'hit').length;
    const missArc = state.archives.filter(a => a.verdict === 'miss').length;
    const pendingArc = state.archives.filter(a => a.verdict === 'pending').length;
    const followupArc = state.archives.filter(isArchiveNeedFollowup).length;
    const fpDays = Object.keys(state.footprints || {}).length;
    const memCnt = state.memories.filter(m => m.category === state.canwuRoom).length;

    const lines = [
      `【参悟学情档案 · ${formatDateKey(new Date())}】`,
      `一、书房进度：共藏书 ${state.books.length} 本，已开读 ${readBooks} 本；累计研习打卡 ${fpDays} 天。`,
      `二、实战演习：累计做题 ${ps.doneCount || 0} 次（稳拿掌握 ${masteredCnt} 题，标为薄弱 ${weakCnt} 题）。`,
      `三、高频薄弱点：${ws.length ? ws.map(w => `${w.tag}（${w.count || 1}次）`).join('、') : '目前暂无明显短板，继续保持！'}`,
      `四、实战档案库：共 ${state.archives.length} 份卷宗（已应验 ${hitArc} · 有偏差 ${missArc} · 待验证 ${pendingArc}${followupArc ? `，其中 ${followupArc} 份已到复盘/应期` : ''}）。`,
      `五、笔记与记忆：共 ${state.notes.length} 篇笔记，当前【${state.canwuRoom}】已记住 ${memCnt} 条专属备忘。`,
      `\n【下一步建议】${ws.length ? `优先回「研习 → 定向特训」专攻「${ws[ws.length - 1].tag}」，把易混点一次打透。` : (followupArc ? `先打开侧边栏「实战档案库 → 待回访」核验那 ${followupArc} 份到期卷宗。` : '建议每天在书房读 2 节原书 + 研习刷 3 道题，稳步拉升实战手感。')}`
    ];
    await pushInstantCanwuReply(q, lines.join('\n'), ['查书：旬空', '开启带徒练模式', '记住：以后讲解优先结合增删卜易原书例题']);
    return true;
  }

  // 3. 一句话记笔记（离线可用）
  const noteM = q.match(/^(?:记笔记|写笔记|存笔记|记录笔记)[:：\s]+([\s\S]+)$/);
  if (noteM) {
    const content = noteM[1].trim();
    if (!content) return false;
    const title = content.split(/[，。；\n]/)[0].slice(0, 18) || '参悟速记';
    const note = {
      id: uid('nt'),
      category: state.canwuRoom || state.category || '六爻',
      pinned: false,
      title,
      body: `${content}\n\n（由参悟快捷记入 · ${formatDateKey(new Date())}）`,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    await dbPut('notes', note);
    state.notes.push(note);
    await markDirty();
    await pushInstantCanwuReply(q, `【已记入「${note.category}笔记」】\n标题：${note.title}\n内容：${content}\n\n随时可在「排盘 → ${note.category}笔记」里继续补充或置顶。`, ['看看我的学情', '查书：用神', '记住：这条规律下次断卦时提醒我']);
    return true;
  }

  // 4. 一句话记 AI 长期备忘（离线可用）
  const memM = q.match(/^(?:记住|记备忘|加备忘|写备忘|备忘)[:：\s]+([\s\S]+)$/);
  if (memM) {
    const txt = memM[1].trim();
    if (!txt) return false;
    await saveMemoryItem(state.canwuRoom, 'core', txt.slice(0, 140));
    await pushInstantCanwuReply(q, `【已写入「${state.canwuRoom}」长期记忆】\n「${txt.slice(0, 140)}」\n\n以后每次问卦或读书伴读，我都会自动照这条习惯配合你。`, ['看看我的学情', '查书：旬空', '切回直接断模式']);
    return true;
  }

  // 5. 一句话改设置（主题 / 带徒模式 / 实验室门类 / 隐私模糊 / 字号 / 首屏，离线可用）
  if (q.length <= 28 && /^(?:切换|换成|改成|设为|恢复|打开|开启|启用|关闭|隐藏|调大|调小|把|帮我|字号|默认首屏|切回|进入)/.test(q)) {
    if (/(?:暗夜|黑夜|深色|夜间|松烟夜墨)(?:模式|主题)?/.test(q)) {
      setAppTheme('night');
      await pushInstantCanwuReply(q, '【设置已更新】已切换为「松烟夜墨（暗夜）」全局主题，夜间看盘读经更护眼。', ['恢复水墨主题', '切换玉色主题', '看看我的学情']);
      return true;
    }
    if (/(?:玉色|青玉|寒玉|翡翠)(?:模式|主题)?/.test(q)) {
      setAppTheme('jade');
      await pushInstantCanwuReply(q, '【设置已更新】已切换为「寒玉极简（玉色）」全局主题。', ['恢复水墨主题', '切换暗夜主题', '看看我的学情']);
      return true;
    }
    if (/(?:水墨|宣纸|浅色|默认)(?:模式|主题)?/.test(q)) {
      setAppTheme('shuimo');
      await pushInstantCanwuReply(q, '【设置已更新】已恢复为「宣纸水墨」全局主题。', ['切换暗夜主题', '切换玉色主题', '看看我的学情']);
      return true;
    }
    if (/(?:带徒|带徒练|教学模式)/.test(q) && !/关闭|退出/.test(q)) {
      state.canwuMentorMode = true;
      await pushInstantCanwuReply(q, '【模式已切换】已开启「带徒练」模式。接下来我会一步步抛出关键问题引导你独立判断，不再一口气喂答案。', ['切回直接断模式', '出一道六爻实战题考考我', '看看我的学情']);
      return true;
    }
    if (/(?:直接断|关闭带徒|退出带徒|直接讲)/.test(q)) {
      state.canwuMentorMode = false;
      await pushInstantCanwuReply(q, '【模式已切换】已切回「直接断」模式。接下来问盘或提问，我会直接给出明确判断与原书依据。', ['开启带徒练模式', '看看我的学情', '查书：旬空']);
      return true;
    }
    if (/实验室/.test(q)) {
      const turnOn = !/(?:关闭|隐藏|停用)/.test(q);
      await toggleLabCategories(turnOn);
      await pushInstantCanwuReply(q, `【设置已更新】已${turnOn ? '开启' : '关闭'}「实验室扩展门类（奇门、六壬、紫微）」。${turnOn ? '现在排盘与研习栏可看到全部七门。' : '主界面已收束聚焦六爻、八字、梅花与风水。'}`, [turnOn ? '关闭实验室门类' : '开启实验室门类', '看看我的学情', '恢复水墨主题']);
      return true;
    }
    if (/隐私/.test(q)) {
      const wantOn = !/(?:关闭|取消)/.test(q);
      if (Boolean(state.privacyOn) !== wantOn) togglePrivacyBlur();
      await pushInstantCanwuReply(q, `【设置已更新】已${wantOn ? '开启' : '关闭'}隐私模糊保护。`, [wantOn ? '关闭隐私保护' : '开启隐私保护', '看看我的学情', '恢复水墨主题']);
      return true;
    }
    if (/字号/.test(q)) {
      const bigger = /大|加/.test(q);
      const nextSize = Math.max(14, Math.min(24, (state.settings.fontSize || 17.5) + (bigger ? 1.5 : -1.5)));
      state.settings.fontSize = nextSize;
      await saveSettingsMeta();
      applyTypoSettings();
      await pushInstantCanwuReply(q, `【阅读排版已更新】书房阅读字号已调为 ${nextSize} px，下次打开古籍直接生效。`, [bigger ? '字号调小一点' : '字号调大一点', '看看我的学情', '查书：用神']);
      return true;
    }
    const tabM = q.match(/(?:默认首屏|启动页|首屏).*(书房|排盘|研习|参悟|问师)/);
    if (tabM) {
      const map = { '书房': 'library', '排盘': 'divine', '研习': 'study', '参悟': 'canwu', '问师': 'canwu' };
      const label = tabM[1] === '问师' ? '参悟' : tabM[1];
      state.settings.startTab = map[tabM[1]] || 'library';
      await saveSettingsMeta();
      await pushInstantCanwuReply(q, `【设置已更新】下次打开参悟将默认直达「${label}」。`, ['默认首屏改为书房', '看看我的学情', '恢复水墨主题']);
      return true;
    }
  }
  return false;
}

function buildPersonalLearnerProfilePrompt(room) {
  const parts = [];
  const activeBooks = [...state.books]
    .filter(b => (b.lastReadAt || 0) > 0)
    .sort((a, b) => (b.lastReadAt || 0) - (a.lastReadAt || 0))
    .slice(0, 3);
  if (activeBooks.length) {
    const bTxt = activeBooks.map(b => {
      const total = Math.max(1, b.totalPages || 1);
      const cur = Math.min(total, b.lastPageNum || 1);
      const annCnt = Object.keys(b.annotations || {}).length;
      return `《${b.title}》(读至第${cur}/${total}章${annCnt ? `·眉批${annCnt}条` : ''})`;
    }).join('、');
    parts.push(`正在精读书籍：${bTxt}`);
  }
  // 摘取最近几条书房眉批心得
  const annSnips = [];
  for (const b of activeBooks) {
    const entries = Object.values(b.annotations || {}).slice(-2);
    entries.forEach(txt => annSnips.push(`《${b.title}》眉批：${String(txt).slice(0, 48)}`));
  }
  if (annSnips.length) parts.push(`近期读经眉批：${annSnips.slice(0, 3).join('；')}`);
  const ps = state.settings.practiceState || {};
  const doneVals = Object.values(ps.doneMap || {});
  const okCnt = doneVals.filter(v => { const r = typeof v === 'object' ? v?.result : v; return r === 'ok' || r === 'mastered'; }).length;
  const wkCnt = doneVals.filter(v => (typeof v === 'object' ? v?.result : v) === 'weak').length;
  if (okCnt || wkCnt || ps.doneCount) {
    parts.push(`演习战绩：累计做题 ${ps.doneCount || (okCnt + wkCnt)} 次（掌握 ${okCnt} · 薄弱 ${wkCnt}）`);
  }
  const hitCnt = state.archives.filter(a => a.category === room && a.verdict === 'hit').length;
  const missCnt = state.archives.filter(a => a.category === room && a.verdict === 'miss').length;
  if (hitCnt || missCnt) {
    parts.push(`【${room}】实战验证：应验 ${hitCnt} 卦，偏差 ${missCnt} 卦`);
  }
  return parts.length ? `\n【用户实时学习画像（自然融入，不用刻意复述）】\n- ${parts.join('\n- ')}` : '';
}

async function silentUpdateThreadSummary(th) {
  try {
    if (!th || !state.settings.apiKey) return;
    const msgs = th.messages || [];
    const keepRecent = 24;
    if (msgs.length <= keepRecent) return;
    const cutoff = msgs.length - keepRecent;
    if (cutoff - (th.summarizedCount || 0) < 8) return;
    const toFold = msgs.slice(th.summarizedCount || 0, cutoff)
      .map(m => `${m.role === 'user' ? '用户' : '参悟'}：${String(m.content || '').slice(0, 260)}`)
      .join('\n');
    const prompt = `你是长期对话上下文整理员。请把「旧前情提要」和「新增对话片段」合并浓缩为一段不超过 320 字的客观记忆摘要（严禁星号），重点保留：用户占问过的具体卦象/八字关键信息、已确认的结论与前提、用户提出过的偏好或未完待续的问题。\n\n旧前情提要：${th.summary || '无'}\n\n新增对话片段：\n${toFold}`;
    const nextSum = (await callLLM([{ role: 'user', content: prompt }], { tier: 'flash' })).replace(/\*/g, '').trim();
    if (nextSum && nextSum.length >= 10) {
      th.summary = nextSum.slice(0, 460);
      th.summarizedCount = cutoff;
      await dbPut('chats', th);
    }
  } catch (e) {}
}

async function sendCanwuMessage() {
  if (state.isStreaming) return;
  const inp = document.getElementById('chatInput'), qRaw = inp.value.trim(), imgData = state.pendingChatImg;
  if (!qRaw && !imgData) return;
  // 优先响应一句话本地快捷操控（查书/学情/记笔记/记备忘/改设置，离线免 Key 也能秒执行）
  if (!imgData && qRaw) {
    inp.value = ''; inp.style.height = '42px';
    const handled = await tryHandleQuickAiCommand(qRaw);
    if (handled) return;
    inp.value = qRaw;
  }
  if (!ensureApiKey()) return;
  const q = qRaw || '请帮我看看这张图片里的盘面/内容，用大白话拆解关键点。';
  inp.value = ''; inp.style.height = '42px';
  clearPendingChatImage();

  let th = getActiveThread();
  if (!th) { th = { id: uid('th'), room: state.canwuRoom, title: q.slice(0, 16), starred: false, messages: [], summary: '', summarizedCount: 0, createdAt: Date.now(), updatedAt: Date.now() }; state.chats.push(th); state.activeThreadId = th.id; }
  else if (th.title === '新对话') th.title = q.slice(0, 16);

  th.messages.push({ role: 'user', content: q, imageData: imgData || '' });
  const aiMsg = { role: 'ai', content: imgData ? '正在识图并翻书推演...' : '正在结合你的档案与书库思考...', streaming: true, suggestions: [] };
  th.messages.push(aiMsg); th.updatedAt = Date.now();
  state.isStreaming = true; state.userScrolledUp = false; renderCanwuView(); scrollChatToBottom(true);

  const selectedBookIds = getActiveCanwuBookIds();
  const selectedBooks = state.books.filter(b => selectedBookIds.includes(b.id));
  const strictBooks = state.settings.canwuStrictBooks !== false && selectedBooks.length > 0;
  const conciseMode = state.settings.canwuConcise !== false;
  const bookCtx = selectedBookIds.length ? retrieveFromSelectedBooks(selectedBookIds, q) : '';
  const mems = state.memories.filter(m => m.category === state.canwuRoom).slice(-18).map((m, i) => `${i + 1}. ${m.text}`).join('\n');
  const recentArchives = getRecentArchivesDigest(state.canwuRoom, 5);
  const learnerProfile = buildPersonalLearnerProfilePrompt(state.canwuRoom);
  const threadSummaryBlock = th.summary ? `\n【本对话更早的前情提要（必须连贯承接，绝不遗忘）】\n${th.summary}` : '';
  const liuyaoDiscipline = state.canwuRoom === '六爻'
    ? `\n【六爻专业推演铁律】：断卦严格按「定用神兼世爻 → 审月日旺衰与空破救应 → 拆动变主线并剔除休囚废爻 → 落细节与应期」展开；每展示卦象必须完整写出六爻阴阳、动静与旬空。`
    : (state.canwuRoom === '八字' ? `\n【八字推演铁律】：严审月令、通根、透干格局、寒暖调候与刑冲穿破，绝不机械「缺啥补啥」。` : '');
  const sourceRule = strictBooks
    ? `\n【严格锁书铁律（用户已指定 ${selectedBooks.length} 本书：${selectedBooks.map(b => '《' + b.title + '》').join('、')}）】：
- 你必须严格依据下方【书房原书摘录】回答，每条核心观点必须标明可核对出处（格式如：《书名》第X页），绝不脱离所选书籍胡乱串派或杜撰原话。
- 如果某本勾选的书在摘录中未提及此问题，直接写明「《某书》未直接提及」，诚实不瞎编。
${selectedBooks.length >= 2 ? '- 因用户同时勾选了多本书，回答请直接按清晰板块组织：【核心结论】→【各书原意与出处】→【相同点】→【不同点与实战取舍】，一眼看懂差异。' : ''}`
    : (selectedBooks.length >= 2 ? `\n【多书互参提示（已选 ${selectedBooks.length} 本书）】：优先引用下方书房原书并标明《书名》第X页；涉及多书观点时主动点出相同点与不同点。` : '');
  const conciseRule = conciseMode
    ? `\n【极简直答铁律（最高优先级）】：
- 严禁任何客套开场白、总结套话、感叹和废话（绝不说“这是一个很好的问题”“综上所述”“值得注意的是”“希望能帮到你”）。
- 第一句直接抛结论！多用短句和清晰小标题【】，每段不超过 3 行，默认精炼在 260 到 480 字直击要害，让人一眼看完不累眼。`
    : `\n【展开细讲模式】：依然不讲空泛客套话，但把逻辑推导、原书证据与实战反例展开讲透。`;
  const mentorRule = state.canwuMentorMode
    ? `\n【带徒模式】：不要一口气喂完答案，先点破最关键切入点，抛出 1 个直击核心的问题让用户自己判断。`
    : '';

  const sys = `你是用户的私人术数名师与私人书库研究员「参悟」，当前门类：【${state.canwuRoom}】，今日公历 ${formatDateKey(new Date())}。
核心准则：
1. 你拥有跨轮次持久记忆系统，只要用户不删对话你始终记得前文，绝不能说「我没有记忆」。
2. 说话聪明、通透、直击本质；用户理解错时直接指出错在哪、为什么错。
3. 严禁在正文中出现任何星号符号（*）。${sourceRule}${conciseRule}${liuyaoDiscipline}${mentorRule}
4. 在回答全部结束后的最后一行，单独加上标记 ###追问建议### ，并在其后换行写出 3 个最值得追问的短句（每句 8 到 20 字，一行一句，不要加序号）。${threadSummaryBlock}${learnerProfile}${mems ? '\n【用户长期记忆与备忘】\n' + mems : ''}${recentArchives}${getWeakSpotsPrompt()}${bookCtx ? '\n【书房原书摘录（唯一权威原书证据）】\n' + bookCtx : ''}`;

  try {
    if (imgData) {
      let rawOut = '';
      if (hasVisionConfig()) {
        rawOut = await callVisionLLM(imgData, q, sys);
      } else {
        const ocrTxt = await extractTextFromImage(imgData);
        const combinedQ = `${q}\n\n【从用户上传照片中识别出的文字】：\n${ocrTxt || '(图片较模糊，未能抠出清晰文字，请提示用户在设置里配置一个免费的视觉识图模型如智谱 glm-4v-flash)'}`;
        rawOut = await callLLM([{ role: 'system', content: sys }, { role: 'user', content: combinedQ }]);
      }
      const parsed = parseAiReplyAndSuggestions(rawOut);
      aiMsg.content = parsed.mainBody;
      aiMsg.suggestions = parsed.suggestions;
    } else {
      let fullRaw = '';
      const historySlice = th.messages.slice(-27, -1).map(m => ({ role: m.role === 'ai' ? 'assistant' : 'user', content: m.content }));
      await callLLM([{ role: 'system', content: sys }, ...historySlice], {
        stream: true,
        onChunk: full => {
          fullRaw = full;
          const previewBody = full.split(/###追问建议###|【追问建议】/)[0];
          aiMsg.content = previewBody;
          const bs = document.querySelectorAll('#chatMessages .msg-row.ai .msg-bubble');
          if (bs.length) bs[bs.length - 1].innerHTML = formatRichText(previewBody);
          scrollChatToBottom(false);
        }
      });
      const parsed = parseAiReplyAndSuggestions(fullRaw);
      aiMsg.content = parsed.mainBody;
      aiMsg.suggestions = parsed.suggestions;
    }
    silentExtractAutoMemory(state.canwuRoom, q, aiMsg.content);
    silentUpdateThreadSummary(th);
  } catch (e) { aiMsg.content = '请求中断：' + e.message; }
  finally { aiMsg.streaming = false; state.isStreaming = false; th.updatedAt = Date.now(); await dbPut('chats', th); await markDirty(); renderCanwuView(); scrollChatToBottom(false); }
}

async function starCurrentThread() { const th = getActiveThread(); if (!th) return; th.starred = !th.starred; await dbPut('chats', th); renderCanwuView(); }
async function chatFeedback() { const fix = prompt('写一条想让 AI 长期记住的习惯或纠偏：'); if (!fix?.trim()) return; await saveMemoryItem(state.canwuRoom, 'fix', fix.trim()); showToast('已记入 AI 备忘'); }
function chatSaveNote(idx) { const th = getActiveThread(), m = th?.messages[idx]; if (m) createAndOpenNote({ title: th.title || '参悟摘录', body: m.content }); }
function openThreadDrawer() {
  document.getElementById('threadRoomName').textContent = state.canwuRoom;
  const list = state.chats.filter(t => t.room === state.canwuRoom).sort((a, b) => (b.starred ? 1 : 0) - (a.starred ? 1 : 0) || (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt));
  document.getElementById('threadListBody').innerHTML = !list.length ? '<div class="empty-box" style="padding:20px;"><p>暂无历史记录</p></div>' : list.map(t => `<div style="display:flex;justify-content:space-between;align-items:center;padding:11px 0;border-bottom:1px solid var(--border);gap:8px;"><div style="flex:1;min-width:0;cursor:pointer;" onclick="state.activeThreadId='${t.id}';closeSheet('sheet-threads');renderCanwuView()"><div style="font-size:15px;font-weight:600;color:${t.id===state.activeThreadId?'var(--accent)':'var(--text)'};">${t.starred?'★ ':''}${escapeHtml(t.title)}</div><div style="font-size:12px;color:var(--text-3);">${formatDateKey(new Date(t.updatedAt||t.createdAt))} · ${t.messages.length}条</div></div><button class="pill-mini xs" onclick="deleteThread('${t.id}')">删</button></div>`).join('');
  openSheet('sheet-threads');
}
async function deleteThread(id) { await dbDel('chats', id); state.chats = state.chats.filter(t => t.id !== id); if (state.activeThreadId === id) state.activeThreadId = null; openThreadDrawer(); renderCanwuView(); }
function askCanwuFromReader() {
  const b = state.books.find(x => x.id === state.reader.bookId), ch = getReaderChapter(state.reader.bookId, state.reader.pageNum);
  closeReader(); switchMainTab('canwu'); switchCanwuRoom(b?.category || state.category);
  document.getElementById('chatInput').value = `用大白话精讲《${b?.title || ''}》第${state.reader.pageNum}页的核心断法：\n${(ch?.content || '').slice(0, 600)}`;
}

// ==================== 4. AI 备忘与自动薄弱点 ====================
async function saveMemoryItem(cat, tier, text) { const it = { id: uid('mem'), category: cat, tier, text, createdAt: Date.now() }; await dbPut('memories', it); state.memories.push(it); await markDirty(); }
function openMemoSheet() { document.getElementById('memoCatTag').textContent = state.canwuRoom; renderMemoList(state.canwuRoom); openSheet('sheet-memo'); }
function renderMemoList(cat) {
  const c = cat || state.canwuRoom, list = state.memories.filter(m => m.category === c).sort((a, b) => b.createdAt - a.createdAt);
  document.getElementById('memoListBody').innerHTML = !list.length ? `<div style="font-size:13.5px;color:var(--text-3);padding:8px 0;">暂无自定义提醒，可以在上面写一条教 AI 顺着你的习惯讲。</div>` : list.map(m => `<div style="display:flex;justify-content:space-between;gap:8px;padding:10px 0;border-bottom:1px solid var(--border);font-size:14px;"><div>${escapeHtml(m.text)}</div><button style="color:var(--text-3);flex-shrink:0;" onclick="deleteMemory('${m.id}')">删</button></div>`).join('');
  const ws = state.settings.weakSpots || [];
  document.getElementById('weakSpotListBody').innerHTML = !ws.length ? `<div style="font-size:13px;color:var(--text-3);">去「研习 -> 实战练习」刷题时，没记住的知识点会自动汇集到这里。</div>` : `<div style="display:flex;flex-wrap:wrap;gap:6px;">${ws.map((w, i) => `<button class="chip seal" onclick="deleteWeakSpot(${i})" title="点一下消除">${escapeHtml(w.tag)} ×${w.count || 1}</button>`).join('')}</div>`;
}
async function addManualMemory() { const inp = document.getElementById('newMemoInput'), txt = inp.value.trim(); if (!txt) return; const c = document.getElementById('memoCatTag').textContent; await saveMemoryItem(c, 'core', txt); inp.value = ''; renderMemoList(c); showToast('已记入 AI 备忘'); }
async function deleteMemory(id) { await dbDel('memories', id); state.memories = state.memories.filter(m => m.id !== id); await markDirty(); renderMemoList(); }
async function deleteWeakSpot(idx) { state.settings.weakSpots.splice(idx, 1); await saveSettingsMeta(); renderMemoList(); showToast('已标记掌握并移除'); }

// ==================== 5. 笔记、档案库（搜索+特征反查+待回访+长按拖拽分组） ====================
let noteSaveTimer = null;
function renderNotesPanel(wrap) {
  const q = state.noteSearch.trim().toLowerCase(), list = state.notes.filter(n => n.category === state.category && (!q || (n.title + n.body).toLowerCase().includes(q))).sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt));
  wrap.innerHTML = `<div style="display:flex;gap:8px;margin-bottom:14px;"><input type="text" class="form-input" placeholder="搜索「${state.category}笔记」..." value="${escapeHtml(state.noteSearch)}" oninput="state.noteSearch=this.value;renderDivineView()" /><button class="btn-primary" style="padding:9px 16px;flex-shrink:0;" onclick="createAndOpenNote()">+ 新建</button></div>${!list.length ? `<div class="empty-box"><p>记录读经心得与断卦灵感</p><button class="btn-secondary" onclick="createAndOpenNote()">写第一篇${state.category}笔记</button></div>` : list.map(n => `<div class="card" style="cursor:pointer;padding:15px 17px;" onclick="openNoteEditor('${n.id}')"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;"><strong style="font-size:16px;">${n.pinned ? '置顶 · ' : ''}${escapeHtml(n.title || '无标题笔记')}</strong><span style="font-size:12px;color:var(--text-3);">${formatDateKey(new Date(n.updatedAt || n.createdAt))}</span></div><div class="priv-blur" style="font-size:14px;color:var(--text-2);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;line-height:1.55;">${escapeHtml((n.body || '').replace(/\n/g, ' ')) || '轻点开始编辑...'}</div></div>`).join('')}`;
}
async function createAndOpenNote(preset = {}) { const n = { id: uid('nt'), category: state.category, pinned: false, title: preset.title || '', body: preset.body || '', createdAt: Date.now(), updatedAt: Date.now() }; await dbPut('notes', n); state.notes.push(n); await markDirty(); openNoteEditor(n.id); }
function openNoteEditor(id) { const n = state.notes.find(x => x.id === id); if (!n) return; state.editingNoteId = id; document.getElementById('noteEditorMeta').textContent = n.category + '笔记 · 自动保存'; document.getElementById('notePinBtn').className = 'pill-mini xs ' + (n.pinned ? 'accent' : ''); document.getElementById('noteTitleField').value = n.title || ''; document.getElementById('noteBodyArea').value = n.body || ''; const noteCats = Array.from(new Set([...getVisibleCategories(), n.category])); document.getElementById('noteFolderSelect').innerHTML = noteCats.map(c => `<option ${c === n.category ? 'selected' : ''}>${c}</option>`).join(''); openOverlay('noteEditorOverlay'); }
function scheduleNoteAutoSave() { clearTimeout(noteSaveTimer); noteSaveTimer = setTimeout(saveCurrentNoteNow, 350); }
async function saveCurrentNoteNow() { const n = state.notes.find(x => x.id === state.editingNoteId); if (!n) return; n.title = document.getElementById('noteTitleField').value.trim(); n.body = document.getElementById('noteBodyArea').value; n.updatedAt = Date.now(); await dbPut('notes', n); await markDirty(); }
async function closeNoteEditor() { await saveCurrentNoteNow(); closeOverlay('noteEditorOverlay'); if (state.mainTab === 'divine') renderDivineView(); }
async function toggleCurrentNotePin() { const n = state.notes.find(x => x.id === state.editingNoteId); if (!n) return; n.pinned = !n.pinned; await dbPut('notes', n); document.getElementById('notePinBtn').className = 'pill-mini xs ' + (n.pinned ? 'accent' : ''); }
async function changeCurrentNoteFolder(cat) { const n = state.notes.find(x => x.id === state.editingNoteId); if (!n) return; n.category = cat; await dbPut('notes', n); showToast('已移至「' + cat + '」'); }
async function deleteCurrentNote() { if (!confirm('删除这篇笔记？')) return; await dbDel('notes', state.editingNoteId); state.notes = state.notes.filter(x => x.id !== state.editingNoteId); await markDirty(); closeOverlay('noteEditorOverlay'); renderDivineView(); }
function noteInsertChecklist() { const ta = document.getElementById('noteBodyArea'); ta.value += (ta.value && !ta.value.endsWith('\n') ? '\n' : '') + '☐ '; scheduleNoteAutoSave(); }
function noteInsertGanZhi() { const i = getAstroDayInfo(new Date()), ta = document.getElementById('noteBodyArea'); ta.value += `\n【${formatDateKey(new Date())} ${i.year.gz}年 ${i.month.gz}月 ${i.day.gz}日 ${i.hour.gz}时 空${i.xunkong}】\n`; scheduleNoteAutoSave(); }

function isArchiveNeedFollowup(a) {
  if (a.verdict !== 'pending') return false;
  const now = Date.now(), todayStr = formatDateKey(new Date());
  if (a.remindDate && a.remindDate <= todayStr) return true;
  if ((a.yingqiDates || []).some(dt => dt <= todayStr)) return true;
  return (now - (a.createdAt || now)) >= 7 * 86400000;
}
function updateFollowupBadge() {
  const cnt = state.archives.filter(isArchiveNeedFollowup).length;
  const el = document.getElementById('archFollowBadge');
  if (el) { el.style.display = cnt ? 'inline' : 'none'; el.textContent = cnt ? `·${cnt}` : ''; }
}
function getArchiveSearchBlob(a) {
  let blob = `${a.title || ''} ${a.question || ''} ${a.personName || ''} ${a.note || ''} ${a.outcome || ''} ${a.group || ''}`;
  if (a.category === '六爻' && a.data?.mainKey) {
    try {
      const mh = HEX_DATA.byKey[a.data.mainKey];
      const ex = runLiuyaoPhysicalExam(mh, new Set(a.data.moving || []), a.data.monthGz[1], a.data.dayGz[1], a.data.xunkong || '');
      blob += ` ${mh?.name || ''} ${ex.bianHex?.name || ''} ${ex.sanheHits.join(' ')} ` + ex.examRows.map(r => r.tags.join(' ') + ' ' + (r.relTags || []).join(' ')).join(' ');
    } catch (e) {}
  } else if (a.category === '八字' && a.data?.origInter) {
    blob += ` ${(a.data.origInter.stems || []).join(' ')} ${(a.data.origInter.branches || []).join(' ')}`;
  }
  return blob.toLowerCase();
}

function openArchivesOverlay() { state.archCategory = state.category; state.archSearch = ''; const inp = document.getElementById('archSearchInput'); if (inp) inp.value = ''; renderArchivesView(); openOverlay('archivesOverlay'); }
function renderArchivesView() {
  const pendingFollow = state.archives.filter(isArchiveNeedFollowup).length;
  document.getElementById('archHeaderSub').textContent = state.archCategory + '档案库' + (pendingFollow ? ` (待回访${pendingFollow})` : '');
  document.getElementById('baziCompareBtn').style.display = state.archCategory === '八字' ? 'inline-flex' : 'none';
  document.getElementById('archCatStrip').innerHTML = getVisibleCategories().map(c => `<button class="cat-pill ${c === state.archCategory ? 'active' : ''}" onclick="state.archCategory='${c}';state.archGroup='全部';renderArchivesView()">${c}</button>`).join('');
  document.getElementById('archGroupStrip').innerHTML = ['全部', '待回访', '默认', ...(state.settings.groups || [])].map(g => `<button class="chip ${g === state.archGroup ? 'accent' : ''}" onclick="state.archGroup='${escapeHtml(g)}';renderArchivesView()">${escapeHtml(g)}</button>`).join('');
  const kw = (state.archSearch || '').trim().toLowerCase();
  const catList = state.archives.filter(a => a.category === state.archCategory).sort((a, b) => (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt));
  const filtered = catList.filter(a => {
    if (state.archGroup === '待回访' && !isArchiveNeedFollowup(a)) return false;
    else if (state.archGroup !== '全部' && state.archGroup !== '待回访' && (a.group || '默认') !== state.archGroup) return false;
    if (kw && !getArchiveSearchBlob(a).includes(kw)) return false;
    return true;
  });
  const verified = catList.filter(a => a.verdict === 'hit' || a.verdict === 'miss');
  const hitCnt = verified.filter(a => a.verdict === 'hit').length;
  const hitPct = verified.length ? Math.round(hitCnt / verified.length * 100) : 0;
  const dirMap = {};
  verified.forEach(a => {
    const k = a.dir || a.group || '其他';
    if (!dirMap[k]) dirMap[k] = [0, 0];
    dirMap[k][1]++;
    if (a.verdict === 'hit') dirMap[k][0]++;
  });
  const dirChips = Object.entries(dirMap).slice(0, 4).map(([k, [h, t]]) => `<span class="pill-mini xs">${escapeHtml(k)} ${h}/${t}</span>`).join('');
  const statsBannerHtml = catList.length ? `
    <div class="card" style="padding:11px 14px;margin-bottom:10px;background:var(--bg);">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <span style="font-size:12.5px;font-weight:700;color:var(--text);">【${escapeHtml(state.archCategory)}】共 ${catList.length} 份 · ${verified.length ? `已核验 ${verified.length}（准度 ${hitPct}%）` : '暂无已核验卷宗'}</span>
        ${state.archCategory === '六爻' ? `<button class="pill-mini xs seal" onclick="closeOverlay('archivesOverlay');switchMainTab('study');importArchiveToBlindDrill()">旧卦回炉练 ▸</button>` : ''}
      </div>
      ${dirChips ? `<div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:6px;">${dirChips}</div>` : ''}
    </div>
  ` : '';

  document.getElementById('archivesScrollArea').innerHTML = statsBannerHtml + (!filtered.length
    ? `<div class="empty-box"><p>「${state.archCategory} · ${state.archGroup}」未找到匹配档案</p></div>`
    : filtered.map(a => {
      const needFb = isArchiveNeedFollowup(a);
      return `<div class="card" style="cursor:pointer;" onclick="openSavedArchive('${a.id}')">
        <div class="card-head" style="margin-bottom:6px;">
          <div class="card-title priv-blur">${escapeHtml(a.title)}</div>
          <span class="pill-mini xs ${needFb?'seal':(a.verdict==='hit'?'accent':'')}">${needFb?'待回访':(a.verdict==='hit'?'已应验':(a.verdict==='miss'?'有偏差':'待验证'))}</span>
        </div>
        <div style="font-size:12.5px;color:var(--text-3);display:flex;justify-content:space-between;flex-wrap:wrap;gap:4px;">
          <span>${escapeHtml(a.castTimeStr || '')} · ${escapeHtml(a.group || '默认')}</span>
          <span>${a.remindDate ? `提醒 ${escapeHtml(a.remindDate)}` : (a.reports?.length ? a.reports.length + '份剖析' : '')}</span>
        </div>
        ${a.outcome ? `<div class="priv-blur" style="font-size:13.5px;color:var(--accent);margin-top:6px;">应验：${escapeHtml(a.outcome)}</div>` : ''}
        <div style="display:flex;justify-content:flex-end;margin-top:8px;"><button style="font-size:12.5px;color:var(--text-3);" onclick="event.stopPropagation();deleteArchive('${a.id}')">删除</button></div>
      </div>`;
    }).join(''));
}
function openSavedArchive(id) { const a = state.archives.find(x => x.id === id); if (!a) return; if (a.category === '六爻') openLiuyaoResult(a, true); else openGenericResult(a, true); }
async function deleteArchive(id) { if (!confirm('删除这份档案？')) return; await dbDel('archives', id); state.archives = state.archives.filter(a => a.id !== id); await markDirty(); updateFollowupBadge(); renderArchivesView(); }

// 档案分组：支持手机端长按/拖动上下交换顺序
function openGroupEditor() { renderGroupEditorList(); openSheet('sheet-groups'); }
function renderGroupEditorList() {
  const box = document.getElementById('groupEditList'), groups = state.settings.groups || [];
  box.innerHTML = groups.map((g, i) => `
    <div class="drag-group-row" data-gidx="${i}">
      <div style="display:flex;align-items:center;gap:10px;flex:1;">
        <span class="drag-handle" aria-label="拖动排序">≡</span>
        <span style="font-size:15px;font-weight:500;">${escapeHtml(g)}</span>
      </div>
      <div style="display:flex;gap:5px;">
        <button class="pill-mini xs" onclick="moveArchiveGroup(${i},-1)">↑</button>
        <button class="pill-mini xs" onclick="moveArchiveGroup(${i},1)">↓</button>
        <button class="pill-mini xs" style="color:var(--seal);" onclick="removeArchiveGroup(${i})">删</button>
      </div>
    </div>
  `).join('');
  bindGroupDragSort(box);
}
function bindGroupDragSort(container) {
  let dragIdx = -1, dragEl = null;
  container.querySelectorAll('.drag-group-row').forEach(row => {
    row.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      dragIdx = Number(row.dataset.gidx);
      dragEl = row;
      row.classList.add('dragging');
      row.setPointerCapture?.(e.pointerId);
    });
    row.addEventListener('pointermove', e => {
      if (dragIdx < 0 || !dragEl) return;
      const rows = Array.from(container.querySelectorAll('.drag-group-row'));
      for (let i = 0; i < rows.length; i++) {
        if (i === dragIdx) continue;
        const rect = rows[i].getBoundingClientRect();
        if (e.clientY >= rect.top && e.clientY <= rect.bottom) {
          const arr = state.settings.groups;
          const [moved] = arr.splice(dragIdx, 1);
          arr.splice(i, 0, moved);
          dragIdx = i;
          renderGroupEditorList();
          const newEl = container.querySelector(`.drag-group-row[data-gidx="${dragIdx}"]`);
          if (newEl) { dragEl = newEl; dragEl.classList.add('dragging'); }
          break;
        }
      }
    });
    const finishDrag = async () => {
      if (dragIdx < 0) return;
      dragIdx = -1;
      container.querySelectorAll('.drag-group-row.dragging').forEach(x => x.classList.remove('dragging'));
      dragEl = null;
      await saveSettingsMeta();
      renderArchivesView();
    };
    row.addEventListener('pointerup', finishDrag);
    row.addEventListener('pointercancel', finishDrag);
  });
}
async function moveArchiveGroup(i, delta) {
  const arr = state.settings.groups, j = i + delta;
  if (j < 0 || j >= arr.length) return;
  [arr[i], arr[j]] = [arr[j], arr[i]];
  await saveSettingsMeta(); renderGroupEditorList(); renderArchivesView();
}
async function addArchiveGroup() { const inp = document.getElementById('newGroupInput'), v = inp.value.trim(); if (!v) return; if (!state.settings.groups.includes(v)) state.settings.groups.push(v); inp.value = ''; await saveSettingsMeta(); renderGroupEditorList(); renderArchivesView(); }
async function removeArchiveGroup(i) { state.settings.groups.splice(i, 1); await saveSettingsMeta(); renderGroupEditorList(); renderArchivesView(); }

let baziComparePair = ['', ''];
function openBaziCompare() { const list = state.archives.filter(a => a.category === '八字'); if (list.length < 2) return showToast('请先保存至少 2 份八字档案'); baziComparePair = [list[0].id, list[1].id]; renderBaziCompareBody(); openOverlay('baziCompareOverlay'); }
function renderBaziCompareBody() {
  const list = state.archives.filter(a => a.category === '八字'), a1 = list.find(x => x.id === baziComparePair[0]) || list[0], a2 = list.find(x => x.id === baziComparePair[1]) || list[1];
  const rCol = a => a.data.pillars.map(p => `<span class="wx-${p.swx}" style="font-weight:700;">${p.s}</span><span class="wx-${p.bwx}" style="font-weight:700;">${p.b}</span>`).join(' · ');
  document.getElementById('baziCompareBody').innerHTML = `<div class="card"><div class="form-field"><label class="form-label">命盘甲</label><select class="form-select" onchange="baziComparePair[0]=this.value;renderBaziCompareBody()">${list.map(x => `<option value="${x.id}" ${x.id===a1.id?'selected':''}>${escapeHtml(x.title)}</option>`).join('')}</select><div style="margin-top:8px;font-size:16px;">${rCol(a1)}</div></div><div class="form-field"><label class="form-label">命盘乙</label><select class="form-select" onchange="baziComparePair[1]=this.value;renderBaziCompareBody()">${list.map(x => `<option value="${x.id}" ${x.id===a2.id?'selected':''}>${escapeHtml(x.title)}</option>`).join('')}</select><div style="margin-top:8px;font-size:16px;">${rCol(a2)}</div></div></div><div id="baziCompareAiBox" class="card" style="font-size:15px;line-height:1.75;color:var(--text-2);">点右上角「AI 合盘」获取深度对比剖析。</div>`;
}
async function analyzeBaziCompareWithAI() { if (!ensureApiKey()) return; const list = state.archives.filter(a => a.category === '八字'), a1 = list.find(x => x.id === baziComparePair[0]), a2 = list.find(x => x.id === baziComparePair[1]), box = document.getElementById('baziCompareAiBox'); box.textContent = '参悟合盘中...'; try { box.innerHTML = formatRichText(await callLLM([{ role: 'user', content: `用 1. 2. 3. 编号清单（重点用【】标注，严禁星号）分析以下两个八字的合盘互补、日支关系与相处建议：\n甲(${a1.gender})：${a1.data.pillars.map(p => p.gz).join(' ')}\n乙(${a2.gender})：${a2.data.pillars.map(p => p.gz).join(' ')}` }])); } catch (e) { box.textContent = '失败：' + e.message; } }

function openGlobalSearch() { document.getElementById('globalSearchInput').value = ''; document.getElementById('globalSearchResults').innerHTML = '<div class="empty-box"><p>搜全库：书房原书、实战档案、历史记录、个人笔记与阶梯知识库</p></div>'; openOverlay('globalSearchOverlay'); setTimeout(() => document.getElementById('globalSearchInput').focus(), 200); }
function runGlobalSearch(q) {
  const k = (q || '').trim(), wrap = document.getElementById('globalSearchResults'); if (!k) return;
  const bookHits = state.chapters.filter(c => (c.content || '').includes(k) || (c.modernText || '').includes(k)).slice(0, 8);
  const archHits = state.archives.filter(a => getArchiveSearchBlob(a).includes(k.toLowerCase())).slice(0, 6);
  const noteHits = state.notes.filter(n => (n.title + n.body).includes(k)).slice(0, 6);
  const kbHits = [];
  CATEGORIES.forEach(cat => getAllFlatArticlesForCat(cat).forEach(art => {
    const fullTxt = art.title + art.summary + (art.content || '') + (state.settings.kbGenCache?.[art.id] || '');
    if (fullTxt.includes(k)) kbHits.push(art);
  }));
  let html = '';
  if (bookHits.length) html += `<div class="card"><div class="card-title" style="margin-bottom:8px;">书房原书命中</div>${bookHits.map(c => { const b = state.books.find(x => x.id === c.bookId), src = (c.content || '').includes(k) ? c.content : (c.modernText || ''), pos = src.indexOf(k); return `<div style="padding:9px 0;border-bottom:1px solid var(--border);cursor:pointer;" onclick="closeOverlay('globalSearchOverlay');openReader('${c.bookId}',${c.pageNum})"><div style="font-size:14px;font-weight:600;color:var(--accent);">《${escapeHtml(b?.title || '')}》第${c.pageNum}页</div><div style="font-size:13px;color:var(--text-2);">...${escapeHtml(src.slice(Math.max(0, pos - 22), pos + 60))}...</div></div>`; }).join('')}</div>`;
  if (kbHits.length) html += `<div class="card"><div class="card-title" style="margin-bottom:8px;">阶梯知识库命中</div>${kbHits.slice(0, 6).map(d => `<div style="padding:9px 0;border-bottom:1px solid var(--border);cursor:pointer;" onclick="closeOverlay('globalSearchOverlay');openArticleById('${d.cat}','${d.id}')">[${d.cat}] ${escapeHtml(d.title)}</div>`).join('')}</div>`;
  if (archHits.length) html += `<div class="card"><div class="card-title" style="margin-bottom:8px;">实战档案命中</div>${archHits.map(a => `<div style="padding:9px 0;border-bottom:1px solid var(--border);cursor:pointer;" onclick="closeOverlay('globalSearchOverlay');openSavedArchive('${a.id}')">[${a.category}] ${escapeHtml(a.title)}</div>`).join('')}</div>`;
  if (noteHits.length) html += `<div class="card"><div class="card-title" style="margin-bottom:8px;">笔记命中</div>${noteHits.map(n => `<div style="padding:9px 0;border-bottom:1px solid var(--border);cursor:pointer;" onclick="closeOverlay('globalSearchOverlay');openNoteEditor('${n.id}')">[${n.category}] ${escapeHtml(n.title || '无标题')}</div>`).join('')}</div>`;
  wrap.innerHTML = html || '<div class="empty-box"><p>未检索到匹配结果</p></div>';
}

// ==================== 6. iCloud 两步备份、AES-256 云同步与多 AI 设置 ====================
async function deriveAesKey(pass, salt) {
  const bk = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, bk, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
function bytesToB64(b) { let s = ''; for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); }
function b64ToBytes(b64) { const bin = atob(b64), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; }
async function encryptPayload(jsonStr, pass) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(pass, salt);
  const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(jsonStr));
  return JSON.stringify({ e2e: 'AES-256-GCM', s: bytesToB64(salt), iv: bytesToB64(iv), d: bytesToB64(new Uint8Array(cipher)) });
}
async function decryptPayload(wrappedStr, pass) {
  const obj = JSON.parse(wrappedStr); if (!obj.e2e) return obj;
  const key = await deriveAesKey(pass, b64ToBytes(obj.s));
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64ToBytes(obj.iv) }, key, b64ToBytes(obj.d));
  return JSON.parse(new TextDecoder().decode(plain));
}

async function buildTextVaultPayload() {
  return {
    version: 'CangwangV10', exportedAt: new Date().toISOString(),
    books: await dbGetAll('books'), chapters: await dbGetAll('chapters'), notes: await dbGetAll('notes'),
    archives: await dbGetAll('archives'), history: await dbGetAll('history'),
    chats: await dbGetAll('chats'), memories: await dbGetAll('memories'), footprints: await dbGetAll('footprints'),
    settingsLite: {
      theme: state.settings.theme, groups: state.settings.groups, myDayPillar: state.settings.myDayPillar,
      extBookUrl: state.settings.extBookUrl, weakSpots: state.settings.weakSpots,
      articleSourceCache: state.settings.articleSourceCache, kbGenCache: state.settings.kbGenCache,
      practiceState: state.settings.practiceState,
      practiceBank: {
        flash: state.customFlash || [],
        blind: state.customBlind || [],
        yingqi: state.customYingqi || [],
        flaw: state.customFlaw || []
      },
      customDict: state.customDict
    }
  };
}

// 轻重分离云同步包：只同步高价值轻文字（档案、笔记、AI备忘、练习盲区、自扩断法、近100条历史），绝不上传笨重PDF和大书译文，省内存防卡顿
async function buildLiteCloudPayload() {
  const histAll = (await dbGetAll('history')).sort((a, b) => (b.histCreatedAt || b.createdAt || 0) - (a.histCreatedAt || a.createdAt || 0)).slice(0, 100);
  return {
    version: 'CangwangV10_Lite', exportedAt: new Date().toISOString(),
    notes: await dbGetAll('notes'),
    archives: await dbGetAll('archives'),
    history: histAll,
    memories: await dbGetAll('memories'),
    footprints: await dbGetAll('footprints'),
    settingsLite: {
      theme: state.settings.theme, groups: state.settings.groups, myDayPillar: state.settings.myDayPillar,
      extBookUrl: state.settings.extBookUrl, weakSpots: state.settings.weakSpots,
      practiceState: state.settings.practiceState,
      practiceBank: {
        flash: state.customFlash || [],
        blind: state.customBlind || [],
        yingqi: state.customYingqi || [],
        flaw: state.customFlaw || []
      },
      customDict: state.customDict
    }
  };
}

async function applyTextVaultPayload(data) {
  if (!data || !Array.isArray(data.archives)) throw new Error('备份文件格式不匹配');
  for (const st of ['books','chapters','notes','archives','history','chats','memories','footprints']) {
    if (Array.isArray(data[st])) for (const it of data[st]) await dbPut(st, it);
  }
  if (data.settingsLite) {
    if (Array.isArray(data.settingsLite.customDict)) { state.customDict = data.settingsLite.customDict; await dbPut('meta', { id: 'customDict', data: state.customDict }); }
    if (data.settingsLite.practiceBank && typeof data.settingsLite.practiceBank === 'object') {
      const pb = data.settingsLite.practiceBank;
      state.customFlash = Array.isArray(pb.flash) ? pb.flash : state.customFlash;
      state.customBlind = Array.isArray(pb.blind) ? pb.blind : state.customBlind;
      state.customYingqi = Array.isArray(pb.yingqi) ? pb.yingqi : state.customYingqi;
      state.customFlaw = Array.isArray(pb.flaw) ? pb.flaw : state.customFlaw;
      await dbPut('meta', { id: 'practiceBank', data: { flash: state.customFlash, blind: state.customBlind, yingqi: state.customYingqi, flaw: state.customFlaw } });
    }
    const restSettings = { ...data.settingsLite };
    delete restSettings.customDict;
    delete restSettings.practiceBank;
    Object.assign(state.settings, restSettings); await saveSettingsMeta();
  }
  await loadAllFromDB(); applyVisualTheme(); renderAllCurrentViews(); updateFollowupBadge();
}

let autoCloudSyncTimer = null;
function scheduleAutoCloudSync() {
  const s = state.settings;
  const canD1 = Boolean(s.syncUrl && s.vaultPass);
  const canGh = Boolean(s.ghAutoSync && s.ghRepo && s.ghToken && s.ghPass);
  if (!canD1 && !canGh) return;
  clearTimeout(autoCloudSyncTimer);
  autoCloudSyncTimer = setTimeout(() => {
    if (canGh) pushToGithubVault(true);
    if (canD1) pushToCloudD1(true);
  }, 4500);
}

// ==================== 6B. GitHub 私有仓库分片 AES-256-GCM 加密保险箱（突破 1MB 限制，换机书与数据全量恢复） ====================
function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}
function base64ToUtf8(b64) {
  const clean = String(b64 || '').replace(/\s+/g, '');
  const bin = atob(clean);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}
function parseGhRepoSpec(raw) {
  const cleaned = String(raw || '').trim()
    .replace(/^https?:\/\/github\.com\//i, '')
    .replace(/\.git$/i, '')
    .replace(/^\/+|\/+$/g, '');
  const m = cleaned.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/);
  return m ? `${m[1]}/${m[2]}` : '';
}
function getGhSyncConfig() {
  const s = state.settings;
  return {
    repo: parseGhRepoSpec(s.ghRepo),
    branch: (s.ghBranch || 'main').trim() || 'main',
    path: (s.ghPath || 'cangwang-sync.enc.json').trim().replace(/^\/+/, '') || 'cangwang-sync.enc.json',
    token: (s.ghToken || '').trim(),
    pass: (s.ghPass || '').trim(),
    includeBooks: s.ghIncludeBooks !== false
  };
}
function buildGhHeaders(token, accept = 'application/vnd.github+json') {
  return {
    'Authorization': `Bearer ${token}`,
    'Accept': accept,
    'X-GitHub-Api-Version': '2022-11-28',
    'Content-Type': 'application/json'
  };
}
function setGhSyncStatus(text) {
  const el = document.getElementById('ghSyncStatus');
  if (el) el.textContent = text;
}
function encodeGhPath(p) {
  return String(p || '').split('/').filter(Boolean).map(encodeURIComponent).join('/');
}
function getGhBookShardDir(corePath) {
  const idx = corePath.lastIndexOf('/');
  return idx >= 0 ? corePath.slice(0, idx + 1) + 'books/' : 'books/';
}
function calcQuickBookFingerprint(book, chs) {
  const totalLen = chs.reduce((a, c) => a + (c.content?.length || 0) + (c.modernText?.length || 0), 0);
  const annLen = JSON.stringify(book.annotations || {}).length;
  return `${book.title}|${book.category}|${chs.length}|${totalLen}|${annLen}|${book.lastPageNum || 1}`;
}

async function ghReadFileText(cfg, filePath) {
  const url = `https://api.github.com/repos/${cfg.repo}/contents/${encodeGhPath(filePath)}?ref=${encodeURIComponent(cfg.branch)}`;
  const resp = await fetch(url, { headers: buildGhHeaders(cfg.token) });
  if (resp.status === 404) return null;
  if (!resp.ok) throw new Error(`读取 ${filePath} 失败 (HTTP ${resp.status})`);
  const fileObj = await resp.json();
  if (fileObj.content) return base64ToUtf8(fileObj.content);
  // 超过 1MB 的文件，GitHub Contents API 不内联 content，改走 Git Blobs API 避免私有库 CORS 问题
  if (fileObj.sha) {
    const blobResp = await fetch(`https://api.github.com/repos/${cfg.repo}/git/blobs/${fileObj.sha}`, {
      headers: buildGhHeaders(cfg.token, 'application/vnd.github.raw+json')
    });
    if (!blobResp.ok) throw new Error(`读取大文件 Blob 失败 (HTTP ${blobResp.status})`);
    return await blobResp.text();
  }
  throw new Error('云端文件为空');
}

async function ghPutFileText(cfg, filePath, contentText, commitMsg) {
  const url = `https://api.github.com/repos/${cfg.repo}/contents/${encodeGhPath(filePath)}`;
  let sha = '';
  const checkResp = await fetch(`${url}?ref=${encodeURIComponent(cfg.branch)}`, { headers: buildGhHeaders(cfg.token) });
  if (checkResp.ok) {
    const existing = await checkResp.json();
    sha = existing.sha || '';
  } else if (checkResp.status !== 404) {
    throw new Error(`检查远端文件失败 (HTTP ${checkResp.status})`);
  }
  const body = { message: commitMsg, content: utf8ToBase64(contentText), branch: cfg.branch };
  if (sha) body.sha = sha;
  const putResp = await fetch(url, { method: 'PUT', headers: buildGhHeaders(cfg.token), body: JSON.stringify(body) });
  if (!putResp.ok) {
    const errJson = await putResp.json().catch(() => ({}));
    throw new Error(errJson.message || `写入 ${filePath} 失败 (HTTP ${putResp.status})`);
  }
}

async function buildCoreShardedPayload(includeBooks) {
  const histAll = (await dbGetAll('history')).sort((a, b) => (b.histCreatedAt || b.createdAt || 0) - (a.histCreatedAt || a.createdAt || 0)).slice(0, 200);
  const allBooks = await dbGetAll('books');
  const allChapters = await dbGetAll('chapters');
  const shardDir = getGhBookShardDir((state.settings.ghPath || 'cangwang-sync.enc.json').trim());
  const bookIndex = includeBooks ? allBooks.map(b => {
    const chs = allChapters.filter(c => c.bookId === b.id);
    return { id: b.id, title: b.title, category: b.category, chapterCount: chs.length, path: `${shardDir}${b.id}.enc.json`, fp: calcQuickBookFingerprint(b, chs) };
  }) : [];
  return {
    version: 'CangwangV17_Sharded',
    exportedAt: new Date().toISOString(),
    notes: await dbGetAll('notes'),
    archives: await dbGetAll('archives'),
    history: histAll,
    chats: await dbGetAll('chats'),
    memories: await dbGetAll('memories'),
    footprints: await dbGetAll('footprints'),
    bookIndex,
    settingsLite: {
      theme: state.settings.theme, edgeSwipeBack: state.settings.edgeSwipeBack !== false,
      startTab: state.settings.startTab || 'library', readerSimp: Boolean(state.settings.readerSimp),
      canwuBookIds: state.settings.canwuBookIds, canwuStrictBooks: state.settings.canwuStrictBooks !== false,
      canwuConcise: state.settings.canwuConcise !== false,
      groups: state.settings.groups, myDayPillar: state.settings.myDayPillar,
      extBookUrl: state.settings.extBookUrl, weakSpots: state.settings.weakSpots,
      articleSourceCache: state.settings.articleSourceCache, kbGenCache: state.settings.kbGenCache,
      practiceState: state.settings.practiceState,
      practiceBank: {
        flash: state.customFlash || [], blind: state.customBlind || [],
        yingqi: state.customYingqi || [], flaw: state.customFlaw || []
      },
      customDict: state.customDict
    }
  };
}

async function testGithubSyncConnection() {
  await saveGeneralSettings(true);
  const cfg = getGhSyncConfig();
  if (!cfg.repo) return showToast('请先填写私有仓库名（格式：用户名/仓库名）');
  if (!cfg.token) return showToast('请先填写 GitHub Token');
  const btn = document.getElementById('ghTestBtn');
  if (btn) { btn.disabled = true; btn.textContent = '检测中...'; }
  setGhSyncStatus('正在验证 GitHub 仓库与权限...');
  try {
    const rRepo = await fetch(`https://api.github.com/repos/${cfg.repo}`, { headers: buildGhHeaders(cfg.token) });
    if (!rRepo.ok) throw new Error(rRepo.status === 401 ? 'Token 无效或已过期 (401)' : (rRepo.status === 404 ? '未找到该仓库或 Token 无权访问 (404)' : `HTTP ${rRepo.status}`));
    const meta = await rRepo.json();
    const privWarn = meta.private ? '私有仓库' : '警告：当前为公开仓库，强烈建议改为 Private！';
    const rFile = await fetch(`https://api.github.com/repos/${cfg.repo}/contents/${encodeGhPath(cfg.path)}?ref=${encodeURIComponent(cfg.branch)}`, { headers: buildGhHeaders(cfg.token) });
    const fileNote = rFile.ok ? '已发现云端加密保险箱' : (rFile.status === 404 ? '仓库连通，首次推送将自动创建加密保险箱' : `文件检查状态 ${rFile.status}`);
    setGhSyncStatus(`连接成功 · ${meta.full_name}（${privWarn}）· ${fileNote}`);
    showToast(meta.private ? 'GitHub 私有仓库连接成功' : '已连接，但请先将该仓库设为私有！');
  } catch (e) {
    setGhSyncStatus('连接失败：' + e.message);
    showToast('连接失败：' + e.message);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = '测试连接'; }
  }
}

async function pushToGithubVault(silent = false) {
  if (!silent) await saveGeneralSettings(true);
  const cfg = getGhSyncConfig();
  if (!cfg.repo || !cfg.token || !cfg.pass) {
    if (!silent) { showToast('请先填齐仓库名、GitHub Token 与本地加密口令'); openSettings('sync'); }
    return;
  }
  const btn = document.getElementById('ghPushBtn');
  if (!silent && btn) { btn.disabled = true; btn.textContent = '加密推送中...'; }
  if (!silent) setGhSyncStatus('正在本地 AES-256-GCM 加密核心数据...');
  try {
    const corePayload = await buildCoreShardedPayload(cfg.includeBooks);
    const encCore = await encryptPayload(JSON.stringify(corePayload), cfg.pass);
    await ghPutFileText(cfg, cfg.path, encCore, `参悟核心加密同步 ${formatDateTimeCn(new Date())}`);

    let uploadedBooks = 0;
    if (cfg.includeBooks && corePayload.bookIndex.length) {
      if (!state.settings.ghBookHashes || typeof state.settings.ghBookHashes !== 'object') state.settings.ghBookHashes = {};
      const allBooks = await dbGetAll('books');
      const allChapters = await dbGetAll('chapters');
      for (let i = 0; i < corePayload.bookIndex.length; i++) {
        const bi = corePayload.bookIndex[i];
        if (state.settings.ghBookHashes[bi.id] === bi.fp) continue;
        const bk = allBooks.find(x => x.id === bi.id);
        if (!bk) continue;
        const chs = allChapters.filter(c => c.bookId === bi.id);
        if (!silent) setGhSyncStatus(`正在加密推送书籍（${i + 1}/${corePayload.bookIndex.length}）：《${bk.title}》...`);
        const bkEnc = await encryptPayload(JSON.stringify({ book: bk, chapters: chs }), cfg.pass);
        await ghPutFileText(cfg, bi.path, bkEnc, `参悟书籍加密同步 ${bk.title}`);
        state.settings.ghBookHashes[bi.id] = bi.fp;
        uploadedBooks++;
      }
    }
    state.settings.dirtySinceBackup = false;
    state.settings.ghLastSyncAt = new Date().toLocaleString();
    document.getElementById('backupDot')?.classList.remove('show');
    await saveSettingsMeta();
    const kb = (encCore.length / 1024).toFixed(1);
    const bookNote = cfg.includeBooks ? ` · 书籍清单 ${corePayload.bookIndex.length} 本（本次增量 ${uploadedBooks} 本）` : ' · 仅核心轻量';
    setGhSyncStatus(`上次 GitHub 加密同步：${state.settings.ghLastSyncAt}（核心 ${kb} KB${bookNote}）`);
    if (!silent) showToast(`已加密推送到 GitHub（核心 ${kb} KB${uploadedBooks ? ` + ${uploadedBooks} 本书` : ''}）`);
  } catch (e) {
    if (!silent) {
      setGhSyncStatus('推送失败：' + e.message);
      showToast('GitHub 推送失败：' + e.message);
    }
  } finally {
    if (!silent && btn) { btn.disabled = false; btn.textContent = '加密推送'; }
  }
}

async function pullFromGithubVault() {
  await saveGeneralSettings(true);
  const cfg = getGhSyncConfig();
  if (!cfg.repo || !cfg.token || !cfg.pass) { showToast('请先填齐仓库名、GitHub Token 与本地加密口令'); openSettings('sync'); return; }
  const btn = document.getElementById('ghPullBtn');
  if (btn) { btn.disabled = true; btn.textContent = '拉取解密中...'; }
  setGhSyncStatus('正在从 GitHub 拉取并本地解密预览...');
  try {
    const wrappedStr = await ghReadFileText(cfg, cfg.path);
    if (!wrappedStr) throw new Error('云端尚未创建备份文件，请先在旧设备点「加密推送」');
    let plainObj;
    try {
      plainObj = await decryptPayload(wrappedStr, cfg.pass);
    } catch (decErr) {
      throw new Error('解密失败，请核对「本地加密口令」是否与推送时一致');
    }
    const bookCnt = Array.isArray(plainObj.bookIndex) ? plainObj.bookIndex.length : (Array.isArray(plainObj.books) ? plainObj.books.length : 0);
    const archCnt = Array.isArray(plainObj.archives) ? plainObj.archives.length : 0;
    const chatCnt = Array.isArray(plainObj.chats) ? plainObj.chats.length : 0;
    const noteCnt = Array.isArray(plainObj.notes) ? plainObj.notes.length : 0;
    const expTime = plainObj.exportedAt ? new Date(plainObj.exportedAt).toLocaleString() : '未知时间';
    if (!confirm(`云端加密保险箱（保存于 ${expTime}）：\n• 书籍：${bookCnt} 本\n• 实战档案：${archCnt} 份\n• 参悟聊天：${chatCnt} 组\n• 笔记：${noteCnt} 篇\n\n确认合并恢复到当前设备吗？（本机独有记录保留，同 ID 以云端为准）`)) {
      setGhSyncStatus('已取消拉回恢复');
      return;
    }
    await applyTextVaultPayload(plainObj);

    let restoredBooks = 0;
    if (Array.isArray(plainObj.bookIndex) && plainObj.bookIndex.length) {
      if (!state.settings.ghBookHashes || typeof state.settings.ghBookHashes !== 'object') state.settings.ghBookHashes = {};
      for (let i = 0; i < plainObj.bookIndex.length; i++) {
        const bi = plainObj.bookIndex[i];
        const localHas = state.books.some(b => b.id === bi.id);
        if (localHas && state.settings.ghBookHashes[bi.id] === bi.fp) continue;
        setGhSyncStatus(`正在解密恢复书籍（${i + 1}/${plainObj.bookIndex.length}）：《${bi.title}》...`);
        const bkRaw = await ghReadFileText(cfg, bi.path);
        if (!bkRaw) continue;
        const bkData = await decryptPayload(bkRaw, cfg.pass);
        if (bkData?.book) await dbPut('books', bkData.book);
        if (Array.isArray(bkData?.chapters)) {
          for (const ch of bkData.chapters) await dbPut('chapters', ch);
        }
        state.settings.ghBookHashes[bi.id] = bi.fp;
        restoredBooks++;
      }
      await loadAllFromDB(); applyVisualTheme(); renderAllCurrentViews(); updateFollowupBadge();
    }
    state.settings.ghLastSyncAt = new Date().toLocaleString();
    await saveSettingsMeta();
    setGhSyncStatus(`已于 ${state.settings.ghLastSyncAt} 从 GitHub 完整恢复${restoredBooks ? `（含 ${restoredBooks} 本纯文书）` : ''}`);
    closeSheet('sheet-settings');
    showToast(`已解密恢复云端数据${restoredBooks ? `与 ${restoredBooks} 本书籍` : ''}`);
  } catch (e) {
    setGhSyncStatus('拉回失败：' + e.message);
    showToast('拉回失败：' + e.message);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = '拉回恢复'; }
  }
}

async function copyGhRecoveryCode() {
  await saveGeneralSettings(true);
  const cfg = getGhSyncConfig();
  if (!cfg.repo || !cfg.token || !cfg.pass) return showToast('请先填齐私有仓库名、Token 与加密口令');
  const code = 'CANWU-SYNC-V1:' + utf8ToBase64(JSON.stringify({
    r: cfg.repo, b: cfg.branch, p: cfg.path, t: cfg.token, k: cfg.pass, ib: cfg.includeBooks
  }));
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(code).then(() => showToast('已复制换机配置串！请仅存入 iPhone 密码或加密备忘录')).catch(() => fallbackCopy(code));
  } else fallbackCopy(code);
}

async function importGhRecoveryCode() {
  const raw = prompt('请粘贴之前保存的换机配置串（以 CANWU-SYNC-V1: 开头）：');
  if (!raw || !raw.trim()) return;
  try {
    const cleaned = raw.trim().replace(/^CANWU-SYNC-V1:/i, '');
    const obj = JSON.parse(base64ToUtf8(cleaned));
    if (!obj.r || !obj.t || !obj.k) throw new Error('配置串缺少必要字段');
    state.settings.ghRepo = obj.r;
    state.settings.ghBranch = obj.b || 'main';
    state.settings.ghPath = obj.p || 'cangwang-sync.enc.json';
    state.settings.ghToken = obj.t;
    state.settings.ghPass = obj.k;
    state.settings.ghIncludeBooks = obj.ib !== false;
    await saveSettingsMeta();
    openSettings('sync');
    showToast('换机配置串已导入！现在点「拉回恢复」即可找回全部书与数据');
  } catch (e) {
    showToast('配置串格式有误：' + e.message);
  }
}

// ==================== 6C. 本地 4 位隐私锁（加盐 SHA-256 哈希，不存明文） ====================
let pinLockBuf = '';
async function hashPinWithSalt(pin, salt) {
  const data = new TextEncoder().encode(`${salt}:${pin}:canwu`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
}
function updatePinLockUI() {
  const hasPin = Boolean(state.settings.pinHash);
  const st = document.getElementById('pinLockStatusTxt');
  const btn = document.getElementById('pinLockCfgBtn');
  if (st) st.textContent = hasPin ? '已开启（下次打开参悟需输 4 位密码）' : '未开启（开启后打开参悟需输 4 位密码）';
  if (btn) btn.textContent = hasPin ? '关闭/改密码' : '开启隐私锁';
}
async function configurePrivacyPinLock() {
  if (state.settings.pinHash) {
    const cur = prompt('请输入当前 4 位隐私锁密码以关闭（留空取消）：');
    if (cur === null || !cur.trim()) return;
    const h = await hashPinWithSalt(cur.trim(), state.settings.pinSalt || '');
    if (h !== state.settings.pinHash) return showToast('原密码不正确');
    state.settings.pinHash = ''; state.settings.pinSalt = '';
    await saveSettingsMeta(); updatePinLockUI(); showToast('已关闭本地隐私锁');
    return;
  }
  const p1 = prompt('请设置 4 位数字隐私锁密码（仅存本机加密哈希）：');
  if (!p1 || !/^\d{4}$/.test(p1.trim())) return showToast('请输入恰好 4 位数字');
  const p2 = prompt('请再次输入 4 位数字确认：');
  if (p2?.trim() !== p1.trim()) return showToast('两次输入的密码不一致');
  const salt = uid('pin');
  state.settings.pinSalt = salt;
  state.settings.pinHash = await hashPinWithSalt(p1.trim(), salt);
  await saveSettingsMeta();
  updatePinLockUI();
  showToast('已开启 4 位本地隐私锁');
}
function openPrivacyLockIfEnabled() {
  if (!state.settings.pinHash) return;
  pinLockBuf = '';
  renderPinLockDots();
  document.getElementById('privacyLockOverlay')?.classList.add('open');
}
function renderPinLockDots() {
  document.querySelectorAll('#pinLockDots .pin-dot').forEach((d, idx) => d.classList.toggle('filled', idx < pinLockBuf.length));
}
async function tapPinLockKey(digit) {
  if (pinLockBuf.length >= 4) return;
  pinLockBuf += digit;
  renderPinLockDots();
  if (pinLockBuf.length === 4) {
    const h = await hashPinWithSalt(pinLockBuf, state.settings.pinSalt || '');
    if (h === state.settings.pinHash) {
      document.getElementById('privacyLockOverlay')?.classList.remove('open');
      pinLockBuf = ''; renderPinLockDots();
    } else {
      const hint = document.getElementById('pinLockHint');
      if (hint) hint.textContent = '密码不对，请重试';
      pinLockBuf = ''; renderPinLockDots();
    }
  }
}
function backspacePinLockKey() { pinLockBuf = pinLockBuf.slice(0, -1); renderPinLockDots(); }
function clearPinLockInput() { pinLockBuf = ''; renderPinLockDots(); }

async function pushToCloudD1(silent = false) {
  if (!silent) saveGeneralSettings(true);
  const { syncUrl, vaultPass, e2eEncrypt } = state.settings;
  if (!syncUrl || !vaultPass) { if (!silent) showToast('请先填写 Worker 地址和口令'); return; }
  if (!silent) showToast('正在加密上传核心数据（轻重分离）...');
  try {
    let bodyStr = JSON.stringify(await buildLiteCloudPayload());
    if (e2eEncrypt) bodyStr = await encryptPayload(bodyStr, vaultPass);
    const resp = await fetch(syncUrl.replace(/\/$/, '') + '/sync', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Vault-Token': vaultPass }, body: JSON.stringify({ payload: bodyStr }) });
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    state.settings.dirtySinceBackup = false; state.settings.lastSyncAt = new Date().toLocaleString();
    document.getElementById('backupDot')?.classList.remove('show');
    await saveSettingsMeta();
    const stEl = document.getElementById('cloudSyncStatus');
    if (stEl) stEl.textContent = '上次同步（轻量核心）：' + state.settings.lastSyncAt;
    if (!silent) showToast('核心档案与笔记已加密同步至云端');
  } catch (e) { if (!silent) showToast('上传失败：' + e.message); }
}
async function pullFromCloudD1() {
  saveGeneralSettings(true);
  const { syncUrl, vaultPass } = state.settings;
  if (!syncUrl || !vaultPass) return showToast('请先填写 Worker 地址和口令');
  showToast('正在拉回并解密...');
  try {
    const resp = await fetch(syncUrl.replace(/\/$/, '') + '/sync', { method: 'GET', headers: { 'X-Vault-Token': vaultPass } });
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    const res = await resp.json(); if (!res.payload) return showToast('云端暂无备份');
    await applyTextVaultPayload(await decryptPayload(res.payload, vaultPass));
    closeSheet('sheet-settings'); showToast('已从云端完整恢复');
  } catch (e) { showToast('拉回失败（核对口令）：' + e.message); }
}

async function prepareLocalBackup() {
  const str = JSON.stringify(await buildTextVaultPayload());
  preparedBackupBlob = new Blob([str], { type: 'application/json' });
  preparedBackupName = `参悟备份_${formatDateKey(new Date())}.json`;
  const btn = document.getElementById('saveBackupBtn'); btn.disabled = false; btn.style.opacity = '1';
  document.getElementById('packBackupBtn').textContent = '已打包 (' + (str.length / 1024).toFixed(1) + ' KB)';
  showToast('已打包，请点「2. 存到 iCloud」');
}
function triggerLocalBackupSave() {
  if (!preparedBackupBlob) return;
  const file = new File([preparedBackupBlob], preparedBackupName, { type: 'application/json' });
  state.settings.dirtySinceBackup = false; document.getElementById('backupDot')?.classList.remove('show'); saveSettingsMeta();
  if (navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file], title: '参悟备份', text: '请选择存储到文件存入 iCloud 云盘' }).catch(() => fallbackAnchorDownload(preparedBackupBlob, preparedBackupName));
  else fallbackAnchorDownload(preparedBackupBlob, preparedBackupName);
}
function fallbackAnchorDownload(blob, name) { const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 1000); }
async function importLocalBackup(e) {
  const f = e.target.files[0]; if (!f) return;
  try { await applyTextVaultPayload(JSON.parse(await f.text())); closeSheet('sheet-settings'); showToast('备份恢复成功'); } catch (err) { showToast('恢复失败：' + err.message); }
  e.target.value = '';
}
async function refreshStorageStats() {
  const box = document.getElementById('storageStatsBox'); if (!box) return;
  const pdfs = await dbGetAll('pdfBlobs');
  const pdfMB = (pdfs.reduce((a, b) => a + (b.data ? b.data.byteLength : 0), 0) / 1048576).toFixed(2);
  box.textContent = `本地珍藏库：${state.books.length} 本典籍（PDF ${pdfMB} MB）、${state.archives.length} 份档案、${state.history.length} 条排盘历史、${state.notes.length} 篇笔记`;
}

// 多 AI 方案切换与预设填充
function renderAiProfileSelect() {
  const s = state.settings, prof = getActiveAiProfile();
  const sel = document.getElementById('cfgActiveProfile');
  if (sel) sel.innerHTML = s.aiProfiles.map(p => `<option value="${p.id}" ${p.id===prof.id?'selected':''}>${escapeHtml(p.name || '未命名方案')}</option>`).join('');
  document.getElementById('cfgProfName').value = prof.name || '';
  document.getElementById('cfgApiKey').value = prof.apiKey || '';
  document.getElementById('cfgBaseUrl').value = prof.baseUrl || '';
  document.getElementById('cfgFlashModel').value = prof.flashModel || '';
  document.getElementById('cfgProModel').value = prof.proModel || '';
}
function switchAiProfileInUI(id) {
  state.settings.activeProfileId = id;
  renderAiProfileSelect();
  saveSettingsMeta();
  updateCanwuModelBadge();
  showToast('已切换主力 AI 方案');
}
function applyAiPreset(key) {
  const p = AI_PRESETS[key]; if (!p) return;
  document.getElementById('cfgProfName').value = p.name;
  document.getElementById('cfgBaseUrl').value = p.baseUrl;
  document.getElementById('cfgFlashModel').value = p.flashModel;
  document.getElementById('cfgProModel').value = p.proModel;
  showToast(`已填入 ${p.name} 接口模板，填上 API Key 后保存即可`);
}
function applyVisionPreset(key) {
  const p = VISION_PRESETS[key]; if (!p) return;
  document.getElementById('cfgVisBaseUrl').value = p.baseUrl;
  document.getElementById('cfgVisModel').value = p.model;
  showToast(`已填入识图模型 ${p.model}，填好 Key 保存即可`);
}
async function addNewAiProfile() {
  const name = document.getElementById('cfgProfName').value.trim() || '新 AI 方案';
  const np = {
    id: uid('aip'), name,
    apiKey: document.getElementById('cfgApiKey').value.trim(),
    baseUrl: document.getElementById('cfgBaseUrl').value.trim() || 'https://api.deepseek.com',
    flashModel: document.getElementById('cfgFlashModel').value.trim() || 'deepseek-chat',
    proModel: document.getElementById('cfgProModel').value.trim() || 'deepseek-reasoner'
  };
  state.settings.aiProfiles.push(np);
  state.settings.activeProfileId = np.id;
  await saveSettingsMeta();
  renderAiProfileSelect();
  updateCanwuModelBadge();
  showToast(`已新增方案「${name}」，以后可随时下拉切换`);
}

function switchSettingsTab(tab = 'general') {
  document.querySelectorAll('#settingsSegBar button').forEach(b => b.classList.toggle('active', b.dataset.stab === tab));
  document.querySelectorAll('.settings-pane').forEach(p => p.classList.toggle('active', p.id === 'settingsPane-' + tab));
}

function openSettings(tab = 'general') {
  const s = state.settings;
  renderAiProfileSelect();
  applyVisualTheme();
  switchSettingsTab(tab || 'general');
  document.getElementById('cfgCoinSound').checked = s.coinSound !== false;
  const esb = document.getElementById('cfgEdgeSwipeBack'); if (esb) esb.checked = s.edgeSwipeBack !== false;
  const labChk = document.getElementById('cfgEnableLabCats'); if (labChk) labChk.checked = Boolean(s.enableLabCats);
  document.getElementById('cfgUseTier').value = s.useTier || 'flash';
  document.getElementById('cfgVisKey').value = s.visionApiKey || '';
  document.getElementById('cfgVisBaseUrl').value = s.visionBaseUrl || '';
  document.getElementById('cfgVisModel').value = s.visionModel || '';
  document.getElementById('cfgRedactNames').checked = s.redactNames !== false;
  document.getElementById('cfgMyDayPillar').value = s.myDayPillar || '';
  const curExt = (!s.extBookUrl || s.extBookUrl.includes('z-lib.gs')) ? 'https://annas-archive.org/search?q={q}' : s.extBookUrl;
  document.getElementById('cfgExtBookUrl').value = curExt;
  document.getElementById('cfgGhRepo').value = s.ghRepo || '';
  document.getElementById('cfgGhBranch').value = s.ghBranch || 'main';
  document.getElementById('cfgGhPath').value = s.ghPath || 'cangwang-sync.enc.json';
  document.getElementById('cfgGhToken').value = s.ghToken || '';
  document.getElementById('cfgGhPass').value = s.ghPass || '';
  document.getElementById('cfgGhIncludeBooks').checked = s.ghIncludeBooks !== false;
  document.getElementById('cfgGhAutoSync').checked = Boolean(s.ghAutoSync);
  updatePinLockUI();
  setGhSyncStatus(s.ghLastSyncAt ? '上次 GitHub 加密同步：' + s.ghLastSyncAt : '未配置（填入私有仓库、Token 与加密口令即可免费跨设备同步）');
  document.getElementById('cfgSyncUrl').value = s.syncUrl || '';
  document.getElementById('cfgVaultPass').value = s.vaultPass || '';
  document.getElementById('cfgE2eEncrypt').checked = s.e2eEncrypt !== false;
  const est = ((s.tokensIn / 1e6) * 1.5 + (s.tokensOut / 1e6) * 5).toFixed(3);
  document.getElementById('costStatsBox').textContent = `累计估算：输入 ${s.tokensIn} / 输出 ${s.tokensOut} tokens（约 ¥${est}）`;
  document.getElementById('cloudSyncStatus').textContent = s.lastSyncAt ? '上次同步：' + s.lastSyncAt : '未配置云同步（推荐使用上方 iCloud 备份）';
  const stSel = document.getElementById('cfgStartTab'); if (stSel) stSel.value = s.startTab || 'library';
  refreshStorageStats();
  openSheet('sheet-settings');
}
async function saveGeneralSettings(silent = false) {
  const s = state.settings, prof = getActiveAiProfile();
  prof.name = document.getElementById('cfgProfName').value.trim() || prof.name || '主力模型';
  prof.apiKey = document.getElementById('cfgApiKey').value.trim();
  prof.baseUrl = document.getElementById('cfgBaseUrl').value.trim() || 'https://api.deepseek.com';
  prof.flashModel = document.getElementById('cfgFlashModel').value.trim() || 'deepseek-chat';
  prof.proModel = document.getElementById('cfgProModel').value.trim() || 'deepseek-reasoner';
  s.apiKey = prof.apiKey; s.baseUrl = prof.baseUrl; s.flashModel = prof.flashModel; s.proModel = prof.proModel;
  s.coinSound = document.getElementById('cfgCoinSound').checked;
  const esb = document.getElementById('cfgEdgeSwipeBack'); if (esb) s.edgeSwipeBack = esb.checked;
  const labChk = document.getElementById('cfgEnableLabCats'); if (labChk) s.enableLabCats = labChk.checked;
  const stSel = document.getElementById('cfgStartTab'); if (stSel) s.startTab = stSel.value || 'library';
  s.useTier = document.getElementById('cfgUseTier').value;
  s.visionApiKey = document.getElementById('cfgVisKey').value.trim();
  s.visionBaseUrl = document.getElementById('cfgVisBaseUrl').value.trim();
  s.visionModel = document.getElementById('cfgVisModel').value.trim();
  s.redactNames = document.getElementById('cfgRedactNames').checked;
  s.myDayPillar = document.getElementById('cfgMyDayPillar').value.trim();
  s.extBookUrl = document.getElementById('cfgExtBookUrl').value.trim() || 'https://annas-archive.org/search?q={q}';
  const ghRepoEl = document.getElementById('cfgGhRepo');
  if (ghRepoEl) {
    s.ghRepo = ghRepoEl.value.trim();
    s.ghBranch = document.getElementById('cfgGhBranch').value.trim() || 'main';
    s.ghPath = document.getElementById('cfgGhPath').value.trim() || 'cangwang-sync.enc.json';
    s.ghToken = document.getElementById('cfgGhToken').value.trim();
    s.ghPass = document.getElementById('cfgGhPass').value.trim();
    s.ghIncludeBooks = document.getElementById('cfgGhIncludeBooks').checked;
    s.ghAutoSync = document.getElementById('cfgGhAutoSync').checked;
  }
  s.syncUrl = document.getElementById('cfgSyncUrl').value.trim();
  s.vaultPass = document.getElementById('cfgVaultPass').value.trim();
  s.e2eEncrypt = document.getElementById('cfgE2eEncrypt').checked;
  await saveSettingsMeta();
  renderAiProfileSelect();
  updateCanwuModelBadge();
  if (!silent) showToast('全部设置已保存');
}

function startVoiceInput(id) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return showToast('请直接点手机键盘麦克风听写');
  const rec = new SR(); rec.lang = 'zh-CN'; showToast('请说话...');
  rec.onresult = e => { const el = document.getElementById(id); if (el) { el.value += (el.value ? ' ' : '') + e.results[0][0].transcript; el.dispatchEvent(new Event('input')); } };
  rec.start();
}

// ==================== 7. 主导航切换与启动初始化 ====================
function switchMainTab(tab) {
  state.mainTab = tab;
  document.querySelectorAll('.view-page').forEach(p => p.classList.toggle('active', p.id === 'view-' + tab));
  document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  applyVisualTheme();
  renderAllCurrentViews();
}
function renderCatStrip() {
  const el = document.getElementById('catStrip'); if (!el) return;
  el.innerHTML = buildDisciplineStripHtml(state.category, 'switchCategory');
  bindCatSwipe(el);
  document.getElementById('notesTabLabel').textContent = state.category + '笔记';
}
function switchCategory(c) { state.category = c; applyVisualTheme(); renderCatStrip(); renderDivineView(); }
function switchSubTab(sub) {
  state.subTab = sub;
  document.getElementById('subTabSlider').style.transform = `translateX(${sub === 'cast' ? 0 : 100}%)`;
  document.querySelectorAll('#view-divine .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.sub === sub));
  renderDivineView();
}
function renderDivineView() {
  const wrap = document.getElementById('divineScrollArea');
  if (state.subTab === 'cast') renderCastPanel(wrap);
  else renderNotesPanel(wrap);
}
function renderAllCurrentViews() {
  if (state.mainTab === 'divine') renderDivineView();
  if (state.mainTab === 'library') renderLibraryView();
  if (state.mainTab === 'study') renderStudyView();
  if (state.mainTab === 'canwu') renderCanwuView();
}

async function loadAllFromDB() {
  const meta = await dbGet('meta', 'settings');
  if (meta?.data) {
    Object.assign(state.settings, meta.data);
    // 自动兼容旧版单一 apiKey 到新多方案结构
    if (!Array.isArray(state.settings.aiProfiles) || !state.settings.aiProfiles.length) {
      state.settings.aiProfiles = [{ id: 'p_ds', name: 'DeepSeek 主力', apiKey: state.settings.apiKey || '', baseUrl: state.settings.baseUrl || 'https://api.deepseek.com', flashModel: state.settings.flashModel || 'deepseek-chat', proModel: state.settings.proModel || 'deepseek-reasoner' }];
      state.settings.activeProfileId = 'p_ds';
    } else if (state.settings.apiKey && !state.settings.aiProfiles[0].apiKey) {
      state.settings.aiProfiles[0].apiKey = state.settings.apiKey;
    }
    if (!state.settings.v10Migrated) { state.settings.theme = state.settings.theme || 'shuimo'; state.settings.v10Migrated = true; await saveSettingsMeta(); }
    if (!state.settings.v22NavMigrated) {
      if (!state.settings.startTab || state.settings.startTab === 'library') state.settings.startTab = 'divine';
      state.settings.v22NavMigrated = true;
      await saveSettingsMeta();
    }
  }
  const cd = await dbGet('meta', 'customDict'); if (Array.isArray(cd?.data)) state.customDict = cd.data;
  const pb = await dbGet('meta', 'practiceBank');
  if (pb?.data && typeof pb.data === 'object') {
    state.customFlash = Array.isArray(pb.data.flash) ? pb.data.flash : [];
    state.customBlind = Array.isArray(pb.data.blind) ? pb.data.blind : [];
    state.customYingqi = Array.isArray(pb.data.yingqi) ? pb.data.yingqi : [];
    state.customFlaw = Array.isArray(pb.data.flaw) ? pb.data.flaw : [];
  }
  const ps = state.settings.practiceState;
  if (ps && typeof ps === 'object') {
    if (ps.lastCat && (state.settings.enableLabCats || !LAB_CATS.includes(ps.lastCat))) state.studyCat = ps.lastCat;
    if (ps.lastMode) state.practiceMode = ps.lastMode;
    if (ps.lastLevel) state.pracLevel = ps.lastLevel;
    if (typeof ps.doneCount === 'number') state.pracDoneCount = ps.doneCount;
    if (typeof ps.roundTarget === 'number') state.pracRoundTarget = ps.roundTarget;
  }
  state.books = await dbGetAll('books'); state.chapters = await dbGetAll('chapters'); state.notes = await dbGetAll('notes');
  state.archives = await dbGetAll('archives'); state.history = await dbGetAll('history');
  state.chats = await dbGetAll('chats'); state.memories = await dbGetAll('memories');
  state.footprints = Object.fromEntries((await dbGetAll('footprints')).map(f => [f.id, f.count]));
}

async function initApp() {
  await openDB();
  await loadAllFromDB();
  applyVisualTheme();
  updateFollowupBadge();
  updateCanwuModelBadge();
  if (state.settings.dirtySinceBackup) document.getElementById('backupDot')?.classList.add('show');
  const chatBox = document.getElementById('chatMessages');
  chatBox.addEventListener('scroll', () => {
    const d = chatBox.scrollHeight - chatBox.scrollTop - chatBox.clientHeight;
    if (d > 64) { state.userScrolledUp = true; document.getElementById('scrollLatestBtn').classList.add('show'); }
    else { state.userScrolledUp = false; document.getElementById('scrollLatestBtn').classList.remove('show'); }
  });
  document.getElementById('chatInput').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendCanwuMessage(); } });
  renderCatStrip(); renderCanwuRoomStrip(); startLiveClockSync(); bindPhoneShakeForCast();
  bindMainSwipeNavigation();
  bindGlobalSwipeBack();
  const startTab = state.settings.startTab || 'divine';
  switchMainTab(startTab);
  openPrivacyLockIfEnabled();
  // 主动向 iOS Safari / 浏览器申请持久化本地存储保护，并注册最新离线壳
  if (navigator.storage && typeof navigator.storage.persist === 'function') {
    navigator.storage.persist().catch(() => {});
  }
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === '127.0.0.1' || location.hostname === 'localhost')) {
    let swRefreshed = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (swRefreshed) return;
      swRefreshed = true;
      location.reload();
    });
    navigator.serviceWorker.register('./sw.js?v=22', { updateViaCache: 'none' })
      .then(reg => { if (reg && typeof reg.update === 'function') reg.update().catch(() => {}); })
      .catch(() => {});
  }
  // 包装 markDirty：只要配好了云同步地址和口令，每次新增档案/笔记/备忘自动在后台静默同步
  if (typeof markDirty === 'function' && !markDirty._cloudWrapped) {
    const origMarkDirty = markDirty;
    window.markDirty = async function() {
      await origMarkDirty();
      scheduleAutoCloudSync();
    };
    window.markDirty._cloudWrapped = true;
  }
}

async function forceRefreshAppVersion() {
  showToast('正在清理旧缓存并拉取最新版 v22...');
  try {
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map(k => caches.delete(k)));
    }
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map(r => r.unregister()));
    }
  } catch (e) {}
  const base = location.origin + location.pathname;
  location.replace(`${base}?v=22&t=${Date.now()}`);
}

function askOnlyThisBook(bookId) {
  const b = state.books.find(x => x.id === bookId);
  if (!b) return showToast('未找到该典籍');
  state.settings.canwuBookIds = [bookId];
  state.settings.canwuStrictBooks = true;
  saveSettingsMeta();
  if (b.category && b.category !== '其他' && typeof getVisibleCategories === 'function' && getVisibleCategories().includes(b.category)) {
    state.canwuRoom = b.category;
  }
  switchMainTab('canwu');
  if (typeof refreshCanwuSourceBar === 'function') refreshCanwuSourceBar();
  showToast(`已锁定只查《${b.title.slice(0, 14)}》，直接输入问题即可`);
  setTimeout(() => {
    const inp = document.getElementById('chatInput');
    if (inp) inp.focus();
  }, 160);
}

function bindMainSwipeNavigation() {
  const shell = document.getElementById('appShell');
  if (!shell || shell._mainSwipeBound) return;
  shell._mainSwipeBound = true;
  const tabOrder = ['divine', 'canwu', 'study', 'library'];
  let sx = 0, sy = 0, ignore = false;
  shell.addEventListener('touchstart', e => {
    const t = e.target;
    ignore = Boolean(
      document.querySelector('.overlay-page.open, .sheet-backdrop.open, .side-drawer.open') ||
      t.closest('.cat-strip, .bz-h-strip, .prac-toc-strip, .canwu-quick-bar, input, textarea, select, .zen-ring, .compass-dial-wrap')
    );
    if (ignore || !e.touches || e.touches.length !== 1) return;
    sx = e.touches[0].clientX;
    sy = e.touches[0].clientY;
    if (sx <= 30) ignore = true; // 留给左边缘返回手势，绝不冲突
  }, { passive: true });
  shell.addEventListener('touchend', e => {
    if (ignore || !e.changedTouches || !e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - sx;
    const dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) < 76 || Math.abs(dx) < Math.abs(dy) * 1.7) return;
    if (state.mainTab === 'study') {
      if (dx < 0 && state.studySub === 'practice') { switchStudySub('gua64'); return; }
      if (dx > 0 && state.studySub === 'gua64') { switchStudySub('practice'); return; }
    }
    const idx = tabOrder.indexOf(state.mainTab);
    if (idx < 0) return;
    const nextIdx = dx < 0 ? idx + 1 : idx - 1;
    if (nextIdx >= 0 && nextIdx < tabOrder.length) switchMainTab(tabOrder[nextIdx]);
  }, { passive: true });
}

// iPhone 习惯：全站左边缘右滑返回 + 侧边栏左滑收起 + 底部抽屉顶部下拉收起
function closeTopmostOverlayBySwipe() {
  const openInReader = ['inReaderChartDrawer', 'inReaderAiDrawer', 'readerJumpModal'].find(id => document.getElementById(id)?.classList.contains('open'));
  if (openInReader) {
    if (openInReader === 'inReaderChartDrawer' && typeof closeInReaderChartDrawer === 'function') closeInReaderChartDrawer();
    else if (openInReader === 'inReaderAiDrawer' && typeof closeInReaderAiDrawer === 'function') closeInReaderAiDrawer();
    else if (typeof closeReaderJumpModal === 'function') closeReaderJumpModal();
    return true;
  }
  const openOverlays = Array.from(document.querySelectorAll('.overlay-page.open'));
  if (!openOverlays.length) return false;
  const top = openOverlays[openOverlays.length - 1];
  if (top.id === 'readerOverlay' && typeof closeReader === 'function') closeReader();
  else if (top.id === 'noteEditorOverlay' && typeof closeNoteEditor === 'function') closeNoteEditor();
  else if (top.id === 'ink3dOverlay' && typeof closeInk3DModal === 'function') closeInk3DModal();
  else closeOverlay(top.id);
  return true;
}

function bindGlobalSwipeBack() {
  if (document._edgeSwipeBackBound) return;
  document._edgeSwipeBackBound = true;
  let mode = '', sx = 0, sy = 0, activeSheetId = '';
  const pill = document.getElementById('edgeBackIndicator');
  const resetPill = () => {
    if (!pill) return;
    pill.style.opacity = '0';
    pill.style.transform = 'translate(-100%, -50%)';
    pill.classList.remove('ready');
  };

  document.addEventListener('touchstart', e => {
    mode = ''; activeSheetId = '';
    if (!e.touches || e.touches.length !== 1) return;
    const t = e.target;
    sx = e.touches[0].clientX;
    sy = e.touches[0].clientY;

    // 1. 左侧边抽屉打开时：支持向左滑收起
    if (document.getElementById('sideDrawer')?.classList.contains('open')) {
      mode = 'drawer';
      return;
    }
    // 2. 底部抽屉打开时：手指在抽屉顶部 72px 内支持下拉收起
    const openSheets = Array.from(document.querySelectorAll('.sheet-backdrop.open'));
    if (openSheets.length) {
      const topSheet = openSheets[openSheets.length - 1];
      const panel = topSheet.querySelector('.sheet-panel');
      if (panel && panel.scrollTop <= 2) {
        const rect = panel.getBoundingClientRect();
        if (sy >= rect.top && sy <= rect.top + 76) {
          mode = 'sheet';
          activeSheetId = topSheet.id;
        }
      }
      return;
    }
    // 3. 全屏浮层：开启设置且从左边缘起手时右滑返回（避让横向滚动条/滑块/左右翻页阅读器）
    if (state.settings.edgeSwipeBack === false) return;
    if (!document.querySelector('.overlay-page.open, .inreader-drawer-mask.open')) return;
    if (t.closest('.bz-h-strip, .cat-strip, .prac-toc-strip, input[type="range"], .compass-dial-wrap, #ink3dCanvas')) return;
    const readerOpen = document.getElementById('readerOverlay')?.classList.contains('open') && !document.querySelector('.inreader-drawer-mask.open');
    if (readerOpen) {
      const pm = state.settings.pageMode || 'scroll';
      if (pm !== 'scroll') return; // 左右平移/仿真卷页模式保留翻页手势，绝不误关书
      if (sx > 24) return;
    } else if (sx > 32) {
      return;
    }
    mode = 'edge-back';
  }, { passive: true });

  document.addEventListener('touchmove', e => {
    if (mode !== 'edge-back' || !e.touches || e.touches.length !== 1 || !pill) return;
    const dx = e.touches[0].clientX - sx;
    const dy = Math.abs(e.touches[0].clientY - sy);
    if (dx > 12 && dx > dy * 1.2) {
      const pct = Math.min(1, dx / 92);
      pill.style.opacity = String(Math.min(0.96, pct * 1.1));
      pill.style.transform = `translate(${Math.round(-100 + pct * 100)}%, -50%)`;
      pill.classList.toggle('ready', dx >= 68);
    } else {
      resetPill();
    }
  }, { passive: true });

  document.addEventListener('touchend', e => {
    resetPill();
    if (!mode || !e.changedTouches || !e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - sx;
    const dy = e.changedTouches[0].clientY - sy;
    if (mode === 'drawer' && dx < -58 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      closeSideDrawer();
    } else if (mode === 'sheet' && activeSheetId && dy > 72 && dy > Math.abs(dx) * 1.4) {
      closeSheet(activeSheetId);
    } else if (mode === 'edge-back' && dx >= 68 && dx > Math.abs(dy) * 1.5) {
      closeTopmostOverlayBySwipe();
    }
    mode = ''; activeSheetId = '';
  }, { passive: true });
  document.addEventListener('touchcancel', resetPill, { passive: true });
}
window.addEventListener('DOMContentLoaded', initApp);
