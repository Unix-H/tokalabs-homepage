// Draws the hero wordmark in (index.html), then fades in the intro text word by word.
// The text itself is edited in the HTML; this file only animates it.

(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var targets = Array.prototype.slice.call(
    document.querySelectorAll('.intro h1:not(.wordmark), .intro p')
  );

  // ---- Hero wordmark ----
  // Times are seconds from page load. Each letter stroke carries its own start
  // time in data-t (index.html). Plays once per browser session.
  var GLOW = false;      // green pulse on "labs" after it is written
  var DRAW = 0.32;       // seconds one stroke takes to draw
  var WORD_END = 2.5;    // when the last stroke has finished

  function playWordmark(h1, done) {
    var svg = h1.querySelector('svg');
    var o = svg.querySelector('.wm-o');
    var smile = svg.querySelector('.wm-smile');
    var dot = svg.querySelector('.wm-dot');
    var strokes = Array.prototype.slice.call(svg.querySelectorAll('.d'));
    var labs = strokes.filter(function (p) { return p.parentNode.getAttribute('stroke') === 'var(--accent)'; });
    strokes.forEach(function (p) {
      p.len = p.getTotalLength() + 2;
      p.start = parseFloat(p.getAttribute('data-t'));
      p.style.strokeDasharray = p.len;
    });

    function seg(t, a, b) { return Math.max(0, Math.min(1, (t - a) / (b - a))); }
    function easeOut(x) { return 1 - Math.pow(1 - x, 3); }
    function easeInOut(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
    function overshoot(x) { var c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }

    function frame(t) {
      // The "o" pops in large at the middle of the word, then settles into its place.
      var pop = overshoot(seg(t, 0.05, 0.55));
      var move = easeInOut(seg(t, 0.70, 1.15));
      var x = 554 + (134 - 554) * move;
      var y = 128 + (150 - 128) * move;
      var s = (2.4 + (1 - 2.4) * move) * pop;
      o.setAttribute('transform', 'translate(' + x + ' ' + y + ') scale(' + s + ')');
      var open = easeOut(seg(t, 0.40, 0.70));
      smile.setAttribute('transform', 'scale(' + open + ' ' + (0.3 + 0.7 * open) + ')');
      strokes.forEach(function (p) {
        var k = easeOut(seg(t, p.start, p.start + DRAW));
        p.style.strokeDashoffset = p.len * (1 - k);
        p.style.opacity = k > 0 ? 1 : 0;
      });
      dot.setAttribute('r', Math.max(0, 11 * overshoot(seg(t, 1.86, 2.10))));
      if (GLOW) {
        var g = Math.sin(seg(t, 2.15, 2.9) * Math.PI);
        labs.forEach(function (p) { p.style.filter = g > 0.01 ? 'drop-shadow(0 0 ' + (22 * g) + 'px rgba(43,255,136,' + (0.7 * g) + '))' : ''; });
      }
    }

    function finish() {
      // Back to the markup as written: the finished logo.
      o.setAttribute('transform', 'translate(134 150)');
      smile.removeAttribute('transform');
      dot.setAttribute('r', 11);
      strokes.forEach(function (p) { p.removeAttribute('style'); });
    }

    var end = GLOW ? 2.95 : WORD_END;
    var t0 = null;
    var told = false;
    frame(0);
    h1.classList.add('ready');
    requestAnimationFrame(function tick(now) {
      if (t0 === null) t0 = now;
      var t = (now - t0) / 1000;
      if (!told && t >= WORD_END) { told = true; done(); }
      if (t >= end) { finish(); return; }
      frame(t);
      requestAnimationFrame(tick);
    });
  }

  var wordmark = document.querySelector('.intro h1.wordmark');
  var seen = false;
  try { seen = sessionStorage.getItem('intro') === '1'; sessionStorage.setItem('intro', '1'); } catch (e) {}
  if (/[?&]replay/.test(location.search)) seen = false; // ?replay forces the intro (used by the A/B page)

  if (reduce) {
    root.classList.remove('js');
    return;
  }

  // Timing (ms)
  var START_DELAY = 100;   // wait before the first word
  var WORD_GAP = 60;       // delay between one word starting and the next
  var LINE_GAP = 120;      // pause between the headline and the paragraph

  // Splits the text into words. The words fade up one after another (see .w in style.css).
  function prepare(el) {
    var text = el.textContent.trim().replace(/\s+/g, ' ');
    if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', text);
    el.textContent = '';
    var words = [];
    text.split(' ').forEach(function (word, i) {
      if (i) el.appendChild(document.createTextNode(' '));
      var s = document.createElement('span');
      s.className = 'w';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = word;
      el.appendChild(s);
      words.push(s);
    });
    el.classList.add('typed');
    return words;
  }

  var lines = targets.map(prepare);

  function reveal(index) {
    if (index >= lines.length) return;
    var words = lines[index];
    words.forEach(function (w, i) {
      setTimeout(function () { w.classList.add('on'); }, i * WORD_GAP);
    });
    setTimeout(function () { reveal(index + 1); }, words.length * WORD_GAP + LINE_GAP);
  }

  function start() { setTimeout(function () { reveal(0); }, START_DELAY); }

  if (wordmark && !seen) {
    playWordmark(wordmark, start);
  } else {
    if (wordmark) wordmark.classList.add('ready');
    start();
  }
})();
