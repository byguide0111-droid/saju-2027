/*!
 * SajuEngine — 2027 정미년(丁未年) 연애·재회 / 신년운세 분석 엔진
 * - 사주 원국(연·월·일·시주)은 manseryeok(MIT, KASI 절기·음양력 데이터)로 계산
 * - 오행 분포, 일간 강약, 십신, 2027 세운 합·충·형·파·해, 12개월 월운 점수는 이 파일에서 계산
 * - 브라우저·Node 양쪽에서 동작 (UMD)
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./vendor/manseryeok.bundle.js'));
  } else {
    root.SajuEngine = factory(root.Manseryeok);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (M) {
  'use strict';

  var STEMS = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
  var STEMS_H = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var BRANCHES = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  var BRANCHES_H = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var STEM_EL = ['목', '목', '화', '화', '토', '토', '금', '금', '수', '수'];
  var BRANCH_EL = ['수', '토', '목', '목', '토', '화', '화', '토', '금', '금', '토', '수'];
  var BRANCH_MAIN_STEM = { '자': '계', '축': '기', '인': '갑', '묘': '을', '진': '무', '사': '병', '오': '정', '미': '기', '신': '경', '유': '신', '술': '무', '해': '임' };
  var EL_ORDER = ['목', '화', '토', '금', '수'];
  var EL_HANJA = { '목': '木', '화': '火', '토': '土', '금': '金', '수': '水' };
  var EL_GENERATES = { '목': '화', '화': '토', '토': '금', '금': '수', '수': '목' };
  var EL_CONTROLS = { '목': '토', '토': '수', '수': '화', '화': '금', '금': '목' };
  var EL_NAME = { '목': '나무', '화': '불', '토': '흙', '금': '쇠', '수': '물' };
  var EL_COLOR_KEY = { '목': 'wood', '화': 'fire', '토': 'earth', '금': 'metal', '수': 'water' };

  var PILLAR_META = {
    year: { key: 'year', label: '연주', hanja: '年柱', meaning: '뿌리 · 초년 · 사회적 인연' },
    month: { key: 'month', label: '월주', hanja: '月柱', meaning: '청년 · 부모 · 일터' },
    day: { key: 'day', label: '일주', hanja: '日柱', meaning: '나 · 배우자궁' },
    hour: { key: 'hour', label: '시주', hanja: '時柱', meaning: '미래 · 비밀 · 자녀' }
  };

  var SHICHEN = [
    { idx: 0, label: '자시', range: '23:00–01:00' },
    { idx: 1, label: '축시', range: '01:00–03:00' },
    { idx: 2, label: '인시', range: '03:00–05:00' },
    { idx: 3, label: '묘시', range: '05:00–07:00' },
    { idx: 4, label: '진시', range: '07:00–09:00' },
    { idx: 5, label: '사시', range: '09:00–11:00' },
    { idx: 6, label: '오시', range: '11:00–13:00' },
    { idx: 7, label: '미시', range: '13:00–15:00' },
    { idx: 8, label: '신시', range: '15:00–17:00' },
    { idx: 9, label: '유시', range: '17:00–19:00' },
    { idx: 10, label: '술시', range: '19:00–21:00' },
    { idx: 11, label: '해시', range: '21:00–23:00' }
  ];

  // ---- 합·충·형·파·해 정의 (인덱스는 천간 0~9 / 지지 0~11) ----
  var STEM_HE = [[0, 5, '갑기합'], [1, 6, '을경합'], [2, 7, '병신합'], [3, 8, '정임합'], [4, 9, '무계합']];
  var STEM_CHONG = [[0, 6, '갑경충'], [1, 7, '을신충'], [2, 8, '병임충'], [3, 9, '정계충']];
  var BRANCH_HE = [[0, 1, '자축합'], [2, 11, '인해합'], [3, 10, '묘술합'], [4, 9, '진유합'], [5, 8, '사신합'], [6, 7, '오미합']];
  var BRANCH_CHONG = [[0, 6, '자오충'], [1, 7, '축미충'], [2, 8, '인신충'], [3, 9, '묘유충'], [4, 10, '진술충'], [5, 11, '사해충']];
  var BRANCH_XING = [[0, 3, '자묘형'], [1, 7, '축술미 삼형'], [1, 10, '축술미 삼형'], [7, 10, '축술미 삼형'], [2, 5, '인사신 삼형'], [2, 8, '인사신 삼형'], [5, 8, '인사신 삼형'], [4, 4, '진진형'], [6, 6, '오오형'], [9, 9, '유유형'], [11, 11, '해해형']];
  var BRANCH_PA = [[0, 9, '자유파'], [1, 4, '축진파'], [2, 11, '인해파'], [3, 6, '묘오파'], [5, 8, '사신파'], [7, 10, '술미파']];
  var BRANCH_HAI = [[0, 7, '자미'], [1, 6, '축오'], [2, 5, '인사'], [3, 4, '묘진'], [8, 11, '신해'], [9, 10, '유술']];
  var SANHAE = [
    { mem: [11, 3, 7], name: '해묘미 삼합', label: '삼합(木局)' },
    { mem: [2, 6, 10], name: '인오술 삼합', label: '삼합(火局)' },
    { mem: [8, 0, 4], name: '신자진 삼합', label: '삼합(水局)' },
    { mem: [5, 9, 1], name: '사유축 삼합', label: '삼합(金局)' }
  ];
  var BANGHAE = [
    { mem: [2, 3, 4], name: '인묘진 방합' },
    { mem: [5, 6, 7], name: '사오미 방합' },
    { mem: [8, 9, 10], name: '신유술 방합' },
    { mem: [11, 0, 1], name: '해자축 방합' }
  ];

  function mod(n, m) { return ((n % m) + m) % m; }
  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }
  function pairHit(list, a, b) {
    for (var i = 0; i < list.length; i++) {
      var it = list[i];
      if ((it[0] === a && it[1] === b) || (it[0] === b && it[1] === a)) return it;
    }
    return null;
  }
  function relationOf(dayEl, targetEl) {
    if (dayEl === targetEl) return '비겁';
    if (EL_GENERATES[dayEl] === targetEl) return '식상';
    if (EL_CONTROLS[dayEl] === targetEl) return '재성';
    if (EL_CONTROLS[targetEl] === dayEl) return '관성';
    return '인성';
  }
  function tenGod(dayStemIdx, targetStemIdx) {
    var rel = relationOf(STEM_EL[dayStemIdx], STEM_EL[targetStemIdx]);
    var same = (dayStemIdx % 2) === (targetStemIdx % 2);
    if (rel === '비겁') return same ? '비견' : '겁재';
    if (rel === '식상') return same ? '식신' : '상관';
    if (rel === '재성') return same ? '편재' : '정재';
    if (rel === '관성') return same ? '편관' : '정관';
    return same ? '편인' : '정인';
  }
  function tenGodGroup(tg) {
    if (tg === '비견' || tg === '겁재') return '비겁';
    if (tg === '식신' || tg === '상관') return '식상';
    if (tg === '편재' || tg === '정재') return '재성';
    if (tg === '편관' || tg === '정관') return '관성';
    return '인성';
  }
  function tenGodOfElement(dayEl, targetEl) { return relationOf(dayEl, targetEl); }

  // ---- 60갑자 유효성 (천간·지지 홀짝 일치) ----
  function isValidPillar(stemIdx, branchIdx) { return (stemIdx % 2) === (branchIdx % 2); }

  function makePillarObj(meta, stemIdx, branchIdx, dayStemIdx) {
    var mainStemChar = BRANCH_MAIN_STEM[BRANCHES[branchIdx]];
    var mainStemIdx = STEMS.indexOf(mainStemChar);
    return {
      key: meta.key, label: meta.label, hanjaLabel: meta.hanja, meaning: meta.meaning,
      stemIdx: stemIdx, branchIdx: branchIdx,
      stem: STEMS[stemIdx], branch: BRANCHES[branchIdx],
      stemHanja: STEMS_H[stemIdx], branchHanja: BRANCHES_H[branchIdx],
      stemEl: STEM_EL[stemIdx], branchEl: BRANCH_EL[branchIdx],
      stemYinYang: stemIdx % 2 === 0 ? '양' : '음',
      branchYinYang: branchIdx % 2 === 0 ? '양' : '음',
      mainStem: mainStemChar,
      tenGodStem: meta.key === 'day' ? '일간' : tenGod(dayStemIdx, stemIdx),
      tenGodBranch: tenGod(dayStemIdx, mainStemIdx),
      tenGodStemGroup: meta.key === 'day' ? '일간' : tenGodGroup(tenGod(dayStemIdx, stemIdx)),
      tenGodBranchGroup: tenGodGroup(tenGod(dayStemIdx, mainStemIdx))
    };
  }

  function getStemInteraction(a, b) {
    if (a === b) return { kind: 'stem', type: '복음', category: '천간 겹침', name: '천간 같은 글자', tone: 'neutral' };
    var he = pairHit(STEM_HE, a, b);
    if (he) return { kind: 'stem', type: '합', category: '천간합', name: he[2] + '(' + STEMS_H[he[0]] + STEMS_H[he[1]] + '合)', tone: 'good' };
    var ch = pairHit(STEM_CHONG, a, b);
    if (ch) return { kind: 'stem', type: '충', category: '천간충', name: ch[2] + '(' + STEMS_H[ch[0]] + STEMS_H[ch[1]] + '沖)', tone: 'change' };
    return null;
  }

  function getBranchInteraction(a, b) {
    if (a === b) return { kind: 'branch', type: '복음', category: '지지 겹침', name: '지지 같은 글자(복음)', tone: 'neutral' };
    var he = pairHit(BRANCH_HE, a, b);
    if (he) return { kind: 'branch', type: '합', category: '지지육합', name: he[2] + '(' + BRANCHES_H[he[0]] + BRANCHES_H[he[1]] + ' 六合)', tone: 'good' };
    var ch = pairHit(BRANCH_CHONG, a, b);
    if (ch) return { kind: 'branch', type: '충', category: '지지충', name: ch[2] + '(' + BRANCHES_H[ch[0]] + BRANCHES_H[ch[1]] + ' 沖)', tone: 'change' };
    var xg = pairHit(BRANCH_XING, a, b);
    if (xg) return { kind: 'branch', type: '형', category: '지지형', name: xg[2] + '(刑)', tone: 'caution' };
    var pa = pairHit(BRANCH_PA, a, b);
    if (pa) return { kind: 'branch', type: '파', category: '지지파', name: pa[2] + '(' + BRANCHES_H[pa[0]] + BRANCHES_H[pa[1]] + '破)', tone: 'caution' };
    var hai = pairHit(BRANCH_HAI, a, b);
    if (hai) return { kind: 'branch', type: '해', category: '지지해', name: hai[2] + '(' + BRANCHES_H[hai[0]] + BRANCHES_H[hai[1]] + '害)', tone: 'caution' };
    return null;
  }

  // 활성 간지(세운/월운) vs 원국 기둥들의 상호작용
  function interactionsWithNatal(activeStemIdx, activeBranchIdx, natalPillars, opts) {
    opts = opts || {};
    var out = [];
    natalPillars.forEach(function (p) {
      var si = getStemInteraction(activeStemIdx, p.stemIdx);
      if (si) {
        out.push({
          kind: 'stem', type: si.type, category: si.category, name: si.name, tone: si.tone,
          pillar: p.key, pillarLabel: p.label,
          natalChar: p.stem, activeChar: STEMS[activeStemIdx],
          activeIsStem: true, text: p.label + ' ' + p.stem + ' · ' + si.name
        });
      }
      var bi = getBranchInteraction(activeBranchIdx, p.branchIdx);
      if (bi) {
        out.push({
          kind: 'branch', type: bi.type, category: bi.category, name: bi.name, tone: bi.tone,
          pillar: p.key, pillarLabel: p.label,
          natalChar: p.branch, activeChar: BRANCHES[activeBranchIdx],
          activeIsStem: false, text: p.label + ' ' + p.branch + ' · ' + bi.name
        });
      }
    });
    if (opts.withSamhap) {
      var natalBranches = natalPillars.map(function (p) { return p.branchIdx; });
      SANHAE.forEach(function (grp) {
        if (grp.mem.indexOf(activeBranchIdx) >= 0) {
          var others = grp.mem.filter(function (x) { return x !== activeBranchIdx; });
          var present = others.filter(function (x) { return natalBranches.indexOf(x) >= 0; });
          if (present.length === others.length) {
            out.push({ kind: 'branch', type: '합', category: '지지삼합', name: grp.name + '(' + grp.label + ')', tone: 'good', pillar: 'all', pillarLabel: '원국', natalChar: others.map(function (x) { return BRANCHES[x]; }).join(''), activeChar: BRANCHES[activeBranchIdx], activeIsStem: false, text: '원국 ' + present.map(function (x) { return BRANCHES[x]; }).join('·') + ' · ' + grp.name + ' 완성' });
          } else if (present.length > 0) {
            out.push({ kind: 'branch', type: '합', category: '지지삼합', name: grp.name + ' 반합', tone: 'good', pillar: 'all', pillarLabel: '원국', natalChar: present.map(function (x) { return BRANCHES[x]; }).join(''), activeChar: BRANCHES[activeBranchIdx], activeIsStem: false, text: '원국 ' + present.map(function (x) { return BRANCHES[x]; }).join('·') + ' · ' + grp.name + ' 반합' });
          }
        }
      });
      BANGHAE.forEach(function (grp) {
        if (grp.mem.indexOf(activeBranchIdx) >= 0 && activeBranchIdx !== 6) { // 午는 六合과 겹치므로 방합 중복 생략
          var others2 = grp.mem.filter(function (x) { return x !== activeBranchIdx; });
          var present2 = others2.filter(function (x) { return natalBranches.indexOf(x) >= 0; });
          if (present2.length === others2.length) {
            out.push({ kind: 'branch', type: '합', category: '지지방합', name: grp.name + ' 완성', tone: 'good', pillar: 'all', pillarLabel: '원국', natalChar: present2.map(function (x) { return BRANCHES[x]; }).join(''), activeChar: BRANCHES[activeBranchIdx], activeIsStem: false, text: '원국 ' + present2.map(function (x) { return BRANCHES[x]; }).join('·') + ' · ' + grp.name + ' 완성' });
          } else if (present2.length > 0) {
            out.push({ kind: 'branch', type: '합', category: '지지방합', name: grp.name + ' 반합', tone: 'good', pillar: 'all', pillarLabel: '원국', natalChar: present2.map(function (x) { return BRANCHES[x]; }).join(''), activeChar: BRANCHES[activeBranchIdx], activeIsStem: false, text: '원국 ' + present2.map(function (x) { return BRANCHES[x]; }).join('·') + ' · ' + grp.name + ' 반합' });
          }
        }
      });
    }
    return out;
  }

  // ---- 오행 분포 & 일간 강약 ----
  function analyzeElements(pillars) {
    var counts = { '목': 0, '화': 0, '토': 0, '금': 0, '수': 0 };
    var chars = [];
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var p = pillars[k];
      if (!p) return;
      counts[p.stemEl] += 1;
      counts[p.branchEl] += 1;
      chars.push({ c: p.stem, el: p.stemEl, kind: 'stem', pillar: k });
      chars.push({ c: p.branch, el: p.branchEl, kind: 'branch', pillar: k });
    });
    var total = chars.length;
    var percents = {};
    EL_ORDER.forEach(function (el) { percents[el] = Math.round((counts[el] / total) * 100); });
    var sorted = EL_ORDER.slice().sort(function (a, b) { return counts[b] - counts[a] || EL_ORDER.indexOf(a) - EL_ORDER.indexOf(b); });
    var maxCount = counts[sorted[0]];
    var dominant = sorted.filter(function (el) { return counts[el] === maxCount; });
    var minCount = Math.min.apply(null, EL_ORDER.map(function (el) { return counts[el]; }));
    var lacking = EL_ORDER.filter(function (el) { return counts[el] === minCount; });
    return { counts: counts, percents: percents, total: total, chars: chars, dominant: dominant, lacking: lacking, dominantCount: maxCount, lackingCount: minCount };
  }

  function analyzeStrength(pillars, elements) {
    var day = pillars.day;
    var dayEl = day.stemEl;
    var score = 0;
    var detail = [];
    function add(label, el, weight) {
      var rel = relationOf(dayEl, el);
      var s = 0;
      if (rel === '비겁' || rel === '인성') s = 1.0;
      else if (rel === '식상') s = -0.6;
      else if (rel === '재성') s = -0.8;
      else s = -1.0;
      score += s * weight;
      detail.push({ label: label, el: el, rel: rel, score: +(s * weight).toFixed(2) });
    }
    ['year', 'month', 'hour'].forEach(function (k) {
      var p = pillars[k];
      if (!p) return;
      add(p.label + ' 천간 ' + p.stem, p.stemEl, 1.0);
    });
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var p = pillars[k];
      if (!p) return;
      add(p.label + ' 지지 ' + p.branch, p.branchEl, 1.0);
      if (k === 'month') add('월지 계절 가중치 ' + p.branch, p.branchEl, 1.0);
    });
    var label = score >= 1.5 ? '신강' : (score <= -1.5 ? '신약' : '중화');
    var pct = clamp(Math.round(50 + score * 9), 5, 95);
    // 십신별 세력 (참고용)
    var groups = { '비겁': 0, '인성': 0, '식상': 0, '재성': 0, '관성': 0 };
    elements.chars.forEach(function (ch) {
      if (ch.kind === 'stem' && ch.pillar === 'day') return;
      groups[relationOf(dayEl, ch.el)] += 1;
    });
    return { score: +score.toFixed(2), pct: pct, label: label, detail: detail, groups: groups };
  }

  function analyzeFavorable(pillars, elements, strength) {
    var dayEl = pillars.day.stemEl;
    function prevOf(map, target) { return Object.keys(map).filter(function (k) { return map[k] === target; })[0]; }
    var gen = prevOf(EL_GENERATES, dayEl); // 인성: 나를 생해주는 기운
    var out = EL_GENERATES[dayEl];         // 식상: 내가 생하는 기운
    var controlled = prevOf(EL_CONTROLS, dayEl); // 관성: 나를 제어하는 기운
    var byDay = EL_CONTROLS[dayEl];        // 재성: 내가 제어하는 기운
    var same = dayEl;
    var counts = elements.counts;
    var good, bad;
    function asc(arr) { return arr.slice().sort(function (a, b) { return counts[a] - counts[b] || EL_ORDER.indexOf(a) - EL_ORDER.indexOf(b); }); }
    function desc(arr) { return arr.slice().sort(function (a, b) { return counts[b] - counts[a] || EL_ORDER.indexOf(a) - EL_ORDER.indexOf(b); }); }
    if (strength.label === '신강') {
      var cand = asc([out, byDay, controlled]);
      good = [cand[0], cand[1]];
      bad = desc([gen, same]);
    } else if (strength.label === '신약') {
      good = asc([gen, same]);
      bad = desc([controlled, byDay]);
    } else {
      var all = asc(EL_ORDER);
      good = [all[0], all[1]];
      var top = desc(EL_ORDER)[0];
      bad = counts[top] >= Math.ceil(elements.total / 5) + 1 ? [top] : [];
    }
    // 중복 제거
    bad = bad.filter(function (el) { return good.indexOf(el) < 0; });
    return {
      good: good, bad: bad,
      relation: { '비겁': same, '인성': gen, '식상': out, '재성': byDay, '관성': controlled },
      names: { '비겁': EL_NAME[same], '인성': EL_NAME[gen], '식상': EL_NAME[out], '재성': EL_NAME[byDay], '관성': EL_NAME[controlled] }
    };
  }

  function kstParts(utcDate) {
    var d = new Date(utcDate.getTime() + 9 * 3600 * 1000);
    return { m: d.getUTCMonth() + 1, d: d.getUTCDate(), h: d.getUTCHours(), mi: d.getUTCMinutes() };
  }

  // ---- 월운(2027 1~12월) ----
  var MONTH_TERM_IDX = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22];

  function scoreMonth(monthInfo, ctx) {
    var r = ctx.report, track = r.input.track, gender = r.input.gender;
    var strength = r.strength.label, fav = r.favorable;
    var score = 50;
    var factors = [];

    // 오행 가점/감점
    if (fav.good.indexOf(monthInfo.stemEl) >= 0) { score += 7; factors.push({ label: '천간 ' + monthInfo.stem + '(' + monthInfo.stemEl + ') 보완', value: 7 }); }
    if (fav.bad.indexOf(monthInfo.stemEl) >= 0) { score -= 7; factors.push({ label: '천간 ' + monthInfo.stem + '(' + monthInfo.stemEl + ') 과다', value: -7 }); }
    if (fav.good.indexOf(monthInfo.branchEl) >= 0) { score += 7; factors.push({ label: '지지 ' + monthInfo.branch + '(' + monthInfo.branchEl + ') 보완', value: 7 }); }
    if (fav.bad.indexOf(monthInfo.branchEl) >= 0) { score -= 7; factors.push({ label: '지지 ' + monthInfo.branch + '(' + monthInfo.branchEl + ') 과다', value: -7 }); }

    // 월운 천간 십신
    var grp = tenGodGroup(monthInfo.tenGod);
    var tgAdj = 0;
    if (strength === '신강') tgAdj = { '식상': 5, '재성': 5, '관성': 4, '인성': -4, '비겁': -2 }[grp];
    else if (strength === '신약') tgAdj = { '인성': 5, '비겁': 3, '식상': 1, '재성': -4, '관성': -5 }[grp];
    else tgAdj = { '식상': 3, '재성': 3, '관성': 2, '인성': 1, '비겁': 0 }[grp];
    if (track === 'love') {
      if (gender === 'female' && grp === '관성') tgAdj += 4; // 여성: 관성=인연
      if (gender === 'male' && grp === '재성') tgAdj += 4;   // 남성: 재성=인연
      if (grp === '식상') tgAdj += 2;                         // 매력·표현
    }
    tgAdj = Math.round(tgAdj);
    if (tgAdj !== 0) { score += tgAdj; factors.push({ label: '월간 ' + monthInfo.stem + ' = ' + monthInfo.tenGod, value: tgAdj }); }

    // 상호작용
    monthInfo.interactions.forEach(function (ix) {
      var v = 0;
      if (ix.category === '천간합') v = track === 'love' ? 9 : 6;
      else if (ix.category === '지지육합') v = track === 'love' ? (ix.pillar === 'day' ? 15 : 12) : (ix.pillar === 'day' ? 10 : 8);
      else if (ix.category === '지지삼합' || ix.category === '지지방합') v = track === 'love' ? 10 : 7;
      else if (ix.category === '천간충') v = -5;
      else if (ix.category === '지지충') {
        if (track === 'love') v = ix.pillar === 'day' ? 7 : (ix.pillar === 'month' ? -3 : 0);
        else v = ix.pillar === 'day' ? -2 : (ix.pillar === 'month' ? -5 : -3);
      }
      else if (ix.category === '지지형') v = -8;
      else if (ix.category === '지지파') v = -5;
      else if (ix.category === '지지해') v = track === 'love' ? -5 : -4;
      else if (ix.type === '복음') v = track === 'love' ? 3 : 0;
      if (v !== 0) { score += v; factors.push({ label: ix.text, value: v }); }
    });

    score = clamp(Math.round(score), 0, 100);
    var grade;
    if (track === 'love') grade = score >= 77 ? 'gold' : (score >= 62 ? 'good' : (score >= 48 ? 'neutral' : (score >= 33 ? 'caution' : 'danger')));
    else grade = score >= 71 ? 'gold' : (score >= 58 ? 'good' : (score >= 44 ? 'neutral' : (score >= 32 ? 'caution' : 'danger')));
    return { score: score, factors: factors, grade: grade };
  }

  function buildMonths(report) {
    var months = [];
    var pillars = report.pillarList;
    for (var m = 1; m <= 12; m++) {
      // 15일 정오 기준 → 그 달의 절입(節) 이후 월운
      var calc = M.calculateFourPillars({ year: 2027, month: m, day: 15, hour: 12, minute: 0 });
      var stemIdx = STEMS.indexOf(calc.month.heavenlyStem);
      var branchIdx = BRANCHES.indexOf(calc.month.earthlyBranch);
      var startTerm = M.getSolarTerm(2027, MONTH_TERM_IDX[m - 1]);
      var endTerm = m < 12 ? M.getSolarTerm(2027, MONTH_TERM_IDX[m]) : M.getSolarTerm(2028, 0);
      var sp = kstParts(startTerm.date);
      var ep = kstParts(endTerm.date);
      var dayStemIdx = report.pillars.day.stemIdx;
      var tg = tenGod(dayStemIdx, stemIdx);
      var info = {
        month: m,
        pillar: { stem: STEMS[stemIdx], branch: BRANCHES[branchIdx], stemHanja: STEMS_H[stemIdx], branchHanja: BRANCHES_H[branchIdx], stemIdx: stemIdx, branchIdx: branchIdx, stemEl: STEM_EL[stemIdx], branchEl: BRANCH_EL[branchIdx] },
        stem: STEMS[stemIdx], branch: BRANCHES[branchIdx], stemHanja: STEMS_H[stemIdx], branchHanja: BRANCHES_H[branchIdx], stemEl: STEM_EL[stemIdx], branchEl: BRANCH_EL[branchIdx],
        tenGod: tg, tenGodGroup: tenGodGroup(tg),
        term: { startName: startTerm.name, endName: endTerm.name, start: sp, end: ep, rangeLabel: sp.m + '.' + sp.d + ' – ' + ep.m + '.' + ep.d },
        interactions: interactionsWithNatal(stemIdx, branchIdx, pillars, { withSamhap: false })
      };
      var s = scoreMonth(info, { report: report, month: m });
      info.score = s.score; info.grade = s.grade; info.factors = s.factors;
      months.push(info);
    }
    return months;
  }

  function build2027Saeun() {
    return { year: 2027, ganji: '정미', ganjiHanja: '丁未', stemIdx: 3, branchIdx: 7, stem: '정', branch: '미', stemHanja: '丁', branchHanja: '未', stemEl: '화', branchEl: '토' };
  }

  function validateInput(input) {
    if (!input || typeof input !== 'object') throw new Error('입력 정보가 올바르지 않습니다.');
    var track = input.track === 'fortune' ? 'fortune' : 'love';
    var calendar = input.calendar === 'lunar' ? 'lunar' : 'solar';
    var year = Number(input.year), month = Number(input.month), day = Number(input.day);
    if (!Number.isInteger(year) || year < 1900 || year > 2100) throw new Error('출생 연도는 1900년~2100년 사이로 선택해 주세요.');
    if (!Number.isInteger(month) || month < 1 || month > 12) throw new Error('출생 월을 선택해 주세요.');
    if (!Number.isInteger(day) || day < 1 || day > 31) throw new Error('출생 일을 선택해 주세요.');
    var hour = input.hour === undefined || input.hour === null ? -1 : Number(input.hour);
    if (!(hour === -1 || (Number.isInteger(hour) && hour >= 0 && hour <= 11))) throw new Error('태어난 시간을 다시 선택해 주세요.');
    var gender = input.gender === 'male' ? 'male' : 'female';
    var loveStatus = ['crush', 'sseom', 'dating', 'reunion'].indexOf(input.loveStatus) >= 0 ? input.loveStatus : 'sseom';
    var partnerType = ['unknown', 'cool', 'warm', 'leading', 'pride'].indexOf(input.partnerType) >= 0 ? input.partnerType : 'unknown';
    return { track: track, calendar: calendar, leap: !!input.leap, year: year, month: month, day: day, hour: hour, gender: gender, loveStatus: loveStatus, partnerType: partnerType };
  }

  function buildReport(rawInput) {
    var input = validateInput(rawInput);
    var solar, lunarInfo = null;
    if (input.calendar === 'lunar') {
      try {
        solar = M.lunarToSolar(input.year, input.month, input.day, input.leap);
      } catch (e) {
        throw new Error('해당 음력 날짜는 존재하지 않습니다. 윤달 여부와 날짜를 확인해 주세요.');
      }
      if (solar.year < 1900 || solar.year > 2100) throw new Error('음력 1900년~2100년 사이만 계산할 수 있습니다.');
    } else {
      if (!M.isValidSolarDate(input.year, input.month, input.day)) throw new Error('달력에 없는 날짜입니다. 생년월일을 다시 확인해 주세요.');
      solar = { year: input.year, month: input.month, day: input.day };
    }
    try { lunarInfo = M.solarToLunar(solar.year, solar.month, solar.day); } catch (e) { lunarInfo = null; }

    var hourKnown = input.hour >= 0;
    var repHour = hourKnown ? input.hour * 2 : 12; // 12시진의 대표 시각(정오) — 모름일 땐 시주 폐기
    var calc;
    try {
      calc = M.calculateFourPillars({ year: solar.year, month: solar.month, day: solar.day, hour: repHour, minute: 0, dayBoundary: 'midnight' });
    } catch (e) {
      throw new Error('만세력 계산 중 문제가 생겼습니다: ' + (e && e.message ? e.message : '입력을 확인해 주세요.'));
    }
    var dayStemIdx = STEMS.indexOf(calc.day.heavenlyStem);
    var pillars = {
      year: makePillarObj(PILLAR_META.year, STEMS.indexOf(calc.year.heavenlyStem), BRANCHES.indexOf(calc.year.earthlyBranch), dayStemIdx),
      month: makePillarObj(PILLAR_META.month, STEMS.indexOf(calc.month.heavenlyStem), BRANCHES.indexOf(calc.month.earthlyBranch), dayStemIdx),
      day: makePillarObj(PILLAR_META.day, dayStemIdx, BRANCHES.indexOf(calc.day.earthlyBranch), dayStemIdx),
      hour: hourKnown ? makePillarObj(PILLAR_META.hour, STEMS.indexOf(calc.hour.heavenlyStem), BRANCHES.indexOf(calc.hour.earthlyBranch), dayStemIdx) : null
    };
    var pillarList = [pillars.year, pillars.month, pillars.day];
    if (pillars.hour) pillarList.push(pillars.hour);

    var elements = analyzeElements(pillars);
    var strength = analyzeStrength(pillars, elements);
    var favorable = analyzeFavorable(pillars, elements, strength);
    var saeun = build2027Saeun();
    saeun.tenGod = tenGod(dayStemIdx, saeun.stemIdx);
    saeun.tenGodGroup = tenGodGroup(saeun.tenGod);
    var saeunInteractions = interactionsWithNatal(saeun.stemIdx, saeun.branchIdx, pillarList, { withSamhap: true });

    // 2027년 절기(절입) 요약 — 근거 표 하단에 표기
    var terms2027 = M.getSolarTermsOfYear(2027).filter(function (t, i) { return i % 2 === 0; }).map(function (t) {
      var k = kstParts(t.date);
      return { name: t.name, month: k.m, day: k.d, hour: k.h, minute: k.mi };
    });

    var report = {
      input: input,
      solar: { year: solar.year, month: solar.month, day: solar.day },
      lunar: lunarInfo ? { year: lunarInfo.year, month: lunarInfo.month, day: lunarInfo.day, isLeapMonth: !!lunarInfo.isLeapMonth } : null,
      hourKnown: hourKnown,
      solarText: solar.year + '.' + ('0' + solar.month).slice(-2) + '.' + ('0' + solar.day).slice(-2),
      genderLabel: input.gender === 'male' ? '남성' : '여성',
      hourLabel: hourKnown ? (SHICHEN[input.hour].label + ' (' + SHICHEN[input.hour].range + ')') : '시간 모름',
      pillars: pillars,
      pillarList: pillarList,
      dayMaster: { stem: pillars.day.stem, stemHanja: pillars.day.stemHanja, stemIdx: pillars.day.stemIdx, element: pillars.day.stemEl, elementName: EL_NAME[pillars.day.stemEl], elementHanja: EL_HANJA[pillars.day.stemEl], yinYang: pillars.day.stemYinYang },
      elements: elements,
      strength: strength,
      favorable: favorable,
      saeun: saeun,
      saeunInteractions: saeunInteractions,
      terms2027: terms2027
    };
    report.months = buildMonths(report);
    var ranked = report.months.slice().sort(function (a, b) { return b.score - a.score || a.month - b.month; });
    report.summary = {
      bestMonths: ranked.slice(0, 3).map(function (x) { return x.month; }),
      worstMonth: ranked[ranked.length - 1].month,
      goldMonths: report.months.filter(function (x) { return x.grade === 'gold'; }).map(function (x) { return x.month; }),
      goodMonths: report.months.filter(function (x) { return x.grade === 'good'; }).map(function (x) { return x.month; }),
      cautionMonths: report.months.filter(function (x) { return x.grade === 'caution' || x.grade === 'danger'; }).map(function (x) { return x.month; }),
      dangerMonths: report.months.filter(function (x) { return x.grade === 'danger'; }).map(function (x) { return x.month; })
    };
    return report;
  }

  return {
    VERSION: '1.0.0',
    STEMS: STEMS, STEMS_H: STEMS_H, BRANCHES: BRANCHES, BRANCHES_H: BRANCHES_H,
    STEM_EL: STEM_EL, BRANCH_EL: BRANCH_EL, EL_ORDER: EL_ORDER, EL_HANJA: EL_HANJA, EL_NAME: EL_NAME, EL_COLOR_KEY: EL_COLOR_KEY,
    SHICHEN: SHICHEN, PILLAR_META: PILLAR_META,
    tenGod: tenGod, tenGodGroup: tenGodGroup, relationOf: relationOf, tenGodOfElement: tenGodOfElement,
    isValidPillar: isValidPillar,
    interactionsWithNatal: interactionsWithNatal,
    buildReport: buildReport
  };
});
