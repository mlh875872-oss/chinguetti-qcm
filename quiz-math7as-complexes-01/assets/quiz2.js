(function () {
  var data = window.QUIZ_DATA;
  var i = 0, score = 0;
  var root = document.getElementById('quiz');
  var L = data.labels;

  var GOOD = L.praises || ['أحسنت! 🎉'];
  var BAD = L.encourages || ['لا بأس! 💪'];
  var CONFETTI = ['🎉', '⭐', '✨', '🌟', '👏'];

  var questionBank = data.questions;
  function shuffle(items) {
    var result = items.slice();
    for (var j = result.length - 1; j > 0; j--) {
      var k = Math.floor(Math.random() * (j + 1));
      var temp = result[j]; result[j] = result[k]; result[k] = temp;
    }
    return result;
  }
  function resetOrder() {
    data.questions = shuffle(questionBank).map(function (q) {
      if (!q.choices) return q;
      var order = shuffle(q.choices.map(function (_, ix) { return ix; }));
      return Object.assign({}, q, {
        choices: order.map(function (ix) { return q.choices[ix]; }),
        answer: order.indexOf(q.answer)
      });
    });
  }

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function renderProgress() {
    var pct = (i / data.questions.length) * 100;
    document.getElementById('bar').style.width = pct + '%';
    const count = document.getElementById('count');
    count.replaceChildren(L.question + ' ');
    const fraction = document.createElement('bdi');
    fraction.dir = 'ltr';
    fraction.textContent = Math.min(i + 1, data.questions.length) + ' / ' + data.questions.length;
    count.append(fraction);
  }

  function confetti(card) {
    for (var k = 0; k < 14; k++) {
      var s = document.createElement('span');
      s.className = 'confetti';
      s.textContent = pick(CONFETTI);
      s.style.right = (10 + Math.random() * 80) + '%';
      s.style.top = (20 + Math.random() * 40) + '%';
      s.style.setProperty('--dx', (Math.random() * 200 - 100) + 'px');
      s.style.setProperty('--dy', (-(60 + Math.random() * 120)) + 'px');
      card.appendChild(s);
      (function (el) { setTimeout(function () { el.remove(); }, 1200); })(s);
    }
  }

  function setMixedText(el, text) {
    const math = /[^\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff]+/gu;
    let last = 0;
    for (const m of text.matchAll(math)) {
      if (m.index > last) el.append(text.slice(last, m.index));
      const part = m[0];
      const trimmed = part.trim().replace(/\.$/, '');
      const start = part.indexOf(trimmed);
      if (/[a-zA-Z0-9√θ]/.test(trimmed)) {
        el.append(part.slice(0, start));
        const mathSpan = document.createElement('bdi');
        mathSpan.className = 'cplx-math';
        mathSpan.dir = 'ltr';
        mathSpan.textContent = trimmed;
        el.append(mathSpan, part.slice(start + trimmed.length));
      } else { el.append(part); }
      last = m.index + part.length;
    }
    el.append(text.slice(last));
  }

  function newCard(q) {
    var html = '<div class="card">' +
      (q.img ? '<img class="ill-img" alt="">' : '') +
      (q.emoji ? '<div class="emoji-banner"></div>' : '') +
      '<div class="question"></div>' +
      '<div class="hint"></div>' +
      '<div class="body"></div>' +
      '<div class="explain"></div>' +
      '<button class="next-btn" style="display:none"></button>' +
      '</div>';
    root.innerHTML = html;
    var card = root.querySelector('.card');
    if (q.img) card.querySelector('.ill-img').src = q.img;
    if (q.emoji) card.querySelector('.emoji-banner').textContent = q.emoji;
    setMixedText(card.querySelector('.question'), q.q);
    return card;
  }

  function showFeedback(card, q, good) {
    if (good) { score++; confetti(card); }
    var ex = card.querySelector('.explain');
    ex.innerHTML = '';
    var v = document.createElement('div');
    v.className = 'verdict ' + (good ? 'ok' : 'ko');
    v.textContent = good ? pick(GOOD) : pick(BAD);
    var t = document.createElement('div');
    setMixedText(t, q.explain);
    ex.appendChild(v); ex.appendChild(t);
    ex.classList.add('show');
    var next = card.querySelector('.next-btn');
    next.style.display = 'block';
    next.textContent = (i + 1 < data.questions.length) ? L.next : L.result;
    next.addEventListener('click', function () {
      i++;
      if (i < data.questions.length) renderQuestion(); else renderScore();
    });
  }

  function lockButtons(list, answerIdx) {
    list.forEach(function (b, j) {
      b.disabled = true;
      if (j === answerIdx) b.classList.add('correct');
    });
  }

  function renderChoice(card, q) {
    var box = card.querySelector('.body');
    var wrap = document.createElement('div');
    wrap.className = 'choices';
    var buttons = [];
    q.choices.forEach(function (c, idx) {
      var b = document.createElement('button');
      b.className = 'choice';
      if (!/[\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff]/u.test(c)) b.dir = 'ltr';
      setMixedText(b, c);
      b.addEventListener('click', function () {
        lockButtons(buttons, q.answer);
        if (idx !== q.answer) b.classList.add('wrong');
        showFeedback(card, q, idx === q.answer);
      });
      buttons.push(b);
      wrap.appendChild(b);
    });
    box.appendChild(wrap);
  }

  function renderImageChoice(card, q) {
    var box = card.querySelector('.body');
    var grid = document.createElement('div');
    grid.className = 'img-grid';
    var buttons = [];
    q.options.forEach(function (opt, idx) {
      var b = document.createElement('button');
      b.className = 'img-choice';
      var im;
      if (opt.e) { im = document.createElement('div'); im.className = 'emoji-big'; im.textContent = opt.e; }
      else { im = document.createElement('img'); im.src = opt.img; im.alt = opt.label; }
      var cap = document.createElement('span');
      cap.textContent = opt.label;
      b.appendChild(im); b.appendChild(cap);
      b.addEventListener('click', function () {
        lockButtons(buttons, q.answer);
        if (idx !== q.answer) b.classList.add('wrong');
        showFeedback(card, q, idx === q.answer);
      });
      buttons.push(b);
      grid.appendChild(b);
    });
    box.appendChild(grid);
  }

  function renderTF(card, q) {
    var box = card.querySelector('.body');
    var row = document.createElement('div');
    row.className = 'tf-row';
    var buttons = [];
    [[true, L.tfTrue], [false, L.tfFalse]].forEach(function (pair, idx) {
      var b = document.createElement('button');
      b.className = 'tf-btn';
      b.textContent = pair[1];
      b.addEventListener('click', function () {
        var good = pair[0] === q.answer;
        buttons.forEach(function (x) {
          x.disabled = true;
          if ((x === buttons[0]) === q.answer) x.classList.add('correct');
        });
        if (!good) b.classList.add('wrong');
        showFeedback(card, q, good);
      });
      buttons.push(b);
      row.appendChild(b);
    });
    box.appendChild(row);
  }

  function renderTap(card, q) {
    card.querySelector('.hint').textContent = L.tapHint;
    var box = card.querySelector('.body');
    var wrap = document.createElement('div');
    wrap.className = 'tapwrap';
    var im = document.createElement('img');
    im.src = q.img;
    im.alt = '';
    wrap.appendChild(im);
    var zones = [];
    var answered = false;
    q.zones.forEach(function (z, idx) {
      var b = document.createElement('button');
      b.className = 'tapzone';
      b.style.right = z.x + '%';
      b.style.top = z.y + '%';
      b.style.width = z.w + '%';
      b.style.height = z.h + '%';
      b.setAttribute('aria-label', (L.zoneLabel || 'منطقة') + ' ' + (idx + 1));
      b.addEventListener('click', function () {
        if (answered) return;
        answered = true;
        zones.forEach(function (x, j) {
          x.disabled = true;
          if (j === q.answer) x.classList.add('correct');
        });
        var good = idx === q.answer;
        if (!good) b.classList.add('wrong');
        showFeedback(card, q, good);
      });
      zones.push(b);
      wrap.appendChild(b);
    });
    box.appendChild(wrap);
  }

  function renderMatch(card, q) {
    card.querySelector('.hint').textContent = L.matchHint;
    var box = card.querySelector('.body');
    var wrap = document.createElement('div');
    wrap.className = 'match-wrap';
    var colA = document.createElement('div');
    var colB = document.createElement('div');
    colA.className = 'match-col';
    colB.className = 'match-col';
    var mistake = false;
    var matched = 0;
    var selA = null;
    var order = q.pairs.map(function (_, j) { return j; });
    for (var s = order.length - 1; s > 0; s--) {
      var r = Math.floor(Math.random() * (s + 1));
      var tmp = order[s]; order[s] = order[r]; order[r] = tmp;
    }
    q.pairs.forEach(function (p, j) {
      var a = document.createElement('button');
      a.className = 'match-item';
      a.textContent = p.a;
      a.addEventListener('click', function () {
        if (a.classList.contains('matched')) return;
        colA.querySelectorAll('.match-item').forEach(function (x) { x.classList.remove('sel'); });
        a.classList.add('sel');
        selA = j;
      });
      colA.appendChild(a);
    });
    order.forEach(function (pairIdx) {
      var p = q.pairs[pairIdx];
      var b = document.createElement('button');
      b.className = 'match-item';
      b.textContent = p.b;
      b.addEventListener('click', function () {
        if (b.classList.contains('matched') || selA === null) return;
        var aEl = colA.children[selA];
        if (selA === pairIdx) {
          aEl.classList.add('matched'); aEl.classList.remove('sel');
          b.classList.add('matched');
          selA = null;
          matched++;
          if (matched === q.pairs.length) showFeedback(card, q, !mistake);
        } else {
          mistake = true;
          b.classList.add('shake');
          aEl.classList.add('shake');
          setTimeout(function () {
            b.classList.remove('shake');
            aEl.classList.remove('shake');
            aEl.classList.remove('sel');
          }, 400);
          selA = null;
        }
      });
      colB.appendChild(b);
    });
    wrap.appendChild(colA); wrap.appendChild(colB);
    box.appendChild(wrap);
  }

  function renderQuestion() {
    renderProgress();
    var q = data.questions[i];
    var card = newCard(q);
    var type = q.type || 'choice';
    if (type === 'image') renderImageChoice(card, q);
    else if (type === 'tf') renderTF(card, q);
    else if (type === 'tap') renderTap(card, q);
    else if (type === 'match') renderMatch(card, q);
    else renderChoice(card, q);
  }

  function renderScore() {
    document.getElementById('bar').style.width = '100%';
    document.getElementById('count').textContent = '';
    var total = data.questions.length;
    var msg = score === total ? L.m1 : (score >= total * 0.7 ? L.m2 : (score >= total * 0.4 ? L.m3 : L.m4));
    var n = Math.max(1, Math.round((score / total) * 5));
    var stars = '★'.repeat(n) + '☆'.repeat(5 - n);
    root.innerHTML = '<div class="card score-box">' +
      '<div class="stars">' + stars + '</div>' +
      '<div class="score-num">' + score + ' / ' + total + '</div>' +
      '<div class="score-msg"></div>' +
      '<button class="restart-btn"></button>' +
      '</div>';
    root.querySelector('.score-msg').textContent = msg;
    if (score === total) confetti(root.querySelector('.card'));
    var errors = document.createElement('p');
    errors.textContent = 'عدد الأخطاء: ' + (total - score) + ' / ' + total;
    var rb = root.querySelector('.restart-btn');
    rb.before(errors);
    rb.textContent = L.restart;
    rb.addEventListener('click', function () { i = 0; score = 0; resetOrder(); renderQuestion(); });
  }

  resetOrder();
  renderQuestion();
})();

