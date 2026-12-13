// ==================== 参悟 V11 · 沉浸书房、起点/微信读书级阅读器、书内AI伴读与古籍重排 (study.js) ====================
const COVER_PALETTES = [
  { bg: 'linear-gradient(155deg,#252C29,#151917)', slip: '#F5F0E6', ink: '#1E201E', tag: '松烟墨' },
  { bg: 'linear-gradient(155deg,#273C38,#14221F)', slip: '#F4F1E8', ink: '#1D2926', tag: '黛青' },
  { bg: 'linear-gradient(155deg,#46372A,#261D15)', slip: '#F7F1E3', ink: '#2B2118', tag: '赭石' },
  { bg: 'linear-gradient(155deg,#243244,#131C28)', slip: '#F3F2EC', ink: '#1B2533', tag: '藏蓝' },
  { bg: 'linear-gradient(155deg,#432E36,#24171C)', slip: '#F6EFEA', ink: '#2E1D23', tag: '绛紫' },
  { bg: 'linear-gradient(155deg,#333B30,#1C221A)', slip: '#F3F2E8', ink: '#22281F', tag: '竹青' }
];

// 严格章节标题正则：不再误把书里的【主卦】【变卦】【古例】【原注】当成章节切碎
const CHAPTER_HEADING_LINE_RE = /^\s*(?:第[零一二三四五六七八九十百千0-9]+[章节卷篇回节]|卷[之]?[零一二三四五六七八九十百千0-9]+|序言|自序|凡例|总论|總論|前言|后记|後記|目录|目錄|附录|附錄|(?:[一二三四五六七八九十]{1,3}[、.．]\s*[\u4e00-\u9fa5]{2,18})|(?:占[\u4e00-\u9fa5]{1,10}[章篇])|(?:[\u4e00-\u9fa5]{2,12}章第[零一二三四五六七八九十百千0-9]+))[^\n]{0,28}$/;

const HEX_BEAST_RE = /(青龙|青龍|朱雀|勾陈|勾陳|螣蛇|腾蛇|白虎|玄武)/;
const HEX_BAR_RE = /(?:[■▄▅▆▇█━─—▬―=]{2,}|[■▄▅━─—\-]{1,2}\s+[■▄▅━─—\-]{1,2}|--\s*--)/;
const HEX_YAO_TERM_RE = /(?:兄弟|子孙|子孫|妻财|妻財|官鬼|父母)[子丑寅卯辰巳午未申酉戌亥][金木水火土]/;

function isHexagramLine(line) {
  const s = String(line || '').trim();
  if (!s) return false;
  if (/^【(?:主卦|本卦|变卦|變卦|之卦|互卦|卦象|卦例)】$/.test(s)) return true;
  if (HEX_BAR_RE.test(s)) return true;
  if (HEX_YAO_TERM_RE.test(s) && s.length <= 42) return true;
  if (/^(青龙|青龍|朱雀|勾陈|勾陳|螣蛇|腾蛇|白虎|玄武)$/.test(s)) return true;
  if (HEX_BEAST_RE.test(s) && s.length <= 28 && (HEX_YAO_TERM_RE.test(s) || /[世应應伏飞飛○×]/.test(s))) return true;
  return false;
}

// 离线古籍高频繁简对照表（覆盖易学/六爻/八字经典常见字，零外部依赖）
const TRAD_CHARS = '刪陰陽兌離動靜變沖剋絕歲運氣數書經傳論驗決斷詳說雜義體發開關門宮龍雀陳蛇祿馬貴顯災禍醫訟產學業試仕遠歸來尋風穴盤羅針歷節時閏臘萬億無為與於從復進飛實虛偽難易強興勝敗順輕廣狹淺內剛晝濕濁純獨雙眾滿會應問對見長現話講記語詞讀寫點畫圖紙筆頁條節篇卷題錄註釋編譯選錄舉例證據圖表類種門派師徒學問答聽講練測算推演課局傳象辭傳繫說序雜卦爻詞應世財孫兄父鬼剋洩耗扶助救護沖合刑害破穿絕墓庫旺相休囚死絕胎養長沐冠臨帝衰病庫藏透會拱暗進退反伏遊歸魂魄飛伏神煞貴驛桃華將國劫亡德艷鸞喜魁罡輿孤寡堂館敗錯羅網辰元亨利貞吉兇悔吝無咎厲終始先後上下左右前後東西南北中春夏秋冬寒暖燥濕清濁剛柔動靜虛實真偽是非對錯成敗得失進退聚散離合興衰存亡安危禍福壽夭貧富貴賤榮辱喜怒哀樂憂思驚恐愛恨恩怨親友鄰里夫妻兒女父母兄弟姊妹君臣師友官民農工商賈財利祿位功名科舉考試仕途升遷調動辭職創業合夥投資買賣交易貨款債務官司訴訟爭執和解疾病醫藥傷災出行遠行歸期音信尋人失物盜賊田宅房屋墳塋風水氣象陰晴雨雪雷電風雲日月星辰歲時節氣';
const SIMP_CHARS = '删阴阳兑离动静变冲克绝岁运气数书经传论验决断详说杂义体发开关门宫龙雀陈蛇禄马贵显灾祸医讼产学业试仕远归来寻风穴盘罗针历节时闰腊万亿无为与于从复进飞实虚伪难易强兴胜败顺轻广狭浅内刚昼湿浊纯独双众满会应问对见长现话讲记语词读写点画图纸笔页条节篇卷题录注释编译选录举例证据图表类种门派师徒学问答听讲练测算推演课局传象辞传系说序杂卦爻词应世财孙兄父鬼克泄耗扶助救护冲合刑害破穿绝墓库旺相休囚死绝胎养长沐冠临帝衰病库藏透会拱暗进退反伏游归魂魄飞伏神煞贵驿桃华将国劫亡德艳鸾喜魁罡舆孤寡堂馆败错罗网辰元亨利贞吉凶悔吝无咎厉终始先后上下左右前后东西南北中春夏秋冬寒暖燥湿清浊刚柔动静虚实真伪是非对错成败得失进退聚散离合兴衰存亡安危祸福寿夭贫富贵贱荣辱喜怒哀乐忧思惊恐爱恨恩怨亲友邻里夫妻儿女父母兄弟姊妹君臣师友官民农工商贾财利禄位功名科举考试仕途升迁调动辞职创业合伙投资买卖交易货款债务官司诉讼争执和解疾病医药伤灾出行远行归期音信寻人失物盗贼田宅房屋坟茔风水气象阴晴雨雪雷电风云日月星辰岁时节气';
const TRAD_TO_SIMP_MAP = (() => {
  const m = {};
  const len = Math.min(TRAD_CHARS.length, SIMP_CHARS.length);
  for (let i = 0; i < len; i++) {
    if (TRAD_CHARS[i] !== SIMP_CHARS[i]) m[TRAD_CHARS[i]] = SIMP_CHARS[i];
  }
  Object.assign(m, { '鶴':'鹤','詮':'诠','淵':'渊','籤':'签','佔':'占','剋':'克','沖':'冲','儘':'尽','餘':'余','歷':'历','曆':'历','氣':'气','無':'无','為':'为','與':'与','於':'于','從':'从','來':'来','復':'复','後':'后','裏':'里','裡':'里','點':'点','當':'当','應':'应','變':'变','動':'动','靜':'静','發':'发','開':'开','關':'关','見':'见','問':'问','說':'说','話':'话','讀':'读','寫':'写','記':'记','證':'证','斷':'断','決':'决','驗':'验','論':'论','經':'经','書':'书','傳':'传','圖':'图','義':'义','體':'体','數':'数','歲':'岁','運':'运','時':'时','節':'节','萬':'万','財':'财','孫':'孙','貴':'贵','顯':'显','災':'灾','禍':'祸','醫':'医','訟':'讼','學':'学','業':'业','試':'试','遠':'远','歸':'归','尋':'寻','風':'风','盤':'盘','羅':'罗','針':'针','龍':'龙','陳':'陈','祿':'禄','馬':'马','實':'实','虛':'虚','偽':'伪','難':'难','強':'强','興':'兴','勝':'胜','順':'顺','輕':'轻','廣':'广','狹':'狭','淺':'浅','內':'内','剛':'刚','晝':'昼','濕':'湿','濁':'浊','純':'纯','獨':'独','雙':'双','眾':'众','滿':'满','會':'会','對':'对','長':'长','現':'现','講':'讲','語':'语','詞':'词','畫':'画','紙':'纸','筆':'笔','頁':'页','條':'条','題':'题','錄':'录','註':'注','釋':'释','編':'编','譯':'译','選':'选','舉':'举','據':'据','類':'类','種':'种','門':'门','師':'师','聽':'听','練':'练','測':'测','課':'课','辭':'辞','繫':'系','雜':'杂','陰':'阴','陽':'阳','兌':'兑','離':'离','刪':'删','絕':'绝','遊':'游','飛':'飞','進':'进','洩':'泄','護':'护','兇':'凶','終':'终','東':'东','愛':'爱','樂':'乐','驚':'惊','親':'亲','鄰':'邻','兒':'儿','買':'买','賣':'卖','貨':'货','債':'债','務':'务','爭':'争','執':'执','藥':'药','傷':'伤','盜':'盗','賊':'贼','墳':'坟','塋':'茔','雲':'云','電':'电','農':'农','賈':'贾','遷':'迁','創':'创','夥':'伙','資':'资','職':'职','辭':'辞','舉':'举','鐵':'铁','銀':'银','錢':'钱','銅':'铜','鐘':'钟','鏡':'镜','劍':'剑','寶':'宝','鑑':'鉴','鐵':'铁','鐵':'铁' });
  return m;
})();

function convertTradToSimp(text) {
  return String(text || '').replace(/[\u4e00-\u9fff]/g, ch => TRAD_TO_SIMP_MAP[ch] || ch);
}

const READER_TERM_RE = /(月破|暗动|日破|旬空|化进神|化退神|回头生|回头克|反吟|伏吟|伏神|飞神|随鬼入墓|游魂|归魂|三合|六冲|六合)/g;
function highlightReaderTermsHtml(rawText) {
  const txt = state.settings.readerSimp ? convertTradToSimp(rawText) : rawText;
  return escapeHtml(txt).replace(READER_TERM_RE, `<span class="term-hl" onclick="event.stopPropagation();openTagTip('$1')">$1</span>`);
}

function cleanBookText(raw) {
  const pre = String(raw || '')
    .replace(/\r\n/g, '\n')
    .replace(/\u3000+/g, ' ')
    .replace(/^\s*[-—–·\s]*\d{1,4}[-—–·\s]*$/gm, '')
    .replace(/^\s*第\s*[零一二三四五六七八九十百千0-9]+\s*页(?:\s*[/／共]\s*[零一二三四五六七八九十百千0-9]+\s*页?)?\s*$/gm, '')
    .replace(/^\s*Page\s*\d+(?:\s*(?:of|\/)\s*\d+)?\s*$/gim, '');
  const lines = pre.split('\n');
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    let cur = lines[i].trim();
    if (!cur) {
      if (out.length && out[out.length - 1] !== '') out.push('');
      continue;
    }
    // 六爻卦象行绝对保护：不和上下行粘连、不破坏阴爻中间空隙
    if (isHexagramLine(cur)) {
      cur = cur.replace(/[ \t]{3,}/g, '  ');
      out.push(cur);
      continue;
    }
    cur = cur.replace(/[ \t]{2,}/g, ' ');
    if (CHAPTER_HEADING_LINE_RE.test(cur)) {
      if (out.length && out[out.length - 1] !== '') out.push('');
      out.push(cur);
      out.push('');
    } else {
      cur = cur
        .replace(/([\u4e00-\u9fa5，。！？；：、（）《》])\s+([\u4e00-\u9fa5，。！？；：、（）《》])/g, '$1$2')
        .replace(/([\u4e00-\u9fa5，。！？；：、（）《》])\s+([\u4e00-\u9fa5，。！？；：、（）《》])/g, '$1$2');
      const prev = out.length ? out[out.length - 1] : '';
      if (prev && !isHexagramLine(prev) && !CHAPTER_HEADING_LINE_RE.test(prev) && !/[。！？；：”’）】]$/.test(prev) && /^[\u4e00-\u9fa5]/.test(cur)) {
        out[out.length - 1] = prev + cur;
      } else {
        out.push(cur);
      }
    }
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

function splitLongTextByParagraph(title, text, maxLen = 2800) {
  const clean = String(text || '').trim();
  if (clean.length < 10) return [];
  if (clean.length <= maxLen + 500) return [{ title, content: clean }];
  const paras = clean.split(/\n+/);
  const res = [];
  let buf = [], bufLen = 0, seg = 1;
  for (let i = 0; i < paras.length; i++) {
    const p = paras[i];
    const inHex = isHexagramLine(p);
    // 尽量不在六爻卦盘中间硬截断
    if (bufLen >= maxLen && !inHex && buf.length) {
      res.push({ title: `${title}（${seg++}）`, content: buf.join('\n').trim() });
      buf = []; bufLen = 0;
    }
    buf.push(p);
    bufLen += p.length + 1;
  }
  if (buf.length) {
    res.push({ title: res.length ? `${title}（${seg}）` : title, content: buf.join('\n').trim() });
  }
  return res;
}

function smartSplitTextToChapters(rawText, fallbackTitle = '正文') {
  const clean = cleanBookText(rawText);
  if (!clean) return [];
  const headingRe = /(?:^|\n)\s*((?:第[零一二三四五六七八九十百千0-9]+[章节卷篇回节]|卷[之]?[零一二三四五六七八九十百千0-9]+|序言|自序|凡例|总论|總論|前言|后记|後記|目录|目錄|附录|附錄|(?:[一二三四五六七八九十]{1,3}[、.．]\s*[\u4e00-\u9fa5]{2,18})|(?:占[\u4e00-\u9fa5]{1,10}[章篇])|(?:[\u4e00-\u9fa5]{2,12}章第[零一二三四五六七八九十百千0-9]+))[^\n]{0,28})(?=\n|$)/g;
  const hits = [];
  let m;
  while ((m = headingRe.exec(clean)) !== null) {
    const t = m[1].trim();
    if (t.length >= 2 && t.length <= 36 && !isHexagramLine(t)) {
      hits.push({ title: t, index: m.index, endIdx: m.index + m[0].length });
    }
  }
  // 过滤连续密集（间隔<30字）的疑似纯目录列表项，但保留真正正文末尾短章
  const validHits = [];
  for (let i = 0; i < hits.length; i++) {
    const isLast = i === hits.length - 1;
    const nextIdx = isLast ? clean.length : hits[i + 1].index;
    if (isLast || nextIdx - hits[i].index >= 30 || validHits.length === 0) validHits.push(hits[i]);
  }
  const parts = [];
  const pushChunked = (title, body) => {
    splitLongTextByParagraph(title, body, 2800).forEach(x => parts.push(x));
  };
  if (validHits.length >= 2) {
    if (validHits[0].index > 80) pushChunked('卷首 / 序言', clean.slice(0, validHits[0].index));
    for (let i = 0; i < validHits.length; i++) {
      const bodyStart = validHits[i].endIdx;
      const end = i + 1 < validHits.length ? validHits[i + 1].index : clean.length;
      pushChunked(validHits[i].title, clean.slice(bodyStart, end));
    }
  } else {
    splitLongTextByParagraph(fallbackTitle, clean, 2600).forEach((x, idx) => {
      parts.push({ title: parts.length || clean.length > 3000 ? `${fallbackTitle} · 第 ${idx + 1} 节` : x.title, content: x.content });
    });
  }
  return parts;
}

// 样式与书内浮层已全部静态内置于 index.html，此处保留空钩子以兼容调用
function ensureV11ReaderUI() {}

// ==================== 1. AI 私人书库（取消内置看书，专供上传管理与参悟 AI 精准查书） ====================
function toggleBookInAiSources(bookId) {
  const cur = Array.isArray(state.settings.canwuBookIds) ? [...state.settings.canwuBookIds] : [];
  const idx = cur.indexOf(bookId);
  if (idx >= 0) cur.splice(idx, 1);
  else cur.push(bookId);
  state.settings.canwuBookIds = cur;
  saveSettingsMeta();
  if (typeof refreshCanwuSourceBar === 'function') refreshCanwuSourceBar();
  renderLibraryView();
  showToast(idx >= 0 ? '已移出 AI 书源勾选' : '已加入 AI 书源勾选');
}

function renderLibraryView() {
  const wrap = document.getElementById('libraryScrollArea');
  if (!wrap) return;
  const filterCats = ['全部', ...getVisibleCategories(), '其他'];
  if (!filterCats.includes(state.libFilter)) state.libFilter = '全部';
  const allSorted = [...state.books].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  const filteredBooks = allSorted.filter(b => state.libFilter === '全部' || (b.category || '其他') === state.libFilter);
  const selectedIds = new Set(Array.isArray(state.settings.canwuBookIds) ? state.settings.canwuBookIds : []);
  const selectedCount = state.books.filter(b => selectedIds.has(b.id)).length;

  const nowGz = typeof getGanZhiForDate === 'function' ? getGanZhiForDate(new Date()) : null;
  const heroSubtitle = nowGz ? `${nowGz.yearGz}年 · ${nowGz.monthGz}月 · ${nowGz.dayGz}日（空${nowGz.xunkong}）` : '上传古籍 · 专供参悟 AI 精准检索';
  const inkHeroHtml = `
    <div class="ink-scroll-hero">
      <div class="ink-scroll-hero-bg"></div>
      <div class="ink-scroll-hero-content">
        <span class="ink-scroll-seal">AI 私人书库</span>
        <div style="font-family:'Songti SC',serif;font-size:17px;font-weight:700;letter-spacing:0.06em;margin-bottom:3px;">上传古籍 · 问啥查啥</div>
        <div style="font-size:12px;color:var(--text-2);letter-spacing:0.03em;">${escapeHtml(heroSubtitle)}</div>
      </div>
    </div>`;

  wrap.innerHTML = `
    ${inkHeroHtml}
    <div class="card" style="padding:13px 15px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
        <div>
          <div style="font-size:13.5px;font-weight:700;color:var(--text);">当前 AI 参考书源：${selectedCount ? `已勾选 ${selectedCount} 本` : (state.books.length ? '全部已上传书籍' : '尚未上传')}</div>
          <div style="font-size:12px;color:var(--text-3);margin-top:2px;">把书传进这里后，去「参悟」提问即可精准只从你选的书里找原话、做多书对比。</div>
        </div>
        <div style="display:flex;gap:6px;">
          <button class="pill-mini xs accent" onclick="switchMainTab('canwu')">去参悟提问 ›</button>
          <button class="pill-mini xs" onclick="openSheet('sheet-import')">+ 上传</button>
        </div>
      </div>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin:2px 0 6px;gap:8px;">
      <span style="font-family:'Songti SC',serif;font-size:16px;font-weight:700;">已入库典籍（${state.books.length}）</span>
      <span style="font-size:11.5px;color:var(--text-3);">轻点左侧勾选即可增减 AI 书源</span>
    </div>
    <div class="cat-strip" style="padding:0 0 12px;">
      ${filterCats.map(c => `<button class="cat-pill ${state.libFilter===c?'active':''}" onclick="state.libFilter='${c}';renderLibraryView()">${c}</button>`).join('')}
    </div>
    ${!filteredBooks.length ? `
      <div class="card empty-box">
        <p>书库目前还是空的<br/>上传你的 TXT / EPUB / 文字版 PDF 古籍后，参悟 AI 就能只按你的书来断卦、讲理、对比异同。</p>
        <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
          <button class="btn-primary" style="padding:11px 22px;" onclick="openSheet('sheet-import')">+ 上传我的第一本书</button>
        </div>
      </div>
    ` : filteredBooks.map(b => {
      const bookChs = state.chapters.filter(c => c.bookId === b.id);
      const totalCh = Math.max(1, bookChs.length || b.totalPages || 0);
      const textChars = bookChs.reduce((acc, c) => acc + ((c.content || '').length), 0);
      const charLabel = textChars >= 10000 ? `${(textChars / 10000).toFixed(1)} 万字` : `${textChars} 字`;
      const isChecked = selectedIds.has(b.id);
      return `<div class="card" style="padding:13px 14px;margin-bottom:10px;border-color:${isChecked ? 'var(--accent)' : 'var(--border)'};">
        <div style="display:flex;align-items:flex-start;gap:10px;">
          <button onclick="toggleBookInAiSources('${b.id}')" style="width:24px;height:24px;margin-top:2px;border-radius:7px;flex-shrink:0;border:1.5px solid ${isChecked ? 'var(--accent)' : 'var(--border)'};background:${isChecked ? 'var(--accent)' : 'transparent'};color:#fff;font-size:13px;font-weight:700;display:flex;align-items:center;justify-content:center;" title="勾选/取消 AI 书源">${isChecked ? '✓' : ''}</button>
          <div style="flex:1;min-width:0;">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <strong style="font-family:'Songti SC',serif;font-size:15.5px;color:var(--text);">${escapeHtml(b.title)}</strong>
              <span class="pill-mini xs">${escapeHtml(b.category || '其他')}</span>
              ${isChecked ? '<span class="pill-mini xs accent">AI 已选</span>' : ''}
            </div>
            <div style="font-size:12px;color:var(--text-3);margin-top:4px;">已索引 ${totalCh} 节 · ${charLabel}${b.hasPdf ? ' · 含原PDF' : ''}</div>
            <div style="display:flex;gap:6px;margin-top:9px;flex-wrap:wrap;">
              <button class="pill-mini xs accent" onclick="askOnlyThisBook('${b.id}')">只问此书 ›</button>
              <button class="pill-mini xs" onclick="toggleBookInAiSources('${b.id}')">${isChecked ? '取消勾选' : '加入多书对比'}</button>
              <button class="pill-mini xs" onclick="openBookEditSheet('${b.id}')">重整 / 管理</button>
            </div>
          </div>
        </div>
      </div>`;
    }).join('')}
  `;
}

function renderQuickTransSheet() {
  const sel = document.getElementById('quickTransBookSel');
  if (sel) {
    sel.innerHTML = `<option value="">通用术数理法</option>` +
      `<option value="《增删卜易》六爻流派" ${state.quickTransBook==='《增删卜易》六爻流派'?'selected':''}>按《增删卜易》</option>` +
      `<option value="《古筮真诠》六爻流派" ${state.quickTransBook==='《古筮真诠》六爻流派'?'selected':''}>按《古筮真诠》</option>` +
      `<option value="《滴天髓》八字流派" ${state.quickTransBook==='《滴天髓》八字流派'?'selected':''}>按《滴天髓》</option>` +
      state.books.map(b => `<option value="《${escapeHtml(b.title)}》(${b.category})" ${state.quickTransBook===`《${b.title}》(${b.category})`?'selected':''}>书架《${escapeHtml(b.title)}》</option>`).join('');
  }
  const ta = document.getElementById('quickTransArea'); if (ta) ta.value = state.quickTransInput || '';
  const outBox = document.getElementById('quickTransOutBox');
  if (outBox) {
    outBox.innerHTML = state.quickTransOut ? `
      <div style="padding:13px 14px;border-radius:15px;background:var(--bg);font-size:14.5px;line-height:1.82;">
        ${formatRichText(state.quickTransOut)}
        <div style="display:flex;gap:8px;margin-top:10px;">
          <button class="chip" onclick="closeSheet('sheet-quick-trans');saveQuickTransToNote()">存为笔记</button>
          <button class="chip accent" onclick="closeSheet('sheet-quick-trans');askCanwuQuickTrans()">继续追问参悟</button>
        </div>
      </div>` : '';
  }
}

async function runQuickTranslate() {
  if (!ensureApiKey()) return;
  const txt = (state.quickTransInput || '').trim();
  if (!txt) return showToast('请先粘贴需要翻译的古文');
  const btn = document.getElementById('quickTransBtn');
  if (btn) { btn.disabled = true; btn.textContent = '正在按术数理法精译...'; }
  const ctxHint = state.quickTransBook ? `请严格结合${state.quickTransBook}的体系与原意来翻译。` : '';
  try {
    const prompt = `你是精通传统术数的古籍白话精译专家。${ctxHint}
请把下面这段古文翻译成流畅易懂的现代白话文，必须遵守三条死规矩：
1. 专业术语绝不乱直译（如世爻、用神、月破、旬空、暗动、回头克、化进神、官鬼、十神、值符等必须原样保留），只把文言句式与深层逻辑翻成自然大白话。
2. 先输出【白话精译】，再在最后空一行输出【实战白话点破】（用 2 到 3 句大白话直接点透作者想教给读者的核心断法，绝不讲废话）。
3. 严禁使用星号符号。

原文：
${txt.slice(0, 3200)}`;
    const out = await callLLM([{ role: 'user', content: prompt }], { tier: 'flash' });
    state.quickTransOut = out.replace(/\*/g, '').trim();
    renderQuickTransSheet();
  } catch (e) { showToast('翻译失败：' + e.message); }
  finally { if (btn) { btn.disabled = false; btn.textContent = '立即精译成大白话'; } }
}
function saveQuickTransToNote() { createAndOpenNote({ title: '古文精译 · ' + state.quickTransInput.slice(0, 12), body: `【原文】\n${state.quickTransInput}\n\n${state.quickTransOut}` }); }
function askCanwuQuickTrans() { switchMainTab('canwu'); document.getElementById('chatInput').value = `刚译了这段古文，帮我再举个实战例子讲透：\n${state.quickTransInput.slice(0, 300)}`; sendCanwuMessage(); }

// ==================== 2. 多源找书（维基文库公版纯文字直搜 + Anna's Archive / 多备用镜像切换） ====================
function openAnnotationsVault() {
  const list = [];
  state.books.forEach(b => {
    const anns = b.annotations || {};
    Object.entries(anns).forEach(([pKey, text]) => {
      if (!text || !String(text).trim()) return;
      const pNum = parseInt(pKey.split('_')[0], 10) || 1;
      const ch = getReaderChapter(b.id, pNum);
      list.push({ bookId: b.id, bookTitle: b.title, cat: b.category || '其他', pNum, chTitle: ch?.title || `第 ${pNum} 章`, text: String(text).trim() });
    });
  });
  const cntEl = document.getElementById('annVaultCount');
  if (cntEl) cntEl.textContent = `${list.length} 条`;
  const body = document.getElementById('annVaultBody');
  if (body) {
    body.innerHTML = !list.length
      ? '<div class="empty-box" style="padding:24px 10px;"><p>你还没有在古籍里写过眉批。<br/>打开书房任意一本书，点选段落点「写眉批」，或在书内 AI 伴读里点「钉成眉批」，都会自动汇总到这里。</p></div>'
      : list.map(it => `
        <div class="card" style="padding:12px 14px;cursor:pointer;" onclick="closeSheet('sheet-annotations');openReader('${it.bookId}', ${it.pNum})">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;gap:6px;">
            <strong style="font-size:13.5px;color:var(--accent);">《${escapeHtml(it.bookTitle)}》· ${escapeHtml(it.chTitle)}</strong>
            <span class="pill-mini xs">第${it.pNum}章 ›</span>
          </div>
          <div style="font-size:14px;line-height:1.68;color:var(--text);">${escapeHtml(it.text)}</div>
        </div>
      `).join('');
  }
  openSheet('sheet-annotations');
}

const BOOK_MIRROR_PRESETS = [
  { name: "Anna's Archive (主站)", tpl: 'https://annas-archive.org/search?q={q}' },
  { name: "Anna's Archive (备用)", tpl: 'https://annas-archive.li/search?q={q}' },
  { name: '中国哲学书 (ctext)', tpl: 'https://ctext.org/searchbooks.pl?if=gb&searchu={q}' },
  { name: '书格善本 (Shuge)', tpl: 'https://www.shuge.org/?s={q}' },
  { name: 'GitHub 开源古籍', tpl: 'https://github.com/search?q={q}+古籍+txt&type=repositories' },
  { name: 'Z-Lib 登录入口', tpl: 'https://singlelogin.re/s/{q}' },
  { name: '鸠摩搜书', tpl: 'https://www.jiumodiary.com/' }
];

function renderMirrorPresetBar() {
  const extInp = document.getElementById('extBookQuery');
  if (!extInp) return;
  let curTpl = (state.settings.extBookUrl || BOOK_MIRROR_PRESETS[0].tpl).trim();
  if (curTpl.includes('z-lib.gs')) {
    curTpl = BOOK_MIRROR_PRESETS[0].tpl;
    state.settings.extBookUrl = curTpl;
    saveSettingsMeta();
  }
  let bar = document.getElementById('mirrorPresetBar');
  if (!bar) {
    extInp.parentElement.insertAdjacentHTML('afterend', `<div id="mirrorPresetBar" style="margin-top:8px;"></div>`);
    bar = document.getElementById('mirrorPresetBar');
  }
  bar.innerHTML = `
    <div style="font-size:11.5px;color:var(--text-3);margin-bottom:6px;">点下方快速切换书源并直达搜索（推荐优先找 EPUB / TXT 或纯文古籍站）：</div>
    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
      ${BOOK_MIRROR_PRESETS.map((m, idx) => `<button class="chip ${curTpl===m.tpl?'accent':''}" style="font-size:12px;padding:5px 9px;" onclick="pickExternalBookMirror(${idx})">${m.name}</button>`).join('')}
    </div>
    <button class="btn-secondary" style="width:100%;font-size:13px;padding:9px;" onclick="closeSheet('sheet-online-books');openSheet('sheet-import')">已有书稿/下载完电子书？直接导入或粘贴入架 ›</button>
  `;
}

function openOnlineBookSheet() {
  openSheet('sheet-online-books');
  renderMirrorPresetBar();
}
function pickExternalBookMirror(idx) {
  const m = BOOK_MIRROR_PRESETS[idx]; if (!m) return;
  state.settings.extBookUrl = m.tpl;
  saveSettingsMeta();
  renderMirrorPresetBar();
  showToast(`已切换书源：${m.name}`);
  launchExternalBookSite();
}

function guessCategoryFromTitle(title) {
  if (/卜易|卜筮|易林|火珠林|黄金策|六爻|野鹤|古筮/.test(title)) return '六爻';
  if (/子平|滴天髓|穷通|三命|渊海|八字|命理|神峰/.test(title)) return '八字';
  if (/奇门|遁甲|烟波钓叟/.test(title)) return '奇门';
  if (/梅花|皇极/.test(title)) return '梅花';
  if (/六壬|毕法/.test(title)) return '六壬';
  if (/紫微|斗数/.test(title)) return '紫微';
  if (/葬书|青囊|阳宅|玄空|地理|风水|撼龙/.test(title)) return '风水';
  return '其他';
}

async function searchWikisourceBooks() {
  const q = (document.getElementById('onlineBookQuery')?.value || '').trim();
  if (!q) return showToast('请输入想找的古籍书名');
  const btn = document.getElementById('wikiSearchBtn'), box = document.getElementById('wikiSearchResults');
  btn.disabled = true; btn.textContent = '搜索中';
  box.innerHTML = '<div style="font-size:13px;color:var(--text-3);padding:10px 0;text-align:center;">正在检索中文维基文库公版纯文字古籍...</div>';
  try {
    const url = `https://zh.wikisource.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&srlimit=12&format=json&origin=*`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error('网络不通');
    const data = await resp.json();
    const list = data?.query?.search || [];
    if (!list.length) {
      box.innerHTML = '<div style="font-size:13px;color:var(--text-3);padding:10px 0;text-align:center;">公版库未搜到该书，请改用下方「Anna\'s Archive」搜索现代电子书。</div>';
      return;
    }
    box.innerHTML = list.map(it => {
      const snip = (it.snippet || '').replace(/<[^>]+>/g, '').slice(0, 68);
      return `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:9px 2px;border-bottom:1px solid var(--border);">
        <div style="flex:1;min-width:0;">
          <div style="font-size:14px;font-weight:600;color:var(--text);">${escapeHtml(it.title)}</div>
          <div style="font-size:11.5px;color:var(--text-3);margin-top:2px;">${escapeHtml(snip)}...</div>
        </div>
        <button class="pill-mini xs accent" onclick="importWikisourceBook('${escapeHtml(it.title).replace(/'/g,"\\'")}', this)">一键入架</button>
      </div>`;
    }).join('');
  } catch (e) {
    box.innerHTML = `<div style="font-size:13px;color:var(--seal);padding:10px 0;">在线检索失败（请检查网络或代理）：${escapeHtml(e.message)}</div>`;
  } finally { btn.disabled = false; btn.textContent = '搜索'; }
}

async function fetchWikiPlainText(pageTitle) {
  const u = `https://zh.wikisource.org/w/api.php?action=query&prop=extracts&explaintext=1&titles=${encodeURIComponent(pageTitle)}&format=json&origin=*`;
  const r = await fetch(u); const d = await r.json();
  const pages = d?.query?.pages || {};
  const first = Object.values(pages)[0];
  return cleanBookText(first?.extract || '');
}

async function importWikisourceBook(pageTitle, btnEl) {
  if (btnEl) { btnEl.disabled = true; btnEl.textContent = '拉取中...'; }
  try {
    const subUrl = `https://zh.wikisource.org/w/api.php?action=query&list=prefixsearch&pssearch=${encodeURIComponent(pageTitle + '/')}&pslimit=40&format=json&origin=*`;
    const subResp = await fetch(subUrl);
    const subData = await subResp.json();
    const subPages = (subData?.query?.prefixsearch || []).map(x => x.title);

    const chaptersData = [];
    const mainTxt = await fetchWikiPlainText(pageTitle);
    if (mainTxt.length > 120) chaptersData.push({ title: pageTitle, content: mainTxt });

    if (subPages.length > 0) {
      showToast(`发现 ${subPages.length} 个子卷，正在拉取纯文字...`);
      for (let i = 0; i < Math.min(subPages.length, 35); i++) {
        const st = subPages[i];
        const txt = await fetchWikiPlainText(st);
        if (txt.length > 40) chaptersData.push({ title: st.replace(pageTitle + '/', '') || st, content: txt });
      }
    }
    if (!chaptersData.length) throw new Error('该条目暂无正文内容，可尝试搜索其子卷名');

    const finalParts = [];
    chaptersData.forEach(cd => {
      if (cd.content.length <= 2400) finalParts.push(cd);
      else {
        let seg = 1;
        for (let i = 0; i < cd.content.length; i += 2000) {
          finalParts.push({ title: `${cd.title}（${seg++}）`, content: cd.content.slice(i, i + 2000).trim() });
        }
      }
    });

    const bookId = uid('bk'), cat = guessCategoryFromTitle(pageTitle);
    const book = {
      id: bookId, title: pageTitle, category: cat, hasPdf: false,
      totalPages: finalParts.length, lastPageNum: 1, lastScrollOffset: 0,
      toc: finalParts.map((p, i) => ({ title: p.title, pageNum: i + 1 })),
      bookmarks: [], annotations: {}, coverIdx: state.books.length % COVER_PALETTES.length,
      createdAt: Date.now(), lastReadAt: 0
    };
    await dbPut('books', book); state.books.push(book);
    for (let i = 0; i < finalParts.length; i++) {
      const ch = { id: uid('ch'), bookId, idx: i, pageNum: i + 1, title: finalParts[i].title, content: finalParts[i].content, modernText: '', insightText: '' };
      await dbPut('chapters', ch); state.chapters.push(ch);
    }
    await markDirty();
    closeSheet('sheet-online-books');
    renderLibraryView();
    showToast(`《${pageTitle}》纯文字已入架（共 ${finalParts.length} 节）`);
  } catch (e) {
    showToast('导入失败：' + e.message);
    if (btnEl) { btnEl.disabled = false; btnEl.textContent = '重试入架'; }
  }
}

function launchExternalBookSite() {
  const q = (document.getElementById('extBookQuery')?.value || '').trim();
  let tpl = (state.settings.extBookUrl || BOOK_MIRROR_PRESETS[0].tpl).trim();
  if (tpl.includes('z-lib.gs')) tpl = BOOK_MIRROR_PRESETS[0].tpl;
  const url = tpl.includes('{q}') ? tpl.replace('{q}', encodeURIComponent(q)) : tpl;
  window.open(url, '_blank');
  showToast('已跳转外部书站，建议优先下 EPUB 或 TXT 格式');
}

// ==================== 3. 本地导入（PDF 自动转纯文字重分章节 + 已有 PDF 一键重整省内存 + EPUB + TXT） ====================
function openBookEditSheet(id) {
  const b = state.books.find(x => x.id === id); if (!b) return;
  document.getElementById('bookEditPanel').innerHTML = `
    <div class="sheet-handle"></div>
    <h3 style="margin:0 0 12px;font-size:17px;">管理典籍</h3>
    <div class="form-field"><label class="form-label">书名</label><input type="text" id="editBookName" class="form-input" value="${escapeHtml(b.title)}" /></div>
    <div class="form-field"><label class="form-label">门类</label><select id="editBookCat" class="form-select">${BOOK_CATEGORIES.map(c => `<option ${b.category===c?'selected':''}>${c}</option>`).join('')}</select></div>
    <button class="btn-secondary" style="width:100%;margin-bottom:10px;color:var(--accent);font-weight:600;" onclick="reorganizeBookToCleanChapters('${b.id}')">重整为纯文字章节（修乱章 + 释放PDF大内存）</button>
    <div style="display:flex;gap:8px;">
      <button class="btn-primary" style="flex:1;" onclick="saveBookEdit('${b.id}')">保存</button>
      <button class="btn-secondary" style="color:var(--seal);" onclick="deleteBookConfirm('${b.id}')">删除</button>
    </div>
  `;
  openSheet('sheet-book-edit');
}
async function saveBookEdit(id) { const b = state.books.find(x => x.id === id); if (!b) return; b.title = document.getElementById('editBookName').value.trim() || b.title; b.category = document.getElementById('editBookCat').value; await dbPut('books', b); await markDirty(); closeSheet('sheet-book-edit'); renderLibraryView(); showToast('已保存'); }
async function deleteBookConfirm(id) { const b = state.books.find(x => x.id === id); if (!b || !confirm(`删除《${b.title}》？`)) return; await dbDel('books', id); await dbDel('pdfBlobs', id); for (const c of state.chapters.filter(c => c.bookId === id)) await dbDel('chapters', c.id); state.books = state.books.filter(x => x.id !== id); state.chapters = state.chapters.filter(c => c.bookId !== id); await markDirty(); closeSheet('sheet-book-edit'); renderLibraryView(); }

async function cleanCurrentBookFormatting() {
  const book = state.books.find(b => b.id === state.reader.bookId);
  if (!book) return showToast('请先打开一本书');
  const chs = state.chapters.filter(c => c.bookId === book.id);
  if (!chs.length) return showToast('本书暂无可清理的正文章节');
  let changed = 0;
  for (const ch of chs) {
    if (!ch.content || !ch.content.trim()) continue;
    const cleaned = cleanBookText(ch.content);
    const cleanedTitle = (ch.title || '').replace(/\s+/g, ' ').trim();
    if (cleaned !== ch.content || cleanedTitle !== ch.title) {
      ch.content = cleaned;
      if (cleanedTitle) ch.title = cleanedTitle;
      await dbPut('chapters', ch);
      changed++;
    }
  }
  if (Array.isArray(book.toc) && book.toc.length) {
    book.toc = book.toc.map(t => ({ ...t, title: (t.title || '').replace(/\s+/g, ' ').trim() }));
    await dbPut('books', book);
  }
  if (changed > 0) await markDirty();
  closeSheet('sheet-typo');
  await renderReaderPage(0, 0);
  showToast(changed > 0 ? `已清理《${book.title}》共 ${changed} 章杂乱空格与页码` : `《${book.title}》排版已很干净`);
}

async function reorganizeCurrentBookQuick() {
  if (!state.reader.bookId) return showToast('请先打开一本书');
  await reorganizeBookToCleanChapters(state.reader.bookId, true);
}

async function reorganizeBookToCleanChapters(bookId, fromReader = false) {
  const b = state.books.find(x => x.id === bookId); if (!b) return;
  const oldChs = state.chapters.filter(c => c.bookId === bookId).sort((a, c) => (a.pageNum || a.idx) - (c.pageNum || c.idx));
  // 还原被旧版误拆的【主卦】【变卦】等非真章标题，拼回完整文本再按真章重排
  const mergedText = oldChs.map(c => {
    const t = (c.title || '').trim();
    const body = (c.content || '').trim();
    if (!body) return '';
    if (/^【[^】]{1,18}】$/.test(t)) return `${t}\n${body}`;
    if (CHAPTER_HEADING_LINE_RE.test(t) && !body.startsWith(t)) return `${t}\n${body}`;
    return body;
  }).filter(Boolean).join('\n\n');
  if (mergedText.length < 100) return showToast('该书疑似纯图片扫描 PDF，无法直接转纯文字章节');
  const parts = smartSplitTextToChapters(mergedText, b.title);
  if (!parts.length) return showToast('整理失败：未提取到足够正文');
  if (!confirm(`已智能合并重排出 ${parts.length} 个规整章节（原 ${oldChs.length} 节），同时可释放原始 PDF 占用空间。确认替换？`)) return;
  for (const oc of oldChs) await dbDel('chapters', oc.id);
  state.chapters = state.chapters.filter(c => c.bookId !== bookId);
  await dbDel('pdfBlobs', bookId);
  b.hasPdf = false;
  b.totalPages = parts.length;
  b.lastPageNum = 1;
  b.lastScrollOffset = 0;
  b.toc = parts.map((p, i) => ({ title: p.title, pageNum: i + 1 }));
  await dbPut('books', b);
  for (let i = 0; i < parts.length; i++) {
    const ch = { id: uid('ch'), bookId, idx: i, pageNum: i + 1, title: parts[i].title, content: parts[i].content, modernText: '', insightText: '' };
    await dbPut('chapters', ch);
    state.chapters.push(ch);
  }
  await markDirty();
  closeSheet('sheet-book-edit');
  if (fromReader && state.reader.bookId === bookId) {
    state.reader.totalPages = parts.length;
    state.reader.pageNum = 1;
    state.reader.pdfMode = false;
    state.reader.pdfDoc = null;
    await renderReaderPage(0, 0);
  } else {
    renderLibraryView();
  }
  showToast(`已重整为 ${parts.length} 个规整章节`);
}

function loadPdfJs() {
  if (window.pdfjsLib) return Promise.resolve();
  const mirrors = [
    ['https://cdn.staticfile.net/pdf.js/3.11.174/pdf.min.js', 'https://cdn.staticfile.net/pdf.js/3.11.174/pdf.worker.min.js'],
    ['https://lib.baomitu.com/pdf.js/3.11.174/pdf.min.js', 'https://lib.baomitu.com/pdf.js/3.11.174/pdf.worker.min.js'],
    ['https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js', 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js'],
    ['https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.min.js', 'https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js'],
    ['https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js']
  ];
  return new Promise((resolve, reject) => {
    let idx = 0;
    const tryNext = () => {
      if (window.pdfjsLib) return resolve();
      if (idx >= mirrors.length) return reject(new Error('PDF 渲染组件多线路加载均超时，请检查手机网络'));
      const [jsUrl, workerUrl] = mirrors[idx++];
      const s = document.createElement('script');
      s.src = jsUrl;
      let done = false;
      const timer = setTimeout(() => { if (!done) { done = true; s.remove(); tryNext(); } }, 7500);
      s.onload = () => {
        if (done) return;
        done = true; clearTimeout(timer);
        if (window.pdfjsLib) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;
          resolve();
        } else tryNext();
      };
      s.onerror = () => {
        if (done) return;
        done = true; clearTimeout(timer); s.remove(); tryNext();
      };
      document.head.appendChild(s);
    };
    tryNext();
  });
}

function loadJsZip() {
  if (window.JSZip) return Promise.resolve();
  const urls = [
    'https://cdn.staticfile.net/jszip/3.10.1/jszip.min.js',
    'https://lib.baomitu.com/jszip/3.10.1/jszip.min.js',
    'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',
    'https://unpkg.com/jszip@3.10.1/dist/jszip.min.js'
  ];
  if (typeof loadExternalScriptFallback === 'function') return loadExternalScriptFallback(urls, () => Boolean(window.JSZip), 7500);
  return new Promise((resolve, reject) => {
    const s = document.createElement('script'); s.src = urls[0]; s.onload = resolve; s.onerror = reject; document.head.appendChild(s);
  });
}

// 真实 Y/X 坐标按行还原 PDF 文本，保留六爻表格列宽与换行，绝不碾碎成一团
async function extractPdfPageTextByCoords(page) {
  const tc = await page.getTextContent();
  const rows = [];
  for (const it of (tc.items || [])) {
    const str = String(it.str || '');
    if (!str.trim()) continue;
    const x = it.transform ? it.transform[4] : 0;
    const y = it.transform ? it.transform[5] : 0;
    const w = it.width || (str.length * 8);
    const h = Math.abs(it.transform ? it.transform[0] : 12) || 12;
    let row = rows.find(r => Math.abs(r.y - y) <= Math.max(3.5, h * 0.42));
    if (!row) { row = { y, items: [] }; rows.push(row); }
    row.items.push({ x, w, h, str });
  }
  rows.sort((a, b) => b.y - a.y);
  const lines = rows.map(row => {
    row.items.sort((a, b) => a.x - b.x);
    let line = '';
    for (let i = 0; i < row.items.length; i++) {
      const cur = row.items[i];
      if (i > 0) {
        const prev = row.items[i - 1];
        const gap = cur.x - (prev.x + prev.w);
        if (gap > Math.max(6, cur.h * 0.75)) line += '  ';
        else if (gap > 2 && /[A-Za-z0-9■━]/.test(prev.str.slice(-1) + cur.str[0])) line += ' ';
      }
      line += cur.str;
    }
    return line.trim();
  }).filter(Boolean);
  return cleanBookText(lines.join('\n'));
}

async function readTextFileSmart(file) {
  const buf = await file.arrayBuffer();
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buf);
  } catch (e) {
    try { return new TextDecoder('gb18030').decode(buf); }
    catch (e2) { return new TextDecoder('utf-8').decode(buf); }
  }
}

