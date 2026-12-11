// Zenith Streaming's in-frame script. Injected at document start into every
// frame of the player's WebView (the patched WebView adds it to all frames).
// In the server's frames it:
//   1. finds the stream's <video> (not ads, previews or trailers),
//   2. reports its state to the app,
//   3. applies the app's commands,
//   4. hides the server's own controls on request (and restores them),
//   5. starts playback on its own when the app asks (Next episode),
//   6. says so when a server can't play the title,
//   7. finds the qualities the server's player has, and switches between them.
// Everything goes to the top frame (wrapper.html) over postMessage, tagged
// with this player's token; protocol.ts checks it there.
(function () {
  var TOKEN = '__ZP_TOKEN__';
  if (window.__zpFrame) return;
  window.__zpFrame = true;

  // Pop-ups: the servers' ads open them on every tap.
  try {
    window.open = function () {
      return null;
    };
  } catch (e) {}

  // The wrapper page is the top frame; it has its own script.
  if (window === window.top) return;
  // Trailers aren't the stream.
  if (/(^|\.)youtube(-nocookie)?\.com$/i.test(location.hostname)) return;

  // hls.js players (vidsrc.me's, for one) keep their qualities to themselves. Catch
  // each one as it attaches to a video: this runs before the page's scripts, so the
  // moment hls.js is defined, its attach step is wrapped. (Used in part 7.)
  var hlsPlayers = [];
  function hookHls(H) {
    try {
      if (!H || !H.prototype || H.prototype.__zpHooked) return;
      var attach = H.prototype.attachMedia;
      if (typeof attach !== 'function') return;
      H.prototype.__zpHooked = true;
      H.prototype.attachMedia = function () {
        if (hlsPlayers.indexOf(this) < 0) hlsPlayers.push(this);
        if (hlsPlayers.length > 5) hlsPlayers.shift();
        return attach.apply(this, arguments);
      };
    } catch (e) {}
  }
  try {
    var hlsValue = window.Hls;
    if (hlsValue) hookHls(hlsValue);
    Object.defineProperty(window, 'Hls', {
      configurable: true,
      get: function () {
        return hlsValue;
      },
      set: function (v) {
        hlsValue = v;
        hookHls(v);
      },
    });
  } catch (e) {}

  var MIN_FEATURE_SECONDS = 120; // anything shorter is an ad or a preview
  var video = null;
  var cleanOn = false;
  var keepEl = null; // what fills this frame while clean: the <video> or the <iframe> leading to it
  var lastReport = 0;

  function post(target, message) {
    message.zp = TOKEN;
    try {
      target.postMessage(message, '*');
    } catch (e) {}
  }

  // ---- 1. the stream ----

  function isFeature(v) {
    if (!v || v.tagName !== 'VIDEO') return false;
    var d = v.duration;
    return isFinite(d) && d >= MIN_FEATURE_SECONDS;
  }

  function adopt(v) {
    if (v === video || !isFeature(v)) return;
    video = v;
    if (cleanOn) setKeep(video);
    report();
  }

  function scan() {
    if (video && !video.isConnected) {
      video = null;
      post(window.top, { t: 'gone' });
    }
    var all = document.getElementsByTagName('video');
    for (var i = 0; i < all.length; i++) {
      if (isFeature(all[i]) && (!video || (video.paused && !all[i].paused))) adopt(all[i]);
    }
  }

  // Media events don't bubble, but a capturing listener sees them, including
  // from videos created later.
  ['loadedmetadata', 'durationchange', 'play', 'playing', 'pause', 'seeked', 'ratechange', 'volumechange', 'waiting', 'canplay', 'timeupdate', 'ended'].forEach(function (type) {
    document.addEventListener(
      type,
      function (e) {
        var v = e.target;
        if (!v || v.tagName !== 'VIDEO') return;
        if (v !== video) adopt(v);
        if (v !== video) return;
        if (type === 'timeupdate' && Date.now() - lastReport < 900) return;
        report(type === 'ended' ? 'ended' : 'state');
      },
      true
    );
  });

  // ---- 2. state ----

  function tracksOf(v) {
    var list = [];
    var showing = -1;
    var tt = v.textTracks || [];
    for (var i = 0; i < tt.length && list.length < 50; i++) {
      var t = tt[i];
      if (t.kind !== 'subtitles' && t.kind !== 'captions') continue;
      if (t.mode === 'showing') showing = list.length;
      list.push({ label: String(t.label || t.language || 'Track ' + (list.length + 1)).slice(0, 80), language: String(t.language || '').slice(0, 16) });
    }
    return { list: list, showing: showing };
  }

  function bufferedAhead(v) {
    try {
      for (var i = 0; i < v.buffered.length; i++) {
        if (v.buffered.start(i) <= v.currentTime && v.currentTime <= v.buffered.end(i)) return v.buffered.end(i);
      }
    } catch (e) {}
    return v.currentTime || 0;
  }

  function clamp(n, min, max) {
    n = Number(n);
    if (!isFinite(n)) return min;
    return Math.min(max, Math.max(min, n));
  }

  function report(event) {
    if (!video) return;
    lastReport = Date.now();
    var tracks = tracksOf(video);
    var q = qualitySource();
    post(window.top, {
      t: 'state',
      p: {
        event: event === 'ended' ? 'ended' : 'state',
        playing: !video.paused && !video.ended,
        buffering: video.readyState < 3 && !video.paused,
        time: clamp(video.currentTime, 0, 86400),
        duration: clamp(video.duration, 0, 86400),
        buffered: clamp(bufferedAhead(video), 0, 86400),
        rate: clamp(video.playbackRate || 1, 0.25, 4),
        volume: clamp(video.volume, 0, 1),
        muted: !!video.muted,
        tracks: tracks.list,
        track: tracks.showing,
        qualities: q ? q.labels : [],
        quality: q ? q.current : 'auto',
      },
    });
  }

  setInterval(function () {
    scan();
    if (video && !video.paused) report();
  }, 1000);

  // ---- 3. commands ----

  function setTrack(index) {
    var tt = video.textTracks || [];
    var n = -1;
    for (var i = 0; i < tt.length; i++) {
      var t = tt[i];
      if (t.kind !== 'subtitles' && t.kind !== 'captions') continue;
      n++;
      t.mode = n === index ? 'showing' : 'disabled';
    }
  }

  function apply(c) {
    if (!c || typeof c.action !== 'string') return;
    if (c.action === 'clean') return clean(c.on === true);
    if (!video) return;
    switch (c.action) {
      case 'play':
        video.play().catch(function () {});
        break;
      case 'pause':
        video.pause();
        break;
      case 'toggle':
        if (video.paused) video.play().catch(function () {});
        else video.pause();
        break;
      case 'seek':
        video.currentTime = clamp(c.time, 0, video.duration || 0);
        break;
      case 'seekBy':
        video.currentTime = clamp(video.currentTime + Number(c.delta || 0), 0, video.duration || 0);
        break;
      case 'setRate':
        video.playbackRate = clamp(c.rate, 0.25, 4);
        break;
      case 'setVolume':
        video.volume = clamp(c.volume, 0, 1);
        break;
      case 'setMuted':
        video.muted = c.muted === true;
        break;
      case 'setTrack':
        setTrack(Number(c.index));
        break;
      case 'setQuality':
        var q = qualitySource();
        if (q) q.set(String(c.quality));
        break;
    }
    report();
  }

  // ---- 4. the server's controls off (CSS and attributes only, so it all comes back) ----

  var style = null;
  function ensureStyle() {
    if (style) return;
    style = document.createElement('style');
    style.textContent =
      'html[data-zp-clean],html[data-zp-clean] body{background:#000!important;overflow:hidden!important}' +
      'html[data-zp-clean] body *{visibility:hidden!important;pointer-events:none!important}' +
      'html[data-zp-clean] [data-zp-keep],html[data-zp-clean] [data-zp-keep] *{visibility:visible!important}' +
      'html[data-zp-clean] [data-zp-keep]{position:fixed!important;top:0!important;left:0!important;width:100vw!important;height:100vh!important;' +
      'max-width:none!important;max-height:none!important;margin:0!important;transform:none!important;z-index:2147483647!important;object-fit:contain!important;background:transparent!important}';
    // (The kept element's background is forced transparent: on Android's
    // WebView a background on the <video>, the server's own included, paints
    // over the picture.)
    (document.head || document.documentElement).appendChild(style);
  }

  function setKeep(el) {
    if (keepEl && keepEl !== el) keepEl.removeAttribute('data-zp-keep');
    keepEl = el;
    if (!el) return;
    el.setAttribute('data-zp-keep', '');
    if (el.tagName === 'VIDEO') {
      if (el.getAttribute('data-zp-controls') === null) el.setAttribute('data-zp-controls', el.controls ? '1' : '0');
      el.controls = false;
    }
  }

  function clean(on) {
    cleanOn = on;
    ensureStyle();
    if (on) {
      document.documentElement.setAttribute('data-zp-clean', '');
      if (video) setKeep(video);
      // The frame above does the same for the <iframe> this frame is in.
      if (window.parent !== window.top) post(window.parent, { t: 'keep-me', on: true });
    } else {
      document.documentElement.removeAttribute('data-zp-clean');
      if (keepEl && keepEl.tagName === 'VIDEO') keepEl.controls = keepEl.getAttribute('data-zp-controls') === '1';
      if (keepEl) keepEl.removeAttribute('data-zp-keep');
      keepEl = null;
      if (window.parent !== window.top) post(window.parent, { t: 'keep-me', on: false });
    }
  }

  function frameFor(win) {
    var frames = document.getElementsByTagName('iframe');
    for (var i = 0; i < frames.length; i++) if (frames[i].contentWindow === win) return frames[i];
    return null;
  }

  // ---- 5. autoplay (asked for by the app for a short while after Next episode) ----

  var autoplayUntil = 0;
  var autoplayRunning = false;
  function startAutoplay() {
    autoplayUntil = Date.now() + 30000;
    if (autoplayRunning) return; // one loop at a time
    autoplayRunning = true;
    tryAutoplay();
  }
  function tryAutoplay() {
    if (Date.now() > autoplayUntil || (video && !video.paused)) {
      autoplayUntil = 0;
      autoplayRunning = false;
      return;
    }
    if (video) video.play().catch(function () {});
    // No video yet: the server's own embed page (the wrapper's direct child)
    // presses its play button, the middle of its frame. Frames inside it
    // (ads) are never clicked.
    else if (window.parent === window.top && document.body) {
      var el = document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2);
      if (el && el.tagName !== 'IFRAME' && typeof el.click === 'function') el.click();
    }
    setTimeout(tryAutoplay, 1500);
  }

  // ---- 6. "this server can't play it" ----

  var UNPLAYABLE = /(couldn'?t find|could not find|not (be )?found|isn'?t available|unavailable|no (sources|streams|video) (found|available))/i;
  var problemChecks = 0;
  var problemTimer = setInterval(function () {
    problemChecks++;
    if (video || problemChecks > 10) return clearInterval(problemTimer);
    var text = document.body ? String(document.body.innerText || '').slice(0, 2000) : '';
    if (text && text.length < 400 && UNPLAYABLE.test(text) && !document.getElementsByTagName('iframe').length) {
      clearInterval(problemTimer);
      post(window.top, { t: 'problem' });
    }
  }, 2000);

  // ---- 7. qualities ----
  // Three kinds of server player can switch: hls.js (caught above), JW Player, and
  // players with a Vidstack-style quality menu (vidlink). Each becomes the same shape:
  // labels best first ("1080p"), the current one or "auto", and set(label).

  var STEPS = [2160, 1440, 1080, 720, 480, 360, 240, 144];
  // A wide film is 1920×800: named by its width, that's 1080p, as people expect.
  function labelFor(w, h) {
    var n = Math.max(Number(h) || 0, Math.round(((Number(w) || 0) * 9) / 16));
    if (!n) return null;
    var best = STEPS[0];
    for (var i = 1; i < STEPS.length; i++) if (Math.abs(STEPS[i] - n) < Math.abs(best - n)) best = STEPS[i];
    return best + 'p';
  }
  function labelOf(text) {
    var m = /(\d{3,4})\s*p/i.exec(String(text || ''));
    return m ? m[1] + 'p' : null;
  }
  function byLines(a, b) {
    return parseInt(b, 10) - parseInt(a, 10);
  }
  // label → index, keeping the first (or the better one when told how) per label.
  function shape(map, current, set) {
    var labels = Object.keys(map).sort(byLines);
    if (labels.length < 2) return null;
    return { labels: labels.slice(0, 12), current: current && map[current] !== undefined ? current : 'auto', set: set };
  }

  function fromHls() {
    var h = null;
    for (var i = hlsPlayers.length - 1; i >= 0; i--) if (hlsPlayers[i].media === video) h = h || hlsPlayers[i];
    if (!h || !h.levels || h.levels.length < 2) return null;
    var map = {};
    for (var j = 0; j < h.levels.length; j++) {
      var l = h.levels[j];
      var label = labelFor(l.width, l.height);
      if (label && (map[label] === undefined || (l.bitrate || 0) > (h.levels[map[label]].bitrate || 0))) map[label] = j;
    }
    var manual = typeof h.manualLevel === 'number' ? h.manualLevel : h.autoLevelEnabled ? -1 : h.currentLevel;
    var current = manual >= 0 && h.levels[manual] ? labelFor(h.levels[manual].width, h.levels[manual].height) : 'auto';
    return shape(map, current, function (want) {
      h.currentLevel = want === 'auto' || map[want] === undefined ? -1 : map[want];
    });
  }

  function fromJw() {
    if (typeof window.jwplayer !== 'function') return null;
    var p = window.jwplayer();
    if (!p || typeof p.getQualityLevels !== 'function') return null;
    var levels = p.getQualityLevels() || [];
    var map = {};
    var auto = -1;
    for (var i = 0; i < levels.length; i++) {
      var l = levels[i] || {};
      if (/auto/i.test(l.label)) auto = i;
      var label = labelOf(l.label) || labelFor(l.width, l.height);
      if (label && map[label] === undefined) map[label] = i;
    }
    var at = p.getCurrentQuality();
    var current = at === auto ? 'auto' : labelOf((levels[at] || {}).label) || labelFor((levels[at] || {}).width, (levels[at] || {}).height);
    return shape(map, current, function (want) {
      if (want === 'auto') {
        if (auto >= 0) p.setCurrentQuality(auto);
      } else if (map[want] !== undefined) p.setCurrentQuality(map[want]);
    });
  }

  function fromMenu() {
    var items = document.querySelectorAll('[role="menuitemradio"]');
    var map = {};
    var els = {};
    var autoEl = null;
    var current = null;
    for (var i = 0; i < items.length && i < 60; i++) {
      var el = items[i];
      var text = String(el.textContent || '').trim();
      var checked = el.getAttribute('aria-checked') === 'true';
      if (/^auto\b/i.test(text)) {
        autoEl = el;
        if (checked) current = 'auto';
        continue;
      }
      var label = /^\d{3,4}\s*p\b/i.test(text) ? labelOf(text) : null;
      if (!label || map[label] !== undefined) continue;
      map[label] = i;
      els[label] = el;
      if (checked) current = label;
    }
    return shape(map, current, function (want) {
      var el = want === 'auto' ? autoEl : els[want];
      if (el) el.click();
    });
  }

  function qualitySource() {
    if (!video) return null;
    var kinds = [fromHls, fromJw, fromMenu];
    for (var i = 0; i < kinds.length; i++) {
      try {
        var q = kinds[i]();
        if (q) return q;
      } catch (e) {}
    }
    return null;
  }

  // ---- messages ----

  window.addEventListener('message', function (event) {
    var m = event.data;
    if (!m || m.zp !== TOKEN) return;
    if (event.source === window.top) {
      if (m.t === 'command') apply(m.p);
      else if (m.t === 'autoplay') startAutoplay();
      else if (m.t === 'autoplay-stop') autoplayUntil = 0;
      return;
    }
    // A frame inside this one holds the stream and has cleaned itself up.
    if (m.t === 'keep-me' && event.source) {
      var iframe = frameFor(event.source);
      if (!iframe) return;
      ensureStyle();
      if (m.on) {
        cleanOn = true;
        document.documentElement.setAttribute('data-zp-clean', '');
        setKeep(iframe);
      } else {
        cleanOn = false;
        document.documentElement.removeAttribute('data-zp-clean');
        setKeep(null);
      }
      if (window.parent !== window.top) post(window.parent, { t: 'keep-me', on: !!m.on });
    }
  });

  // Say hello: during the 30 s after Next episode, the wrapper answers with "autoplay".
  post(window.top, { t: 'hello' });
})();
true;
