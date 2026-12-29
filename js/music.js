/* 화답송 · 복음환호송 악보 렌더러 (SVG)
 * - 후렴: 8분음표 칸 단위 가사 → 음표 자동 분할/병합
 * - 시편·복음환호송: 낭송음(브레베) + 종지 음표
 */
(function () {
  'use strict';
  const G = window.GLYPHS;
  const FONT = '"Malgun Gothic","맑은 고딕","Apple SD Gothic Neo","Noto Sans KR","Noto Sans CJK KR",sans-serif';

  /* ---------- 조성 ---------- */
  // letter: C0 D1 E2 F3 G4 A5 B6, sig: +샵 / -플랫 개수
  const KEYS = {
    'C': { letter: 0, sig: 0 }, 'Db': { letter: 1, sig: -5 }, 'D': { letter: 1, sig: 2 },
    'Eb': { letter: 2, sig: -3 }, 'E': { letter: 2, sig: 4 }, 'F': { letter: 3, sig: -1 },
    'F#': { letter: 3, sig: 6 }, 'G': { letter: 4, sig: 1 }, 'Ab': { letter: 5, sig: -4 },
    'A': { letter: 5, sig: 3 }, 'Bb': { letter: 6, sig: -2 }, 'B': { letter: 6, sig: 5 }
  };
  const KEY_ORDER = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
  const KEY_LABEL = { 'C': 'C', 'Db': 'D♭', 'D': 'D', 'Eb': 'E♭', 'E': 'E', 'F': 'F', 'F#': 'F♯', 'G': 'G', 'Ab': 'A♭', 'A': 'A', 'Bb': 'B♭', 'B': 'B' };
  const SHARP_STEPS = [8, 5, 9, 6, 3, 7, 4];   // 높은음자리표, E4 = 0
  const FLAT_STEPS = [4, 7, 3, 6, 2, 5, 1];
  function keyUp(k, n) { const i = KEY_ORDER.indexOf(k); return KEY_ORDER[(i + (n || 1) + 120) % 12]; }
  // 으뜸음 위치 (E4 아래줄 = 0). centerDeg: 선율 중심 음도
  function tonicStep(key, centerDeg) {
    const L = KEYS[key].letter, target = 4 - centerDeg;
    let best = null;
    for (let n = -2; n <= 2; n++) {
      const s = L - 2 + 7 * n;
      if (best === null || Math.abs(s - target) < Math.abs(best - target) - 1e-9) best = s;
    }
    return best;
  }

  /* ---------- 코드 이름 (조에 맞춰 자동으로) ---------- */
  const LETTERS = 'CDEFGAB';
  const SHARP_ORDER = 'FCGDAEB', FLAT_ORDER = 'BEADGCF';
  function scaleNote(key, deg) {
    const K = KEYS[key], L = LETTERS[(K.letter + ((deg % 7) + 7) % 7) % 7];
    if (K.sig > 0 && SHARP_ORDER.slice(0, K.sig).includes(L)) return L + '♯';
    if (K.sig < 0 && FLAT_ORDER.slice(0, -K.sig).includes(L)) return L + '♭';
    return L;
  }
  const ROMAN = { I: 0, II: 1, III: 2, IV: 3, V: 4, VI: 5, VII: 6 };
  // 'I', 'V7', 'IV', 'I/5'(5음 베이스) …
  function chordName(key, spec) {
    const m = String(spec).match(/^(VII|VI|IV|V|III|II|I)(7?)(?:\/(\d))?$/);
    if (!m) return spec;
    const d = ROMAN[m[1]];
    return scaleNote(key, d) + (m[2] || '') + (m[3] ? '/' + scaleNote(key, d + (+m[3]) - 1) : '');
  }
  // 늘임표보다 위에, 앞 코드와 겹치면 오른쪽으로 밀어서
  // 보표 바로 위에. 늘임표가 있는 음 위에서는 늘임표 위로. 앞 코드와 겹치면 오른쪽으로
  function drawChord(P, x, top, key, spec, st, high) {
    if (!spec) return;
    const t = chordName(key, spec), size = P.sp * 1.6;
    if (st) x = Math.max(x, st.last + size * 0.4);
    P.text(t, x, top - (high ? 3.6 : 1.9) * P.sp, size, 'start', 'bold');
    if (st) st.last = x + textW(t, size, 'bold');
  }

  /* ---------- 텍스트 폭 ---------- */
  const cv = document.createElement('canvas').getContext('2d');
  function textW(t, size, weight) {
    if (!t) return 0;
    cv.font = (weight || 'normal') + ' ' + size + 'px ' + FONT;
    return cv.measureText(t).width;
  }
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const f2 = n => (Math.round(n * 100) / 100).toString();

  /* ---------- SVG 그리기 도구 ---------- */
  function Pen(sp) { this.sp = sp; this.out = []; }
  Pen.prototype = {
    glyph(name, x, y) { this.out.push(`<path d="${G[name].d}" transform="translate(${f2(x)},${f2(y)}) scale(${f2(this.sp)})"/>`); },
    line(x1, y1, x2, y2, w) { this.out.push(`<line x1="${f2(x1)}" y1="${f2(y1)}" x2="${f2(x2)}" y2="${f2(y2)}" stroke="#000" stroke-width="${f2(w)}"/>`); },
    rect(x, y, w, h) { this.out.push(`<rect x="${f2(x)}" y="${f2(y)}" width="${f2(w)}" height="${f2(h)}"/>`); },
    poly(pts) { this.out.push(`<polygon points="${pts.map(p => f2(p[0]) + ',' + f2(p[1])).join(' ')}"/>`); },
    path(d, extra) { this.out.push(`<path d="${d}" ${extra || ''}/>`); },
    text(t, x, y, size, anchor, weight, fill) {
      if (t === '' || t == null) return;
      this.out.push(`<text x="${f2(x)}" y="${f2(y)}" font-size="${f2(size)}" text-anchor="${anchor || 'start'}"${weight ? ` font-weight="${weight}"` : ''}${fill ? ` fill="${fill}"` : ''}>${esc(t)}</text>`);
    }
  };

  function staffY(top, sp, step) { return top + 4 * sp - step * sp / 2; }

  function drawStaff(P, top, x1, x2) {
    const sp = P.sp;
    for (let i = 0; i < 5; i++) P.line(x1, top + i * sp, x2, top + i * sp, ENG.staff * sp);
  }
  // 음자리표 + 조표 (+박자표). 다음 요소 시작 x 반환
  function drawHeader(P, top, x, key, withTime) {
    const sp = P.sp;
    P.glyph('gClef', x + 0.6 * sp, top + 3 * sp);
    x += 0.6 * sp + G.gClef.x2 * sp + 0.8 * sp;
    const sig = KEYS[key].sig;
    const n = Math.abs(sig), sharp = sig > 0;
    for (let i = 0; i < n; i++) {
      const st = sharp ? SHARP_STEPS[i] : FLAT_STEPS[i];
      P.glyph(sharp ? 'sharp' : 'flat', x, staffY(top, sp, st));
      x += (sharp ? ENG.sharpStep : ENG.flatStep) * sp;
    }
    if (n) x += 0.6 * sp;
    if (withTime) {
      const tw = Math.max(G.ts3.x2, G.ts4.x2);
      P.glyph('ts3', x + (tw - G.ts3.x2) / 2 * sp, top + 2 * sp);
      P.glyph('ts4', x + (tw - G.ts4.x2) / 2 * sp, top + 4 * sp);
      x += tw * sp + 0.6 * sp;
    }
    return x;
  }
  function keySigW(sp, key) {
    const n = Math.abs(KEYS[key].sig), sharp = KEYS[key].sig > 0;
    return n * (sharp ? ENG.sharpStep : ENG.flatStep) * sp + (n ? 0.6 * sp : 0);
  }
  function drawKeySig(P, top, x, key) {
    const sp = P.sp, sig = KEYS[key].sig, n = Math.abs(sig), sharp = sig > 0;
    for (let i = 0; i < n; i++) {
      P.glyph(sharp ? 'sharp' : 'flat', x, staffY(top, sp, sharp ? SHARP_STEPS[i] : FLAT_STEPS[i]));
      x += (sharp ? ENG.sharpStep : ENG.flatStep) * sp;
    }
  }
  function headerWidth(sp, key, withTime) {
    const n = Math.abs(KEYS[key].sig), sharp = KEYS[key].sig > 0;
    return 0.6 * sp + G.gClef.x2 * sp + 0.8 * sp + n * (sharp ? ENG.sharpStep : ENG.flatStep) * sp + (n ? 0.6 * sp : 0) + (withTime ? (Math.max(G.ts3.x2, G.ts4.x2) + 0.6) * sp : 0);
  }
  // type: single | double | final | repeat — x는 가장 오른쪽 선의 오른쪽 끝
  function drawBar(P, top, x, type) {
    const sp = P.sp, h = 4 * sp, thin = ENG.thin * sp, thick = ENG.thick * sp, kern = ENG.kern * sp;
    if (type === 'single') P.rect(x - thin, top, thin, h);
    else if (type === 'double') { P.rect(x - thin, top, thin, h); P.rect(x - thin - kern * 1.6 - thin, top, thin, h); }
    else if (type === 'final' || type === 'repeat') {
      P.rect(x - thick, top, thick, h);
      P.rect(x - thick - kern - thin, top, thin, h);
      if (type === 'repeat') {
        const dx = x - thick - kern - thin - kern - G.dot.x2 * sp;
        P.glyph('dot', dx, top + 1.5 * sp); P.glyph('dot', dx, top + 2.5 * sp);
      }
    }
  }
  const ENG = { staff: 0.1, stem: 0.13, ledger: 0.2, thin: 0.19, thick: 0.55, kern: 0.35, beam: 0.48, beamGap: 0.76, sharpStep: 1.0, flatStep: 0.9 };
  const BAR_W = { single: 0.19, double: 0.94, final: 1.09, repeat: 1.89 };

  /* ---------- 음표 그리기 ---------- */
  // note: {x, step, dur(16분 단위) | 'breve', fermata, beam(id), stemDir, tieNext, lyric}
  const DUR = {
    1: { head: 'nhBlack', flag: 2, dot: 0 }, 2: { head: 'nhBlack', flag: 1, dot: 0 }, 3: { head: 'nhBlack', flag: 1, dot: 1 },
    4: { head: 'nhBlack', flag: 0, dot: 0 }, 6: { head: 'nhBlack', flag: 0, dot: 1 }, 8: { head: 'nhHalf', flag: 0, dot: 0 },
    12: { head: 'nhHalf', flag: 0, dot: 1 }, 16: { head: 'nhWhole', flag: 0, dot: 0, nostem: 1 }
  };
  function headW(n) { return n.dur === 'breve' ? G.nhBreve.x2 - G.nhBreve.x1 : G[DUR[n.dur].head].x2; }

  function drawNotes(P, top, notes) {
    const sp = P.sp;
    // 1) 기둥 방향, 빔 그룹
    const groups = {};
    notes.forEach(n => {
      if (n.beam != null) (groups[n.beam] = groups[n.beam] || []).push(n);
    });
    notes.forEach(n => { if (n.beam == null) n.stemDir = n.step >= 4 ? 'down' : 'up'; });
    Object.values(groups).forEach(g => {
      const avg = g.reduce((a, n) => a + n.step, 0) / g.length;
      const dir = avg >= 4 ? 'down' : 'up';
      g.forEach(n => { n.stemDir = dir; });
    });
    // 2) 음표 머리, 덧줄, 점
    notes.forEach(n => {
      const y = staffY(top, sp, n.step), hw = headW(n) * sp;
      n.y = y; n.hw = hw;
      // 덧줄
      const lx1 = n.x - 0.35 * sp, lx2 = n.x + hw + 0.35 * sp;
      for (let s = -2; s >= n.step; s -= 2) P.line(lx1, staffY(top, sp, s), lx2, staffY(top, sp, s), ENG.ledger * sp);
      for (let s = 10; s <= n.step; s += 2) P.line(lx1, staffY(top, sp, s), lx2, staffY(top, sp, s), ENG.ledger * sp);
      if (n.dur === 'breve') { P.glyph('nhBreve', n.x - G.nhBreve.x1 * sp, y); return; }
      const d = DUR[n.dur];
      P.glyph(d.head, n.x, y);
      if (d.dot) P.glyph('dot', n.x + hw + 0.25 * sp, y - (n.step % 2 === 0 ? sp / 2 : 0));
    });
    // 3) 기둥 + 깃발 (빔 없는 음표)
    const stemW = ENG.stem * sp;
    notes.forEach(n => {
      if (n.dur === 'breve' || DUR[n.dur].nostem || n.beam != null) return;
      const d = DUR[n.dur];
      const up = n.stemDir === 'up';
      const sx = up ? n.x + n.hw - stemW / 2 : n.x + stemW / 2;
      let len = 3.5 * sp;
      const y1 = up ? n.y - 0.2 * sp : n.y + 0.2 * sp;
      let y2 = up ? n.y - len : n.y + len;
      // 덧줄 음표는 가운데 줄까지
      const mid = top + 2 * sp;
      if (up && y2 > mid && n.step < -2) y2 = mid;
      if (!up && y2 < mid && n.step > 10) y2 = mid;
      P.line(sx, y1, sx, y2, stemW);
      n.stemEnd = y2;
      if (d.flag) P.glyph((d.flag === 2 ? 'flag16' : 'flag8') + (up ? 'Up' : 'Down'), sx, y2);
    });
    // 4) 빔
    Object.values(groups).forEach(g => {
      const up = g[0].stemDir === 'up';
      const sxs = g.map(n => up ? n.x + n.hw - stemW / 2 : n.x + stemW / 2);
      const x0 = sxs[0], x1 = sxs[sxs.length - 1];
      let dy = (g[g.length - 1].y - g[0].y) * 0.5;
      dy = Math.max(-sp, Math.min(sp, dy));
      const k = x1 > x0 ? dy / (x1 - x0) : 0;
      const L = 3.5 * sp;
      let b;
      if (up) b = Math.min(...g.map((n, i) => n.y - L - (sxs[i] - x0) * k));
      else b = Math.max(...g.map((n, i) => n.y + L - (sxs[i] - x0) * k));
      const by = x => b + (x - x0) * k;
      const t = ENG.beam * sp;
      g.forEach((n, i) => {
        P.line(sxs[i], up ? n.y - 0.2 * sp : n.y + 0.2 * sp, sxs[i], by(sxs[i]), stemW);
        n.stemEnd = by(sxs[i]);
      });
      const beamSeg = (xa, xb, off) => {
        const s = up ? 1 : -1;
        const ya = by(xa) + s * off, yb = by(xb) + s * off;
        P.poly([[xa - stemW / 2, ya], [xb + stemW / 2, yb], [xb + stemW / 2, yb + s * t], [xa - stemW / 2, ya + s * t]]);
      };
      beamSeg(x0, x1, 0);
      // 16분음표 2차 빔
      const covered = new Set();
      g.forEach((n, i) => {
        if (n.dur !== 1) return;
        if (i + 1 < g.length && g[i + 1].dur === 1) { beamSeg(sxs[i], sxs[i + 1], ENG.beamGap * sp); covered.add(i); covered.add(i + 1); }
      });
      g.forEach((n, i) => {
        if (n.dur !== 1 || covered.has(i)) return;
        if (i > 0) beamSeg(sxs[i] - 1.1 * sp, sxs[i], ENG.beamGap * sp);
        else beamSeg(sxs[i], sxs[i] + 1.1 * sp, ENG.beamGap * sp);
      });
    });
    // 5) 붙임줄
    for (let i = 0; i + 1 < notes.length; i++) {
      const a = notes[i], b = notes[i + 1];
      if (!a.tieNext) continue;
      const below = a.stemDir === 'up' || a.dur === 16 || a.dur === 'breve';
      const s = below ? 1 : -1;
      const xa = a.x + a.hw * 0.75, xb = b.x + b.hw * 0.25;
      const ya = a.y + s * 0.55 * sp, yb = b.y + s * 0.55 * sp;
      const mx = (xa + xb) / 2, h = Math.min(1.1 * sp, 0.25 * sp + (xb - xa) * 0.08);
      const my = (ya + yb) / 2 + s * h;
      P.path(`M${f2(xa)} ${f2(ya)} Q${f2(mx)} ${f2(my + s * 0.12 * sp)} ${f2(xb)} ${f2(yb)} Q${f2(mx)} ${f2(my - s * 0.1 * sp)} ${f2(xa)} ${f2(ya)}Z`);
    }
    // 6) 늘임표
    notes.forEach(n => {
      if (!n.fermata) return;
      let topY = n.y - 0.5 * sp;
      if (n.stemDir === 'up' && n.stemEnd != null) topY = Math.min(topY, n.stemEnd);
      const gy = Math.min(top - 0.5 * sp, topY - 0.6 * sp);
      P.glyph('fermata', n.x + n.hw / 2, gy);
    });
  }

  /* 음표 간격 (보표 간격 단위) */
  function noteSpace(dur) {
    return ({ 1: 1.9, 2: 2.6, 3: 3.0, 4: 3.5, 6: 4.2, 8: 5.0, 12: 6.0, 16: 7.0 })[dur] || 3;
  }

  /* 16분음표 단위 길이 분할 (3/4, 마디 = 12) */
  function splitDur(t0, t1, measureLen) {
    const parts = [];
    let t = t0;
    while (t < t1) {
      const mEnd = (Math.floor(t / measureLen) + 1) * measureLen;
      const lim = Math.min(t1, mEnd);
      const s = t % measureLen, rem = lim - t;
      const opts = [[12, s === 0], [8, s % 4 === 0], [6, s % 2 === 0], [4, s % 2 === 0], [3, s % 4 === 0], [2, s % 2 === 0], [1, true]];
      let d = 1;
      for (const [dd, ok] of opts) if (ok && dd <= rem) { d = dd; break; }
      parts.push([t, d]);
      t += d;
    }
    return parts;
  }

  /* ---------- 후렴 템플릿 (계명 음도: 0 = 도) ---------- */
  // 8마디 × 3박 × 8분음표 2칸 = 48칸. dotted: 점8분+16분으로 나뉘는 박 (마디, 박)
  const REFRAIN = {
    measures: 8, slotsPerMeasure: 6,
    deg: [
      -3, -3, -3, -3, -3, -3,
      -3, -1, -1, -2, -3, -3,
      -3, -3, -1, -1, 1, 1,
      0, -2, -3, -3, -3, -3,
      -3, -3, -3, -3, -3, -3,
      -2, -2, -1, -1, 0, 0,
      2, 2, 2, 2, 1, 1,
      0, 0, 0, 0, 0, 0
    ],
    dotted: { '1-0': 1, '1-1': 1, '3-0': 1 },
    // 가사가 하나도 없을 때 보여 줄 원래 리듬 (음표가 시작되는 칸)
    baseStarts: [0, 6, 7, 8, 9, 10, 12, 14, 16, 18, 19, 20, 24, 30, 32, 34, 36, 40, 42],
    centerDeg: -0.5
  };
  const SOLFA = { '-3': '솔', '-2': '라', '-1': '시', '0': '도', '1': '레', '2': '미', '3': '파', '4': '솔' };

  function slotTime(k) {
    const m = Math.floor(k / 6), j = k % 6, beat = Math.floor(j / 2);
    const base = m * 12 + beat * 4;
    if (j % 2 === 0) return base;
    return base + (REFRAIN.dotted[m + '-' + beat] ? 3 : 2);
  }
  const filled = c => c != null && String(c).trim() !== '';

  // 칸 → 음표(마디별)
  function refrainNotes(cells, key) {
    const tStep = tonicStep(key, REFRAIN.centerDeg);
    const N = REFRAIN.measures * 6;
    const starts = [];
    // 원래 선율의 음(baseStarts)은 가사가 없어도 항상 유지, 가사가 있는 칸에서 음표가 더 나뉨
    const base = new Set(REFRAIN.baseStarts);
    for (let k = 0; k < N; k++) if (base.has(k) || filled(cells[k])) starts.push(k);
    const total = REFRAIN.measures * 12;
    const notes = [];
    starts.forEach((k, i) => {
      const t0 = slotTime(k), t1 = i + 1 < starts.length ? slotTime(starts[i + 1]) : total;
      const step = tStep + REFRAIN.deg[k];
      const parts = splitDur(t0, t1, 12);
      parts.forEach(([t, d], pi) => {
        notes.push({ t, dur: d, step, lyric: pi === 0 && filled(cells[k]) ? String(cells[k]).trim() : '', tieNext: pi < parts.length - 1, measure: Math.floor(t / 12) });
      });
    });
    // 빔: 같은 박 안 8·16분음표
    let bid = 0;
    for (let m = 0; m < REFRAIN.measures; m++) {
      for (let b = 0; b < 3; b++) {
        const g = notes.filter(n => n.measure === m && n.dur < 4 && n.t >= m * 12 + b * 4 && n.t + n.dur <= m * 12 + b * 4 + 4);
        if (g.length >= 2) { bid++; g.forEach(n => { n.beam = bid; }); }
      }
    }
    return notes;
  }

  /* 후렴 한 단(system) 배치 */
  function layoutMeteredSystem(notes, measures, opt) {
    const { sp, fs } = opt;
    const hdr = (opt.hdrOverride != null ? opt.hdrOverride : headerWidth(sp, opt.key, opt.withTime)) + 1.4 * sp;
    const ms = notes.filter(n => measures.includes(n.measure));
    const gapL = fs * (opt.gapF || 0.45);
    const lw = ms.map(n => textW(n.lyric, fs));
    // 자연 간격
    const gaps = [], barBefore = [];
    for (let i = 0; i < ms.length; i++) {
      const bb = i > 0 && ms[i].measure !== ms[i - 1].measure;
      barBefore.push(bb);
      if (i === 0) { gaps.push(0); continue; }
      const a = ms[i - 1], hwA = G[DUR[a.dur].head].x2 * sp;
      let ideal = noteSpace(a.dur) * sp * (opt.spaceF || 1) + (bb ? 1.3 * sp : 0);
      // 가사 충돌 방지 (가사 있는 이전 음표와)
      let j = i - 1, dist = 0;
      if (lw[i] > 0) {
        while (j >= 0 && lw[j] === 0) j--;
      }
      let need = 0;
      if (lw[i] > 0 && j >= 0) {
        // 이미 확보된 거리 (j~i-1)
        let acc = 0;
        for (let q = j + 1; q <= i - 1; q++) acc += gaps[q];
        need = (lw[j] + lw[i]) / 2 + gapL - acc;
      }
      gaps.push(Math.max(ideal, need, hwA + 0.6 * sp));
    }
    const last = ms[ms.length - 1];
    const tail = Math.max(noteSpace(last.dur) * sp, lw[ms.length - 1] / 2 + 0.6 * sp);
    const natural = hdr + gaps.reduce((a, b) => a + b, 0) + tail;
    return { ms, gaps, barBefore, tail, hdr, natural };
  }

  function renderRefrain(opt) {
    // opt: {cells, key, width, sp, fs, endBar, withTime, label, oneLine}
    let sp = opt.sp || 8, fs = opt.fs || 14;
    const W = opt.width;
    const notes = refrainNotes(opt.cells, opt.key);
    const LO = { gapF: 0.32, spaceF: 0.82 };
    // 앞에 붙는 '마지막 절' 마디 (원래 조) + 겹세로줄 + 조바꿈
    const pre = opt.prefix;
    const preGeom = sp => {
      const x0 = headerWidth(sp, pre.key, false) + 1.0 * sp;
      const x1 = x0 + 5.0 * sp * 0.95, xd = x1 + 3.5 * sp * 0.95 + 0.4 * sp;
      return { x0, x1, xd, ks: xd + 0.8 * sp, end: xd + 0.8 * sp + keySigW(sp, opt.key) };
    };
    if (pre) LO.hdrOverride = 0;
    const setPre = () => { if (pre) LO.hdrOverride = preGeom(sp).end; };
    setPre();
    // 한 줄에 다 들어가도록 크기 줄이기 (원본 레이아웃)
    if (opt.oneLine !== false) {
      const all = [...Array(REFRAIN.measures).keys()];
      for (let k = 0; k < 30; k++) {
        const L = layoutMeteredSystem(notes, all, Object.assign({ sp, fs, key: opt.key, withTime: opt.withTime }, LO));
        if (L.natural <= W - 2 || sp <= 4.6) break;
        const f = Math.max(0.9, (W - 2) / L.natural);
        sp = Math.max(4.6, sp * f); fs = Math.max(10.5, fs * Math.sqrt(f));
        setPre();
      }
    }
    // 단 나누기
    const systems = [];
    let cur = [];
    for (let m = 0; m < REFRAIN.measures; m++) {
      const trial = cur.concat([m]);
      const L = layoutMeteredSystem(notes, trial, Object.assign({ sp, fs, key: opt.key, withTime: opt.withTime && systems.length === 0 }, LO));
      if (L.natural > W - 2 && cur.length) { systems.push(cur); cur = [m]; }
      else cur = trial;
    }
    if (cur.length) systems.push(cur);
    if (opt.oneLine !== false) { systems.length = 0; systems.push([...Array(REFRAIN.measures).keys()]); }
    // 균형 맞추기: 2단이면 마디 수 비슷하게
    if (systems.length === 2) {
      const half = Math.ceil(REFRAIN.measures / 2);
      const a = [...Array(half).keys()], b = [...Array(REFRAIN.measures - half).keys()].map(i => i + half);
      const La = layoutMeteredSystem(notes, a, Object.assign({ sp, fs, key: opt.key, withTime: opt.withTime }, LO));
      const Lb = layoutMeteredSystem(notes, b, Object.assign({ sp, fs, key: opt.key, withTime: false }, LO));
      if (La.natural <= W - 2 && Lb.natural <= W - 2) { systems.length = 0; systems.push(a, b); }
    }
    const P = new Pen(sp);
    const chordY = opt.chords ? 1.2 * sp : 0;
    const topPad = (opt.label ? 3.4 * sp : pre ? 3.6 * sp : 2.6 * sp) + (pre && opt.chords ? 1.8 * sp : chordY);
    const hasLyrics = notes.some(n => n.lyric) || (pre && filled(pre.lyric)) || (pre && opt.collect);
    const sysH = topPad + 4 * sp + (hasLyrics ? 3.2 * sp + fs * 1.3 : 2.4 * sp);
    let y0 = 0;
    systems.forEach((meas, si) => {
      const withTime = opt.withTime && si === 0;
      const L = layoutMeteredSystem(notes, meas, Object.assign({ sp, fs, key: opt.key, withTime }, LO));
      const top = y0 + topPad;
      const xEnd = W - 1;
      const stretchable = L.natural - L.hdr;
      const f = Math.max(1, (xEnd - L.hdr) / stretchable);
      if (si === 0 && opt.label) P.text(opt.label, 0, top - 2.2 * sp, fs * 0.82, 'start', 'bold', '#333');
      drawStaff(P, top, 0, xEnd);
      let preLy = null;
      if (pre && si === 0) {
        const g = preGeom(sp), pStep = tonicStep(pre.key, REFRAIN.centerDeg);
        drawHeader(P, top, 0, pre.key, false);
        const pn = [{ x: g.x0, step: pStep, dur: 8 }, { x: g.x1, step: pStep, dur: 4 }];
        drawNotes(P, top, pn);
        drawBar(P, top, g.xd, 'double');
        drawKeySig(P, top, g.ks, opt.key);
        const vy = top - 2.6 * sp;
        const cst = { last: -1e9 };
        if (pre.chords) { drawChord(P, pn[0].x, top, pre.key, pre.chords[0], cst, true); drawChord(P, pn[1].x, top, opt.key, pre.chords[1], cst, true); }
        P.line(g.x0 - 0.6 * sp, vy, g.xd - 0.3 * sp, vy, 0.16 * sp);
        P.line(g.x0 - 0.6 * sp, vy, g.x0 - 0.6 * sp, vy + 1.6 * sp, 0.16 * sp);
        P.text(pre.label || '마지막 절', g.x0 - 0.1 * sp, vy + 1.25 * sp, fs * 0.6, 'start');
        preLy = { x: pn[0].x + pn[0].hw / 2, w: g.x1 - g.x0 };
      } else drawHeader(P, top, 0, opt.key, withTime);
      let x = L.hdr;
      const placed = [];
      L.ms.forEach((n, i) => {
        if (i > 0) x += L.gaps[i] * f;
        const nn = Object.assign({}, n, { x });
        placed.push(nn);
        if (L.barBefore[i]) drawBar(P, top, x - 1.3 * sp, 'single');
      });
      // 단 끝 붙임줄 처리 (다음 단으로 넘어가는 붙임줄은 생략)
      placed.forEach((n, i) => { if (n.tieNext && i === placed.length - 1) n.tieNext = false; });
      drawNotes(P, top, placed);
      // 코드: 마디마다 [박 위치(16분), 코드] — 그 시각의 음표 위에
      const cst2 = { last: -1e9 };
      if (opt.chords) meas.forEach(m => {
        const list = opt.chords[m]; if (!list) return;
        (Array.isArray(list) ? list : [[0, list]]).forEach(([off, c]) => {
          const n = placed.find(q => q.t === m * 12 + off) || placed.find(q => q.measure === m);
          if (n) drawChord(P, n.x, top, opt.key, c, cst2);
        });
      });
      const isLast = si === systems.length - 1;
      drawBar(P, top, xEnd, isLast ? (opt.endBar || 'single') : 'single');
      // 가사
      const ly = top + 4 * sp + 3.0 * sp + fs * 0.8;
      placed.forEach(n => { if (n.lyric) P.text(n.lyric, n.x + n.hw / 2, ly, fs, 'middle'); });
      if (preLy) {
        if (filled(pre.lyric)) P.text(String(pre.lyric).trim(), preLy.x, ly, fs, 'middle');
        if (opt.collect && pre.editKey) opt.collect.push({ key: pre.editKey, x: preLy.x, y: ly, w: Math.max(fs * 1.4, preLy.w - 4), fs, align: 'center', cell: true, group: pre.editKey, hint: '끝음절' });
      }
      // 입력용 네모 칸: 4마디씩 두 줄(한 칸 = 8분음표 자리), 가사 줄 아래 (화면에서만 보임)
      if (opt.collect && opt.keyPrefix != null) {
        // 이 단의 마디 위치 — 칸을 누르면 해당 마디를 악보에서 표시
        const mx = {};
        placed.forEach((n, i) => { if (L.barBefore[i]) mx[n.measure] = n.x - 1.3 * sp; });
        meas.forEach((m, mi) => {
          const x0 = mi === 0 ? L.hdr - 1.1 * sp : mx[m], x1 = mi + 1 < meas.length ? mx[meas[mi + 1]] : xEnd;
          opt.collect.push({ key: '__mbox.' + m, mbox: true, m, x: x0, y: top - 0.6 * sp, w: x1 - x0, h: 4 * sp + 1.2 * sp + fs * 1.2 + 3.0 * sp });
        });
      }
      if (opt.collect && opt.keyPrefix != null && si === systems.length - 1) {
        const rowH = 26, CW = 22, BW = CW * 6, M8 = REFRAIN.measures, half = M8 / 2;
        // 모든 칸을 같은 크기로. 앞 4마디 줄은 악보 1~4마디의 가운데에, 뒤 4마디 줄은 5~8마디의 가운데에 맞춤
        const blocks = [];
        let c1 = (xEnd) * 0.25, c2 = (xEnd) * 0.75;
        if (systems.length === 1) {
          const mx = {};
          placed.forEach((n, i) => { if (L.barBefore[i]) mx[n.measure] = n.x - 1.3 * sp; });
          const x0 = m => m === 0 ? L.hdr - 1.1 * sp : mx[m], x1 = m => m + 1 < M8 ? mx[m + 1] : xEnd;
          c1 = (x0(0) + x1(half - 1)) / 2; c2 = (x0(half) + x1(M8 - 1)) / 2;
        }
        // 윗줄은 음자리표 뒤(조표 시작 위치)부터
        const afterClef = 0.6 * sp + G.gClef.x2 * sp + 0.8 * sp;
        const s1 = Math.round(Math.max(afterClef, Math.min(xEnd - BW * half, c1 - BW * half / 2)));
        const s2 = Math.round(Math.max(1, Math.min(xEnd - BW * half, c2 - BW * half / 2)));
        for (let m = 0; m < M8; m++) blocks[m] = { x: (m < half ? s1 : s2) + BW * (m % half), w: BW, row: m < half ? 0 : 1 };
        for (let k = 0; k < M8 * 6; k++) {
          const m = Math.floor(k / 6), j = k % 6, B = blocks[m], cw = B.w / 6;
          const cx = B.x + cw * (j + 0.5), cy = ly + fs * 1.9 + B.row * rowH;
          opt.collect.push({ key: opt.keyPrefix + k, x: cx, y: Math.round(cy), w: cw, fs: 14, align: 'center', cell: true, grid: true, m,
            gcls: j === 0 ? 'm0' : j % 2 === 0 ? 'b0' : '', last: j === 5, group: opt.keyPrefix, hint: opt.hints ? opt.hints[k] : '' });
        }
      }
      y0 += sysH;
    });
    const H = y0;
    return { svg: wrapSvg(P, W, H), body: `<g fill="#000">${P.out.join('')}</g>`, width: W, height: H };
  }

  function wrapSvg(P, W, H) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f2(W)} ${f2(H)}" width="${f2(W)}" height="${f2(H)}" font-family='${FONT}'>` +
      `<rect width="100%" height="100%" fill="#fff"/><g fill="#000">${P.out.join('')}</g></svg>`;
  }

  /* ---------- 낭송 + 종지 (시편, 복음환호송) ---------- */
  /* tone: {key, centerDeg, recite(deg), cadence:[{deg,dur,cell,fermata,tieIfEmpty,bar:'single',volta:{...}}], endBar}
     rows: [{num, rec, cells}] */
  function renderChant(tone, rows, opt) {
    const sp = opt.sp || 8, fs = opt.fs || 14, W = opt.width;
    const recFs = opt.recFs || fs;
    const tStep = tonicStep(tone.key, tone.centerDeg);
    const hdrW = headerWidth(sp, tone.key, false);
    const xb = hdrW + 1.2 * sp;               // 브레베 위치
    const breveW = (G.nhBreve.x2 - G.nhBreve.x1) * sp;
    const lastRow = rows.length - 1;

    // 종지 음표 + 행별 가사
    const cad = tone.cadence.map(c => Object.assign({}, c, { step: tStep + c.deg }));
    const lyricOf = (c, r) => {
      if (c.cell == null) return '';
      if (c.onlyLastRow && r !== lastRow) return '';
      if (c.notLastRow && r === lastRow && rows.length > 1) return '';
      const v = rows[r].cells[c.cell];
      return filled(v) ? String(v).trim() : '';
    };
    // 박 위치 / 빔
    let t = 0, bid = 0;
    cad.forEach(c => { c.t = t; t += c.dur; if (c.barAfter) t = 0; });
    for (let i = 0; i < cad.length;) {
      const c = cad[i];
      if (c.dur < 4) {
        const beat = Math.floor(c.t / 4);
        const g = [];
        let j = i;
        while (j < cad.length && cad[j].dur < 4 && (tone.beamRun || Math.floor(cad[j].t / 4) === beat) && (tone.beamRun || cad[j].t + cad[j].dur <= beat * 4 + 4) && (j === i || !cad[j - 1].barAfter)) { g.push(cad[j]); j++; }
        if (g.length >= 2) { bid++; g.forEach(n => { n.beam = bid; }); }
        i = Math.max(j, i + 1);
      } else i++;
    }
    // 붙임줄: 다음 칸이 모든 행에서 비어 있으면
    cad.forEach((c, i) => {
      if (c.tieIfEmpty && i + 1 < cad.length) {
        const nx = cad[i + 1];
        c.tieNext = rows.every((_, r) => !lyricOf(nx, r));
      }
    });
    // 가로 간격 (음표 x = 머리 왼쪽 기준, 가사 좌우 범위)
    const gapL = fs * (opt.gapF || 0.55);
    const fsOf = c => c.leftText ? recFs : fs;
    // 이어지는 앞음절 (예: '일'+'으키셨네' → '일'을 첫 종지 음절 바로 앞에 붙임)
    const leadIdx = tone.leadTo == null ? -1 : cad.findIndex(c => c.cell === tone.leadTo);
    const leadOf = r => String(rows[r].lead || '').trim();
    const leadW = leadIdx < 0 ? 0 : Math.max(0, ...rows.map((_, r) => leadOf(r) ? textW(leadOf(r), fs) + fs * 0.12 : 0));
    const lw = cad.map(c => Math.max(0, ...rows.map((_, r) => textW(lyricOf(c, r), fsOf(c)))));
    // 두 음절 이상 든 칸은 음표 왼쪽에 맞춰 오른쪽으로만 길어지게
    const nLetters = t => [...t].filter(ch => /[\p{L}\p{N}]/u.test(ch)).length;
    const multi = cad.map(c => !c.leftText && rows.some((_, r) => nLetters(lyricOf(c, r)) > 1));
    const hwOf = c => G[DUR[c.dur].head].x2 * sp;
    // leadMode 'end': 이어지는 앞음절을 낭송 마디 끝(세로줄 바로 앞)에 오른쪽 정렬 — 낭송음으로 부른다는 게 보이게
    const leadAtEnd = tone.leadMode === 'end';
    const extL = i => (cad[i].leftText || multi[i]) ? -0.1 * sp - (i === leadIdx && !leadAtEnd ? leadW : 0) : hwOf(cad[i]) / 2 - lw[i] / 2 - (i === leadIdx && !leadAtEnd ? leadW : 0);
    const extR = i => (cad[i].leftText || multi[i]) ? lw[i] - 0.1 * sp : hwOf(cad[i]) / 2 + lw[i] / 2;
    const gaps = [0];
    for (let i = 1; i < cad.length; i++) {
      const a = cad[i - 1];
      const barX = a.barAfter ? (1.3 + BAR_W[a.barAfter]) * sp : 0;
      let ideal = Math.max(noteSpace(a.dur) * sp * (opt.cadScale || 1.25), barX ? hwOf(a) + 1.0 * sp : 0) + barX;
      let need = 0;
      if (lw[i] > 0) {
        let j = i - 1;
        while (j >= 0 && lw[j] === 0) j--;
        if (j >= 0) { let acc = 0; for (let q = j + 1; q < i; q++) acc += gaps[q]; need = extR(j) - extL(i) + gapL + (cad[j].leftText ? fs * 0.6 : 0) - acc; }
      }
      if (a.volta) ideal = Math.max(ideal, textW(a.volta.label, fs * 0.66) + 2.6 * sp + barX);
      gaps.push(Math.max(ideal, need));
    }
    const L = cad.length - 1;
    const tail = Math.max(noteSpace(cad[L].dur) * sp * (opt.cadScale || 1.25) * 0.9, extR(L) + 0.8 * sp, cad[L].chord ? 2.6 * sp : 0) + BAR_W[tone.endBar || 'single'] * sp + (opt.tailPad || 0);
    const cadW = gaps.reduce((a, b) => a + b, 0) + tail;
    const xEnd = W - 1;
    const xc = xEnd - cadW;                        // 첫 종지 음표
    const cadBar = tone.barBeforeCad ? 1.6 * sp : 0;
    const cadBarX = xc + Math.min(0, extL(0)) - cadBar / 2;
    const leadEnd = tone.barBeforeCad ? cadBarX - 0.6 * sp : xc + Math.min(0, extL(0)) - gapL - 2.2 * sp;
    const recLimit = (leadAtEnd && leadW ? leadEnd - leadW - fs * 0.6 : xc + Math.min(0, extL(0)) - gapL - cadBar); // 낭송 텍스트 오른쪽 한계

    // 낭송 칸(마디) — 화음이 바뀌는 곳마다 하나
    // 칸: 숫자 = 브레베 낭송, 객체 = 늘임표 음 등 (그 음 아래 글자는 칸 왼쪽부터)
    const recites = (Array.isArray(tone.recite) ? tone.recite : [tone.recite]).map(r => typeof r === 'number' ? { deg: r, dur: 'breve' } : r);
    const K = recites.length;
    const colText = (r, k) => recites[k].cell != null ? r.cells[recites[k].cell] : (k === 0 ? r.rec : r['rec' + (k + 1)]);
    const texts = rows.map(r => recites.map((_, k) => String(colText(r, k) || '').trim()));
    const breveSpace = breveW + 1.0 * sp, colBar = 1.8 * sp;
    const avail = Math.max(60, recLimit - xb);
    // Shift+Enter로 넣은 줄바꿈(\n)은 그 자리에서 줄을 바꿈
    const lineW = (t, sz) => Math.max(0, ...t.split('\n').map(l => textW(l.trim(), sz)));
    const colNat = size => recites.map((_, k) => Math.max(breveSpace, ...texts.map(tr => lineW(tr[k], size)) ) + 0.6 * sp);
    const sum = a => a.reduce((x, y) => x + y, 0) + colBar * (K - 1);
    let size = recFs, colW = colNat(size);
    const natW = colW.slice();
    if (opt.forceCols && K > 1) {
      // 다른 단과 세로줄 위치를 맞추기 위해 칸 시작 위치 고정
      const xs = [xb].concat(opt.forceCols);
      colW = xs.map((x, k) => (k < K - 1 ? xs[k + 1] - colBar : recLimit) - x);
    } else if (sum(colW) > avail) {
      const room = avail - colBar * (K - 1), tot = colW.reduce((x, y) => x + y, 0);
      colW = colW.map(w => Math.max(breveSpace, room * w / tot));
    }
    // 칸보다 긴 글: 조금(최대 10%) 줄이고, 그래도 넘치면 그 칸 안에서 두 줄로
    // 글자 크기는 모든 줄이 같게 (줄이지 않고, 넘치면 그 마디 안에서 줄을 바꿈)
    size = recFs;
    const colX = [xb];
    for (let k = 1; k < K; k++) colX.push(colX[k - 1] + colW[k - 1] + colBar);
    const meta = { xb, recLimit, natW, colBar, barX: K > 1 ? colX[1] - colBar / 2 : null, minCol: breveSpace };
    const layoutText = (t, sz, w) => {
      const parts = t.split('\n').map(x => x.trim());
      const out = [];
      parts.forEach((p, pi) => {
        if (!p && pi > 0) return;
        const ls = pi === 0 ? wrapLines(p, sz, w, sz) : wrapLines(p, sz, w - sz, 0);
        out.push(...ls);
      });
      return out.length ? out : [''];
    };
    // 마지막 낭송 칸: 이 줄에 '이어짐' 글자가 없거나 짧으면 그만큼 오른쪽 빈 곳까지 씀
    const rowExtra = ri => {
      if (!(leadAtEnd && leadW)) return 0;
      const l = leadOf(ri);
      return l ? Math.max(0, leadW - (textW(l, fs) + fs * 0.12)) : leadW + fs * 0.6 - 0.3 * sp;
    };
    const rowsL = texts.map((tr, ri) => tr.map((t, k) => {
      const w = colW[k] - 0.6 * sp + (k === K - 1 ? rowExtra(ri) + fs * 0.3 : 0);
      const forced = t.split('\n').filter(x => x.trim()).length;
      if (forced <= 1 && textW(t, size) <= w) return { lines: [t], size };
      // 두 줄까지(직접 줄바꿈한 만큼은 허용): 넘치면 그 칸만 글자를 더 줄임
      let sz = size, ls = layoutText(t, sz, w);
      const maxL = Math.max(2, forced);
      // (같은 크기를 유지 — 줄 수만 늘어남)
      return { lines: ls, size: sz };
    }));

    const P = new Pen(sp);
    const chordY = opt.chords ? 1.2 * sp : 0;
    const topPad = 3.2 * sp + (tone.cadence.some(c => c.volta) ? 1.4 * sp : 0) + (opt.chords ? (tone.cadence.some(c => c.volta || c.fermata) || recites.some(c => c.fermata) ? 2.4 * sp : chordY) : 0);
    const top = topPad;
    drawStaff(P, top, 0, xEnd);
    drawHeader(P, top, 0, tone.key, false);
    // 브레베 (낭송)
    const notes = recites.map((c, k) => ({ x: colX[k], step: tStep + c.deg, dur: c.dur, fermata: c.fermata }));
    for (let k = 1; k < K; k++) drawBar(P, top, colX[k] - colBar / 2, 'single');
    if (tone.barBeforeCad) drawBar(P, top, cadBarX, 'single');
    let x = xc;
    const placed = [], cadBarXs = [];
    cad.forEach((c, i) => {
      if (i > 0) x += gaps[i];
      const n = Object.assign({}, c, { x });
      placed.push(n);
      if (i > 0 && cad[i - 1].barAfter) { drawBar(P, top, x - 1.3 * sp, cad[i - 1].barAfter); cadBarXs.push(x - 1.3 * sp); }
    });
    drawNotes(P, top, notes.concat(placed));
    if (opt.chords) {
      const cst = { last: -1e9 };
      recites.forEach((c, k) => drawChord(P, notes[k].x, top, tone.key, c.chord, cst, c.fermata));
      placed.forEach(n => drawChord(P, n.x, top, n.chordKey || tone.key, n.chord, cst, n.fermata || n.volta || n.chordHigh));
    }
    drawBar(P, top, xEnd, tone.endBar || 'single');
    // 도돌이 괄호 (volta)
    const vy = top - 2.6 * sp - (tone.cadence.some(c => c.fermata && c.volta) ? 1.2 * sp : 0);
    // (코드가 있는 괄호 마디는 코드를 괄호 위로 올림 — drawChord의 high)
    placed.forEach((n, i) => {
      if (!n.volta) return;
      const v = n.volta;
      const x1 = n.x - 0.6 * sp;
      let x2;
      if (v.toEnd) x2 = xEnd - (tone.endBar === 'repeat' ? 1.0 : 0.2) * sp;
      else { const nx = placed[i + v.span]; x2 = nx ? nx.x - 1.55 * sp : xEnd - 0.2 * sp; }
      P.line(x1, vy, x2, vy, 0.16 * sp);
      P.line(x1, vy, x1, vy + 1.6 * sp, 0.16 * sp);
      if (v.closed) P.line(x2, vy, x2, vy + 1.6 * sp, 0.16 * sp);
      P.text(v.label, x1 + 0.5 * sp, vy + 1.25 * sp, fs * 0.66, 'start', null, '#000');
    });
    // 가사 행
    const rowPitch = fs * 1.85 * (opt.rowF || 1), lineH = size * 1.3;
    let ly = top + 4 * sp + 3.0 * sp + fs * 0.8;
    rows.forEach((r, ri) => {
      if (opt.numbers && r.num != null && r.num !== '') P.text(r.num + '.', xb - 0.55 * sp, ly, fs * 0.92, 'end');
      let nl = 1;
      let extra = 0;
      rowsL[ri].forEach((c, k) => {
        // 둘째 줄부터 한 글자 들여쓰기 (이어지는 줄이라는 표시)
        c.lines.forEach((ln, li) => P.text(ln, colX[k] - 0.15 * sp + (li ? c.size : 0), ly + li * c.size * 1.3, c.size, 'start'));
        extra = Math.max(extra, (c.lines.length - 1) * c.size * 1.3);
      });
      placed.forEach((n, i) => {
        const t = lyricOf(n, ri);
        if (!t) return;
        if (n.leftText) P.text(t, n.x - 0.1 * sp, ly, size, 'start');
        else if (multi[i]) P.text(t, n.x - 0.1 * sp, ly, fs, 'start');
        else P.text(t, n.x + n.hw / 2, ly, fs, 'middle');
      });
      if (leadIdx >= 0 && leadOf(ri)) {
        const n = placed[leadIdx], t = lyricOf(n, ri);
        if (leadAtEnd) P.text(leadOf(ri), leadEnd, ly, fs, 'end');
        else if (multi[leadIdx]) P.text(leadOf(ri), n.x - 0.1 * sp - fs * 0.12, ly, fs, 'end');
        else P.text(leadOf(ri), n.x + n.hw / 2 - textW(t, fs) / 2 - fs * 0.12, ly, fs, 'end');
      }
      if (opt.collect && r.path) {
        const C = opt.collect, grp = r.path;
        recites.forEach((c, k) => C.push({ key: r.path + (c.cell != null ? '.cells.' + c.cell : k === 0 ? '.rec' : '.rec' + (k + 1)), x: colX[k] - 0.15 * sp, y: ly, w: colW[k] - 0.2 * sp, fs: size, align: 'left', auto: k === 0 ? r.path : null, autoKind: r.autoKind }));
        const vis = placed.map((n, i) => ({ n, i })).filter(({ n }) => n.cell != null && !(n.onlyLastRow && ri !== lastRow) && !(n.notLastRow && ri === lastRow && rows.length > 1));
        vis.forEach(({ n, i }, vi) => {
          if (i === leadIdx) {
            const t = lyricOf(n, ri), right = leadAtEnd ? leadEnd + 2 : n.x + n.hw / 2 - Math.max(textW(t, fs), fs) / 2 - fs * 0.1;
            C.push({ key: r.path + '.lead', x: right, y: ly, w: Math.max(fs * 2.2, textW(leadOf(ri), fs) + 6), fs, align: 'right', cell: true, spaces: true, group: grp, hint: '이어짐', quiet: true });
          }
          const nb = vis[vi + 1] ? vis[vi + 1].n.x : n.x + 2.5 * sp, pb = vi > 0 ? vis[vi - 1].n.x : n.x - 2.5 * sp;
          if (n.leftText || multi[i]) C.push({ key: r.path + '.cells.' + n.cell, x: n.x - 0.1 * sp, y: ly, w: Math.max(fs * 2, nb - n.x - 0.4 * sp), fs: n.leftText ? size : fs, align: 'left', cell: true, group: grp });
          else C.push({ key: r.path + '.cells.' + n.cell, x: n.x + n.hw / 2, y: ly, w: Math.max(fs * 1.1, Math.min(n.x - pb, nb - n.x) - 2), fs, align: 'center', cell: true, group: grp });
        });
      }
      ly += rowPitch + extra;
    });
    const H = ly - rowPitch + fs * 0.7;
    meta.top = top; meta.cadBarXs = cadBarXs;
    return { svg: wrapSvg(P, W, H), body: `<g fill="#000">${P.out.join('')}</g>`, width: W, height: H, meta };
  }

  function wrapLines(txt, size, width, indent) {
    const words = txt.split(/\s+/).filter(Boolean);
    const out = []; let cur = '';
    words.forEach(w => {
      const t = cur ? cur + ' ' + w : w;
      const lim = out.length ? width - (indent || 0) : width;
      if (cur && textW(t, size) > lim) { out.push(cur); cur = w; } else cur = t;
    });
    if (cur || !out.length) out.push(cur);
    return out;
  }

  function wrap2(txt, size, avail) {
    const words = txt.split(/\s+/);
    if (words.length < 2) return [txt];
    let best = null;
    for (let i = 1; i < words.length; i++) {
      const a = words.slice(0, i).join(' '), b = words.slice(i).join(' ');
      const m = Math.max(textW(a, size), textW(b, size));
      if (!best || m < best.m) best = { m, lines: [a, b] };
    }
    return best.lines;
  }

  /* ---------- 고정 선율 정의 ---------- */
  // 화답송 시편 (성기영) — A장조 기준 음도
  function psalmTones(key, modulate) {
    const A = {
      key, centerDeg: -0.5, recite: [{ deg: -3, dur: 'breve', chord: 'I' }, { deg: -3, dur: 'breve', chord: 'V' }], barBeforeCad: true, leadTo: 0, leadMode: 'end', endBar: 'single',
      cadence: [
        { deg: -1, dur: 4, cell: 0, chord: 'V' }, { deg: 0, dur: 4, cell: 1 }, { deg: 1, dur: 4, cell: 2, barAfter: 'single' },
        { deg: 0, dur: 12, cell: 3, fermata: true, chord: 'I' }
      ]
    };
    const B = {
      // 원본: 낭송 마디 | 늘임표 마디(라2 늘임표 … 시. 라) | 라 도# 시 | 라2.
      key, centerDeg: -0.5, recite: [{ deg: 0, dur: 'breve', chord: 'I' }, { deg: 0, dur: 8, fermata: true, cell: 0, chord: 'IV' }], leadTo: 1, endBar: 'single',
      cadence: [
        { deg: 1, dur: 3, cell: 1 }, { deg: 0, dur: 1, cell: 2, barAfter: 'single' },
        { deg: 0, dur: 4, cell: 3, chord: 'I/5' }, { deg: 2, dur: 4, cell: 4 }, { deg: 1, dur: 4, cell: 5, barAfter: 'single', chord: 'V7' },
        { deg: 0, dur: 12, cell: 6, chord: 'I' }
      ]
    };
    if (modulate) {
      // 원본처럼: 1,2,3… 괄호 + 도돌이표로 끝. 마지막 절 끝음절은 아랫단 '마지막 절' 마디에
      B.cadence[5].volta = { label: '1, 2, 3, …', toEnd: true, closed: true };
      B.endBar = 'repeat';
    }
    return { A, B };
  }
  // 복음환호송 — F장조 기준 (도=F)
  function alleluiaTones(key) {
    return {
      A: { key, centerDeg: 1.5, beamRun: true, recite: 2, leadTo: 0, leadMode: 'end', endBar: 'single', cadence: [
        { deg: 2, dur: 2, cell: 0 }, { deg: 3, dur: 2, cell: 1 }, { deg: 1, dur: 2, cell: 2 }, { deg: 2, dur: 4, cell: 3 }] },
      // 둘째 줄 낭송음은 솔 (첫 줄은 라)
      B: { key, centerDeg: 1.5, beamRun: true, recite: 1, leadTo: 0, leadMode: 'end', endBar: 'single', cadence: [
        { deg: 3, dur: 2, cell: 0 }, { deg: 2, dur: 2, cell: 1 }, { deg: 1, dur: 2, cell: 2, tieIfEmpty: true },
        { deg: 1, dur: 4, cell: 3, fermata: true, barAfter: 'single' }, { deg: 0, dur: 12, cell: 4 }] }
    };
  }

  window.Music = {
    KEYS, KEY_ORDER, KEY_LABEL, keyUp, REFRAIN, SOLFA, FONT,
    renderRefrain, renderChant, psalmTones, alleluiaTones, textW, chordName,
    // 화답송 코드 (마디별, [16분 위치, 코드]) — 성기영 곡
    REFRAIN_CHORDS: ['I', 'V', 'V', 'I', 'I', 'IV', 'V', 'I'],
    FINAL_CHORDS: ['I', 'V', 'V', 'I', 'I', 'IV', [[0, 'I/5'], [8, 'V7']], 'I']
  };
})();