async function importEpubFile(file, title, cat) {
  showToast('正在加载 EPUB 解析库并读取目录...');
  await loadJsZip();
  const zip = await window.JSZip.loadAsync(await file.arrayBuffer());
  let opfPath = '';
  const containerFile = zip.file('META-INF/container.xml');
  if (containerFile) {
    const cXml = await containerFile.async('string');
    opfPath = cXml.match(/full-path=["']([^"']+)["']/)?.[1] || '';
  }
  const baseDir = opfPath.includes('/') ? opfPath.slice(0, opfPath.lastIndexOf('/') + 1) : '';
  let spineFiles = [];
  const tocTitleMap = {};
  if (opfPath && zip.file(opfPath)) {
    const opfStr = await zip.file(opfPath).async('string');
    const doc = new DOMParser().parseFromString(opfStr, 'application/xml');
    const manifest = {};
    let ncxHref = '', navHref = '';
    doc.querySelectorAll('manifest item').forEach(it => {
      const id = it.getAttribute('id'), href = it.getAttribute('href'), mt = it.getAttribute('media-type') || '', props = it.getAttribute('properties') || '';
      manifest[id] = href;
      if (mt.includes('dtbncx') || /\.ncx$/i.test(href || '')) ncxHref = href;
      if (props.includes('nav')) navHref = href;
    });
    // 优先读取真实目录标题（NCX / NAV），告别无名乱章节
    if (ncxHref) {
      const ncxF = zip.file(decodeURIComponent(baseDir + ncxHref).replace(/^\/+/, ''));
      if (ncxF) {
        const ncxDoc = new DOMParser().parseFromString(await ncxF.async('string'), 'application/xml');
        ncxDoc.querySelectorAll('navPoint').forEach(np => {
          const lbl = (np.querySelector('navLabel text')?.textContent || '').trim();
          const src = (np.querySelector('content')?.getAttribute('src') || '').split('#')[0];
          if (lbl && src) {
            const full = decodeURIComponent(baseDir + src).replace(/^\/+/, '');
            if (!tocTitleMap[full]) tocTitleMap[full] = lbl;
          }
        });
      }
    }
    if (navHref) {
      const navF = zip.file(decodeURIComponent(baseDir + navHref).replace(/^\/+/, ''));
      if (navF) {
        const navDoc = new DOMParser().parseFromString(await navF.async('string'), 'text/html');
        navDoc.querySelectorAll('nav a[href]').forEach(a => {
          const lbl = (a.textContent || '').trim();
          const src = (a.getAttribute('href') || '').split('#')[0];
          if (lbl && src) {
            const full = decodeURIComponent(baseDir + src).replace(/^\/+/, '');
            if (!tocTitleMap[full]) tocTitleMap[full] = lbl;
          }
        });
      }
    }
    doc.querySelectorAll('spine itemref').forEach(ref => {
      const href = manifest[ref.getAttribute('idref')];
      if (href) spineFiles.push(decodeURIComponent(baseDir + href).replace(/^\/+/, ''));
    });
  }
  if (!spineFiles.length) {
    spineFiles = Object.keys(zip.files).filter(k => /\.(x?html?|htm)$/i.test(k) && !/toc|nav/i.test(k)).sort();
  }
  const parts = [];
  for (const path of spineFiles) {
    const zf = zip.file(path) || zip.file(decodeURIComponent(path));
    if (!zf) continue;
    const htmlStr = await zf.async('string');
    const doc = new DOMParser().parseFromString(htmlStr, 'text/html');
    doc.querySelectorAll('script,style').forEach(el => el.remove());
    // 保留块级换行，避免 EPUB 表格/六爻行粘成一行
    doc.querySelectorAll('p,div,tr,br,h1,h2,h3,h4,li').forEach(el => {
      if (el.tagName === 'BR') el.replaceWith('\n');
      else el.append('\n');
    });
    const heading = (tocTitleMap[path] || doc.querySelector('h1,h2,h3')?.textContent || '').replace(/\s+/g, ' ').trim();
    const rawTxt = (doc.body?.textContent || '').trim();
    const clean = cleanBookText(rawTxt);
    if (clean.length < 20) continue;
    splitLongTextByParagraph(heading || `第 ${parts.length + 1} 章`, clean, 2800).forEach(x => parts.push(x));
  }
  if (!parts.length) throw new Error('未能从该 EPUB 中提取到正文');
  const bookId = uid('bk');
  const book = {
    id: bookId, title, category: cat, hasPdf: false, totalPages: parts.length, lastPageNum: 1, lastScrollOffset: 0,
    toc: parts.map((p, i) => ({ title: p.title, pageNum: i + 1 })), bookmarks: [], annotations: {},
    coverIdx: state.books.length % COVER_PALETTES.length, createdAt: Date.now(), lastReadAt: 0
  };
  await dbPut('books', book); state.books.push(book);
  for (let i = 0; i < parts.length; i++) {
    const ch = { id: uid('ch'), bookId, idx: i, pageNum: i + 1, title: parts[i].title, content: parts[i].content, modernText: '', insightText: '' };
    await dbPut('chapters', ch); state.chapters.push(ch);
  }
  await markDirty(); closeSheet('sheet-import'); renderLibraryView();
  showToast(`EPUB《${title}》已入架（${parts.length} 章）`);
}

async function handleBookFileSelect(e) {
  const file = e.target.files[0]; if (!file) return;
  const title = file.name.replace(/\.(epub|pdf|txt|md)$/i, ''), cat = document.getElementById('importCatSelect')?.value || state.category;
  try {
    if (/\.epub$/i.test(file.name)) {
      await importEpubFile(file, title, cat);
    } else if (/\.pdf$/i.test(file.name)) {
      showToast('正在解析 PDF 并按坐标还原行与六爻盘...');
      await loadPdfJs();
      const buf = await file.arrayBuffer(), pdf = await window.pdfjsLib.getDocument({ data: buf.slice(0) }).promise, bookId = uid('bk');
      let coverDataUrl = '';
      try {
        const p1 = await pdf.getPage(1), vp1 = p1.getViewport({ scale: 0.45 });
        const cv = document.createElement('canvas'); cv.width = Math.min(220, vp1.width); cv.height = Math.round(cv.width * vp1.height / vp1.width);
        await p1.render({ canvasContext: cv.getContext('2d'), viewport: p1.getViewport({ scale: cv.width / p1.getViewport({ scale: 1 }).width }) }).promise;
        coverDataUrl = cv.toDataURL('image/jpeg', 0.6);
      } catch (e2) {}

      const pageTexts = [];
      let textPageCount = 0;
      const limitP = Math.min(pdf.numPages, 600);
      for (let p = 1; p <= limitP; p++) {
        const page = await pdf.getPage(p);
        const cleaned = await extractPdfPageTextByCoords(page);
        if (cleaned.length > 20) textPageCount++;
        pageTexts.push(cleaned);
      }

      if (textPageCount >= Math.min(3, limitP)) {
        const merged = pageTexts.filter(Boolean).join('\n\n');
        const parts = smartSplitTextToChapters(merged, title);
        const book = {
          id: bookId, title, category: cat, hasPdf: false, coverDataUrl,
          totalPages: parts.length, lastPageNum: 1, lastScrollOffset: 0,
          toc: parts.map((p, i) => ({ title: p.title, pageNum: i + 1 })),
          bookmarks: [], annotations: {}, coverIdx: state.books.length % COVER_PALETTES.length,
          createdAt: Date.now(), lastReadAt: 0
        };
        await dbPut('books', book); state.books.push(book);
        for (let i = 0; i < parts.length; i++) {
          const ch = { id: uid('ch'), bookId, idx: i, pageNum: i + 1, title: parts[i].title, content: parts[i].content, modernText: '', insightText: '' };
          await dbPut('chapters', ch); state.chapters.push(ch);
        }
        await markDirty(); closeSheet('sheet-import'); renderLibraryView();
        showToast(`《${title}》已自动转为 ${parts.length} 章规整纯文字版`);
      } else {
        await dbPut('pdfBlobs', { id: bookId, data: buf });
        const book = { id: bookId, title, category: cat, hasPdf: true, coverDataUrl, totalPages: pdf.numPages, lastPageNum: 1, lastScrollOffset: 0, toc: [], bookmarks: [], annotations: {}, coverIdx: state.books.length % COVER_PALETTES.length, createdAt: Date.now(), lastReadAt: 0 };
        await dbPut('books', book); state.books.push(book);
        for (let p = 1; p <= limitP; p++) {
          const ch = { id: uid('ch'), bookId, idx: p - 1, pageNum: p, title: `第 ${p} 页`, content: pageTexts[p - 1] || '', modernText: '', insightText: '' };
          await dbPut('chapters', ch); state.chapters.push(ch);
        }
        await markDirty(); closeSheet('sheet-import'); renderLibraryView();
        showToast(`《${title}》为扫描版 PDF，打开默认直接看高清原图`);
      }
    } else {
      await importPlainTextBook(title, await readTextFileSmart(file), cat);
    }
  } catch (err) { showToast('导入失败：' + err.message); }
  e.target.value = '';
}

async function importPlainTextBook(title, rawText, cat) {
  const parts = smartSplitTextToChapters(rawText, title || '自录典籍');
  const bookId = uid('bk');
  const book = { id: bookId, title: title || '自录典籍', category: cat || state.category, hasPdf: false, totalPages: parts.length, lastPageNum: 1, lastScrollOffset: 0, toc: parts.map((p, i) => ({ title: p.title, pageNum: i + 1 })), bookmarks: [], annotations: {}, coverIdx: state.books.length % COVER_PALETTES.length, createdAt: Date.now(), lastReadAt: 0 };
  await dbPut('books', book); state.books.push(book);
  for (let i = 0; i < parts.length; i++) { const ch = { id: uid('ch'), bookId, idx: i, pageNum: i + 1, title: parts[i].title, content: parts[i].content, modernText: '', insightText: '' }; await dbPut('chapters', ch); state.chapters.push(ch); }
  await markDirty(); closeSheet('sheet-import'); renderLibraryView(); showToast(`已导入《${book.title}》（${parts.length} 章）`);
}
async function importPastedBook() { const t = document.getElementById('pasteBookTitle').value.trim(), c = document.getElementById('pasteBookContent').value.trim(), cat = document.getElementById('importCatSelect')?.value || state.category; if (!c) return showToast('请粘贴内容'); await importPlainTextBook(t || '自录典籍', c, cat); document.getElementById('pasteBookTitle').value = ''; document.getElementById('pasteBookContent').value = ''; }

// ==================== 4. 苹果级沉浸水墨阅读器（默认纯净全屏 + 双向无缝连滑 + 书内方正卦盘 + 逐段精准白话） ====================
let readerTouchStartX = 0, readerTouchStartY = 0, readerTouchStartScrollTop = 0, readerGesturesBound = false, readerScrollSaveTimer = null, readerLastScrollTop = 0;

function setReaderBarsHidden(hidden) {
  state.reader.barsHidden = Boolean(hidden);
  state.reader.pdfFull = Boolean(hidden);
  document.getElementById('readerOverlay')?.classList.toggle('bars-hidden', Boolean(hidden));
}

function openReaderMoreMenu() {
  const book = state.books.find(b => b.id === state.reader.bookId);
  const isPdfBook = Boolean(book?.hasPdf);
  const ocrBtn = document.getElementById('moreOcrBtn');
  const pdfBtn = document.getElementById('morePdfToggleBtn');
  const batchBtn = document.getElementById('moreBatchTransBtn');
  const retransBtn = document.getElementById('moreRetransBtn');
  if (ocrBtn) ocrBtn.style.display = (isPdfBook && typeof hasVisionConfig === 'function' && hasVisionConfig()) ? 'flex' : 'none';
  if (pdfBtn) {
    pdfBtn.style.display = isPdfBook ? 'flex' : 'none';
    pdfBtn.textContent = state.reader.pdfMode ? '📄 切为纯文字模式' : '📄 恢复纯净原图';
  }
  if (batchBtn) batchBtn.style.display = isPdfBook && state.reader.pdfMode ? 'none' : 'flex';
  if (retransBtn) retransBtn.style.display = isPdfBook && state.reader.pdfMode ? 'none' : 'flex';
  const pmBtn = document.getElementById('morePickModeBtn');
  if (pmBtn) {
    pmBtn.textContent = state.reader.pickMode ? '✓ 退出多段点选' : '✎ 多段点选/写眉批';
    pmBtn.classList.toggle('accent', Boolean(state.reader.pickMode));
  }
  openSheet('sheet-reader-more');
}

function toggleReaderPickMode() {
  state.reader.pickMode = !state.reader.pickMode;
  if (!state.reader.pickMode) clearReaderSelectionState();
  showToast(state.reader.pickMode ? '已开启多段点选：轻点任意段落可选中复制或写眉批' : '已恢复纯净阅读：长按自由拖选复制，轻点中央切全屏');
}

function updateReaderTopModePills(book) {
  const txtPill = document.getElementById('readerModePill');
  const pdfPill = document.getElementById('readerPdfModePill');
  const isPdfBook = Boolean(book?.hasPdf);
  if (isPdfBook && state.reader.pdfMode) {
    if (txtPill) txtPill.style.display = 'none';
    if (pdfPill) pdfPill.style.display = 'inline-flex';
  } else {
    if (pdfPill) pdfPill.style.display = 'none';
    if (txtPill) {
      txtPill.style.display = 'inline-flex';
      txtPill.querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset.rm === state.reader.readMode));
    }
  }
}

// ==================== 4A. 书内六爻古例“正正方方”智能还原引擎 ====================
const BOOK_BEAST_LIST = ['青龙','朱雀','勾陈','螣蛇','白虎','玄武'];
function normalizeBeastName(b) {
  return String(b || '').replace('青龍','青龙').replace('勾陳','勾陈').replace('腾蛇','螣蛇');
}
function normalizeYaoTerm(s) {
  return String(s || '').replace('子孫','子孙').replace('妻財','妻财').replace('應','应').replace('變','变');
}

function splitChapterIntoUnits(rawText) {
  const lines = String(rawText || '').split(/\n+/).map(s => s.trim()).filter(Boolean);
  const units = [];
  let i = 0;
  while (i < lines.length) {
    if (isHexagramLine(lines[i])) {
      let j = i;
      const run = [];
      let nonHexGap = 0;
      while (j < lines.length) {
        const ln = lines[j];
        if (isHexagramLine(ln)) {
          run.push(ln);
          nonHexGap = 0;
          j++;
        } else if (/^(?:伏神?|飞神|动|变|之|本卦|变卦|主卦|世|应|\s*)$/.test(ln) && run.length > 0 && nonHexGap < 1) {
          run.push(ln);
          nonHexGap++;
          j++;
        } else {
          break;
        }
      }
      // 至少包含 3 行卦象信息，或包含 2 个以上六神/爻位，才合并为方正卦盘块
      const joinedRun = run.join('\n');
      const termHits = (joinedRun.match(/(?:兄弟|子孙|子孫|妻财|妻財|官鬼|父母)[子丑寅卯辰巳午未申酉戌亥][金木水火土]/g) || []).length;
      const barHits = (joinedRun.match(/[■▅━─—]{2,}/g) || []).length;
      if (termHits >= 3 || (run.length >= 4 && (termHits >= 2 || barHits >= 3))) {
        units.push({ type: 'hex', lines: run, raw: joinedRun });
        i = j;
        continue;
      }
    }
    units.push({ type: 'para', text: lines[i] });
    i++;
  }
  return units;
}

function parseBookHexagramRun(lines) {
  let headerTitle = '';
  const cleanLines = [];
  lines.forEach(ln => {
    const s = ln.trim();
    if (/^【(?:主卦|本卦|变卦|變卦|之卦|互卦|卦象|卦例)】$/.test(s)) {
      if (!headerTitle) headerTitle = s.replace(/[【】]/g, '');
      return;
    }
    cleanLines.push(s);
  });

  // 将所有行归一化为易解析流：覆盖市面 99% 电子书的六爻方块/横线/破折号格式
  const stream = normalizeYaoTerm(cleanLines.join('\n'))
    .replace(/青龍/g, '青龙').replace(/勾陳/g, '勾陈').replace(/腾蛇/g, '螣蛇')
    .replace(/[■▄▅▆▇█]{1,3}\s+[■▄▅▆▇█]{1,3}/g, ' __YIN__ ')
    .replace(/[━─—▬―=\-]{1,2}\s+[━─—▬―=\-]{1,2}/g, ' __YIN__ ')
    .replace(/[■▄▅▆▇█]{4,}/g, ' __YANG__ ')
    .replace(/[━─—▬―=]{3,}/g, ' __YANG__ ')
    .replace(/[■▄▅▆▇█]{2,3}(?!\s*__)/g, ' __YIN__ ');

  const beastRegex = /(青龙|朱雀|勾陈|螣蛇|白虎|玄武)/g;
  const beastHits = stream.match(beastRegex) || [];
  const rows = [];

  const parseYaoItems = (seg) => {
    const items = [];
    const re = /(__YANG__|__YIN__)?\s*((?:兄弟|子孙|妻财|官鬼|父母)[子丑寅卯辰巳午未申酉戌亥][金木水火土])([世应])?([○×动静])?/g;
    let m;
    while ((m = re.exec(seg)) !== null) {
      const barTok = m[1] || '';
      const label = m[2];
      const wx = label.slice(-1);
      const sy = m[3] || '';
      const mov = m[4] || '';
      items.push({
        bit: barTok === '__YANG__' ? 1 : (barTok === '__YIN__' ? 0 : null),
        hasBar: Boolean(barTok),
        label, wx, sy, mov
      });
    }
    return items;
  };

  if (beastHits.length >= 3) {
    const parts = stream.split(/(青龙|朱雀|勾陈|螣蛇|白虎|玄武)/);
    for (let idx = 1; idx < parts.length; idx += 2) {
      const beast = normalizeBeastName(parts[idx]);
      const seg = parts[idx + 1] || '';
      const items = parseYaoItems(seg);
      if (!items.length) continue;
      let fushen = '', main = null, bian = null;
      if (items.length >= 3 && !items[0].hasBar) {
        fushen = items[0].label;
        main = items[1];
        bian = items[2];
      } else if (items.length >= 2) {
        if (!items[0].hasBar && items[1].hasBar && items.length === 2) {
          if (items[1].sy) { fushen = items[0].label; main = items[1]; }
          else { main = items[0]; bian = items[1]; }
        } else {
          main = items[0];
          bian = items[1];
        }
      } else {
        main = items[0];
      }
      if (main && main.bit === null) {
        if (seg.includes('__YANG__')) main.bit = 1;
        else if (seg.includes('__YIN__')) main.bit = 0;
      }
      rows.push({ beast, fushen, main, bian });
    }
  } else {
    // 无六神格式：先尝试逐行解析；若原本 6 爻主变被拆成 12 行竖排，自动合并为 6 行左右并排（本卦左、变卦右）
    const normLines = stream.split(/\n+/).map(s => s.trim()).filter(Boolean);
    const singleItems = [];
    for (const nl of normLines) {
      const items = parseYaoItems(nl);
      if (items.length >= 2) {
        rows.push({ beast: '', fushen: '', main: items[0], bian: items[1] });
      } else if (items.length === 1) {
        singleItems.push(items[0]);
      }
    }
    if (!rows.length && singleItems.length === 12) {
      // 12 个单爻：判断是「6 本 + 6 变」还是「主变交替」
      const firstHalfSy = singleItems.slice(0, 6).some(x => x.sy);
      const oddSy = singleItems.filter((_, idx) => idx % 2 === 0).some(x => x.sy);
      if (firstHalfSy && !singleItems.slice(6).some(x => x.sy)) {
        for (let k = 0; k < 6; k++) rows.push({ beast: '', fushen: '', main: singleItems[k], bian: singleItems[k + 6] });
      } else if (oddSy) {
        for (let k = 0; k < 12; k += 2) rows.push({ beast: '', fushen: '', main: singleItems[k], bian: singleItems[k + 1] });
      } else {
        for (let k = 0; k < 6; k++) rows.push({ beast: '', fushen: '', main: singleItems[k], bian: singleItems[k + 6] });
      }
    } else if (!rows.length && singleItems.length >= 3) {
      singleItems.forEach(it => rows.push({ beast: '', fushen: '', main: it, bian: null }));
    }
  }

  return { headerTitle, rows };
}

