/* visit counter: no cookies, no personal data, fails silently */
(function(){try{var p=location.pathname.split('/').filter(Boolean),s=p[p.length-1]||'index';
if(!/^[a-z0-9-]+$/i.test(s))return;
var k='v_'+s;if(window.sessionStorage&&sessionStorage.getItem(k))return;if(window.sessionStorage)sessionStorage.setItem(k,'1');
var d=new Date().toISOString().slice(0,10),b='https://abacus.jasoncameron.dev/hit/cq-e668ee3c/';
new Image().src=b+s+'_'+d;new Image().src=b+s+'_total';}catch(e){}})();
(function () {
  var data = window.QUIZ_DATA;
  var i = 0, score = 0, answered = false;
  var root = document.getElementById('quiz');
  var L = data.labels;

  function renderProgress() {
    var pct = (i / data.questions.length) * 100;
    document.getElementById('bar').style.width = pct + '%';
    document.getElementById('count').textContent =
      L.question + ' ' + Math.min(i + 1, data.questions.length) + ' / ' + data.questions.length;
  }

  function renderQuestion() {
    answered = false;
    renderProgress();
    var q = data.questions[i];
    var html = '<div class="card">' +
      '<div class="question"></div>' +
      '<div class="choices"></div>' +
      '<div class="explain"></div>' +
      '<button class="next-btn" style="display:none"></button>' +
      '</div>';
    root.innerHTML = html;
    root.querySelector('.question').textContent = q.q;
    if (q.svg) {
      var ill = document.createElement('div');
      ill.className = 'illustration';
      ill.innerHTML = q.svg;
      var cardEl = root.querySelector('.card');
      cardEl.insertBefore(ill, cardEl.querySelector('.question'));
    }
    var box = root.querySelector('.choices');
    q.choices.forEach(function (c, idx) {
      var b = document.createElement('button');
      b.className = 'choice';
      b.textContent = c;
      b.addEventListener('click', function () { pick(idx, b, q); });
      box.appendChild(b);
    });
  }

  function pick(idx, btn, q) {
    if (answered) return;
    answered = true;
    var buttons = root.querySelectorAll('.choice');
    buttons.forEach(function (b, j) {
      b.disabled = true;
      if (j === q.answer) b.classList.add('correct');
    });
    var good = idx === q.answer;
    if (good) score++;
    if (!good) btn.classList.add('wrong');
    var ex = root.querySelector('.explain');
    ex.innerHTML = '';
    var v = document.createElement('div');
    v.className = 'verdict ' + (good ? 'ok' : 'ko');
    v.textContent = good ? L.good : L.bad;
    var t = document.createElement('div');
    t.textContent = q.explain;
    ex.appendChild(v); ex.appendChild(t);
    ex.classList.add('show');
    var next = root.querySelector('.next-btn');
    next.style.display = 'block';
    next.textContent = (i + 1 < data.questions.length) ? L.next : L.result;
    next.addEventListener('click', function () {
      i++;
      if (i < data.questions.length) renderQuestion(); else renderScore();
    });
  }

  function renderScore() {
    document.getElementById('bar').style.width = '100%';
    document.getElementById('count').textContent = '';
    var total = data.questions.length;
    var msg = score === total ? L.m1 : (score >= total * 0.7 ? L.m2 : (score >= total * 0.4 ? L.m3 : L.m4));
    var stars = '★'.repeat(Math.max(1, Math.round((score / total) * 5))) + '☆'.repeat(5 - Math.max(1, Math.round((score / total) * 5)));
    root.innerHTML = '<div class="card score-box">' +
      '<div class="stars">' + stars + '</div>' +
      '<div class="score-num">' + score + ' / ' + total + '</div>' +
      '<div class="score-msg"></div>' +
      '<button class="restart-btn"></button>' +
      '</div>';
    root.querySelector('.score-msg').textContent = msg;
    var rb = root.querySelector('.restart-btn');
    rb.textContent = L.restart;
    rb.addEventListener('click', function () { i = 0; score = 0; renderQuestion(); });
  }

  renderQuestion();
})();

/* LTR isolation for numbers/equations inside RTL pages + no emoji banner on maths quizzes */
(function () {
  if ((document.documentElement.dir || '').toLowerCase() !== 'rtl') return;
  var RE = /[0-9A-Za-z\[(][0-9A-Za-z\s.,:°%\/·\[\]()…²³⁴⁵⁶⁷⁸⁹¹⁰^]*(?:[0-9A-Za-z°%=\])…²³⁴⁵⁶⁷⁸⁹¹⁰]|\.\.\.)|[0-9A-Za-z]/g;
  if (/quiz-math/.test(location.pathname)) {
    var st = document.createElement('style');
    st.textContent = '.emoji-banner{display:none!important}';
    document.head.appendChild(st);
  }
  var busy = false;
  function fix(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), list = [], n;
    while ((n = w.nextNode())) {
      var p = n.parentNode;
      if (!p || p.nodeName === 'BDI' || p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE') continue;
      if (p.classList && p.classList.contains('emoji-banner')) continue;
      RE.lastIndex = 0;
      if (RE.test(n.nodeValue)) list.push(n);
    }
    list.forEach(function (t) {
      var s = t.nodeValue, frag = document.createDocumentFragment(), last = 0, m;
      RE.lastIndex = 0;
      while ((m = RE.exec(s))) {
        if (m.index > last) frag.appendChild(document.createTextNode(s.slice(last, m.index)));
        var b = document.createElement('bdi');
        b.setAttribute('dir', 'ltr');
        b.style.unicodeBidi = 'isolate';
        b.textContent = m[0].replace(/([0-9]) (?=[0-9])/g, '$1\u00a0');
        frag.appendChild(b);
        last = m.index + m[0].length;
      }
      if (last < s.length) { var tail = s.slice(last); if (/^[؟?!،؛:.,)]/.test(tail)) tail = '\u2060' + tail; frag.appendChild(document.createTextNode(tail)); }
      t.parentNode.replaceChild(frag, t);
    });
  }

  var AR=/[؀-ۿݐ-ݿﭐ-﻿]/;
  function dirFix(){
    document.querySelectorAll('.question,.choice,.explain,[class*=explain]').forEach(function(el){
      var t=(el.textContent||'').trim();
      if(t && !AR.test(t)) el.setAttribute('dir','ltr');
    });
  }
  function run() {
    if (busy) return; busy = true;
    try { fix(document.body); dirFix(); } finally { busy = false; }
  }
  new MutationObserver(function () { run(); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  run();
})();
