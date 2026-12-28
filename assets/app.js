/* ==========================================================================
   中国近现代史纲要 · 忧郁背题
   纯原生 JS，无依赖；题库在 assets/questions.js 中
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     雨夜启动页
     ------------------------------------------------------------------------ */
  (function () {
    var el = document.getElementById('splash');
    if (!el) return;

    var seen = false;
    try {
      seen = sessionStorage.getItem('jindaishiSplash') === '1';
    } catch (e) {}

    if (seen) {
      el.remove();
      return;
    }

    try {
      sessionStorage.setItem('jindaishiSplash', '1');
    } catch (e) {}

    el.style.display = 'flex';

    var LINES = [
      '历史不是过去，是还没有结束的现在。',
      '1840 年的海风，吹到了今天。',
      '有些条约签在纸上，有些写进了命运。',
      '所有战争，最后都落在普通人身上。',
      '山河破碎的时候，总有人先醒。',
      '他们替后来的我们，走过了长夜。',
      '旧纸上的字，还没有干。',
      '有些问题，一百年后仍在回答。',
      '时间是条单行道，历史却总在回头。',
      '那些没有等到黎明的人，把黎明留给了我们。',
      '每一道背过的题，都是替未来的自己留的灯。',
      '长夜将尽，故纸未寒。'
    ];

    var lineEl = document.getElementById('spLine');
    var li = Math.floor(Math.random() * LINES.length);
    if (lineEl) lineEl.textContent = LINES[li];

    var rot = setInterval(function () {
      if (!lineEl) return;
      lineEl.classList.add('fade');
      setTimeout(function () {
        li = (li + 1) % LINES.length;
        lineEl.textContent = LINES[li];
        lineEl.classList.remove('fade');
      }, 750);
    }, 3600);

    var cv = document.getElementById('spCv');
    var raf = 0;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    try {
      if (cv && cv.getContext) {
        var ctx = cv.getContext('2d');
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        var W = cv.clientWidth || window.innerWidth;
        var H = cv.clientHeight || window.innerHeight;
        cv.width = W * dpr;
        cv.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        var drops = Array.from({ length: Math.max(46, Math.round(W / 7)) }, function () {
          return {
            x: Math.random() * W,
            y: Math.random() * H,
            len: 9 + Math.random() * 24,
            sp: 18 + Math.random() * 46,
            wind: -0.18 + Math.random() * 0.14,
            a: 0.025 + Math.random() * 0.10
          };
        });

        var nodes = Array.from({ length: 22 }, function () {
          return {
            x: Math.random() * W,
            y: Math.random() * H,
            vx: (Math.random() - 0.5) * 4.5,
            vy: (Math.random() - 0.5) * 4.5,
            r: 0.7 + Math.random() * 1.3,
            ph: Math.random() * Math.PI * 2
          };
        });

        var last = 0;
        var t = 0;

        var drawFrame = function (dt) {
          t += dt;
          ctx.clearRect(0, 0, W, H);

          // 远处若隐若现的节点与连线，像一组没有结束的调用栈
          for (var n = 0; n < nodes.length; n++) {
            var node = nodes[n];
            node.x += node.vx * dt;
            node.y += node.vy * dt;
            if (node.x < 0 || node.x > W) node.vx *= -1;
            if (node.y < 0 || node.y > H) node.vy *= -1;
          }

          for (var i = 0; i < nodes.length; i++) {
            var a = nodes[i];
            for (var j = i + 1; j < nodes.length; j++) {
              var b = nodes[j];
              var dx = a.x - b.x;
              var dy = a.y - b.y;
              var d = Math.hypot(dx, dy);
              if (d < 170) {
                var al = (1 - d / 170) * 0.075 * (0.55 + 0.45 * Math.sin(t * 0.55 + a.ph));
                if (al <= 0) continue;
                ctx.strokeStyle = 'rgba(132,158,192,' + al.toFixed(4) + ')';
                ctx.lineWidth = 0.6;
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.stroke();
              }
            }

            var na = 0.10 + 0.05 * Math.sin(t * 0.7 + a.ph);
            ctx.fillStyle = 'rgba(154,178,208,' + Math.max(0, na).toFixed(4) + ')';
            ctx.beginPath();
            ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
            ctx.fill();
          }

          // 一圈慢慢散开的信号，像没有回应的调用
          var pulse = (t % 4.4) / 4.4;
          if (pulse < 0.98) {
            ctx.strokeStyle = 'rgba(142,168,200,' + (0.085 * (1 - pulse)).toFixed(4) + ')';
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.arc(W * 0.5, H * 0.63, 10 + pulse * Math.min(W, H) * 0.55, 0, Math.PI * 2);
            ctx.stroke();
          }

          // 雨
          ctx.lineCap = 'round';
          ctx.lineWidth = 1;
          for (var k = 0; k < drops.length; k++) {
            var drop = drops[k];
            drop.y += drop.sp * dt;
            drop.x += drop.wind * drop.sp * dt;
            if (drop.y > H + 34) {
              drop.y = -34;
              drop.x = Math.random() * W;
            }
            ctx.strokeStyle = 'rgba(150,175,205,' + drop.a.toFixed(4) + ')';
            ctx.beginPath();
            ctx.moveTo(drop.x, drop.y);
            ctx.lineTo(drop.x + drop.wind * drop.len, drop.y + drop.len);
            ctx.stroke();
          }
        };

        var frame = function (ts) {
          var dt = Math.min(50, ts - (last || ts)) / 1000;
          last = ts;
          drawFrame(dt);
          raf = requestAnimationFrame(frame);
        };

        if (reduce) {
          drawFrame(0);
        } else {
          raf = requestAnimationFrame(frame);
        }
      }
    } catch (e) {}

    var closed = false;
    var close = function () {
      if (closed) return;
      closed = true;
      clearInterval(rot);
      if (raf) cancelAnimationFrame(raf);
      el.classList.add('out');
      setTimeout(function () {
        el.remove();
      }, 960);
    };

    el.addEventListener('click', close);
    setTimeout(close, 5200);
  })();

  var app = document.getElementById('app');
  if (app) app.style.display = 'block';

  var $ = function (selector) { return document.querySelector(selector); };

  var BANK_DATA = window.JINDAISHI_QUIZ;
  if (!BANK_DATA || !Array.isArray(BANK_DATA.items)) {
    if (app) {
      app.innerHTML = '<div class="paper" style="margin-top:40px">题库数据加载失败，请检查 assets/questions.js。</div>';
    }
    return;
  }

  var BANK = BANK_DATA.items;
  var CHAPTERS = BANK_DATA.chapters || [];
  var TOTAL = BANK.length;

  var TYPE_LABEL = {
    mc: '单选',
    multi: '多选',
    short: '简答'
  };

  var TYPE_ORDER = ['all', 'mc', 'multi', 'short'];
  var TYPE_LABELS = {
    all: '全部',
    mc: '单选',
    multi: '多选',
    short: '简答'
  };

  var LEVEL_LABELS = {
    all: '全部难度',
    base: '基础',
    adv: '进阶'
  };

  var store = {
    get: function (key, fallback) {
      try {
        var raw = localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (e) {
        return fallback;
      }
    },
    set: function (key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (e) {}
    }
  };

  var esc = function (value) {
    var div = document.createElement('div');
    div.textContent = String(value == null ? '' : value);
    return div.innerHTML;
  };

  var chapters = CHAPTERS.map(function (c) { return c.ch; });
  var chapterName = {};
  var chapterShort = {};
  var chapterCounts = {};
  CHAPTERS.forEach(function (chapter) {
    chapterName[chapter.ch] = chapter.name;
    chapterShort[chapter.ch] = chapter.short;
    chapterCounts[chapter.ch] = BANK.filter(function (q) { return q.ch === chapter.ch; }).length;
  });

  var typeCounts = { all: TOTAL };
  TYPE_ORDER.forEach(function (key) {
    if (key !== 'all') {
      typeCounts[key] = BANK.filter(function (q) { return q.kind === key; }).length;
    }
  });

  var baseN = BANK.filter(function (q) { return q.d === 'base'; }).length;
  var advN = BANK.filter(function (q) { return q.d === 'adv'; }).length;

  var SEEN_KEY = 'jindaishiSeen.v1';
  var seen = store.get(SEEN_KEY, {});
  if (!seen || typeof seen !== 'object') seen = {};

  var selCh = new Set(chapters);
  var kind = 'all';
  var level = 'all';
  var order = 'seq';
  var scope = 'new';
  var list = [];
  var idx = 0;
  var hideAns = false;
  var revealed = true;

  var MOODS = [
    '旧纸上的字，还没有干。',
    '有些问题，一百年后仍在回答。',
    '山河破碎的时候，总有人先醒。',
    '他们替我们，走过了长夜。',
    '历史不重复，但押韵。',
    '所有条约，最后都落在普通人身上。',
    '长夜将尽，故纸未寒。',
    '读史的人，站在无数人的尽头。',
    '没有哪一代人是容易的。',
    '从鸦片战争到今天，不过一百八十多年。',
    '有些答案，要用一生去写。',
    '每一道背过的题，都是替未来的自己留的灯。',
    '过去没有过去，它只是换了一个名字。',
    '历史课上的一页，是很多人的一生。',
    '如果不知道来路，就不知道去处。',
    '山河无恙，是因为有人曾替我们负重。',
    '所有的觉醒，都从一次疼痛开始。',
    '有些名字，课本上只有一行，背后是一生。',
    '今天也是历史。',
    '我们在历史里，等一个更好的明天。'
  ];

  function shuffled(array) {
    var copy = array.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var temp = copy[i];
      copy[i] = copy[j];
      copy[j] = temp;
    }
    return copy;
  }

  function show(id) {
    var screens = document.querySelectorAll('.screen');
    for (var i = 0; i < screens.length; i++) {
      screens[i].classList.toggle('on', screens[i].id === id);
    }
    window.scrollTo({ top: 0 });
  }

  function mood() {
    return MOODS[Math.floor(Math.random() * MOODS.length)];
  }

  /* ------------------------------------------------------------------------
     首页筛选
     ------------------------------------------------------------------------ */

  function buildChapters() {
    var allOn = selCh.size === chapters.length;
    var html = '<button class="chip' + (allOn ? ' on' : '') + '" type="button" data-all="1">全部</button>';
    CHAPTERS.forEach(function (chapter) {
      html += '<button class="chip' + (selCh.has(chapter.ch) ? ' on' : '') + '" type="button" data-ch="' +
        chapter.ch + '">' + esc(chapter.short) + ' <em>' + chapterCounts[chapter.ch] + '</em></button>';
    });
    $('#chs').innerHTML = html;
  }

  $('#chs').addEventListener('click', function (event) {
    var button = event.target.closest('.chip');
    if (!button) return;

    if (button.dataset.all) {
      var on = !button.classList.contains('on');
      selCh.clear();
      if (on) chapters.forEach(function (ch) { selCh.add(ch); });
    } else {
      var ch = Number(button.dataset.ch);
      if (selCh.has(ch)) selCh.delete(ch);
      else selCh.add(ch);
    }

    buildChapters();
    refreshHome();
  });

  function buildKinds() {
    $('#kinds').innerHTML = TYPE_ORDER.map(function (key) {
      return '<button class="chip' + (kind === key ? ' on' : '') + '" type="button" data-k="' +
        key + '">' + TYPE_LABELS[key] + ' <em>' + typeCounts[key] + '</em></button>';
    }).join('');
  }

  $('#kinds').addEventListener('click', function (event) {
    var button = event.target.closest('.chip');
    if (!button) return;
    kind = button.dataset.k;
    buildKinds();
    refreshHome();
  });

  function buildLevels() {
    $('#levels').innerHTML = [
      ['all', '全部难度', TOTAL],
      ['base', '基础', baseN],
      ['adv', '进阶', advN]
    ].map(function (row) {
      return '<button class="chip' + (level === row[0] ? ' on' : '') + '" type="button" data-lv="' +
        row[0] + '">' + row[1] + ' <em>' + row[2] + '</em></button>';
    }).join('');
  }

  $('#levels').addEventListener('click', function (event) {
    var button = event.target.closest('.chip');
    if (!button) return;
    level = button.dataset.lv;
    buildLevels();
    refreshHome();
  });

  $('#orders').addEventListener('click', function (event) {
    var button = event.target.closest('.chip');
    if (!button) return;
    order = button.dataset.order;
    var chips = $('#orders').querySelectorAll('.chip');
    for (var i = 0; i < chips.length; i++) chips[i].classList.toggle('on', chips[i] === button);
    refreshHome();
  });

  $('#scopes').addEventListener('click', function (event) {
    var button = event.target.closest('.chip');
    if (!button) return;
    scope = button.dataset.scope;
    var chips = $('#scopes').querySelectorAll('.chip');
    for (var i = 0; i < chips.length; i++) chips[i].classList.toggle('on', chips[i] === button);
    refreshHome();
  });

  function filteredPool(useScope) {
    return BANK.filter(function (q) {
      return selCh.has(q.ch) &&
        (kind === 'all' || q.kind === kind) &&
        (level === 'all' || q.d === level) &&
        (!useScope || scope === 'all' || !seen[q.id]);
    });
  }

  function seenCount() {
    return BANK.filter(function (q) { return !!seen[q.id]; }).length;
  }

  function refreshHome() {
    var done = seenCount();
    var percent = TOTAL ? Math.round(done / TOTAL * 100) : 0;

    $('#progFill').style.width = (done / TOTAL * 100) + '%';
    $('#progTxt').textContent = '已背 ' + done + ' / ' + TOTAL + '（剩 ' + (TOTAL - done) + ' 道）';
    $('#progPct').textContent = done ? percent + '%' : '';

    var pool = filteredPool(true);
    $('#go').textContent = pool.length ? '开始背题（' + pool.length + ' 道）' : '没有可背的题';
    $('#homeStats').textContent = '当前筛选 ' + pool.length + ' 道' + (scope === 'new' ? '（未背）' : '');
  }

  $('#subCounts').textContent = TOTAL + ' 道题：单选 ' + typeCounts.mc + ' · 多选 ' + typeCounts.multi +
    ' · 简答 ' + typeCounts.short;

  $('#mood').textContent = mood();
  $('#mood').addEventListener('click', function () {
    $('#mood').textContent = mood();
  });

  $('#resetSeen').addEventListener('click', function () {
    if (!seenCount()) {
      alert('还没有背题记录。');
      return;
    }
    if (!confirm('清空已背记录？\n\n已背的题会重新进入「只背没背过的」范围。')) return;
    seen = {};
    store.set(SEEN_KEY, seen);
    refreshHome();
  });

  if (/MicroMessenger|QQ\/|DingTalk|Weibo/i.test(navigator.userAgent) && !/WindowsWechat/i.test(navigator.userAgent)) {
    var wxbar = $('#wxbar');
    if (wxbar) wxbar.style.display = 'block';
  }

  /* ------------------------------------------------------------------------
     背题
     ------------------------------------------------------------------------ */

  function start() {
    if (!selCh.size) {
      alert('至少选一个章节。');
      return;
    }

    var pool = filteredPool(true);
    if (!pool.length) {
      alert(scope === 'new'
        ? '这个范围里的题已经背完了。\n\n切到「全部题目」，或点「重置背题进度」。'
        : '这些筛选条件下没有题目。');
      return;
    }

    if (order === 'rand') pool = shuffled(pool);
    list = pool;
    idx = 0;
    hideAns = false;
    revealed = true;

    renderStudy();
    show('s-study');
  }

  function renderTag(q) {
    var seenBadge = seen[q.id] ? '<span class="bd seen">已背</span>' : '';
    var levelBadge = q.d === 'adv'
      ? '<span class="bd adv">进阶</span>'
      : '<span class="bd base">基础</span>';

    $('#tag').innerHTML =
      '<span>' + esc(chapterName[q.ch] || '') + '</span>' +
      '<span class="sep">·</span>' +
      '<span>' + esc(q.kl) + '</span>' +
      '<span class="sep">·</span>' +
      '<span>原题 ' + esc(q.no) + '</span>' +
      levelBadge + seenBadge;
  }

  function answerText(q) {
    if (q.kind === 'mc') {
      var option = (q.options || []).filter(function (row) {
        return row[0] === q.answer;
      })[0];
      return q.answer + '. ' + (option ? option[1] : '');
    }
    if (q.kind === 'multi') {
      var correct = (q.options || []).filter(function (row) {
        return q.answer.indexOf(row[0]) !== -1;
      });
      return q.answer.split('').join('、') + '（' + correct.map(function (row) {
        return row[0] + '. ' + row[1];
      }).join('；') + '）';
    }
    return q.answer;
  }

  function renderOptions(q) {
    var box = $('#opts');
    if (!q.options || !q.options.length) {
      box.innerHTML = '';
      return;
    }

    box.innerHTML = q.options.map(function (row) {
      return '<div class="opt" data-key="' + esc(row[0]) + '">' +
        '<span class="letter">' + esc(row[0]) + '</span>' +
        '<span class="txt">' + esc(row[1]) + '</span></div>';
    }).join('');
  }

  function updateOptionHighlight(showAnswer) {
    var q = list[idx];
    if (!q) return;
    var options = document.querySelectorAll('#opts .opt');
    for (var i = 0; i < options.length; i++) {
      var option = options[i];
      option.classList.toggle('correct', showAnswer && q.answer.indexOf(option.dataset.key) !== -1);
    }
  }

  function renderAnswer(q) {
    var ans = $('#ans');
    ans.innerHTML = '<span class="al">参考答案</span>';

    var body = document.createElement('div');
    body.className = 'bodytx';

    if (q.kind === 'prog') {
      var pre = document.createElement('pre');
      pre.className = 'codeblock';
      pre.tabIndex = 0;
      pre.textContent = q.answer;
      body.appendChild(pre);
    } else {
      body.textContent = answerText(q);
    }

    ans.appendChild(body);
  }

  function renderExplanation(q) {
    var exp = $('#exp');
    exp.innerHTML = '<b>解析</b>';

    var body = document.createElement('div');
    body.className = 'bodytx';
    body.textContent = q.explanation || '';
    exp.appendChild(body);
  }

  function updateMarkBtn() {
    var q = list[idx];
    if (!q) return;
    var marked = !!seen[q.id];
    $('#markBtn').textContent = marked ? '已背 ✓（点一下取消）' : '背会了 ✓';
    $('#markBtn').classList.toggle('marked', marked);
  }

  function updateStudyMeta() {
    var hiddenNow = hideAns && !revealed;
    var tail = idx === list.length - 1 ? '（已到最后一题，可点「筛选」换一组）' : '';

    if (hiddenNow) {
      $('#studyMeta').textContent = '答案已遮住：先在心里回忆，再点「显示答案」对照。';
    } else if (hideAns) {
      $('#studyMeta').textContent = '答案已显示；下一题仍保持遮住模式，点「取消遮住」可退出。' + tail;
    } else {
      $('#studyMeta').textContent = '答案已展开，滚一滚、背一背；键盘 ← → 也能翻。' + tail;
    }
  }

  function renderReveal() {
    var showAnswer = !hideAns || revealed;
    $('#ans').style.display = showAnswer ? '' : 'none';
    $('#exp').style.display = showAnswer ? '' : 'none';
    $('#revealBtn').style.display = showAnswer ? 'none' : 'block';
    $('#markBtn').style.display = showAnswer ? '' : 'none';
    updateOptionHighlight(showAnswer);
    updateStudyMeta();
  }

  function renderStudy() {
    if (!list.length) return;
    var q = list[idx];

    $('#fill').style.width = ((idx + 1) / list.length * 100) + '%';
    $('#nums').textContent = (idx + 1) + '/' + list.length;
    renderTag(q);

    $('#stem').textContent = q.q;

    var codeBox = $('#codeBox');
    if (q.code) {
      codeBox.hidden = false;
      codeBox.textContent = q.code;
    } else {
      codeBox.hidden = true;
      codeBox.textContent = '';
    }

    renderOptions(q);
    renderAnswer(q);
    renderExplanation(q);
    updateMarkBtn();
    renderReveal();

    $('#prev').disabled = idx === 0;
    $('#next').disabled = idx === list.length - 1;
    $('#next').textContent = idx === list.length - 1 ? '到底了' : '下一题';

    $('#hideBtn').textContent = hideAns ? '取消遮住' : '遮住答案';
    $('#hideBtn').classList.toggle('on', hideAns);
  }

  function go(n) {
    if (n < 0 || n >= list.length) return;
    idx = n;
    revealed = !hideAns;
    renderStudy();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  $('#go').addEventListener('click', start);
  $('#methods').addEventListener('click', function () { show('s-methods'); });
  $('#methodsBack').addEventListener('click', function () { show('s-start'); refreshHome(); });
  $('#methodsBack2').addEventListener('click', function () { show('s-start'); refreshHome(); });
  $('#prev').addEventListener('click', function () { go(idx - 1); });
  $('#next').addEventListener('click', function () { go(idx + 1); });
  $('#filterBtn').addEventListener('click', function () { show('s-start'); refreshHome(); });
  $('#closeStudy').addEventListener('click', function () { show('s-start'); refreshHome(); });

  $('#hideBtn').addEventListener('click', function () {
    hideAns = !hideAns;
    revealed = !hideAns;
    renderStudy();
  });

  $('#revealBtn').addEventListener('click', function () {
    revealed = true;
    renderReveal();
  });

  $('#markBtn').addEventListener('click', function () {
    var q = list[idx];
    if (!q) return;
    if (seen[q.id]) delete seen[q.id];
    else seen[q.id] = Date.now();
    store.set(SEEN_KEY, seen);
    refreshHome();
    renderStudy();
  });

  document.addEventListener('keydown', function (event) {
    if (!$('#s-study').classList.contains('on')) return;
    if (event.target && (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA' || event.target.isContentEditable)) return;
    if (event.key === 'ArrowLeft') go(idx - 1);
    if (event.key === 'ArrowRight') go(idx + 1);
  });

  /* 手机左右滑动翻题 */
  (function () {
    var sx = 0;
    var sy = 0;
    var tracking = false;
    var card = $('#qcard');
    if (!card) return;

    card.addEventListener('touchstart', function (event) {
      if (event.touches.length !== 1) return;
      sx = event.touches[0].clientX;
      sy = event.touches[0].clientY;
      tracking = true;
    }, { passive: true });

    card.addEventListener('touchend', function (event) {
      if (!tracking) return;
      tracking = false;
      var touch = event.changedTouches[0];
      if (!touch) return;
      var dx = touch.clientX - sx;
      var dy = touch.clientY - sy;
      if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.8) {
        if (dx < 0) go(idx + 1);
        else go(idx - 1);
      }
    }, { passive: true });
  })();

  buildChapters();
  buildKinds();
  buildLevels();
  refreshHome();
})();