function renderBookHexagramCardHtml(lines) {
  const { headerTitle, rows } = parseBookHexagramRun(lines);
  if (!rows.length) {
    // 兜底：至少把散乱黑方块替换成齐整横杠、去掉首行缩进并框起来
    const safeLines = lines.map(ln => {
      let s = escapeHtml(state.settings.readerSimp ? convertTradToSimp(ln) : ln);
      s = s.replace(/[■▅▆▇█]{4,}/g, '<span class="book-yao-bar yang" style="vertical-align:middle;margin-right:6px;"></span>')
           .replace(/[■▅▆▇█]{1,3}\s+[■▅▆▇█]{1,3}/g, '<span class="book-yao-bar yin" style="vertical-align:middle;margin-right:6px;"></span>')
           .replace(/[■▅▆▇█]{2,3}/g, '<span class="book-yao-bar yin" style="vertical-align:middle;margin-right:6px;"></span>');
      return `<div style="padding:3px 10px;font-size:13.5px;">${s}</div>`;
    }).join('');
    return `<div class="book-gua-card">${safeLines}</div>`;
  }

  const hasBian = rows.some(r => r.bian);
  const singleCls = hasBian ? '' : ' single-col';
  const renderCell = (it) => {
    if (!it) return '<div class="book-gua-cell"></div>';
    const barCls = it.bit === 1 ? 'yang' : (it.bit === 0 ? 'yin' : '');
    const movCls = it.mov === '○' || it.mov === '×' || it.mov === '动' ? ' mov' : '';
    const barHtml = barCls ? `<span class="book-yao-bar ${barCls}${movCls}"></span>` : '';
    const syHtml = it.sy === '世' ? '<span class="yao-badge shi">世</span>' : (it.sy === '应' ? '<span class="yao-badge ying">应</span>' : '');
    const movHtml = it.mov && /[○×]/.test(it.mov) ? `<span style="color:var(--seal);font-weight:700;font-size:12px;">${it.mov}</span>` : '';
    return `<div class="book-gua-cell">${barHtml}<span class="wx-${it.wx}" style="font-weight:600;">${escapeHtml(it.label)}</span>${syHtml}${movHtml}</div>`;
  };

  return `<div class="book-gua-card">
    <div class="book-gua-head${singleCls}">
      <span>六神</span>
      <span>${headerTitle === '变卦' && !hasBian ? '变卦' : '本卦六爻'}</span>
      ${hasBian ? '<span>变卦六爻</span>' : ''}
    </div>
    ${rows.map(r => `
      <div class="book-gua-row${singleCls}">
        <span class="book-gua-beast">${escapeHtml(r.beast || '—')}</span>
        <div>
          ${renderCell(r.main)}
          ${r.fushen ? `<div class="book-gua-fushen">伏：${escapeHtml(r.fushen)}</div>` : ''}
        </div>
        ${hasBian ? renderCell(r.bian) : ''}
      </div>
    `).join('')}
  </div>`;
}

function saveReaderExactProgressNow() {
  const book = state.books.find(b => b.id === state.reader.bookId);
  const wrap = document.getElementById('readerContentWrap');
  if (!book || !wrap) return;
  let activeP = state.reader.pageNum;
  let relOffset = wrap.scrollTop;
  if (state.settings.pageMode === 'scroll' && !state.reader.pdfMode) {
    const divs = Array.from(document.querySelectorAll('#readerTextStage .reader-chapter-divider[data-pnum]'));
    let chosenDiv = divs[0];
    for (const dv of divs) {
      if (dv.offsetTop <= wrap.scrollTop + 60) chosenDiv = dv;
    }
    if (chosenDiv) {
      activeP = Number(chosenDiv.dataset.pnum) || activeP;
      relOffset = Math.max(0, wrap.scrollTop - chosenDiv.offsetTop);
    }
  } else if (state.settings.pageMode === 'scroll' && state.reader.pdfMode) {
    const boxes = Array.from(document.querySelectorAll('#pdfPagesViewport .pdf-page-box[data-pnum]'));
    let chosenBox = boxes[0];
    for (const bx of boxes) {
      if (bx.offsetTop <= wrap.scrollTop + 90) chosenBox = bx;
    }
    if (chosenBox) {
      activeP = Number(chosenBox.dataset.pnum) || activeP;
      relOffset = Math.max(0, wrap.scrollTop - chosenBox.offsetTop);
    }
  }
  state.reader.pageNum = activeP;
  book.lastPageNum = activeP;
  book.lastScrollOffset = Math.round(relOffset);
  book.lastReadMode = state.reader.readMode || 'orig';
  book.lastReadAt = Date.now();
  dbPut('books', book);
  const ch = getReaderChapter(book.id, activeP);
  updateReaderFooterMeta(book, ch, activeP);
}

let loadingPrevChapter = false;
async function prependPrevScrollChapter(scrollIntoPrev = false) {
  if (loadingPrevChapter) return;
  const book = state.books.find(b => b.id === state.reader.bookId);
  if (!book) return;
  const prevP = (state.reader.loadedStartPage || state.reader.pageNum) - 1;
  if (prevP < 1) return;
  loadingPrevChapter = true;
  const wrap = document.getElementById('readerContentWrap');
  const stage = document.getElementById('readerTextStage');
  try {
    const ch = getReaderChapter(book.id, prevP);
    if (state.reader.readMode !== 'orig' && ch && ch.content?.trim() && !ch.modernText?.trim() && state.settings.apiKey) {
      showToast(`正在续译上一章（第 ${prevP} 章）...`);
      try { await translateChapterObj(book, ch, false); } catch (e) {}
    }
    const prevHeight = wrap.scrollHeight;
    const prevScrollTop = wrap.scrollTop;
    state.reader.loadedStartPage = prevP;
    const oldTrig = document.getElementById('readerPrevTrigger');
    if (oldTrig) oldTrig.remove();
    const topBtnHtml = prevP > 1
      ? `<button class="reader-edge-nav" id="readerPrevTrigger" onclick="event.stopPropagation();prependPrevScrollChapter(true)">↑ 回到上一章（第 ${prevP - 1} 章）</button>`
      : '';
    stage.insertAdjacentHTML('afterbegin', topBtnHtml + buildChapterHtmlBlock(ch, prevP));
    const delta = wrap.scrollHeight - prevHeight;
    if (scrollIntoPrev) {
      wrap.scrollTop = Math.max(0, prevScrollTop + delta - 140);
    } else {
      wrap.scrollTop = prevScrollTop + delta;
    }
    saveReaderExactProgressNow();
  } finally {
    loadingPrevChapter = false;
  }
}

async function prependPrevPdfScrollPage(scrollIntoPrev = false) {
  if (loadingPrevChapter || !state.reader.pdfDoc) return;
  const prevP = (state.reader.loadedStartPage || state.reader.pageNum) - 1;
  if (prevP < 1) return;
  loadingPrevChapter = true;
  const wrap = document.getElementById('readerContentWrap');
  const vp = document.getElementById('pdfPagesViewport');
  try {
    const prevHeight = wrap.scrollHeight;
    const prevScrollTop = wrap.scrollTop;
    state.reader.loadedStartPage = prevP;
    const oldTrig = document.getElementById('pdfPrevTrigger');
    if (oldTrig) oldTrig.remove();
    const box = document.createElement('div');
    box.className = 'pdf-page-box';
    box.dataset.pnum = String(prevP);
    box.innerHTML = `<div class="pdf-page-badge">第 ${prevP} / ${state.reader.totalPages} 页</div>`;
    const cv = document.createElement('canvas');
    box.appendChild(cv);
    vp.insertBefore(box, vp.firstChild);
    if (prevP > 1) {
      const btn = document.createElement('button');
      btn.className = 'reader-edge-nav';
      btn.id = 'pdfPrevTrigger';
      btn.textContent = `↑ 回到上一页（第 ${prevP - 1} 页）`;
      btn.onclick = (e) => { e.stopPropagation(); prependPrevPdfScrollPage(true); };
      vp.insertBefore(btn, vp.firstChild);
    }
    await renderPdfPageCanvas(prevP, cv);
    const delta = wrap.scrollHeight - prevHeight;
    wrap.scrollTop = scrollIntoPrev ? Math.max(0, prevScrollTop + delta - 160) : (prevScrollTop + delta);
    saveReaderExactProgressNow();
  } finally {
    loadingPrevChapter = false;
  }
}

function bindReaderGestures() {
  ensureV11ReaderUI();
  if (readerGesturesBound) return;
  readerGesturesBound = true;
  const wrap = document.getElementById('readerContentWrap');
  wrap.addEventListener('touchstart', e => {
    readerTouchStartX = e.touches[0].clientX;
    readerTouchStartY = e.touches[0].clientY;
    readerTouchStartScrollTop = wrap.scrollTop;
  }, { passive: true });
  wrap.addEventListener('touchend', e => {
    setTimeout(checkNativeTextSelection, 80);
    const dx = e.changedTouches[0].clientX - readerTouchStartX;
    const dy = e.changedTouches[0].clientY - readerTouchStartY;
    const isPdfZoomed = state.reader.pdfMode && (state.reader.pdfZoom || 1) > 1.05;
    const isPaged = state.settings.pageMode === 'swipe' || state.settings.pageMode === 'curl';
    // 在顶部向下拉动（想翻回上一章，如 94→93）：自动无缝加载上一章！
    if (!isPaged && readerTouchStartScrollTop <= 4 && wrap.scrollTop <= 4 && dy > 52 && Math.abs(dy) > Math.abs(dx) * 1.35) {
      if ((state.reader.loadedStartPage || state.reader.pageNum) > 1) {
        if (state.reader.pdfMode && state.reader.pdfDoc) prependPrevPdfScrollPage(true);
        else if (!state.reader.pdfMode) prependPrevScrollChapter(true);
      }
      return;
    }
    if (isPaged && !isPdfZoomed && Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.45) {
      const selStr = (window.getSelection?.().toString() || '').trim();
      if (!selStr) readerStep(dx < 0 ? 1 : -1);
    }
  }, { passive: true });
  wrap.addEventListener('mouseup', () => setTimeout(checkNativeTextSelection, 60));
  document.addEventListener('selectionchange', () => {
    if (!document.getElementById('readerOverlay')?.classList.contains('open')) return;
    const txt = (window.getSelection?.().toString() || '').trim();
    if (txt.length >= 2) {
      state.reader.nativeSelectedText = txt;
      state.reader.nativeSelectedAt = Date.now();
      const bar = document.getElementById('multiSelBar');
      if (bar) {
        document.getElementById('multiSelCount').textContent = `已框选 ${txt.length} 字`;
        bar.classList.add('show');
      }
    }
  });
  wrap.addEventListener('click', e => {
    const selStr = (window.getSelection?.().toString() || '').trim();
    if (selStr.length >= 2) return;
    document.getElementById('selPopover')?.classList.remove('show');
    if (e.target.closest('button') || e.target.closest('#pdfCtrlBar') || e.target.closest('.term-hl') || e.target.closest('.reader-margin-note')) return;
    // 多段点选模式下，点段落由事件委托接管，平时段落不绑 onclick 以保证 iPhone 原生长按复制 100% 顺滑
    if (state.reader.pickMode) {
      const pEl = e.target.closest('.reader-para, .reader-modern-block');
      if (pEl && pEl.dataset.pnum && pEl.dataset.uidx !== undefined) {
        tapReaderPara(e, Number(pEl.dataset.pnum), Number(pEl.dataset.uidx), pEl.dataset.pkind || 'orig', pEl);
        return;
      }
    }
    const isPaged = state.settings.pageMode === 'swipe' || state.settings.pageMode === 'curl';
    if (isPaged && !(state.reader.pdfMode && (state.reader.pdfZoom || 1) > 1.05)) {
      const rect = wrap.getBoundingClientRect(), xRatio = (e.clientX - rect.left) / rect.width;
      if (xRatio < 0.24) { readerStep(-1); return; }
      if (xRatio > 0.76) { readerStep(1); return; }
    }
    setReaderBarsHidden(!state.reader.barsHidden);
  });

  // 双向无缝连滑（上滑自动回上一章，下滑自动续下一章） + 下滑自动收起顶底栏保持真全屏
  let appendingNext = false, lastPrevPrependAt = 0;
  wrap.addEventListener('scroll', async () => {
    clearTimeout(readerScrollSaveTimer);
    readerScrollSaveTimer = setTimeout(saveReaderExactProgressNow, 260);
    const curTop = wrap.scrollTop;
    const scrollingUp = curTop < readerLastScrollTop;
    if (!state.reader.barsHidden && curTop - readerLastScrollTop > 48 && curTop > 90) {
      setReaderBarsHidden(true);
    }
    readerLastScrollTop = curTop;
    if (state.settings.pageMode !== 'scroll') return;
    // 顶部向上滚动时自动续载上一章（94 -> 93），加 450ms 防抖避免短章连跳
    if (scrollingUp && curTop < 120 && !loadingPrevChapter && Date.now() - lastPrevPrependAt > 450 && (state.reader.loadedStartPage || state.reader.pageNum) > 1) {
      lastPrevPrependAt = Date.now();
      if (state.reader.pdfMode && state.reader.pdfDoc) await prependPrevPdfScrollPage(false);
      else if (!state.reader.pdfMode) {
        const book = state.books.find(b => b.id === state.reader.bookId);
        if (!book?.hasPdf || (getReaderChapter(book.id, state.reader.loadedStartPage - 1)?.content || '').length >= 15) {
          await prependPrevScrollChapter(false);
        }
      }
    }
    // 底部自动向下续载下一章
    if (!appendingNext && wrap.scrollHeight - curTop - wrap.clientHeight < 260) {
      if (state.reader.loadedEndPage < state.reader.totalPages) {
        appendingNext = true;
        try {
          if (state.reader.pdfMode && state.reader.pdfDoc) await appendNextPdfScrollPage();
          else if (!state.reader.pdfMode) {
            const book = state.books.find(b => b.id === state.reader.bookId);
            // 扫描 PDF 未成功加载 pdfDoc 时，不再无限追加空壳提示页
            if (book?.hasPdf && !state.reader.pdfDoc) return;
            await appendNextScrollChapter();
          }
        } finally { appendingNext = false; }
      }
    }
  }, { passive: true });
}

function checkNativeTextSelection() {
  if (!document.getElementById('readerOverlay')?.classList.contains('open')) return;
  const txt = (window.getSelection?.().toString() || '').trim();
  const bar = document.getElementById('multiSelBar');
  if (!bar) return;
  if (txt.length >= 2) {
    state.reader.nativeSelectedText = txt;
    document.getElementById('multiSelCount').textContent = `已框选 ${txt.length} 字`;
    bar.classList.add('show');
  } else if (!(state.reader.pickedParas && state.reader.pickedParas.length)) {
    bar.classList.remove('show');
  }
}

async function retryLoadCurrentPdfBook() {
  const book = state.books.find(b => b.id === state.reader.bookId);
  if (!book || !book.hasPdf) return;
  showToast('正在多线路重连 PDF 渲染组件...');
  try {
    await loadPdfJs();
    const blobRec = await dbGet('pdfBlobs', book.id);
    if (!blobRec?.data) throw new Error('本地未找到原 PDF 数据（大体积扫描 PDF 仅存原导入设备）');
    state.reader.pdfDoc = await window.pdfjsLib.getDocument({ data: blobRec.data.slice(0) }).promise;
    state.reader.pdfMode = true;
    await renderReaderPage(0, 0);
    showToast('原版扫描 PDF 加载成功');
  } catch (e) {
    showToast('加载失败：' + e.message);
  }
}

async function openReader(bookId, pageNum) {
  if (typeof askOnlyThisBook === 'function') {
    askOnlyThisBook(bookId);
    return;
  }
  showToast('已转为 AI 私人书库模式，请到「参悟」按书提问');
  return;
  bindReaderGestures();
  const book = state.books.find(b => b.id === bookId); if (!book) return;
  const explicitJump = typeof pageNum === 'number';
  state.reader.bookId = bookId;
  state.reader.totalPages = Math.max(1, book.totalPages || state.chapters.filter(c => c.bookId === bookId).length);
  state.reader.pageNum = explicitJump ? Math.max(1, Math.min(state.reader.totalPages, pageNum)) : Math.max(1, Math.min(state.reader.totalPages, book.lastPageNum || 1));
  state.reader.loadedStartPage = state.reader.pageNum;
  state.reader.loadedEndPage = state.reader.pageNum;
  state.reader.pdfMode = false;
  state.reader.pdfDoc = null;
  state.reader.pdfLoadError = '';
  state.reader.pdfZoom = state.reader.pdfZoom || 1;
  state.reader.pickMode = false;
  // 苹果级默认真全屏沉浸：打开即纯净全屏，轻点屏幕中央随时呼出毛玻璃工具栏
  setReaderBarsHidden(true);
  state.reader.readMode = book.lastReadMode || 'orig';
  state.reader.activeParaText = '';
  state.reader.pickedParas = [];
  state.reader.nativeSelectedText = '';
  if (!Array.isArray(state.reader.aiMsgs)) state.reader.aiMsgs = [];
  applyTypoSettings(); openOverlay('readerOverlay'); markStudyFootprint();
  if (book.hasPdf) {
    // 扫描版 PDF 永远默认直接进入高清原图模式，不再跳回空壳文字提示页
    state.reader.pdfMode = true;
    try {
      await loadPdfJs();
      const blobRec = await dbGet('pdfBlobs', bookId);
      if (blobRec?.data) state.reader.pdfDoc = await window.pdfjsLib.getDocument({ data: blobRec.data.slice(0) }).promise;
      else state.reader.pdfLoadError = '本机暂无该扫描 PDF 原文件（如刚换新手机，需将原 PDF 重新导入一次）';
    } catch (e) {
      state.reader.pdfLoadError = e.message || 'PDF 渲染组件网络加载超时，请点下方重试';
    }
  }
  await renderReaderPage(false, explicitJump ? 0 : (book.lastScrollOffset || 0));
}

function closeReader() {
  saveReaderExactProgressNow();
  stopReaderTts();
  state.reader.batchRunning = false;
  state.reader.pickMode = false;
  setReaderBarsHidden(true);
  document.getElementById('readerContentWrap')?.classList.remove('pdf-immersive');
  clearReaderSelectionState();
  closeInReaderAiDrawer();
  closeInReaderChartDrawer();
  closeReaderJumpModal();
  closeOverlay('readerOverlay');
  document.getElementById('selPopover')?.classList.remove('show');
  if (state.mainTab === 'library') renderLibraryView();
}

function getReaderChapter(bookId, pNum) {
  return state.chapters.find(c => c.bookId === bookId && (c.pageNum === pNum || c.idx === pNum - 1));
}

async function translateChapterObj(book, ch, force = false) {
  if (!ch || !ch.content?.trim()) return false;
  if (!force && (ch.modernMap || ch.modernText?.trim())) return true;
  const units = splitChapterIntoUnits(ch.content);
  const proseUnits = [];
  units.forEach((u, uIdx) => {
    if (u.type === 'para') proseUnits.push({ uIdx, text: u.text });
  });
  if (!proseUnits.length) {
    ch.modernMap = {};
    ch.modernText = '（本节为纯六爻卦盘，已按方正原盘展示）';
    await dbPut('chapters', ch);
    return true;
  }
  const prompt = `你是精通《${book.title}》（${book.category}）的古籍精译专家。
请将下面共 ${proseUnits.length} 段正文逐段译成清晰、自然、好懂的现代大白话（六爻卦表已由系统方正排版，不要重复画卦）。
铁律：
1. 必须保留原汁原味的专业术数术语（如世爻、用神、月破、旬空、暗动、化进退神、回头克、十神等），只把文言句式与深层逻辑翻成大白话。
2. 严格按 [P1] 到 [P${proseUnits.length}] 的编号逐段输出，每段一行，格式示例：
[P1] 第一段的白话翻译
[P2] 第二段的白话翻译
3. 在全部译文最后另起一行输出 ###点破### ，接着用 2 句大白话点破本节最核心的实战断法。
4. 严禁使用任何星号符号。

原文：
${proseUnits.map((p, i) => `[P${i + 1}] ${p.text}`).join('\n')}`;

  const raw = (await callLLM([{ role: 'user', content: prompt }], { tier: 'flash' })).replace(/\*/g, '').trim();
  const [bodyPart, insightPart] = raw.split('###点破###');
  const modernMap = {};
  const tagRe = /\[P(\d+)\]\s*([\s\S]*?)(?=\[P\d+\]|$)/g;
  let m, matchedCount = 0;
  while ((m = tagRe.exec(bodyPart || raw)) !== null) {
    const num = parseInt(m[1], 10);
    const val = (m[2] || '').replace(/\s*\n+\s*/g, ' ').trim();
    if (num >= 1 && num <= proseUnits.length && val) {
      modernMap[proseUnits[num - 1].uIdx] = val;
      matchedCount++;
    }
  }
  // 若个别模型未严格带 [P1] 编号，按行兜底精确匹配
  if (matchedCount === 0) {
    const fallbackLines = (bodyPart || raw).split(/\|\|\||\n+/).map(s => s.replace(/^\[?P?\d+\]?[.:：、\s]*/, '').trim()).filter(Boolean);
    proseUnits.forEach((p, idx) => {
      if (fallbackLines[idx]) modernMap[p.uIdx] = fallbackLines[idx];
    });
  }
  ch.modernMap = modernMap;
  ch.modernText = proseUnits.map(p => modernMap[p.uIdx] || '').filter(Boolean).join('\n');
  ch.insightText = (insightPart || '').trim();
  await dbPut('chapters', ch);
  return true;
}

let pretransLock = false;
async function pretranslateNextPages() {
  if (pretransLock || state.reader.readMode === 'orig' || !state.settings.apiKey) return;
  pretransLock = true;
  try {
    const book = state.books.find(b => b.id === state.reader.bookId);
    if (!book) return;
    for (let offset = 1; offset <= 2; offset++) {
      const targetP = state.reader.loadedEndPage + offset;
      if (targetP > state.reader.totalPages) break;
      const ch = getReaderChapter(book.id, targetP);
      if (ch && ch.content?.trim() && !ch.modernText?.trim() && !ch.modernMap) {
        await translateChapterObj(book, ch, false);
      }
    }
  } catch (e) {} finally { pretransLock = false; }
}

function buildChapterHtmlBlock(ch, pNum) {
  const book = state.books.find(b => b.id === state.reader.bookId);
  const anns = book?.annotations || {};
  const mode = state.reader.readMode;
  const units = splitChapterIntoUnits(ch?.content || '');
  const chTitle = ch?.title || ('第 ' + pNum + ' 章');
  if (!units.length) {
    if (book?.hasPdf) {
      return `<div class="reader-chapter-divider" data-pnum="${pNum}">${escapeHtml(chTitle)}</div>
        <div class="empty-box" style="padding:28px 14px;">
          <p style="margin-bottom:14px;">${escapeHtml(state.reader.pdfLoadError || '点击下方按钮直接加载高清原版 PDF 页面。')}</p>
          <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
            <button class="btn-primary" style="padding:10px 20px;" onclick="event.stopPropagation();retryLoadCurrentPdfBook()">加载高清原书大图</button>
          </div>
        </div>`;
    }
    return `<div class="reader-chapter-divider" data-pnum="${pNum}">${escapeHtml(chTitle)}</div>
      <div class="empty-box" style="padding:26px 10px;"><p>本节暂无正文内容</p></div>`;
  }

  // 构建 1-to-1 精准译文映射（兼容新 modernMap 和旧 modernText）
  const modMap = {};
  if (ch?.modernMap && typeof ch.modernMap === 'object') {
    Object.assign(modMap, ch.modernMap);
  } else if (ch?.modernText?.trim()) {
    const oldMod = ch.modernText.split(/\n+/).map(s => s.trim()).filter(Boolean);
    let mi = 0;
    units.forEach((u, uIdx) => {
      if (u.type === 'para' && oldMod[mi]) modMap[uIdx] = oldMod[mi++];
    });
  }
  const hasMod = Object.keys(modMap).length > 0;

  const renderAnn = (pKey) => {
    const note = anns[pKey];
    if (!note) return '';
    return `<div class="reader-margin-note" onclick="event.stopPropagation();editParaAnnotation('${pKey}')"><strong style="color:var(--accent);font-size:12px;">眉批：</strong>${escapeHtml(note)}</div>`;
  };

  let html = `<div class="reader-chapter-divider" data-pnum="${pNum}">${escapeHtml(state.settings.readerSimp ? convertTradToSimp(chTitle) : chTitle)}</div>`;
  units.forEach((u, uIdx) => {
    if (u.type === 'hex') {
      html += renderBookHexagramCardHtml(u.lines);
      return;
    }
    const pKey = `${pNum}_${uIdx}`;
    const trans = modMap[uIdx] || '';
    if (mode === 'modern' && hasMod && trans) {
      html += `<p class="reader-para ${anns[pKey]?'hl-mark':''}" data-pkey="${pKey}" data-pnum="${pNum}" data-uidx="${uIdx}" data-pkind="modern">${highlightReaderTermsHtml(trans)}</p>${renderAnn(pKey)}`;
    } else if (mode === 'both' && hasMod && trans) {
      html += `<p class="reader-para orig-sub ${anns[pKey]?'hl-mark':''}" data-pkey="${pKey}" data-pnum="${pNum}" data-uidx="${uIdx}" data-pkind="orig">${highlightReaderTermsHtml(u.text)}</p><div class="reader-modern-block" data-pkey="${pKey}" data-pnum="${pNum}" data-uidx="${uIdx}" data-pkind="orig">${highlightReaderTermsHtml(trans)}</div>${renderAnn(pKey)}`;
    } else {
      html += `<p class="reader-para ${anns[pKey]?'hl-mark':''}" data-pkey="${pKey}" data-pnum="${pNum}" data-uidx="${uIdx}" data-pkind="orig">${highlightReaderTermsHtml(u.text)}</p>${renderAnn(pKey)}`;
    }
  });
  if (mode !== 'orig' && ch?.insightText) {
    html += `<div class="reader-insight-box"><strong>【本节实战点破】</strong><br/>${escapeHtml(ch.insightText)}</div>`;
  }
  return html;
}

async function appendNextScrollChapter() {
  const book = state.books.find(b => b.id === state.reader.bookId); if (!book) return;
  const nextP = state.reader.loadedEndPage + 1;
  if (nextP > state.reader.totalPages) return;
  const ch = getReaderChapter(book.id, nextP);
  if (state.reader.readMode !== 'orig' && ch && ch.content?.trim() && !ch.modernText?.trim() && !ch.modernMap && state.settings.apiKey) {
    const loader = document.createElement('div');
    loader.id = 'scrollTransLoader';
    loader.style.cssText = 'text-align:center;font-size:12.5px;opacity:0.65;padding:18px 0;';
    loader.textContent = `正在无缝续译第 ${nextP} 节...`;
    document.getElementById('readerTextStage').appendChild(loader);
    try { await translateChapterObj(book, ch, false); } catch (e) {}
    loader.remove();
  }
  state.reader.loadedEndPage = nextP;
  document.getElementById('readerTextStage').insertAdjacentHTML('beforeend', buildChapterHtmlBlock(ch, nextP));
  pretranslateNextPages();
}

async function setReaderReadMode(mode) {
  state.reader.readMode = mode;
  const book = state.books.find(b => b.id === state.reader.bookId);
  if (book) { book.lastReadMode = mode; dbPut('books', book); }
  updateReaderTopModePills(book);
  if (mode !== 'orig') {
    state.reader.pdfMode = false;
    const ch = getReaderChapter(state.reader.bookId, state.reader.pageNum);
    if (ch && ch.content?.trim() && !ch.modernText?.trim() && !ch.modernMap) {
      if (!ensureApiKey()) { state.reader.readMode = 'orig'; return renderReaderPage(); }
      document.getElementById('readerTextStage').innerHTML = `<div class="empty-box"><p>正在结合《${escapeHtml(book?.title || '')}》原意逐段精译...<br/>六爻卦象将保持正正方方原盘展示</p></div>`;
      try { await translateChapterObj(book, ch, false); } catch (e) { showToast('翻译失败：' + e.message); state.reader.readMode = 'orig'; }
    }
  }
  await renderReaderPage(false, 0);
  if (mode !== 'orig') pretranslateNextPages();
}

async function retranslateCurrentPage() {
  if (!ensureApiKey()) return;
  const book = state.books.find(b => b.id === state.reader.bookId);
  const ch = getReaderChapter(state.reader.bookId, state.reader.pageNum);
  if (!ch || !ch.content?.trim()) return showToast('本页暂无文本，如为扫描 PDF 请点「识图译」');
  state.reader.pdfMode = false; if (state.reader.readMode === 'orig') state.reader.readMode = 'both';
  document.getElementById('readerTextStage').innerHTML = `<div class="empty-box"><p>正在重新逐段精译本节...</p></div>`;
  try { await translateChapterObj(book, ch, true); await renderReaderPage(); showToast('已重新逐段精译'); } catch (e) { showToast('失败：' + e.message); }
}

async function ocrAndTranslateCurrentPdfPage() {
  const book = state.books.find(b => b.id === state.reader.bookId);
  if (!book || !book.hasPdf) return showToast('仅 PDF 文件支持识图翻译');
  if (!state.reader.pdfDoc) {
    try {
      await loadPdfJs();
      const blobRec = await dbGet('pdfBlobs', book.id);
      if (blobRec?.data) state.reader.pdfDoc = await window.pdfjsLib.getDocument({ data: blobRec.data.slice(0) }).promise;
    } catch (e) {}
  }
  if (!state.reader.pdfDoc) return showToast('当前设备未加载到该 PDF 原文件，请先点「重试加载原书大图」');
  showToast('正在渲染当前扫描页并高清识字...');
  try {
    const page = await state.reader.pdfDoc.getPage(state.reader.pageNum);
    const vp = page.getViewport({ scale: 1.8 });
    const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height;
    await page.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
    const dataUrl = c.toDataURL('image/jpeg', 0.82);
    const extracted = await extractTextFromImage(dataUrl, `这是古籍《${book.title}》第${state.reader.pageNum}页的扫描图。请精准识别图中全部古文汉字（若是竖排请按从右到左的正确阅读顺序整理为横排段落；若含六爻卦盘请按六神+阴阳爻+六亲干支分行输出），只输出整理后的纯原文，不要加任何说明或星号。`);
    if (!extracted || extracted.length < 6) throw new Error('未能识别出清晰文字');
    let ch = getReaderChapter(book.id, state.reader.pageNum);
    if (!ch) { ch = { id: uid('ch'), bookId: book.id, idx: state.reader.pageNum - 1, pageNum: state.reader.pageNum, title: `第 ${state.reader.pageNum} 页`, content: '', modernText: '', insightText: '' }; state.chapters.push(ch); }
    ch.content = cleanBookText(extracted);
    await dbPut('chapters', ch);
    await markDirty();
    state.reader.pdfMode = false;
    state.reader.readMode = state.settings.apiKey ? 'both' : 'orig';
    if (state.settings.apiKey) await translateChapterObj(book, ch, true);
    await renderReaderPage();
    showToast(state.settings.apiKey ? '识图并逐段翻白话完成，已存入本书知识库' : '已识图提取原文并存入本书知识库');
  } catch (e) { showToast('识图失败：' + e.message); }
}

function toggleReaderPdfMode() {
  state.reader.pdfMode = !state.reader.pdfMode;
  renderReaderPage();
}

function updatePdfCtrlBarUI() {
  const z = Math.round((state.reader.pdfZoom || 1) * 100);
  const zl = document.getElementById('pdfZoomLabel'); if (zl) zl.textContent = z + '%';
  const fb = document.getElementById('pdfFlowModeBtn');
  if (fb) {
    const isScroll = (state.settings.pageMode || 'scroll') === 'scroll';
    fb.textContent = isScroll ? '连滑中' : '翻页中';
    fb.classList.toggle('active', isScroll);
  }
}

function adjustPdfZoom(delta) {
  const cur = state.reader.pdfZoom || 1;
  state.reader.pdfZoom = Math.max(0.75, Math.min(2.4, Math.round((cur + delta) * 100) / 100));
  updatePdfCtrlBarUI();
  renderReaderPage(0, 0);
}

function resetPdfZoom() {
  state.reader.pdfZoom = 1;
  updatePdfCtrlBarUI();
  renderReaderPage(0, 0);
}

async function togglePdfFlowMode() {
  const next = (state.settings.pageMode || 'scroll') === 'scroll' ? 'swipe' : 'scroll';
  state.settings.pageMode = next;
  await saveSettingsMeta();
  applyTypoSettings();
  updatePdfCtrlBarUI();
  renderReaderPage(0, 0);
  showToast(next === 'scroll' ? 'PDF 已切为上下连滑' : 'PDF 已切为左右翻页');
}

function togglePdfFullscreen() {
  setReaderBarsHidden(!state.reader.barsHidden);
}

