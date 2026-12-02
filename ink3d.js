// ==================== 参悟 V21 · 古风水墨 3D 观象引擎 (ink3d.js) ====================
// 零外部 CDN 依赖 · 60fps 原生 3D 透视投影 + 宋画水墨青玉质感 + 360° 触控惯性旋转
// 涵盖：1. 六爻宣纸案盘 3D 古钱实抛  2. 3D 六爻卦气生克仪  3. 3D 八字十二地支玉璧星阵  4. 3D 奇门五层悬浮式盘

const INK3D = {
  modalRaf: 0,
  mode: '',
  rec: null,
  rotX: 0.42,
  rotY: -0.35,
  velX: 0,
  velY: 0,
  zoom: 1,
  dragging: false,
  lastX: 0,
  lastY: 0,
  autoSpin: true,
  explode: 0.68, // 奇门分层展开比例 0..1
  lyFocusPos: null,
  bzDyIdx: 0,
  bzLnIdx: 0,
  t: 0,
  // 3D 古钱起卦台状态
  coinRaf: 0,
  coins: [],
  coinAnimRunning: false,
  coinRipples: []
};

function getInk3DPalette() {
  const th = document.documentElement.getAttribute('data-theme') || 'shuimo';
  if (th === 'night') {
    return {
      dark: true,
      bgTop: '#161A19', bgBot: '#0F1211',
      paper: '#1B201E', paperEdge: 'rgba(230,225,213,0.16)',
      ink: '#E8E4DA', inkSub: '#9EA49D', inkLine: 'rgba(232,228,218,0.22)',
      jade: '#5B8F85', jadeFill: 'rgba(91,143,133,0.22)', jadeTop: '#243532', jadeSide: '#192624',
      seal: '#D95B4A', sealSoft: 'rgba(217,91,74,0.22)',
      gold: '#C9A462', goldSoft: 'rgba(201,164,98,0.22)',
      wood: '#68BE92',
      coinFront: '#B69354', coinFrontRim: '#755B2D', coinBack: '#4F6E67', coinBackRim: '#2C423D',
      mist: 'rgba(155,184,176,0.06)'
    };
  }
  if (th === 'jade') {
    return {
      dark: false,
      bgTop: '#F3F7F4', bgBot: '#E4EDE7',
      paper: '#F7FAF8', paperEdge: 'rgba(42,84,74,0.16)',
      ink: '#1A2622', inkSub: '#5A7068', inkLine: 'rgba(42,84,74,0.18)',
      jade: '#2A544A', jadeFill: 'rgba(42,84,74,0.13)', jadeTop: '#E9F2EC', jadeSide: '#C7DBD0',
      seal: '#B83B2A', sealSoft: 'rgba(184,59,42,0.14)',
      gold: '#9E7B3B', goldSoft: 'rgba(158,123,59,0.18)',
      wood: '#2F6F52',
      coinFront: '#C5A467', coinFrontRim: '#846835', coinBack: '#6E887E', coinBackRim: '#3F564E',
      mist: 'rgba(42,84,74,0.05)'
    };
  }
  return {
    dark: false,
    bgTop: '#F8F5EE', bgBot: '#ECE6D8',
    paper: '#FBF9F3', paperEdge: 'rgba(34,37,38,0.14)',
    ink: '#1F2224', inkSub: '#6B6A64', inkLine: 'rgba(34,37,38,0.15)',
    jade: '#2D4644', jadeFill: 'rgba(45,70,68,0.12)', jadeTop: '#F5F1E7', jadeSide: '#D8D0C0',
    seal: '#B83B2A', sealSoft: 'rgba(184,59,42,0.14)',
    gold: '#9E7A3C', goldSoft: 'rgba(158,122,60,0.18)',
    wood: '#3A7D5C',
    coinFront: '#C7A668', coinFrontRim: '#836632', coinBack: '#72847E', coinBackRim: '#41504B',
    mist: 'rgba(45,70,68,0.045)'
  };
}

// 通用 3D 旋转投影（右手坐标系：X右、Y上、Z朝向观者）
function proj3D(x, y, z, cx, cy, scale, rx, ry) {
  const cyR = Math.cos(ry), syR = Math.sin(ry);
  const x1 = x * cyR + z * syR;
  const z1 = -x * syR + z * cyR;
  const cxR = Math.cos(rx), sxR = Math.sin(rx);
  const y2 = y * cxR - z1 * sxR;
  const z2 = y * sxR + z1 * cxR;
  const fov = 560;
  const dist = fov / (fov - z2 + 240);
  return { sx: cx + x1 * dist * scale, sy: cy - y2 * dist * scale, z: z2, s: dist * scale };
}

