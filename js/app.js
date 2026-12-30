(function () {
  'use strict';
  const M = window.Music;
  const STORE_KEY = 'seongga-seongokpyo-v1';
  const CONTENT_W = 718;     // A4 본문 폭(px, 96dpi 기준)
  const PAGE_H = 1123;

  /* ================= 기본값 (2026.12.25 예시) ================= */
  const EXAMPLE = {
    title: '청년미사 성가 선곡표',
    choir: '평화의 빛',
    choirSub: '등촌1동 성당 청년 성가대',
    date: '2026-12-25',
    feast: '주님 성탄 대축일',
    color: '백',
    liturgy: '주님 성탄 대축일',
    songs: {
      entrance: '작은등불 138 글로리아 높으신 이의 탄생',
      offertory: '작은등불 206 로고스 찬가',
      communion: '작은등불 435 천사의 찬송',
      meditation: '이 밤에',
      recessional: '작은등불 140 기쁘다 구주 오셨네'
    },
    reading1: '이사야 52,7-10',
    reading2: '히브리서 1,1-6',
    alleluia: {
      key: 'F', image: '', fontSize: 14.5,
      lines: [
        { rec: '거룩한 날이 우리에게 밝았네. 민족들아, 어서 와 주님을', lead: '경배', cells: ['하', '-', '여', '라'] },
        { rec: '오늘 큰 빛이 땅', cells: ['위', '에', '내', '린', '다'] }
      ]
    },
    gospelRef: '요한 1,1-18',
    gospel: '1 한처음에 말씀이 계셨다. 말씀은 하느님과 함께 계셨는데 말씀은 하느님이셨다. 2 그분께서는 한처음에 하느님과 함께 계셨다. 3 모든 것이 그분을 통하여 생겨났고 그분 없이 생겨난 것은 하나도 없다. 4 그분 안에 생명이 있었으니 그 생명은 사람들의 빛이었다. 5 그 빛이 어둠 속에서 비치고 있지만 어둠은 그를 깨닫지 못하였다. 6 하느님께서 보내신 사람이 있었는데 그의 이름은 요한이었다. 7 그는 증언하러 왔다. 빛을 증언하여 자기를 통해 모든 사람이 믿게 하려는 것이었다. 8 그 사람은 빛이 아니었다. 빛을 증언하러 왔을 따름이다. 9 모든 사람을 비추는 참빛이 세상에 왔다. 10 그분께서 세상에 계셨고 세상이 그분을 통하여 생겨났지만 세상은 그분을 알아보지 못하였다. 11 그분께서 당신 땅에 오셨지만 그분의 백성은 그분을 맞아들이지 않았다. 12 그분께서는 당신을 받아들이는 이들, 당신의 이름을 믿는 모든 이에게 하느님의 자녀가 되는 권한을 주셨다. 13 이들은 혈통이나 육욕이나 남자의 욕망에서 난 것이 아니라 하느님에게서 난 사람들이다. 14 말씀이 사람이 되시어 우리 가운데 사셨다. 우리는 그분의 영광을 보았다. 은총과 진리가 충만하신 아버지의 외아드님으로서 지니신 영광을 보았다. 15 요한은 그분을 증언하여 외쳤다. “그분은 내가 이렇게 말한 분이시다. ‘내 뒤에 오시는 분은 내가 나기 전부터 계셨기에 나보다 앞서신 분이시다.’” 16 그분의 충만함에서 우리 모두 은총에 은총을 받았다. 17 율법은 모세를 통하여 주어졌지만 은총과 진리는 예수 그리스도를 통하여 왔다. 18 아무도 하느님을 본 적이 없다. 아버지와 가장 가까우신 외아드님, 하느님이신 그분께서 알려 주셨다.',
    gospelEnd: '주님의 말씀입니다.',
    gospelSize: 'auto',
    commRef: '시편 98(97),3',
    commText: '우리 하느님의 구원을, 온 세상 땅끝마다 모두 보았네.',
    psalm: {
      title: '화답송', composer: '성기영', ref: '', image: '',
      key: 'A', modulate: true, finalRefrain: true, numbers: true, chords: true, fontSize: 14,
      refrain: ['우', '', '리', '', '', '',
        '하', '느', '님', '-', '의', '',
        '구', '', '원', '', '을', '',
        '온', '세', '상', '', '', '',
        '땅', '끝', '마', '', '다', '',
        '모', '', '-', '', '두', '',
        '보', '', '', '', '았', '',
        '네', '', '', '', '', ''],
      verses: [] // 아래에서 자동 나누기로 채움
    }
  };
  const EXAMPLE_PSALM_TEXT = [
    ['주님께 노래하여라, 새로운 노래. 그분이 기적들을 일으키셨네.', '그분의 오른손이, 거룩한 그 팔이 승리를 가져오셨네.'],
    ['주님은 당신 구원을 알리셨네. 민족들의 눈앞에 당신 정의를 드러내셨네.', '이스라엘 집안을 위하여 당신 자애와 진실을 기억하셨네.'],
    ['우리 하느님의 구원을 온 세상 땅끝마다 모두 보았네. 주님께 환성 올려라, 온 세상아.', '즐거워하며 환호하여라, 찬미 노래 불러라.'],
    ['비파 타며 주님께 찬미 노래 불러라. 비파에 가락 맞춰 노래 불러라.', '쇠 나팔 뿔 나팔 소리에 맞춰, 임금이신 주님 앞에서 환성 올려라.']
  ];

  const SONG_ROWS = [['entrance', '입    당'], ['offertory', '봉    헌'], ['communion', '영 성 체'], ['meditation', '묵 상 곡'], ['recessional', '파    견']];

  /* ================= 자동 나누기 ================= */
  const isLetter = ch => /[\p{L}\p{N}]/u.test(ch);
  function wordSylls(w) {
    const out = []; let pre = '';
    for (const ch of w) {
      if (isLetter(ch)) { out.push(pre + ch); pre = ''; }
      else if (out.length) out[out.length - 1] += ch;
      else pre += ch;
    }
    if (pre && out.length) out[0] = pre + out[0];
    return out;
  }
  // 뒤에서부터 n음절을 떼어 낸다. 음절이 n-1개면 melismaPos 위치에 '-'
  function splitTail(text, n, melismaPos) {
    const words = text.trim().split(/\s+/).filter(Boolean);
    const ws = words.map(wordSylls);
    let i = ws.length, take = [];
    while (i > 0 && take.length < n - 1) { i--; take = ws[i].concat(take); }
    // '…하게 하소서'처럼 끝 단어가 세 음절 '-소서'면: 하 ~ 소 | 서 (꾸밈음 자리 유지), 남는 음절은 이어짐으로
    const lastW = (words[words.length - 1] || '').replace(/[.,;:!?。]+$/u, '');
    if (melismaPos != null && take.length > n - 1 && /^[가-힣]소서$/u.test(lastW)) {
      const cells = take.slice(-(n - 1)); cells.splice(melismaPos, 0, '-');
      return { rec: words.slice(0, i).join(' '), lead: take.slice(0, take.length - (n - 1)).join(''), cells };
    }
    if (take.length === n - 1 && i > 0 && ws[i - 1].length === 1) { i--; take = ws[i].concat(take); }
    const recWords = words.slice(0, i);
    let cells, lead = '';
    if (take.length === n - 1 && melismaPos != null) { cells = take.slice(); cells.splice(melismaPos, 0, '-'); }
    else if (take.length >= n) {
      // 단어 중간에서 잘리면 앞부분은 '이어짐'(lead)으로 — 악보에서 첫 음절 바로 앞에 붙여 씀
      lead = take.slice(0, take.length - n).join('');
      cells = take.slice(-n);
    } else { cells = take.slice(); while (cells.length < n) cells.push(''); }
    return { rec: recWords.join(' '), lead, cells };
  }
  function stripEnd(s) { return s.replace(/[.,;:!?。]+$/u, ''); }
  // 낭송 부분을 두 마디로: 마지막 문장부호 뒤에서, 없으면 가운데 띄어쓰기에서
  function splitRec(rec) {
    rec = rec.trim();
    let cut = -1;
    const re = /[.,;:!?]\s+/g; let m;
    while ((m = re.exec(rec))) cut = m.index + 1;
    if (cut < 0) {
      const sp = [...rec.matchAll(/\s+/g)].map(x => x.index);
      if (!sp.length) return [rec, ''];
      cut = sp.reduce((b, i) => Math.abs(i - rec.length / 2) < Math.abs(b - rec.length / 2) ? i : b, sp[0]);
    }
    return [rec.slice(0, cut).trim(), rec.slice(cut).trim()];
  }
  function autoPsalmA(text) {
    const r = splitTail(text, 4, 1);
    const [a, b] = splitRec(r.rec);
    return { rec: a, rec2: b, lead: r.lead, cells: r.cells };
  }
  function autoPsalmB(text) {
    const r = splitTail(text, 6, 3);
    // 첫줄과 같은 기준으로 낭송 마디 / 늘임표 마디에 반반쯤 나눔
    let [a, b] = splitRec(r.rec);
    if (!b) { const words = a.split(/\s+/).filter(Boolean); b = words.pop() || ''; a = words.join(' '); }
    return { rec: a, lead: r.lead, cells: [b].concat(r.cells) };
  }
  function autoAlleluia(text, which) {
    const t = text.trim();
    const m = t.match(/^(.*?)(\s*)하여라([.!]?)$/u);
    if (m) {
      const end = '라' + (m[3] || '');
      let rec = m[1], lead = '';
      if (!m[2] && rec) { const ws = rec.split(/\s+/); lead = ws.pop(); rec = ws.join(' '); }
      return which === 0 ? { rec, lead, cells: ['하', '-', '여', end] } : { rec, lead, cells: ['하', '-', '여', '', end] };
    }
    if (which === 0) return splitTail(t, 4, 1);
    // 둘째 줄: 솔을 길게 끄는 자리(붙임줄)는 비워 두고 4음절 — 예: 들 려 왔(솔~) 네
    const r = splitTail(t, 4, null);
    r.cells = [r.cells[0], r.cells[1], r.cells[2], '', r.cells[3]];
    return r;
  }
  function cleanCells(cells) { return cells.map(c => stripEnd(c) || c); }

  /* ================= 상태 ================= */
  function makeExample() {
    const s = JSON.parse(JSON.stringify(EXAMPLE));
    s.psalm.verses = EXAMPLE_PSALM_TEXT.map(([a, b]) => ({ a: tidy(autoPsalmA(a)), b: tidy(autoPsalmB(b)) }));
    return s;
  }
  function tidy(p) { const o = { rec: p.rec, lead: p.lead || '', cells: cleanCells(p.cells) }; if (p.rec2 != null) o.rec2 = p.rec2; return o; }
  function blankState() {
    const s = makeExample();
    s.date = ''; s.feast = ''; s.liturgy = '';
    Object.keys(s.songs).forEach(k => { s.songs[k] = ''; });
    s.reading1 = s.reading2 = s.gospelRef = s.gospel = s.commRef = s.commText = '';
    s.alleluia.lines = [{ rec: '', cells: ['', '', '', ''] }, { rec: '', cells: ['', '', '', '', ''] }];
    s.psalm.refrain = Array(48).fill('');
    s.psalm.verses = [newVerse(), newVerse(), newVerse()];
    return s;
  }
  function newVerse() { return { a: { rec: '', rec2: '', cells: ['', '', '', ''] }, b: { rec: '', cells: ['', '', '', '', '', '', ''] } }; }

  let S;
  try { S = JSON.parse(localStorage.getItem(STORE_KEY)); } catch (e) { S = null; }
  if (!S || !S.psalm) S = makeExample();
  S = mergeDefaults(S);
  function mergeDefaults(s) {
    const d = makeExample();
    const out = Object.assign({}, d, s);
    out.songs = Object.assign({}, d.songs, s.songs || {});
    out.alleluia = Object.assign({}, d.alleluia, s.alleluia || {});
    out.psalm = Object.assign({}, d.psalm, s.psalm || {});
    while (out.psalm.refrain.length < 48) out.psalm.refrain.push('');
    if (out.psalm.splitX != null) { out.psalm.splitA = out.psalm.splitB = out.psalm.splitX; delete out.psalm.splitX; }
    (out.psalm.verses || []).forEach(v => {
      ['a', 'b'].forEach(k => { if (v[k] && v[k].lead == null) v[k].lead = ''; });
      if (v.a && v.a.rec2 == null) { const [x, y] = splitRec(v.a.rec || ''); v.a.rec = x; v.a.rec2 = y; }
    });
    return out;
  }
  let saveTimer = null;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); setStatus('자동 저장됨'); }
      catch (e) { setStatus('브라우저 저장 공간이 부족해요 (이미지가 크면 JSON으로 저장하세요)'); }
    }, 400);
  }
  function setStatus(t) { const el = document.getElementById('status'); if (el) { el.textContent = t; } }

  /* ================= 유틸 ================= */
  const $ = (s, r) => (r || document).querySelector(s);
  const h = (tag, attrs, ...kids) => {
    const el = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') el.className = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (v === true) el.setAttribute(k, '');
      else if (v !== false && v != null) el.setAttribute(k, v);
    }
    kids.flat().forEach(k => { if (k != null) el.append(k.nodeType ? k : document.createTextNode(k)); });
    return el;
  };
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  function getPath(p) { return p.split('.').reduce((o, k) => o == null ? o : o[k], S); }
  function setPath(p, v) { const ks = p.split('.'); const last = ks.pop(); ks.reduce((o, k) => o[k], S)[last] = v; }
  let renderTimer = null;
  /* 되돌리기 / 다시 하기 (Ctrl/⌘+Z, Ctrl/⌘+Shift+Z) */
  const hist = [], fut = [];
  let lastSnap = null, histTimer = null;
  function flushHistory() {
    clearTimeout(histTimer); histTimer = null;
    const now = JSON.stringify(S);
    if (lastSnap != null && now !== lastSnap) { hist.push(lastSnap); if (hist.length > 200) hist.shift(); fut.length = 0; }
    lastSnap = now;
    updUndo();
  }
  function recordHistory(now) { if (now) { flushHistory(); return; } clearTimeout(histTimer); histTimer = setTimeout(flushHistory, 600); }
  function restore(json) {
    S = mergeDefaults(JSON.parse(json)); lastSnap = json;
    buildEditor(); save(); renderPages(); updUndo();
  }
  function undo() { flushHistory(); if (!hist.length) return; fut.push(JSON.stringify(S)); restore(hist.pop()); }
  function redo() { flushHistory(); if (!fut.length) return; hist.push(JSON.stringify(S)); restore(fut.pop()); }
  function updUndo() { const u = document.getElementById('btn-undo'), r = document.getElementById('btn-redo'); if (u) u.disabled = !hist.length; if (r) r.disabled = !fut.length; }

  function changed(now) {
    recordHistory(now === true);
    save(); clearTimeout(renderTimer); renderTimer = setTimeout(renderPages, 120);
    const td = document.getElementById('tb-date'), tc = document.getElementById('tb-color');
    if (td && td !== document.activeElement) td.value = S.date || '';
    if (tc && tc !== document.activeElement) tc.value = S.color || '';
  }

  function fmtDate(d) {
    if (!d) return { full: '', short: '' };
    const [y, m, dd] = d.split('-').map(Number);
    return { full: `${y}년 ${m}월 ${dd}일`, short: `${m}월 ${dd}일` };
  }

  /* ================= 편집기 ================= */
  function bindInput(el, path, opts) {
    const v = getPath(path);
    if (el.type === 'checkbox') el.checked = !!v; else el.value = v == null ? '' : v;
    el.addEventListener(el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input', () => {
      setPath(path, el.type === 'checkbox' ? el.checked : el.value);
      if (opts && opts.after) opts.after();
      changed();
    });
    return el;
  }
  function field(label, path, opts) {
    opts = opts || {};
    let inp;
    if (opts.textarea) inp = h('textarea', { rows: opts.rows || 3, placeholder: opts.ph || '' });
    else if (opts.select) { inp = h('select'); opts.select.forEach(([v, t]) => inp.append(h('option', { value: v }, t))); }
    else inp = h('input', { type: opts.type || 'text', placeholder: opts.ph || '' });
    bindInput(inp, path, opts);
    return h('label', { class: 'fld' + (opts.cls ? ' ' + opts.cls : '') }, h('span', null, label), inp);
  }

  // 칸 입력 공통: 스페이스로 다음 칸, 붙여넣은 여러 토큰 분배
  function wireCells(inputs, onChange) {
    inputs.forEach((inp, i) => {
      inp.addEventListener('input', () => {
        const v = inp.value;
        if (/\s/.test(v)) {
          const toks = v.split(/\s+/);
          const lastEmpty = toks[toks.length - 1] === '';
          if (lastEmpty) toks.pop();
          let j = i;
          toks.forEach((t, k) => {
            if (j >= inputs.length) return;
            inputs[j].value = (t === '_' || t === '.' || t === '·') ? '' : t;
            onChange(j, inputs[j].value);
            if (k < toks.length - 1) j++;
          });
          const next = Math.min(inputs.length - 1, j + 1);
          if (toks.length === 0) { inp.value = ''; onChange(i, ''); }
          inputs[next].focus(); inputs[next].select();
        } else onChange(i, v);
      });
      inp.addEventListener('keydown', e => {
        if (e.isComposing) return;
        if (e.key === 'Backspace' && inp.value === '' && i > 0) { e.preventDefault(); inputs[i - 1].focus(); inputs[i - 1].select(); }
        else if (e.key === 'ArrowLeft' && inp.selectionStart === 0 && i > 0) { e.preventDefault(); inputs[i - 1].focus(); }
        else if (e.key === 'ArrowRight' && inp.selectionStart === inp.value.length && i < inputs.length - 1) { e.preventDefault(); inputs[i + 1].focus(); }
        else if (e.key === 'Enter') { e.preventDefault(); if (i < inputs.length - 1) { inputs[i + 1].focus(); inputs[i + 1].select(); } }
      });
      inp.addEventListener('focus', () => inp.select());
    });
  }

  function refrainToText(cells) {
    const ms = [];
    for (let m = 0; m < 8; m++) ms.push(cells.slice(m * 6, m * 6 + 6).map(c => (c && c.trim()) ? c.trim() : '_').join(' '));
    return ms.join(' | ');
  }
  function textToRefrain(t) {
    const ms = t.split('|');
    const out = [];
    for (let m = 0; m < 8; m++) {
      const toks = (ms[m] || '').trim().split(/\s+/).filter(Boolean);
      for (let k = 0; k < 6; k++) { const v = toks[k]; out.push(!v || v === '_' || v === '.' ? '' : v); }
    }
    return out;
  }

  function buildRefrainEditor(box) {
    box.innerHTML = '';
    const grid = h('div', { class: 'rf-grid' });
    const inputs = [];
    for (let m = 0; m < 8; m++) {
      const meas = h('div', { class: 'rf-meas' }, h('div', { class: 'rf-mnum' }, (m + 1) + '마디'));
      const row = h('div', { class: 'rf-row' });
      for (let b = 0; b < 3; b++) {
        const beat = h('div', { class: 'rf-beat' });
        for (let j = 0; j < 2; j++) {
          const k = m * 6 + b * 2 + j;
          const dotted = j === 1 && M.REFRAIN.dotted[m + '-' + b];
          const inp = h('input', { class: 'cell', type: 'text', autocomplete: 'off', 'data-k': k });
          inp.value = S.psalm.refrain[k] || '';
          inputs.push(inp);
          beat.append(h('div', { class: 'rf-slot' + (dotted ? ' dotted' : '') + (M.REFRAIN.baseStarts.includes(k) ? ' base' : '') },
            h('div', { class: 'solfa', title: dotted ? '16분음표 자리' : '8분음표 자리' }, M.SOLFA[M.REFRAIN.deg[k]] + (dotted ? '¹⁶' : '')), inp));
        }
        row.append(beat);
      }
      meas.append(row);
      grid.append(meas);
    }
    const ta = h('textarea', { class: 'rf-text', rows: 3, spellcheck: 'false' });
    ta.value = refrainToText(S.psalm.refrain);
    wireCells(inputs, (k, v) => {
      S.psalm.refrain[k] = v.trim();
      ta.value = refrainToText(S.psalm.refrain);
      changed();
    });
    ta.addEventListener('input', () => {
      S.psalm.refrain = textToRefrain(ta.value);
      inputs.forEach((inp, k) => { inp.value = S.psalm.refrain[k]; });
      changed();
    });
    box.append(grid,
      h('details', { class: 'rf-adv' }, h('summary', null, '한 줄 텍스트로 보기/붙여넣기'),
        h('p', { class: 'hint' }, '칸은 띄어쓰기, 마디는 | 로 구분. 빈 칸은 _'), ta),
      h('div', { class: 'btnrow' },
        h('button', { type: 'button', class: 'ghost', onclick: () => { if (confirm('후렴 가사 칸을 모두 비울까요?')) { S.psalm.refrain = Array(48).fill(''); buildRefrainEditor(box); changed(); } } }, '후렴 칸 비우기')));
  }

  function phraseRow(obj, labels, autoFn, opts) {
    opts = opts || {};
    const wrap = h('div', { class: 'ph' });
    const rec = h('input', { type: 'text', class: 'rec', placeholder: opts.ph || '낭송 부분' });
    const toIn = v => String(v || '').replace(/\n/g, '↵'), fromIn = v => v.replace(/↵/g, '\n');
    rec.value = toIn(obj.rec);
    rec.addEventListener('input', () => { obj.rec = fromIn(rec.value); changed(); });
    rec.addEventListener('keydown', e => { if (e.key === 'Enter' && e.shiftKey && !e.isComposing) { e.preventDefault(); insertBreak(rec); } });
    let rec2 = null;
    if (opts.two) {
      rec2 = h('input', { type: 'text', class: 'rec rec2', placeholder: opts.ph2 || '둘째 마디' });
      rec2.value = toIn(obj.rec2);
      rec2.addEventListener('input', () => { obj.rec2 = fromIn(rec2.value); changed(); });
      rec2.addEventListener('keydown', e => { if (e.key === 'Enter' && e.shiftKey && !e.isComposing) { e.preventDefault(); insertBreak(rec2); } });
    }
    const cellBox = h('div', { class: 'ph-cells' });
    const leadAt = opts.leadAt == null ? 0 : opts.leadAt;
    let leadInp = null;
    const order = [];   // 화면 순서: ['lead'] 또는 칸 번호
    const inputs = [];
    obj.cells.forEach((c, i) => {
      if (i === leadAt) {
        leadInp = h('input', { type: 'text', class: 'cell lead', autocomplete: 'off', title: '단어가 종지 음표 앞에서 이어질 때 앞부분 (예: 일|으키셨네 의 "일")' });
        leadInp.value = obj.lead || '';
        cellBox.append(h('div', { class: 'ph-slot' }, h('div', { class: 'solfa' }, '이어짐'), leadInp));
        inputs.push(leadInp); order.push('lead');
      }
      const inp = h('input', { type: 'text', class: 'cell' + (opts.wide && opts.wide.includes(i) ? ' wide' : ''), autocomplete: 'off' });
      inp.value = c;
      cellBox.append(h('div', { class: 'ph-slot' }, h('div', { class: 'solfa' }, labels[i]), inp));
      inputs.push(inp); order.push(i);
    });
    wireCells(inputs, (j, v) => { const k = order[j]; if (k === 'lead') obj.lead = v.trim(); else obj.cells[k] = v.trim(); changed(); });
    const btn = h('button', {
      type: 'button', class: 'mini', title: '낭송 칸에 문장 전체를 쓰고 누르면 뒤쪽 음절을 음표 칸에 자동으로 나눠요',
      onclick: () => {
        const wide = opts.wide || [];
        const head = obj.cells.filter((c, i) => wide.includes(i)).join(' ');
        const tail = (obj.lead || '') + obj.cells.filter((c, i) => !wide.includes(i) && c !== '-').join('');
        const full = [obj.rec, obj.rec2 || '', head, tail].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
        const r = autoFn(full);
        obj.rec = r.rec; obj.cells = cleanCells(r.cells);
        if (rec2) { obj.rec2 = r.rec2 || ''; rec2.value = obj.rec2; }
        obj.lead = r.lead || '';
        rec.value = obj.rec; inputs.forEach((inp, j) => { const k = order[j]; inp.value = k === 'lead' ? obj.lead : (obj.cells[k] || ''); });
        changed();
      }
    }, '자동');
    const clr = h('button', {
      type: 'button', class: 'mini ghost', title: '이 줄 비우기',
      onclick: () => { obj.rec = ''; obj.lead = ''; if (rec2) { obj.rec2 = ''; rec2.value = ''; } obj.cells = obj.cells.map(() => ''); rec.value = ''; inputs.forEach(i => { i.value = ''; }); rec.focus(); changed(); }
    }, '×');
    wrap.append(h('div', { class: 'ph-top' }, h('span', { class: 'ph-label' }, opts.label || ''), rec, rec2, btn, clr), cellBox);
    return wrap;
  }

  const LBL_A = ['시', '도', '레', '도𝄐'];
  const LBL_B = ['도𝄐 (둘째 마디)', '레', '도', '도', '미', '레', '도'];
  const LBL_AL_A = ['미', '파', '레', '미'];
  const LBL_AL_B = ['파', '미', '레', '레𝄐 (비우면 붙임줄)', '도'];

  function buildVersesEditor(box) {
    box.innerHTML = '';
    S.psalm.verses.forEach((v, vi) => {
      const card = h('div', { class: 'verse' },
        h('div', { class: 'verse-h' }, h('b', null, (vi + 1) + '절'),
          h('span', { class: 'sp' }),
          vi > 0 ? h('button', { type: 'button', class: 'mini ghost', title: '위로', onclick: () => { const a = S.psalm.verses; [a[vi - 1], a[vi]] = [a[vi], a[vi - 1]]; buildVersesEditor(box); changed(); } }, '↑') : null,
          h('button', { type: 'button', class: 'mini ghost', onclick: () => { flushHistory(); S.psalm.verses.splice(vi, 1); buildVersesEditor(box); changed(true); } }, '삭제')),
        phraseRow(v.a, LBL_A, autoPsalmA, { label: '앞', two: true, ph: '첫째 마디 낭송 (문장 전체를 쓰고 [자동])', ph2: '둘째 마디 낭송' }),
        phraseRow(v.b, LBL_B, autoPsalmB, { label: '뒤', ph: '낭송 마디', wide: [0], leadAt: 1 }));
      box.append(card);
    });
    box.append(h('div', { class: 'btnrow' }, h('button', { type: 'button', onclick: () => { flushHistory(); S.psalm.verses.push(newVerse()); buildVersesEditor(box); changed(true); } }, '+ 절 추가')));
  }

  function buildAlleluiaEditor(box) {
    box.innerHTML = '';
    const L = S.alleluia.lines;
    box.append(
      phraseRow(L[0], LBL_AL_A, t => autoAlleluia(t, 0), { label: '1', ph: '첫 줄 낭송 부분' }),
      phraseRow(L[1], LBL_AL_B, t => autoAlleluia(t, 1), { label: '2', ph: '둘째 줄 낭송 부분' }));
  }

  function imagePicker(path, label) {
    const inp = h('input', { type: 'file', accept: 'image/*' });
    const clear = h('button', { type: 'button', class: 'mini ghost' }, '이미지 지우기');
    const info = h('span', { class: 'hint' });
    const upd = () => { info.textContent = getPath(path) ? '이미지 사용 중 (자동 악보 대신 표시)' : ''; clear.style.display = getPath(path) ? '' : 'none'; };
    inp.addEventListener('change', () => {
      const f = inp.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        const im = new Image();
        im.onload = () => { setPath(path, r.result); setPath(path + 'W', im.naturalWidth); setPath(path + 'H', im.naturalHeight); upd(); changed(); };
        im.src = r.result;
      };
      r.readAsDataURL(f);
    });
    clear.addEventListener('click', () => { setPath(path, ''); setPath(path + 'W', 0); setPath(path + 'H', 0); inp.value = ''; upd(); changed(); });
    upd();
    return h('div', { class: 'imgpick' }, h('span', null, label), inp, clear, info);
  }

  function buildEditor() {
    const ed = $('#editor');
    ed.innerHTML = '';
    const keyOpts = M.KEY_ORDER.map(k => [k, M.KEY_LABEL[k] + ' 장조']);
    const sec = (title, ...kids) => h('section', { class: 'card', 'data-page': /화답송/.test(title) ? 'page2' : 'page1' }, h('h2', null, title), ...kids);

    ed.append(
      sec('기본 정보',
        h('div', { class: 'grid2' },
          field('날짜', 'date', { type: 'date' }),
          field('전례색', 'color', { select: [['백', '백'], ['녹', '녹'], ['자', '자'], ['홍', '홍'], ['장미', '장미'], ['', '(표시 안 함)']] })),
        field('축일 이름 (제목줄)', 'feast', { ph: '예: 주님 성탄 대축일' }),
        field('전례 칸 둘째 줄', 'liturgy', { ph: '예: 예수, 마리아, 요셉의 성가정 축일(가정 성화 주간)' }),
        h('details', null, h('summary', null, '머리글 / 성가대 이름'),
          field('제목', 'title'), field('성가대 이름', 'choir'), field('성가대 설명', 'choirSub'))),
      sec('성가',
        ...SONG_ROWS.map(([k, l]) => field(l.replace(/\s+/g, ' ') + (k === 'meditation' ? ' (없으면 비워 두세요 — 표에서 빠져요)' : ''), 'songs.' + k, { ph: '예: 작은등불 138 글로리아 높으신 이의 탄생' }))),
      sec('독서',
        h('div', { class: 'grid2' }, field('제1독서', 'reading1', { ph: '이사야 52,7-10' }), field('제2독서', 'reading2', { ph: '히브리서 1,1-6' })),
        h('p', { class: 'hint' }, '제2독서가 없는 날은 비워 두세요.')),
      sec('복음환호송',
        h('p', { class: 'hint' }, '낭송 칸에 한 줄 전체를 쓰고 [자동]을 누르면 끝 음절이 음표 칸으로 나뉘어요. “이어짐” 칸은 음표 앞에서 이어지는 단어의 앞부분(경배|하여라의 “경배”)이라 악보에서 붙여 써져요. “-”는 앞 음절을 끌어 부르는 자리.'),
        h('div', { id: 'al-editor' }),
        h('details', null, h('summary', null, '조성 · 이미지로 대체'),
          field('조성', 'alleluia.key', { select: keyOpts }),
          field('글자 크기', 'alleluia.fontSize', { select: [['13','13px'],['14','14px'],['14.5','14.5px (기본)'],['15','15px'],['16','16px'],['17','17px']] }),
          imagePicker('alleluia.image', '악보 이미지'))),
      sec('복음',
        field('출처', 'gospelRef', { ph: '요한 1,1-18' }),
        field('본문', 'gospel', { textarea: true, rows: 7 }),
        h('div', { class: 'grid2' },
          field('끝 문구', 'gospelEnd'),
          field('본문 글자 크기', 'gospelSize', { select: [['auto', '자동 (1쪽에 맞춤)'], ['15', '15px'], ['14', '14px (10.5pt)'], ['13', '13px'], ['12', '12px'], ['11', '11px']] }))),
      sec('영성체송',
        field('출처', 'commRef', { ph: '시편 98(97),3' }),
        field('본문', 'commText', { textarea: true, rows: 2 })),
      sec('화답송 — 후렴',
        h('p', { class: 'hint' }, '8분음표 한 칸에 한 음절. 원래 선율의 음(굵은 테두리 칸)은 가사가 없어도 그대로 남고, 나머지 빈 칸은 앞 음표에 합쳐져 길어지고, “-”는 같은 음절을 다음 음으로 끌어요. 칸 위 글자는 원래 선율의 계이름(¹⁶ = 16분음표 자리). 스페이스를 누르면 다음 칸으로 넘어가요.'),
        h('div', { id: 'rf-editor' })),
      sec('화답송 — 시편',
        h('details', { class: 'bulk' }, h('summary', null, '시편 본문 한꺼번에 붙여넣기'),
          h('p', { class: 'hint' }, '한 줄에 한 소절씩. 두 줄이 한 절(앞 소절, 뒤 소절)이에요. 붙여넣고 [자동 배치]를 누르면 절이 새로 만들어져요.'),
          h('textarea', { id: 'bulk-psalm', rows: 6, placeholder: '주님께 노래하여라, 새로운 노래. 그분이 기적들을 일으키셨네.\n그분의 오른손이, 거룩한 그 팔이 승리를 가져오셨네.\n…' }),
          h('div', { class: 'btnrow' }, h('button', { type: 'button', onclick: bulkPsalm }, '자동 배치'))),
        h('p', { class: 'hint' }, '앞 소절은 낭송 마디가 둘(반주 화음이 바뀌는 곳)이라 칸이 두 개예요. 뒤 소절은 낭송 마디 + 늘임표 마디(넓은 칸)예요. [자동]은 둘째 마디를 마지막 쉼표·마침표 뒤에서 나눠요.'),
        h('div', { id: 'verses-editor' }),
        h('details', null, h('summary', null, '화답송 설정'),
          h('div', { class: 'grid2' }, field('제목', 'psalm.title'), field('작곡', 'psalm.composer')),
          field('부제 (선택)', 'psalm.ref', { ph: '예: 시편 98(97),1.2-3ㄱㄴ.3ㄷㄹ-4.5-6' }),
          field('조성', 'psalm.key', { select: keyOpts }),
          field('마지막 절에서 반음 올리기 (원본 마지막 줄 포함)', 'psalm.modulate', { type: 'checkbox', cls: 'chk' }),
          field('절 번호 표시', 'psalm.numbers', { type: 'checkbox', cls: 'chk' }),
          field('반주 코드 표시', 'psalm.chords', { type: 'checkbox', cls: 'chk' }),
          field('시편 가사 글자 크기', 'psalm.fontSize', { select: [['12','12px'],['13','13px'],['14','14px (기본)'],['15','15px'],['16','16px'],['17','17px']] }),
          imagePicker('psalm.image', '화답송 전체를 이미지로'))));
    buildAlleluiaEditor($('#al-editor'));
    buildRefrainEditor($('#rf-editor'));
    buildVersesEditor($('#verses-editor'));
  }

  function bulkPsalm() {
    const lines = $('#bulk-psalm').value.split(/\n/).map(l => l.replace(/^\s*(◎|\d+[.)]?)\s*/u, '').trim()).filter(Boolean);
    if (!lines.length) return;
    const verses = [];
    for (let i = 0; i < lines.length; i += 2) {
      verses.push({ a: tidy(autoPsalmA(lines[i])), b: lines[i + 1] ? tidy(autoPsalmB(lines[i + 1])) : newVerse().b });
    }
    S.psalm.verses = verses;
    buildVersesEditor($('#verses-editor'));
    changed();
  }

  /* ================= 페이지 렌더링 + 페이지 위 직접 입력 ================= */
  let built = { p1: null, p2: null };
  let regionsAll = [];
  let panelDirty = false;
  function ensurePages() {
    if ($('#page1')) return;
    $('#pages').innerHTML = ['page1', 'page2'].map(id => `<div class="page" id="${id}"><div class="svgbox"></div><div class="edit-layer"></div></div>`).join('');
  }
  function renderPages() {
    let p1, p2;
    const editing = !document.body.classList.contains('preview-mode') && !document.body.classList.contains('printing');
    try { p1 = Page.page1(S); p2 = Page.page2(S, editing); }
    catch (e) { console.error(e); setStatus('⚠ 그리기 오류: ' + e.message); return; }
    built = { p1, p2 };
    ensurePages();
    $('#page1 .svgbox').innerHTML = p1.svg;
    $('#page2 .svgbox').innerHTML = p2.svg;
    regionsAll = p1.regions.concat(p2.regions);
    syncLayer($('#page1 .edit-layer'), p1.regions);
    syncLayer($('#page2 .edit-layer'), p2.regions);
    const warn = [];
    if (p1.overflow) warn.push('1쪽 내용이 A4 한 장을 넘어요 (복음이 아주 길어요)');
    if (p2.overflow) warn.push('화답송 쪽이 A4 한 장을 넘어요');
    $('#page1').classList.toggle('overflow', p1.overflow);
    $('#page2').classList.toggle('overflow', p2.overflow);
    setStatus(warn.length ? '⚠ ' + warn.join(' · ') : '');
    fitPreview();
  }

  function geom(el) {
    const r = el._r;
    let w = r.w;
    if (el === document.activeElement && r.cell && !r.grid) w = Math.max(w, r.fs * 2.4);
    const left = r.align === 'center' ? r.x - w / 2 : r.align === 'right' ? r.x - w : r.x;
    if (r.grid) { Object.assign(el.style, { left: Math.round(left) + 'px', top: Math.round(r.y - 17) + 'px', width: Math.round(w) + 1 + 'px', height: '24px' }); return; }
    const h = r.multi ? r.h : Math.round(r.fs * 1.45);
    const top = r.multi ? r.y - r.fs * 1.12 : r.y - r.fs * 1.08;
    Object.assign(el.style, { left: left + 'px', top: top + 'px', width: w + 'px', height: h + 'px' });
  }
  function syncLayer(layer, regions) {
    const old = new Map([...layer.children].map(el => [el.dataset.key, el]));
    regions.forEach(r => {
      let el = old.get(r.key);
      const tag = r.mbox ? 'DIV' : r.handle ? 'DIV' : r.note ? 'DIV' : r.button ? 'BUTTON' : r.multi ? 'TEXTAREA' : 'INPUT';
      if (el && el.tagName !== tag && el !== document.activeElement) { el.remove(); el = null; }
      old.delete(r.key);
      if (!el) {
        el = document.createElement(tag.toLowerCase());
        el.dataset.key = r.key;
        if (r.mbox) el.className = 'ed-mbox';
        else if (r.handle) { el.className = 'ed-split'; el.title = '끌어서 마디 나누는 위치 옮기기 · 두 번 누르면 자동 위치로'; bindSplit(el); }
        else if (r.note) el.className = 'ed-note';
        else if (r.button) { el.type = 'button'; el.textContent = r.button; el.className = 'ed-btn' + (r.cls ? ' ' + r.cls : ''); if (r.title) el.title = r.title; }
        else { el.className = 'ed'; el.spellcheck = false; el.autocomplete = 'off'; bindEd(el); }
        layer.append(el);
      }
      el._r = r;
      if (r.mbox) { el.dataset.m = r.m; Object.assign(el.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' }); return; }
      if (r.handle) { if (!el._drag) Object.assign(el.style, { left: (r.x - 6) + 'px', top: r.y + 'px', height: r.h + 'px' }); return; }
      if (r.note) { el.textContent = r.note; el.className = 'ed-note' + (r.cls ? ' ' + r.cls : ''); Object.assign(el.style, { left: r.x + 'px', top: (r.y - 4) + 'px' }); return; }
      if (r.button) { Object.assign(el.style, { left: r.x + 'px', top: (r.y - 2) + 'px' }); return; }
      el.classList.toggle('ecell', !!r.cell); el.classList.toggle('equiet', !!r.quiet); el.classList.toggle('egrid', !!r.grid); el.classList.toggle('m0', r.gcls === 'm0'); el.classList.toggle('b0', r.gcls === 'b0'); el.classList.toggle('mlast', !!r.last);
      el.placeholder = r.hint || '';
      Object.assign(el.style, { fontSize: r.fs + 'px', fontWeight: r.bold ? 'bold' : 'normal', textAlign: r.align === 'center' ? 'center' : r.align === 'right' ? 'right' : 'left', lineHeight: r.multi ? (r.lh || r.fs * 1.6) + 'px' : Math.round(r.fs * 1.45) + 'px' });
      geom(el);
      if (el !== document.activeElement) { const v = getPath(r.key); el.value = v == null ? '' : (r.multi ? v : String(v).replace(/\n/g, BR)); }
    });
    old.forEach(el => { if (el !== document.activeElement) el.remove(); });
  }
  // 시편 첫째·둘째 마디 사이 세로줄 끌기
  function bindSplit(el) {
    let raf = 0;
    const pageX = e => { const L = el.parentNode.getBoundingClientRect(); return (e.clientX - L.left) * 794 / L.width; };
    el.addEventListener('pointerdown', e => { e.preventDefault(); el.setPointerCapture(e.pointerId); el._drag = true; el.classList.add('drag'); });
    el.addEventListener('pointermove', e => {
      if (!el._drag) return;
      const r = el._r;
      const x = Math.min(r.max, Math.max(r.min, pageX(e)));
      el.style.left = (x - 6) + 'px';
      S.psalm[r.field] = x - 38 + 0.9 * 8;   // 세로줄 x → 둘째 마디 시작 x (악보 좌표)
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; renderPages(); });
    });
    const end = () => { if (!el._drag) return; el._drag = false; el.classList.remove('drag'); changed(true); renderPages(); };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    el.addEventListener('dblclick', () => { S.psalm[el._r.field] = null; changed(true); renderPages(); });
  }

  // Shift+Enter = 그 자리에서 줄바꿈 (입력칸에는 ↵로 보임)
  const BR = '↵';
  function insertBreak(el) {
    const a = el.selectionStart, b = el.selectionEnd;
    el.value = el.value.slice(0, a).replace(/\s+$/, '') + BR + el.value.slice(b).replace(/^\s+/, '');
    const pos = el.value.indexOf(BR, Math.max(0, a - 1)) + 1;
    el.setSelectionRange(pos, pos);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }
  const navList = () => regionsAll.filter(r => !r.button && !r.note && !r.mbox && !r.handle);
  function focusKey(key) {
    const el = document.querySelector(`.edit-layer [data-key="${CSS.escape(key)}"]`);
    if (el) { el.focus(); if (el.select) el.select(); }
  }
  function neighbor(r, dir, sameGroup) {
    const L = sameGroup ? navList().filter(x => x.group === r.group) : navList();
    const i = L.findIndex(x => x.key === r.key);
    return L[i + dir];
  }
  function bindEd(el) {
    el.addEventListener('focus', () => {
      geom(el);
      // 후렴 칸을 누르면 악보의 그 마디를 표시
      document.querySelectorAll('.ed-mbox').forEach(b => b.classList.toggle('on', !!(el._r && el._r.grid && +b.dataset.m === el._r.m)));
    });
    el.addEventListener('input', () => {
      const r = el._r; let v = el.value;
      if (r.cell && !r.spaces && /\s/.test(v)) {
        // 띄어쓰기 = 다음 칸 (여러 음절을 한 번에 붙여넣어도 칸마다 나눔)
        const toks = v.split(/\s+/); if (toks[toks.length - 1] === '') toks.pop();
        const G = navList().filter(x => x.group === r.group);
        let i = G.findIndex(x => x.key === r.key);
        if (!toks.length) { el.value = ''; setPath(r.key, ''); }
        toks.forEach((t, j) => {
          if (i + j >= G.length) return;
          const val = (t === '_' || t === '.') ? '' : t;
          setPath(G[i + j].key, val);
          if (j === 0) el.value = val;
        });
        const nx = G[Math.min(G.length - 1, i + Math.max(1, toks.length))];
        panelDirty = true; changed();
        if (nx) setTimeout(() => focusKey(nx.key), 0);
        return;
      }
      setPath(r.key, r.cell ? (r.spaces ? v.replace(/^\s+/, '') : v.trim()) : r.multi ? v : v.replace(/↵/g, '\n'));
      panelDirty = true; changed();
    });
    el.addEventListener('keydown', e => {
      if (e.isComposing) return;
      const r = el._r;
      const go = n => { if (n) { e.preventDefault(); focusKey(n.key); } };
      if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !r.multi && !r.cell && (e.shiftKey || /\.(rec\d?|cells\.0)$/.test(r.key) && /^(alleluia|psalm)\./.test(r.key) && !r.grid)) {
        if (e.isComposing || e.keyCode === 229) { el.addEventListener('compositionend', () => setTimeout(() => insertBreak(el), 0), { once: true }); return; }
        e.preventDefault(); insertBreak(el); return;
      }
      if (e.key === 'Tab') go(neighbor(r, e.shiftKey ? -1 : 1, false));
      else if (e.key === 'Enter' && !(r.multi && !e.ctrlKey && !e.metaKey)) go(neighbor(r, 1, false));
      else if (e.key === 'Escape') el.blur();
      else if (r.cell && e.key === 'Backspace' && el.value === '') go(neighbor(r, -1, true));
      else if (r.cell && e.key === 'ArrowLeft' && el.selectionStart === 0) go(neighbor(r, -1, true));
      else if (r.cell && e.key === 'ArrowRight' && el.selectionStart === el.value.length) go(neighbor(r, 1, true));
    });
    el.addEventListener('blur', () => {
      const r = el._r;
      document.querySelectorAll('.ed-mbox.on').forEach(b => b.classList.remove('on'));
      if (r && r.auto) autoIfEmpty(r.auto, r.autoKind);
      setTimeout(() => {
        if (!document.activeElement || !document.activeElement.classList.contains('ed')) {
          if (panelDirty && document.body.classList.contains('panel-open') && !$('#editor').contains(document.activeElement)) { buildEditor(); panelDirty = false; }
        }
        renderPages();
      }, 0);
    });
  }
  // 낭송 칸에 문장 전체를 쓰고 나가면, 음표 칸이 비어 있을 때 자동으로 나눔
  function autoIfEmpty(path, kind) {
    const o = getPath(path);
    if (!o || o.cells.some(c => c) || o.lead) return;
    const full = [o.rec, o.rec2].filter(Boolean).join(' ').trim();
    if (!full) return;
    let r;
    if (kind === 'pa') r = autoPsalmA(full);
    else if (kind === 'pb') r = autoPsalmB(full);
    else if (kind === 'al0') r = autoAlleluia(full, 0);
    else if (kind === 'al1') r = autoAlleluia(full, 1);
    else return;
    o.rec = r.rec; o.lead = r.lead || ''; o.cells = cleanCells(r.cells);
    if (kind === 'pa') o.rec2 = r.rec2 || '';
    panelDirty = true; changed();
  }

  function fitPreview() {
    const pane = $('#preview');
    const pages = $('#pages');
    const w = pane.clientWidth - 24;
    const z = Math.min(1, w / 794);
    pages.style.zoom = z;
  }

  /* ================= 내보내기 ================= */
  function download(name, blob) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  function baseName() { return '선곡표_' + (S.date || '').replace(/-/g, '') + (S.feast ? '_' + S.feast.replace(/\s+/g, '') : ''); }
  function exportJSON() { download(baseName() + '.json', new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' })); }
  function importJSON(file) {
    const r = new FileReader();
    r.onload = () => {
      try { flushHistory(); S = mergeDefaults(JSON.parse(r.result)); buildEditor(); renderPages(); changed(true); }
      catch (e) { alert('JSON 파일을 읽지 못했어요: ' + e.message); }
    };
    r.readAsText(file);
  }
  async function busy(btn, fn) {
    const t = btn.textContent; btn.disabled = true; btn.textContent = '만드는 중…';
    try { await fn(); } catch (e) { console.error(e); alert('저장하지 못했어요: ' + e.message); }
    finally { btn.disabled = false; btn.textContent = t; }
  }
  // 저장할 때는 편집용 여백 없이 새로 그림
  const outSvg = which => which === 'p1' ? Page.page1(S).svg : Page.page2(S, false).svg;
  const exportPNG = (which, suffix) => Page.pngBlob(outSvg(which), 3).then(b => download(baseName() + suffix + '.png', b));
  const exportPDF = () => Page.pdfBlob([outSvg('p1'), outSvg('p2')]).then(b => download(baseName() + '.pdf', b));
  async function exportScores() {
    const list = built.p1.scores.concat(built.p2.scores);
    for (const sc of list) {
      const b = await Page.pngBlob(Page.scoreSVG(sc.parts), 3);
      download(baseName() + '_' + sc.name + '.png', b);
      await new Promise(r => setTimeout(r, 400));
    }
  }

  /* ================= 매일미사 불러오기 ================= */
  function openMissa() {
    const d = S.date || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    $('#missa-link').href = Missa.URL_OF(d);
    $('#missa-link').textContent = fmtDate(d).full + ' 매일미사 열기 ↗';
    $('#missa-text').value = ''; $('#missa-sum').textContent = '';
    $('#missa-dlg').showModal();
  }
  function summarize(R) {
    const out = [];
    if (R.date) out.push('날짜 ' + R.date + (R.liturgy ? ' · ' + R.liturgy : ''));
    if (R.reading1) out.push('제1독서 ' + R.reading1 + (R.reading2 ? ' · 제2독서 ' + R.reading2 : ''));
    if (R.verses) out.push('화답송 ' + (R.psalmRef || '') + ' — ' + R.verses.length + '절' + (R.refrainText ? ' · 후렴 “' + R.refrainText + '”' : ''));
    if (R.alleluia) out.push('복음환호송 ✓');
    if (R.gospelRef) out.push('복음 ' + R.gospelRef + (R.gospel ? ' (' + R.gospel.length + '자)' : ''));
    if (R.commText) out.push('영성체송 ' + (R.commRef || '') + ' ✓');
    return out.length ? out.join('\n') : '아직 알아본 내용이 없어요. 매일미사 페이지 전체를 붙여넣었는지 확인하세요.';
  }
  function applyMissa(R) {
    flushHistory();
    const on = id => $('#' + id).checked;
    if (on('mo-basic')) {
      if (R.date) S.date = R.date;
      if (R.color) S.color = R.color;
      if (R.feast) S.feast = R.feast;
      if (R.liturgy) S.liturgy = R.liturgy;
      if (R.reading1 != null) S.reading1 = R.reading1;
      if (R.reading2 != null) S.reading2 = R.reading2;
    }
    if (on('mo-psalm') && R.verses && R.verses.length) {
      S.psalm.verses = R.verses.map(([a, b]) => ({ a: tidy(autoPsalmA(a)), b: b ? tidy(autoPsalmB(b)) : newVerse().b }));
      if (R.psalmRef) S.psalm.ref = R.psalmRef;
      if (R.refrainText) {
        if (R.refrainText !== S.psalm.refrainText) S.psalm.refrain = Array(48).fill('');
        S.psalm.refrainText = R.refrainText;
      }
    }
    if (on('mo-al') && R.alleluia) S.alleluia.lines = [tidy(autoAlleluia(R.alleluia[0], 0)), tidy(autoAlleluia(R.alleluia[1] || '', 1))];
    if (on('mo-gospel')) { if (R.gospelRef) S.gospelRef = R.gospelRef; if (R.gospel) S.gospel = R.gospel; }
    if (on('mo-comm') && R.commText) { S.commRef = R.commRef || ''; S.commText = R.commText; }
    buildEditor(); changed(true); renderPages();
  }

  /* ================= 선곡 붙여넣기 ("1/1 축일" + "입 - 366 …" 줄) ================= */
  const SONG_KEYS = [
    [/^(입당?|입장)$/, 'entrance'], [/^(봉헌?|예물)$/, 'offertory'],
    [/^(성체?|영성체|영)$/, 'communion'], [/^(특송?|묵상곡?|묵|특별)$/, 'meditation'], [/^(파견?|퇴장)$/, 'recessional']
  ];
  function parseSongs(text) {
    const R = { songs: {} };
    const base = S.date ? new Date(S.date + 'T00:00') : new Date();
    text.split(/\r?\n/).map(l => l.trim()).filter(Boolean).forEach(line => {
      const m = line.match(/^([가-힣]{1,3})\s*(?:[-–—:：.)]\s*|\s+)(.+)$/);
      const key = m && (SONG_KEYS.find(([re]) => re.test(m[1])) || [])[1];
      if (key) { R.songs[key] = m[2].trim(); return; }
      const d = line.match(/^(?:(\d{4})[.\/-])?\s*(\d{1,2})\s*[\/.월-]\s*(\d{1,2})\s*일?\.?\s*(?:\([^)]*\))?\s*(.*)$/);
      if (d && !R.date) {
        let y = d[1] ? +d[1] : base.getFullYear();
        const mo = +d[2], dd = +d[3];
        if (!d[1]) {  // 연도 없으면 지금 날짜에서 가장 가까운 쪽 (12월 → 1월이면 다음 해)
          const cand = [y - 1, y, y + 1].map(yy => new Date(yy, mo - 1, dd));
          cand.sort((a, b) => Math.abs(a - base) - Math.abs(b - base)); y = cand[0].getFullYear();
        }
        R.date = `${y}-${String(mo).padStart(2, '0')}-${String(dd).padStart(2, '0')}`;
        if (d[4].trim()) R.feast = d[4].trim();
        return;
      }
      if (!R.feast && !R.date && !/\d{2,}/.test(line)) R.feast = line;
    });
    return R;
  }
  function songSummary(R) {
    const out = [];
    if (R.date) out.push('날짜 ' + fmtDate(R.date).full);
    if (R.feast) out.push('축일 ' + R.feast);
    SONG_ROWS.forEach(([k, l]) => { if (R.songs[k]) out.push(l.replace(/\s+/g, '') + ': ' + R.songs[k]); });
    return out.length ? '✓ ' + out.join(' / ') : '';
  }
  function applySongs(R) {
    flushHistory();
    const dateChanged = R.date && R.date !== S.date;
    if (R.date) S.date = R.date;
    if (R.feast) { if (!S.liturgy || S.liturgy === S.feast) S.liturgy = R.feast; S.feast = R.feast; }
    // 책 이름 없이 번호로 시작하면 작은등불
    Object.keys(R.songs).forEach(k => { if (/^\d/.test(R.songs[k])) R.songs[k] = '작은등불 ' + R.songs[k]; });
    Object.assign(S.songs, R.songs);
    if (R.songs.meditation) S.medOn = true;
    // 목록 전체를 붙여넣었는데(입당·파견 등 2줄 이상) 특송이 없으면 묵상곡 칸은 없앰
    else if (Object.keys(R.songs).length >= 2) { S.songs.meditation = ''; S.medOn = false; }
    $('#tb-date').value = S.date || '';
    buildEditor(); changed(true); renderPages();
    if (dateChanged) {
      const b = $('#missa-banner');
      b.innerHTML = ''; b.append(fmtDate(S.date).full + ' 독서·화답송·복음도 굿뉴스 매일미사에서 가져올까요?', h('button', { type: 'button', onclick: openMissa }, '불러오기'));
      b.hidden = false;
    }
  }

  /* ================= 공유 링크 (내용을 주소 #s= 뒤에 압축해서 담음, 서버 없음) ================= */
  const b64u = {
    enc: bytes => { let bin = ''; bytes.forEach(b => { bin += String.fromCharCode(b); }); return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
    dec: str => { const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(bin, c => c.charCodeAt(0)); }
  };
  async function pipe(bytes, Stream, fmt) {
    const res = new Response(new Blob([bytes]).stream().pipeThrough(new Stream(fmt)));
    return new Uint8Array(await res.arrayBuffer());
  }
  function shareState() {
    const c = JSON.parse(JSON.stringify(S));
    let dropped = false;
    [c.alleluia, c.psalm].forEach(o => { if (o && o.image) { o.image = ''; o.imageW = o.imageH = 0; dropped = true; } });
    delete c.medOn;
    return { c, dropped };
  }
  async function makeShareURL() {
    const { c, dropped } = shareState();
    const raw = new TextEncoder().encode(JSON.stringify(c));
    let code;
    if (window.CompressionStream) code = 'z' + b64u.enc(await pipe(raw, CompressionStream, 'deflate-raw'));
    else code = 'j' + b64u.enc(raw);
    return { url: location.origin + location.pathname + '#s=' + code, dropped };
  }
  async function readShareHash() {
    const m = location.hash.match(/^#s=([zj])([A-Za-z0-9_-]+)$/);
    if (!m) return null;
    let bytes = b64u.dec(m[2]);
    if (m[1] === 'z') {
      if (!window.DecompressionStream) throw new Error('이 브라우저는 공유 링크를 열 수 없어요 (브라우저를 업데이트해 주세요)');
      bytes = await pipe(bytes, DecompressionStream, 'deflate-raw');
    }
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  async function copyShare(btn) {
    const { url, dropped } = await makeShareURL();
    let ok = false;
    try { await navigator.clipboard.writeText(url); ok = true; } catch (e) {}
    if (!ok) { window.prompt('아래 링크를 복사하세요', url); }
    setStatus((ok ? '공유 링크를 복사했어요' : '공유 링크') + ` (${url.length.toLocaleString()}자). 받은 사람은 이 선곡표를 열어서 자기 화면에서 고칠 수 있어요.` + (dropped ? ' 대체 이미지는 링크에 안 들어가요.' : ''));
  }
  const BACKUP_KEY = STORE_KEY + '-before-share';
  async function openFromHash() {
    let data;
    try { data = await readShareHash(); } catch (e) { setStatus('⚠ 공유 링크를 읽지 못했어요: ' + e.message); return; }
    if (!data) return;
    // 내 작업은 따로 보관해 두고 공유받은 선곡표를 엶
    try { localStorage.setItem(BACKUP_KEY, JSON.stringify(S)); } catch (e) {}
    flushHistory();
    S = mergeDefaults(data);
    history.replaceState(null, '', location.pathname + location.search);
    buildEditor(); changed(true); renderPages();
    const b = $('#missa-banner');
    b.innerHTML = '';
    b.append('공유 링크로 받은 선곡표를 열었어요.', h('button', { type: 'button', onclick: () => {
      try { const old = localStorage.getItem(BACKUP_KEY); if (old) { flushHistory(); S = mergeDefaults(JSON.parse(old)); buildEditor(); changed(true); renderPages(); } } catch (e) {}
      b.hidden = true;
    } }, '내 이전 작업으로 돌아가기'));
    b.hidden = false;
  }

  /* ================= 시작 ================= */
  function init() {
    buildEditor();
    renderPages();
    $('#btn-print').addEventListener('click', () => window.print());
    // 인쇄할 때도 편집용 여백 없이
    window.addEventListener('beforeprint', () => { document.body.classList.add('printing'); renderPages(); });
    window.addEventListener('afterprint', () => { document.body.classList.remove('printing'); renderPages(); });
    $('#btn-pdf').addEventListener('click', e => busy(e.currentTarget, exportPDF));
    $('#btn-png1').addEventListener('click', e => busy(e.currentTarget, () => exportPNG('p1', '_1쪽')));
    $('#btn-png2').addEventListener('click', e => busy(e.currentTarget, () => exportPNG('p2', '_2쪽_화답송')));
    $('#btn-json').addEventListener('click', exportJSON);
    $('#btn-share').addEventListener('click', e => busy(e.currentTarget, () => copyShare(e.currentTarget)));
    openFromHash();
    window.addEventListener('hashchange', openFromHash);
    $('#file-json').addEventListener('change', e => { if (e.target.files[0]) importJSON(e.target.files[0]); e.target.value = ''; });
    $('#btn-example').addEventListener('click', () => { if (confirm('지금 내용을 지우고 예시(2026.12.25)를 불러올까요?')) { flushHistory(); S = makeExample(); buildEditor(); renderPages(); changed(true); } });
    $('#btn-new').addEventListener('click', () => { if (confirm('새 선곡표를 시작할까요? (후렴·복음환호송 선율 설정은 유지돼요)')) { const keep = { psalm: S.psalm, alleluia: S.alleluia, title: S.title, choir: S.choir, choirSub: S.choirSub }; flushHistory(); S = blankState(); S.title = keep.title; S.choir = keep.choir; S.choirSub = keep.choirSub; S.psalm.key = keep.psalm.key; S.psalm.composer = keep.psalm.composer; S.alleluia.key = keep.alleluia.key; buildEditor(); renderPages(); changed(true); } });
    if ($('#btn-scores')) $('#btn-scores').addEventListener('click', e => busy(e.currentTarget, exportScores));
    $('#pages').addEventListener('click', e => {
      const b = e.target.closest('.ed-btn');
      if (b && b.dataset.key === '__addVerse') { flushHistory(); S.psalm.verses.push(newVerse()); buildEditor(); changed(true); renderPages(); }
      if (b && b.dataset.key.startsWith('__fs.')) {
        const [, which, dir] = b.dataset.key.split('.');
        const obj = which === 'psalm' ? S.psalm : S.alleluia, def = which === 'psalm' ? 14 : 14.5;
        const v = Math.min(18, Math.max(11, (+obj.fontSize || def) + (dir === '+' ? 0.5 : -0.5)));
        flushHistory(); obj.fontSize = v; buildEditor(); changed(true); renderPages();
      }
      if (b && b.dataset.key === '__addMed') { flushHistory(); S.medOn = true; changed(true); renderPages(); setTimeout(() => focusKey('songs.meditation'), 30); }
      if (b && b.dataset.key === '__delMed') { flushHistory(); S.medOn = false; S.songs.meditation = ''; buildEditor(); changed(true); renderPages(); }
      if (b && b.dataset.key.startsWith('__delVerse.')) {
        const i = +b.dataset.key.split('.')[1];
        flushHistory(); S.psalm.verses.splice(i, 1); buildEditor(); changed(true); renderPages();
        setStatus((i + 1) + '절을 지웠어요. 되돌리려면 Ctrl/⌘+Z 또는 [되돌리기]');
      }
    });
    lastSnap = JSON.stringify(S);
    // 미리보기: 입력 칸·버튼을 숨기고 저장/인쇄될 모양 그대로
    const setPreview = on => {
      document.body.classList.toggle('preview-mode', on);
      $('#btn-preview').textContent = on ? '편집으로 돌아가기' : '미리보기';
      let back = document.getElementById('pv-back');
      if (on && !back) { back = h('button', { id: 'pv-back', class: 'primary pv-back', type: 'button', onclick: () => setPreview(false) }, '편집으로 돌아가기 (Esc)'); document.body.append(back); }
      if (!on && back) back.remove();
      if (on && document.activeElement) document.activeElement.blur();
      renderPages();
    };
    $('#btn-preview').addEventListener('click', () => setPreview(!document.body.classList.contains('preview-mode')));
    document.addEventListener('keydown', e => {
      const a = document.activeElement, typing = a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.tagName === 'SELECT');
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'p' || e.key === 'P') { e.preventDefault(); setPreview(!document.body.classList.contains('preview-mode')); }
      else if (e.key === 'Escape' && document.body.classList.contains('preview-mode')) setPreview(false);
    });
    // 메뉴 열고 닫기
    document.querySelectorAll('.menu-btn').forEach(b => b.addEventListener('click', e => {
      const m = b.parentNode, was = m.classList.contains('open');
      document.querySelectorAll('.menu.open').forEach(x => x.classList.remove('open'));
      if (!was) m.classList.add('open');
      e.stopPropagation();
    }));
    document.addEventListener('click', e => { if (!e.target.closest('.menu-list')) document.querySelectorAll('.menu.open').forEach(x => x.classList.remove('open')); });
    document.querySelectorAll('.menu-list button, .menu-list label').forEach(x => x.addEventListener('click', () => setTimeout(() => document.querySelectorAll('.menu.open').forEach(m => m.classList.remove('open')), 0)));
    $('#btn-undo').addEventListener('click', undo);
    $('#btn-redo').addEventListener('click', redo);
    document.addEventListener('keydown', e => {
      if (!(e.metaKey || e.ctrlKey) || e.isComposing) return;
      const k = e.key.toLowerCase();
      if (k !== 'z' && k !== 'y') return;
      const a = document.activeElement;
      // 글자가 든 입력 칸에서 고치는 중이면 브라우저 기본 되돌리기
      if (a && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && a.type === 'text')) && a.value) return;
      e.preventDefault();
      if (k === 'y' || e.shiftKey) redo(); else undo();
    });
    $('#btn-panel').addEventListener('click', () => {
      const open = !document.body.classList.contains('panel-open');
      document.body.classList.toggle('panel-open', open);
      if (open && panelDirty) { buildEditor(); panelDirty = false; }
      try { localStorage.setItem(STORE_KEY + '-panel', open ? '1' : '0'); } catch (e) {}
      fitPreview();
    });
    try { if (localStorage.getItem(STORE_KEY + '-panel') === '1') document.body.classList.add('panel-open'); } catch (e) {}
    const td = $('#tb-date'), tc = $('#tb-color');
    td.value = S.date || ''; tc.value = S.color || '';
    td.addEventListener('change', () => {
      S.date = td.value; buildEditor(); changed();
      const b = $('#missa-banner');
      b.innerHTML = ''; b.append(fmtDate(S.date).full + ' 미사 내용을 굿뉴스 매일미사에서 가져올까요?', h('button', { type: 'button', onclick: openMissa }, '불러오기'));
      b.hidden = false;
    });
    $('#btn-missa').addEventListener('click', openMissa);
    $('#btn-songs').addEventListener('click', () => { $('#songs-text').value = ''; $('#songs-sum').textContent = ''; $('#songs-dlg').showModal(); $('#songs-text').focus(); });
    $('#songs-text').addEventListener('input', () => { $('#songs-sum').textContent = songSummary(parseSongs($('#songs-text').value)); });
    $('#songs-apply').addEventListener('click', () => applySongs(parseSongs($('#songs-text').value)));
    $('#missa-text').addEventListener('input', () => { $('#missa-sum').textContent = summarize(Missa.parse($('#missa-text').value)); });
    $('#missa-apply').addEventListener('click', e => {
      const R = Missa.parse($('#missa-text').value);
      if (!R.reading1 && !R.gospel && !R.verses) { e.preventDefault(); $('#missa-sum').textContent = summarize(R); return; }
      applyMissa(R); $('#missa-banner').hidden = true;
    });
    tc.addEventListener('change', () => { S.color = tc.value; buildEditor(); changed(); });
    document.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => {
      document.body.dataset.tab = b.dataset.tab;
      document.querySelectorAll('.tabs button').forEach(x => x.classList.toggle('on', x === b));
      if (b.dataset.tab === 'preview') fitPreview();
    }));
    window.addEventListener('resize', fitPreview);
    let lastPage = null;
    $('#editor').addEventListener('focusin', e => {
      const c = e.target.closest('[data-page]'); if (!c) return;
      const pg = c.dataset.page;
      if (pg === lastPage) return; lastPage = pg;
      const el = document.getElementById(pg), pane = $('#preview');
      if (el && pane.scrollHeight > pane.clientHeight) pane.scrollTo({ top: el.offsetTop * (parseFloat($('#pages').style.zoom) || 1) - 8, behavior: 'smooth' });
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(renderPages);
  }
  window.__app = { autoPsalmA, autoPsalmB, autoAlleluia, get state() { return S; }, renderPages };
  document.addEventListener('DOMContentLoaded', init);
})();