async function renderPdfPageCanvas(pageNum, canvas) {
  if (!state.reader.pdfDoc || !canvas) return;
  const page = await state.reader.pdfDoc.getPage(pageNum);
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1.5, 2.2);
  const baseW = Math.min(window.innerWidth - 8, 540);
  const targetW = Math.round(baseW * (state.reader.pdfZoom || 1));
  const vp1 = page.getViewport({ scale: 1 });
  const vp = page.getViewport({ scale: (targetW / vp1.width) * dpr });
  canvas.width = vp.width;
  canvas.height = vp.height;
  canvas.style.width = targetW + 'px';
  canvas.style.height = Math.round(vp.height / dpr) + 'px';
  canvas.style.maxWidth = (state.reader.pdfZoom || 1) > 1.02 ? 'none' : '100%';
  await page.render({ canvasContext: ctx, viewport: vp }).promise;
}

async function appendNextPdfScrollPage() {
  if (!state.reader.pdfDoc) return;
  const nextP = state.reader.loadedEndPage + 1;
  if (nextP > state.reader.totalPages) return;
  state.reader.loadedEndPage = nextP;
  const vp = document.getElementById('pdfPagesViewport');
  if (!vp) return;
  const box = document.createElement('div');
  box.className = 'pdf-page-box';
  box.dataset.pnum = String(nextP);
  box.innerHTML = `<div class="pdf-page-badge">第 ${nextP} / ${state.reader.totalPages} 页</div>`;
  const cv = document.createElement('canvas');
  box.appendChild(cv);
  vp.appendChild(box);
  await renderPdfPageCanvas(nextP, cv);
}

function updateReaderFooterMeta(book, ch, pNum) {
  const total = Math.max(1, state.reader.totalPages);
  const pct = Math.min(100, Math.round(pNum / total * 100));
  const chTitle = ch ? ch.title : `第 ${pNum} 章`;
  const bt = document.getElementById('readerBookTitle'); if (bt) bt.textContent = book.title;
  document.getElementById('readerFootLeft').textContent = `${book.title} · ${chTitle}`;
  document.getElementById('readerFootRight').textContent = `${pNum}/${total} · ${pct}%`;
  const pl = document.getElementById('readerProgLeft'), pr = document.getElementById('readerProgRight');
  if (pl) pl.textContent = chTitle;
  if (pr) pr.textContent = `${pNum}/${total} (${pct}%) ▾`;
}

async function renderReaderPage(animDir = 0, restoreScroll = 0) {
  const book = state.books.find(b => b.id === state.reader.bookId); if (!book) return;
  const pNum = state.reader.pageNum;
  state.reader.loadedStartPage = pNum;
  state.reader.loadedEndPage = pNum;
  book.lastPageNum = pNum;
  if (restoreScroll === 0) book.lastScrollOffset = 0;
  book.lastReadAt = Date.now();
  await dbPut('books', book);
  const ch = getReaderChapter(book.id, pNum);
  updateReaderFooterMeta(book, ch, pNum);
  updateReaderTopModePills(book);

  const wrap = document.getElementById('readerContentWrap');
  const pdfStage = document.getElementById('readerPdfStage'), txtStage = document.getElementById('readerTextStage'), pagerBtns = document.getElementById('readerPagerBtns');
  if (state.reader.pdfMode && state.reader.pdfDoc) {
    wrap.classList.add('pdf-immersive');
    wrap.style.paddingLeft = '';
    wrap.style.paddingRight = '';
    pdfStage.style.display = 'block'; txtStage.style.display = 'none';
    updatePdfCtrlBarUI();
    const isScroll = (state.settings.pageMode || 'scroll') === 'scroll';
    pagerBtns.style.display = isScroll ? 'none' : 'flex';
    const vpBox = document.getElementById('pdfPagesViewport');
    if (isScroll) {
      const prevBtnHtml = pNum > 1 ? `<button class="reader-edge-nav" id="pdfPrevTrigger" onclick="event.stopPropagation();prependPrevPdfScrollPage(true)">↑ 回到上一页（第 ${pNum - 1} 页）</button>` : '';
      vpBox.innerHTML = `${prevBtnHtml}<div class="pdf-page-box" data-pnum="${pNum}"><div class="pdf-page-badge">第 ${pNum} / ${state.reader.totalPages} 页</div><canvas id="pdfCanvas"></canvas></div>`;
      await renderPdfPageCanvas(pNum, document.getElementById('pdfCanvas'));
      if (pNum < state.reader.totalPages) appendNextPdfScrollPage().catch(() => {});
      document.getElementById('pdfPageHint').textContent = `轻点画面中央可随时呼出/收起工具栏`;
    } else {
      vpBox.innerHTML = `<canvas id="pdfCanvas" style="max-width:100%;height:auto;border-radius:8px;box-shadow:0 4px 18px rgba(0,0,0,0.10);"></canvas>`;
      await renderPdfPageCanvas(pNum, document.getElementById('pdfCanvas'));
      document.getElementById('pdfPageHint').textContent = `左右滑动翻页 · 轻点中央呼出/收起工具栏`;
    }
  } else {
    wrap.classList.remove('pdf-immersive');
    wrap.style.paddingLeft = (state.settings.padX || 22) + 'px';
    wrap.style.paddingRight = (state.settings.padX || 22) + 'px';
    pdfStage.style.display = 'none'; txtStage.style.display = 'block';
    pagerBtns.style.display = state.settings.pageMode === 'scroll' ? 'none' : 'flex';
    const isScroll = state.settings.pageMode === 'scroll';
    const prevBtnHtml = (isScroll && pNum > 1)
      ? `<button class="reader-edge-nav" id="readerPrevTrigger" onclick="event.stopPropagation();prependPrevScrollChapter(true)">↑ 回到上一章（第 ${pNum - 1} 章）</button>`
      : '';
    txtStage.innerHTML = prevBtnHtml + buildChapterHtmlBlock(ch, pNum) +
      (isScroll && pNum < state.reader.totalPages && !(book.hasPdf && !state.reader.pdfDoc)
        ? `<div style="text-align:center;font-size:11.5px;color:var(--r-muted);padding:16px 0 6px;opacity:0.65;">继续下滑自动续读下一章</div>`
        : '');

    txtStage.classList.remove('r-anim-slide-next','r-anim-slide-prev','r-anim-curl-next','r-anim-curl-prev');
    if (animDir) {
      void txtStage.offsetWidth;
      const mode = state.settings.pageMode;
      if (mode === 'curl') txtStage.classList.add(animDir > 0 ? 'r-anim-curl-next' : 'r-anim-curl-prev');
      else if (mode === 'swipe') txtStage.classList.add(animDir > 0 ? 'r-anim-slide-next' : 'r-anim-slide-prev');
    }
  }
  requestAnimationFrame(() => {
    const startOffset = Math.max(0, restoreScroll || 0);
    wrap.scrollTop = startOffset;
    readerLastScrollTop = startOffset;
  });
}

// 进度与防误触精准跳转面板
function openReaderJumpModal() {
  ensureV11ReaderUI();
  updateJumpModalUI();
  document.getElementById('readerJumpModal').classList.add('open');
}
function closeReaderJumpModal() { document.getElementById('readerJumpModal')?.classList.remove('open'); }
function updateJumpModalUI() {
  const total = Math.max(1, state.reader.totalPages), cur = state.reader.pageNum;
  const pct = Math.min(100, Math.round(cur / total * 100)), rem = Math.max(0, total - cur);
  const ch = getReaderChapter(state.reader.bookId, cur);
  const sum = document.getElementById('jumpModalSummary');
  if (sum) sum.innerHTML = `当前：<strong>${escapeHtml(ch?.title || ('第 ' + cur + ' 章'))}</strong><br/>阅读进度：已读 <strong>${cur} / ${total}</strong> 章（${pct}%），还剩 <strong>${rem}</strong> 章未读。`;
  const inp = document.getElementById('jumpTargetNumInput'); if (inp) { inp.max = total; inp.value = cur; }
  const sl = document.getElementById('safeJumpSlider'); if (sl) { sl.min = 1; sl.max = total; sl.value = cur; }
  const pt = document.getElementById('safeSliderPreviewTxt'); if (pt) pt.textContent = `预览：第 ${cur} 章`;
}
function confirmDirectChapterJump() {
  const v = parseInt(document.getElementById('jumpTargetNumInput')?.value, 10);
  if (!v || v < 1 || v > state.reader.totalPages) return showToast(`请输入 1 到 ${state.reader.totalPages} 之间的章节号`);
  closeReaderJumpModal();
  readerJump(v);
}

// ==================== 4B. 自由复制、段落多选、划线眉批与书内半屏/全屏 AI 伴读 ====================
function tapReaderPara(e, pNum, idx, kind, targetEl) {
  const nativeSel = (window.getSelection?.().toString() || '').trim();
  if (nativeSel.length >= 2) return;
  if (!state.reader.pickMode) return;
  e.stopPropagation();
  const ch = getReaderChapter(state.reader.bookId, pNum);
  if (!ch) return;
  const units = splitChapterIntoUnits(ch.content || '');
  const u = units[idx];
  const txt = kind === 'modern' ? (ch.modernMap?.[idx] || u?.text || '') : (u?.text || '');
  const pKey = `${pNum}_${idx}`;
  const el = targetEl || e.currentTarget;
  if (!Array.isArray(state.reader.pickedParas)) state.reader.pickedParas = [];
  const existIdx = state.reader.pickedParas.findIndex(x => x.pKey === pKey);
  if (existIdx >= 0) {
    state.reader.pickedParas.splice(existIdx, 1);
    el?.classList.remove('multi-picked');
  } else {
    state.reader.pickedParas.push({ pKey, pNum, idx, text: txt });
    el?.classList.add('multi-picked');
  }
  state.reader.activeParaText = state.reader.pickedParas.map(x => x.text).join('\n');
  state.reader.activeParaKey = pKey;
  const bar = document.getElementById('multiSelBar');
  if (state.reader.pickedParas.length > 0) {
    document.getElementById('multiSelCount').textContent = `已选 ${state.reader.pickedParas.length} 段`;
    bar?.classList.add('show');
  } else {
    bar?.classList.remove('show');
  }
}

function getCombinedReaderSelection() {
  const nativeSel = (window.getSelection?.().toString() || '').trim();
  if (nativeSel.length >= 2) return nativeSel;
  if (state.reader.nativeSelectedText && state.reader.nativeSelectedText.length >= 2) return state.reader.nativeSelectedText;
  if (state.reader.pickedParas?.length) return state.reader.pickedParas.map(x => x.text).join('\n');
  return state.reader.activeParaText || '';
}

function clearReaderSelectionState() {
  state.reader.pickedParas = [];
  state.reader.nativeSelectedText = '';
  document.querySelectorAll('#readerTextStage .multi-picked').forEach(el => el.classList.remove('multi-picked'));
  document.getElementById('multiSelBar')?.classList.remove('show');
  try { window.getSelection?.().removeAllRanges(); } catch (e) {}
}

function copyTextReliable(txt, okMsg) {
  if (!txt || !txt.trim()) return showToast('暂无可复制的文字内容');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(() => showToast(okMsg)).catch(() => fallbackCopy(txt, okMsg));
  } else {
    fallbackCopy(txt, okMsg);
  }
}

function copyMultiOrSelectedText() {
  const txt = getCombinedReaderSelection();
  if (!txt) return showToast('请先长按拖选文字，或点底栏「复制」直接复制整章');
  copyTextReliable(txt, `已复制 ${txt.length} 字，可直接发给你的 AI`);
}

function copyCurrentChapterFullText() {
  const book = state.books.find(b => b.id === state.reader.bookId);
  const ch = getReaderChapter(state.reader.bookId, state.reader.pageNum);
  const raw = (ch?.content || '').trim();
  if (!raw) return showToast(book?.hasPdf ? '本页为原图扫描 PDF，无纯文字可复制' : '本章暂无可复制文字');
  const out = `《${book?.title || ''}》· ${ch?.title || ('第' + state.reader.pageNum + '章')}\n\n${state.settings.readerSimp ? convertTradToSimp(raw) : raw}`;
  copyTextReliable(out, `已复制本章原文（${raw.length} 字），可直接发给你的 AI`);
}

function copyCurrentReaderText() {
  const sel = getCombinedReaderSelection();
  if (sel && sel.length >= 2) {
    copyTextReliable(sel, `已复制所选 ${sel.length} 字，可直接发给你的 AI`);
    return;
  }
  copyCurrentChapterFullText();
}

async function annotateSelectedPara() {
  const book = state.books.find(b => b.id === state.reader.bookId); if (!book) return;
  const pKey = state.reader.pickedParas?.[0]?.pKey || state.reader.activeParaKey || `${state.reader.pageNum}_0`;
  if (!book.annotations) book.annotations = {};
  const oldVal = book.annotations[pKey] || '';
  const txt = prompt('写下你的大白话眉批心得（留空确定可删除眉批）：', oldVal);
  if (txt === null) return;
  if (!txt.trim()) delete book.annotations[pKey];
  else book.annotations[pKey] = txt.trim();
  await dbPut('books', book);
  await markDirty();
  clearReaderSelectionState();
  const wrap = document.getElementById('readerContentWrap');
  await renderReaderPage(0, wrap.scrollTop);
  showToast(txt.trim() ? '已添加划线眉批' : '已移除眉批');
}
async function editParaAnnotation(pKey) {
  state.reader.activeParaKey = pKey;
  state.reader.pickedParas = [{ pKey }];
  await annotateSelectedPara();
}

function askInReaderAiWithSelection() {
  const txt = getCombinedReaderSelection();
  openInReaderAiDrawer(txt);
  clearReaderSelectionState();
}

function openInReaderAiDrawer(quoteText = '') {
  ensureV11ReaderUI();
  const book = state.books.find(b => b.id === state.reader.bookId);
  const ch = getReaderChapter(state.reader.bookId, state.reader.pageNum);
  const tag = document.getElementById('inReaderAiBookTag');
  if (tag) tag.textContent = book ? `《${book.title.slice(0, 10)}》P.${state.reader.pageNum}` : '书内伴读';
  if (quoteText && quoteText.trim()) state.reader.aiQuote = quoteText.trim();
  const qb = document.getElementById('inReaderAiQuoteBar');
  if (qb) {
    if (state.reader.aiQuote) {
      qb.style.display = 'block';
      qb.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;"><span><strong>已引用书段：</strong>${escapeHtml(state.reader.aiQuote.slice(0, 95))}${state.reader.aiQuote.length > 95 ? '...' : ''}</span><button style="color:var(--text-3);flex-shrink:0;" onclick="state.reader.aiQuote='';document.getElementById('inReaderAiQuoteBar').style.display='none'">×</button></div>`;
    } else if (state.reader.pdfMode && (!ch || !ch.content || ch.content.trim().length < 15)) {
      qb.style.display = 'block';
      qb.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;"><span>当前为原版扫描 PDF 页，尚未提取文字</span><button class="pill-mini xs accent" onclick="ocrAndAskInReaderAi()">识图提取并伴读</button></div>`;
    } else qb.style.display = 'none';
  }
  renderInReaderAiMessages();
  document.getElementById('inReaderAiDrawer').classList.add('open');
}
async function ocrAndAskInReaderAi() {
  closeInReaderAiDrawer();
  await ocrAndTranslateCurrentPdfPage();
  const ch = getReaderChapter(state.reader.bookId, state.reader.pageNum);
  if (ch && ch.content && ch.content.trim().length >= 10) openInReaderAiDrawer(ch.content.slice(0, 600));
}
function closeInReaderAiDrawer() { document.getElementById('inReaderAiDrawer')?.classList.remove('open'); }
function toggleInReaderAiFull() {
  const p = document.getElementById('inReaderAiPanel'), b = document.getElementById('inReaderAiSizeBtn');
  if (!p) return;
  const isFull = p.classList.toggle('full');
  if (b) b.textContent = isFull ? '半屏' : '全屏';
}

function renderInReaderAiMessages() {
  const box = document.getElementById('inReaderAiMessages'); if (!box) return;
  const msgs = state.reader.aiMsgs || [];
  if (!msgs.length) {
    box.innerHTML = `
      <div style="font-size:13.5px;color:var(--text-2);line-height:1.7;margin-bottom:10px;">
        不用跳出书页，直接在这里问我！点下方快捷问法，或直接输入你的疑问：
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:7px;">
        <button class="chip accent" onclick="quickAskInReader('用最通俗的大白话解释这段什么意思，实战遇到应该怎么断？')">这段什么意思？怎么断？</button>
        <button class="chip" onclick="quickAskInReader('这段话里新手最容易断反的坑在哪里？举个具体例子')">新手易错坑在哪？</button>
        <button class="chip" onclick="quickAskInReader('结合这一页的内容，出 1 道小测题考考我有没有真看懂')">考我一题练手</button>
      </div>
    `;
    return;
  }
  box.innerHTML = msgs.map((m, i) => `
    <div style="margin-bottom:12px;">
      <div style="font-size:11.5px;color:${m.role==='ai'?'var(--accent)':'var(--text-3)'};font-weight:600;margin-bottom:3px;">${m.role==='ai'?'✦ 参悟伴读':'我'}</div>
      <div style="padding:${m.role==='user'?'9px 12px':'4px 2px'};border-radius:12px;background:${m.role==='user'?'var(--bg)':'transparent'};font-size:14.8px;line-height:1.8;">
        ${m.role==='ai' ? formatRichText(m.content) : escapeHtml(m.content).replace(/\n/g, '<br/>')}
      </div>
      ${m.role==='ai' && !m.streaming ? `
        <div style="display:flex;gap:8px;margin-top:6px;">
          <button class="pill-mini xs accent" onclick="pinInReaderAiReplyToMargin(${i})">钉成眉批</button>
          <button class="pill-mini xs" onclick="saveInReaderAiReplyToNote(${i})">存笔记</button>
        </div>
      ` : ''}
    </div>
  `).join('');
  box.scrollTop = box.scrollHeight;
}
function quickAskInReader(q) { document.getElementById('inReaderAiInput').value = q; sendInReaderAiMessage(); }

async function sendInReaderAiMessage() {
  if (!ensureApiKey()) return;
  const inp = document.getElementById('inReaderAiInput'), q = (inp?.value || '').trim();
  if (!q) return;
  inp.value = '';
  const book = state.books.find(b => b.id === state.reader.bookId);
  const ch = getReaderChapter(state.reader.bookId, state.reader.pageNum);
  const quote = state.reader.aiQuote || (ch?.content || '').slice(0, 700);
  if (!Array.isArray(state.reader.aiMsgs)) state.reader.aiMsgs = [];
  state.reader.aiMsgs.push({ role: 'user', content: q });
  const aiMsg = { role: 'ai', content: '正在结合当前书页思考...', streaming: true };
  state.reader.aiMsgs.push(aiMsg);
  renderInReaderAiMessages();

  const mems = state.memories.filter(m => m.category === (book?.category || '六爻')).slice(-8).map(m => m.text).join('；');
  const sys = `你是用户的书内术数伴读教练「参悟」。用户正在读《${book?.title || '古籍'}》（${book?.category || '六爻'}）的「${ch?.title || ('第'+state.reader.pageNum+'章')}」。
规则：直接讲透大白话、给具体实战用法和避坑点，不要废话客套，严禁使用星号符号。${mems ? '\n用户历史学习备忘：' + mems : ''}
当前阅读书段：
${quote.slice(0, 1400)}`;
  try {
    const historyMsgs = state.reader.aiMsgs.slice(-9, -1).map(m => ({ role: m.role === 'ai' ? 'assistant' : 'user', content: m.content }));
    await callLLM([{ role: 'system', content: sys }, ...historyMsgs], {
      stream: true,
      onChunk: full => {
        aiMsg.content = full.replace(/\*/g, '');
        renderInReaderAiMessages();
      }
    });
  } catch (e) { aiMsg.content = '回答失败：' + e.message; }
  finally { aiMsg.streaming = false; renderInReaderAiMessages(); }
}

async function pinInReaderAiReplyToMargin(idx) {
  const m = state.reader.aiMsgs?.[idx]; if (!m) return;
  const book = state.books.find(b => b.id === state.reader.bookId); if (!book) return;
  const pKey = state.reader.activeParaKey || `${state.reader.pageNum}_0`;
  if (!book.annotations) book.annotations = {};
  book.annotations[pKey] = m.content.replace(/\n+/g, ' ').slice(0, 180);
  await dbPut('books', book);
  await markDirty();
  const wrap = document.getElementById('readerContentWrap');
  await renderReaderPage(0, wrap.scrollTop);
  showToast('已将 AI 讲解钉成眉批，下次翻到这里直接可见');
}
function saveInReaderAiReplyToNote(idx) {
  const m = state.reader.aiMsgs?.[idx]; if (!m) return;
  const book = state.books.find(b => b.id === state.reader.bookId);
  closeInReaderAiDrawer();
  createAndOpenNote({ title: `读《${book?.title || ''}》心得`, body: `${state.reader.aiQuote ? '【原文】\n' + state.reader.aiQuote + '\n\n' : ''}【伴读解析】\n${m.content}` });
}

// 书内下半屏「古例互动活盘」
async function castCaseFromReaderPage() {
  if (!ensureApiKey()) return;
  ensureV11ReaderUI();
  const ch = getReaderChapter(state.reader.bookId, state.reader.pageNum);
  const txt = (getCombinedReaderSelection() || ch?.content || '').trim();
  if (!txt) {
    if (state.reader.pdfMode && state.reader.pdfDoc) {
      if (confirm('当前为原版扫描 PDF 页，需先「识图提取文字」才能排活盘，现在开始识图吗？')) {
        await ocrAndTranslateCurrentPdfPage();
      }
      return;
    }
    return showToast('本页暂无可识别的文字卦例');
  }
  showToast('正在提取古例排成书内互动活盘...');
  try {
    const prompt = `从下面古籍文本中提取第一个六爻卦例，严格按以下 6 行输出（若无具体卦例则回 NONE），严禁星号：
事项：一句话占问之事
月支：单个地支(如卯)
日干支：两个字(如戊辰)
主卦：标准卦名(如地天泰)
动爻：数字用逗号隔开(如3或2,5，静卦写0)
背景：一句话摘录原书条件

原文：
${txt.slice(0, 1500)}`;
    const out = (await callLLM([{ role: 'user', content: prompt }], { tier: 'flash' })).replace(/\*/g, '').trim();
    if (out.includes('NONE')) return showToast('本段似乎没有完整的六爻卦例，可先点选含卦例的段落再点排活盘');
    const q = (out.match(/事项[:：](.+)/)?.[1] || '古籍卦例还原').trim();
    const mb = (out.match(/月支[:：]\s*([子丑寅卯辰巳午未申酉戌亥])/)?.[1]) || '卯';
    const dgz = (out.match(/日干支[:：]\s*([甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥])/)?.[1]) || '戊辰';
    const gname = (out.match(/主卦[:：](.+)/)?.[1] || '').trim();
    const movStr = (out.match(/动爻[:：](.+)/)?.[1] || '0').trim();
    const bg = (out.match(/背景[:：](.+)/)?.[1] || '').trim();
    const hex = HEX_DATA.list.find(h => gname.includes(h.name) || h.name.includes(gname)) || HEX_DATA.byKey['0_7'];
    const moving = (movStr.match(/[1-6]/g) || []).map(Number);
    const xk = getXunKongOfGz(dgz);
    const book = state.books.find(b => b.id === state.reader.bookId);
    const rec = {
      id: uid('arc'), category: '六爻', title: `【古例】${q}`, question: q, dir: '古例研习',
      personName: `《${book?.title || '古籍'}》P.${state.reader.pageNum}`, gender: '男', group: '默认',
      createdAt: Date.now(), castTimeStr: `${mb}月 ${dgz}日`, lunarStr: '古籍还原', lunarFull: `${mb}月 ${dgz}日（古例）`,
      contextText: bg,
      data: { mainKey: hex.key, moving, yearGz: '古例', monthGz: '正' + mb, dayGz: dgz, hourGz: '午时', xunkong: xk, simMonthBranch: mb, simDayBranch: dgz[1], lockedYongshenPos: null },
      reports: [], note: '', outcome: '', verdict: 'pending'
    };
    state.reader.inlineChartRec = rec;
    renderInReaderChartDrawer(rec);
    document.getElementById('inReaderChartDrawer').classList.add('open');
  } catch (e) { showToast('提取失败：' + e.message); }
}

function renderInReaderChartDrawer(rec) {
  const d = rec.data, mh = HEX_DATA.byKey[d.mainKey];
  const exam = runLiuyaoPhysicalExam(mh, new Set(d.moving || []), d.monthGz[1], d.dayGz[1], d.xunkong);
  const lsStart = LIU_SHEN_START[d.dayGz[0]] || 0;
  document.getElementById('inReaderChartTitle').textContent = `${mh.name}${exam.bianHex ? ' 变 ' + exam.bianHex.name : ''} · 互动活盘`;
  document.getElementById('inReaderChartBody').innerHTML = `
    <div style="font-size:13px;color:var(--text-2);margin-bottom:8px;">
      <strong>占问：</strong>${escapeHtml(rec.question)} · <span style="color:var(--accent);">${d.monthGz} ${d.dayGz}（空${d.xunkong}）</span>
    </div>
    <div class="ly-square-frame">
      <div class="ly-grid-head"><span>六神</span><span>伏神</span><span>本卦六爻</span><span style="text-align:center;">动</span><span>变卦六爻</span></div>
    ${[5,4,3,2,1,0].map(i => {
      const r = exam.examRows[i], b = r.bian, ls = LIU_SHEN[(lsStart + i) % 6];
      return `<div class="ly-row" style="padding:6px 6px;">
        <span style="color:var(--text-3);font-size:11.5px;">${ls}</span>
        <span style="font-size:10px;color:var(--text-3);">${r.fushen?r.fushen.label:''}</span>
        <div class="ly-main-cell">
          <span class="yao-svg ${r.bit?'yang':'yin'} ${r.isMov?'mov':''}"></span>
          <span class="wx-${r.wx}" style="font-weight:600;">${r.liuqin}${r.branch}${r.wx}</span>
          ${r.isShi?'<span class="yao-badge shi">世</span>':(r.isYing?'<span class="yao-badge ying">应</span>':'')}
          ${r.isKong?'<span class="yao-badge kong">空</span>':''}
        </div>
        <span style="text-align:center;color:var(--seal);font-weight:700;">${r.isMov?(r.bit?'○':'×'):''}</span>
        <div class="ly-bian-cell">${b?`<span class="yao-svg ${b.bit?'yang':'yin'}"></span><span class="wx-${b.wx}">${b.liuqin}${b.branch}${b.wx}</span>`:''}</div>
      </div>
      <div style="padding:2px 6px 6px;border-bottom:1px solid var(--border);display:flex;flex-wrap:wrap;gap:4px;">
        ${r.tags.map(t => `<span class="exam-tag-btn ${/破|空|暗动|进神|退神|回头|反吟|伏/.test(t)?'hot':''}">${escapeHtml(t)}</span>`).join('')}
      </div>`;
    }).join('')}
    </div>
  `;
}
function closeInReaderChartDrawer() { document.getElementById('inReaderChartDrawer')?.classList.remove('open'); }
function expandInReaderChartFull() {
  const rec = state.reader.inlineChartRec; if (!rec) return;
  closeInReaderChartDrawer(); closeReader(); openLiuyaoResult(rec, false);
}
async function saveInlineChartToBlindBank() {
  const rec = state.reader.inlineChartRec; if (!rec || !rec.data?.mainKey) return showToast('暂无可收录的活盘卦例');
  const d = rec.data, mh = HEX_DATA.byKey[d.mainKey];
  const item = {
    id: uid('bc'), cat: '六爻', lvl: '进阶', tag: '原书古例', isCustom: true,
    source: rec.personName || '书房古例收录',
    question: rec.question || rec.title || '古籍实战卦例',
    monthGz: (d.monthGz?.[1] || '卯') + '月',
    dayGz: (d.dayGz || '戊辰') + '日',
    xunkong: d.xunkong || getXunKongOfGz(d.dayGz || '戊辰') || '戌亥',
    mainKey: d.mainKey, moving: d.moving || [],
    answerYs: '妻财', answerVerdict: '成',
    masterText: `【来自书房原书】${mh?.name || ''} · ${rec.contextText || '请对照原书本页上下文核对野鹤/原书断语，并可点下方让参悟点评你的思路。'}`
  };
  state.customBlind.push(item);
  await savePracticeBank();
  showToast('已收进「研习 → 选盘盲断」题库，改天遮住答案重断一遍！');
}

// 兼容旧弹窗按钮
async function paraActionSimple() { askInReaderAiWithSelection(); }
function paraActionAsk() { askInReaderAiWithSelection(); }
function paraActionNote() {
  const b = state.books.find(x => x.id === state.reader.bookId);
  const txt = getCombinedReaderSelection();
  document.getElementById('selPopover')?.classList.remove('show');
  createAndOpenNote({ title: txt.slice(0, 16) || '读书摘录', body: `${txt}\n\n出处：《${b?.title || ''}》第${state.reader.pageNum}章` });
}

// 全本一键批量翻译 + 听书朗读
function openBatchTransSheet() {
  const book = state.books.find(b => b.id === state.reader.bookId); if (!book) return;
  const chs = state.chapters.filter(c => c.bookId === book.id);
  const hasTxt = chs.filter(c => c.content && c.content.trim().length > 10).length;
  const done = chs.filter(c => c.modernText && c.modernText.trim()).length;
  document.getElementById('batchTransStatus').textContent = `《${book.title}》共 ${chs.length} 节（可译文本 ${hasTxt} 节），已译成白话 ${done} 节。`;
  openSheet('sheet-batch-trans');
}
async function startBatchTranslate(limitCount) {
  if (!ensureApiKey()) return;
  const book = state.books.find(b => b.id === state.reader.bookId); if (!book) return;
  if (state.reader.batchRunning) return showToast('已在批量翻译中');
  state.reader.batchRunning = true;
  const stEl = document.getElementById('batchTransStatus');
  let doneNow = 0;
  try {
    for (let p = state.reader.pageNum; p <= state.reader.totalPages && doneNow < limitCount; p++) {
      if (!state.reader.batchRunning) break;
      const ch = getReaderChapter(book.id, p);
      if (!ch || !ch.content?.trim() || ch.modernText?.trim()) continue;
      if (stEl) stEl.textContent = `正在翻译第 ${p} / ${state.reader.totalPages} 节（本轮已完成 ${doneNow} 节，请保持亮屏）...`;
      await translateChapterObj(book, ch, false);
      doneNow++;
    }
    if (stEl) stEl.textContent = state.reader.batchRunning ? `批量翻译完成！本轮新译 ${doneNow} 节，全部已永久存本地。` : `已暂停，本轮已保存 ${doneNow} 节白话。`;
    state.reader.readMode = 'modern';
    await renderReaderPage();
    showToast(`批量翻译已保存 ${doneNow} 节`);
  } catch (e) {
    if (stEl) stEl.textContent = `中途中断（已保存 ${doneNow} 节）：${e.message}`;
  } finally { state.reader.batchRunning = false; }
}
function stopBatchTranslate() { state.reader.batchRunning = false; showToast('将在当前这节完成后暂停'); }

function openTtsSheet() { openSheet('sheet-tts'); }
function toggleReaderTts() {
  if (!('speechSynthesis' in window)) return showToast('当前浏览器不支持朗读');
  if (state.reader.ttsPlaying) { stopReaderTts(); return; }
  const ch = getReaderChapter(state.reader.bookId, state.reader.pageNum);
  const txt = (state.reader.readMode !== 'orig' && ch?.modernText) ? ch.modernText : (ch?.content || '');
  if (!txt.trim()) return showToast('当前页没有可朗读的文字');
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(txt.slice(0, 3500));
  u.lang = 'zh-CN'; u.rate = Number(document.getElementById('ttsRateSel')?.value || 1);
  u.onend = () => {
    state.reader.ttsPlaying = false;
    const btn = document.getElementById('ttsPlayBtn'); if (btn) btn.textContent = '开始朗读本页';
    if (state.reader.pageNum < state.reader.totalPages) { readerStep(1); setTimeout(() => toggleReaderTts(), 700); }
  };
  state.reader.ttsPlaying = true;
  const btn = document.getElementById('ttsPlayBtn'); if (btn) btn.textContent = '正在朗读（点暂停）';
  window.speechSynthesis.speak(u);
  closeSheet('sheet-tts'); showToast('已开始听书朗读');
}
function stopReaderTts() {
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  state.reader.ttsPlaying = false;
  clearTimeout(state.reader.ttsTimerId);
  const btn = document.getElementById('ttsPlayBtn'); if (btn) btn.textContent = '开始朗读本页';
}
function setTtsSleepTimer(mins) {
  clearTimeout(state.reader.ttsTimerId);
  if (mins > 0) {
    state.reader.ttsTimerId = setTimeout(() => { stopReaderTts(); showToast('定时听书已自动停止'); }, mins * 60000);
    showToast(`已设置 ${mins} 分钟后停止朗读`);
  }
}