function drawInkBackdrop(ctx, w, h, pal, t) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, pal.bgTop);
  g.addColorStop(1, pal.bgBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // 极淡宋画远山烟岚笔意
  ctx.save();
  ctx.fillStyle = pal.mist;
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w; x += 24) {
    const wave = Math.sin(x * 0.011 + 0.8) * 24 + Math.cos(x * 0.022) * 10;
    ctx.lineTo(x, h * 0.78 + wave);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();
  // 淡墨光晕
  const rg = ctx.createRadialGradient(w * 0.5, h * 0.44, 12, w * 0.5, h * 0.44, Math.max(w, h) * 0.46);
  rg.addColorStop(0, pal.dark ? 'rgba(155,184,176,0.08)' : 'rgba(255,252,244,0.65)');
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

// ==================== 1. 六爻起卦 · 3D 宣纸案盘古钱实抛 ====================
function initCoinTray3D() {
  const cv = document.getElementById('lyCoin3DCanvas');
  if (!cv) return;
  if (!INK3D.coins.length) {
    INK3D.coins = [
      { x: -64, y: 12, z: 0, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, rz: 0.2, vrx: 0, vry: 0, vrz: 0, face: 1, targetFace: 1 },
      { x: 4,   y: -26, z: 0, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, rz: -0.3, vrx: 0, vry: 0, vrz: 0, face: 0, targetFace: 0 },
      { x: 66,  y: 16, z: 0, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, rz: 0.5, vrx: 0, vry: 0, vrz: 0, face: 1, targetFace: 1 }
    ];
  }
  drawCoinTrayFrame();
}

function drawAntiqueCoin3D(ctx, cx, cy, coin, pal) {
  const r = 30;
  const liftScale = 1 + coin.z / 240;
  const sx = cx + coin.x;
  const sy = cy + coin.y - coin.z * 0.92;
  // 地面水墨软阴影
  const shScale = Math.max(0.45, 1 - coin.z / 260);
  ctx.save();
  ctx.translate(cx + coin.x, cy + coin.y + 8);
  ctx.scale(shScale, shScale * 0.52);
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.06, 0, Math.PI * 2);
  ctx.fillStyle = pal.dark ? `rgba(0,0,0,${0.48 * shScale})` : `rgba(34,37,38,${0.18 * shScale})`;
  ctx.fill();
  ctx.restore();

  // 透视倾斜压缩模拟 3D 翻转厚度
  const cosTilt = Math.cos(coin.rx);
  const showingFront = cosTilt >= 0 ? (coin.face === 1) : (coin.face === 0);
  const flatY = Math.max(0.14, Math.abs(cosTilt));
  const thickness = 5.5 * (1 - flatY * 0.65);

  ctx.save();
  ctx.translate(sx, sy);
  ctx.scale(liftScale, liftScale);
  ctx.rotate(coin.rz);

  // 铜钱 3D 侧边厚壁（多层切片）
  const rimCol = showingFront ? pal.coinFrontRim : pal.coinBackRim;
  for (let k = Math.ceil(thickness); k >= 1; k--) {
    ctx.save();
    ctx.translate(0, k * 0.9);
    ctx.scale(1, flatY);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = rimCol;
    ctx.fill();
    ctx.restore();
  }

  // 铜钱正面/背面圆面
  ctx.save();
  ctx.scale(1, flatY);
  const grad = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 4, 0, 0, r);
  if (showingFront) {
    grad.addColorStop(0, '#DFC388');
    grad.addColorStop(0.65, pal.coinFront);
    grad.addColorStop(1, pal.coinFrontRim);
  } else {
    grad.addColorStop(0, '#8FA69E');
    grad.addColorStop(0.65, pal.coinBack);
    grad.addColorStop(1, pal.coinBackRim);
  }
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = showingFront ? 'rgba(84,60,22,0.55)' : 'rgba(28,44,39,0.55)';
  ctx.stroke();

  // 内廓细环
  ctx.beginPath();
  ctx.arc(0, 0, r - 4.2, 0, Math.PI * 2);
  ctx.lineWidth = 0.9;
  ctx.strokeStyle = 'rgba(255,250,235,0.32)';
  ctx.stroke();

  // 传统方孔
  const hole = 8.4;
  ctx.fillStyle = pal.paper;
  ctx.fillRect(-hole / 2, -hole / 2, hole, hole);
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = showingFront ? 'rgba(92,66,24,0.65)' : 'rgba(28,44,39,0.65)';
  ctx.strokeRect(-hole / 2, -hole / 2, hole, hole);

  // 阳面四字（乾隆通宝）或 阴面云纹背
  if (flatY > 0.35) {
    ctx.fillStyle = showingFront ? 'rgba(54,36,12,0.82)' : 'rgba(244,242,236,0.78)';
    ctx.font = '700 9.5px "Songti SC", "STSong", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (showingFront) {
      ctx.fillText('乾', 0, -16.5);
      ctx.fillText('隆', 0, 17);
      ctx.fillText('通', 16.5, 0.5);
      ctx.fillText('宝', -16.5, 0.5);
    } else {
      ctx.fillText('阴', 0, -16.5);
      ctx.fillText('背', 0, 17);
      ctx.beginPath();
      ctx.arc(-16, 0, 3.2, 0, Math.PI * 2);
      ctx.arc(16, 0, 3.2, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(244,242,236,0.55)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }
  }
  ctx.restore();
  ctx.restore();
}

function drawCoinTrayFrame() {
  const cv = document.getElementById('lyCoin3DCanvas');
  if (!cv) return;
  const dpr = Math.min(window.devicePixelRatio || 2, 2.5);
  const cssW = cv.clientWidth || 320;
  const cssH = cv.clientHeight || 198;
  if (cv.width !== Math.round(cssW * dpr) || cv.height !== Math.round(cssH * dpr)) {
    cv.width = Math.round(cssW * dpr);
    cv.height = Math.round(cssH * dpr);
  }
  const ctx = cv.getContext('2d');
  ctx.save();
  ctx.scale(dpr, dpr);
  const pal = getInk3DPalette();
  drawInkBackdrop(ctx, cssW, cssH, pal, 0);

  const cx = cssW / 2, cy = cssH * 0.56;
  // 宣纸案盘透视椭圆底盘
  ctx.save();
  ctx.translate(cx, cy + 4);
  ctx.scale(1, 0.54);
  ctx.beginPath();
  ctx.arc(0, 0, Math.min(cssW * 0.41, 134), 0, Math.PI * 2);
  ctx.fillStyle = pal.paper;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = pal.paperEdge;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, Math.min(cssW * 0.36, 118), 0, Math.PI * 2);
  ctx.setLineDash([4, 5]);
  ctx.lineWidth = 1;
  ctx.strokeStyle = pal.inkLine;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // 落盘水墨涟漪
  INK3D.coinRipples = INK3D.coinRipples.filter(rp => rp.a > 0.02);
  INK3D.coinRipples.forEach(rp => {
    ctx.save();
    ctx.translate(cx + rp.x, cy + rp.y + 4);
    ctx.scale(1, 0.52);
    ctx.beginPath();
    ctx.arc(0, 0, rp.r, 0, Math.PI * 2);
    ctx.strokeStyle = pal.dark ? `rgba(155,184,176,${rp.a})` : `rgba(45,70,68,${rp.a})`;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
    rp.r += 1.6;
    rp.a *= 0.92;
  });

  // 按 Y 深度排序绘制三枚 3D 古钱
  const sorted = [...INK3D.coins].sort((a, b) => a.y - b.y);
  sorted.forEach(c => drawAntiqueCoin3D(ctx, cx, cy, c, pal));

  // 右下角微小朱砂印角
  ctx.fillStyle = pal.seal;
  ctx.font = '600 10px "Songti SC", serif';
  ctx.textAlign = 'right';
  ctx.fillText('铜钱占', cssW - 12, cssH - 10);
  ctx.restore();
}

