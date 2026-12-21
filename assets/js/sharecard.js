/*!
 * SajuShareCard — 9:16 인스타 스토리·카톡 공유용 카드 (Canvas 1080×1920)
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SajuShareCard = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  var W = 1080, H = 1920;
  var THEMES = {
    love: {
      bgTop: '#3A0D17', bgBottom: '#5A1623', glow: 'rgba(201, 162, 87, 0.20)', glow2: 'rgba(185, 112, 123, 0.18)',
      ink: '#F8EFDF', inkSoft: 'rgba(248, 239, 223, 0.72)', gold: '#D6B36F', goldSoft: 'rgba(214, 179, 111, 0.45)',
      seal: '#9B2C35', tile: 'rgba(255, 244, 228, 0.05)', tileDay: 'rgba(214, 179, 111, 0.12)', line: 'rgba(214, 179, 111, 0.32)'
    },
    fortune: {
      bgTop: '#15110E', bgBottom: '#2A2118', glow: 'rgba(165, 138, 84, 0.18)', glow2: 'rgba(162, 38, 27, 0.16)',
      ink: '#F5ECDB', inkSoft: 'rgba(245, 236, 219, 0.70)', gold: '#C7A96B', goldSoft: 'rgba(199, 169, 107, 0.42)',
      seal: '#A2261B', tile: 'rgba(245, 236, 219, 0.045)', tileDay: 'rgba(199, 169, 107, 0.12)', line: 'rgba(199, 169, 107, 0.30)'
    }
  };
  var SERIF = '"Noto Serif KR", "Noto Serif CJK KR", "Nanum Myeongjo", serif';
  var SANS = '"Noto Sans KR", "Noto Sans CJK KR", "Apple SD Gothic Neo", sans-serif';

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function wrapLines(ctx, text, maxWidth) {
    // 어절 단위 우선, 한 어절이 넘치면 글자 단위로 쪼갬
    var words = text.split(' ');
    var lines = [];
    var cur = '';
    words.forEach(function (word) {
      var candidate = cur ? cur + ' ' + word : word;
      if (ctx.measureText(candidate).width <= maxWidth) { cur = candidate; return; }
      if (cur) { lines.push(cur); cur = ''; }
      if (ctx.measureText(word).width <= maxWidth) { cur = word; return; }
      var chunk = '';
      for (var i = 0; i < word.length; i++) {
        var test = chunk + word[i];
        if (ctx.measureText(test).width > maxWidth && chunk) { lines.push(chunk); chunk = word[i]; }
        else chunk = test;
      }
      cur = chunk;
    });
    if (cur) lines.push(cur);
    return lines;
  }

  function draw(canvas, report) {
    var track = report.input.track;
    var T = THEMES[track] || THEMES.love;
    var copy = report.copy;
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext('2d');
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'center';

    // 배경
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, T.bgTop); g.addColorStop(1, T.bgBottom);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    var rg = ctx.createRadialGradient(W * 0.88, H * 0.10, 20, W * 0.88, H * 0.10, 760);
    rg.addColorStop(0, T.glow); rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    var rg2 = ctx.createRadialGradient(W * 0.08, H * 0.86, 20, W * 0.08, H * 0.86, 680);
    rg2.addColorStop(0, T.glow2); rg2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg2; ctx.fillRect(0, 0, W, H);

    // 배경 워터마크 한자
    ctx.save();
    ctx.globalAlpha = 0.045;
    ctx.fillStyle = T.ink;
    ctx.font = '900 720px ' + SERIF;
    ctx.fillText(track === 'love' ? '緣' : '運', W - 110, H - 210);
    ctx.restore();

    // 이중 프레임
    ctx.strokeStyle = T.goldSoft; ctx.lineWidth = 2.5;
    roundRect(ctx, 46, 46, W - 92, H - 92, 30); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.lineWidth = 1.5;
    roundRect(ctx, 64, 64, W - 128, H - 128, 22); ctx.stroke();

    // 모서리 장식 다이아
    [[46, 46], [W - 46, 46], [46, H - 46], [W - 46, H - 46]].forEach(function (pt) {
      ctx.save(); ctx.translate(pt[0], pt[1]); ctx.rotate(Math.PI / 4);
      ctx.fillStyle = T.bgTop; ctx.fillRect(-14, -14, 28, 28);
      ctx.strokeStyle = T.gold; ctx.lineWidth = 3; ctx.strokeRect(-10, -10, 20, 20);
      ctx.restore();
    });

    // 상단 인장 + eyebrow
    var sealX = 118, sealY = 120, sealS = 88;
    ctx.fillStyle = T.seal; roundRect(ctx, sealX, sealY, sealS, sealS, 14); ctx.fill();
    ctx.fillStyle = '#F7EFDF'; ctx.font = '700 40px ' + SERIF; ctx.textAlign = 'center';
    ctx.fillText('丁', sealX + sealS / 2, sealY + 40); ctx.fillText('未', sealX + sealS / 2, sealY + 78);

    ctx.textAlign = 'right';
    if ('letterSpacing' in ctx) ctx.letterSpacing = '6px';
    ctx.fillStyle = T.gold; ctx.font = '600 31px ' + SANS;
    ctx.fillText(copy.share.eyebrow, W - 118, sealY + 56);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

    // 헤드라인 (판정 한 줄)
    var hl = copy.share.headline;
    var fontSize = hl.length <= 30 ? 92 : (hl.length <= 42 ? 80 : 70);
    ctx.fillStyle = T.ink; ctx.textAlign = 'center';
    ctx.font = '900 ' + fontSize + 'px ' + SERIF;
    var lines = wrapLines(ctx, hl, 880);
    // 너무 길면 폰트 살짝 축소
    if (lines.length > 4) {
      fontSize = 62; ctx.font = '900 ' + fontSize + 'px ' + SERIF;
      lines = wrapLines(ctx, hl, 880);
    }
    var lineH = Math.round(fontSize * 1.42);
    var blockH = lines.length * lineH;
    var startY = 400 + (80 - Math.min(80, blockH * 0.08));
    lines.forEach(function (line, i) {
      ctx.fillText(line, W / 2, startY + i * lineH);
    });

    // 구분선 ◆
    var dy = startY + blockH + 10;
    ctx.strokeStyle = T.line; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(W / 2 - 190, dy); ctx.lineTo(W / 2 - 34, dy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W / 2 + 34, dy); ctx.lineTo(W / 2 + 190, dy); ctx.stroke();
    ctx.save(); ctx.translate(W / 2, dy); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = T.gold; ctx.fillRect(-9, -9, 18, 18); ctx.restore();

    // 사주 4주 타일
    var pillars = copy.share.pillars;
    var ko = copy.share.pillarsKo;
    var labels = ['연주', '월주', '일주', '시주'];
    var n = pillars.length;
    var tileW = 176, tileH = 232, gap = 22;
    var totalW = n * tileW + (n - 1) * gap;
    var tx0 = (W - totalW) / 2;
    var ty0 = dy + 70;
    for (var i = 0; i < n; i++) {
      var x = tx0 + i * (tileW + gap);
      var isDay = (i === 2);
      roundRect(ctx, x, ty0, tileW, tileH, 20);
      ctx.fillStyle = isDay ? T.tileDay : T.tile; ctx.fill();
      ctx.strokeStyle = isDay ? T.gold : T.line; ctx.lineWidth = isDay ? 3 : 1.6; ctx.stroke();
      ctx.fillStyle = T.inkSoft; ctx.font = '500 25px ' + SANS;
      ctx.fillText(labels[i] + (isDay ? ' · 日干' : ''), x + tileW / 2, ty0 + 48);
      ctx.fillStyle = isDay ? T.gold : T.ink;
      ctx.font = '800 78px ' + SERIF;
      ctx.fillText(pillars[i][0], x + tileW / 2, ty0 + 140);
      ctx.fillText(pillars[i][1], x + tileW / 2, ty0 + 212);
      if (isDay) {
        // korean small below
      }
    }
    // 한글 간지 캡션
    ctx.fillStyle = T.inkSoft; ctx.font = '500 30px ' + SANS;
    if ('letterSpacing' in ctx) ctx.letterSpacing = '10px';
    ctx.fillText(ko.join('  ·  '), W / 2, ty0 + tileH + 54);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

    // 메타 라인 (일간·강약·타이밍)
    var meta = copy.share.metaLine;
    ctx.font = '600 34px ' + SANS;
    var metaW = ctx.measureText(meta).width + 84;
    var pillW = Math.min(900, metaW);
    var pillY = ty0 + tileH + 96;
    roundRect(ctx, (W - pillW) / 2, pillY, pillW, 78, 39);
    ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fill();
    ctx.strokeStyle = T.line; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = T.ink; ctx.fillText(meta, W / 2, pillY + 52);

    // 상태/키워드 칩
    ctx.fillStyle = T.gold; ctx.font = '600 32px ' + SANS;
    ctx.fillText(copy.share.chip, W / 2, pillY + 152);

    // 하단 브랜드 + 고지
    var by = H - 240;
    ctx.strokeStyle = T.line; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(150, by - 58); ctx.lineTo(W - 150, by - 58); ctx.stroke();
    ctx.fillStyle = T.ink; ctx.font = '700 34px ' + SERIF;
    if ('letterSpacing' in ctx) ctx.letterSpacing = '4px';
    ctx.fillText(copy.share.footer, W / 2, by + 4);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    ctx.fillStyle = T.inkSoft; ctx.font = '400 25px ' + SANS;
    ctx.fillText(copy.share.disclaimer, W / 2, by + 54);
  }

  return { draw: draw, W: W, H: H, THEMES: THEMES };
});