function readerStep(d) {
  const n = state.reader.pageNum + d;
  if (n < 1 || n > state.reader.totalPages) return showToast(d < 0 ? '已是第一章' : '已是最后一章');
  state.reader.pageNum = n;
  if (state.reader.readMode !== 'orig' && !state.reader.pdfMode) setReaderReadMode(state.reader.readMode);
  else renderReaderPage(d, 0);
}
function readerJump(p) {
  const dir = p >= state.reader.pageNum ? 1 : -1;
  state.reader.pageNum = Math.max(1, Math.min(state.reader.totalPages, p));
  if (state.reader.readMode !== 'orig' && !state.reader.pdfMode) setReaderReadMode(state.reader.readMode);
  else renderReaderPage(dir, 0);
}
function openReaderToc() {
  const inp = document.getElementById('readerTocSearch');
  if (inp) inp.value = '';
  renderReaderToc('ch');
  openSheet('sheet-toc');
}
function renderReaderToc(tab) {
  document.getElementById('tocTabCh').classList.toggle('active', tab === 'ch');
  document.getElementById('tocTabBm').classList.toggle('active', tab === 'bm');
  const sw = document.getElementById('readerTocSearchWrap');
  if (sw) sw.style.display = tab === 'ch' ? 'block' : 'none';
  const book = state.books.find(b => b.id === state.reader.bookId); if (!book) return;
  if (tab === 'bm') {
    const bms = book.bookmarks || [];
    document.getElementById('readerTocList').innerHTML = !bms.length ? '<div class="empty-box" style="padding:20px;"><p>暂无书签，点底部「设置 -> + 存书签」添加</p></div>' : bms.map(bm => `<div style="padding:11px 4px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;cursor:pointer;font-size:14px;" onclick="readerJump(${bm.pageNum});closeSheet('sheet-toc')"><span>${escapeHtml(bm.title)}</span><span style="color:var(--text-3);">第${bm.pageNum}章</span></div>`).join('');
  } else {
    const rawToc = book.toc?.length ? book.toc : state.chapters.filter(c => c.bookId === book.id).slice(0, 400).map(c => ({ title: c.title, pageNum: c.pageNum }));
    const kw = (document.getElementById('readerTocSearch')?.value || '').trim().toLowerCase();
    const toc = kw ? rawToc.filter(t => String(t.title || '').toLowerCase().includes(kw) || String(t.pageNum).includes(kw)) : rawToc;
    document.getElementById('readerTocList').innerHTML = !toc.length
      ? `<div class="empty-box" style="padding:20px;"><p>未找到包含「${escapeHtml(kw)}」的章节</p></div>`
      : (kw ? `<div style="font-size:11.5px;color:var(--text-3);margin-bottom:4px;">匹配到 ${toc.length} 个章节</div>` : '') +
        toc.map(t => `<div style="padding:11px 4px;border-bottom:1px solid var(--border);display:flex;justify-content:space-between;cursor:pointer;font-size:14px;color:${t.pageNum===state.reader.pageNum?'var(--accent)':'inherit'};font-weight:${t.pageNum===state.reader.pageNum?'700':'400'};" onclick="readerJump(${t.pageNum});closeSheet('sheet-toc')"><span>${escapeHtml(t.title)}</span><span style="color:var(--text-3);">${t.pageNum}</span></div>`).join('');
  }
}
async function toggleCurrentPageBookmark() {
  const book = state.books.find(b => b.id === state.reader.bookId); if (!book) return;
  if (!Array.isArray(book.bookmarks)) book.bookmarks = [];
  const p = state.reader.pageNum, ch = getReaderChapter(book.id, p);
  const exists = book.bookmarks.findIndex(x => x.pageNum === p);
  if (exists >= 0) { book.bookmarks.splice(exists, 1); showToast('已取消本页书签'); }
  else { book.bookmarks.unshift({ pageNum: p, title: ch?.title || `第 ${p} 章`, createdAt: Date.now() }); showToast('已加入书签'); }
  await dbPut('books', book);
}

function normalizeReaderPaper(p) {
  const map = { white: 'warm', parchment: 'kraft', slate: 'moon', night: 'dark' };
  const normalized = map[p] || p || 'warm';
  return ['warm', 'kraft', 'green', 'moon', 'dark'].includes(normalized) ? normalized : 'warm';
}

function openTypoSheet() { applyTypoSettings(); openSheet('sheet-typo'); }
function applyTypoSettings() {
  const s = state.settings;
  const paper = normalizeReaderPaper(s.paper);
  s.paper = paper;
  document.getElementById('readerOverlay').setAttribute('data-paper', paper);
  const veil = document.getElementById('readerDimVeil');
  if (veil) veil.style.opacity = String(Math.max(0, (100 - (s.brightness || 100)) / 100 * 0.65));
  const wrap = document.getElementById('readerContentWrap');
  if (wrap && !state.reader.pdfMode) { wrap.style.paddingLeft = (s.padX || 22) + 'px'; wrap.style.paddingRight = (s.padX || 22) + 'px'; }
  const st = document.getElementById('readerTextStage');
  st.style.fontSize = (s.fontSize || 17.5) + 'px';
  st.style.lineHeight = s.lineHeight || 1.92;
  const fam = s.fontFam || 'serif';
  const famMap = { serif: '"Songti SC","STSong","Noto Serif SC",Georgia,serif', kai: '"Kaiti SC","STKaiti","KaiTi",serif', sans: '-apple-system,"PingFang SC",sans-serif' };
  st.style.fontFamily = famMap[fam] || famMap.serif;
  const elS = document.getElementById('typoSizeVal'); if (elS) elS.textContent = s.fontSize || 17.5;
  const elSR = document.getElementById('typoSizeRange'); if (elSR) elSR.value = s.fontSize || 17.5;
  const elB = document.getElementById('typoBrightVal'); if (elB) elB.textContent = s.brightness || 100;
  const elBR = document.getElementById('typoBrightRange'); if (elBR) elBR.value = s.brightness || 100;
  const elL = document.getElementById('typoLineSel'); if (elL) elL.value = String(s.lineHeight || 1.92);
  const elP = document.getElementById('typoPadSel'); if (elP) elP.value = String(s.padX || 22);
  const pm = s.pageMode || 'scroll';
  document.getElementById('pmScrollBtn')?.classList.toggle('active', pm === 'scroll');
  document.getElementById('pmSwipeBtn')?.classList.toggle('active', pm === 'swipe');
  document.getElementById('pmCurlBtn')?.classList.toggle('active', pm === 'curl');
  document.querySelectorAll('#sheet-typo [data-font]').forEach(b => b.classList.toggle('active', b.dataset.font === fam));
  document.querySelectorAll('#sheet-typo .paper-dot').forEach(d => d.classList.toggle('active', d.dataset.p === paper));
  const sb = document.getElementById('typoSimpBtn');
  if (sb) {
    sb.textContent = s.readerSimp ? '繁体转简体：开' : '繁体转简体：关';
    sb.classList.toggle('active', Boolean(s.readerSimp));
  }
}
async function toggleReaderSimpDisplay() {
  state.settings.readerSimp = !state.settings.readerSimp;
  await saveSettingsMeta();
  applyTypoSettings();
  const wrap = document.getElementById('readerContentWrap');
  await renderReaderPage(0, wrap ? wrap.scrollTop : 0);
  showToast(state.settings.readerSimp ? '已开启古籍繁体实时转简体显示' : '已恢复原书繁简显示');
}
async function convertCurrentBookToSimplified() {
  const book = state.books.find(b => b.id === state.reader.bookId);
  if (!book) return showToast('请先打开一本书');
  const chs = state.chapters.filter(c => c.bookId === book.id).sort((a, c) => (a.pageNum || a.idx) - (c.pageNum || c.idx));
  const merged = chs.map(c => convertTradToSimp(c.content || '')).filter(Boolean).join('\n\n');
  if (merged.length < 30) return showToast('本书暂无可转换的正文');
  if (!confirm(`确定将《${book.title}》全书原文转为简体并智能整理章节吗？`)) return;
  const parts = smartSplitTextToChapters(merged, convertTradToSimp(book.title));
  if (!parts.length) return showToast('重排失败');
  for (const oc of chs) await dbDel('chapters', oc.id);
  state.chapters = state.chapters.filter(c => c.bookId !== book.id);
  book.title = convertTradToSimp(book.title);
  book.totalPages = parts.length;
  book.lastPageNum = Math.min(book.lastPageNum || 1, parts.length);
  book.toc = parts.map((p, i) => ({ title: p.title, pageNum: i + 1 }));
  await dbPut('books', book);
  for (let i = 0; i < parts.length; i++) {
    const ch = { id: uid('ch'), bookId: book.id, idx: i, pageNum: i + 1, title: parts[i].title, content: parts[i].content, modernText: '', insightText: '' };
    await dbPut('chapters', ch);
    state.chapters.push(ch);
  }
  await markDirty();
  state.reader.totalPages = parts.length;
  state.reader.pageNum = book.lastPageNum;
  closeSheet('sheet-typo');
  await renderReaderPage(0, 0);
  showToast(`已将《${book.title}》转为简体并重排为 ${parts.length} 章`);
}
async function updateTypo(k, v) {
  state.settings[k] = v; applyTypoSettings(); await saveSettingsMeta();
  if (k === 'pageMode') renderReaderPage(0, 0);
}

// ==================== 5. 象义：六十四卦精讲 + 万象合象器 + 案头铁律 ====================
function ensureStudyHeaderPracticeFirst() {
  state.studySubInited = true;
  if (!['cases', 'gua64', 'xiang', 'rules'].includes(state.studySub)) {
    state.studySub = 'cases';
  }
}

const SIXTY_JIAZI = [
  '甲子','乙丑','丙寅','丁卯','戊辰','己巳','庚午','辛未','壬申','癸酉',
  '甲戌','乙亥','丙子','丁丑','戊寅','己卯','庚辰','辛巳','壬午','癸未',
  '甲申','乙酉','丙戌','丁亥','戊子','己丑','庚寅','辛卯','壬辰','癸巳',
  '甲午','乙未','丙申','丁酉','戊戌','己亥','庚子','辛丑','壬寅','癸卯',
  '甲辰','乙巳','丙午','丁未','戊申','己酉','庚戌','辛亥','壬子','癸丑',
  '甲寅','乙卯','丙辰','丁巳','戊午','己未','庚申','辛酉','壬戌','癸亥'
];

const JIAZI_CORE_NOTES = {
  '甲子': '甲木坐子水正印（沐浴），天资聪颖、自尊心强，重面子与体面；子水生木主贵人暗助，但冬季水冷木寒需见丙丁火暖局方成栋梁。',
  '乙丑': '乙木坐丑土偏财（衰地），外柔内韧、务实能忍；丑为湿土暗藏辛金七杀与癸水偏印，内心城府较深，理财稳健，感情易藏心事。',
  '丙寅': '丙火坐寅木偏印长生，阳光爽朗、行动力极强；木火通明主才华外露，但性急易冲动，宜有水土调和防过于刚燥。',
  '丁卯': '丁火坐卯木偏印（病地），细腻敏锐、直觉极准；心思深沉重精神共鸣，适合专研技术、文化与谋略，忌过多印星压制表达。',
  '戊辰': '戊土坐辰土比肩水库，沉稳厚重、抗压极强；辰为湿土藏乙木正官与癸水正财，表面随和实则极有主见，大器晚成居多。',
  '己巳': '己土坐巳火正印帝旺，聪明机敏、善于资源整合；火土相生主有贵人庇护，但易操心过度，需防土燥缺水润泽。',
  '庚午': '庚金坐午火正官（沐浴），刚毅果敢、好胜心强；火炼真金主能扛高压与管理重任，感情上容易外冷内热、掌控欲偏强。',
  '辛未': '辛金坐未土偏印（衰地），精致讲究、骨子里极要强；未为燥土藏丁火七杀，外显温和实则防备心重，喜壬癸水淘洗显贵气。',
  '壬申': '壬水坐申金偏印长生，思维活络、应变极快；金生水旺主奔波见世面，适合流动、销售、跨界行业，忌水泛无土制。',
  '癸酉': '癸水坐酉金偏印（病地），清冷敏锐、审美与洞察力俱佳；偏印贴身主爱钻研冷门学问，情感慢热但极重细节与真诚。',
  '甲戌': '甲木坐戌土偏财火库，自坐财库主有商业直觉与野心；戌为燥土藏辛金正官，做事讲规矩又敢搏机会，喜水润土生木。',
  '乙亥': '乙木坐亥水正印死地，温和善良、适应力强；水木相生主重情义、有长辈或平台托举，但易优柔寡断，喜丙火照暖去湿。'
};

function getJiaziBrief(gz) {
  if (JIAZI_CORE_NOTES[gz]) return JIAZI_CORE_NOTES[gz];
  const stem = gz[0], branch = gz[1];
  const stemDesc = {
    '甲':'栋梁之木，主直爽担当','乙':'花草之木，主柔韧变通','丙':'太阳之火，主热烈爽朗','丁':'灯烛之火，主细腻专注',
    '戊':'城墙之土，主厚重稳健','己':'田园之土，主包容务实','庚':'斧钺之金，主果断刚毅','辛':'珠玉之金，主精致敏锐',
    '壬':'江河之水，主灵动奔放','癸':'雨露之水，主清润深思'
  }[stem] || '';
  const brDesc = {
    '子':'坐子水桃花，心思活络','丑':'坐丑土湿库，耐力极强','寅':'坐寅木驿马，进取心强','卯':'坐卯木桃花，重情审美',
    '辰':'坐辰土水库，胸怀主见','巳':'坐巳火驿马，机敏多变','午':'坐午火桃花，热情好胜','未':'坐未土燥库，外柔内刚',
    '申':'坐申金驿马，果敢善谋','酉':'坐酉金桃花，挑剔重质','戌':'坐戌土火库，原则性强','亥':'坐亥水驿马，包容善悟'
  }[branch] || '';
  return `${gz}日柱：天干${stemDesc}，地支${brDesc}。点下方按钮可让 AI 按《三命通会》与实战口诀展开完整男女命特点、婚恋与财官断法（生成一次永久缓存）。`;
}

const LADDER_KB = {
  '六爻': [
    { stage: '第一阶 · 零基础筑基（1+1 入门）', sub: '认清装卦、五行反常与日月权限', items: [
      { id:'ly_1', title:'1. 阴阳爻、八卦本象与装卦', source:'周易 · 增删卜易', summary:'看懂少阳/少阴/老阳/老阴，明白六爻是怎么从下往上装出地支、六亲与世应的。',
        content:'【一、底层气机】\n六爻起卦永远从下往上排：最底下叫初爻，最顶上叫上爻。实线是阳爻，断线是阴爻；老阳（○）会变成阴爻，老阴（×）会变成阳爻，这就是「动爻」。\n\n【二、核心骨架】\n1. 先定卦宫：六十四卦分属乾、兑、离、震、巽、坎、艮、坤八宫，卦宫的五行决定全卦「我」的基准。\n2. 纳甲装地支与六亲：生我者父母、同我者兄弟、我生者子孙、我克者妻财、克我者官鬼。\n3. 世应定位：世爻永远是你自己（求测人），应爻代表对方、目标、环境或客户。\n\n【三、新手第一条铁律】\n先分清静卦还是动卦：没动爻看日月生克与世应；有动爻，一切变数和突破口都在动爻身上（神兆机于动）。' },
      { id:'ly_2', title:'2. 五行生克与反常边界', source:'通用底蕴 · 增删卜易', summary:'不止背木生火，核心在搞懂「木多火塞、燥土不生金」以及六爻与八字的应用差异。',
        content:'【一、底层气机】\n五行是能量的五种运动态：木主生发，火主扩散，土主承载，金主收敛，水主潜藏。\n\n【二、实战判据与反常】\n1. 相生并非一律为吉：木太旺火极微叫「木多火塞」；土太厚金极微叫「土重埋金」；水太泛木无根叫「水多木漂」。\n2. 燥土不生金：夏月未戌带火气，见金反脆克；湿土辰丑晦火生金。\n3. 当令定真假：六爻里生克权由月建、日辰、动爻三级决定，休囚静爻无力生克他爻。' },
      { id:'ly_3', title:'3. 月建与日辰的权限铁律', source:'增删卜易 · 四时旺相章', summary:'月建管当月兴衰，日辰管六爻冲合与长久生克，权限绝不能混为一谈。',
        content:'【一、底层气机】\n月建是当季大环境（提纲），决定六爻基本盘旺相休囚；日辰是当下主宰，拥有全天候生克冲合最高执行权。\n\n【二、实战判据】\n1. 月冲为【月破】：当月无力，但临日辰、得日生合或发动化回头生/化进神属「破而有救」，出月填实即应。\n2. 日冲分两种：冲旺相静爻为【暗动】（如明动有力）；冲休囚静爻为【日破】（散气无用）。\n3. 动爻逢日合为【合绊】（短期牵绊），静爻逢日合为【合起】（唤醒增强）。' },
      { id:'ly_4', title:'4. 六神象意（青龙至玄武）', source:'古筮真诠 · 细节层', summary:'六神绝不能定吉凶，它的真正威力是用来还原现场细节、人品心性与事态氛围。', content:'' }
    ]},
    { stage: '第二阶 · 核心断法（实战主力）', sub: '掌握这五节即可独立上手断卦', items: [
      { id:'ly_5', title:'5. 取用神与世爻兼看总诀', source:'增删卜易 · 用神章', summary:'用神定事情本身好不好，世爻定「你能不能拿到手」，只看一边必断反。',
        content:'【一、核心取用】\n求财利润看妻财；合同中标、考试证书、房产车辆看父母；求职升迁、官司上司看官鬼；治病解忧、客户财源看子孙；竞争同行、合伙分利看兄弟。\n\n【二、世用关系铁律】\n1. 用神旺相但克世，或世爻休囚化回头克：主「机会虽好，我没实力接住，或接了反成拖累」。\n2. 兄弟持世测求财：未必一定破财，若子孙发动生财或财旺生世，反主靠自己操心跑动挣钱。' },
      { id:'ly_6', title:'6. 旬空真假与避空秘诀', source:'增删卜易 · 旬空章', summary:'旺相之空与动而之空只是「时间未到」，忌神落空反而是保命符。',
        content:'【一、真假空辨析】\n1. 假空（必应事）：旺相之空、发动之空、得日辰动爻生扶之空。只管应期，出空、填实、冲空之日兑现。\n2. 真空（到底空）：月破之空、休囚无气又受克之空、伏藏受克之空。\n3. 动不为空，冲空则实。\n\n【二、避空救命】\n忌神发动来克用神时，若用神刚好旬空（或忌神化空），等于用神躲进防空洞避开伤害，短期平安。' },
      { id:'ly_7', title:'7. 化进神、化退神与回头生克', source:'增删卜易 · 进退神章', summary:'变爻决定未来趋势：化进越走越宽，化退虎头蛇尾，忌神化退反为大喜。',
        content:'【一、动变四象】\n1. 化进神（亥化子、寅化卯、巳化午、申化酉、丑化辰、辰化未、未化戌、戌化丑）：由弱转强、规模扩大。\n2. 化退神（子化亥、卯化寅、午化巳、酉化申、辰化丑、未化辰、戌化未、丑化戌）：热情降温、中途撤回；测官司疾病遇官鬼化退反大吉。\n3. 回头生：源源不断助力；回头克：自伤崩盘，哪怕当下月日旺相也极易功败垂成。' },
      { id:'ly_8', title:'8. 暗动、日破与反吟伏吟', source:'增删卜易 · 暗动与反伏吟', summary:'静爻里的隐形发动机，以及一卦反复折腾（反吟）与卡死不动（伏吟）的破解法。', content:'' },
      { id:'ly_8b', title:'9. 六合卦与六冲卦实战用法', source:'增删卜易 · 六冲六合章', summary:'近病逢冲即愈、久病逢冲则危；测合作宜合不宜冲，测散伙官司反喜冲。', content:'' }
    ]},
    { stage: '第三阶 · 高阶精断与分类断法', sub: '多动爻、伏神应期与分事项实战', items: [
      { id:'ly_9', title:'10. 多爻齐动与三合局简化', source:'古筮真诠 · 动变核心', summary:'一卦三四个动爻怎么理清？「剔废爻 → 抓通关 → 定三合」三步秒解。',
        content:'【一、三步简化法】\n1. 剔除无用动爻：动化回头克、化绝、化破且无日月救应者，自顾不暇，先从吉凶主线剔除（留作细节象意）。\n2. 抓连环相生（通关）：如兄弟动克财，但子孙同时发动，构成兄生子、子生财，坏事变好事。\n3. 优先论三合局：三爻齐动或两动一变成三合局时，整体五行力量远大于单个散爻。' },
      { id:'ly_10', title:'11. 飞伏神出伏六法与应期铁律', source:'增删卜易 · 飞伏与应期', summary:'用神不上卦藏在伏神里怎么看，以及断准哪天出结果的 5 条应期铁律。',
        content:'【一、伏神出伏六法】\n1.伏神得日月生扶；2.伏神旺相；3.飞神生伏神；4.动爻生伏神；5.日月动爻冲克飞神；6.飞神空破休囚墓绝。\n\n【二、应期五铁律】\n1. 用神静：逢冲、逢值日应。\n2. 用神动：逢合、逢值日应。\n3. 用神空：出空、填实、冲空日应。\n4. 用神入墓：冲墓日应。\n5. 忌神阻隔：克忌神或通关日应。' },
      { id:'ly_11', title:'12. 求财与合作项目专项断法', source:'增删卜易 · 求财章', summary:'区分稳定薪资、提成销售与合伙投资，看懂子孙财源与兄弟劫财的真假。', content:'' },
      { id:'ly_12', title:'13. 感情婚姻与职场升迁专项断法', source:'古筮真诠 · 分类实战', summary:'如何从同一卦里读出对方真实心态、隐藏竞争对手、复合几率与谈判底牌。', content:'' }
    ]}
  ],
  '八字': [
    { stage: '第一阶 · 零基础筑基（1+1 入门）', sub: '吃透干支本象、十神与藏干根气', items: [
      { id:'bz_1', title:'1. 十天干与十二地支本象', source:'滴天髓 · 天干地支', summary:'甲木参天、丙火太阳、壬水江河——记住干支性格，命盘才不再是一堆冷冰冰的字。',
        content:'【一、十天干直觉象意】\n甲木栋梁刚直、乙木花草柔韧；丙火太阳普照、丁火灯烛专注；戊土城墙厚重、己土田园包容；庚金斧钺刚猛、辛金珠玉精致；壬水江河奔放、癸水雨露细腻。\n\n【二、十二地支与四季】\n寅卯辰为春木、巳午未为夏火、申酉戌为秋金、亥子丑为冬水。辰戌丑未为四墓库，既主土性，也暗藏余气与仓库。' },
      { id:'bz_2', title:'2. 十神心性与现代实战象意', source:'子平真诠 · 十神篇', summary:'跳出刻板印象，读懂十神在职场、合作和感情里的真实投射。',
        content:'【一、现代实战象意】\n1. 正官重规则体面；七杀主高压野心与破局魄力（食神制杀或印星化杀反成大器）。\n2. 食神主温和才华与稳定输出；伤官主锋芒颠覆与强表达欲（最忌无制撞正官）。\n3. 正财主稳健积累；偏财主风口资源与大起大落。\n4. 正印主贵人学历安全感；偏印主冷门直觉与深度钻研（忌旺夺食神）。' },
      { id:'bz_3', title:'3. 地支藏干、人元司令与根气', source:'子平真诠 · 藏干篇', summary:'为什么天干虚浮无根就不成大气候？搞懂地支里藏着的本气、中气与余气。', content:'' }
    ]},
    { stage: '第二阶 · 核心断法（格局、调候与化解）', sub: '告别盲目数五行，直击命局核心', items: [
      { id:'bz_5', title:'4. 月令格局与寒暖调候为急', source:'穷通宝鉴 · 滴天髓', summary:'看八字先看冬暖夏润（调候）与月令格局成败，绝不盲目「缺啥补啥」。',
        content:'【一、调候为急】\n冬生（亥子丑月）冰天雪地急需丙丁火暖局；夏生（巳午未月）炎燥焦枯急需壬癸水润根。\n\n【二、顺用与逆用】\n财官印食四吉神当令宜顺用生护；杀伤劫刃四凶神当令宜逆用制化（如伤官配印、食神制杀）。' },
      { id:'bz_6', title:'5. 地支刑冲合害与暗合优先级', source:'滴天髓 · 盲派理法', summary:'三合、六合、六冲、相穿、相刑同时出现时，谁先起作用、谁破坏力最隐蔽？',
        content:'【一、作用铁律】\n1. 紧贴力量最大，隔位减半，遥隔极弱。\n2. 冲能解合、合能解冲。\n3. 相穿（子未、丑午、寅巳、卯辰、申亥、酉戌）破坏力极隐蔽，在婚姻宫或财官位易主暗生内耗。\n4. 辰戌丑未四墓库藏财官时，逢冲反主开库爆发。' },
      { id:'bz_7', title:'6. 比劫夺财、伤官见官与枭神夺食化解', source:'八字实战化解', summary:'遇到这三大高频凶格时，实战怎么看通关救应与现实规避策略？', content:'' }
    ]},
    { stage: '第三阶 · 分类实战专题（事业/婚恋/学业/岁运）', sub: '落到具体事项与流年应期', items: [
      { id:'bz_9', title:'7. 大运流年与岁运并临引动铁律', source:'命理实战总诀', summary:'原局是车，大运是路，流年是红绿灯：看懂伏吟、反吟与岁运并临的真实吉凶。',
        content:'【一、引动规则】\n1. 原局本没有的，流年难凭空造大局；大事发生往往是流年把原局里的财官或夫妻宫引动、合出或冲开。\n2. 伏吟主反复停滞或双份变动；反吟（天克地冲）主剧烈换赛道、换城市或情感大转折。\n3. 岁运并临未必凶，核心看这个干支是喜神还是忌神。' },
      { id:'bz_10', title:'8. 事业财运与适合赛道断法', source:'子平实战专题', summary:'看一个人适合打工拿死工资、考编体制内，还是做销售创业整合资源。', content:'' },
      { id:'bz_11', title:'9. 婚姻感情与配偶宫实战', source:'命理实战专题', summary:'看配偶星、夫妻宫刑冲穿合，以及婚期与情感波动的流年信号。', content:'' },
      { id:'bz_12', title:'10. 读书学历与考运断法', source:'命理实战专题', summary:'印星、食伤与官杀如何配合看学习耐力、考场发挥与学历层次。', content:'' }
    ]}
  ],
  '奇门': [
    { stage: '第一阶 · 筑基与四层读盘', sub: '九宫、三奇六仪、八门九星八神', items: [
      { id:'qm_1', title:'1. 洛书九宫与三奇六仪排布', source:'奇门遁甲统宗', summary:'搞懂九宫方位，以及乙丙丁三奇、戊己庚辛壬癸六仪的实战象意。', content:'' },
      { id:'qm_2', title:'2. 八门、九星与八神四层骨架', source:'奇门遁甲统宗', summary:'按「八门看人事、九星看大势、八神看暗力、天干看细节」四层读盘。',
        content:'【一、四层读盘顺序】\n1. 八门（人事核心）：开（启动）、休（贵人）、生（利润）三吉门；伤（竞争）、杜（隐秘技术）、景（方案文书）、死（停滞地产）、惊（口舌）。\n2. 九星（天时大势）：天心谋略、天辅文教、天任稳健；天芮主病灶问题，天蓬主冒险破财。\n3. 八神（暗中气场）：值符大贵人、六合合作中介、太阴暗助、九天高调远行、九地稳守、白虎压力、玄武暧昧欺瞒、螣蛇纠缠虚惊。' }
    ]},
    { stage: '第二阶 · 实战核心断法', sub: '取用神、四害警示与谈判策略', items: [
      { id:'qm_3', title:'3. 日干、时干与年命取用铁律', source:'奇门实战心法', summary:'日干是我、时干是事、年命定最终个人落点，看三宫生克定成败。', content:'' },
      { id:'qm_4', title:'4. 奇门四害：门迫、击刑、入墓、空亡', source:'奇门遁甲实战', summary:'盘面上标红的迫、刑、墓、空到底代表什么现实卡点，遇到怎么化解？', content:'' }
    ]}
  ],
  '梅花': [
    { stage: '第一阶 · 筑基与体用生克', sub: '八卦类象与本互变三卦流程', items: [
      { id:'mh_1', title:'1. 先天八卦数与万物类象', source:'梅花易数原典', summary:'乾一兑二离三震四巽五坎六艮七坤八，记熟八卦对应的身体、人物、物品与颜色。', content:'' },
      { id:'mh_2', title:'2. 体用生克与本互变三卦流程', source:'梅花易数原典', summary:'静为体（我）、动为用（事），本卦看开端、互卦看过程、变卦看最终结局。',
        content:'【一、核心骨架】\n1. 动爻所在半卦为【用卦】，静的那半卦为【体卦】。\n2. 五种生克：用生体大吉、体用比和顺遂、体克用费力可成、体生用耗泄破财、用克体受阻受损。\n3. 必须三卦连看：本卦体克用但变卦反克体，必主虎头蛇尾。\n4. 紧扣月令旺衰：春木体纵遇秋金用克，在春月木旺金囚反克不动。' }
    ]},
    { stage: '第二阶 · 外应与应期', sub: '一念起卦与精准落点', items: [
      { id:'mh_3', title:'3. 梅花外应与应期推算心法', source:'梅花实战', summary:'声音、颜色、方位小插曲怎么当外应直断，以及结合行坐卧态定快慢应期。', content:'' }
    ]}
  ],
  '六壬': [
    { stage: '第一阶 · 筑基与核心断法', sub: '四课三传、十二天将与毕法赋', items: [
      { id:'lr_1', title:'1. 月将、贵人与四课三传结构', source:'大六壬指南', summary:'搞懂干上神（人）、支上神（事/宅），以及初传发端、中传过程、末传归宿。', content:'' },
      { id:'lr_2', title:'2. 十二天将与九宗门课体精要', source:'六壬大全', summary:'青龙白虎朱雀玄武核心象意，以及贼克、比用、涉害、遥克等发传纲领。', content:'' }
    ]}
  ],
  '紫微': [
    { stage: '第一阶 · 筑基与核心断法', sub: '三方四正、十四主星与四化飞星', items: [
      { id:'zw_1', title:'1. 十二宫位、三方四正与十四主星', source:'紫微斗数全书', summary:'看命宫必须同时看迁移、官禄、财帛，分辨紫府武相与杀破狼核心气质。', content:'' },
      { id:'zw_2', title:'2. 禄权科忌四化与大限流年叠宫', source:'飞星紫微', summary:'化禄财源、化权掌控、化科贵人、化忌卡点，以及三盘叠宫定位应事。', content:'' }
    ]}
  ],
  '风水': [
    { stage: '第一阶 · 峦头与理气实战', sub: '形法、二十四山与玄空飞星', items: [
      { id:'fs_1', title:'1. 峦头形法与商品房户型避坑', source:'阳宅三要', summary:'先看户型缺角、穿堂煞、门冲灶等肉眼可见的形峦问题与务实化解。', content:'' },
      { id:'fs_2', title:'2. 二十四山罗盘实测与玄空九宫飞星', source:'沈氏玄空学', summary:'避开磁场干扰测准坐山朝向，掌握八白九紫催旺与五黄二黑宜静铁律。', content:'' }
    ]}
  ]
};

function getMergedStudyKB() {
  const res = {};
  CATEGORIES.forEach(cat => {
    const stages = JSON.parse(JSON.stringify(LADDER_KB[cat] || []));
    const customs = (state.customDict || []).filter(x => x.group === cat || (x.group || '').startsWith(cat));
    if (customs.length) {
      stages.push({
        stage: '自扩专题 · AI 查漏补缺与私藏精讲', sub: '已永久存入你本地断法库的补充章节',
        items: customs.map(c => ({ id: c.id, title: c.name, source: c.source || 'AI 查漏补缺', summary: (c.content || '').replace(/\n+/g, ' ').slice(0, 56) + '...', content: c.content }))
      });
    }
    res[cat] = stages;
  });
  return res;
}

function getAllFlatArticlesForCat(cat) {
  const stages = getMergedStudyKB()[cat] || [];
  const flat = [];
  stages.forEach(st => st.items.forEach(it => flat.push({ ...it, cat, stage: st.stage })));
  return flat;
}

function switchStudySub(sub) {
  ensureStudyHeaderPracticeFirst();
  state.studySub = ['cases', 'gua64', 'xiang', 'rules'].includes(sub) ? sub : 'cases';
  const idxMap = { cases: 0, gua64: 100, xiang: 200, rules: 300 };
  const sl = document.getElementById('studySlider');
  if (sl) sl.style.transform = `translateX(${idxMap[state.studySub] || 0}%)`;
  document.querySelectorAll('#view-study .seg-btn').forEach(b => b.classList.toggle('active', b.dataset.ssub === state.studySub));
  renderStudyView();
}

