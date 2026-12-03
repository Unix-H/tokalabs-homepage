// Types out the intro headline and paragraph.
// The text itself is edited in index.html; this file only animates it.

(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var targets = Array.prototype.slice.call(
    document.querySelectorAll('.intro h1, .intro p')
  );

  if (reduce || !targets.length) {
    root.classList.remove('js');
    return;
  }

  // Timing (ms)
  var START_DELAY = 300;   // wait before the headline starts
  var HEADLINE_SPEED = 80; // per character, headline
  var TEXT_SPEED = 24;     // per character, paragraph
  var GAP = 250;           // pause between headline and paragraph
  var CARET_LINGER = 1500; // how long the caret blinks after the last line

  function prepare(el) {
    // Keep the class of any inline span (e.g. coloured parts of the wordmark).
    var parts = [];
    el.childNodes.forEach(function (node) {
      if (node.nodeName.toLowerCase() === 'svg') { parts.push({ node: node }); return; }
      parts.push({ text: node.textContent, cls: node.nodeType === 1 ? node.className : '' });
    });
    var text = el.textContent.trim();
    if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', text);
    el.textContent = '';
    var chars = [];
    parts.forEach(function (p, pi) {
      if (p.node) {
        var w = document.createElement('span');
        w.className = 'ch';
        w.appendChild(p.node);
        el.appendChild(w);
        chars.push(w);
        return;
      }
      var t = p.text;
      if (pi === 0) t = t.replace(/^\s+/, '');
      if (pi === parts.length - 1) t = t.replace(/\s+$/, '');
      for (var i = 0; i < t.length; i++) {
        var s = document.createElement('span');
        s.className = 'ch' + (p.cls ? ' ' + p.cls : '');
        s.setAttribute('aria-hidden', 'true');
        s.textContent = t.charAt(i);
        el.appendChild(s);
        chars.push(s);
      }
    });
    el.classList.add('typed');
    return chars;
  }

  var caret = document.createElement('span');
  caret.className = 'caret';
  caret.setAttribute('aria-hidden', 'true');

  var lines = targets.map(function (el, i) {
    return { el: el, chars: prepare(el), speed: i === 0 ? HEADLINE_SPEED : TEXT_SPEED };
  });

  function typeLine(index) {
    if (index >= lines.length) {
      setTimeout(function () { caret.remove(); }, CARET_LINGER);
      return;
    }
    var line = lines[index];
    var n = 0;
    line.el.insertBefore(caret, line.chars[0] || null);

    (function step() {
      if (n >= line.chars.length) {
        setTimeout(function () { typeLine(index + 1); }, GAP);
        return;
      }
      line.chars[n].classList.add('on');
      n++;
      line.el.insertBefore(caret, line.chars[n] || null);
      setTimeout(step, line.speed);
    })();
  }

  setTimeout(function () { typeLine(0); }, START_DELAY);
})();
