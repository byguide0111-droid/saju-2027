/*!
 * SajuContent — 분석 결과(report)를 2027 연애·재회 / 신년운세 리포트 문장으로 조립
 * - 모든 문장은 엔진이 계산한 오행·강약·십신·세운 합충·월운 점수를 근거로 결정적으로 생성
 * - "100% 재회 보장" 같은 단정 표현 금지, 가능성과 주의점을 함께 서술
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./engine.js'));
  } else {
    root.SajuContent = factory(root.SajuEngine);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (E) {
  'use strict';

  var DEMO_CODE = 'DEMO990';
  var PRICE = '990원';
  var YEAR = 2027;

  var LOVE_STATUS = {
    crush: { label: '짝사랑', intro: '고백보다 먼저 «나와 있으면 편한 사람»으로 각인되는 쪽이 먹히는 해입니다.', sign: '💌' },
    sseom: { label: '썸', intro: '감정 확인과 관계 정의, 둘 중 하나는 꼭 골라야 진도가 나가는 해입니다.', sign: '💭' },
    dating: { label: '연애중', intro: '익숙함을 «당연함»으로 착각하지 않게, 관계를 한 번 리마인드해야 하는 해입니다.', sign: '🤍' },
    reunion: { label: '재회희망', intro: '과거의 서운함을 먼저 내려놓은 쪽이 재회의 주도권을 잡는 해입니다.', sign: '💔' }
  };
  var PARTNER_TYPES = {
    unknown: { label: '아직 잘 모름', short: '알 수 없음' },
    cool: { label: '무심하고 표현이 적은 편', short: '무심·표현 적음' },
    warm: { label: '다정하고 표현이 많은 편', short: '다정·표현 많음' },
    leading: { label: '주도권을 잡는 편', short: '주도권 잡는 편' },
    pride: { label: '자존심이 강한 편', short: '자존심 강함' }
  };
  var GRADES = {
    gold: { label: '골든타임', short: '골든', rank: 4, symbol: '◆' },
    good: { label: '순항', short: '순항', rank: 3, symbol: '●' },
    neutral: { label: '관망', short: '관망', rank: 2, symbol: '◐' },
    caution: { label: '주의', short: '주의', rank: 1, symbol: '▲' },
    danger: { label: '방어', short: '방어', rank: 0, symbol: '✕' }
  };

  function joinMonths(arr) { return arr.map(function (m) { return m + '월'; }).join('·'); }
  function pad2(n) { return ('0' + n).slice(-2); }
  function pick(arr, seed) { return arr[((seed % arr.length) + arr.length) % arr.length]; }
  function hashSeed(report) {
    return (report.input.year * 7 + report.input.month * 11 + report.input.day * 13 + report.pillars.day.branchIdx * 17 + report.input.gender.length * 3) % 97;
  }

  // ============================================================
  // 1. 헤드라인 (무료로 보이는 단 '판정 한 줄')
  // ============================================================
  function loveHeadline(report) {
    var s = report.input.loveStatus;
    var st = report.strength.label;
    var b1 = report.summary.bestMonths[0];
    var b2 = report.summary.bestMonths[1];
    var b3 = report.summary.bestMonths[2];
    var w = report.summary.worstMonth;
    var seed = hashSeed(report);
    var lines;
    if (s === 'reunion') {
      if (st === '신강') {
        lines = [
          '2027년, 먼저 연락하면 주도권을 뺏깁니다 — ' + b1 + '월·' + b2 + '월 역전 타이밍만 잡으세요',
          '2027년 상반기, 조급한 연락은 역효과 — ' + b2 + '월·' + b3 + '월, 그때만 먼저 움직이세요',
          '2027년, 기다림이 무기입니다 — ' + b1 + '월과 ' + b2 + '월에만 문을 두드리세요'
        ];
      } else if (st === '신약') {
        lines = [
          '2027년 ' + b1 + '월, 가벼운 안부 한 통이 재회의 문을 엽니다 — ' + w + '월엔 연락을 끊으세요',
          '2027년, 먼저 다가가야 문이 열립니다 — ' + b1 + '월·' + b2 + '월이 재회의 창입니다',
          '2027년 ' + b1 + '월, 한 번의 용기가 판을 바꿉니다 — ' + w + '월의 감정 소모는 피하세요'
        ];
      } else {
        lines = [
          '2027년, ' + b1 + '월이 재회의 분수령 — 먼저 연락은 ' + b2 + '월 이후가 이득입니다',
          '2027년, ' + b1 + '월·' + b2 + '월이 재회 골든타임 — ' + w + '월엔 마음을 접으세요',
          '2027년, 재회의 답은 ' + b1 + '월에 나옵니다 — 조급함만 버리면 됩니다'
        ];
      }
    } else if (s === 'sseom') {
      if (st === '신강') {
        lines = [
          '2027년 ' + b1 + '월에 썸의 답이 나옵니다 — 그 전에는 먼저 연락하지 마세요',
          '2027년, 주도권은 내게 있습니다 — ' + b1 + '월·' + b2 + '월에만 결정하세요',
          '2027년 ' + b1 + '월, 밀지 않아도 관계가 굳어집니다 — ' + w + '월엔 선을 지키세요'
        ];
      } else if (st === '신약') {
        lines = [
          '2027년 ' + b1 + '월, 한 번 더 다가가면 썸이 연애로 바뀝니다 — ' + w + '월엔 멈추세요',
          '2027년, 먼저 묻는 쪽이 이깁니다 — ' + b1 + '월·' + b2 + '월이 관계의 갈림길',
          '2027년 ' + b1 + '월, 고백 한 마디가 썸의 이름을 바꿉니다'
        ];
      } else {
        lines = [
          '2027년 ' + b1 + '월·' + b2 + '월이 관계의 갈림길 — 먼저 묻는 쪽이 이깁니다',
          '2027년 ' + b1 + '월, 썸의 이름이 정해집니다 — ' + w + '월엔 서운함을 삼키세요',
          '2027년, 밀고 당기기보다 ' + b1 + '월의 솔직함이 관계를 끝냅니다'
        ];
      }
    } else if (s === 'dating') {
      if (st === '신강') {
        lines = [
          '2027년 ' + b1 + '월 고비를 넘기면 관계가 한 단계 깊어집니다 — ' + w + '월엔 말을 아끼세요',
          '2027년, 내가 관계의 속도를 정합니다 — ' + b1 + '월의 대화가 판을 바꿉니다',
          '2027년 ' + b1 + '월, 고집을 접으면 관계가 오래갑니다 — ' + w + '월의 다툼은 이틀 묵혀요'
        ];
      } else if (st === '신약') {
        lines = [
          '2027년, ' + b1 + '월 먼저 손 내밀면 관계가 다시 뜹니다 — ' + w + '월엔 흔들리지 마세요',
          '2027년 ' + b1 + '월, 고마움 한 마디가 이별 고비를 넘깁니다 — ' + w + '월엔 조급해 말고요',
          '2027년 ' + b1 + '월·' + b2 + '월이 관계의 재점화 타이밍 — ' + w + '월은 조용히 넘기세요'
        ];
      } else {
        lines = [
          '2027년 ' + b1 + '월의 솔직한 대화가 관계를 붙잡습니다 — ' + w + '월엔 이별 얘기 금지',
          '2027년, ' + b1 + '월·' + b2 + '월이 관계의 고비 — 함께 넘기면 한 단계 깊어집니다',
          '2027년 ' + b1 + '월, 익숙함을 깨우면 관계가 다시 설렙니다'
        ];
      }
    } else { // crush
      if (st === '신강') {
        lines = [
          '2027년 ' + b1 + '월, 먼저 다가가도 주도권은 내게 있습니다 — ' + b2 + '월에 결정하세요',
          '2027년 ' + b1 + '월·' + b2 + '월이 고백 타이밍 — 너무 일찍 다 드러내지 마세요',
          '2027년, ' + b1 + '월의 직진 한 번이 짝사랑을 끝냅니다'
        ];
      } else if (st === '신약') {
        lines = [
          '2027년 ' + b1 + '월, 용기 낸 연락 한 통이 답을 부릅니다 — ' + w + '월엔 접으세요',
          '2027년, ' + b1 + '월·' + b2 + '월이 고백 적기 — ' + w + '월의 서운함은 흘려보내세요',
          '2027년 ' + b1 + '월, 마음을 살짝 보여주면 상대가 먼저 다가옵니다'
        ];
      } else {
        lines = [
          '2027년 ' + b1 + '월 표현 한 번이 판을 바꿉니다 — ' + w + '월엔 조급함을 숨기세요',
          '2027년, ' + b1 + '월·' + b2 + '월이 호감 확인 타이밍 — 고백은 그다음입니다',
          '2027년 ' + b1 + '월, 짝사랑의 방향이 정해집니다 — ' + w + '월엔 기대를 줄이세요'
        ];
      }
    }
    return pick(lines, seed);
  }

  function fortuneTheme(report) {
    var g = report.saeun.tenGodGroup;
    var map = {
      '재성': { theme: '재물과 성과', key: '숫자와 계약서', subject: '돈과 결과' },
      '관성': { theme: '직장과 책임', key: '타이틀과 자격', subject: '일과 평가' },
      '인성': { theme: '공부와 자격·문서', key: '문서와 실력', subject: '배움과 준비' },
      '식상': { theme: '표현과 부업', key: '콘텐츠와 기술', subject: '표현과 시도' },
      '비겁': { theme: '동료와 경쟁·독립', key: '사람과 체력', subject: '관계와 주도권' }
    };
    return map[g];
  }

  function fortuneHeadline(report) {
    var t = fortuneTheme(report);
    var st = report.strength.label;
    var b1 = report.summary.bestMonths[0];
    var b2 = report.summary.bestMonths[1];
    var w = report.summary.worstMonth;
    var seed = hashSeed(report);
    var lines;
    if (st === '신강') {
      lines = [
        YEAR + '년은 ' + t.theme + '이 터지는 해 — ' + b1 + '월·' + b2 + '월에 밀어붙이세요',
        YEAR + '년 ' + b1 + '월이 승부처 — ' + w + '월 전까지 ' + t.key + '에 올인하세요',
        YEAR + '년은 ' + t.theme + '의 해 — ' + b1 + '월에 벌리고 ' + w + '월엔 지키세요'
      ];
    } else if (st === '신약') {
      lines = [
        YEAR + '년은 ' + t.theme + '을 다져야 하는 해 — ' + b1 + '월에 시작, ' + w + '월엔 숨 고르기',
        YEAR + '년 ' + b1 + '월, 작게 시작해 크게 남기는 법 — ' + w + '월엔 새 일을 벌이지 마세요',
        YEAR + '년은 ' + t.subject + '을 천천히 쌓는 해 — ' + b1 + '월·' + b2 + '월이 기회입니다'
      ];
    } else {
      lines = [
        YEAR + '년, ' + b1 + '월의 기회를 ' + w + '월이 삼키지 않게 — ' + t.key + '만 챙기세요',
        YEAR + '년은 ' + t.theme + '의 해 — ' + b1 + '월에 결정하고 ' + w + '월엔 버티세요',
        YEAR + '년, ' + b1 + '월·' + b2 + '월에 벌리고 ' + w + '월엔 지키면 됩니다'
      ];
    }
    return pick(lines, seed);
  }

  // ============================================================
  // 2. 월별 문장 뱅크
  // ============================================================
  var LOVE_LINES = {
    gold: [
      '문이 열리는 달 — 먼저 연락해도 주도권이 넘어가지 않습니다',
      '관계가 한 칸 앞으로 — 약속은 주말 저녁으로 잡으세요',
      '답장이 빨라지는 달 — 호감을 숨기지 말고 표현하세요'
    ],
    good: [
      '흐름이 받쳐주는 달 — 표현을 한 단계만 올려보세요',
      '작은 계기로 가까워지는 달 — 모임·약속을 피하지 마세요',
      '온도가 오르는 달 — 상대 이야기를 더 많이 들어주세요'
    ],
    neutral: [
      '욕심내지 말고 템포 유지 — 상대 리듬을 먼저 살피세요',
      '관계의 온도를 재는 달 — 질문은 짧게, 경청은 길게',
      '급할 것 없습니다 — 내 일상의 결을 차분히 보여주세요'
    ],
    caution: [
      '오해가 커지기 쉬운 달 — 긴 문자·심야 연락은 금지',
      '감정이 앞서는 달 — 답장은 하루 묵혔다 보내세요',
      '작은 서운함이 쌓이는 달 — 추측 대신 확인하세요'
    ],
    danger: [
      '밀면 밀수록 멀어지는 달 — 연락을 줄이고 내 리듬을 회복하세요',
      '관계가 흔들리는 달 — 이별·재회 언급은 절대 보류',
      '소모가 큰 달 — 만남보다 나를 돌보는 데 집중하세요'
    ]
  };
  var STATUS_ACTION = {
    crush: { gold: '호감 표현은 이 달에', good: '대화를 한 단계 더', neutral: '상대 반응 데이터를 모으기', caution: '고백·선물 보류', danger: '접근 속도 줄이기' },
    sseom: { gold: '관계 정의는 이 달에', good: '데이트 제안에 좋아요', neutral: '감정 확인은 서두르지 않기', caution: '밀당 금지', danger: '선 넘는 연락 금지' },
    dating: { gold: '중요한 약속·여행은 이 달에', good: '고마움 표현 늘리기', neutral: '각자 시간 존중하기', caution: '이별 얘기·옛 일 꺼내지 않기', danger: '냉전·연락 끊기 금지' },
    reunion: { gold: '먼저 다가가도 좋은 달', good: '짧은 안부로 문 두드리기', neutral: '내 소식만 조용히 알리기', caution: '재회 언급 보류', danger: '연락 중단·거리 두기' }
  };
  var LOVE_KEYWORD = {
    female: { '관성': '인연', '재성': '현실·조건', '식상': '매력', '인성': '마음정리', '비겁': '자존심' },
    male: { '재성': '인연', '관성': '책임', '식상': '표현', '인성': '마음정리', '비겁': '경쟁심' }
  };
  var FORTUNE_KEYWORD = { '비겁': '동료·경쟁', '식상': '표현·부업', '재성': '재물·수익', '관성': '일·책임', '인성': '공부·문서' };
  var FORTUNE_LINES = {
    gold: [
      '기회가 크게 열리는 달 — 미뤄 둔 제안·계약을 다시 꺼내세요',
      '수확이 실리는 달 — 벌여 둔 일을 마무리하고 단가를 올리세요',
      '판이 커지는 달 — 배우고 싶었던 것, 이직 제안에 답하세요'
    ],
    good: [
      '흐름이 받쳐주는 달 — 한 달 미뤄 둔 결정을 실행하세요',
      '작은 기회가 들어오는 달 — 사람과 정보를 넓게 받아 두세요',
      '기초가 다져지는 달 — 습관·공부·저축을 다시 세팅하세요'
    ],
    neutral: [
      '무난하게 지나는 달 — 크게 벌리기보다 마무리에 집중하세요',
      '평온한 달 — 일상 리듬을 정리하고 체력을 충전하세요',
      '관망이 이득인 달 — 새 일보다 지금 하는 일의 완성도를 높이세요'
    ],
    caution: [
      '지출·말실수에 주의 — 큰 결제·계약은 한 번 미루세요',
      '일이 꼬이기 쉬운 달 — 문서·일정 더블체크, 서두르지 마세요',
      '체력이 내려가는 달 — 야근·무리한 일정을 줄이세요'
    ],
    danger: [
      '지키는 것이 이기는 달 — 큰 결정·계약·투자는 보류하세요',
      '흔들림이 큰 달 — 이직·이별·다툼은 이달 말로 미루세요',
      '소모가 큰 달 — 몸과 지갑을 닫고 방어하세요'
    ]
  };

  function topInteraction(month) {
    // 가장 눈에 띄는 상호작용 하나 (일지 > 합 > 충 > 형/해/파 > 복음 > 첫 항목)
    var list = month.interactions || [];
    if (!list.length) return null;
    var prio = { '지지육합': 5, '지지삼합': 5, '지지방합': 4, '천간합': 4, '지지충': 4, '천간충': 3, '지지형': 3, '지지해': 2, '지지파': 2, '천간 겹침': 1, '지지 겹침': 1 };
    return list.slice().sort(function (a, b) {
      var pa = (prio[a.category] || 0) + (a.pillar === 'day' ? 1.5 : 0);
      var pb = (prio[b.category] || 0) + (b.pillar === 'day' ? 1.5 : 0);
      return pb - pa;
    })[0];
  }

  function interactionKeyword(ix) {
    if (!ix) return '';
    if (ix.category === '천간합') return '끌림';
    if (ix.category === '지지육합') return '가까워짐';
    if (ix.category === '지지삼합' || ix.category === '지지방합') return '한 방향';
    if (ix.category === '지지충') return ix.pillar === 'day' ? '전환점' : '변동';
    if (ix.category === '천간충') return '언성';
    if (ix.category === '지지형') return '감정 엉킴';
    if (ix.category === '지지파') return '균열';
    if (ix.category === '지지해') return '오해';
    if (ix.type === '복음') return '재회 신호';
    return '';
  }

  function reasonText(month) {
    if (!month.interactions || !month.interactions.length) return '월운 기운이 원국과 완만하게 흐릅니다';
    return month.interactions.slice(0, 3).map(function (ix) { return ix.text; }).join(' · ');
  }

  function monthCopyReport(report) {
    var seed = hashSeed(report);
    report.months.forEach(function (m) {
      var hi = topInteraction(m);
      var sIdx = seed + m.month * 7;
      m.reason = reasonText(m);
      m.ixKeyword = interactionKeyword(hi);
      m.love = {
        keyword: (LOVE_KEYWORD[report.input.gender][m.tenGodGroup] || '흐름') + (m.ixKeyword ? ' · ' + m.ixKeyword : ''),
        line: pick(LOVE_LINES[m.grade], sIdx),
        action: STATUS_ACTION[report.input.loveStatus][m.grade],
        reason: m.reason
      };
      m.fortune = {
        keyword: FORTUNE_KEYWORD[m.tenGodGroup] || '흐름',
        line: pick(FORTUNE_LINES[m.grade], sIdx),
        reason: m.reason
      };
    });
  }

  // ============================================================
  // 3. 연애·재회 리포트 (잠금 해제 영역)
  // ============================================================
  var PARTNER_PLAYBOOK = {
    cool: {
      strategy: [
        { title: '답장 속도에 의미를 싣지 마세요', body: '표현이 적은 사람은 속도보다 «필요한 순간의 존재감»으로 마음이 움직입니다. 연락은 짧게, 대신 용건은 분명하게.' },
        { title: '빈 일정을 먼저 내미세요', body: '말 대신 «같이 보낼 시간»을 약속으로 받아들이는 유형입니다. 금요일 저녁을 일주일 전에 예약해 두세요.' },
        { title: '성과를 콕 집어 칭찬하세요', body: '«고마워»보다 «그때 그 말이 큰 힘이 됐어»처럼 구체적으로. 무심한 사람일수록 정확한 인정에 약합니다.' }
      ],
      taboo: [
        { title: '«왜 답이 없어?» 묻기', body: '확인 요구는 무심한 사람을 더 닫히게 만듭니다. 침묵은 대개 거절이 아니라 회복 시간입니다.' },
        { title: '감정으로 몰아세우기', body: '«그래서 나 어떻게 생각하는데?» 식의 추궁은 관계를 시험으로 바꿉니다.' },
        { title: '주변에 대신 물어보기', body: '친구를 통한 확인은 자존심을 건드립니다. 궁금하면 본인에게 짧게 물으세요.' }
      ]
    },
    warm: {
      strategy: [
        { title: '표현에는 반드시 반응해 주세요', body: '다정한 사람은 온도를 낮추는 침묵을 가장 빠르게 알아챕니다. 받은 만큼 한 마디씩 돌려주세요.' },
        { title: '고마움을 말로 꺼내세요', body: '«네 덕분에 편했어» 한마디가 이 사람의 애정을 다시 채워 줍니다. 아껴 두면 서운함부터 쌓입니다.' },
        { title: '가끔은 당신이 먼저 주도하세요', body: '늘 맞춰주다 지치지 않게, 데이트 코스와 시간은 당신이 정해 주세요. 그게 이 사람에겐 사랑받는 느낌입니다.' }
      ],
      taboo: [
        { title: '답장을 당연하게 여기기', body: '꾸준한 연락은 성격이 아니라 애정입니다. 감사 표현 없이 지나가면 서운함이 쌓입니다.' },
        { title: '감정을 냉정하게 평가하기', body: '«그런 걸로 왜 그래» 한마디가 다정한 사람을 가장 크게 다치게 합니다.' },
        { title: '거리 두기로 밀당하기', body: '표현 많은 상대에게 침묵은 밀당이 아니라 이별 예고로 읽힙니다.' }
      ]
    },
    leading: {
      strategy: [
        { title: '한 발은 맡기고, 한 발은 선을 그으세요', body: '주도하는 사람은 당신의 «선»을 알 때 더 신뢰합니다. 싫은 것과 바쁜 시간을 먼저 말해 두세요.' },
        { title: '대안을 함께 내미세요', body: '«어디 갈래?»보다 «A랑 B 중 어디? 난 A가 끌려»가 이 사람의 속도에 맞습니다.' },
        { title: '판단과 실력을 인정해 주세요', body: '주도권을 뺏는 게 아니라 결과를 인정하는 것. «네 판단이 정확했어»가 마음을 엽니다.' }
      ],
      taboo: [
        { title: '기 싸움으로 받아치기', body: '밀고 당기기로 주도권을 다투면 상대는 «에너지 낭비»라고 판단하고 물러납니다.' },
        { title: '결정을 몰래 바꾸기', body: '약속을 바꿀 땐 반드시 미리. 일방적 변경은 신뢰를 깎습니다.' },
        { title: '무시·회피로 응징하기', body: '연락을 끊는 방식으로 마음을 얻으려 하면 관계가 전쟁이 됩니다.' }
      ]
    },
    pride: {
      strategy: [
        { title: '서운함을 알아는 보되, 캐묻지 마세요', body: '자존심 센 사람은 이유를 추궁하기보다 «많이 불편했겠다»는 한마디에 마음을 엽니다.' },
        { title: '사람들 앞에서 인정해 주세요', body: '사적인 예쁜 말보다 공개석의 존중이 크게 꽂힙니다. «이 사람 판단을 믿어» 한마디면 충분합니다.' },
        { title: '먼저 손 내밀어도 «한 번만»', body: '이 사람은 주도권보다 체면에 약합니다. 당신이 문을 한 번 열면 나머지는 본인이 다 합니다.' }
      ],
      taboo: [
        { title: '아픈 곳 콕 집기', body: '약점을 지적해 이기려 들면 관계에서만 지고 마음은 닫힙니다.' },
        { title: '타인 앞에서 교정하기', body: '사람들 앞의 지적은 자존심을 깎아 오래 기억합니다. 이야기는 둘만 있을 때 꺼내세요.' },
        { title: '읽씹으로 되갚기', body: '같은 방식으로 복수하면 서로가 꺾이지 않는 자존심 싸움만 남습니다.' }
      ]
    },
    unknown: {
      strategy: [
        { title: '상대의 «평소 리듬»을 먼저 관찰하세요', body: '연락 속도, 표현 방식, 약속 취소 여부 세 가지만 보면 성향이 드러납니다. 톤을 맞추는 데서 시작하세요.' },
        { title: '부담 없는 약속 하나로 시작하세요', body: '긴 데이트보다 1시간 커피. 가벼운 약속은 상대의 선택지를 넓혀 줍니다.' },
        { title: '질문은 열린 형태로', body: '«내일 뭐 해?»보다 «이번 주에 기분 전환할 일 있으면 같이 해요»가 답하기 쉬운 질문입니다.' }
      ],
      taboo: [
        { title: '성향을 추측해 결론 내기', body: '«원래 무심하니까…»라고 단정하면 진짜 마음을 건너뛰게 됩니다.' },
        { title: '첫 만남부터 관계 정의 요구', body: '이름부터 정하자고 하면 상대는 부담을 느낍니다. 시선과 시간이 먼저입니다.' },
        { title: '주변 사람을 통한 탐색', body: '소문으로 확인하는 순간 신뢰의 자리가 비어 버립니다. 물어볼 것은 본인에게 직접.' }
      ]
    }
  };

  var MESSAGE_BANK = {
    crush: {
      A: ['요즘 자주 보는데, 얘기해 보면 생각보다 잘 맞는 것 같아.', '네가 추천한 거 보고 나서 계속 네가 생각나.', '이번 주에 시간 되면 커피 한잔? 네가 편한 시간으로.'],
      B: ['너랑 있으면 시간이 빨리 가. 이번 주말 같이 뭐 하자.', '좋아하는 게 생기면 자꾸 떠올라서. 너도 그런 적 있어?', '이번 주에 네가 좋아하는 것 하나 배워 보고 싶어. 알려줄래?'],
      C: ['요즘 뭐 하고 지내? 궁금한 게 생겨서.', '이번 주에 시간 되면 짧게 커피 마시자.', '최근에 간 좋은 곳 있는데, 같이 가 보지 않을래?'],
      tags: ['첫 마음 표현', '주말 약속 제안', '대화 이어가기']
    },
    sseom: {
      A: ['너랑 얘기하면 생각이 정리돼. 다음 주에 같은 시간 어때?', '요즘 네가 좋아하는 게 뭔지 궁금해졌어. 한 번 알려줘.', '이번 주 금요일, 네가 좋아했던 그 집 가고 싶은데 같이 갈래?'],
      B: ['너와 보내는 시간이 요즘 제일 기다려져. 이번 주말 비워 뒀어?', '솔직히 말하면, 너랑 더 가까워지고 싶어. 어렵지 않게 천천히.', '네가 웃는 걸 보면 나도 기분이 좋아져. 다음 데이트 뭐 할까?'],
      C: ['이번 주에 시간 되면 같이 저녁 먹어. 어디가 편해?', '요즘 어떻게 지내? 주말에 짧게라도 만나자.', '우리 요즘 자주 보는데, 다음엔 조금 더 편한 곳에서 보자.'],
      tags: ['데이트 제안', '솔직한 한 마디', '가벼운 확인']
    },
    dating: {
      A: ['요즘 나 많이 바빴지. 미안해. 이번 주말은 내가 다 준비할게.', '고마워. 늘 바로 옆에 있어 줘서.', '우리 요즘 익숙해진 것 같아. 이번 주엔 처음 만난 곳에 가자.'],
      B: ['요즘 네가 제일 편하고 소중해. 오늘도 고마워.', '이번 기념일, 하고 싶었던 거 다 해 주고 싶어. 뭐가 좋아?', '우리 조금 천천히, 더 다정하게 가자. 이번 주에 차 한잔하면서 얘기해.'],
      C: ['이번 주말에 우리 둘만의 시간 만들어 두자. 어디가 좋을지 생각해 봐.', '요즘도 나를 생각나게 하는 게 뭐야? 나는 네가 자꾸 떠올라.', '짧게라도 저녁 산책하자. 요즘 얘기 좀 하고 싶어.'],
      tags: ['리마인드', '고마움 표현', '관계 갱신 제안']
    },
    reunion: {
      A: ['요즘 잘 지내는지 궁금해서. 답장은 늦어도 괜찮아.', '지난번엔 내 표현이 서툴렀어. 오랜만에 커피 한잔 할 수 있을까?', '그동안 생각을 정리해 봤어. 네 소식만 조용히 묻고 싶어서 연락했어.'],
      B: ['새해 복 많이 받았어? 문득 네가 떠올라서.', '지난 일은 접어두고, 올해는 웃으면서 한 번 보자.', '우리 사이, 다시 편하게 이야기해 보고 싶어.'],
      C: ['오랜만이야. 별일 없다면 이번 달에 차 한잔 하자.', '문득 궁금해서 연락해 봤어. 바쁘면 다음에 봐.', '요즘 어떻게 지내? 짧게 안부만 남겨.'],
      tags: ['첫 안부', '관계 재정의', '부담 없는 약속']
    }
  };

  function partnerGroup(pt) {
    if (pt === 'cool' || pt === 'pride') return 'A';
    if (pt === 'warm' || pt === 'leading') return 'B';
    return 'C';
  }

  function buildLoveCopy(report) {
    var input = report.input;
    var status = LOVE_STATUS[input.loveStatus];
    var pt = PARTNER_TYPES[input.partnerType];
    var group = partnerGroup(input.partnerType);
    var b1 = report.summary.bestMonths[0];
    var b2 = report.summary.bestMonths[1];
    var w = report.summary.worstMonth;
    var bestList = report.summary.bestMonths.slice(0, 2);

    // 1) 월별 캘린더
    var calendar = report.months.map(function (m) {
      return {
        month: m.month, stem: m.stem, branch: m.branch, stemHanja: m.stemHanja, branchHanja: m.branchHanja,
        range: m.term.rangeLabel, grade: m.grade, gradeLabel: GRADES[m.grade].label, symbol: GRADES[m.grade].symbol,
        keyword: m.love.keyword, line: m.love.line, action: m.love.action, reason: m.love.reason
      };
    });

    // 2) 상대 성향별 공략/금기 + 지금 상태에 맞춘 한 줄
    var pb = PARTNER_PLAYBOOK[input.partnerType];
    var statusHook = {
      crush: { A: '표현이 적은 상대일수록 «꾸준히 보이는 존재감»이 고백보다 먼저입니다.', B: '다정한 상대에겐 호감을 숨기지 말고 한 번에 한 걸음씩 보여주세요.', C: '성향을 모를 땐 질문을 늘리고, 약속은 가볍게 잡으세요.' },
      sseom: { A: '무심한 상대는 «관계의 이름»을 먼저 꺼내면 도망갑니다. 행동으로 먼저 확인받으세요.', B: '표현 많은 상대는 당신의 대답을 기다립니다. 답은 ' + b1 + '월에, 그 전엔 온도 유지.', C: '썸의 정의는 대화로, 약속은 구체적으로. ' + b1 + '월이 결정의 창입니다.' },
      dating: { A: '서운함을 말로 안 하는 상대일수록 «추측»이 독이 됩니다. 그대로 물어보세요.', B: '표현이 많은 상대일수록 당신의 무표정·짧은 답장을 크게 읽습니다.', C: '오래된 만큼 서로를 안다고 믿기 쉽습니다. 다시 묻고 들어보세요.' },
      reunion: { A: '무심했던 상대와의 재회일수록 «내가 달라졌다»는 걸 말이 아니라 태도로 보여주세요.', B: '다정했던 상대는 아직 마음의 자리가 남아 있을 수 있습니다. 단, 먼저 애원하지 마세요.', C: '과거를 다시 설명하지 말고, 지금의 내 하루를 짧게 전하세요.' }
    }[input.loveStatus][group];

    // 3) 연락 문장
    var bank = MESSAGE_BANK[input.loveStatus];
    var msgs = bank[group].map(function (text, i) {
      return { no: ('0' + (i + 1)), text: text, tag: bank.tags[i] };
    });
    var timingNote = b1 + '월·' + b2 + '월에 보내면 가장 자연스럽습니다. ' + w + '월에는 문장을 꺼내지 마세요.';

    // 4) 세운 근거
    var basisRows = report.pillarList.map(function (p) {
      var hits = report.saeunInteractions.filter(function (ix) { return ix.pillar === p.key; });
      return {
        label: p.label, hanja: p.stemHanja + p.branchHanja, korean: p.stem + p.branch,
        stem: p.stem, stemHanja: p.stemHanja, stemTenGod: p.tenGodStem, stemEl: p.stemEl,
        branch: p.branch, branchHanja: p.branchHanja, branchTenGod: p.tenGodBranch, branchEl: p.branchEl,
        hits: hits,
        hitText: hits.length ? hits.map(function (h) { return h.name; }).join(', ') : '직접 합·충 없음'
      };
    });
    var allHitNames = report.saeunInteractions.map(function (h) { return h.name; });

    return {
      statusLabel: status.label,
      statusSign: status.sign,
      statusIntro: status.intro,
      partnerLabel: pt.label,
      partnerShort: pt.short,
      partnerHook: statusHook,
      headline: loveHeadline(report),
      goldenMonths: bestList,
      goldenText: joinMonths(bestList),
      worstMonth: w,
      calendar: calendar,
      playbook: { strategy: pb.strategy, taboo: pb.taboo },
      messages: msgs,
      timingNote: timingNote,
      basis: {
        rows: basisRows,
        hits: report.saeunInteractions,
        allHitNames: allHitNames,
        summary: '2027년 세운 '
          + report.saeun.stemHanja + report.saeun.branchHanja + '(' + report.saeun.ganji + ')는 '
          + '천간 ' + report.saeun.stem + '(' + report.saeun.tenGod + '), 지지 ' + report.saeun.branch + ' — '
          + (allHitNames.length ? '내 원국과 ' + allHitNames.join(', ') + ' 작용' : '내 원국과 직접적인 합·충 없이 완만하게 흐름')
      }
    };
  }

  // ============================================================
  // 4. 신년운세 리포트 (잠금 해제 영역)
  // ============================================================
  var ORGAN = {
    '목': { part: '간·담·눈과 목 근육', tip: '수면 시간을 일정하게 두고 스트레칭으로 목·어깨를 풀어 주세요.' },
    '화': { part: '심혈관·수면·불면', tip: '카페인을 오후에 끊고 밤 11시 전에 잠자리에 드는 리듬을 만드세요.' },
    '토': { part: '소화기·위장·체중', tip: '식사 시간을 일정하게, 늦은 야식과 과식은 줄이세요.' },
    '금': { part: '폐·호흡기·피부', tip: '환기와 수분 섭취, 미세먼지·한파에 목·기관지를 지키세요.' },
    '수': { part: '신장·방광·허리', tip: '물을 자주 마시고 하체를 따뜻하게 — 무리한 무게·허리 부담을 피하세요.' }
  };

  function argmax(arr, keyFn, exclude) {
    var best = null, bestVal = -Infinity;
    arr.forEach(function (it) {
      if (exclude && exclude.indexOf(it.month) >= 0) return;
      var v = keyFn(it);
      if (v > bestVal) { bestVal = v; best = it; }
    });
    return best;
  }

  function buildFortuneCopy(report) {
    var input = report.input;
    var t = fortuneTheme(report);
    var fav = report.favorable;
    var strength = report.strength;
    var b1 = report.summary.bestMonths[0];
    var b2 = report.summary.bestMonths[1];
    var w = report.summary.worstMonth;
    var bestList = report.summary.bestMonths.slice(0, 2);

    // 월별 흐름
    var months = report.months.map(function (m) {
      return {
        month: m.month, stem: m.stem, branch: m.branch, stemHanja: m.stemHanja, branchHanja: m.branchHanja,
        range: m.term.rangeLabel, grade: m.grade, gradeLabel: GRADES[m.grade].label, symbol: GRADES[m.grade].symbol,
        keyword: m.fortune.keyword, line: m.fortune.line, reason: m.fortune.reason, score: m.score
      };
    });

    // 1월 무료 미리보기 2줄
    var jan = months[0];
    var janPreview = [
      '1월(' + jan.stem + jan.branch + '월 · ' + jan.range + ') · ' + jan.line + '.',
      '키워드 «' + jan.keyword + '» · ' + (jan.grade === 'gold' || jan.grade === 'good'
        ? '새해 일정은 1월 안에 한 번 정리해 두면 2월이 편합니다.'
        : '1월의 결정은 하루 묵혔다가 확인하세요. 2027년의 진짜 승부처는 ' + b1 + '월입니다.')
    ];

    // 재물·직업·건강 주의 월 (카테고리별 1순위 + 보조)
    var monthsArr = report.months;
    var finFn = function (m) {
      var bonus = (m.tenGodGroup === '재성' ? 16 : (m.tenGodGroup === '식상' ? 6 : 0))
        + (fav.bad.indexOf(m.branchEl) >= 0 ? 10 : 0)
        + m.interactions.filter(function (ix) { return ['지지충', '지지파', '지지해', '지지형'].indexOf(ix.category) >= 0; }).length * 7;
      return (100 - m.score) + bonus;
    };
    var careerFn = function (m) {
      var bonus = (m.tenGodGroup === '관성' ? 16 : (m.tenGodGroup === '인성' ? 5 : 0))
        + m.interactions.filter(function (ix) { return ix.pillar === 'month' && (ix.category === '지지충' || ix.category === '천간충'); }).length * 16
        + m.interactions.filter(function (ix) { return ix.category === '천간충'; }).length * 8;
      return (100 - m.score) + bonus;
    };
    var healthFn = function (m) {
      var bonus = (fav.bad.indexOf(m.branchEl) >= 0 ? 12 : 0)
        + (fav.bad.indexOf(m.stemEl) >= 0 ? 8 : 0)
        + m.interactions.filter(function (ix) { return ['지지형', '지지해'].indexOf(ix.category) >= 0; }).length * 10;
      return (100 - m.score) + bonus;
    };
    var finPick = argmax(monthsArr, finFn, []);
    var careerPick = argmax(monthsArr, careerFn, [finPick.month]);
    var healthPick = argmax(monthsArr, healthFn, [finPick.month, careerPick.month]);
    var finPick2 = argmax(monthsArr, finFn, [finPick.month]);
    var careerPick2 = argmax(monthsArr, careerFn, [careerPick.month]);
    var healthPick2 = argmax(monthsArr, healthFn, [healthPick.month]);

    function hitText(m, cats) {
      var hits = m.interactions.filter(function (ix) { return cats.indexOf(ix.category) >= 0; });
      return hits.length ? hits[0] : null;
    }
    function monthLabel(m) { return m.month + '월(' + m.stem + m.branch + '월)'; }

    // 재물
    var finHit = hitText(finPick, ['지지충', '지지파', '지지해', '지지형']);
    var finLine;
    if (finPick.tenGodGroup === '재성') {
      finLine = '월운에 재성(' + finPick.tenGod + ')이 들어와 돈이 오가기 쉬운 달입니다. 들어오는 만큼 새는 지출도 커지니 카드·구독·할부부터 정리하세요.';
    } else if (finHit) {
      finLine = '원국과 ' + finHit.name + ' — 예상 못 한 지출(수리·의료·경조사)이 생기기 쉬운 달입니다. 비상금 한 달 치를 먼저 확보하세요.';
    } else {
      finLine = '월운 흐름이 무거운 달 — 100만 원 이상 결제는 하루 묵혔다가 결정하세요.';
    }
    // 직업
    var carHitMonth = hitText(careerPick, ['지지충', '천간충']);
    var carHitStem = careerPick.interactions.filter(function (ix) { return ix.category === '천간충'; })[0];
    var carLine;
    if (carHitMonth && carHitMonth.pillar === 'month') {
      carLine = '월지(일터의 자리)와 ' + carHitMonth.name + ' — 업무 환경·역할이 바뀌는 신호입니다. 말보다 문서로 남기세요.';
    } else if (careerPick.tenGodGroup === '관성') {
      carLine = '관성(' + careerPick.tenGod + ')이 들어와 책임·평가가 몰리는 달입니다. 새 업무를 떠안기 전에 우선순위를 문서로 합의하세요.';
    } else if (carHitStem) {
      carLine = '천간 ' + carHitStem.name + ' — 윗사람·동료와 말이 엇갈리기 쉬운 달입니다. 구두 지시는 카톡으로 확인해 남기세요.';
    } else {
      carLine = '일정이 꼬이기 쉬운 달 — 서두른 제안·이직 통보는 피하고 마감을 앞당겨 두세요.';
    }
    // 건강
    var organEl = fav.bad.indexOf(healthPick.branchEl) >= 0 ? healthPick.branchEl : (fav.bad.indexOf(healthPick.stemEl) >= 0 ? healthPick.stemEl : healthPick.branchEl);
    var organ = ORGAN[organEl];
    var healthHit = hitText(healthPick, ['지지형', '지지해']);
    var healthLine = monthLabel(healthPick) + '은 ' + E.EL_NAME[organEl] + '(' + organEl + ') 기운이 예민해지는 달입니다. ' + organ.part + ' 쪽이 약해지기 쉽습니다. '
      + (healthHit ? healthHit.name + '까지 겹쳐 스트레스성 불면·소화불량에 주의하고, ' : '') + organ.tip;

    var cautions = {
      finance: { title: '재물', months: [finPick.month, finPick2.month], others: [finPick2.month], primary: monthLabel(finPick), primaryMonth: finPick.month, text: finLine },
      career: { title: '직업', months: [careerPick.month, careerPick2.month], others: [careerPick2.month], primary: monthLabel(careerPick), primaryMonth: careerPick.month, text: carLine },
      health: { title: '건강', months: [healthPick.month, healthPick2.month], others: [healthPick2.month], primary: monthLabel(healthPick), primaryMonth: healthPick.month, text: healthLine, element: organEl, organ: organ.part }
    };

    // 올해 피해야 할 선택 3가지
    var badEl = (fav.bad[0] || '토');
    var worstM = monthsArr.filter(function (m) { return m.month === w; })[0];
    var dangerMonth = (report.summary.cautionMonths.indexOf(w) >= 0 ? w : (report.summary.cautionMonths[0] || w));
    var spendMonth = cautions.finance.months.filter(function (m) { return m !== dangerMonth; })[0] || cautions.finance.months[0];
    var avoid = [
      {
        no: '01',
        title: dangerMonth + '월의 충동 결정',
        body: dangerMonth + '월(' + monthsArr[dangerMonth - 1].stem + monthsArr[dangerMonth - 1].branch + '월)은 판단이 흐려지기 쉬운 달입니다. 이직·계약·큰 결제·고백은 ' + b1 + '월로 미루세요.'
      },
      {
        no: '02',
        title: '지인 권유·수익 보장 투자',
        body: '올해는 ' + E.EL_NAME[badEl] + '(' + badEl + ') 기운이 과해 «빠른 수익» 유혹에 약해지는 해입니다. 원금 보장이 없거나 말로만 약속하는 투자·동업은 거절하세요.'
      },
      {
        no: '03',
        title: spendMonth + '월의 보증·과소비',
        body: spendMonth + '월(' + monthsArr[spendMonth - 1].stem + monthsArr[spendMonth - 1].branch + '월)은 지갑이 열리기 쉬운 달입니다. 빌려주기·보증·할부는 «다음 달에»를 규칙으로 두세요.'
      }
    ];

    return {
      headline: fortuneHeadline(report),
      theme: t.theme, key: t.key, subject: t.subject,
      goldenMonths: bestList, goldenText: joinMonths(bestList), worstMonth: w,
      janPreview: janPreview,
      months: months,
      cautions: cautions,
      avoid: avoid,
      basis: {
        saeunSummary: '2027년 세운 ' + report.saeun.stemHanja + report.saeun.branchHanja + '(' + report.saeun.ganji + ') = ' + report.saeun.stem + '(' + report.saeun.tenGod + '), ' + report.saeun.branch,
        goodElements: fav.good, badElements: fav.bad,
        strengthLabel: strength.label, strengthPct: strength.pct
      }
    };
  }

  // ============================================================
  // 5. 공유 카드용 문구 & 공통 요약
  // ============================================================
  function buildShareCopy(report, trackCopy) {
    var d = report.dayMaster;
    var b1 = report.summary.bestMonths[0];
    var b2 = report.summary.bestMonths[1];
    var w = report.summary.worstMonth;
    var metaLine, chip;
    if (report.input.track === 'love') {
      metaLine = '일간 ' + d.stemHanja + '(' + d.stem + ') · ' + report.strength.label + ' · 골든타임 ' + b1 + '월·' + b2 + '월';
      chip = LOVE_STATUS[report.input.loveStatus].sign + ' ' + LOVE_STATUS[report.input.loveStatus].label;
    } else {
      metaLine = '일간 ' + d.stemHanja + '(' + d.stem + ') · ' + report.strength.label + ' · 기회 ' + b1 + '월 / 주의 ' + w + '월';
      chip = '2027 키워드 · ' + fortuneTheme(report).theme;
    }
    return {
      eyebrow: '2027 丁未年 · ' + (report.input.track === 'love' ? '연애·재회 판정' : '신년운세'),
      headline: trackCopy.headline,
      pillars: report.pillarList.map(function (p) { return p.stemHanja + p.branchHanja; }),
      pillarsKo: report.pillarList.map(function (p) { return p.stem + p.branch; }),
      dayMasterHanja: d.stemHanja, dayMaster: d.stem,
      metaLine: metaLine,
      chip: chip,
      footer: '2027 만세력 · saju-2027',
      disclaimer: '오락·참고용 · 실제 만세력(24절기) 계산'
    };
  }

  function enrich(report) {
    monthCopyReport(report);
    var copy = {};
    if (report.input.track === 'love') {
      copy.love = buildLoveCopy(report);
      copy.headline = copy.love.headline;
    } else {
      copy.fortune = buildFortuneCopy(report);
      copy.headline = copy.fortune.headline;
    }
    copy.share = buildShareCopy(report, copy);
    copy.price = PRICE;
    copy.demoCode = DEMO_CODE;
    report.copy = copy;
    return report;
  }

  return {
    DEMO_CODE: DEMO_CODE,
    PRICE: PRICE,
    LOVE_STATUS: LOVE_STATUS,
    PARTNER_TYPES: PARTNER_TYPES,
    GRADES: GRADES,
    build: function (rawInput) {
      var report = E.buildReport(rawInput);
      return enrich(report);
    },
    enrich: enrich
  };
});