function renderStudyView() {
  ensureStudyHeaderPracticeFirst();
  const wrap = document.getElementById('studyScrollArea');
  if (!wrap) return;
  if (state.studySub === 'cases' && typeof renderCasesListView === 'function') {
    renderCasesListView(wrap);
  } else if (state.studySub === 'xiang' && typeof renderXiangCombineView === 'function') {
    renderXiangCombineView(wrap);
  } else if (state.studySub === 'rules' && typeof renderRulesCheatSheetView === 'function') {
    renderRulesCheatSheetView(wrap);
  } else if (typeof renderGua64StudyView === 'function') {
    renderGua64StudyView(wrap);
  }
}

const LOOK_PIPELINE = {
  '六爻': [
    { step: 1, title: '先定用神，兼看世爻', brief: '用神看事情本身成不成，世爻看你接不接得住；只看一边必断反。', artId: 'ly_5', drillTag: '取用神与世应' },
    { step: 2, title: '查月建日辰定旺衰根基', brief: '月建定当月大势（临/旺/休/破），日辰管全天候生克冲合（暗动/日破/救破）。', artId: 'ly_3', drillTag: '月破与救应' },
    { step: 3, title: '抓动爻与变爻看未来趋势', brief: '神兆机于动：先剔废爻（回头克无救），再看化进退神、回头生克与连环通关。', artId: 'ly_7', drillTag: '化进退神与回头克' },
    { step: 4, title: '核查旬空、飞伏与六冲六合', brief: '分辨真假空（动不为空、旺不为空），查用神不上卦的伏神出伏条件与三合局。', artId: 'ly_6', drillTag: '旬空真假' },
    { step: 5, title: '六神还原细节，五铁律定应期', brief: '青龙白虎只断细节心态不定吉凶；静逢冲值、动逢合值、空逢填冲、墓逢冲开。', artId: 'ly_10', drillTag: '应期断法' }
  ],
  '八字': [
    { step: 1, title: '看月令提纲定日主基本盘', brief: '月支占全盘三成以上力量，先看日主得令与否及地支藏干根气，不盲目数五行个数。', artId: 'bz_3', drillTag: '月令格局' },
    { step: 2, title: '首重寒暖燥湿（调候为急）', brief: '冬生（亥子丑）先求丙丁火暖局，夏生（巳午未）先求壬癸水润根，绝不机械缺啥补啥。', artId: 'bz_5', drillTag: '寒暖调候' },
    { step: 3, title: '辨原局刑冲合穿与紧贴优先级', brief: '紧贴作用最大，相穿最易暗耗（尤其夫妻宫），四墓库逢冲要分清是开财官库还是破根。', artId: 'bz_6', drillTag: '刑冲穿合' },
    { step: 4, title: '定十神格局与凶格化解', brief: '财官印食宜顺用护卫，杀伤劫刃宜逆用制化（如食神制杀、伤官配印、比劫用食伤通关）。', artId: 'bz_7', drillTag: '凶格化解' },
    { step: 5, title: '落到大运流年看引动应期', brief: '原局是车、大运是路、流年是红绿灯：大事多在流年合出、冲开原局财官或夫妻宫时触发。', artId: 'bz_9', drillTag: '岁运并临与引动' }
  ]
};

const CONFUSE_PAIRS = {
  '六爻': [
    { title: '暗动 vs 日破', tag: '暗动与日破', leftTitle: '暗动（有力）', leftText: '旺相的静爻被日辰相冲；如明动一样有力，主暗中促成、私下推进或突现转机。', rightTitle: '日破（无用）', rightText: '休囚无气的静爻被日辰冲克；散气无力，若用神日破且无动爻救应多主落空。', keyRule: '只看静爻在月建是不是旺相：旺冲为暗动，衰冲为日破。' },
    { title: '假空 vs 真空', tag: '旬空真假', leftTitle: '假空（必应事）', leftText: '旺相之空、发动之空、得日辰/动爻生扶之空；仅主时间未到，出空/填实/冲空即应。', rightTitle: '真空（到底空）', rightText: '月破之空、休囚无气又受克之空、伏藏受克之空；属于真落空难成。', keyRule: '《增删卜易》铁律：动不为空，旺不为空，冲空则实。' },
    { title: '月破有救 vs 真破', tag: '月破与救应', leftTitle: '破而有救', leftText: '虽被月冲，但临日辰、得日生合、或自身发动化回头生/化进神；出月填实可成。', rightTitle: '彻底真破', rightText: '月破又休囚无日救，或再遭动爻克伤、动化回头克/化退；短期与长远皆无力。', keyRule: '见月破先别急着判死刑，第一时间查日辰有没有生、临、合。' },
    { title: '化进神 vs 化退神', tag: '化进退神', leftTitle: '化进神（增强）', leftText: '亥→子、寅→卯、巳→午、申→酉、丑→辰→未→戌；用神化进大吉，忌神化进大凶。', rightTitle: '化退神（衰退）', rightText: '子→亥、卯→寅、午→巳、酉→申；用神化退虎头蛇尾，忌神化退（测病/官司）反大吉。', keyRule: '先分清动爻是用神还是忌神，切忌一见化退就断凶！' },
    { title: '六冲卦：近病 vs 久病', tag: '六冲六合', leftTitle: '近病 / 官司 / 散伙', leftText: '近病逢六冲主病气速散、好得快；测官司纠纷或摆脱烂桃花，六冲反利迅速了断。', rightTitle: '久病 / 合作 / 婚恋', rightText: '久病逢六冲主元气冲散危重；测长期合作、求职稳定、婚姻感情，六冲多主难久。', keyRule: '六冲代表「快散、速断、难久」，吉凶全看问的事情喜不喜散。' }
  ],
  '八字': [
    { title: '寒暖调候 vs 机械补缺', tag: '寒暖调候', leftTitle: '调候为急（正解）', leftText: '冬生（亥子丑）寒冻急需丙丁火暖局；夏生（巳午未）炎燥急需壬癸水润根。', rightTitle: '缺啥补啥（误区）', rightText: '只数八字缺某个五行就乱补，如冬月乙木缺金盲目补金，反致金生水旺冻伤寒木。', keyRule: '《穷通宝鉴》核心：先调寒暖燥湿，再论五行平衡。' },
    { title: '相穿暗耗 vs 六冲明动', tag: '刑冲穿合', leftTitle: '地支相穿（隐蔽）', leftText: '子未、丑午、寅巳、卯辰、申亥、酉戌；表面平和，暗中内耗、沟通错频或突发变脸。', rightTitle: '地支六冲（显性）', rightText: '子午、丑未、寅申、卯酉、辰戌、巳亥；变动摆在明面上，换城、换岗、直面冲突。', keyRule: '婚姻宫逢穿比逢冲更易长期内耗，需重点提醒沟通边界。' },
    { title: '冲开财官库 vs 冲破根基', tag: '墓库逢冲', leftTitle: '身强冲库（发财/升迁）', leftText: '日主强旺能担财官，财官藏于辰戌丑未墓库未透干，岁运逢冲反主开库爆发。', rightTitle: '身弱冲根（动荡破耗）', rightText: '日主偏弱全靠墓库里一点余气扎根，逢冲反主根基松动、压力骤增或破财。', keyRule: '开库吉凶核心看日主担不担得起，以及库里藏的是喜还是忌。' },
    { title: '岁运并临：喜神 vs 忌神', tag: '岁运并临', leftTitle: '喜用并临（双倍助力）', leftText: '流年大运干支相同且为喜用神，能量倍增，反主升迁、大额回款或人生跃迁。', rightTitle: '忌神并临（双倍压力）', rightText: '干支恰为忌神且刑冲日主或用神，才需提前防守、降低杠杆与情绪风险。', keyRule: '岁运并临只是「放大镜」，绝不是一律主灾。' }
  ]
};

function renderDuanfaLibrary(wrap) {
  const cat = state.studyCat || '六爻';
  const hasRichStruct = Boolean(LOOK_PIPELINE[cat]);
  const defaultTab = hasRichStruct ? 'pipeline' : 'ladder';
  const subTab = state.duanfaSubTab || defaultTab;
  const stages = getMergedStudyKB()[cat] || [];
  const extraLabel = cat === '八字' ? '六十甲子' : '六十四卦';

  let bodyHtml = '';
  if (hasRichStruct && subTab === 'pipeline') {
    const steps = LOOK_PIPELINE[cat] || [];
    bodyHtml = `
      <div class="card" style="padding:12px 14px;margin-bottom:11px;background:var(--accent-soft);border-color:transparent;">
        <div style="font-size:13.5px;color:var(--accent);font-weight:700;margin-bottom:3px;">${cat}实战看盘五步流（拿到盘按顺序看，不乱阵脚）</div>
        <div style="font-size:12.5px;color:var(--text-2);line-height:1.55;">每一步都可以直接点开对应精讲，或一键进入「定向特训」专门刷这一步的题。</div>
      </div>
      ${steps.map(st => `
        <div class="pipeline-step">
          <div class="pipeline-num">${st.step}</div>
          <div style="flex:1;min-width:0;">
            <div style="font-family:'Songti SC',serif;font-size:15.5px;font-weight:700;margin-bottom:4px;">${escapeHtml(st.title)}</div>
            <div style="font-size:13px;color:var(--text-2);line-height:1.62;margin-bottom:8px;">${escapeHtml(st.brief)}</div>
            <div style="display:flex;gap:7px;flex-wrap:wrap;">
              <button class="pill-mini xs accent" onclick="openArticleById('${cat}','${st.artId}')">看精讲 ›</button>
              <button class="pill-mini xs" onclick="openTargetedDrillSheet('${escapeHtml(st.drillTag)}')">特训此步</button>
            </div>
          </div>
        </div>
      `).join('')}
    `;
  } else if (hasRichStruct && subTab === 'compare') {
    const pairs = CONFUSE_PAIRS[cat] || [];
    bodyHtml = `
      <div style="font-size:12.5px;color:var(--text-3);margin:0 2px 10px;">把实战中最容易断反的成对概念放在一起对照，一图分清边界：</div>
      ${pairs.map(p => `
        <div class="compare-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <strong style="font-family:'Songti SC',serif;font-size:16px;">${escapeHtml(p.title)}</strong>
            <button class="pill-mini xs accent" onclick="openTargetedDrillSheet('${escapeHtml(p.tag)}')">去练此考点 ▸</button>
          </div>
          <div class="compare-grid">
            <div class="compare-col">
              <div class="compare-col-title" style="color:var(--accent);">${escapeHtml(p.leftTitle)}</div>
              <div style="color:var(--text-2);">${escapeHtml(p.leftText)}</div>
            </div>
            <div class="compare-col">
              <div class="compare-col-title" style="color:var(--seal);">${escapeHtml(p.rightTitle)}</div>
              <div style="color:var(--text-2);">${escapeHtml(p.rightText)}</div>
            </div>
          </div>
          <div style="font-size:12.5px;padding:7px 10px;border-radius:10px;background:var(--accent-soft);color:var(--accent);line-height:1.55;">
            <strong>一句铁律：</strong>${escapeHtml(p.keyRule)}
          </div>
        </div>
      `).join('')}
    `;
  } else if (cat === '八字' && subTab === 'jiazi') {
    const selJz = state.selJiazi || '甲子';
    const cachedJz = state.settings.kbGenCache?.['jz_' + selJz] || '';
    bodyHtml = `
      <div class="card" style="padding:14px;">
        <div class="card-head" style="margin-bottom:8px;">
          <span class="card-title">六十甲子日柱速查</span>
          <span style="font-size:12px;color:var(--text-3);">点任意日柱看精解</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:6px;max-height:176px;overflow-y:auto;padding-bottom:4px;">
          ${SIXTY_JIAZI.map(gz => `<button class="chip ${selJz===gz?'accent':''}" style="padding:6px 2px;font-size:12.5px;justify-content:center;" onclick="state.selJiazi='${gz}';renderStudyView()">${gz}</button>`).join('')}
        </div>
      </div>
      <div class="card">
        <div class="card-head">
          <span class="card-title">${selJz}日柱 · 实战精解</span>
          <span class="pill-mini xs ${cachedJz?'accent':''}">${cachedJz?'已详编':'速查摘要'}</span>
        </div>
        <div style="font-size:14.8px;line-height:1.85;margin-bottom:12px;">
          ${cachedJz ? formatRichText(cachedJz) : escapeHtml(getJiaziBrief(selJz))}
        </div>
        <div style="display:flex;gap:8px;">
          <button class="btn-primary" style="flex:1;padding:10px;" id="genJiaziBtn" onclick="generateJiaziDeepNote('${selJz}')">${cachedJz ? '重新精编此日柱' : 'AI 展开完整男女命与婚财断法'}</button>
          <button class="btn-secondary" style="padding:10px 14px;" onclick="saveJiaziToNote('${selJz}')">存笔记</button>
        </div>
      </div>
    `;
  } else if (cat === '六爻' && subTab === 'hex64') {
    const kw = (state.hex64Search || '').trim();
    const list = (HEX_DATA?.list || []).filter(h => !kw || h.name.includes(kw) || h.palaceName.includes(kw));
    bodyHtml = `
      <div style="margin-bottom:10px;">
        <input type="text" class="form-input" placeholder="搜卦名或卦宫（如：泰、坎、乾宫）..." value="${escapeHtml(kw)}" oninput="state.hex64Search=this.value;renderStudyView()" />
      </div>
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;">
        ${list.map(h => `
          <div class="study-card" style="margin-bottom:0;padding:12px;" onclick="openHex64Detail('${h.key}')">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong style="font-size:15px;">${escapeHtml(h.name)}</strong>
              <span style="font-size:11.5px;color:var(--text-3);">${escapeHtml(h.palaceName)}</span>
            </div>
            <div style="font-size:12px;color:${h.isChong?'var(--seal)':(h.isHe?'var(--accent)':'var(--text-2)')};margin-top:4px;font-weight:${(h.isChong||h.isHe)?'600':'400'};">${h.isChong?'六冲卦':(h.isHe?'六合卦':'常卦')} · 点开看断法象意</div>
          </div>
        `).join('')}
      </div>
    `;
  } else {
    const gapList = state.kbGapSuggestions?.[cat] || [];
    bodyHtml = `
      <div class="card" style="padding:12px 14px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;gap:10px;">
        <div style="font-size:13px;color:var(--text-2);line-height:1.5;">觉得【${cat}】断法库还不够全？让参悟对照完整大纲自动扫描缺了哪些知识点。</div>
        <button class="pill-mini accent" style="flex-shrink:0;" id="scanKbGapBtn" onclick="scanKbGapsWithAI('${cat}')">AI 查漏补缺</button>
      </div>
      ${gapList.length ? `
        <div class="card" style="border-color:var(--accent);padding:13px 14px;margin-bottom:12px;">
          <div class="card-head" style="margin-bottom:8px;">
            <span class="card-title" style="color:var(--accent);">AI 扫描出的【${cat}】缺失知识点</span>
            <button style="font-size:12px;color:var(--text-3);" onclick="state.kbGapSuggestions['${cat}']=[];renderStudyView()">收起</button>
          </div>
          ${gapList.map((g, idx) => `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--border);">
              <div style="flex:1;min-width:0;">
                <div style="font-size:14px;font-weight:600;">${escapeHtml(g.title)}</div>
                <div style="font-size:12px;color:var(--text-3);margin-top:2px;">${escapeHtml(g.reason)}</div>
              </div>
              <button class="pill-mini xs accent" onclick="addGapTopicToKB('${cat}', ${idx}, this)">一键补入</button>
            </div>
          `).join('')}
        </div>
      ` : ''}
      ${stages.map(st => `
        <div class="stage-head"><span class="stage-title">${escapeHtml(st.stage)}</span><span class="stage-sub">${escapeHtml(st.sub)}</span></div>
        ${st.items.map(art => {
          const hasText = Boolean((art.content && art.content.trim()) || state.settings.kbGenCache?.[art.id]);
          return `<div class="study-card" onclick="openArticleById('${cat}','${art.id}')">
            <div class="study-card-top">
              <span class="study-card-title">${escapeHtml(art.title)}</span>
              <span class="pill-mini xs ${hasText?'accent':''}">${hasText ? '已备干货' : '点开精编'}</span>
            </div>
            <div class="study-card-sub">${escapeHtml(art.summary)}</div>
            <div class="study-card-foot">
              <span>出处：${escapeHtml(art.source || '经典理法')}</span>
              <span style="color:var(--accent);font-weight:600;">进入精读 ›</span>
            </div>
          </div>`;
        }).join('')}
      `).join('')}
    `;
  }

  const subTabsHtml = hasRichStruct ? `
    <div class="cat-strip" style="padding:0 0 10px;">
      <button class="chip ${subTab==='pipeline'?'accent':''}" onclick="state.duanfaSubTab='pipeline';renderStudyView()">看盘思路</button>
      <button class="chip ${subTab==='compare'?'accent':''}" onclick="state.duanfaSubTab='compare';renderStudyView()">易混对照</button>
      <button class="chip ${subTab==='ladder'?'accent':''}" onclick="state.duanfaSubTab='ladder';renderStudyView()">阶梯详目</button>
      <button class="chip ${(subTab==='hex64'||subTab==='jiazi')?'accent':''}" onclick="state.duanfaSubTab='${cat==='八字'?'jiazi':'hex64'}';renderStudyView()">${extraLabel}</button>
    </div>
  ` : '';

  wrap.innerHTML = `
    <div class="cat-strip" style="padding:0 0 8px;">
      ${getVisibleCategories().map(c => `<button class="cat-pill ${c===cat?'active':''}" onclick="state.studyCat='${c}';state.duanfaSubTab=LOOK_PIPELINE['${c}']?(['pipeline','compare','ladder'].includes(state.duanfaSubTab)?state.duanfaSubTab:'pipeline'):'ladder';savePracticeProgress();renderStudyView()">${c}</button>`).join('')}
    </div>
    ${subTabsHtml}
    ${bodyHtml}
  `;
}

async function generateJiaziDeepNote(gz) {
  if (!ensureApiKey()) return;
  const btn = document.getElementById('genJiaziBtn'); if (btn) { btn.disabled = true; btn.textContent = '正在精编此日柱...'; }
  try {
    const prompt = `请你作为资深子平八字老师，深度精讲【${gz}日柱】。
要求按以下四部分输出，讲透大白话、结合现代生活、严禁星号：
【一、干支组合与核心性格】
【二、事业财运与适合赛道】
【三、婚恋特点与配偶宫要点】（分男女命简要点出）
【四、实战避坑与调候要点】`;
    const out = (await callLLM([{ role: 'user', content: prompt }], { tier: 'flash' })).replace(/\*/g, '').trim();
    if (!state.settings.kbGenCache) state.settings.kbGenCache = {};
    state.settings.kbGenCache['jz_' + gz] = out;
    await saveSettingsMeta();
    renderStudyView();
    showToast(`${gz}日柱精解已永久缓存`);
  } catch (e) { showToast('生成失败：' + e.message); if (btn) { btn.disabled = false; btn.textContent = '重试精编'; } }
}

function saveJiaziToNote(gz) {
  const txt = state.settings.kbGenCache?.['jz_' + gz] || getJiaziBrief(gz);
  createAndOpenNote({ title: `六十甲子 · ${gz}日柱精解`, body: txt });
}

function openHex64Detail(hexKey) {
  const h = HEX_DATA?.byKey?.[hexKey]; if (!h) return;
  state.activeArticle = {
    id: 'hex64_' + hexKey, cat: '六爻', stage: `六十四卦速查 · ${h.palaceName}`,
    title: `${h.name}（${h.isChong?'六冲':(h.isHe?'六合':'常卦')}）`,
    summary: `本卦属${h.palaceName}，点下方可由 AI 生成实战象意、求财/感情/事业断法要点并永久缓存。`,
    content: ''
  };
  state.activeArticleSource = '通用精讲';
  renderArticleOverlay();
  openOverlay('articleOverlay');
}

async function scanKbGapsWithAI(cat) {
  if (!ensureApiKey()) return;
  const btn = document.getElementById('scanKbGapBtn'); if (btn) { btn.disabled = true; btn.textContent = '扫描中...'; }
  const existingTitles = getAllFlatArticlesForCat(cat).map(x => x.title).join('、');
  try {
    const prompt = `你是严谨的【${cat}】课程总编。用户目前的阶梯断法库已有以下篇目：
${existingTitles}

请对照「从零基础入门到高阶实战」的完整知识体系，挑出 5 个目前最缺失、且实战中极其高频的关键知识点。
严格按下面格式输出 5 行（每行用 || 隔开标题和缺失理由，严禁星号）：
知识点标题||一句话说明为什么必学`;
    const out = (await callLLM([{ role: 'user', content: prompt }], { tier: 'flash' })).replace(/\*/g, '').trim();
    const parsed = out.split('\n').map(ln => ln.trim()).filter(ln => ln.includes('||')).slice(0, 6).map(ln => {
      const [t, r] = ln.split('||');
      return { title: (t || '').replace(/^[\d.\s]+/, '').trim(), reason: (r || '').trim() };
    }).filter(x => x.title);
    if (!state.kbGapSuggestions) state.kbGapSuggestions = {};
    state.kbGapSuggestions[cat] = parsed;
    renderStudyView();
    showToast(`已扫出 ${parsed.length} 个可补充知识点`);
  } catch (e) { showToast('扫描失败：' + e.message); }
  finally { if (btn) { btn.disabled = false; btn.textContent = 'AI 查漏补缺'; } }
}

async function addGapTopicToKB(cat, idx, btnEl) {
  if (!ensureApiKey()) return;
  const item = state.kbGapSuggestions?.[cat]?.[idx]; if (!item) return;
  if (btnEl) { btnEl.disabled = true; btnEl.textContent = '编写中...'; }
  try {
    const content = (await callLLM([{ role: 'user', content: `请为【${cat}】断法库编写一篇扎实的补充讲义：《${item.title}》（补充原因：${item.reason}）。必须按【一、零基础白话定义】【二、核心判据与实战口诀】【三、真实案例与易错反例】三段写透，讲人话，严禁星号。` }], { tier: 'flash' })).replace(/\*/g, '').trim();
    state.customDict.push({ id: uid('dct'), group: cat, name: item.title, source: 'AI 查漏补缺', content, createdAt: Date.now() });
    await dbPut('meta', { id: 'customDict', data: state.customDict });
    await markDirty();
    state.kbGapSuggestions[cat].splice(idx, 1);
    renderStudyView();
    showToast(`已将《${item.title}》补入${cat}断法库`);
  } catch (e) {
    showToast('补入失败：' + e.message);
    if (btnEl) { btnEl.disabled = false; btnEl.textContent = '重试补入'; }
  }
}

function openArticleById(cat, artId) {
  const flat = getAllFlatArticlesForCat(cat);
  const idx = flat.findIndex(x => x.id === artId);
  if (idx < 0) return;
  state.activeArticle = { ...flat[idx], idxInCat: idx, totalInCat: flat.length };
  state.activeArticleSource = '通用精讲';
  renderArticleOverlay();
  openOverlay('articleOverlay');
  markStudyFootprint();
}
function openNextLadderArticle() {
  const art = state.activeArticle; if (!art) return;
  const flat = getAllFlatArticlesForCat(art.cat);
  const next = flat[art.idxInCat + 1];
  if (!next) return showToast('已学完本门当前全部阶梯课程！');
  openArticleById(art.cat, next.id);
}

function renderArticleOverlay() {
  const art = state.activeArticle; if (!art) return;
  document.getElementById('articleOverlayTitle').textContent = `${art.cat} · ${art.title}`;
  const defaultBooksByCat = {
    '六爻': ['《增删卜易》','《古筮真诠》'],
    '八字': ['《穷通宝鉴》','《滴天髓》','《子平真诠》'],
    '奇门': ['《奇门遁甲统宗》','《御定奇门宝鉴》'],
    '梅花': ['《梅花易数》'],
    '六壬': ['《大六壬指南》','《毕法赋》'],
    '紫微': ['《紫微斗数全书》'],
    '风水': ['《沈氏玄空学》','《阳宅三要》']
  };
  const userBooks = state.books.filter(b => b.category === art.cat || b.category === '其他').map(b => `《${b.title}》`);
  const sources = Array.from(new Set(['通用精讲', ...(defaultBooksByCat[art.cat] || []), ...userBooks]));

  let bodyContent = '';
  if (state.activeArticleSource === '通用精讲') {
    bodyContent = (art.content && art.content.trim()) ? art.content : (state.settings.kbGenCache?.[art.id] || '');
  } else {
    bodyContent = state.settings.articleSourceCache?.[`${art.id}_${state.activeArticleSource}`] || '';
  }

  document.getElementById('articleOverlayBody').innerHTML = `
    <div style="margin-bottom:14px;">
      <div style="font-size:12px;color:var(--accent);font-weight:600;margin-bottom:4px;">${escapeHtml(art.stage || art.cat)}</div>
      <div style="font-family:'Songti SC',serif;font-size:22px;font-weight:700;line-height:1.35;">${escapeHtml(art.title)}</div>
      <div style="font-size:12px;color:var(--text-3);margin-top:6px;">点下方流派或你书房原书，切换对照不同典籍的观点：</div>
      <div class="cat-strip" style="padding:8px 0 4px;">
        ${sources.map(s => `<button class="chip ${state.activeArticleSource===s?'accent':''}" onclick="switchArticleSource('${escapeHtml(s)}')">${escapeHtml(s)}</button>`).join('')}
      </div>
    </div>
    <div class="card" style="padding:19px 17px;font-size:15.5px;line-height:1.9;">
      ${bodyContent ? formatRichText(bodyContent) : (
        state.activeArticleSource === '通用精讲'
          ? `<div class="empty-box" style="padding:26px 8px;"><p>这是【${escapeHtml(art.cat)}】断法库的细分精讲。<br/>点下方按钮，AI 按课本级三层结构（白话定义 / 核心判据与口诀 / 实战案例与易错反例）为你编写长文，生成一次即永久保存在本地。</p><button class="btn-primary" id="genKbLessonBtn" onclick="generateKbArticleOnDemand()">一键生成本节精讲（永久缓存）</button></div>`
          : `<div class="empty-box" style="padding:26px 8px;"><p>从 ${escapeHtml(state.activeArticleSource)} 中提取关于「${escapeHtml(art.title)}」的原书观点与差异对比（生成一次永久缓存）</p><button class="btn-primary" id="fetchSrcBtn" onclick="fetchArticleSourceView()">提取 ${escapeHtml(state.activeArticleSource)} 观点</button></div>`
      )}
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:4px;">
      <button class="btn-secondary" onclick="askCanwuAboutArticle()">就这节问参悟</button>
      <button class="btn-primary" style="padding:10px;" onclick="openNextLadderArticle()">学完，下一节 ›</button>
    </div>
  `;
}

async function generateKbArticleOnDemand() {
  if (!ensureApiKey()) return;
  const art = state.activeArticle; if (!art) return;
  const btn = document.getElementById('genKbLessonBtn'); if (btn) { btn.disabled = true; btn.textContent = '正在编写课本级精讲...'; }
  try {
    const prompt = `你是一位严谨扎实的${art.cat}专业老师，正在编写从零基础到进阶的系统教材。
请为这一节编写一篇扎实、易懂、不浮于表面的深度讲义：
章节：《${art.title}》（所属阶段：${art.stage}，核心概要：${art.summary}）
要求：
1. 必须按【一、零基础白话定义】【二、核心判据与实操口诀】【三、真实小案例与新手必避误区】三大部分写透。
2. 讲人话、举具体干支/爻位例子、绝不讲空话套话，严禁使用星号符号。`;
    const out = (await callLLM([{ role: 'user', content: prompt }], { tier: 'flash' })).replace(/\*/g, '').trim();
    if (!state.settings.kbGenCache) state.settings.kbGenCache = {};
    state.settings.kbGenCache[art.id] = out;
    await saveSettingsMeta();
    renderArticleOverlay();
    showToast('本节精讲已永久存入本地断法库');
  } catch (e) { showToast('生成失败：' + e.message); if (btn) { btn.disabled = false; btn.textContent = '重试生成'; } }
}

function switchArticleSource(src) {
  state.activeArticleSource = src;
  renderArticleOverlay();
  if (src !== '通用精讲' && !state.settings.articleSourceCache?.[`${state.activeArticle.id}_${src}`]) fetchArticleSourceView();
}
async function fetchArticleSourceView() {
  if (!ensureApiKey()) return;
  const art = state.activeArticle, src = state.activeArticleSource; if (!art || src === '通用精讲') return;
  const btn = document.getElementById('fetchSrcBtn'); if (btn) { btn.disabled = true; btn.textContent = '正在检索原书观点...'; }
  const cleanName = src.replace(/[《》]/g, '');
  const matchedBook = state.books.find(b => b.title === cleanName || b.title.includes(cleanName));
  const bookExcerpt = matchedBook ? retrieveFromSelectedBooks([matchedBook.id], art.title + ' ' + art.summary) : '';
  try {
    const prompt = `请你立足 ${src} 的流派观点，专门拆解「${art.title}」。
要求：
1. 输出【${src}核心主张】、【与通用/其他流派的分歧点】、【一句实操口诀】。
2. 全程说透大白话，严禁星号符号。
${bookExcerpt ? '\n用户书房上传的原书摘录（请优先引用并标注页码）：\n' + bookExcerpt : ''}`;
    const out = (await callLLM([{ role: 'user', content: prompt }], { tier: 'flash' })).replace(/\*/g, '').trim();
    if (!state.settings.articleSourceCache) state.settings.articleSourceCache = {};
    state.settings.articleSourceCache[`${art.id}_${src}`] = out;
    await saveSettingsMeta();
    renderArticleOverlay();
  } catch (e) { showToast('提取失败：' + e.message); if (btn) { btn.disabled = false; btn.textContent = '重试提取'; } }
}
function saveActiveArticleToNote() {
  const art = state.activeArticle; if (!art) return;
  const content = state.activeArticleSource === '通用精讲'
    ? (art.content || state.settings.kbGenCache?.[art.id] || '')
    : (state.settings.articleSourceCache?.[`${art.id}_${state.activeArticleSource}`] || '');
  createAndOpenNote({ title: `${art.title}（${state.activeArticleSource}）`, body: content });
}
function askCanwuAboutArticle() {
  const art = state.activeArticle; if (!art) return;
  closeOverlay('articleOverlay'); switchMainTab('canwu'); switchCanwuRoom(art.cat || '六爻');
  document.getElementById('chatInput').value = `结合我的书库，把「${art.title}」里最容易断反的坑举个例子讲透。`; sendCanwuMessage();
}

async function generateAndSaveDictTopic() {
  if (!ensureApiKey()) return;
  const grp = document.getElementById('aiDictGroupSelect').value, topic = document.getElementById('aiDictTopicInput').value.trim();
  if (!topic) return showToast('请输入想深挖的专题');
  const btn = document.getElementById('aiDictGenBtn'); btn.disabled = true; btn.textContent = '正在编撰三层深度干货...';
  try {
    const content = (await callLLM([{ role: 'user', content: `请为私人术数研习库（${grp}门类）编写一篇有深度、不浮于表面的硬核专题：「${topic}」。必须按【一、底层气机】【二、实战判据】【三、常见误区与反例】三段写透，全程用精准通俗的白话，严禁使用星号符号。` }])).replace(/\*/g, '').trim();
    state.customDict.push({ id: uid('dct'), group: grp, name: topic, source: 'AI 专题编撰', content, createdAt: Date.now() });
    await dbPut('meta', { id: 'customDict', data: state.customDict });
    await markDirty();
    document.getElementById('aiDictTopicInput').value = '';
    closeSheet('sheet-ai-dict'); state.studyCat = grp; switchStudySub('kb'); showToast(`已将「${topic}」永久写入${grp}断法库`);
  } catch (e) { showToast('生成失败：' + e.message); }
  finally { btn.disabled = false; btn.textContent = '生成三层干货并永久存入'; }
}

