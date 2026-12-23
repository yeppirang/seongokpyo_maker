/* 선곡표 A4 페이지를 통째로 SVG로 그리기 + PNG / PDF 직접 내보내기 (외부 라이브러리 없음) */
(function () {
  'use strict';
  const M = window.Music, FONT = M.FONT;
  const PW = 794, PH = 1123, ML = 38, MT = 34, CW = 718;
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const r2 = n => Math.round(n * 100) / 100;
  const tw = (t, size, weight) => M.textW(t, size, weight);

  function T(x, y, str, size, o) {
    o = o || {};
    if (str == null || str === '') return '';
    return `<text x="${r2(x)}" y="${r2(y)}" font-size="${size}"${o.bold ? ' font-weight="bold"' : ''}${o.weight ? ` font-weight="${o.weight}"` : ''}${o.anchor ? ` text-anchor="${o.anchor}"` : ''} xml:space="preserve">${esc(str)}</text>`;
  }
  // 폭에 맞게 글자 크기 줄이기
  function fitSize(str, size, maxW, weight) {
    const w = tw(str, size, weight);
    return w > maxW ? Math.max(size * 0.6, size * maxW / w) : size;
  }

  /* ---------- 문단 줄바꿈 (띄어쓰기 단위, 양쪽 정렬) ---------- */
  function wrap(text, size, width) {
    const out = [];
    const spW = tw(' ', size);
    String(text || '').split(/\n/).forEach(para => {
      const words = para.split(/\s+/).filter(Boolean);
      if (!words.length) { out.push({ words: [], last: true }); return; }
      let line = [], lw = 0;
      const flush = last => { out.push({ words: line, last }); line = []; lw = 0; };
      words.forEach(w => {
        let ww = tw(w, size);
        // 한 단어가 줄보다 길면 글자 단위로 자르기
        while (ww > width) {
          if (line.length) flush(false);
          let cut = w.length;
          while (cut > 1 && tw(w.slice(0, cut), size) > width) cut--;
          line = [{ t: w.slice(0, cut), w: tw(w.slice(0, cut), size) }]; flush(false);
          w = w.slice(cut); ww = tw(w, size);
        }
        const need = line.length ? lw + spW + ww : ww;
        if (need > width && line.length) flush(false);
        line.push({ t: w, w: ww });
        lw = line.length === 1 ? ww : lw + spW + ww;
      });
      flush(true);
    });
    return out;
  }
  function paragraph(lines, x, y, size, lh, width, justify) {
    const spW = tw(' ', size);
    let svg = '';
    lines.forEach((ln, i) => {
      if (!ln.words.length) return;
      const by = y + i * lh;
      const sum = ln.words.reduce((a, w) => a + w.w, 0);
      const gap = justify && !ln.last && ln.words.length > 1 ? (width - sum) / (ln.words.length - 1) : spW;
      let cx = x, spans = '';
      ln.words.forEach(w => { spans += `<tspan x="${r2(cx)}">${esc(w.t)}</tspan>`; cx += w.w + gap; });
      svg += `<text y="${r2(by)}" font-size="${size}">${spans}</text>`;
    });
    return svg;
  }

  function wrapPage(inner) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${PW}" height="${PH}" viewBox="0 0 ${PW} ${PH}" font-family='${FONT}'>` +
      `<rect width="${PW}" height="${PH}" fill="#fff"/>${inner}</svg>`;
  }
  function place(score, x, y, regs) {
    if (regs && score.regions) score.regions.forEach(r => regs.push(Object.assign({}, r, { x: r.x + x, y: r.y + y })));
    return `<g transform="translate(${r2(x)},${r2(y)})">${score.body}</g>`;
  }
  // 렌더러 호출 + 편집 칸 모으기
  function withRegions(fn, opt) { const c = []; const sc = fn(Object.assign({}, opt, { collect: c })); sc.regions = c; return sc; }
  function imageBlock(img, x, y) {
    const h = img.w && img.h ? CW * img.h / img.w : 200;
    return { svg: `<image href="${img.src}" x="${x}" y="${r2(y)}" width="${CW}" height="${r2(h)}" preserveAspectRatio="xMidYMid meet"/>`, h };
  }

  const SONG_ROWS = [['entrance', '입    당'], ['offertory', '봉    헌'], ['communion', '영 성 체'], ['meditation', '묵 상 곡'], ['recessional', '파    견']];

  function fmtDate(d) {
    if (!d) return { full: '', short: '' };
    const [y, m, dd] = d.split('-').map(Number);
    return { full: `${y}년 ${m}월 ${dd}일`, short: `${m}월 ${dd}일` };
  }

  /* ================= 1쪽 ================= */
  function page1(S) {
    const scores = [];
    let alleluia;
    if (S.alleluia.image) alleluia = { image: { src: S.alleluia.image, w: S.alleluia.imageW, h: S.alleluia.imageH } };
    else {
      const Tn = M.alleluiaTones(S.alleluia.key);
      const af = +S.alleluia.fontSize || 14.5;
      // 양옆에 음자리표+조표 길이만큼 여백 — 너무 길쭉하지 않게
      const AM = 44;
      const o = { width: CW - 2 * AM, sp: 7.5, fs: af, recFs: af, cadScale: 1.6, gapF: 0.3 };
      const L = S.alleluia.lines;
      const a = withRegions(op => M.renderChant(Tn.A, [Object.assign({ path: 'alleluia.lines.0', autoKind: 'al0' }, L[0])], op), o);
      const b = withRegions(op => M.renderChant(Tn.B, [Object.assign({ path: 'alleluia.lines.1', autoKind: 'al1' }, L[1])], op), o);
      alleluia = { list: [a, b], margin: AM };
      scores.push({ name: '복음환호송', parts: [a, b] });
    }
    let regs;
    const build = (gs, gap) => {
      gap = gap || 0;
      let s = '', y = MT;
      regs = [];
      const E = (key, x, y, w, fs, o) => regs.push(Object.assign({ key, x, y, w, fs, align: 'left' }, o || {}));
      const d = fmtDate(S.date);
      const head = [d.full, S.feast].filter(Boolean).join('/') + (S.color ? `(${S.color})` : '');
      // 머리글
      const HH = 78, RW = 134, rx = ML + CW - RW;
      s += `<rect x="${ML + 1}" y="${y + 1}" width="${CW - 2}" height="${HH - 2}" fill="none" stroke="#000" stroke-width="2"/>`;
      s += `<line x1="${rx}" y1="${y}" x2="${rx}" y2="${y + HH}" stroke="#000" stroke-width="2"/>`;
      s += T(ML + 11, y + 32, S.title, fitSize(S.title, 27, CW - RW - 22, 'bold'), { bold: true });
      const hs = fitSize(head, 23, CW - RW - 22);
      s += T(ML + 11, y + 64, head, hs);
      s += T(rx + RW / 2, y + 52, S.choir, fitSize(S.choir, 23, RW - 10, 'bold'), { anchor: 'middle', bold: true });
      s += T(rx + RW / 2, y + 68, S.choirSub, fitSize(S.choirSub, 9, RW - 8), { anchor: 'middle' });
      E('title', ML + 8, y + 32, CW - RW - 16, 27, { bold: true });
      { const dx = tw(d.full ? d.full + '/' : '', hs); E('feast', ML + 11 + dx, y + 64, CW - RW - 22 - dx - (S.color ? tw(`(${S.color})`, hs) : 0), hs, { hint: '축일 이름' }); }
      E('choir', rx + RW / 2, y + 52, RW - 8, 23, { align: 'center', bold: true });
      E('choirSub', rx + RW / 2, y + 68, RW - 8, 9, { align: 'center' });
      y += HH + 8;
      // 성가 표
      const medOn = !!(S.songs.meditation || '').trim() || S.medOn;
      const songRows = SONG_ROWS.filter(([k]) => k !== 'meditation' || medOn);
      const LW = Math.round(CW * 0.34), rowsH = [22, 22].concat(songRows.map(() => 24));
      const tableH = rowsH.reduce((a, b) => a + b, 0);
      const vx = ML + LW, vw = CW - LW;
      let ry = y + 44;
      s += `<rect x="${ML}" y="${ry}" width="${LW}" height="${tableH - 44}" fill="#d9d9d9"/>`;
      s += `<rect x="${vx}" y="${ry}" width="${vw}" height="${tableH - 44}" fill="#ededed"/>`;
      s += `<g stroke="#000" stroke-width="1" fill="none"><rect x="${ML + 0.5}" y="${y + 0.5}" width="${CW - 1}" height="${tableH - 1}"/>` +
        `<line x1="${vx + 0.5}" y1="${y}" x2="${vx + 0.5}" y2="${y + tableH}"/>` +
        `<line x1="${vx}" y1="${y + 22.5}" x2="${ML + CW}" y2="${y + 22.5}" stroke-dasharray="3 2" stroke="#666"/>`;
      for (let i = 0; i < songRows.length; i++) s += `<line x1="${ML}" y1="${ry + i * 24 + 0.5}" x2="${ML + CW}" y2="${ry + i * 24 + 0.5}"/>`;
      s += `</g>`;
      s += T(ML + LW / 2, y + 28, '전    례', 15, { anchor: 'middle', bold: true });
      s += T(vx + vw / 2, y + 16.5, d.short, 15, { anchor: 'middle' });
      s += T(vx + vw / 2, y + 38.5, S.liturgy, fitSize(S.liturgy, 14, vw - 12), { anchor: 'middle' });
      E('liturgy', vx + vw / 2, y + 38.5, vw - 8, 14, { align: 'center' });
      songRows.forEach(([k, l], i) => {
        const by = ry + i * 24 + 17.5;
        s += T(ML + LW / 2, by, l, 15, { anchor: 'middle' });
        const v = S.songs[k] || '';
        s += T(vx + vw / 2, by, v, fitSize(v, 15, vw - 12, 'bold'), { anchor: 'middle', bold: true });
        E('songs.' + k, vx + vw / 2, by, vw - 8, 15, { align: 'center', bold: true });
        if (k === 'meditation') regs.push({ key: '__delMed', x: ML + CW + 6, y: by - 14, w: 22, fs: 12, button: '×', cls: 'del', title: '묵상곡 줄 빼기' });
      });
      // 묵상곡이 없을 때: 표 아래 오른쪽에 추가 버튼 (화면에서만)
      if (!medOn) regs.push({ key: '__addMed', x: ML + CW - 92, y: y + tableH + 4, w: 92, fs: 12, button: '+ 묵상곡' });
      y += tableH + 10 + gap;
      // 독서
      [['제1독서', 'reading1'], ['제2독서', 'reading2']].forEach(([lab, k], i) => {
        const x = ML + i * CW / 2;
        if (S[k] || i === 0) s += T(x, y + 14, lab, 14, { bold: true });
        s += T(x, y + 34, S[k], 14);
        E(k, x - 2, y + 34, CW / 2 - 20, 14, { hint: lab + ' (없으면 비움)' });
      });
      y += 46 + gap;
      // 복음환호송
      s += T(ML, y + 15, '† 복음환호송', 15, { bold: true });
      if (!alleluia.image) {
        regs.push({ key: '__fs.alleluia.-', x: ML + 120, y: y + 1, w: 26, fs: 12, button: '가−', cls: 'fsz', title: '복음환호송 글자 작게' });
        regs.push({ key: '__fs.alleluia.+', x: ML + 150, y: y + 1, w: 26, fs: 12, button: '가+', cls: 'fsz', title: '복음환호송 글자 크게' });
        regs.push({ key: '__fsv.alleluia', note: (+S.alleluia.fontSize || 14.5) + 'px', cls: 'fszv', x: ML + 182, y: y + 4, fs: 11 });
      }
      y += 22;
      if (alleluia.image) { const b = imageBlock(alleluia.image, ML, y); s += b.svg; y += b.h; }
      else alleluia.list.forEach(sc => { s += place(sc, ML + alleluia.margin, y, regs); y += sc.height; });
      y += 6 + gap;
      // 복음
      s += T(ML, y + 15, '† 복음' + (S.gospelRef ? ` (${S.gospelRef})` : ''), 15, { bold: true });
      E('gospelRef', ML + tw('† 복음 (', 15, 'bold'), y + 15, 200, 15, { bold: true, hint: '복음 출처' });
      y += 24;
      const lh = gs * (gs < 12 ? 1.5 : 1.62);
      const lines = wrap(S.gospel, gs, CW);
      s += paragraph(lines, ML, y + gs, gs, lh, CW, true);
      E('gospel', ML - 2, y + gs, CW + 4, gs, { multi: true, h: Math.max(lh * 2, lines.length * lh) + 4, lh, hint: '복음 본문 붙여넣기' });
      y += Math.max(1, lines.length) * lh + 4;
      s += T(ML, y + 18, S.gospelEnd, 14); E('gospelEnd', ML - 2, y + 18, 300, 14); y += 28;
      // 영성체송
      if (true) {
        y += 8 + gap;
        s += T(ML, y + 15, '† 영성체송' + (S.commRef ? `(${S.commRef})` : ''), 15, { bold: true });
        E('commRef', ML + tw('† 영성체송(', 15, 'bold'), y + 15, 220, 15, { bold: true, hint: '영성체송 출처' });
        y += 22;
        const cl = wrap('◎ ' + (S.commText || ''), 15, CW);
        s += paragraph(cl, ML, y + 15, 15, 23, CW, false);
        E('commText', ML + tw('◎ ', 15), y + 15, CW - 20, 15, { multi: cl.length > 1, h: cl.length * 23 + 4, lh: 23 });
        y += cl.length * 23;
      }
      return { svg: s, bottom: y };
    };
    let gs = S.gospelSize === 'auto' ? 14 : +S.gospelSize;
    let res = build(gs);
    if (S.gospelSize === 'auto') {
      while (res.bottom > PH - MT && gs > 9.5) { gs -= 0.25; res = build(gs); }
    }
    // 복음이 짧아 자리가 남으면 표·독서·복음환호송·복음·영성체송 사이를 고르게 벌림 (사이당 최대 36px)
    const spare = PH - MT - 6 - res.bottom;
    if (spare > 8) { const g = Math.min(36, spare / 4); const r2 = build(gs, g); if (r2.bottom <= PH - MT) res = r2; }
    return { svg: wrapPage(res.svg), overflow: res.bottom > PH - MT + 1, gospelSize: gs, scores, regions: regs };
  }

  /* ================= 2쪽 (화답송) ================= */
  // edit: 화면 편집용 — 후렴 입력 칸·안내 자리를 더 잡음 (저장·인쇄·미리보기에서는 빼서 간격이 벌어지지 않게)
  function page2(S, edit) {
    const P = S.psalm;
    // 1차: 기본 간격으로 배치 → 남는 세로 공간을 줄 간격·단 사이에 나눠 A4 한 장을 채움
    const build = (rowF, g) => {
    const scores = [], regs = [];
    const E = (key, x, y, w, fs, o) => regs.push(Object.assign({ key, x, y, w, fs, align: 'left' }, o || {}));
    let s = '', y = MT + 4;
    // 제목 (자간 넓게)
    const title = P.title || '';
    const ts = 30, gap = 7;
    const chars = [...title];
    const totalW = chars.reduce((a, c) => a + tw(c, ts), 0) + gap * Math.max(0, chars.length - 1);
    let cx = ML + CW / 2 - totalW / 2;
    chars.forEach(c => { s += T(cx, y + 30, c, ts); cx += tw(c, ts) + gap; });
    E('psalm.title', ML + CW / 2, y + 30, 240, ts, { align: 'center' });
    y += 44;
    s += T(ML, y + 14, P.ref, 15);
    s += T(ML + CW, y + 14, P.composer, 15, { anchor: 'end' });
    E('psalm.ref', ML - 2, y + 14, 420, 15, { hint: '부제 (예: 시편 98)' });
    E('psalm.composer', ML + CW + 2, y + 14, 160, 15, { align: 'right', hint: '작곡' });
    if (!P.image) {
      regs.push({ key: '__fs.psalm.-', x: ML + CW / 2 + 70, y: y - 26, w: 26, fs: 12, button: '가−', cls: 'fsz', title: '시편 가사 글자 작게' });
      regs.push({ key: '__fs.psalm.+', x: ML + CW / 2 + 100, y: y - 26, w: 26, fs: 12, button: '가+', cls: 'fsz', title: '시편 가사 글자 크게' });
      regs.push({ key: '__fsv.psalm', note: '시편 가사 ' + (+P.fontSize || 14) + 'px', cls: 'fszv', x: ML + CW / 2 + 132, y: y - 23, fs: 11 });
    }
    y += 24 + g;
    let nRows = 0;
    if (P.image) {
      const b = imageBlock({ src: P.image, w: P.imageW, h: P.imageH }, ML, y); s += b.svg; y += b.h;
    } else {
      const baseSet = new Set(M.REFRAIN.baseStarts);
      const hints = M.REFRAIN.deg.map((d, k) => baseSet.has(k) ? M.SOLFA[d] : '·');
      const ch = P.chords !== false;
      const rf = withRegions(op => M.renderRefrain(op), { cells: P.refrain, key: P.key, width: CW, sp: 8, fs: 15, withTime: true, endBar: 'single', keyPrefix: 'psalm.refrain.', hints, chords: ch ? M.REFRAIN_CHORDS : null });
      // 후렴 가사 안내(화면에서만)는 악보 위 빈 줄에 — 코드·음표와 안 겹치게
      if (edit && P.refrainText) { regs.push({ key: '__refrainNote', note: '후렴 가사: ' + P.refrainText + '  (칸에 나눠 입력)', x: ML, y: y + 2, fs: 12 }); y += 20; }
      s += place(rf, ML, y, regs); y += rf.height + (edit ? 30 : 0); scores.push({ name: '화답송-후렴', parts: [rf] });  // 편집 화면: 입력 칸 두 줄 자리
      const rows = P.verses;
      if (rows.length) {
        nRows = rows.length * 2;
        const Tn = M.psalmTones(P.key, P.modulate);
        const pf = +P.fontSize || 14;
        const co = { width: CW, sp: 8, fs: pf, recFs: pf, cadScale: 0.8, gapF: 0.3, rowF, chords: ch };
        const rowsA = rows.map((v, i) => ({ num: i + 1, rec: v.a.rec, rec2: v.a.rec2, lead: v.a.lead, cells: v.a.cells, path: `psalm.verses.${i}.a`, autoKind: 'pa' }));
        const rowsB = rows.map((v, i) => ({ num: '', rec: v.b.rec, lead: v.b.lead, cells: v.b.cells, path: `psalm.verses.${i}.b`, autoKind: 'pb' }));
        // 앞줄·뒷줄 둘째 마디 시작(세로줄)을 같은 위치에 — 원본처럼 마디 나뉨이 비슷하게
        let A0 = M.renderChant(Tn.A, rowsA, Object.assign({ numbers: P.numbers }, co)).meta;
        const B0 = M.renderChant(Tn.B, rowsB, co).meta;
        // 앞줄 종지 마디 세로줄을 뒷줄 세로줄(1,2,3 괄호 마디 앞)에 맞추기
        const tailPadA = (A0.cadBarXs.length && B0.cadBarXs.length > 1) ? Math.max(0, A0.cadBarXs[A0.cadBarXs.length - 1] - B0.cadBarXs[1]) : 0;
        if (tailPadA) A0 = M.renderChant(Tn.A, rowsA, Object.assign({ numbers: P.numbers, tailPad: tailPadA }, co)).meta;
        const lo = Math.max(A0.xb + A0.natW[0], B0.xb + B0.natW[0]) + A0.colBar;
        const hi = Math.min(A0.recLimit - A0.natW[1], B0.recLimit - B0.natW[1]);
        const mid = A0.xb + (Math.min(A0.recLimit, B0.recLimit) - A0.xb) * 0.5;
        let x2;
        if (lo <= hi) x2 = Math.min(hi, Math.max(lo, mid));
        else {
          // 글이 길어 두 칸에 다 안 들어가면 길이 비율대로 나누고(30~70%), 넘치는 칸은 두 줄로
          const R = Math.min(A0.recLimit, B0.recLimit) - A0.xb;
          const w1 = Math.max(A0.natW[0], B0.natW[0]), w2 = Math.max(A0.natW[1], B0.natW[1]);
          x2 = A0.xb + R * Math.min(0.7, Math.max(0.3, w1 / (w1 + w2)));
        }
        // 앞줄·뒷줄 세로줄은 따로 끌어서 옮길 수 있음 (psalm.splitA / splitB, 없으면 자동으로 맞춘 위치)
        // 끌 수 있는 범위: 양쪽 마디 글이 반 정도(두 줄)는 들어갈 만큼
        const rng = M0 => { const lo = M0.xb + Math.max(M0.minCol, M0.natW[0] * 0.55) + M0.colBar; return [lo, Math.max(lo, M0.recLimit - Math.max(M0.minCol, M0.natW[1] * 0.55))]; };
        const [aMin, aMax] = rng(A0), [bMin, bMax] = rng(B0);
        const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
        const xA = P.splitA != null ? clamp(P.splitA, aMin, aMax) : x2;
        const xB = P.splitB != null ? clamp(P.splitB, bMin, bMax) : x2;
        const A = withRegions(op => M.renderChant(Tn.A, rowsA, op), Object.assign({ numbers: P.numbers, forceCols: [xA], tailPad: tailPadA }, co));
        const B = withRegions(op => M.renderChant(Tn.B, rowsB, op), Object.assign({ forceCols: [xB] }, co));
        y += 8 + g; const yA = y; s += place(A, ML, y, regs); y += A.height;
        y += g; const yB = y; s += place(B, ML, y, regs); y += B.height;
        const cb = A0.colBar / 2;
        if (A.meta.barX != null) regs.push({ key: '__splitA', handle: true, field: 'splitA', x: ML + A.meta.barX, y: yA + A.meta.top - 6, h: 44, min: ML + aMin - cb, max: ML + aMax - cb });
        if (B.meta.barX != null) regs.push({ key: '__splitB', handle: true, field: 'splitB', x: ML + B.meta.barX, y: yB + B.meta.top - 6, h: 44, min: ML + bMin - cb, max: ML + bMax - cb });
        regs.push({ key: '__addVerse', x: ML + CW - 90, y: y - 4, w: 90, fs: 12, button: '+ 절 추가' });
        // 절마다 삭제 버튼 (왼쪽 여백, 화면에서만)
        rows.forEach((_, i) => {
          const r = regs.find(q => q.key === `psalm.verses.${i}.a.rec`);
          if (r) regs.push({ key: '__delVerse.' + i, x: r.x - 3 - tw((i + 1) + '.', (+P.fontSize || 14) * 0.92) - 28, y: r.y - 15, w: 22, fs: 12, button: '×', cls: 'del', title: (i + 1) + '절 지우기 (Ctrl/⌘+Z로 되돌리기)' });
        });
        scores.push({ name: '화답송-시편', parts: [A, B] });
        if (P.modulate) {
          // 원본 그대로: '마지막 절' 마디(원래 조) ‖ 반음 올린 후렴 선율 (가사 없음)
          const fr = withRegions(op => M.renderRefrain(op), { cells: Array(48).fill(''), key: M.keyUp(P.key, 1), width: CW, sp: 8, fs: 14, withTime: false, endBar: 'final',
            prefix: { key: P.key, chords: ch ? ['I', 'V7'] : null }, chords: ch ? M.FINAL_CHORDS : null });
          y += 2 + g; s += place(fr, ML, y, regs); y += fr.height;
          scores.push({ name: '화답송-마지막후렴', parts: [fr] });
        }
      }
    }
    return { s, y, scores, regs, nRows };
    };
    let res = build(1, 0);
    const limit = PH - MT - 10;
    const spare = limit - res.y;
    if (spare > 20 && !P.image) {
      const rowUnit = (+P.fontSize || 14) * 1.85;
      // 남는 공간: 절반은 시편 가사 줄 간격(최대 1.6배)에, 나머지는 제목·후렴·앞줄·뒷줄·마지막 줄 사이에 똑같이 나눔
      const rowF = res.nRows ? Math.min(1.8, 1 + (spare * 0.5) / (res.nRows * rowUnit)) : 1;
      const usedRows = res.nRows * rowUnit * (rowF - 1);
      const slots = P.modulate ? 4 : 3;   // 사이 칸 수 (맨 아래는 페이지 여백만)
      const g = Math.min(90, Math.max(0, (spare - usedRows) / slots));
      res = build(rowF, g);
      if (res.y > limit) res = build(1, 0);
    }
    return { svg: wrapPage(res.s), overflow: res.y > PH - MT + 1, scores: res.scores, regions: res.regs };
  }

  /* 악보 조각들을 하나의 SVG로 */
  function scoreSVG(parts, pad) {
    pad = pad || 8;
    const W = Math.max(...parts.map(p => p.width)) + pad * 2;
    let y = pad, inner = '';
    parts.forEach(p => { inner += place(p, pad, y); y += p.height; });
    const H = y + pad;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${r2(W)}" height="${r2(H)}" viewBox="0 0 ${r2(W)} ${r2(H)}" font-family='${FONT}'><rect width="100%" height="100%" fill="#fff"/>${inner}</svg>`;
  }

  /* ================= 내보내기 ================= */
  function svgToCanvas(svg, scale) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const m = svg.match(/width="([\d.]+)" height="([\d.]+)"/);
      const W = +m[1], H = +m[2];
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = Math.round(W * scale); c.height = Math.round(H * scale);
        const x = c.getContext('2d');
        x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
        x.drawImage(img, 0, 0, c.width, c.height);
        resolve(c);
      };
      img.onerror = () => reject(new Error('SVG 이미지를 그리지 못했어요'));
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
  }
  const toBlob = (c, type, q) => new Promise(r => c.toBlob(r, type, q));

  // JPEG 이미지 페이지들로 PDF 만들기
  function pdfFromJpegs(pages) {
    const enc = new TextEncoder();
    const chunks = []; let len = 0; const offs = [];
    const push = x => { const b = typeof x === 'string' ? enc.encode(x) : x; chunks.push(b); len += b.length; };
    const obj = (n, body) => { offs[n] = len; push(`${n} 0 obj\n`); body(); push('\nendobj\n'); };
    push('%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n');
    const n = pages.length, W = 595.28, H = 841.89;
    obj(1, () => push('<< /Type /Catalog /Pages 2 0 R >>'));
    obj(2, () => push(`<< /Type /Pages /Kids [${pages.map((_, i) => `${3 + 3 * i} 0 R`).join(' ')}] /Count ${n} >>`));
    pages.forEach((p, i) => {
      const pn = 3 + 3 * i;
      obj(pn, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im${i} ${pn + 2} 0 R >> >> /Contents ${pn + 1} 0 R >>`));
      const cs = `q ${W} 0 0 ${H} 0 0 cm /Im${i} Do Q`;
      obj(pn + 1, () => push(`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`));
      obj(pn + 2, () => {
        push(`<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.data.length} >>\nstream\n`);
        push(p.data); push('\nendstream');
      });
    });
    const total = 3 + 3 * n, xref = len;
    let x = `xref\n0 ${total}\n0000000000 65535 f \n`;
    for (let k = 1; k < total; k++) x += String(offs[k]).padStart(10, '0') + ' 00000 n \n';
    push(x);
    push(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    return new Blob(chunks, { type: 'application/pdf' });
  }

  async function pngBlob(svg, scale) { return toBlob(await svgToCanvas(svg, scale || 3), 'image/png'); }
  async function pdfBlob(svgs, scale) {
    const pages = [];
    for (const svg of svgs) {
      const c = await svgToCanvas(svg, scale || 3.125); // 약 300dpi
      const b = await toBlob(c, 'image/jpeg', 0.92);
      pages.push({ data: new Uint8Array(await b.arrayBuffer()), w: c.width, h: c.height });
    }
    return pdfFromJpegs(pages);
  }

  window.Page = { page1, page2, scoreSVG, pngBlob, pdfBlob, PW, PH };
})();
