(() => {
  const synth = window.speechSynthesis;
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  if (!synth && !AudioEngine) return;

  const readers = new Map([
    ['#frontalReading', '#frontalTitle'],
    ['body.exhibit-reflection', null],
    ['#intro', null],
    ['.research-page', null],
    ['#golden-exhibit > div', null],
    ['#exhibit-text #text-scroll', '#text-title'],
    ['#station #reading', '#station-title'],
    ['#stair-text', null],
    ['#house-text', null],
    ['#page', null],
    ['#station .sheet:has(#sttitle)', '#sttitle,#stquestion,#questname,#questinstruction,#varresult'],
    ['#infoBody', null],
  ]);
  const prose = 'h1,h2,h3,h4,p,li,blockquote,dt,dd,figcaption';
  const omit = 'button,video,audio,iframe,.book-film,.film-dock,.book-external,.research-page-turn,[data-no-narration]';
  const mounted = new WeakMap();
  let current = null, audioContext, offlineEngine;

  function visible(node) {
    return node.isConnected && !node.closest('[hidden],.hidden,dialog:not([open])') && node.getClientRects().length > 0;
  }

  function collect(node, outside) {
    const labels = outside ? [...document.querySelectorAll(outside)].filter(visible) : [];
    const blocks = [...node.querySelectorAll(prose)].filter(part =>
      visible(part) && !part.closest(omit) && !part.querySelector(prose));
    const parts = node.querySelector('#sttitle') ? labels : [...labels, ...blocks];
    return [...new Set(parts.map(part => part.innerText.trim()).filter(Boolean))].join('\n');
  }

  function reset(message = '') {
    if (!current) return;
    const reading = current;
    current = null;
    clearTimeout(reading.watchdog);
    synth?.cancel();
    if (reading.source) {
      reading.source.onended = null;
      reading.source.stop();
      reading.source.disconnect();
    }
    reading.button.setAttribute('aria-pressed', 'false');
    reading.label.textContent = 'Listen';
    reading.status.textContent = message;
  }

  async function readOffline(reading) {
    if (current !== reading) return;
    if (!reading.lines[reading.index]) { reset(); return; }
    reading.status.textContent = 'Starting offline audio';
    try {
      offlineEngine ??= import('https://cdn.jsdelivr.net/npm/@spelling-creator/spellophone@0.2.1/dist/browser.js')
        .then(async module => {
          const engine = await module.createEspeak({cdn: 'jsdelivr'});
          engine.setVoice('en-gb');
          return {engine, toFloat32: module.toFloat32};
        }).catch(error => { offlineEngine = null; throw error; });
      const {engine, toFloat32} = await offlineEngine;
      if (current !== reading) return;
      const result = engine.synthesize(reading.lines[reading.index]);
      const buffer = audioContext.createBuffer(1, result.samples.length, result.sampleRate);
      buffer.copyToChannel(toFloat32(result.samples), 0);
      const source = audioContext.createBufferSource();
      source.buffer = buffer;
      source.connect(audioContext.destination);
      source.onended = () => {
        source.disconnect();
        reading.source = null;
        if (current !== reading) return;
        reading.index++;
        readOffline(reading);
      };
      reading.source = source;
      reading.status.textContent = 'Reading';
      source.start();
    } catch { if (current === reading) reset('Audio unavailable in this browser.'); }
  }

  function readNext(reading, fallback = false) {
    if (current !== reading) return;
    const line = reading.lines[reading.index];
    if (!line) { reset(); return; }
    if (!synth || !window.SpeechSynthesisUtterance) { readOffline(reading); return; }
    const voices = synth.getVoices();
    const local = voices.find(v => v.localService && /^en/i.test(v.lang));
    const sonia = voices.find(v => /sonia/i.test(v.name) && v.lang === 'en-GB');
    const voice = fallback ? local : reading.useLocal ? local : sonia || local;
    const utterance = new SpeechSynthesisUtterance(line);
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang || 'en-GB';
    utterance.rate = .93;
    reading.utterance = utterance;
    let startedAt = 0;
    function failed() {
      if (current !== reading || reading.utterance !== utterance) return;
      clearTimeout(reading.watchdog);
      utterance.onend = utterance.onerror = null;
      if (!fallback && local && local !== voice) {
        reading.useLocal = true;
        synth.cancel();
        readNext(reading, true);
      } else if (audioContext) readOffline(reading);
      else reset('Audio unavailable in this browser.');
    }
    reading.watchdog = setTimeout(failed, 5000);
    utterance.onstart = () => {
      startedAt = performance.now();
      clearTimeout(reading.watchdog);
      reading.watchdog = setTimeout(failed, Math.max(9000, line.length * 160));
      reading.status.textContent = 'Reading';
    };
    utterance.onerror = failed;
    utterance.onend = () => {
      if (current !== reading || reading.utterance !== utterance) return;
      if (!startedAt || performance.now() - startedAt < Math.min(650, line.length * 22)) { failed(); return; }
      clearTimeout(reading.watchdog);
      reading.index++;
      readNext(reading);
    };
    synth.speak(utterance);
  }

  function mount(node, heading) {
    if (mounted.get(node)?.isConnected || !visible(node) || !collect(node, heading)) return;
    const rail = document.createElement('div');
    rail.className = 'exhibit-listen';
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-pressed', 'false');
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3zM16 9a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10"/></svg><span>Listen</span>';
    const label = button.querySelector('span');
    const status = document.createElement('span');
    status.setAttribute('role', 'status');
    rail.append(button, status);
    node.prepend(rail);
    mounted.set(node, rail);
    button.addEventListener('click', () => {
      if (current?.button === button) { reset(); return; }
      reset();
      const text = collect(node, heading);
      if (!text) return;
      const show = document.querySelector('#bottom #play[aria-label="Pause"]');
      if (show) show.click();
      for (const video of (node.closest('dialog,.overlay') || node).querySelectorAll('video')) {
        if (!video.muted && !video.paused) video.pause();
      }
      synth?.cancel();
      if (AudioEngine) {
        audioContext ??= new AudioEngine();
        audioContext.resume().catch(() => {});
      }
      const lines = (text.match(/[^.!?\n]+(?:[.!?]+|(?=\n|$))/g) || [text])
        .map(line => line.trim()).filter(Boolean);
      button.setAttribute('aria-pressed', 'true');
      label.textContent = 'Stop';
      status.textContent = 'Starting audio';
      current = {node, heading, button, label, status, text, lines, index: 0};
      readNext(current);
    });
  }

  let pending = false;
  function refresh() {
    pending = false;
    if (current && (!visible(current.node) || !current.button.isConnected || collect(current.node, current.heading) !== current.text)) reset();
    for (const [selector, heading] of readers) {
      for (const node of document.querySelectorAll(selector)) mount(node, heading);
    }
  }
  function schedule() {
    if (!pending) { pending = true; requestAnimationFrame(refresh); }
  }
  new MutationObserver(schedule).observe(document.body, {subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'open', 'class']});
  document.addEventListener('play', event => {
    if ((event.target instanceof HTMLVideoElement || event.target instanceof HTMLAudioElement) && !event.target.muted) reset();
  }, true);
  document.addEventListener('click', event => {
    if (event.target.closest('#station #play,#station #motion,[data-part="film"],#watchExhibit')) reset();
  }, true);
  window.addEventListener('pagehide', () => reset());
  refresh();
})();