function triggerCoin3DToss() {
  if (INK3D.coinAnimRunning) return;
  if (typeof castState === 'undefined' || castState.lyYaoRolls.length >= 6) return;
  if (typeof playStoneSound === 'function') playStoneSound(true);
  if (navigator.vibrate) navigator.vibrate(18);
  INK3D.coinAnimRunning = true;
  const targets = [
    { x: -66 + (Math.random() - 0.5) * 16, y: 12 + (Math.random() - 0.5) * 18 },
    { x: (Math.random() - 0.5) * 20,       y: -24 + (Math.random() - 0.5) * 14 },
    { x: 66 + (Math.random() - 0.5) * 16,  y: 14 + (Math.random() - 0.5) * 18 }
  ];
  const faces = [Math.random() < 0.5 ? 1 : 0, Math.random() < 0.5 ? 1 : 0, Math.random() < 0.5 ? 1 : 0];
  INK3D.coins = faces.map((f, i) => ({
    x: (i - 1) * 32, y: 20, z: 12,
    tx: targets[i].x, ty: targets[i].y,
    vz: 11.5 + Math.random() * 2.5,
    rx: Math.random() * Math.PI,
    vrx: 0.42 + Math.random() * 0.16,
    rz: Math.random() * Math.PI,
    vrz: (Math.random() - 0.5) * 0.22,
    face: f, landed: false, bounces: 0
  }));

  let frame = 0;
  const step = () => {
    frame++;
    let allDone = true;
    INK3D.coins.forEach(c => {
      if (!c.landed) {
        allDone = false;
        c.x += (c.tx - c.x) * 0.11;
        c.y += (c.ty - c.y) * 0.11;
        c.z += c.vz;
        c.vz -= 0.72;
        c.rx += c.vrx;
        c.rz += c.vrz;
        if (c.z <= 0) {
          c.z = 0;
          c.bounces++;
          INK3D.coinRipples.push({ x: c.x, y: c.y, r: 22, a: 0.36 });
          if (c.bounces >= 2 || Math.abs(c.vz) < 3.2) {
            c.landed = true;
            c.vz = 0;
            // 落定时对齐正面(0)保证显示准确字/背
            c.rx = 0;
            c.vrx = 0;
          } else {
            c.vz = Math.abs(c.vz) * 0.42;
            c.vrx *= 0.55;
            c.vrz *= 0.55;
          }
        }
      }
    });
    drawCoinTrayFrame();
    if (!allDone && frame < 70) {
      INK3D.coinRaf = requestAnimationFrame(step);
    } else {
      INK3D.coins.forEach(c => { c.z = 0; c.rx = 0; c.landed = true; });
      drawCoinTrayFrame();
      INK3D.coinAnimRunning = false;
      // 传统三钱法：背=3(阴面), 字=2(阳面) → 6老阴(3背) 7少阳(1背2字) 8少阴(2背1字) 9老阳(3字)
      // 这里 face=1 为阳面(字=3? 传统字为阳=3背为阴=2，或字=2背=3；保持均等概率: sum = 6 + sum(face))
      const frontCnt = faces.reduce((a, b) => a + b, 0);
      const valMap = [6, 7, 8, 9]; // 0字(3背)=6老阴, 1字2背=7少阳, 2字1背=8少阴, 3字=9老阳
      const val = valMap[frontCnt];
      castState.lyYaoRolls.push({ val, stones: faces.map(f => f ? 0 : 1) });
      const lbl = { 6: '三背 · 老阴 ×', 7: '一字两背 · 少阳 —', 8: '两字一背 · 少阴 --', 9: '三字 · 老阳 ○' }[val];
      if (typeof renderDivineView === 'function') renderDivineView();
      requestAnimationFrame(drawCoinTrayFrame);
      if (typeof showToast === 'function') showToast(`第 ${castState.lyYaoRolls.length} 爻落定：${lbl}`);
      if (castState.lyYaoRolls.length === 6 && typeof submitLiuyaoByMode === 'function') {
        setTimeout(() => submitLiuyaoByMode(), 620);
      }
    }
  };
  cancelAnimationFrame(INK3D.coinRaf);
  INK3D.coinRaf = requestAnimationFrame(step);
}

