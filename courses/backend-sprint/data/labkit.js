/* Small helpers shared by every lab. Labs build their own HTML and redraw on each change. */
window.K = (function () {
  const timers = [];

  function every(fn, ms) {
    const id = setInterval(fn, ms);
    timers.push(id);
    return id;
  }

  function after(fn, ms) {
    const id = setTimeout(fn, ms);
    timers.push(id);
    return id;
  }

  function stop(id) {
    clearInterval(id);
    clearTimeout(id);
  }

  // Called by the router whenever the page changes, so no lab keeps running in the background.
  function stopAll() {
    timers.forEach(stop);
    timers.length = 0;
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  // Standard lab layout: controls, the picture, and a plain-words log of what happened.
  function shell(root, controlsHtml) {
    root.innerHTML =
      '<div class="lab">' +
      '<div class="lab-ctl">' + controlsHtml + '</div>' +
      '<div class="lab-stage"></div>' +
      '<div class="lab-log"><span class="lbl">What just happened</span><ol aria-live="polite"></ol></div>' +
      '</div>';
    const stage = root.querySelector('.lab-stage');
    const list = root.querySelector('.lab-log ol');

    function log(msg, kind) {
      const li = document.createElement('li');
      if (kind) li.className = kind;
      li.innerHTML = msg;
      list.prepend(li);
      while (list.children.length > 12) list.lastChild.remove();
    }

    function clearLog() {
      list.innerHTML = '';
    }

    function onAct(handler) {
      root.addEventListener('click', function (e) {
        const b = e.target.closest('[data-act]');
        if (!b || !root.contains(b)) return;
        handler(b.dataset.act, b);
      });
    }

    function onInput(handler) {
      root.addEventListener('input', function (e) {
        if (e.target.dataset && e.target.dataset.in) handler(e.target.dataset.in, e.target);
      });
      root.addEventListener('change', function (e) {
        if (e.target.dataset && e.target.dataset.in && e.target.type !== 'range') handler(e.target.dataset.in, e.target);
      });
    }

    return { root: root, stage: stage, log: log, clearLog: clearLog, onAct: onAct, onInput: onInput };
  }

  function btn(label, act, solid) {
    return '<button type="button" class="btn' + (solid ? ' solid' : '') + '" data-act="' + act + '">' + label + '</button>';
  }

  // A row of choices where exactly one is active.
  function seg(name, options, current) {
    return '<span class="seg" role="group">' + options.map(function (o) {
      return '<button type="button" class="chip" data-act="' + name + ':' + o[0] + '" aria-pressed="' + (o[0] === current) + '">' + o[1] + '</button>';
    }).join('') + '</span>';
  }

  function setSeg(root, name, value) {
    root.querySelectorAll('[data-act^="' + name + ':"]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.act === name + ':' + value));
    });
  }

  function slider(label, key, min, max, value, step) {
    return '<label class="sl">' + label + ' <input type="range" data-in="' + key + '" min="' + min + '" max="' + max + '" step="' + (step || 1) + '" value="' + value + '"><output data-out="' + key + '">' + value + '</output></label>';
  }

  function check(label, key, on) {
    return '<label class="ck"><input type="checkbox" data-in="' + key + '"' + (on ? ' checked' : '') + '> ' + label + '</label>';
  }

  function setOut(root, key, text) {
    const o = root.querySelector('[data-out="' + key + '"]');
    if (o) o.textContent = text;
  }

  function stat(label, value, kind) {
    return '<div class="stat' + (kind ? ' ' + kind : '') + '"><b>' + value + '</b>' + label + '</div>';
  }

  function hbar(fraction, kind) {
    const pct = Math.max(0, Math.min(1, fraction)) * 100;
    return '<span class="hbar' + (kind ? ' ' + kind : '') + '"><i style="width:' + pct.toFixed(1) + '%"></i></span>';
  }

  // Simple string hash (FNV-1a) so labs can place keys the same way every time.
  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    // final mixing step (from MurmurHash3) so similar strings land far apart
    h ^= h >>> 16;
    h = Math.imul(h, 0x85ebca6b);
    h ^= h >>> 13;
    h = Math.imul(h, 0xc2b2ae35);
    h ^= h >>> 16;
    return h >>> 0;
  }

  const COLORS = ['#00a862', '#3b6fd8', '#d63c22', '#c58a00', '#8a4fd6', '#0f9bb0', '#d6457f', '#5b7a1a', '#7a5b3a', '#4a4d55'];

  return {
    every: every, after: after, stop: stop, stopAll: stopAll, esc: esc, shell: shell, btn: btn, seg: seg, setSeg: setSeg,
    slider: slider, check: check, setOut: setOut, stat: stat, hbar: hbar, hash: hash, COLORS: COLORS
  };
})();
