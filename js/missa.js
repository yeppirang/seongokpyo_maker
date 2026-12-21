/* 굿뉴스 매일미사 페이지에서 복사한 글을 읽어 선곡표 항목으로 나누기 */
(function () {
  'use strict';
  const URL_OF = date => `https://maria.catholic.or.kr/mi_pr/missa/missa.asp?menu=missa&gomonth=${date}&missatype=DAY`;
  const HEADS = ['오늘 전례', '입당송', '본기도', '제1독서', '화답송', '제2독서', '복음 환호송', '복음', '보편 지향 기도',
    '예물기도', '감사송', '영성체송', '영성체 후 묵상', '영성체 후 기도', '오늘의 묵상', '말씀의 초대', '본문'];
  // 예언서는 '서'를 떼고 씀 (이사야서 → 이사야)
  const DROP_SEO = ['이사야서', '예레미야서', '에제키엘서', '다니엘서', '호세아서', '요엘서', '아모스서', '오바드야서', '요나서', '미카서',
    '나훔서', '하바쿡서', '스바니야서', '하까이서', '즈카르야서', '말라키서', '바룩서'];

  function sections(lines) {
    const out = {};
    let cur = null;
    lines.forEach(l => {
      const h = HEADS.find(x => l === x);
      // 같은 제목이 다시 나오면(성탄처럼 미사가 여러 개인 날) 첫 번째 것만 사용
      if (h) { cur = out[h] ? '__skip' : h; if (cur !== '__skip') out[h] = []; return; }
      if (cur && cur !== '__skip') out[cur].push(l);
    });
    return out;
  }
  // 첫 번째 본(<또는> 앞)만
  function firstAlt(arr) {
    const i = arr.findIndex(l => /^<\s*또는/.test(l));
    return i < 0 ? arr : arr.slice(0, i);
  }
  function readingRef(arr) {
    const l = (arr || []).find(x => x.startsWith('▥'));
    if (!l) return '';
    const m = l.match(/^▥\s*(.+?)\s*말씀입니다\.?\s*(.*)$/);
    if (!m) return l.replace(/^▥\s*/, '');
    let book = m[1].replace(/의$/, '').replace(/^사도\s+\S+의\s+/, '').trim();
    if (DROP_SEO.includes(book)) book = book.replace(/서$/, '');
    return (book + ' ' + m[2]).trim();
  }
  // 문장부호(없으면 띄어쓰기) 중 가운데에 가장 가까운 곳에서 둘로 나눔
  // 앞소절(낭송 마디 둘)이 더 길어지게 58% 지점 근처를 기준으로: 문장 끝(. ! ?) → 쉼표 → 띄어쓰기 순
  function splitHalf(t, target) {
    t = t.trim();
    const mid = t.length * (target || 0.58);
    const near = re => { let best = -1, m; while ((m = re.exec(t))) { const p = m.index + 1; if (p < t.length * 0.25 || p > t.length * 0.85) continue; if (best < 0 || Math.abs(p - mid) < Math.abs(best - mid)) best = p; } return best; };
    let best = near(/[.!?]\s+/g);
    if (best < 0) best = near(/[,;:]\s+/g);
    // 문장부호가 없으면 연결 어미(…고, …며, …니 등) 뒤 띄어쓰기에서
    if (best < 0) { best = near(/(?:고|며|니|서|면|여|나|데|도)\s+/g); if (best >= 0) best += 0; }
    if (best < 0) {
      const sp = [...t.matchAll(/\s+/g)].map(x => x.index);
      if (sp.length) { const s2 = sp.reduce((b, i) => Math.abs(i - mid) < Math.abs(b - mid) ? i : b, sp[0]); if (best < 0 || Math.abs(s2 - mid) < Math.abs(best - mid)) best = s2; }
    }
    if (best < 0) return [t, ''];
    return [t.slice(0, best).trim(), t.slice(best).trim()];
  }
  const stripMarks = s => s.replace(/^[○◎]\s*/, '').replace(/\s*◎\s*$/, '').trim();

  function parse(text) {
    const lines = String(text || '').split(/\r?\n/).map(l => l.replace(/\u00a0/g, ' ').trim()).filter(Boolean);
    const R = {};
    const all = lines.join('\n');
    const dm = all.match(/(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일/);
    if (dm) R.date = `${dm[1]}-${String(dm[2]).padStart(2, '0')}-${String(dm[3]).padStart(2, '0')}`;
    // 본문 제목줄은 [(백) …] 형태 (옆 달력 목록의 '(자)대림…'과 구분)
    const fl = lines.find(l => /^\[\s*\((백|녹|자|홍|장미)\)/.test(l)) || lines.find(l => /^\((백|녹|자|홍|장미)\)/.test(l));
    if (fl) {
      const m = fl.replace(/^\[|\]$/g, '').match(/^\s*\((백|녹|자|홍|장미)\)\s*(.+)$/);
      if (m) { R.color = m[1]; R.liturgy = m[2].trim(); R.feast = m[2].replace(/\s*\([^)]*\)\s*$/, '').trim(); }
    }
    const S = sections(lines);
    if (S['제1독서']) R.reading1 = readingRef(firstAlt(S['제1독서']));
    R.reading2 = S['제2독서'] ? readingRef(firstAlt(S['제2독서'])) : '';

    // 화답송
    if (S['화답송']) {
      const a = firstAlt(S['화답송']);
      const refL = a.find(l => /^시편|^\S+\s*\d/.test(l) && !/^[○◎]/.test(l));
      if (refL) R.psalmRef = refL.replace(/\s*\(◎[^)]*\)\s*$/, '').trim();
      const rl = a.find(l => l.startsWith('◎'));
      if (rl) R.refrainText = stripMarks(rl);
      const verses = [];
      let cur = null;
      a.forEach(l => {
        if (l.startsWith('○')) { if (cur) verses.push(cur); cur = stripMarks(l); }
        else if (cur != null && !l.startsWith('◎') && l !== refL) cur += ' ' + stripMarks(l);
        if (cur != null && /◎\s*$/.test(l)) { verses.push(cur); cur = null; }
      });
      if (cur) verses.push(cur);
      R.verses = verses.map(v => splitHalf(v));
    }
    // 복음 환호송
    if (S['복음 환호송']) {
      const a = firstAlt(S['복음 환호송']);
      const v = a.filter(l => l.startsWith('○')).map(stripMarks).join(' ');
      if (v) R.alleluia = splitHalf(v, 0.5);
    }
    // 복음
    if (S['복음']) {
      const a = firstAlt(S['복음']);
      const i = a.findIndex(l => l.startsWith('✠'));
      if (i >= 0) {
        const m = a[i].match(/^✠\s*(\S+?)(?:가|이)\s*전한\s*거룩한\s*복음입니다\.?\s*(.*)$/);
        if (m) R.gospelRef = (m[1] + ' ' + m[2]).trim();
        const body = [];
        for (let k = i + 1; k < a.length; k++) {
          if (/^주님의 말씀입니다/.test(a[k]) || /^◎/.test(a[k])) break;
          body.push(a[k]);
        }
        R.gospel = body.join(' ').replace(/\s+/g, ' ').trim();
      }
    }
    // 영성체송
    if (S['영성체송']) {
      const a = firstAlt(S['영성체송']).filter(l => !/^<.*>$/.test(l));
      if (a.length) {
        if (/\d+,\d|참조/.test(a[0]) && a[0].length < 40) { R.commRef = a[0]; R.commText = a.slice(1).join(' ').replace(/^◎\s*/, ''); }
        else R.commText = a.join(' ').replace(/^◎\s*/, '');
      }
    }
    return R;
  }

  window.Missa = { parse, splitHalf, URL_OF };
})();