// ==================== 2. 3D 古风全屏观象仪（六爻卦气仪 / 八字十二地支玉璧 / 奇门五层式盘） ====================
function openInk3DModal(mode, rec) {
  const targetRec = rec || state.currentResult;
  if (!targetRec) return showToast('请先排盘后再进入 3D 观象');
  INK3D.mode = mode;
  INK3D.rec = targetRec;
  INK3D.zoom = 1;
  INK3D.velX = 0; INK3D.velY = 0;
  INK3D.autoSpin = true;
  if (mode === 'liuyao') {
    INK3D.rotX = 0.24; INK3D.rotY = -0.32;
    INK3D.lyFocusPos = targetRec.data?.lockedYongshenPos || null;
  } else if (mode === 'bazi') {
    INK3D.rotX = 0.72; INK3D.rotY = 0.0;
    INK3D.bzDyIdx = state.bzSelDyIdx || 0;
    INK3D.bzLnIdx = state.bzSelLnIdx || 0;
  } else {
    INK3D.rotX = 0.62; INK3D.rotY = -0.28;
    INK3D.explode = 0.68;
  }

  const titleMap = { liuyao: '3D 水墨六爻卦气仪', bazi: '3D 十二地支玉璧星阵', qimen: '3D 奇门五层悬浮式盘' };
  const tEl = document.getElementById('ink3dTitle');
  if (tEl) tEl.textContent = titleMap[mode] || '3D 古风观象';

  renderInk3DControls();
  openOverlay('ink3dOverlay');
  bindInk3DCanvasEvents();
  startInk3DLoop();
}

function closeInk3DModal() {
  cancelAnimationFrame(INK3D.modalRaf);
  INK3D.modalRaf = 0;
  closeOverlay('ink3dOverlay');
}

function renderInk3DControls() {
  const ctrl = document.getElementById('ink3dControls');
  const note = document.getElementById('ink3dFootNote');
  if (!ctrl || !INK3D.rec) return;

  if (INK3D.mode === 'liuyao') {
    const d = INK3D.rec.data, mh = HEX_DATA.byKey[d.mainKey];
    const simM = d.simMonthBranch || d.monthGz[1], simD = d.simDayBranch || d.dayGz[1];
    const exam = runLiuyaoPhysicalExam(mh, new Set(d.moving || []), simM, simD, d.xunkong);
    ctrl.innerHTML = `
      <div style="display:flex;gap:5px;overflow-x:auto;padding-bottom:4px;">
        <button class="chip ${!INK3D.lyFocusPos?'accent':''}" style="padding:5px 10px;font-size:12px;" onclick="setInk3DLyFocus(null)">全盘概览</button>
        ${[5,4,3,2,1,0].map(i => {
          const r = exam.examRows[i];
          return `<button class="chip ${INK3D.lyFocusPos===r.pos?'accent':''}" style="padding:5px 9px;font-size:12px;" onclick="setInk3DLyFocus(${r.pos})">${POS_CN[r.pos]}·${r.liuqin}${r.branch}</button>`;
        }).join('')}
      </div>`;
    if (note) {
      if (INK3D.lyFocusPos) {
        const lk = exam.examRows.find(x => x.pos === INK3D.lyFocusPos);
        note.innerHTML = `<strong>焦点：${POS_CN[lk.pos]} ${lk.liuqin}${lk.branch}${lk.wx}</strong> · 墨青弧=原神相生 ｜ 朱砂虚弧=忌神相克 ｜ 淡金弧=冲合关系（拖动画布可 360° 旋转）`;
      } else {
        note.innerHTML = `<strong>${mh.name}${exam.bianHex ? ' 变 ' + exam.bianHex.name : '（静卦）'}</strong> · ${simM}月 ${d.dayGz}日（空${d.xunkong}）· 点上方任意爻即可投射 3D 生克冲合弧线`;
      }
    }
  } else if (INK3D.mode === 'bazi') {
    const d = INK3D.rec.data;
    const dy = d.dayun[INK3D.bzDyIdx] || d.dayun[0];
    const ln = dy?.liunian?.[INK3D.bzLnIdx] || dy?.liunian?.[0];
    ctrl.innerHTML = `
      <div style="display:flex;gap:5px;overflow-x:auto;padding-bottom:6px;">
        ${(d.dayun || []).slice(0, 8).map((item, idx) =>
          `<button class="chip ${idx===INK3D.bzDyIdx?'accent':''}" style="padding:4px 9px;font-size:11.5px;" onclick="setInk3DBaziStep(${idx},0)">${item.gz}(${item.age}岁)</button>`
        ).join('')}
      </div>
      <div style="display:flex;gap:5px;overflow-x:auto;">
        ${(dy?.liunian || []).map((l, idx) =>
          `<button class="chip ${idx===INK3D.bzLnIdx?'seal':''}" style="padding:4px 8px;font-size:11.5px;" onclick="setInk3DBaziStep(${INK3D.bzDyIdx},${idx})">${l.year}${l.gz}</button>`
        ).join('')}
      </div>`;
    if (note) {
      note.innerHTML = `<strong>原局四柱（墨青玉印）+ 大运 ${dy?.gz||''} / 流年 ${ln?.gz||''}（朱砂印）</strong> · 墨青三角=三合/三会 ｜ 朱砂直线=六冲 ｜ 淡金弧=六合`;
    }
  } else if (INK3D.mode === 'qimen') {
    ctrl.innerHTML = `
      <div style="display:flex;align-items:center;gap:10px;font-size:12.5px;">
        <span style="flex-shrink:0;color:var(--text-2);">五层立体展开</span>
        <input type="range" min="0" max="100" value="${Math.round(INK3D.explode * 100)}" style="flex:1;accent-color:var(--accent);" oninput="INK3D.explode=Number(this.value)/100" />
        <button class="pill-mini xs" onclick="INK3D.rotX=0.62;INK3D.rotY=-0.28;INK3D.zoom=1;">复位</button>
      </div>`;
    if (note) {
      const d = INK3D.rec.data;
      note.innerHTML = `<strong>${d.dun} · ${d.type}</strong> · 值符 ${d.zhiFuStar} / 值使 ${d.zhiShiDoor} · 上下拖动可俯仰观察五层叠加`;
    }
  }
}

