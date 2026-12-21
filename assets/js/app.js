/*!
 * app.js — 2027 연애·재회 & 신년운세 2트랙 웹앱 UI
 * - 잠금 상태에서는 실제 유료 텍스트를 DOM에 넣지 않고, 구조화된 블러 프리뷰(스켈레톤)만 렌더
 * - 해제 순간(또는 이미 해제된 트랙 재렌더 시)에 실제 리포트 HTML을 주입
 */
(function () {
  'use strict';
  var C = window.SajuContent;
  var E = window.SajuEngine;

  var state = {
    track: 'love',
    calendar: 'solar',
    leap: false,
    year: 1998,
    month: 3,
    day: 21,
    hour: -1,
    gender: 'female',
    loveStatus: null,
    partnerType: 'unknown',
    report: null,
    unlocked: { love: false, fortune: false },
    pending: { love: null, fortune: null },
    totals: { love: null, fortune: null },
    view: 'input'
  };

  var $ = function (sel, el) { return (el || document).querySelector(sel); };
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function elClass(el) { return 'el-' + (E.EL_COLOR_KEY[el] || 'earth'); }
  function pad2(n) { return ('0' + n).slice(-2); }
  function fmtNum(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  // ------------------------------------------------------------
  // 토스트 / 클립보드
  // ------------------------------------------------------------
  var toastTimer = null;
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2400);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return fallbackCopy(text); });
    }
    return Promise.resolve(fallbackCopy(text));
  }
  function fallbackCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
      return true;
    } catch (e) { return false; }
  }

  // ------------------------------------------------------------
  // 입력 폼
  // ------------------------------------------------------------
  function daysInMonth(year, month, calendar) {
    if (calendar === 'lunar') return 30; // 음력은 29·30일 — 존재 여부는 제출 시 엔진이 검증
    return new Date(year, month, 0).getDate();
  }

  function populateSelects() {
    var ySel = $('#f-year'), mSel = $('#f-month'), dSel = $('#f-day'), hSel = $('#f-hour');
    var yHtml = '';
    for (var y = 1900; y <= 2020; y++) yHtml += '<option value="' + y + '">' + y + '년</option>';
    ySel.innerHTML = yHtml;
    var mHtml = '';
    for (var m = 1; m <= 12; m++) mHtml += '<option value="' + m + '">' + m + '월</option>';
    mSel.innerHTML = mHtml;
    hSel.innerHTML = '<option value="-1">시간 모름 (시주 제외)</option>' + E.SHICHEN.map(function (s) {
      return '<option value="' + s.idx + '">' + s.label + ' (' + s.range + ')</option>';
    }).join('');
    ySel.value = String(state.year);
    mSel.value = String(state.month);
    refreshDays();
    hSel.value = String(state.hour);
  }
  function refreshDays() {
    var dSel = $('#f-day');
    var max = daysInMonth(state.year, state.month, state.calendar);
    var cur = Math.min(state.day, max);
    var html = '';
    for (var d = 1; d <= max; d++) html += '<option value="' + d + '">' + d + '일</option>';
    dSel.innerHTML = html;
    dSel.value = String(cur);
    state.day = cur;
  }

  function setTrack(track) {
    state.track = track;
    document.body.dataset.track = track;
    $$('[data-track-btn]').forEach(function (b) {
      var on = b.getAttribute('data-track-btn') === track;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    var hero = $('#hero-copy');
    if (hero) hero.dataset.track = track;
    $$('.love-only').forEach(function (el) { el.hidden = (track !== 'love'); });
    var submit = $('#btn-submit');
    if (submit) submit.textContent = track === 'love' ? '2027 연애·재회 판정 보기' : '2027 신년운세 보기';
    // 결과 화면에서 트랙을 바꾸면 같은 사주로 다른 트랙 리포트를 즉시 생성
    if (state.view === 'result' && state.report && state.report.input.track !== track) {
      var input = Object.assign({}, state.report.input, { track: track });
      if (track === 'love' && !input.loveStatus) input.loveStatus = 'sseom';
      try {
        state.report = C.build(input);
        renderResult(state.report);
        window.scrollTo({ top: 0, behavior: 'auto' });
      } catch (e) { toast('리포트를 다시 계산하지 못했어요.'); }
    }
  }

  function bindForm() {
    $('#f-year').addEventListener('change', function (e) { state.year = Number(e.target.value); refreshDays(); });
    $('#f-month').addEventListener('change', function (e) { state.month = Number(e.target.value); refreshDays(); });
    $('#f-day').addEventListener('change', function (e) { state.day = Number(e.target.value); });
    $('#f-hour').addEventListener('change', function (e) { state.hour = Number(e.target.value); });
    $$('.seg-cal button').forEach(function (b) {
      b.addEventListener('click', function () {
        state.calendar = b.getAttribute('data-cal');
        $$('.seg-cal button').forEach(function (x) { x.classList.toggle('active', x === b); });
        $('#leap-wrap').hidden = (state.calendar !== 'lunar');
        refreshDays();
      });
    });
    $('#f-leap').addEventListener('change', function (e) { state.leap = !!e.target.checked; });
    $$('.seg-gender button').forEach(function (b) {
      b.addEventListener('click', function () {
        state.gender = b.getAttribute('data-gender');
        $$('.seg-gender button').forEach(function (x) { x.classList.toggle('active', x === b); });
      });
    });
    $$('#chips-status button').forEach(function (b) {
      b.addEventListener('click', function () {
        state.loveStatus = b.getAttribute('data-status');
        $$('#chips-status button').forEach(function (x) { x.classList.toggle('active', x === b); });
      });
    });
    $$('#chips-partner button').forEach(function (b) {
      b.addEventListener('click', function () {
        state.partnerType = b.getAttribute('data-partner');
        $$('#chips-partner button').forEach(function (x) { x.classList.toggle('active', x === b); });
      });
    });
    $('#birth-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var errEl = $('#form-error');
      errEl.hidden = true;
      if (state.track === 'love' && !state.loveStatus) {
        errEl.textContent = '현재 상태(짝사랑·썸·연애중·재회희망)를 하나 골라 주세요.';
        errEl.hidden = false;
        $('#field-status').scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      var input = {
        track: state.track, calendar: state.calendar, leap: state.leap,
        year: state.year, month: state.month, day: state.day, hour: state.hour, gender: state.gender,
        loveStatus: state.loveStatus || 'sseom', partnerType: state.partnerType || 'unknown'
      };
      try {
        var report = C.build(input);
        state.report = report;
        state.unlocked = { love: false, fortune: false };
        state.pending = { love: null, fortune: null };
        state.totals = { love: null, fortune: null };
        state.view = 'result';
        renderResult(report);
        window.scrollTo({ top: 0, behavior: 'auto' });
      } catch (e) {
        errEl.textContent = e && e.message ? e.message : '입력값을 다시 확인해 주세요.';
        errEl.hidden = false;
      }
    });
  }

  function goInput() {
    state.view = 'input';
    $('#screen-input').hidden = false;
    $('#screen-result').hidden = true;
    $('#sticky-cta').hidden = true;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  // ------------------------------------------------------------
  // 결과 렌더링 — 공통 (명식표)
  // ------------------------------------------------------------
  function birthSummary(report) {
    var inp = report.input;
    var cal = inp.calendar === 'lunar'
      ? '음력 ' + inp.year + '.' + pad2(inp.month) + '.' + pad2(inp.day) + (inp.leap ? ' (윤달)' : '') + ' → 양력 ' + report.solarText
      : '양력 ' + report.solarText;
    return cal + ' · ' + report.hourLabel + ' · ' + report.genderLabel;
  }

  function pillarColumns(report) {
    var keys = ['year', 'month', 'day', 'hour'];
    var labels = { year: '연주', month: '월주', day: '일주', hour: '시주' };
    var subs = { year: '초년·뿌리', month: '청년·일터', day: '나·배우자궁', hour: '미래·자녀' };
    return keys.map(function (k) {
      var p = report.pillars[k];
      if (!p) {
        return '<div class="pillar is-empty">' +
          '<div class="p-label">' + labels[k] + '</div>' +
          '<div class="p-sub">' + subs[k] + '</div>' +
          '<div class="p-char unknown"><span class="hanja">?</span></div>' +
          '<div class="p-char unknown"><span class="hanja">?</span></div>' +
          '<div class="p-state">시간 모름</div>' +
          '</div>';
      }
      var isDay = k === 'day';
      return '<div class="pillar' + (isDay ? ' is-day' : '') + '">' +
        '<div class="p-label">' + p.label + '</div>' +
        '<div class="p-sub">' + subs[k] + '</div>' +
        '<div class="p-ten">' + esc(p.tenGodStem) + '</div>' +
        '<div class="p-char"><span class="hanja">' + p.stemHanja + '</span><span class="ko">' + p.stem + '</span><i class="el-dot ' + elClass(p.stemEl) + '" title="' + p.stemEl + '"></i></div>' +
        '<div class="p-char"><span class="hanja">' + p.branchHanja + '</span><span class="ko">' + p.branch + '</span><i class="el-dot ' + elClass(p.branchEl) + '" title="' + p.branchEl + '"></i></div>' +
        '<div class="p-ten branch">' + esc(p.tenGodBranch) + '</div>' +
        '</div>';
    }).join('');
  }

  function elementBars(report) {
    var els = report.elements;
    return E.EL_ORDER.map(function (el) {
      var cnt = els.counts[el];
      var pct = els.percents[el];
      var width = Math.max(cnt > 0 ? 6 : 0, pct);
      return '<div class="el-row">' +
        '<span class="el-name"><i class="el-dot ' + elClass(el) + '"></i>' + el + '</span>' +
        '<div class="el-track"><i class="el-fill ' + elClass(el) + '" style="width:' + (cnt === 0 ? 0 : width) + '%"></i></div>' +
        '<span class="el-val">' + cnt + '</span>' +
        '</div>';
    }).join('');
  }

  function chartCard(report) {
    var d = report.dayMaster;
    var els = report.elements;
    var dom = els.dominant.join('·');
    var lack = els.lacking.join('·');
    var good = report.favorable.good.join('·');
    var goodNames = report.favorable.good.map(function (e) { return E.EL_NAME[e]; }).join('·');
    return '<section class="card chart-card">' +
      '<div class="card-head"><span class="card-label">사주 명식표</span><span class="card-sub">四柱 · ' + (report.hourKnown ? '8글자' : '6글자(시주 제외)') + '</span></div>' +
      '<div class="pillars">' + pillarColumns(report) + '</div>' +
      '<div class="chart-summary">' +
        '<div class="cs-item"><span>일간(나)</span><b>' + d.stemHanja + ' ' + d.stem + ' <em>' + d.element + '</em></b></div>' +
        '<div class="cs-item"><span>일간 강약</span><b>' + report.strength.label + ' <em>' + report.strength.pct + '%</em></b></div>' +
        '<div class="cs-item"><span>보완 오행</span><b>' + good + ' <em>' + goodNames + '</em></b></div>' +
      '</div>' +
      '<div class="elements">' + elementBars(report) + '</div>' +
      '<div class="el-notes">가장 강한 기운 <b>' + dom + '</b> · 부족한 기운 <b>' + lack + '</b>' +
      (report.favorable.bad.length ? ' · 과한 기운 <b>' + report.favorable.bad.join('·') + '</b>' : '') + '</div>' +
      '</section>';
  }

  // ------------------------------------------------------------
  // 실제 유료 리포트 HTML (해제 시에만 DOM에 주입)
  // ------------------------------------------------------------
  function loveCalendarRow(g) {
    return '<li class="cal-row grade-' + g.grade + '">' +
      '<div class="cal-month"><b>' + g.month + '</b><span>월</span></div>' +
      '<div class="cal-main">' +
        '<div class="cal-top"><span class="g-badge g-' + g.grade + '">' + g.symbol + ' ' + g.gradeLabel + '</span>' +
        '<span class="cal-ganji">' + g.stemHanja + g.branchHanja + ' ' + g.stem + g.branch + '월 · ' + esc(g.range) + '</span></div>' +
        '<p class="cal-line">' + esc(g.line) + '</p>' +
        '<p class="cal-flow">' + esc(g.flow) + '</p>' +
        '<div class="cal-do">' +
          '<p class="cal-action"><span class="cal-tag do-tag">행동</span>' + esc(g.action) + '</p>' +
          '<p class="cal-avoid"><span class="cal-tag avoid-tag">주의</span>' + esc(g.avoid) + '</p>' +
        '</div>' +
        '<p class="cal-basis"><span class="cal-tag basis-tag">사주 근거</span>' + esc(g.basisTag) + '</p>' +
      '</div>' +
      '</li>';
  }

  function lovePlaybookItem(s, i, taboo) {
    return '<li class="pb-item' + (taboo ? ' is-taboo' : '') + '">' +
      '<span class="pb-no">' + ('0' + (i + 1)) + '</span>' +
      '<div><span class="pb-when">' + esc(s.when) + '</span><b>' + esc(s.title) + '</b><p>' + esc(s.body) + '</p></div>' +
      '</li>';
  }

  function loveMsgCard(m, i) {
    return '<div class="msg-card">' +
      '<div class="msg-head"><span class="msg-tag">' + esc(m.no) + ' · ' + esc(m.tag) + '</span>' +
      '<button type="button" class="copy-btn" data-copy-msg="' + i + '">복사</button></div>' +
      '<p class="msg-text">' + esc(m.text) + '</p>' +
      '<div class="msg-meta">' +
        '<div class="msg-meta-row"><span class="meta-k">보낼 타이밍</span><p>' + esc(m.timing) + '</p></div>' +
        '<div class="msg-meta-row"><span class="meta-k">왜 먹히나</span><p>' + esc(m.why) + '</p></div>' +
      '</div>' +
      '<ul class="msg-replies">' +
        m.replies.map(function (r) {
          return '<li><span>' + esc(r.label) + '</span><p>' + esc(r.say) + '</p></li>';
        }).join('') +
      '</ul>' +
      '</div>';
  }

  function loveBasisTable(love) {
    var rows = love.basis.rows.map(function (r) {
      var hitHtml = r.hits.length
        ? r.hits.map(function (h) { return '<span class="hit-chip ' + (h.tone === 'good' ? 'hit-good' : (h.tone === 'change' ? 'hit-change' : (h.tone === 'caution' ? 'hit-caution' : 'hit-neutral'))) + '">' + esc(h.name) + '<em>' + esc(h.pillarLabel) + '</em></span>'; }).join('')
        : '<span class="hit-none">직접 합·충 없음</span>';
      return '<tr>' +
        '<th>' + r.label + '</th>' +
        '<td><b class="tb-hanja">' + r.hanja + '</b><span>' + r.korean + '</span></td>' +
        '<td><span class="tb-tg">' + esc(r.stemTenGod) + '</span> ' + r.stem + '<i class="el-dot ' + elClass(r.stemEl) + '"></i><br><span class="tb-tg">' + esc(r.branchTenGod) + '</span> ' + r.branch + '<i class="el-dot ' + elClass(r.branchEl) + '"></i></td>' +
        '<td>' + hitHtml + '</td>' +
      '</tr>';
    }).join('');
    return '<div class="table-wrap"><table class="basis-table">' +
      '<thead><tr><th>기둥</th><th>원국 간지</th><th>십신 · 오행</th><th>2027 정미년 작용</th></tr></thead>' +
      '<tbody>' + rows + '</tbody>' +
      '</table></div>';
  }

  function loveRealSections(love, report) {
    // 01 월별 골든타임 캘린더
    var sec1 = '<p class="sec-lead">2027년은 <b>' + love.goldenText + '</b>이 골든타임, <b>' + love.worstMonth + '월</b>은 특히 조심할 달입니다. 달마다 <b>한 줄 결론 → 관계 흐름 → 실행 행동 → 피할 말·행동 → 사주 근거</b> 순으로 읽으면 됩니다.</p>' +
      '<ol class="cal-list">' + love.calendar.map(loveCalendarRow).join('') + '</ol>' +
      '<div class="cal-legend"><span><i class="dot d-gold"></i>골든타임</span><span><i class="dot d-good"></i>순항</span><span><i class="dot d-neutral"></i>관망</span><span><i class="dot d-caution"></i>주의</span><span><i class="dot d-danger"></i>방어</span></div>';

    // 02 내 연애 패턴 + 상대 성향별 공략 & 금기
    var dm = report.dayMaster;
    var sec2 = '<p class="sec-lead">지금 상태 <b>' + love.statusSign + ' ' + love.statusLabel + '</b> — ' + esc(love.statusIntro) + '</p>' +
      '<div class="pattern-box">' +
        '<div class="pb-title"><span class="pb-mark focus">내 연애 패턴</span>일간 ' + dm.stemHanja + '(' + dm.stem + ') · ' + report.strength.label + ' ' + report.strength.pct + '%</div>' +
        '<p class="pattern-text">' + esc(love.lovePattern) + '</p>' +
      '</div>' +
      '<p class="pb-hook"><span>' + esc(love.partnerLabel) + '</span>' + esc(love.partnerHook) + '</p>' +
      '<div class="pb-group"><div class="pb-title"><span class="pb-mark good">공략</span>이 사람에게 통하는 3가지</div>' +
        '<ol class="pb-list">' + love.playbook.strategy.map(function (s, i) { return lovePlaybookItem(s, i, false); }).join('') + '</ol></div>' +
      '<div class="pb-group"><div class="pb-title"><span class="pb-mark bad">금기</span>절대 건드리면 안 되는 3가지</div>' +
        '<ol class="pb-list">' + love.playbook.taboo.map(function (s, i) { return lovePlaybookItem(s, i, true); }).join('') + '</ol></div>';

    // 03 복붙 연락 문장 3선
    var sec3 = '<p class="sec-lead">' + esc(love.timingNote) + '</p>' +
      '<div class="msg-list">' + love.messages.map(loveMsgCard).join('') + '</div>';

    // 04 만세력 세운 근거 & 2027 변곡점 + 개운 습관
    var sec4 = '<p class="sec-lead basis-summary">' + esc(love.basis.intro) + '</p>' +
      loveBasisTable(love) +
      '<div class="sub-block"><div class="sub-title">2027 丁未 세운 — 내 원국과 이렇게 만난다</div>' +
        love.basis.readings.map(function (r) { return '<div class="read-block"><b>' + esc(r.title) + '</b><p>' + esc(r.body) + '</p></div>'; }).join('') +
      '</div>' +
      '<div class="sub-block"><div class="sub-title">2027 핵심 변곡점 3</div>' +
        '<ol class="tp-list">' + love.basis.turningPoints.map(function (t) {
          return '<li class="tp-item"><span class="tp-month"><b>' + t.month + '</b>월</span>' +
            '<div><span class="g-badge g-' + t.grade + '">' + esc(t.gradeLabel) + '</span><b>' + esc(t.title) + '</b><p>' + esc(t.body) + '</p></div></li>';
        }).join('') + '</ol>' +
      '</div>' +
      '<div class="sub-block"><div class="sub-title">보완 오행 개운 습관 · ' + report.favorable.good.join('·') + '</div>' +
        love.basis.gaewoon.map(function (g) {
          return '<div class="gw-card"><div class="gw-head"><i class="el-dot ' + elClass(g.el) + '"></i><b>' + esc(g.name) + '(' + g.el + ')</b><span>' + esc(g.item) + '</span></div>' +
            '<p><span>색</span>' + esc(g.color) + '</p><p><span>장소</span>' + esc(g.place) + '</p><p><span>루틴</span>' + esc(g.routine) + '</p></div>';
        }).join('') +
      '</div>' +
      '<p class="basis-note">일간 강약 <b>' + report.strength.label + '</b>(' + report.strength.pct + '%) · 보완 오행 <b>' + report.favorable.good.join('·') + '</b> · 과한 기운 <b>' + (report.favorable.bad.join('·') || '없음') + '</b><br>' +
      '2027년은 입춘(2월 4일 10:46 KST)에 정미년으로 바뀌며, 월주 경계는 24절기 절입 순간을 기준으로 계산했습니다. 출생 시각은 한국 표준시(KST), 자시는 자정 경계 기준입니다.</p>';

    return {
      '01': { title: '2027 월별 골든타임 캘린더', sub: '1월 – 12월 · 흐름·행동·주의', inner: sec1 },
      '02': { title: '내 연애 패턴 & 상대 공략·금기', sub: love.partnerShort + ' · 3+3', inner: sec2 },
      '03': { title: '바로 복붙하는 연락 문장 3선', sub: '타이밍·이유·답장별 대응', inner: sec3 },
      '04': { title: '만세력 세운 근거 & 2027 변곡점', sub: '24절기 · 합충형파해 · 개운', inner: sec4 }
    };
  }

  function fortuneRealSections(fortune, report) {
    // 01 2~12월 월별 흐름
    var rows = fortune.months.slice(1).map(function (g) {
      return '<li class="cal-row grade-' + g.grade + '">' +
        '<div class="cal-month"><b>' + g.month + '</b><span>월</span></div>' +
        '<div class="cal-main">' +
          '<div class="cal-top"><span class="g-badge g-' + g.grade + '">' + g.symbol + ' ' + g.gradeLabel + '</span>' +
          '<span class="cal-ganji">' + g.stemHanja + g.branchHanja + ' ' + g.stem + g.branch + '월 · ' + esc(g.range) + '</span>' +
          '<span class="kw-tag">' + esc(g.keyword) + '</span></div>' +
          '<p class="cal-line">' + esc(g.line) + '</p>' +
          '<p class="cal-flow">' + esc(g.flow) + '</p>' +
          '<p class="cal-action"><span class="cal-tag do-tag">이번 달 액션</span>' + esc(g.action) + '</p>' +
          '<p class="cal-basis"><span class="cal-tag basis-tag">사주 근거</span>' + esc(g.basisTag) + '</p>' +
        '</div>' +
        '</li>';
    }).join('');
    var sec1 = '<p class="sec-lead">기회의 달 <b>' + fortune.goldenText + '</b> · 지켜야 할 달 <b>' + fortune.worstMonth + '월</b>. 아래는 2월부터 12월까지 <b>한 줄 결론 → 재물·직업·대인 흐름 → 이번 달 액션 → 사주 근거</b> 순의 월별 흐름입니다.</p>' +
      '<ol class="cal-list">' + rows + '</ol>' +
      '<div class="cal-legend"><span><i class="dot d-gold"></i>골든타임</span><span><i class="dot d-good"></i>순항</span><span><i class="dot d-neutral"></i>관망</span><span><i class="dot d-caution"></i>주의</span><span><i class="dot d-danger"></i>방어</span></div>';

    // 02 재물·직업·건강 주의 월 & 기회 월
    var c = fortune.cautions;
    var ico = { finance: '₩', career: '▤', health: '✚' };
    var sec2 = '<p class="sec-lead">분야별로 가장 조심할 달과 대응 전략, 그리고 같은 분야에서 힘을 실을 수 있는 <b>기회 월</b>을 함께 정리했습니다. 주의 월은 방어하고, 기회 월에 같은 분야의 결정을 몰아 두세요.</p>' +
      '<div class="caution-list">' +
        ['finance', 'career', 'health'].map(function (k) {
          var it = c[k];
          return '<div class="caution-block caution-' + k + '">' +
            '<div class="caution-head"><span class="caution-ico">' + ico[k] + '</span>' +
            '<div><b>' + esc(it.title) + '</b><span class="caution-month">주의 · ' + esc(it.primary) + '</span></div></div>' +
            '<p class="caution-sub">함께 조심할 달 · <b>' + it.others.map(function (m) { return m + '월'; }).join(' · ') + '</b></p>' +
            '<p class="caution-text">' + esc(it.text) + '</p>' +
            '<div class="opp-box"><span class="opp-tag">기회 월</span><b>' + esc(it.opp.label) + '</b><p>' + esc(it.opp.text) + '</p></div>' +
            '</div>';
        }).join('') +
      '</div>';

    // 03 올해 피해야 할 선택 3가지
    var sec3 = '<p class="sec-lead">' + fortune.worstMonth + '월의 흐름과 과한 오행, 일간 기질을 바탕으로 2027년에 피해야 할 선택과 대안 행동을 추렸습니다.</p>' +
      '<ol class="avoid-list">' +
        fortune.avoid.map(function (a) {
          return '<li class="avoid-item"><span class="avoid-no">' + a.no + '</span><div>' +
            '<span class="avoid-basis">' + esc(a.basis) + '</span>' +
            '<b>' + esc(a.title) + '</b>' +
            '<p>' + esc(a.body) + '</p>' +
            '<p class="avoid-alt"><span class="alt-tag">대안</span>' + esc(a.alt) + '</p>' +
            '</div></li>';
        }).join('') +
      '</ol>';

    return {
      '01': { title: '2~12월 월별 흐름 전체', sub: '11개월 · 재물·직업·대인·액션', inner: sec1 },
      '02': { title: '재물·직업·건강 주의 월 & 기회 월', sub: '분야별 시기와 대응 전략', inner: sec2 },
      '03': { title: '올해 피해야 할 선택 3가지', sub: '2027 정미년 기준 · 대안 포함', inner: sec3 }
    };
  }

  // ------------------------------------------------------------
  // 잠금 상태 블러 프리뷰 (실제 유료 텍스트 미포함 스켈레톤)
  // ------------------------------------------------------------
  function pvLine(w, cls) {
    return '<span class="pv-line' + (cls ? ' ' + cls : '') + '" style="width:' + w + '%"></span>';
  }
  function pvPill(px, cls) {
    return '<span class="pv-pill' + (cls ? ' ' + cls : '') + '" style="width:' + px + 'px"></span>';
  }
  function pvLead() {
    return '<div class="pv-lead">' + pvLine(94) + pvLine(72) + '</div>';
  }
  function pvLegend() {
    return '<div class="pv-legend">' + [0, 1, 2, 3].map(function () {
      return '<span class="pv-legend-item"><i></i><b></b></span>';
    }).join('') + '</div>';
  }
  function pvCalRow(month, i) {
    var l1 = [96, 88, 78, 92][i % 4], l2 = [90, 78, 94, 70][i % 4], l3 = [64, 74, 56, 68][i % 4];
    return '<li class="pv-cal-row">' +
      '<div class="pv-month"><b>' + month + '</b><span>월</span></div>' +
      '<div class="pv-main">' +
        '<div class="pv-top">' + pvPill(32 + (i * 7) % 22, 'pv-badge') + pvPill(72 + (i * 11) % 40) + '</div>' +
        '<div class="pv-lines">' + pvLine(l1) + pvLine(l2) + pvLine(l3) + '</div>' +
        '<div class="pv-act"><span class="pv-tag"></span>' + pvLine(64 + (i * 7) % 22) + '</div>' +
        pvLine(44 + (i * 9) % 24, 'pv-dim') +
      '</div></li>';
  }

  function lovePreviewSections() {
    var cal = '<ol class="pv-cal-list">' + Array.from({ length: 12 }, function (_, i) { return pvCalRow(i + 1, i); }).join('') + '</ol>' + pvLegend();

    function pbItem(i, taboo) {
      return '<li class="pv-pb-item' + (taboo ? ' is-taboo' : '') + '">' +
        '<span class="pv-pb-no"></span>' +
        '<div class="pv-pb-body">' + pvPill(56 + (i * 13) % 36, 'pv-when') +
        pvLine(72 + (i * 9) % 22, 'pv-strong') + pvLine(94 - (i * 5) % 14) + pvLine(66 + (i * 7) % 24) + '</div></li>';
    }
    var playbook = '<div class="pv-hook-box">' + pvLine(92) + pvLine(70) + '</div>' +
      '<div class="pv-pattern">' + pvPill(70, 'pv-when') + pvLine(94) + pvLine(88) + pvLine(92) + pvLine(64) + '</div>' +
      '<div class="pv-group-title">' + pvPill(30) + pvLine(42, 'pv-inline') + '</div>' +
      '<ol class="pv-pb-list">' + [0, 1, 2].map(function (i) { return pbItem(i, false); }).join('') + '</ol>' +
      '<div class="pv-group-title">' + pvPill(30) + pvLine(46, 'pv-inline') + '</div>' +
      '<ol class="pv-pb-list">' + [3, 4, 5].map(function (i) { return pbItem(i, true); }).join('') + '</ol>';

    function msgCard(i) {
      return '<div class="pv-msg">' +
        '<div class="pv-msg-head">' + pvPill(54 + (i * 11) % 18) + '<span class="pv-copy"></span></div>' +
        pvLine(92) + pvLine(68) +
        '<div class="pv-meta">' + pvLine(88) + pvLine(76) + pvLine(82) + pvLine(62) + '</div>' +
        '<div class="pv-replies">' + pvLine(86) + pvLine(78) + pvLine(64) + '</div>' +
        '</div>';
    }
    var messages = pvLead() + [0, 1, 2].map(msgCard).join('');

    var tableRows = [0, 1, 2, 3].map(function (i) {
      return '<div class="pv-tr">' + pvPill(30) + pvLine(24, 'pv-inline') + pvLine(28, 'pv-inline') + pvLine(24, 'pv-inline') + '</div>';
    }).join('');
    function reading(i) {
      return '<div class="pv-read">' + pvPill(90 + (i * 17) % 50, 'pv-strong-pill') + pvLine(96) + pvLine(88) + pvLine(58) + '</div>';
    }
    var tp = [0, 1, 2].map(function (i) {
      return '<div class="pv-tp-row"><span class="pv-month-dot"></span><div>' + pvLine(56, 'pv-strong') + pvLine(92) + pvLine(70) + '</div></div>';
    }).join('');
    var gw = [0, 1].map(function (i) {
      return '<div class="pv-gw-card">' + pvPill(58, 'pv-when') + pvLine(88) + pvLine(80) + pvLine(72) + '</div>';
    }).join('');
    var basis = '<div class="pv-summary">' + pvLine(94) + pvLine(76) + '</div>' +
      '<div class="pv-table">' + tableRows + '</div>' +
      [0, 1, 2, 3].map(reading).join('') +
      '<div class="pv-tp">' + tp + '</div>' +
      '<div class="pv-gw">' + gw + '</div>';

    return {
      '01': { inner: pvLead() + cal },
      '02': { inner: playbook },
      '03': { inner: messages },
      '04': { inner: basis }
    };
  }

  function fortunePreviewSections() {
    var rows = Array.from({ length: 11 }, function (_, i) { return pvCalRow(i + 2, i); }).join('');
    var cautions = [0, 1, 2].map(function (i) {
      return '<div class="pv-caution">' +
        '<div class="pv-caution-head"><span class="pv-circle"></span><div class="pv-caution-title">' + pvLine(46, 'pv-strong') + pvLine(34) + '</div></div>' +
        '<div class="pv-lines">' + pvLine(96) + pvLine(92) + pvLine(86) + pvLine(56) + '</div>' +
        '<div class="pv-opp">' + pvPill(42, 'pv-when') + pvLine(88) + pvLine(64) + '</div>' +
        '</div>';
    }).join('');
    var avoid = [0, 1, 2].map(function (i) {
      return '<div class="pv-avoid"><span class="pv-avoid-no"></span><div class="pv-avoid-body">' +
        pvPill(80 + (i * 23) % 44, 'pv-when') +
        pvLine(64, 'pv-strong') + pvLine(96) + pvLine(92) + pvLine(84) + pvLine(52) +
        '<div class="pv-opp">' + pvLine(80) + '</div>' +
        '</div></div>';
    }).join('');
    return {
      '01': { inner: pvLead() + '<ol class="pv-cal-list">' + rows + '</ol>' + pvLegend() },
      '02': { inner: pvLead() + '<div class="pv-caution-list">' + cautions + '</div>' },
      '03': { inner: pvLead() + '<div class="pv-avoid-list">' + avoid + '</div>' }
    };
  }

  // ------------------------------------------------------------
  // 분량 통계 & 섹션 렌더
  // ------------------------------------------------------------
  function htmlToText(html) {
    return String(html).replace(/<[^>]*>/g, ' ').replace(/&[a-zA-Z#0-9]+;/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function sectionStats(inner) {
    var text = htmlToText(inner);
    var chars = text.replace(/\s/g, '').length;
    var sentences = (text.match(/[.!?]/g) || []).length;
    return { chars: chars, sentences: sentences };
  }
  function round100(n) { return Math.max(100, Math.round(n / 100) * 100); }

  function headHtml(isLove, t, unlocked) {
    var blurb = isLove ? '월별 골든타임 · 연애 패턴·공략 · 연락 문장 · 세운 근거' : '월별 흐름 · 주의/기회 월 · 피해야 할 선택';
    return '<div class="locked-head-line"><span>' + (unlocked ? '열린 전체 리포트' : '잠긴 전체 리포트') + '</span>' +
      '<span class="locked-count">' + t.secCount + '개 섹션 · 약 ' + fmtNum(round100(t.chars)) + '자</span></div>' +
      '<p>' + blurb + ' — ' + (unlocked ? '문장 ' + fmtNum(t.sentences) + '개 전체 공개' : '문장 ' + fmtNum(t.sentences) + '개 · 990원으로 전부 열립니다') + '</p>';
  }

  function lockedSection(no, title, sub, previewInner, st) {
    return '<section class="card sec-card is-locked" data-sec="' + no + '">' +
      '<div class="card-head"><span class="card-label"><i class="sec-no">' + no + '</i>' + esc(title) + '</span><span class="card-sub">' + esc(sub) + '</span></div>' +
      '<div class="locked-stage">' +
        '<div class="locked-wrap"><div class="locked-body">' + previewInner + '</div></div>' +
        '<div class="lock-veil" aria-hidden="true">' +
          '<div class="lock-box">' +
            '<span class="lock-ico">✦</span>' +
            '<p class="lock-title">잠긴 리포트 ' + no + '</p>' +
            '<p class="lock-stat">문장 ' + fmtNum(st.sentences) + '개 · 약 ' + fmtNum(round100(st.chars)) + '자</p>' +
            '<p class="lock-desc">990원으로 전체 리포트를 열면 바로 보입니다</p>' +
            '<button type="button" class="btn-mini" data-open-modal>열기</button>' +
          '</div>' +
        '</div>' +
        '<span class="lock-badge">🔒 잠금</span>' +
      '</div>' +
    '</section>';
  }

  function openSection(no, title, sub, inner) {
    return '<section class="card sec-card is-open" data-sec="' + no + '">' +
      '<div class="card-head"><span class="card-label"><i class="sec-no">' + no + '</i>' + esc(title) + '</span><span class="card-sub">' + esc(sub) + '</span></div>' +
      '<div class="locked-stage"><div class="locked-wrap"><div class="locked-body">' + inner + '</div></div></div>' +
    '</section>';
  }

  function bindCopyButtons(scope, report) {
    $$('[data-copy-msg]', scope).forEach(function (b) {
      if (b.dataset.bound) return;
      b.dataset.bound = '1';
      b.addEventListener('click', function () {
        var idx = Number(b.getAttribute('data-copy-msg'));
        var text = report.copy.love.messages[idx].text;
        Promise.resolve(copyText(text)).then(function (ok) { toast(ok ? '연락 문장이 복사됐어요' : '복사가 막혔어요. 길게 눌러 복사해 주세요'); });
      });
    });
  }

  // ------------------------------------------------------------
  // 결과 렌더링 — 전체
  // ------------------------------------------------------------
  function renderResult(report) {
    var track = report.input.track;
    var copy = report.copy;
    var isLove = track === 'love';
    var unlocked = !!state.unlocked[track];

    var title = isLove ? '2027 연애·재회 판정' : '2027 신년운세';
    if (isLove) title = '2027 ' + copy.love.statusLabel + ' 리포트';

    var verdictEyebrow = isLove ? '2027 연애·재회 판정 한 줄' : '2027 신년운세 판정 한 줄';
    var metaChips = isLove
      ? '<span class="chip chip-gold">골든타임 ' + copy.love.goldenText + '</span><span class="chip chip-ghost">신중 ' + copy.love.worstMonth + '월</span>'
      : '<span class="chip chip-gold">기회의 달 ' + copy.fortune.goldenText + '</span><span class="chip chip-ghost">주의 ' + copy.fortune.worstMonth + '월</span>';

    var previewHtml = '';
    if (!isLove) {
      previewHtml = '<section class="card preview-card">' +
        '<div class="card-head"><span class="card-label">1월 무료 미리보기</span><span class="card-sub">무료 공개</span></div>' +
        '<p class="preview-line">' + esc(copy.fortune.janPreview[0]) + '</p>' +
        '<p class="preview-line">' + esc(copy.fortune.janPreview[1]) + '</p>' +
        '</section>';
    }

    var real = isLove ? loveRealSections(copy.love, report) : fortuneRealSections(copy.fortune, report);
    var previews = isLove ? lovePreviewSections(copy.love) : fortunePreviewSections(copy.fortune);
    var order = Object.keys(real).sort();
    state.pending[track] = real;

    var totalChars = 0, totalSentences = 0;
    var sectionsHtml = order.map(function (no) {
      var r = real[no];
      var st = sectionStats(r.inner);
      totalChars += st.chars; totalSentences += st.sentences;
      return unlocked ? openSection(no, r.title, r.sub, r.inner) : lockedSection(no, r.title, r.sub, previews[no].inner, st);
    }).join('');

    var secCount = order.length;
    state.totals[track] = { chars: totalChars, sentences: totalSentences, secCount: secCount };
    var lockedHeadHtml = '<div class="locked-head" id="locked-head">' + headHtml(isLove, state.totals[track], unlocked) + '</div>';

    var html =
      '<div class="res-head">' +
        '<div class="res-kicker"><span class="k-dot"></span>2027 丁未年 세운 리포트</div>' +
        '<h1 class="res-title">' + esc(title) + '</h1>' +
        '<div class="res-meta"><span>' + esc(birthSummary(report)) + '</span><button type="button" class="link-btn" id="btn-edit">입력 수정</button></div>' +
      '</div>' +
      chartCard(report) +
      '<section class="verdict">' +
        '<div class="verdict-eyebrow">' + verdictEyebrow + '</div>' +
        '<blockquote class="verdict-line">' + esc(copy.headline) + '</blockquote>' +
        '<div class="verdict-chips">' + metaChips + '</div>' +
      '</section>' +
      previewHtml +
      '<section class="card share-card">' +
        '<div class="card-head"><span class="card-label">공유 카드</span><span class="card-sub">9:16 · 인스타 스토리 / 카톡</span></div>' +
        '<div class="share-frame"><canvas id="share-canvas" width="1080" height="1920" aria-label="2027 공유 카드 미리보기"></canvas></div>' +
        '<div class="share-actions"><button type="button" class="btn-soft" id="btn-save-card">이미지 저장</button><span class="share-hint">저장 후 스토리·카톡에 붙여 넣으세요</span></div>' +
      '</section>' +
      lockedHeadHtml +
      '<div class="locked-sections' + (unlocked ? ' is-unlocked' : '') + '" id="locked-sections">' +
        '<div class="unlocked-banner">✦ 전체 리포트가 열렸습니다 — 이 기기에서만 보입니다</div>' +
        sectionsHtml +
      '</div>' +
      '<p class="result-footnote">본 리포트는 24절기 절입시각 기반 만세력 계산과 십신·합충 분석을 바탕으로 한 오락·참고용 콘텐츠입니다. 관계와 일의 결과를 단정하거나 보장하지 않습니다.</p>';

    var sec = $('#screen-result');
    sec.innerHTML = html;
    sec.hidden = false;
    $('#screen-input').hidden = true;

    // 이벤트 재연결
    $('#btn-edit').addEventListener('click', goInput);
    $('#btn-save-card').addEventListener('click', function () { saveCard(report); });
    $$('[data-open-modal]', sec).forEach(function (b) { b.addEventListener('click', openModal); });
    if (unlocked) bindCopyButtons(sec, report);

    // 스티키 CTA
    var sticky = $('#sticky-cta');
    sticky.hidden = unlocked;
    $('#sticky-text').textContent = (isLove ? '연애·재회' : '신년운세') + ' 전체 리포트 ' + secCount + '개 섹션 열기';
    $('#sticky-btn').onclick = openModal;

    // 공유 카드 Canvas
    var canvas = $('#share-canvas');
    drawShare(canvas, report);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { drawShare(canvas, report); });
    }
    updateModalContent(report);
  }

  function drawShare(canvas, report) {
    try { window.SajuShareCard.draw(canvas, report); } catch (e) { /* canvas 미지원 시 무시 */ }
  }

  function saveCard(report) {
    var canvas = $('#share-canvas');
    if (!canvas) return;
    var name = 'saju-2027-' + (report.input.track === 'love' ? 'love' : 'fortune') + '.png';
    if (canvas.toBlob) {
      canvas.toBlob(function (blob) {
        if (!blob) { toast('이미지 저장을 지원하지 않는 브라우저예요'); return; }
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url; a.download = name;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
        toast('공유 카드 이미지를 저장했어요');
      }, 'image/png');
    } else {
      var a2 = document.createElement('a');
      a2.href = canvas.toDataURL('image/png'); a2.download = name; document.body.appendChild(a2); a2.click(); a2.remove();
      toast('공유 카드 이미지를 저장했어요');
    }
  }

  // ------------------------------------------------------------
  // 잠금 해제 모달
  // ------------------------------------------------------------
  function updateModalContent(report) {
    if (!report) return;
    var isLove = report.input.track === 'love';
    var list = isLove
      ? ['1~12월 연애·재회 골든타임 캘린더 (월별 흐름·행동·주의·근거)', '내 연애 패턴 진단 + 상대 성향별 공략 3 & 금기 3', '복붙 연락 문장 3선 (타이밍·이유·답장별 대응)', '만세력 세운 근거 & 2027 변곡점·개운 습관']
      : ['2~12월 월별 흐름 전체 (재물·직업·대인·액션)', '재물·직업·건강 핵심 주의 월 & 기회 월', '올해 피해야 할 선택 3가지 (대안 행동 포함)'];
    $('#modal-list').innerHTML = list.map(function (t) { return '<li>' + t + '</li>'; }).join('');
    $('#modal-track').textContent = isLove ? '2027 연애·재회 리포트' : '2027 신년운세 리포트';
    $('#modal-title').textContent = '990원으로 전체 리포트 열기';
  }

  function openModal() {
    if (!state.report) return;
    var m = $('#modal');
    m.hidden = false;
    document.body.classList.add('modal-open');
    $('#code-input').value = '';
    $('#code-msg').textContent = '';
    $('#code-msg').className = 'code-msg';
    $('#littly-note').textContent = '결제 완료 후 받은 해제 코드를 아래에 입력하면 이 기기에서 바로 열립니다.';
    setTimeout(function () { $('#code-input').focus(); }, 60);
  }
  function closeModal() {
    $('#modal').hidden = true;
    document.body.classList.remove('modal-open');
  }

  function tryUnlock() {
    if (!state.report) return;
    var value = ($('#code-input').value || '').trim().toUpperCase();
    var msg = $('#code-msg');
    if (value === C.DEMO_CODE) {
      var track = state.report.input.track;
      state.unlocked[track] = true;
      applyUnlocked(true);
      msg.textContent = '✓ 해제되었습니다. 전체 리포트를 여는 중…';
      msg.className = 'code-msg ok';
      setTimeout(function () {
        closeModal();
        toast('전체 리포트가 열렸습니다');
      }, 450);
    } else {
      msg.textContent = value ? '해제 코드가 맞지 않습니다. 결제 후 받은 코드를 확인해 주세요.' : '해제 코드를 입력해 주세요.';
      msg.className = 'code-msg err';
      var input = $('#code-input');
      input.classList.remove('shake'); void input.offsetWidth; input.classList.add('shake');
    }
  }

  // 해제 시 실제 리포트 HTML을 주입 (잠금 상태에서는 DOM에 없음)
  function applyUnlocked(skipScroll) {
    var wrap = $('#locked-sections');
    if (!wrap || !state.report) return;
    var track = state.report.input.track;
    var real = state.pending[track];
    wrap.classList.add('is-unlocked');
    $$('.sec-card', wrap).forEach(function (s) {
      var no = s.getAttribute('data-sec');
      if (s.classList.contains('is-locked')) {
        var body = $('.locked-body', s);
        if (body && real && real[no]) body.innerHTML = real[no].inner;
        s.classList.remove('is-locked');
        s.classList.add('is-open');
        var badge = $('.lock-badge', s);
        if (badge) badge.remove();
      }
    });
    bindCopyButtons(wrap, state.report);
    var head = $('#locked-head');
    if (head && state.totals[track]) head.innerHTML = headHtml(track === 'love', state.totals[track], true);
    $('#sticky-cta').hidden = true;
    if (!skipScroll) {
      var first = $('.sec-card', wrap);
      if (first) first.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function bindModal() {
    $('#modal-close').addEventListener('click', closeModal);
    $('#modal').addEventListener('click', function (e) { if (e.target.id === 'modal') closeModal(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('#modal').hidden) closeModal(); });
    $('#btn-code').addEventListener('click', tryUnlock);
    $('#code-input').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); tryUnlock(); } });
    $('#btn-littly').addEventListener('click', function () {
      var note = $('#littly-note');
      note.innerHTML = '<b>지금은 데모 모드입니다.</b> 리틀리 결제 페이지 링크는 오픈 준비 중이며, 아래 체험용 해제 코드 <b>DEMO990</b>을 입력하면 결제 없이 전체 리포트를 열어 보실 수 있어요.';
      $('#code-input').focus();
    });
  }

  // ------------------------------------------------------------
  // 초기화
  // ------------------------------------------------------------
  function init() {
    populateSelects();
    bindForm();
    bindModal();
    $$('[data-track-btn]').forEach(function (b) {
      b.addEventListener('click', function () { setTrack(b.getAttribute('data-track-btn')); });
    });
    setTrack(state.track);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