// ==================== 6. 实战演习场：持久化题库进度 + 滑动题目目录 + 定向特训 + 错题同考点加练 ====================
const BASE_FLASHCARDS = [
  { id:'fc_ly_1', cat:'六爻', lvl:'入门', tag:'月破与救应', q:'寅月戌日测求财，卦中妻财申金静爻被寅月冲破，但得戌日相生。这叫真破还是破而有救？', a:'【破而有救】申金虽在寅月月破，但得日辰戌土生扶，属于「日生救破」。当下寅月暂未成事，出月或逢申日填实、巳日合起即可成。' },
  { id:'fc_ly_2', cat:'六爻', lvl:'入门', tag:'暗动与日破', q:'卯月午日，卦中父母子水在卯月休囚，被午日相冲。这叫「暗动」还是「日破」？', a:'【日破】子水在卯月既不当令又不得月生（休囚无气），被日辰午火冲克叫日破，散气无用；只有旺相静爻被日冲才叫暗动。' },
  { id:'fc_ly_3', cat:'六爻', lvl:'进阶', tag:'旬空真假', q:'辰月甲子日（戌亥空），测合作，妻财亥水发动来生世爻。亥水旬空是不是代表没钱赚？', a:'【不是，为假空】动不为空，发动之爻只是当下还没落袋，等到出空、填实（亥日）或冲空（巳日）之时便会兑现。' },
  { id:'fc_ly_4', cat:'六爻', lvl:'进阶', tag:'化进退神', q:'测讨债或谈客户预算，妻财卯木发动化寅木，这代表什么现实信号？', a:'【化退神】卯化寅主力量衰退、金额缩水、对方态度变冷或准备砍价撤回，需提前做好防备。' },
  { id:'fc_ly_5', cat:'六爻', lvl:'高阶', tag:'回头生克', q:'测项目合作，妻财寅木在寅月极其旺相，但发动变出申金。还能成吗？', a:'【极难成，主虎头蛇尾】寅木动化申金既是回头克又是反吟冲，属于自身变坏。哪怕当下看着红火，后期极易崩盘散伙。' },
  { id:'fc_ly_6', cat:'六爻', lvl:'进阶', tag:'取用神与世应', q:'测求财，卦中妻财很旺，但兄弟持世且世爻动化回头克，这单生意能赚到手吗？', a:'【看得到拿不住】用神旺只代表机会或项目本身有钱赚，但世爻受克自伤说明自身实力/精力/条件接不住，硬上反成拖累。' },
  { id:'fc_bz_1', cat:'八字', lvl:'入门', tag:'寒暖调候', q:'冬月（子月）生人，八字里五行缺水，是不是必须去补水？', a:'【千万别瞎补】子月天寒地冻水气极旺，哪怕天干不见壬癸水也绝非真缺水；此时调候急需丙丁火暖局，乱补水反而越补越寒。' },
  { id:'fc_bz_2', cat:'八字', lvl:'进阶', tag:'刑冲穿合', q:'八字夫妻宫（日支）与月支构成「子未穿」或「丑午穿」，实战通常提示什么？', a:'【暗中内耗与情感别扭】相穿比六冲更隐蔽，往往表现为外人看着好好的，私下却容易互相消耗、沟通错频或突发冷战。' },
  { id:'fc_bz_3', cat:'八字', lvl:'高阶', tag:'岁运并临', q:'流年和大运干支一模一样（岁运并临），是不是一定有大灾？', a:'【绝非一定】岁运并临只是把该干支的力量瞬间放大一倍：如果是命局喜用神，反主大发横财或连升两级；只有是忌神且刑冲用神时才需防波折。' },
  { id:'fc_qm_1', cat:'奇门', lvl:'入门', tag:'奇门·四害', q:'奇门排盘时，用神落宫出现「门迫」（如伤门落坤二宫），实战怎么翻译成大白话？', a:'【力不从心、内耗受阻】门克宫叫门迫，好比有冲劲却踩进泥潭里施展不开，事情推进极其别扭费劲。' },
  { id:'fc_mh_1', cat:'梅花', lvl:'入门', tag:'体用生克', q:'梅花起卦，本卦体克用（看着能成），但变卦却变成用克体，最终怎么断？', a:'【先顺后阻、虎头蛇尾】本卦看开端，变卦才是最终归宿；变卦反克体卦说明后期变数极大，不宜盲目乐观。' },
  { id:'fc_lr_1', cat:'六壬', lvl:'入门', tag:'六壬·三传', q:'大六壬断事时，初传、中传、末传分别对应事情的哪三个阶段？', a:'【初传发端、中传过程、末传归宿】初传看事情起因和当下切入点，中传看推进波折，末传定最终落袋结局。' },
  { id:'fc_zw_1', cat:'紫微', lvl:'入门', tag:'紫微·空宫', q:'紫微看命宫时，发现命宫没有主星（空宫），是不是代表命很差？', a:'【绝不是】命无正曜要借对宫（迁移宫）主星来看，且三方四正（财帛、官禄、迁移）吉星云集时，反主适应力极强、可塑性大。' },
  { id:'fc_fs_1', cat:'风水', lvl:'入门', tag:'玄空飞星', q:'流年玄空飞星查到今年家里正西方是「五黄廉贞星」，最稳妥的处理原则是什么？', a:'【宜静不宜动】五黄位切忌动土装修、敲墙钻孔或放红色/发声震动物件，保持整洁安静即可，必要时可用金属圆润物件泄其土气。' }
];

const BLIND_CASES = [
  { id:'bc1', cat:'六爻', lvl:'入门', tag:'化进退神', source:'《增删卜易》经典例改编', question:'某人占「合伙做生意能否获利？」', monthGz:'卯月', dayGz:'戊辰日', xunkong:'戌亥', mainKey:'0_7', moving:[3], answerYs:'妻财', answerVerdict:'成', masterText:'地天泰变地泽临。世爻辰土临日辰旺相，三爻兄弟辰土虽动，却化出丑土退神，且卦中子孙申金得日辰生扶、暗藏财源。原书断：虽中途有合伙人退缩或口舌分歧，但根基稳固，终可得财。' },
  { id:'bc2', cat:'六爻', lvl:'进阶', tag:'取用神与世应', source:'《增删卜易》经典例改编', question:'某人占「托人求职能否录用？」', monthGz:'申月', dayGz:'甲午日', xunkong:'辰巳', mainKey:'7_0', moving:[5], answerYs:'官鬼', answerVerdict:'败', masterText:'天地否变火地晋。五爻兄弟申金临月建旺动，动变相悖且世爻无得力生扶，虽看似声势不小实则雷声大雨点小，录用难成。' },
  { id:'bc3', cat:'六爻', lvl:'高阶', tag:'回头生克', source:'实战模拟案例', question:'女占「这段感情后续能稳定发展吗？」', monthGz:'巳月', dayGz:'壬子日', xunkong:'寅卯', mainKey:'3_4', moving:[2], answerYs:'官鬼', answerVerdict:'反复', masterText:'泽山咸变泽风大过。二爻官鬼午火在巳月旺相，但被子日冲克，又动化亥水回头克。前期火热推进快，但动化回头克主男方后期态度明显退却或外部阻力介入，感情极易反复拉扯。' }
];

const YINGQI_CASES = [
  { id:'yq_ly_1', cat:'六爻', lvl:'入门', tag:'旬空真假', scenario:'辰月甲子日（戌亥空）测货款何时到账：妻财亥水发动来生世爻，无忌神克制。', answer:'【亥日（填实）或巳日（冲空）】发动之空为假空，逢填实或冲空之日即可落袋。' },
  { id:'yq_ly_2', cat:'六爻', lvl:'进阶', tag:'月破与救应', scenario:'寅月戌日测合作签约：父母申金静爻虽在寅月月破，但得戌日相生。大约何时能签下？', answer:'【出寅月之后，或逢申日（填实）、巳日（合起）】日生救破，当月暂缓，出月填实或逢合即应。' },
  { id:'yq_ly_3', cat:'六爻', lvl:'进阶', tag:'应期断法', scenario:'午月乙卯日测客户打款：妻财戌土发动生世，但日辰卯木与戌土相合（动而逢合）。何时落袋？', answer:'【辰日（冲开卯戌之合）或戌日（值日）】动爻被日辰合住为「合绊」，需待冲开合绊之辰日方能动而应事。' },
  { id:'yq_bz_1', cat:'八字', lvl:'进阶', tag:'墓库逢冲', scenario:'男命日主甲木身强，月支戌土为偏财库且未透干，走入辰土流年时，财运通常怎么动？', answer:'【辰戌冲开财库】原局身强能担财，流年辰土冲开戌库，主该年容易出现大笔资金流动、项目回款或突发商机。' },
  { id:'yq_qm_1', cat:'奇门', lvl:'进阶', tag:'马星空亡', scenario:'奇门测失物何时找回：时干落乾六宫逢空亡，且马星正好在乾宫。', answer:'【填实或冲空之日，且变动极快】空亡逢马星主「空中有动」，往往在冲空或填实的近几天内突然有消息。' }
];

const FLAW_CASES = [
  { id:'fl_ly_1', cat:'六爻', lvl:'入门', tag:'旬空真假', statement:'「卯月甲子日（戌亥空）测求财，卦中妻财亥水发动，且得日辰子水比扶。断曰：妻财落入旬空，财星已空，此单生意必无所获，劝君早日放弃。」', trap:'错误在于「见空就断无」。亥水发动且得日辰比扶，属于典型的【假空（动不为空、旺不为空）】，非但不是没戏，反而是出空、填实（亥日）或冲空（巳日）就会落袋得财。' },
  { id:'fl_ly_2', cat:'六爻', lvl:'进阶', tag:'暗动与日破', statement:'「午月子日测求职，官鬼午火静爻临月建旺相，被日辰子水相冲。断曰：官鬼被日辰冲破，名位受损，此次面试必遭淘汰。」', trap:'把【暗动】错当成了【日破】。官鬼午火临午月极旺，旺相静爻逢日冲叫暗动，不仅没被冲破，反而代表暗中已有动静、很快收到面试或录用消息。' },
  { id:'fl_ly_3', cat:'六爻', lvl:'进阶', tag:'化进退神', statement:'「测一场烦人的官司纠纷何时平息，官鬼卯木发动化寅木。断曰：官鬼化退神，主不吉，官司必输。」', trap:'搞反了用神喜忌！测官司、疾病、灾祸时，官鬼是【忌神】（代表麻烦与压力）。忌神化退神代表麻烦自动消退、对手撤诉和解，是大吉之象。' },
  { id:'fl_bz_1', cat:'八字', lvl:'入门', tag:'寒暖调候', statement:'「乙木日主生于亥月（十月），八字地支见亥子水极旺，但天干不见火，亦缺金。断曰：八字缺金，应多戴金属饰品、往西方补金以平衡五行。」', trap:'犯了机械「缺啥补啥」大忌！亥月乙木水冷木冻，调候急需丙丁火暖局；盲目补金只会金生水旺、克伤寒木，雪上加霜。' }
];

const DRILL_TAG_PRESETS = {
  '六爻': ['取用神与世应','月破与救应','暗动与日破','旬空真假','化进退神','回头生克','飞伏神','三合局与通关','六冲六合','应期断法'],
  '八字': ['月令格局','寒暖调候','刑冲穿合','墓库逢冲','凶格化解','岁运并临'],
  '梅花': ['体用生克','本互变三卦','外应与应期'],
  '风水': ['二十四山','玄空飞星','峦头避坑'],
  '奇门': ['奇门四害','日时取用','马星空亡'],
  '六壬': ['四课三传','十二天将'],
  '紫微': ['三方四正','禄权科忌']
};

function ensurePracticeStateObj() {
  if (!state.settings.practiceState || typeof state.settings.practiceState !== 'object') {
    state.settings.practiceState = { lastCat: '六爻', lastMode: 'blind', lastLevel: '入门', indices: {}, doneMap: {}, doneCount: 0, roundTarget: 10 };
  }
  const ps = state.settings.practiceState;
  if (!ps.indices || typeof ps.indices !== 'object') ps.indices = {};
  if (!ps.doneMap || typeof ps.doneMap !== 'object') ps.doneMap = {};
  return ps;
}

async function savePracticeProgress() {
  const ps = ensurePracticeStateObj();
  ps.lastCat = state.studyCat || '六爻';
  ps.lastMode = state.practiceMode || 'blind';
  ps.lastLevel = state.pracLevel || '入门';
  ps.doneCount = typeof state.pracDoneCount === 'number' ? state.pracDoneCount : (ps.doneCount || 0);
  ps.roundTarget = typeof state.pracRoundTarget === 'number' ? state.pracRoundTarget : (ps.roundTarget || 10);
  await saveSettingsMeta();
}

async function savePracticeBank() {
  await dbPut('meta', {
    id: 'practiceBank',
    data: {
      flash: state.customFlash || [],
      blind: state.customBlind || [],
      yingqi: state.customYingqi || [],
      flaw: state.customFlaw || []
    }
  });
  await markDirty();
}

function getPracticePool(cat, mode, lvl = '全部') {
  let raw = [];
  if (mode === 'flash') {
    const list = [...BASE_FLASHCARDS.filter(x => x.cat === cat), ...(state.customFlash || []).filter(x => !x.cat || x.cat === cat)];
    raw = list.length ? list : BASE_FLASHCARDS;
  } else if (mode === 'blind') {
    raw = [...BLIND_CASES.filter(x => x.cat === cat), ...(state.customBlind || []).filter(x => x.cat === cat)];
  } else if (mode === 'yingqi') {
    const list = [...YINGQI_CASES.filter(x => x.cat === cat), ...(state.customYingqi || []).filter(x => !x.cat || x.cat === cat)];
    raw = list.length ? list : YINGQI_CASES;
  } else {
    const list = [...FLAW_CASES.filter(x => x.cat === cat), ...(state.customFlaw || []).filter(x => !x.cat || x.cat === cat)];
    raw = list.length ? list : FLAW_CASES;
  }
  if (lvl && lvl !== '全部') {
    const sub = raw.filter(x => (x.lvl || '入门') === lvl);
    if (sub.length) return sub;
    const copy = [...raw];
    copy._fallbackAll = true;
    return copy;
  }
  return raw;
}

async function deleteCustomPracticeItem(mode, id) {
  if (!id || !confirm('确定从题库里删除这道自定义题？')) return;
  if (mode === 'flash') state.customFlash = (state.customFlash || []).filter(x => x.id !== id);
  else if (mode === 'blind') state.customBlind = (state.customBlind || []).filter(x => x.id !== id);
  else if (mode === 'yingqi') state.customYingqi = (state.customYingqi || []).filter(x => x.id !== id);
  else state.customFlaw = (state.customFlaw || []).filter(x => x.id !== id);
  await savePracticeBank();
  renderStudyView();
  showToast('已删除该自定义题目');
}

function getPracticeIdx(cat, mode, totalLen) {
  const ps = ensurePracticeStateObj();
  const raw = ps.indices?.[cat]?.[mode] ?? 0;
  if (!totalLen || totalLen <= 0) return 0;
  return Math.max(0, Math.min(totalLen - 1, raw));
}

function setPracticeIdx(cat, mode, idx, persist = true) {
  const ps = ensurePracticeStateObj();
  if (!ps.indices[cat]) ps.indices[cat] = {};
  ps.indices[cat][mode] = Math.max(0, idx);
  state.flashFlipped = false;
  state.blindSubmitted = false;
  state.blindUserReason = '';
  state.blindAiReview = '';
  state.yingqiUserAns = '';
  state.yingqiReview = '';
  state.flawUserAns = '';
  state.flawAiReview = '';
  if (persist) savePracticeProgress();
}

function jumpPracticeIndex(idx) {
  const cat = state.studyCat || '六爻', mode = state.practiceMode || 'blind';
  const pool = getPracticePool(cat, mode, state.pracLevel || '全部');
  if (!pool.length) return;
  const clamped = Math.max(0, Math.min(pool.length - 1, idx));
  setPracticeIdx(cat, mode, clamped, true);
  renderStudyView();
}

function stepPractice(delta) {
  const cat = state.studyCat || '六爻', mode = state.practiceMode || 'blind';
  const pool = getPracticePool(cat, mode, state.pracLevel || '全部');
  if (!pool.length) return;
  const cur = getPracticeIdx(cat, mode, pool.length);
  const next = cur + delta;
  if (next < 0) return showToast('已经是第 1 题');
  if (next >= pool.length) return showToast('已是最后一题，可点「定向特训」加练新题');
  setPracticeIdx(cat, mode, next, true);
  renderStudyView();
}

function markQuestionResult(qId, status) {
  if (!qId) return;
  const ps = ensurePracticeStateObj();
  ps.doneMap[qId] = { result: status, ts: Date.now() };
  savePracticeProgress();
}

function buildPracticeTocHtml(pool, curIdx) {
  if (!pool.length) return '';
  const doneMap = ensurePracticeStateObj().doneMap || {};
  return `
    <div class="prac-toc-bar">
      <button class="prac-toc-arrow" onclick="stepPractice(-1)" aria-label="上一题">‹</button>
      <div class="prac-toc-strip">
        ${pool.map((item, idx) => {
          const raw = doneMap[item.id];
          const st = typeof raw === 'object' ? (raw?.result || '') : (raw || '');
          const dotHtml = (st === 'ok' || st === 'mastered') ? '<span class="toc-dot ok"></span>' : (st === 'weak' ? '<span class="toc-dot weak"></span>' : '');
          const prefix = item.isCustom ? '✦' : '';
          return `<button class="prac-toc-btn ${idx===curIdx?'active':''}" onclick="jumpPracticeIndex(${idx})" title="${escapeHtml(item.tag || item.question || ('第'+(idx+1)+'题'))}">${prefix}${idx + 1}${dotHtml}</button>`;
        }).join('')}
      </div>
      <span style="font-size:11px;color:var(--text-3);flex-shrink:0;">${curIdx + 1}/${pool.length}</span>
      <button class="prac-toc-arrow" onclick="stepPractice(1)" aria-label="下一题">›</button>
    </div>
    ${pool._fallbackAll ? `<div style="font-size:11.5px;color:var(--text-3);margin:-5px 2px 8px;">当前「${escapeHtml(state.pracLevel)}」难度暂无专属题，已为你展示全部题目（可点「✦ 定向特训」生成该难度新题）</div>` : ''}
  `;
}

async function recordWeakSpot(tag) {
  if (!tag) return;
  if (!Array.isArray(state.settings.weakSpots)) state.settings.weakSpots = [];
  const exist = state.settings.weakSpots.find(w => w.tag === tag);
  if (exist) { exist.count = (exist.count || 1) + 1; exist.updatedAt = Date.now(); }
  else state.settings.weakSpots.push({ tag, count: 1, updatedAt: Date.now() });
  await saveSettingsMeta();
}

function getPracticeRoundState() {
  const ps = ensurePracticeStateObj();
  if (!state.pracLevel) state.pracLevel = ps.lastLevel || '全部';
  if (typeof state.pracDoneCount !== 'number') state.pracDoneCount = ps.doneCount || 0;
  if (typeof state.pracRoundTarget !== 'number') state.pracRoundTarget = ps.roundTarget || 10;
  return { lvl: state.pracLevel, done: state.pracDoneCount, target: state.pracRoundTarget };
}

function bumpPracticeProgress() {
  getPracticeRoundState();
  state.pracDoneCount++;
  savePracticeProgress();
}

function continuePracticeRound(nextLevel) {
  if (nextLevel) state.pracLevel = nextLevel;
  state.pracDoneCount = 0;
  state.pracRoundTarget = 10;
  savePracticeProgress();
  showToast(`已开启新一轮【${state.studyCat} · ${state.pracLevel}】10 题闯关！`);
  openTargetedDrillSheet();
}

// 定向特训出题抽屉逻辑
let drillSelectedTags = [];
function openTargetedDrillSheet(prefillTag = '', targetMode = '') {
  const cat = state.studyCat || '六爻';
  const presets = DRILL_TAG_PRESETS[cat] || DRILL_TAG_PRESETS['六爻'];
  const weakTags = (state.settings.weakSpots || []).map(w => w.tag).slice(0, 4);
  const allTags = Array.from(new Set([...(prefillTag ? [prefillTag] : []), ...presets, ...weakTags]));
  drillSelectedTags = prefillTag ? [prefillTag] : [presets[0]];
  document.getElementById('drillCatBadge').textContent = cat;
  document.getElementById('drillModeSel').value = targetMode || state.practiceMode || 'flash';
  document.getElementById('drillLevelSel').value = (state.pracLevel && state.pracLevel !== '全部') ? state.pracLevel : '入门';
  document.getElementById('drillCustomReq').value = prefillTag ? `围绕「${prefillTag}」重点出实战易错变式题` : '';
  renderDrillTagChips(allTags);
  openSheet('sheet-targeted-drill');
}
function renderDrillTagChips(allTags) {
  const box = document.getElementById('drillTagChips'); if (!box) return;
  box.innerHTML = allTags.map(t => {
    const active = drillSelectedTags.includes(t);
    return `<button class="chip ${active?'accent':''}" onclick="toggleDrillTag('${escapeHtml(t).replace(/'/g,"\\'")}')">${escapeHtml(t)}</button>`;
  }).join('');
  box.dataset.allTags = JSON.stringify(allTags);
}
function toggleDrillTag(tag) {
  const idx = drillSelectedTags.indexOf(tag);
  if (idx >= 0) { if (drillSelectedTags.length > 1) drillSelectedTags.splice(idx, 1); }
  else drillSelectedTags.push(tag);
  const box = document.getElementById('drillTagChips');
  const allTags = JSON.parse(box?.dataset.allTags || '[]');
  renderDrillTagChips(allTags);
}

async function runTargetedDrillOffline() {
  const cat = state.studyCat || '六爻';
  const mode = document.getElementById('drillModeSel')?.value || 'flash';
  const lvl = document.getElementById('drillLevelSel')?.value || '入门';
  const reqTxt = (document.getElementById('drillCustomReq')?.value || '').trim();
  const tagCombo = drillSelectedTags.join(' + ') || '综合实战';
  const firstTag = drillSelectedTags[0] || '';

  // 先在已有题库中匹配最贴近的题目，若无则离线生成一张同考点结构化特训卡并入库
  const pool = getPracticePool(cat, mode);
  const hitIdx = pool.findIndex(item => drillSelectedTags.some(t => `${item.tag||''}${item.question||''}${item.q||''}${item.scenario||''}${item.statement||''}`.includes(t.slice(0, 2))));
  if (hitIdx >= 0 && !reqTxt) {
    state.practiceMode = mode;
    state.pracLevel = lvl;
    setPracticeIdx(cat, mode, hitIdx, true);
    closeSheet('sheet-targeted-drill');
    if (state.studySub !== 'practice') switchStudySub('practice');
    else renderStudyView();
    showToast(`已定位到「${tagCombo}」对应题目（第 ${hitIdx + 1} 题）`);
    return;
  }

  const pairMatch = (CONFUSE_PAIRS[cat] || []).find(p => p.tag.includes(firstTag.slice(0, 2)) || firstTag.includes(p.tag.slice(0, 2)));
  const newId = uid('td');
  if (mode === 'flash') {
    const card = {
      id: newId, cat, lvl, tag: tagCombo, isCustom: true,
      q: `【定向特训 · ${tagCombo}】${reqTxt ? reqTxt + '：' : ''}实战遇到「${pairMatch ? pairMatch.title : tagCombo}」时，如何一步区分真假与吉凶边界？`,
      a: pairMatch ? `【对照要点】${pairMatch.leftTitle}：${pairMatch.leftText}\n${pairMatch.rightTitle}：${pairMatch.rightText}\n【铁律】${pairMatch.keyRule}` : `【拆解思路】先按「${cat}看盘五步」核对用神与月日旺衰，再查动变趋势与空破救应，绝不单凭单一符号下结论。`
    };
    state.customFlash.push(card);
  } else if (mode === 'yingqi') {
    state.customYingqi.push({
      id: newId, cat, lvl, tag: tagCombo, isCustom: true,
      scenario: `【定向特训 · ${tagCombo}】${reqTxt || `请结合「${tagCombo}」写出该类盘面的标准应期推算条件与具体日支触发方式。`}`,
      answer: `【参考思路】静爻逢冲逢值、动爻逢合逢值、旬空待填实或冲空、月破待出月填实或日合救破；先定吉凶再落具体公历日期。`
    });
  } else if (mode === 'flaw') {
    state.customFlaw.push({
      id: newId, cat, lvl, tag: tagCombo, isCustom: true,
      statement: `【定向挑刺 · ${tagCombo}】某人断盘只看单一标签「${firstTag || tagCombo}」就直接下结论称必然大凶，完全忽略月日旺衰与用神喜忌。请指出硬伤。`,
      trap: pairMatch ? `${pairMatch.keyRule}（${pairMatch.leftTitle}与${pairMatch.rightTitle}必须分清前提条件）。` : `忽略了用神喜忌与月日动变救应，犯了机械套口诀的大忌。`
    });
  } else {
    state.customBlind.push({
      id: newId, cat, lvl, tag: tagCombo, isCustom: true, isGeneric: true,
      source: `离线定向特训 · ${tagCombo}`,
      chartText: `【考点：${tagCombo}】${reqTxt || `请对照《增删卜易》思路，复述遇到「${tagCombo}」时的取用、定吉凶与定应期三步动作。`}`,
      answerText: pairMatch ? `${pairMatch.keyRule}\n左：${pairMatch.leftText}\n右：${pairMatch.rightText}` : `1. 先定用神兼看世爻；2. 查月日旺衰与救应；3. 看动变趋势定应期。`
    });
  }
  await savePracticeBank();
  state.practiceMode = mode;
  state.pracLevel = lvl;
  const newPool = getPracticePool(cat, mode);
  setPracticeIdx(cat, mode, newPool.length - 1, true);
  closeSheet('sheet-targeted-drill');
  if (state.studySub !== 'practice') switchStudySub('practice');
  else renderStudyView();
  showToast(`已生成「${tagCombo}」离线特训题并加入题库栏`);
}

async function runTargetedDrillAI() {
  if (!ensureApiKey()) return;
  const cat = state.studyCat || '六爻';
  const mode = document.getElementById('drillModeSel')?.value || 'flash';
  const lvl = document.getElementById('drillLevelSel')?.value || '入门';
  const count = Math.min(5, Math.max(1, Number(document.getElementById('drillCountSel')?.value) || 3));
  const reqTxt = (document.getElementById('drillCustomReq')?.value || '').trim();
  const tagCombo = drillSelectedTags.join('、') || '综合实战';
  const btn = document.getElementById('runTargetedDrillBtn');
  if (btn) { btn.disabled = true; btn.textContent = `参悟正在出 ${count} 道题...`; }

  const isLiuyaoBlind = (cat === '六爻' && mode === 'blind');
  const fmtSpec = mode === 'flash'
    ? '每题严格包含三行：标签：... / 问题：... / 答案：...'
    : mode === 'yingqi'
      ? '每题严格包含三行：考点：... / 题干：... / 参考应期：...'
      : mode === 'flaw'
        ? '每题严格包含三行：考点：... / 假断语：... / 硬伤：...'
        : (isLiuyaoBlind
          ? '每题严格包含以下 9 行：出处：... / 问题：... / 月支：单个地支(如卯) / 日干支：两个字(如戊辰) / 主卦：标准卦名(如地天泰) / 动爻：数字逗号隔开(如3或2,5，静卦写0) / 用神：从妻财/官鬼/父母/子孙/兄弟/世爻选一个 / 结论：从成/败/反复选一个 / 标准解析：120字以内野鹤体系硬核白话解析'
          : '每题严格包含三段：出处：... / 盘面与问题：... / 标准解析：...');

  try {
    const prompt = `你是严谨的【${cat}】实战教练参悟。请严格围绕以下组合考点出 ${count} 道【${lvl}难度】的高质量实战题：
组合考点：${tagCombo}
额外要求：${reqTxt || '贴近《增删卜易》《古筮真诠》或经典实操，考易混边界，说人话'}
格式铁律：题目之间用 ===题=== 分隔；${fmtSpec}；严禁出现任何星号符号。`;
    const raw = (await callLLM([{ role: 'user', content: prompt }], { tier: 'flash' })).replace(/\*/g, '').trim();
    const blocks = raw.split(/===题===/).map(s => s.trim()).filter(Boolean).slice(0, count);
    const startIdx = getPracticePool(cat, mode).length;
    let added = 0;
    for (const blk of blocks) {
      const id = uid('aiq');
      if (mode === 'flash') {
        const tag = (blk.match(/标签[:：](.+)/)?.[1] || tagCombo).trim().slice(0, 18);
        const q = (blk.match(/问题[:：]([\s\S]+?)(?=答案[:：])/)?.[1] || '').trim();
        const a = (blk.match(/答案[:：]([\s\S]+)/)?.[1] || '').trim();
        if (q && a) { state.customFlash.push({ id, cat, lvl, tag, q, a, isCustom: true }); added++; }
      } else if (mode === 'yingqi') {
        const tag = (blk.match(/考点[:：](.+)/)?.[1] || tagCombo).trim().slice(0, 18);
        const scenario = (blk.match(/题干[:：]([\s\S]+?)(?=参考应期[:：])/)?.[1] || '').trim();
        const answer = (blk.match(/参考应期[:：]([\s\S]+)/)?.[1] || '').trim();
        if (scenario && answer) { state.customYingqi.push({ id, cat, lvl, tag, scenario, answer, isCustom: true }); added++; }
      } else if (mode === 'flaw') {
        const tag = (blk.match(/考点[:：](.+)/)?.[1] || tagCombo).trim().slice(0, 18);
        const statement = (blk.match(/假断语[:：]([\s\S]+?)(?=硬伤[:：])/)?.[1] || '').trim();
        const trap = (blk.match(/硬伤[:：]([\s\S]+)/)?.[1] || '').trim();
        if (statement && trap) { state.customFlaw.push({ id, cat, lvl, tag, statement, trap, isCustom: true }); added++; }
      } else if (isLiuyaoBlind) {
        const source = (blk.match(/出处[:：](.+)/)?.[1] || `六爻定向特训 · ${tagCombo}`).trim();
        const question = (blk.match(/问题[:：](.+)/)?.[1] || '定向特训六爻卦例').trim();
        const mb = (blk.match(/月支[:：]\s*([子丑寅卯辰巳午未申酉戌亥])/)?.[1]) || '卯';
        const dgz = (blk.match(/日干支[:：]\s*([甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥])/)?.[1]) || '戊辰';
        const gname = (blk.match(/主卦[:：](.+)/)?.[1] || '').trim();
        const movStr = (blk.match(/动爻[:：](.+)/)?.[1] || '0').trim();
        const answerYs = (blk.match(/用神[:：](.+)/)?.[1] || '妻财').trim().slice(0, 2);
        const answerVerdict = (blk.match(/结论[:：](.+)/)?.[1] || '成').trim().slice(0, 2);
        const masterText = (blk.match(/标准解析[:：]([\s\S]+)/)?.[1] || '').trim();
        const hex = HEX_DATA.list.find(h => gname.includes(h.name) || h.name.includes(gname)) || HEX_DATA.byKey['0_7'];
        const moving = (movStr.match(/[1-6]/g) || []).map(Number);
        if (masterText) {
          state.customBlind.push({ id, cat: '六爻', lvl, tag: tagCombo, isCustom: true, source, question, monthGz: mb + '月', dayGz: dgz + '日', xunkong: getXunKongOfGz(dgz) || '戌亥', mainKey: hex.key, moving, answerYs, answerVerdict, masterText });
          added++;
        }
      } else {
        const source = (blk.match(/出处[:：](.+)/)?.[1] || `${cat}定向特训`).trim();
        const chartText = (blk.match(/盘面与问题[:：]([\s\S]+?)(?=标准解析[:：])/)?.[1] || '').trim();
        const answerText = (blk.match(/标准解析[:：]([\s\S]+)/)?.[1] || '').trim();
        if (chartText && answerText) { state.customBlind.push({ id, cat, lvl, tag: tagCombo, source, chartText, answerText, isCustom: true, isGeneric: true }); added++; }
      }
    }
    if (!added) throw new Error('未能解析出标准题干，请重试');
    await savePracticeBank();
    state.practiceMode = mode;
    state.pracLevel = lvl;
    setPracticeIdx(cat, mode, startIdx, true);
    closeSheet('sheet-targeted-drill');
    if (state.studySub !== 'practice') switchStudySub('practice');
    else renderStudyView();
    showToast(`已生成 ${added} 道「${tagCombo}」特训题并写入题库栏`);
  } catch (e) {
    showToast('定向出题失败：' + e.message);
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'AI 定向出题入库'; }
  }
}