function setInk3DLyFocus(pos) { INK3D.lyFocusPos = pos; renderInk3DControls(); }
function setInk3DBaziStep(dyIdx, lnIdx) { INK3D.bzDyIdx = dyIdx; INK3D.bzLnIdx = lnIdx; renderInk3DControls(); }
function toggleInk3DAutoSpin() {
  INK3D.autoSpin = !INK3D.autoSpin;
  const b = document.getElementById('ink3dSpinBtn');
  if (b) b.textContent = INK3D.autoSpin ? '缓转中' : '已定盘';
}
function adjustInk3DZoom(delta) { INK3D.zoom = Math.max(0.7, Math.min(1.55, INK3D.zoom + delta)); }

function bindInk3DCanvasEvents() {
  const cv = document.getElementById('ink3dCanvas');
  if (!cv || cv._bound3d) return;
  cv._bound3d = true;
  const onDown = (x, y) => { INK3D.dragging = true; INK3D.lastX = x; INK3D.lastY = y; INK3D.velX = 0; INK3D.velY = 0; };
  const onMove = (x, y) => {
    if (!INK3D.dragging) return;
    const dx = x - INK3D.lastX, dy = y - INK3D.lastY;
    INK3D.lastX = x; INK3D.lastY = y;
    INK3D.rotY += dx * 0.0085;
    INK3D.rotX = Math.max(-1.15, Math.min(1.32, INK3D.rotX + dy * 0.0085));
    INK3D.velY = dx * 0.004; INK3D.velX = dy * 0.003;
  };
  const onUp = () => { INK3D.dragging = false; };
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture?.(e.pointerId); onDown(e.clientX, e.clientY); });
  cv.addEventListener('pointermove', e => onMove(e.clientX, e.clientY));
  cv.addEventListener('pointerup', onUp);
  cv.addEventListener('pointercancel', onUp);
}

function startInk3DLoop() {
  cancelAnimationFrame(INK3D.modalRaf);
  const tick = () => {
    if (!document.getElementById('ink3dOverlay')?.classList.contains('open')) return;
    INK3D.t += 0.016;
    if (!INK3D.dragging) {
      INK3D.rotY += INK3D.velY + (INK3D.autoSpin ? 0.0032 : 0);
      INK3D.rotX = Math.max(-1.15, Math.min(1.32, INK3D.rotX + INK3D.velX));
      INK3D.velX *= 0.92; INK3D.velY *= 0.92;
    }
    renderInk3DScene();
    INK3D.modalRaf = requestAnimationFrame(tick);
  };
  INK3D.modalRaf = requestAnimationFrame(tick);
}

function renderInk3DScene() {
  const cv = document.getElementById('ink3dCanvas');
  if (!cv || !INK3D.rec) return;
  const dpr = Math.min(window.devicePixelRatio || 2, 2.5);
  const w = cv.clientWidth || 360, h = cv.clientHeight || 420;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  }
  const ctx = cv.getContext('2d');
  ctx.save();
  ctx.scale(dpr, dpr);
  const pal = getInk3DPalette();
  drawInkBackdrop(ctx, w, h, pal, INK3D.t);

  const cx = w / 2, cy = h * 0.51;
  const sc = (Math.min(w, h) / 360) * INK3D.zoom;

  if (INK3D.mode === 'liuyao') drawLiuyao3DScene(ctx, cx, cy, sc, pal);
  else if (INK3D.mode === 'bazi') drawBazi3DScene(ctx, cx, cy, sc, pal);
  else if (INK3D.mode === 'qimen') drawQimen3DScene(ctx, cx, cy, sc, pal);

  ctx.restore();
}