function renderPracticeHub(wrap) {
  const cat = state.studyCat || '六爻';
  const mode = state.practiceMode || 'blind';
  const rs = getPracticeRoundState();
  const roundDone = rs.done >= rs.target;
  const nextLvl = rs.lvl === '入门' ? '进阶' : '高阶';

  const topControls = `
    <div class="cat-strip" style="padding:0 0 6px;">
      ${getVisibleCategories().map(c => `<button class="cat-pill ${c===cat?'active':''}" onclick="state.studyCat='${c}';savePracticeProgress();renderStudyView()">${c}</button>`).join('')}
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:8px;flex-wrap:wrap;">
      <div style="display:flex;gap:4px;align-items:center;">
        ${['全部','入门','进阶','高阶'].map(lv => `<button class="chip ${rs.lvl===lv?'accent':''}" style="padding:4.5px 9px;font-size:11.5px;" onclick="state.pracLevel='${lv}';savePracticeProgress();renderStudyView()">${lv}</button>`).join('')}
      </div>
      <div style="display:flex;align-items:center;gap:6px;">
        <span style="font-size:11.5px;color:var(--text-3);">${Math.min(rs.done, rs.target)}/${rs.target}</span>
        <button class="pill-mini xs seal" onclick="openTargetedDrillSheet()">✦ 定向特训</button>
      </div>
    </div>
    ${roundDone ? `
      <div class="card" style="border-color:var(--accent);padding:14px 16px;margin-bottom:10px;">
        <div class="card-title" style="color:var(--accent);margin-bottom:6px;">本轮 10 题已完成，手感正好！</div>
        <div style="font-size:13.5px;color:var(--text-2);margin-bottom:12px;">可继续同难度无限续练，或直接升一阶挑战更复杂的实战盘面。</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <button class="btn-secondary" onclick="continuePracticeRound('${rs.lvl==='全部'?'入门':rs.lvl}')">再练 10 题</button>
          <button class="btn-primary" onclick="continuePracticeRound('${nextLvl}')">${rs.lvl==='高阶'?'继续高阶实战':'升阶挑战（'+nextLvl+'）'}</button>
        </div>
      </div>
    ` : ''}
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:8px;">
      ${[['blind','选盘盲断'],['flaw','断语挑刺'],['yingqi','应期推演'],['flash','碎片闪卡']].map(([k,l]) => `<button class="btn-secondary ${mode===k?'active':''}" style="padding:7.5px 2px;font-size:12.5px;" onclick="state.practiceMode='${k}';savePracticeProgress();renderStudyView()">${l}</button>`).join('')}
    </div>
  `;

  if (mode === 'flash') {
    const allCards = getPracticePool(cat, 'flash', rs.lvl);
    const curIdx = getPracticeIdx(cat, 'flash', allCards.length);
    const card = allCards[curIdx];
    wrap.innerHTML = topControls + buildPracticeTocHtml(allCards, curIdx) + `
      <div class="flashcard-stage" onclick="state.flashFlipped=!state.flashFlipped;renderStudyView()">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <span class="pill-mini xs accent">${escapeHtml(card.tag)}${card.lvl ? ' · ' + escapeHtml(card.lvl) : ''}</span>
          <div style="display:flex;align-items:center;gap:6px;">
            ${card.isCustom ? `<button class="pill-mini xs" style="color:var(--seal);" onclick="event.stopPropagation();deleteCustomPracticeItem('flash','${card.id}')">删</button>` : ''}
            <span style="font-size:12px;color:var(--text-3);">点卡片翻面</span>
          </div>
        </div>
        <div style="margin:22px 0;font-size:16px;line-height:1.8;font-weight:${state.flashFlipped?'500':'600'};">
          ${state.flashFlipped ? `<div style="font-size:12.5px;color:var(--text-3);margin-bottom:8px;">解析答案</div>${formatRichText(card.a)}` : escapeHtml(card.q)}
        </div>
        <div style="text-align:center;font-size:12px;color:var(--text-3);">${state.flashFlipped ? '没吃透点「没记住」，可立即同考点加练' : '先在脑子里默想答案，再点卡片翻面'}</div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">
        <button class="btn-secondary" style="color:var(--seal);" onclick="markFlashWeak('${escapeHtml(card.id || '')}','${escapeHtml(card.tag)}')">没记住（记盲区）</button>
        <button class="btn-primary" onclick="markFlashMastered('${escapeHtml(card.id || '')}')">秒懂，下一题 ›</button>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <button class="btn-secondary" onclick="openTargetedDrillSheet('${escapeHtml(card.tag)}','flash')">同考点加练 ▸</button>
        <button class="btn-secondary" id="genFlashBtn" onclick="generateNewFlashcard()">+ AI 再出一张</button>
      </div>
    `;
  } else if (mode === 'blind') {
    const pool = getPracticePool(cat, 'blind', rs.lvl);
    if (!pool.length) {
      wrap.innerHTML = topControls + `
        <div class="card">
          <div class="card-head">
            <span class="card-title">${cat} · 实战盲断题（${rs.lvl}）</span>
            <button class="pill-mini xs accent" id="aiBlindGenBtn" onclick="generateAiBlindCaseForCat()">AI 抽经典盘</button>
          </div>
          <div class="empty-box" style="padding:22px 8px;">
            <p>目前【${cat}】盲断题库为空。点上方「AI 抽经典盘」或「✦ 定向特训」即可生成并永久保存在题库目录栏中。</p>
            <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
              <button class="btn-primary" onclick="generateAiBlindCaseForCat()">AI 抽取一道${cat}实战题</button>
              <button class="btn-secondary" onclick="openTargetedDrillSheet('','blind')">定向特训组题</button>
            </div>
          </div>
        </div>
      `;
      return;
    }
    const curIdx = getPracticeIdx(cat, 'blind', pool.length);
    const bc = pool[curIdx];
    state.blindCase = bc;
    if (!bc.isGeneric && bc.mainKey && HEX_DATA.byKey[bc.mainKey]) {
      const mh = HEX_DATA.byKey[bc.mainKey];
      const exam = runLiuyaoPhysicalExam(mh, new Set(bc.moving || []), bc.monthGz[0], bc.dayGz[1], bc.xunkong);
      wrap.innerHTML = topControls + buildPracticeTocHtml(pool, curIdx) + `
        <div class="card">
          <div class="card-head">
            <span class="card-title">遮住答案，先自己盲断</span>
            <div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end;">
              ${bc.isCustom ? `<button class="pill-mini xs" style="color:var(--seal);" onclick="deleteCustomPracticeItem('blind','${bc.id}')">删</button>` : ''}
              <button class="pill-mini xs" onclick="importArchiveToBlindDrill()">回炉旧卦</button>
              <button class="pill-mini xs accent" id="bookBlindBtn" onclick="extractBlindCaseFromBooks()">从我书里抽</button>
              <button class="pill-mini xs accent" id="aiBlindGenBtn" onclick="generateAiBlindCaseForCat()">AI 出新卦</button>
            </div>
          </div>
          <div style="font-size:12.5px;color:var(--text-3);margin-bottom:6px;">出处：${escapeHtml(bc.source)} · 难度：${escapeHtml(bc.lvl || rs.lvl)}${bc.tag ? ' · 考点：' + escapeHtml(bc.tag) : ''}</div>
          <div style="font-size:15.5px;font-weight:700;margin-bottom:8px;">${escapeHtml(bc.question)}</div>
          <div class="gz-banner" style="margin:6px 0 10px;">${bc.monthGz} · ${bc.dayGz}（空${bc.xunkong}）· ${mh.name}${exam.bianHex?' 变 '+exam.bianHex.name:''}</div>
          ${[5,4,3,2,1,0].map(i => {
            const r = exam.examRows[i], b = r.bian;
            return `<div class="ly-row" style="cursor:default;"><span style="color:var(--text-3);font-size:12px;">${r.pos}爻</span><span style="font-size:10.5px;color:var(--text-3);">${r.fushen?r.fushen.label:''}</span><div class="ly-main-cell"><span class="yao-svg ${r.bit?'yang':'yin'} ${r.isMov?'mov':''}"></span><span class="wx-${r.wx}" style="font-weight:600;">${r.liuqin}${r.branch}${r.wx}</span>${r.isShi?'<span class="yao-badge shi">世</span>':(r.isYing?'<span class="yao-badge ying">应</span>':'')}${r.isKong?'<span class="yao-badge kong">空</span>':''}</div><span style="color:var(--seal);font-weight:700;">${r.isMov?(r.bit?'○':'×'):''}</span><div class="ly-bian-cell">${b?`<span class="wx-${b.wx}">${b.liuqin}${b.branch}${b.wx}</span>`:''}</div></div>`;
          }).join('')}
        </div>
        <div class="card">
          <div class="form-label">第一步：你选哪个用神？</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;">${['妻财','官鬼','父母','子孙','兄弟','世爻'].map(y => `<button class="chip ${state.blindUserYs===y?'accent':''}" onclick="state.blindUserYs='${y}';renderStudyView()">${y}</button>`).join('')}</div>
          <div class="form-label">第二步：你的成败判断？</div>
          <div style="display:flex;gap:8px;margin-bottom:12px;">${['成','败','反复'].map(v => `<button class="chip ${state.blindUserVerdict===v?'seal':''}" onclick="state.blindUserVerdict='${v}';renderStudyView()">${v}</button>`).join('')}</div>
          <div class="form-label">第三步：写出你的断卦思路与应期</div>
          <textarea class="form-textarea" style="min-height:64px;" placeholder="例：用神旺相但动化回头克，故难成..." oninput="state.blindUserReason=this.value">${escapeHtml(state.blindUserReason)}</textarea>
          <button class="btn-primary" style="width:100%;margin-top:12px;" onclick="submitBlindAnswer()">交卷对比原书答案</button>
        </div>
        ${state.blindSubmitted ? `
          <div class="card" style="border-color:var(--accent);">
            <div class="card-head" style="margin-bottom:8px;">
              <span class="card-title" style="color:var(--accent);">原书解析（用神：${bc.answerYs} · 结论：${bc.answerVerdict}）</span>
              <button class="pill-mini xs seal" onclick="openTargetedDrillSheet('${escapeHtml(bc.tag || bc.answerYs)}','blind')">同考点加练 ▸</button>
            </div>
            <div style="font-size:14.5px;line-height:1.8;margin-bottom:10px;">${escapeHtml(bc.masterText)}</div>
            ${state.blindAiReview ? `<div style="padding:12px;border-radius:14px;background:var(--bg);font-size:14.5px;line-height:1.78;">${formatRichText(state.blindAiReview)}</div>` : `<button class="btn-secondary" style="width:100%;" id="gradeBlindAiBtn" onclick="gradeBlindCaseWithAI()">让参悟逐条点评我的作答与指导建议</button>`}
          </div>
        ` : ''}
      `;
    } else {
      state.aiBlindCase = bc;
      wrap.innerHTML = topControls + buildPracticeTocHtml(pool, curIdx) + `
        <div class="card">
          <div class="card-head">
            <span class="card-title">${cat} · 实战盲断题（${escapeHtml(bc.lvl || rs.lvl)}）</span>
            <div style="display:flex;gap:5px;">
              ${bc.isCustom ? `<button class="pill-mini xs" style="color:var(--seal);" onclick="deleteCustomPracticeItem('blind','${bc.id}')">删</button>` : ''}
              <button class="pill-mini xs accent" id="aiBlindGenBtn" onclick="generateAiBlindCaseForCat()">+ AI 抽新盘</button>
            </div>
          </div>
          <div style="font-size:12.5px;color:var(--text-3);margin-bottom:6px;">出处：${escapeHtml(bc.source || '经典案例')}</div>
          <div style="padding:13px 14px;border-radius:14px;background:var(--bg);font-size:14.8px;line-height:1.8;margin-bottom:12px;">${formatRichText(bc.chartText || bc.question || '')}</div>
          <div class="form-label">写下你的判断结论与分析理由</div>
          <textarea class="form-textarea" style="min-height:70px;" placeholder="写出你的喜忌/用神、吉凶定性与理由..." oninput="state.blindUserReason=this.value">${escapeHtml(state.blindUserReason)}</textarea>
          <button class="btn-primary" style="width:100%;margin-top:12px;" onclick="submitGenericBlindAnswer()">交卷对比答案</button>
        </div>
        ${state.blindSubmitted ? `
          <div class="card" style="border-color:var(--accent);">
            <div class="card-head" style="margin-bottom:8px;">
              <span class="card-title" style="color:var(--accent);">标准/原书解析</span>
              <button class="pill-mini xs seal" onclick="openTargetedDrillSheet('${escapeHtml(bc.tag || cat)}','blind')">同考点加练 ▸</button>
            </div>
            <div style="font-size:14.5px;line-height:1.8;margin-bottom:10px;">${formatRichText(bc.answerText || bc.masterText || '')}</div>
            ${state.blindAiReview ? `<div style="padding:12px;border-radius:14px;background:var(--bg);font-size:14.5px;line-height:1.78;">${formatRichText(state.blindAiReview)}</div>` : `<button class="btn-secondary" style="width:100%;" id="gradeBlindAiBtn" onclick="gradeGenericBlindWithAI()">让参悟点评我的作答并给改进建议</button>`}
          </div>
        ` : ''}
      `;
    }
  } else if (mode === 'yingqi') {
    const list = getPracticePool(cat, 'yingqi', rs.lvl);
    const curIdx = getPracticeIdx(cat, 'yingqi', list.length);
    const yc = list[curIdx];
    wrap.innerHTML = topControls + buildPracticeTocHtml(list, curIdx) + `
      <div class="card">
        <div class="card-head">
          <span class="card-title">应期与动变推演（${escapeHtml(yc.lvl || rs.lvl)}）</span>
          <div style="display:flex;gap:5px;">
            ${yc.isCustom ? `<button class="pill-mini xs" style="color:var(--seal);" onclick="deleteCustomPracticeItem('yingqi','${yc.id}')">删</button>` : ''}
            <button class="pill-mini xs accent" id="genYingqiBtn" onclick="generateNewYingqiCase()">+ AI 出新题</button>
          </div>
        </div>
        <div style="padding:14px 15px;border-radius:15px;background:var(--bg);font-size:15px;line-height:1.82;margin-bottom:14px;">${escapeHtml(yc.scenario)}</div>
        <textarea class="form-textarea" style="min-height:62px;" placeholder="写出你推算的应期时间点或局势变化，以及依据..." oninput="state.yingqiUserAns=this.value">${escapeHtml(state.yingqiUserAns || '')}</textarea>
        <button class="btn-primary" style="width:100%;margin-top:12px;" onclick="revealYingqiAnswer()">交卷核对应期</button>
      </div>
      ${state.yingqiReview ? `<div class="card" style="border-color:var(--accent);"><div class="card-head" style="margin-bottom:8px;"><span class="card-title" style="color:var(--accent);">应期解析（${escapeHtml(yc.tag)}）</span><button class="pill-mini xs seal" onclick="openTargetedDrillSheet('${escapeHtml(yc.tag)}','yingqi')">同考点加练 ▸</button></div><div style="font-size:14.8px;line-height:1.8;">${formatRichText(state.yingqiReview)}</div></div>` : ''}
    `;
  } else {
    const list = getPracticePool(cat, 'flaw', rs.lvl);
    const curIdx = getPracticeIdx(cat, 'flaw', list.length);
    const fc = list[curIdx];
    wrap.innerHTML = topControls + buildPracticeTocHtml(list, curIdx) + `
      <div class="card">
        <div class="card-head">
          <span class="card-title">来当老师：揪出这段断语的硬伤</span>
          <div style="display:flex;gap:5px;">
            ${fc.isCustom ? `<button class="pill-mini xs" style="color:var(--seal);" onclick="deleteCustomPracticeItem('flaw','${fc.id}')">删</button>` : ''}
            <button class="pill-mini xs accent" id="genFlawBtn" onclick="generateNewFlawCase()">+ AI 出题</button>
          </div>
        </div>
        <div style="padding:14px 15px;border-radius:15px;background:var(--bg);font-size:15px;line-height:1.82;margin-bottom:14px;">${escapeHtml(fc.statement)}</div>
        <textarea class="form-textarea" style="min-height:62px;" placeholder="写出这段话错在哪里？哪个概念被用反了？" oninput="state.flawUserAns=this.value">${escapeHtml(state.flawUserAns)}</textarea>
        <button class="btn-primary" style="width:100%;margin-top:12px;" onclick="revealFlawTrap()">揭晓逻辑陷阱</button>
      </div>
      ${state.flawAiReview ? `<div class="card" style="border-color:var(--seal);"><div class="card-head" style="margin-bottom:8px;"><span class="card-title" style="color:var(--seal);">硬伤拆解（${escapeHtml(fc.tag)}）</span><button class="pill-mini xs seal" onclick="openTargetedDrillSheet('${escapeHtml(fc.tag)}','flaw')">同考点加练 ▸</button></div><div style="font-size:15px;line-height:1.8;">${formatRichText(state.flawAiReview)}</div></div>` : ''}
    `;
  }
}

function nextFlashcard() { stepPractice(1); }
async function markFlashMastered(qId) {
  markQuestionResult(qId, 'ok');
  bumpPracticeProgress();
  const cat = state.studyCat || '六爻', pool = getPracticePool(cat, 'flash');
  const cur = getPracticeIdx(cat, 'flash', pool.length);
  if (cur + 1 < pool.length) setPracticeIdx(cat, 'flash', cur + 1, true);
  else showToast('本组闪卡已刷完，可点「✦ 定向特训」继续加题');
  renderStudyView();
}
async function markFlashWeak(qId, tag) {
  markQuestionResult(qId, 'weak');
  await recordWeakSpot(tag);
  bumpPracticeProgress();
  showToast(`已把「${tag}」记入薄弱点，可点下方「同考点加练」`);
  renderStudyView();
}
async function generateNewFlashcard() {
  if (!ensureApiKey()) return;
  const btn = document.getElementById('genFlashBtn'); if (btn) { btn.disabled = true; btn.textContent = 'AI 正在出题...'; }
  const weak = (state.settings.weakSpots || []).slice(0, 3).map(w => w.tag).join('、') || '旬空、暗动、八字调候';
  const cat = state.studyCat || '六爻', lvl = state.pracLevel || '入门';
  try {
    const out = (await callLLM([{ role: 'user', content: `请出一道【${cat} · ${lvl}难度】实战情景闪卡题（优先针对：${weak}）。严格按以下格式输出三行，严禁星号：\n标签：两到五个字\n问题：一句话具体场景提问\n答案：两到三句直击核心的解析` }], { tier: 'flash' })).replace(/\*/g, '');
    const tag = (out.match(/标签[:：](.+)/)?.[1] || cat + '进阶').trim();
    const q = (out.match(/问题[:：]([\s\S]+?)(?=答案[:：])/)?.[1] || out).trim();
    const a = (out.match(/答案[:：]([\s\S]+)/)?.[1] || '').trim();
    if (q && a) {
      state.customFlash.push({ id: uid('fc'), cat, lvl, tag, q, a, isCustom: true });
      await savePracticeBank();
      const pool = getPracticePool(cat, 'flash');
      setPracticeIdx(cat, 'flash', pool.length - 1, true);
      renderStudyView();
    }
  } catch (e) { showToast('出题失败：' + e.message); }
  finally { if (btn) { btn.disabled = false; btn.textContent = '+ AI 再出一张'; } }
}

function nextBlindCase() { stepPractice(1); }
async function submitBlindAnswer() {
  state.blindSubmitted = true;
  bumpPracticeProgress();
  const bc = state.blindCase;
  if (bc) {
    const isRight = state.blindUserYs === bc.answerYs && state.blindUserVerdict === bc.answerVerdict;
    markQuestionResult(bc.id, isRight ? 'ok' : 'weak');
    if (!isRight) await recordWeakSpot(bc.tag || `盲断偏差(${bc.answerYs}·${bc.answerVerdict})`);
  }
  renderStudyView();
}
async function submitGenericBlindAnswer() {
  state.blindSubmitted = true;
  bumpPracticeProgress();
  if (state.blindCase?.id) markQuestionResult(state.blindCase.id, 'ok');
  renderStudyView();
}

async function importArchiveToBlindDrill() {
  const lyArcs = (state.archives || []).filter(a => a.category === '六爻' && a.data?.mainKey);
  if (!lyArcs.length) return showToast('实战档案库里还没有已存的六爻卦例');
  // 优先挑标过「有偏差」的真实错卦，其次「已应验」，最后任意未重复的旧卦
  const existSrc = new Set((state.customBlind || []).map(x => x.archiveId).filter(Boolean));
  const sorted = [...lyArcs].sort((a, b) => {
    const score = x => (x.verdict === 'miss' ? 3 : (x.verdict === 'hit' ? 2 : 1)) - (existSrc.has(x.id) ? 5 : 0);
    return score(b) - score(a);
  });
  const pick = sorted[0];
  const d = pick.data, mh = HEX_DATA.byKey[d.mainKey];
  const item = {
    id: uid('bc'), archiveId: pick.id, cat: '六爻', lvl: '进阶', tag: pick.verdict === 'miss' ? '真实错卦回炉' : '旧卦重断', isCustom: true,
    source: `个人实战旧卦（${pick.castTimeStr || ''}）`,
    question: pick.question || pick.title || '实战旧卦回炉盲断',
    monthGz: (d.monthGz?.[1] || '卯') + '月',
    dayGz: (d.dayGz || '戊辰') + '日',
    xunkong: d.xunkong || getXunKongOfGz(d.dayGz || '戊辰') || '戌亥',
    mainKey: d.mainKey, moving: d.moving || [],
    answerYs: '妻财', answerVerdict: pick.verdict === 'hit' ? '成' : (pick.verdict === 'miss' ? '败' : '反复'),
    masterText: `【当时个人思路】${pick.note || '未记'}\n【真实应验结果】${pick.outcome || '当时尚未填写结果'}（${pick.verdict === 'hit' ? '已应验' : (pick.verdict === 'miss' ? '有偏差' : '待验证')}）\n【原卦】${mh?.name || ''}`
  };
  state.customBlind.push(item);
  await savePracticeBank();
  state.studyCat = '六爻'; state.practiceMode = 'blind'; state.pracLevel = '全部';
  const pool = getPracticePool('六爻', 'blind', '全部');
  setPracticeIdx('六爻', 'blind', pool.length - 1, true);
  renderStudyView();
  showToast(`已将你的真实旧卦「${(pick.title || '').slice(0, 12)}」遮掉结果放入盲断题库！`);
}

async function generateAiBlindCaseForCat() {
  if (!ensureApiKey()) return;
  const cat = state.studyCat || '六爻', lvl = state.pracLevel || '入门';
  const btn = document.getElementById('aiBlindGenBtn'); if (btn) { btn.disabled = true; btn.textContent = '抽盘中...'; }
  try {
    const prompt = `请你作为${cat}实战教练，出一道【${cat} · ${lvl}难度】的盲断实战案例题（优先取材于经典典籍案例）。严格按以下 3 段输出，严禁星号：
出处：书名或经典流派
盘面与问题：清晰列出完整盘面信息（若是六爻请写出完整六爻阴阳、动静与旬空；若是八字写出四柱干支与大运流年；其他门类写出核心盘面）以及要判断的具体问题
标准解析：150字以内的硬核白话解析与定论`;
    const out = (await callLLM([{ role: 'user', content: prompt }], { tier: 'flash' })).replace(/\*/g, '').trim();
    const source = (out.match(/出处[:：](.+)/)?.[1] || `${cat}经典案例`).trim();
    const chartText = (out.match(/盘面与问题[:：]([\s\S]+?)(?=标准解析[:：])/)?.[1] || out).trim();
    const answerText = (out.match(/标准解析[:：]([\s\S]+)/)?.[1] || '').trim();
    const item = { id: uid('bc'), cat, lvl, tag: `${cat}实战`, source, chartText, answerText, isCustom: true, isGeneric: true };
    state.customBlind.push(item);
    await savePracticeBank();
    const pool = getPracticePool(cat, 'blind');
    setPracticeIdx(cat, 'blind', pool.length - 1, true);
    renderStudyView();
  } catch (e) { showToast('出题失败：' + e.message); }
  finally { if (btn) { btn.disabled = false; btn.textContent = '+ AI 抽新盘'; } }
}

async function gradeBlindCaseWithAI() {
  if (!ensureApiKey()) return;
  const bc = state.blindCase, btn = document.getElementById('gradeBlindAiBtn');
  if (btn) { btn.disabled = true; btn.textContent = '参悟批改中...'; }
  try {
    const out = await callLLM([{ role: 'user', content: `我是术数学习者，刚做了一道盲断题。请像直爽负责的私人教练一样点评（严禁吹捧、严禁星号）：\n题目：${bc.question}（${bc.monthGz} ${bc.dayGz}）\n原书结论：用神${bc.answerYs}，结果${bc.answerVerdict}。原解：${bc.masterText}\n我的作答：用神选了${state.blindUserYs}，结果判了${state.blindUserVerdict}，理由是「${state.blindUserReason || '未写'}」。\n请分三点回复：1. 哪里看准了；2. 哪个关键环节看漏或看反了；3. 下次遇到同类卦的具体改进建议。` }], { tier: 'flash' });
    state.blindAiReview = out.replace(/\*/g, '').trim(); renderStudyView();
  } catch (e) { showToast('批改失败：' + e.message); if (btn) { btn.disabled = false; btn.textContent = '重试点评'; } }
}

async function gradeGenericBlindWithAI() {
  if (!ensureApiKey()) return;
  const ac = state.aiBlindCase || state.blindCase, btn = document.getElementById('gradeBlindAiBtn');
  if (!ac) return;
  if (btn) { btn.disabled = true; btn.textContent = '参悟点评中...'; }
  try {
    const out = await callLLM([{ role: 'user', content: `我是${ac.cat}学习者，刚做完一道盲断题，请客观直爽地批改我的答案并给改进建议（严禁吹捧、严禁星号）：\n盘面与问题：${ac.chartText}\n标准解析：${ac.answerText}\n我的作答：「${state.blindUserReason || '未填写'}」\n请分三点回复：1. 看准的地方；2. 漏看或偏差点；3. 针对性练习建议。` }], { tier: 'flash' });
    state.blindAiReview = out.replace(/\*/g, '').trim(); renderStudyView();
  } catch (e) { showToast('点评失败：' + e.message); if (btn) { btn.disabled = false; btn.textContent = '重试点评'; } }
}

async function extractBlindCaseFromBooks() {
  if (!ensureApiKey()) return;
  const lyBooks = state.books.filter(b => b.category === '六爻' || b.category === '其他');
  if (!lyBooks.length) return showToast('书房还没有上传六爻书，可先点「在线找书」一键导入《增删卜易》');
  const chs = state.chapters.filter(c => lyBooks.some(b => b.id === c.bookId) && (c.content || '').length > 180);
  if (!chs.length) return showToast('书库中未找到可用文本页');
  const pick = chs[Math.floor(Math.random() * chs.length)], book = lyBooks.find(b => b.id === pick.bookId);
  const btn = document.getElementById('bookBlindBtn'); if (btn) { btn.disabled = true; btn.textContent = '抽题中...'; }
  try {
    const out = (await callLLM([{ role: 'user', content: `从下面《${book.title}》第${pick.pageNum}页文字中，提炼一个适合盲断的六爻练习题。若本页没有完整卦例，请据本页理法编一道标准例题。严格按下面 5 行输出，严禁星号：\n事项：一句话占问之事\n月日：如卯月戊辰日\n用神：从 妻财/官鬼/父母/子孙/兄弟/世爻 选一个\n结论：从 成/败/反复 选一个\n原解：100字以内白话解析\n\n原书文本：${pick.content.slice(0, 1200)}` }], { tier: 'flash' })).replace(/\*/g, '');
    const question = (out.match(/事项[:：](.+)/)?.[1] || '书库随机卦例').trim();
    const md = (out.match(/月日[:：](.+)/)?.[1] || '卯月戊辰日').trim();
    const answerYs = (out.match(/用神[:：](.+)/)?.[1] || '妻财').trim().slice(0, 2);
    const answerVerdict = (out.match(/结论[:：](.+)/)?.[1] || '成').trim().slice(0, 2);
    const masterText = (out.match(/原解[:：]([\s\S]+)/)?.[1] || out).trim();
    const monthMatch = md.match(/([子丑寅卯辰巳午未申酉戌亥])月/);
    const dayGzMatch = md.match(/([甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥])/);
    const parsedMonthGz = monthMatch ? `${monthMatch[1]}月` : (md.slice(0, 2) || '卯月');
    const parsedDayGzRaw = dayGzMatch ? dayGzMatch[1] : '戊辰';
    const parsedXunkong = getXunKongOfGz(parsedDayGzRaw) || '戌亥';
    const randHex = HEX_DATA.list[Math.floor(Math.random() * HEX_DATA.list.length)];
    const newCase = { id: uid('bc'), cat:'六爻', lvl: state.pracLevel || '进阶', tag: '原书抽题', isCustom: true, source: `《${book.title}》第${pick.pageNum}页`, question, monthGz: parsedMonthGz, dayGz: `${parsedDayGzRaw}日`, xunkong: parsedXunkong, mainKey: randHex.key, moving: [Math.floor(Math.random() * 6) + 1], answerYs, answerVerdict, masterText };
    state.customBlind.push(newCase);
    await savePracticeBank();
    const pool = getPracticePool('六爻', 'blind');
    setPracticeIdx('六爻', 'blind', pool.length - 1, true);
    renderStudyView();
  } catch (e) { showToast('抽题失败：' + e.message); }
  finally { if (btn) { btn.disabled = false; btn.textContent = '从我书里抽'; } }
}

function nextYingqiCase() { stepPractice(1); }
async function revealYingqiAnswer() {
  bumpPracticeProgress();
  const cat = state.studyCat || '六爻', list = getPracticePool(cat, 'yingqi');
  const yc = list[getPracticeIdx(cat, 'yingqi', list.length)];
  markQuestionResult(yc.id, 'ok');
  if (!(state.yingqiUserAns || '').trim() || !state.settings.apiKey) { state.yingqiReview = yc.answer; renderStudyView(); return; }
  state.yingqiReview = '正在核对你的应期推演...'; renderStudyView();
  try {
    const out = await callLLM([{ role: 'user', content: `题干：${yc.scenario}\n参考应期：${yc.answer}\n用户的推演：「${state.yingqiUserAns}」\n请用两三句直爽大白话判断用户推得准不准、差在哪一步（严禁星号）。` }], { tier: 'flash' });
    state.yingqiReview = out.replace(/\*/g, '').trim() + '\n\n【参考应期】' + yc.answer;
    renderStudyView();
  } catch (e) { state.yingqiReview = yc.answer; renderStudyView(); }
}
async function generateNewYingqiCase() {
  if (!ensureApiKey()) return;
  const btn = document.getElementById('genYingqiBtn'); if (btn) { btn.disabled = true; btn.textContent = '出题中...'; }
  const cat = state.studyCat || '六爻', lvl = state.pracLevel || '入门';
  try {
    const out = (await callLLM([{ role: 'user', content: `请出一道【${cat} · ${lvl}难度】的应期或动变推演题。严格按三行输出，严禁星号：\n考点：四个字\n题干：70字以内给出具体盘面条件与问题\n参考应期：80字以内给出明确应期结论与理由` }], { tier: 'flash' })).replace(/\*/g, '');
    const item = { id: uid('yq'), cat, lvl, isCustom: true, tag: (out.match(/考点[:：](.+)/)?.[1] || '应期推演').trim(), scenario: (out.match(/题干[:：]([\s\S]+?)(?=参考应期[:：])/)?.[1] || out).trim(), answer: (out.match(/参考应期[:：]([\s\S]+)/)?.[1] || '').trim() };
    state.customYingqi.push(item);
    await savePracticeBank();
    const list = getPracticePool(cat, 'yingqi');
    setPracticeIdx(cat, 'yingqi', list.length - 1, true);
    renderStudyView();
  } catch (e) { showToast('出题失败：' + e.message); }
  finally { if (btn) { btn.disabled = false; btn.textContent = '+ AI 出新题'; } }
}

function nextFlawCase() { stepPractice(1); }
async function revealFlawTrap() {
  bumpPracticeProgress();
  const cat = state.studyCat || '六爻', list = getPracticePool(cat, 'flaw');
  const fc = list[getPracticeIdx(cat, 'flaw', list.length)];
  markQuestionResult(fc.id, 'ok');
  if (!state.flawUserAns.trim() || !state.settings.apiKey) { state.flawAiReview = fc.trap; renderStudyView(); return; }
  state.flawAiReview = '正在核对你的挑刺思路...'; renderStudyView();
  try {
    const out = await callLLM([{ role: 'user', content: `错题原文：${fc.statement}\n真实硬伤：${fc.trap}\n用户的挑刺回答：「${state.flawUserAns}」\n请用两句直爽大白话判断用户有没有抓到真硬伤，并补充关键点（严禁星号）。` }], { tier: 'flash' });
    state.flawAiReview = out.replace(/\*/g, '').trim() + '\n\n【标准硬伤】' + fc.trap;
    renderStudyView();
  } catch (e) { state.flawAiReview = fc.trap; renderStudyView(); }
}
async function generateNewFlawCase() {
  if (!ensureApiKey()) return;
  const btn = document.getElementById('genFlawBtn'); if (btn) { btn.disabled = true; btn.textContent = '出题中...'; }
  const cat = state.studyCat || '六爻', lvl = state.pracLevel || '入门';
  try {
    const out = (await callLLM([{ role: 'user', content: `请编一道【${cat} · ${lvl}难度】断语挑刺题：写一段听起来很专业、但故意埋了 1 个经典逻辑硬伤的假断语。严格按三行输出，严禁星号：\n考点：四个字\n假断语：60字以内\n硬伤：80字以内一针见血拆穿` }], { tier: 'flash' })).replace(/\*/g, '');
    const item = { id: uid('fl'), cat, lvl, isCustom: true, tag: (out.match(/考点[:：](.+)/)?.[1] || '理法陷阱').trim(), statement: (out.match(/假断语[:：]([\s\S]+?)(?=硬伤[:：])/)?.[1] || out).trim(), trap: (out.match(/硬伤[:：]([\s\S]+)/)?.[1] || '').trim() };
    state.customFlaw.push(item);
    await savePracticeBank();
    const list = getPracticePool(cat, 'flaw');
    setPracticeIdx(cat, 'flaw', list.length - 1, true);
    renderStudyView();
  } catch (e) { showToast('出题失败：' + e.message); }
  finally { if (btn) { btn.disabled = false; btn.textContent = '+ AI 出题'; } }
}