// 2A. 3D 六爻卦气仪（6 枚悬浮玉简爻片 + 月建日辰双玉环 + 生克冲合墨韵流弧）
function drawLiuyao3DScene(ctx, cx, cy, sc, pal) {
  const d = INK3D.rec.data, mh = HEX_DATA.byKey[d.mainKey];
  const simM = d.simMonthBranch || d.monthGz[1], simD = d.simDayBranch || d.dayGz[1];
  const exam = runLiuyaoPhysicalExam(mh, new Set(d.moving || []), simM, simD, d.xunkong);
  const lsStart = LIU_SHEN_START[d.dayGz[0]] || 0;
  const rx = INK3D.rotX, ry = INK3D.rotY;

  // 绘制月建 & 日辰外圈细玉环
  const drawOrbitRing = (rad, yOff, label, angleOff, color) => {
    ctx.beginPath();
    for (let a = 0; a <= 64; a++) {
      const ang = (a / 64) * Math.PI * 2;
      const p = proj3D(Math.cos(ang) * rad, yOff, Math.sin(ang) * rad, cx, cy, sc, rx, ry);
      if (a === 0) ctx.moveTo(p.sx, p.sy); else ctx.lineTo(p.sx, p.sy);
    }
    ctx.strokeStyle = pal.inkLine;
    ctx.lineWidth = 1;
    ctx.stroke();
    const nAng = angleOff + INK3D.t * 0.18;
    const np = proj3D(Math.cos(nAng) * rad, yOff, Math.sin(nAng) * rad, cx, cy, sc, rx, ry);
    ctx.beginPath();
    ctx.arc(np.sx, np.sy, 15 * np.s, 0, Math.PI * 2);
    ctx.fillStyle = pal.paper;
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.font = `700 ${Math.round(11 * np.s)}px "Songti SC", serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, np.sx, np.sy);
    return np;
  };
  const moonNode = drawOrbitRing(142, 118, `${simM}月`, 0.7, pal.jade);
  const dayNode  = drawOrbitRing(142, -118, `${simD}日`, 3.6, pal.seal);

  // 计算 6 个玉简爻片的 3D 锚点
  const slabPts = [];
  const drawables = [];
  for (let i = 0; i < 6; i++) {
    const r = exam.examRows[i];
    const y = -98 + i * 39;
    const centerP = proj3D(0, y, 0, cx, cy, sc, rx, ry);
    slabPts[i] = { x: 0, y, z: 0, p: centerP, r };
    const isFocus = INK3D.lyFocusPos === r.pos;
    const isMov = r.isMov;

    const makeBox = (x0, x1) => {
      const halfZ = 14, halfY = 6.5;
      const corners = [
        proj3D(x0, y + halfY, halfZ, cx, cy, sc, rx, ry),
        proj3D(x1, y + halfY, halfZ, cx, cy, sc, rx, ry),
        proj3D(x1, y + halfY, -halfZ, cx, cy, sc, rx, ry),
        proj3D(x0, y + halfY, -halfZ, cx, cy, sc, rx, ry),
        proj3D(x0, y - halfY, halfZ, cx, cy, sc, rx, ry),
        proj3D(x1, y - halfY, halfZ, cx, cy, sc, rx, ry),
        proj3D(x1, y - halfY, -halfZ, cx, cy, sc, rx, ry),
        proj3D(x0, y - halfY, -halfZ, cx, cy, sc, rx, ry)
      ];
      const avgZ = corners.reduce((a, c) => a + c.z, 0) / 8;
      return {
        z: avgZ,
        draw: () => {
          const poly = (idxs, fill, stroke) => {
            ctx.beginPath();
            idxs.forEach((k, m) => m === 0 ? ctx.moveTo(corners[k].sx, corners[k].sy) : ctx.lineTo(corners[k].sx, corners[k].sy));
            ctx.closePath();
            ctx.fillStyle = fill; ctx.fill();
            ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke();
          };
          const topFill = isFocus ? pal.jade : (isMov ? pal.seal : pal.jadeTop);
          const sideFill = isFocus ? pal.jade : (isMov ? 'rgba(184,59,42,0.78)' : pal.jadeSide);
          const borderCol = isFocus ? pal.gold : (isMov ? pal.seal : pal.inkLine);
          poly([4, 5, 6, 7], sideFill, borderCol); // bottom
          poly([0, 1, 5, 4], sideFill, borderCol); // front
          poly([1, 2, 6, 5], sideFill, borderCol); // right
          poly([0, 1, 2, 3], topFill, borderCol);  // top
        }
      };
    };

    if (r.bit === 1) {
      drawables.push(makeBox(-56, 56));
    } else {
      drawables.push(makeBox(-56, -8));
      drawables.push(makeBox(8, 56));
    }

    // 两侧古风文字铭牌
    const leftP = proj3D(-82, y, 0, cx, cy, sc, rx, ry);
    const rightP = proj3D(86, y, 0, cx, cy, sc, rx, ry);
    const ls = LIU_SHEN[(lsStart + i) % 6];
    drawables.push({
      z: centerP.z + 20,
      draw: () => {
        ctx.font = `600 ${Math.round(11 * leftP.s)}px "Songti SC", serif`;
        ctx.fillStyle = pal.inkSub;
        ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
        ctx.fillText(ls, leftP.sx, leftP.sy);
        ctx.textAlign = 'left';
        ctx.fillStyle = isFocus ? pal.jade : (isMov ? pal.seal : pal.ink);
        const tag = `${r.liuqin}${r.branch}${r.wx}${r.isShi ? '·世' : (r.isYing ? '·应' : '')}${r.isKong ? '(空)' : ''}`;
        ctx.fillText(tag, rightP.sx, rightP.sy);
        if (r.bian) {
          ctx.fillStyle = pal.seal;
          ctx.font = `500 ${Math.round(10 * rightP.s)}px "Songti SC", serif`;
          ctx.fillText(`→${r.bian.liuqin}${r.bian.branch}`, rightP.sx, rightP.sy + 12 * rightP.s);
        }
      }
    });
  }

  drawables.sort((a, b) => a.z - b.z);
  drawables.forEach(item => item.draw());

  // 焦点用神生克冲合 3D 墨韵弧线
  if (INK3D.lyFocusPos) {
    const target = slabPts[INK3D.lyFocusPos - 1];
    if (target) {
      const drawArc = (fromP, toP, color, dashed, lbl) => {
        const mx = (fromP.sx + toP.sx) / 2 + (fromP.sx < cx ? -36 : 36);
        const my = (fromP.sy + toP.sy) / 2 - 10;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(fromP.sx, fromP.sy);
        ctx.quadraticCurveTo(mx, my, toP.sx, toP.sy);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        if (dashed) ctx.setLineDash([5, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
        if (lbl) {
          ctx.fillStyle = color;
          ctx.font = '700 10.5px "Songti SC", serif';
          ctx.textAlign = 'center';
          ctx.fillText(lbl, mx * 0.55 + toP.sx * 0.45, my * 0.55 + toP.sy * 0.45);
        }
        ctx.restore();
      };
      // 月建、日辰对用神作用
      const mRel = getWxRelation(BRANCH_WX[BRANCHES.indexOf(simM)], target.r.wx);
      if (mRel === '生') drawArc(moonNode, target.p, pal.wood, false, '月生');
      else if (mRel === '克' || LIU_CHONG[simM] === target.r.branch) drawArc(moonNode, target.p, pal.seal, true, LIU_CHONG[simM] === target.r.branch ? '月破' : '月克');
      const dRel = getWxRelation(BRANCH_WX[BRANCHES.indexOf(simD)], target.r.wx);
      if (dRel === '生') drawArc(dayNode, target.p, pal.wood, false, '日生');
      else if (dRel === '克' || LIU_CHONG[simD] === target.r.branch) drawArc(dayNode, target.p, pal.seal, true, LIU_CHONG[simD] === target.r.branch ? '日冲' : '日克');
      // 卦内动爻/冲合关系
      slabPts.forEach(sp => {
        if (sp.r.pos === target.r.pos) return;
        const rel = getWxRelation(sp.r.wx, target.r.wx);
        const isAct = sp.r.isMov || sp.r.tags.includes('暗动');
        if (isAct && rel === '生') drawArc(sp.p, target.p, pal.wood, false, '原神生');
        else if (isAct && rel === '克') drawArc(sp.p, target.p, pal.seal, true, '忌神克');
        else if (LIU_HE[sp.r.branch] === target.r.branch) drawArc(sp.p, target.p, pal.gold, false, '六合');
        else if (LIU_CHONG[sp.r.branch] === target.r.branch) drawArc(sp.p, target.p, pal.seal, true, '相冲');
      });
    }
  }
}

// 2B. 3D 八字十二地支玉璧星阵（南午北子正传统方位 + 三合三角 + 六冲朱砂线 + 大运流年实时变阵）
function drawBazi3DScene(ctx, cx, cy, sc, pal) {
  const d = INK3D.rec.data;
  const rx = INK3D.rotX, ry = INK3D.rotY;
  const R = 128, rIn = 86;

  // 玉璧厚度切片
  for (let layer = -8; layer <= 0; layer += 4) {
    const isTop = layer === 0;
    ctx.beginPath();
    for (let a = 0; a <= 72; a++) {
      const ang = (a / 72) * Math.PI * 2;
      const p = proj3D(Math.cos(ang) * R, layer, Math.sin(ang) * R, cx, cy, sc, rx, ry);
      if (a === 0) ctx.moveTo(p.sx, p.sy); else ctx.lineTo(p.sx, p.sy);
    }
    ctx.closePath();
    ctx.fillStyle = isTop ? pal.jadeTop : pal.jadeSide;
    ctx.fill();
    ctx.strokeStyle = pal.paperEdge;
    ctx.lineWidth = isTop ? 1.4 : 0.8;
    ctx.stroke();
  }
  // 内环细线
  ctx.beginPath();
  for (let a = 0; a <= 64; a++) {
    const ang = (a / 64) * Math.PI * 2;
    const p = proj3D(Math.cos(ang) * rIn, 1, Math.sin(ang) * rIn, cx, cy, sc, rx, ry);
    if (a === 0) ctx.moveTo(p.sx, p.sy); else ctx.lineTo(p.sx, p.sy);
  }
  ctx.closePath();
  ctx.fillStyle = pal.paper;
  ctx.fill();
  ctx.strokeStyle = pal.inkLine;
  ctx.lineWidth = 1;
  ctx.stroke();

  // 十二地支标准传统方位角（午在正北/上，子在正下，卯左酉右）
  const branchPos = {};
  const brOrder = ['午','未','申','酉','戌','亥','子','丑','寅','卯','辰','巳'];
  brOrder.forEach((br, idx) => {
    const ang = -Math.PI / 2 + (idx / 12) * Math.PI * 2;
    const x = Math.cos(ang) * 107, z = Math.sin(ang) * 107;
    const ix = Math.cos(ang) * 78, iz = Math.sin(ang) * 78;
    branchPos[br] = {
      x, z,
      p: proj3D(x, 2, z, cx, cy, sc, rx, ry),
      innerP: proj3D(ix, 2, iz, cx, cy, sc, rx, ry)
    };
  });

  // 收集当前四柱 + 大运 + 流年地支
  const origTags = {};
  const labels = ['年','月','日','时'];
  (d.pillars || []).forEach((p, i) => {
    if (!origTags[p.b]) origTags[p.b] = [];
    origTags[p.b].push(labels[i]);
  });
  const dy = d.dayun?.[INK3D.bzDyIdx] || d.dayun?.[0];
  const ln = dy?.liunian?.[INK3D.bzLnIdx] || dy?.liunian?.[0];
  const activeBranches = new Set((d.pillars || []).map(p => p.b));
  if (dy?.b) activeBranches.add(dy.b);
  if (ln?.b) activeBranches.add(ln.b);
  const actList = [...activeBranches];

  // 先在玉璧中央画三合三角、六冲朱砂线、六合金线
  const sanheGroups = [['申','子','辰','水局'], ['亥','卯','未','木局'], ['寅','午','戌','火局'], ['巳','酉','丑','金局']];
  sanheGroups.forEach(([a, b, c, name]) => {
    if (activeBranches.has(a) && activeBranches.has(b) && activeBranches.has(c)) {
      const pa = branchPos[a].innerP, pb = branchPos[b].innerP, pc = branchPos[c].innerP;
      ctx.beginPath();
      ctx.moveTo(pa.sx, pa.sy); ctx.lineTo(pb.sx, pb.sy); ctx.lineTo(pc.sx, pc.sy);
      ctx.closePath();
      ctx.fillStyle = pal.jadeFill;
      ctx.fill();
      ctx.strokeStyle = pal.jade;
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = pal.jade;
      ctx.font = '700 11px "Songti SC", serif';
      ctx.textAlign = 'center';
      ctx.fillText('三合' + name, (pa.sx + pb.sx + pc.sx) / 3, (pa.sy + pb.sy + pc.sy) / 3);
    }
  });

  for (let i = 0; i < actList.length; i++) {
    for (let j = i + 1; j < actList.length; j++) {
      const a = actList[i], b = actList[j];
      const pa = branchPos[a].innerP, pb = branchPos[b].innerP;
      if (LIU_CHONG[a] === b) {
        ctx.beginPath(); ctx.moveTo(pa.sx, pa.sy); ctx.lineTo(pb.sx, pb.sy);
        ctx.strokeStyle = pal.seal; ctx.lineWidth = 1.8; ctx.setLineDash([5, 3]); ctx.stroke(); ctx.setLineDash([]);
      } else if (LIU_HE[a] === b) {
        ctx.beginPath(); ctx.moveTo(pa.sx, pa.sy); ctx.lineTo(pb.sx, pb.sy);
        ctx.strokeStyle = pal.gold; ctx.lineWidth = 1.6; ctx.stroke();
      }
    }
  }

  // 绘制 12 地支刻度与立体柱印（按深度排序）
  const nodes = brOrder.map(br => {
    const bp = branchPos[br];
    const hasOrig = Boolean(origTags[br]?.length);
    const isDy = dy?.b === br;
    const isLn = ln?.b === br;
    return { br, bp, hasOrig, isDy, isLn, z: bp.p.z };
  }).sort((a, b) => a.z - b.z);

  nodes.forEach(({ br, bp, hasOrig, isDy, isLn }) => {
    const p = bp.p;
    if (hasOrig || isDy || isLn) {
      const hPillar = (isLn ? 36 : (isDy ? 28 : 22));
      const topP = proj3D(bp.x, hPillar, bp.z, cx, cy, sc, rx, ry);
      const col = (isDy || isLn) ? pal.seal : pal.jade;
      ctx.beginPath();
      ctx.moveTo(p.sx, p.sy); ctx.lineTo(topP.sx, topP.sy);
      ctx.strokeStyle = col; ctx.lineWidth = 7 * p.s; ctx.lineCap = 'round'; ctx.stroke();
      ctx.beginPath();
      ctx.arc(topP.sx, topP.sy, 11 * topP.s, 0, Math.PI * 2);
      ctx.fillStyle = col; ctx.fill();
      ctx.fillStyle = '#FAF8F3';
      ctx.font = `700 ${Math.round(11 * topP.s)}px "Songti SC", serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(br, topP.sx, topP.sy);
      const badge = [...(origTags[br] || []), ...(isDy ? ['运'] : []), ...(isLn ? ['年'] : [])].join('/');
      ctx.fillStyle = col;
      ctx.font = `600 ${Math.round(9.5 * topP.s)}px "Songti SC", serif`;
      ctx.fillText(badge, topP.sx, topP.sy - 16 * topP.s);
    } else {
      ctx.fillStyle = pal.inkSub;
      ctx.font = `500 ${Math.round(11.5 * p.s)}px "Songti SC", serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(br, p.sx, p.sy);
    }
  });
}

// 2C. 3D 奇门遁甲五层悬浮式盘（地盘 / 八门 / 九星 / 奇仪 / 八神）
function drawQimen3DScene(ctx, cx, cy, sc, pal) {
  const d = INK3D.rec.data;
  const rx = INK3D.rotX, ry = INK3D.rotY;
  const gap = 14 + INK3D.explode * 36;
  const ringOrder = [4, 9, 2, 7, 6, 1, 8, 3]; // 顺时针外八宫（巽离坤兑乾坎艮震）
  const pMap = {};
  (d.palaces || []).forEach(p => { pMap[p.num] = p; });
  const layers = [
    { y: -gap * 2, r: 126, name: '地盘九宫', col: pal.inkSub, getText: p => `${p.gName}·${p.di || ''}` },
    { y: -gap,     r: 112, name: '人盘八门', col: pal.jade,   getText: p => p.door || '' },
    { y: 0,        r: 98,  name: '天盘九星', col: pal.ink,    getText: p => p.star || '' },
    { y: gap,      r: 84,  name: '天盘奇仪', col: pal.gold,   getText: p => p.tian || '' },
    { y: gap * 2,  r: 70,  name: '神盘八神', col: pal.seal,   getText: p => p.god || '' }
  ];

  // 中轴太极垂线
  const botAxis = proj3D(0, -gap * 2 - 12, 0, cx, cy, sc, rx, ry);
  const topAxis = proj3D(0, gap * 2 + 18, 0, cx, cy, sc, rx, ry);
  ctx.beginPath(); ctx.moveTo(botAxis.sx, botAxis.sy); ctx.lineTo(topAxis.sx, topAxis.sy);
  ctx.strokeStyle = pal.inkLine; ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]); ctx.stroke(); ctx.setLineDash([]);

  layers.forEach(ly => {
    // 悬浮玉盘圆环
    ctx.beginPath();
    for (let a = 0; a <= 64; a++) {
      const ang = (a / 64) * Math.PI * 2;
      const p = proj3D(Math.cos(ang) * ly.r, ly.y, Math.sin(ang) * ly.r, cx, cy, sc, rx, ry);
      if (a === 0) ctx.moveTo(p.sx, p.sy); else ctx.lineTo(p.sx, p.sy);
    }
    ctx.closePath();
    ctx.fillStyle = pal.dark ? 'rgba(26,33,31,0.58)' : 'rgba(250,247,240,0.72)';
    ctx.fill();
    ctx.strokeStyle = ly.col;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // 左侧层名水墨标注
    const lblP = proj3D(-ly.r - 16, ly.y, 0, cx, cy, sc, rx, ry);
    ctx.fillStyle = ly.col;
    ctx.font = `600 ${Math.round(9.5 * lblP.s)}px "Songti SC", serif`;
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    ctx.fillText(ly.name, lblP.sx, lblP.sy);

    // 外八宫字铭
    ringOrder.forEach((gNum, idx) => {
      const palObj = pMap[gNum];
      if (!palObj) return;
      const ang = -Math.PI * 0.75 + (idx / 8) * Math.PI * 2;
      const p = proj3D(Math.cos(ang) * (ly.r - 12), ly.y + 1, Math.sin(ang) * (ly.r - 12), cx, cy, sc, rx, ry);
      ctx.fillStyle = palObj.isNianMing ? pal.seal : ly.col;
      ctx.font = `700 ${Math.round(10.5 * p.s)}px "Songti SC", serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(ly.getText(palObj), p.sx, p.sy);
    });
  });
}
