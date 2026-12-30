// 📚 Annabelle's reading (30 Dec 2026, Joel): she opens the iPad, picks her book, reads it to somebody, and a grown-up checks it off.
// Our own books (books/) open right here in the app, with no other app needed. Paper books count too.
// The clocks are the ordinary ones in app.js (the 5-minute job, then every 5 more minutes for coins and a visit). They run while one of our books is open, or while she reads a paper book.
// Neither counts until a grown-up checks it with the PIN. Every check is kept in kv 'reading': { kid: [{ t, book, who, min }] }.
// To add a book: put it in books/<dir>/ (index.html, cover.svg, audio/), add it here, and add its files to ART in sw.js.
// 30 Dec 2026 (Joel): in a book she can read to the iPad, which listens and helps (books/listen.js). Grown-ups set, for each child, how many
// pages a day "Read to me" reads, and whether they take turns with the iPad: settings.readAloud[kid] = { pages, turns, ipad, hers }.
const NO_LIMIT = 21;
export const BOOKS = [{ dir: 'josie-plum-big-blue-pot', title: 'Josie Plum and the Big Blue Pot' }];
const ours = (title) => BOOKS.find((b) => b.title === title);
const WHO = ['Mum', 'Dad', 'Grandma', 'Grandpa', 'Eliana', 'The iPad', 'Someone else'];

/** Her last few paper books, newest first, no repeats. */
export function bookChips(log, n = 4) {
  const seen = new Set(), out = [];
  for (const b of log.map((x) => x.book).reverse()) {
    const key = (b || '').toLowerCase();
    if (key && !ours(b) && !seen.has(key)) { seen.add(key); out.push(b); }
  }
  return out.slice(0, n);
}

export function createReading(ctx) {
  const { state, esc } = ctx;
  let el = null, s = null, page = null;   // page: one of our books, open over this screen
  const someone = (who) => ({ 'Someone else': 'someone', 'The iPad': 'the iPad' }[who] || who);
  const cfg = (id) => ({ pages: 3, turns: false, ipad: 5, hers: 5, ...state.settings.readAloud?.[id] });
  // What a book asks the app for, while it is open.
  const host = (b) => {
    const id = s.id, heard = () => ctx.heard(id), name = (i) => `${b.dir}:${i}`;
    const left = () => (cfg(id).pages >= NO_LIMIT ? Infinity : Math.max(0, cfg(id).pages - heard().length));
    return {
      listening: ctx.setListening, hush: ctx.hush, touch: ctx.touch,
      turns: () => (cfg(id).turns ? { ipad: cfg(id).ipad, hers: cfg(id).hers } : null),
      pagesLeft: left, heardPage: (i) => heard().includes(name(i)),
      hearPage: (i) => { if (heard().includes(name(i))) return true; if (!left()) return false; ctx.hear(id, name(i)); return true; },
    };
  };
  const bookWindow = () => page?.querySelector('iframe').contentWindow;
  const leaveBook = () => { try { bookWindow()?.stopReading?.(); } catch {} page?.remove(); page = null; window.readingHost = null; };
  const log = () => ((state.reading ||= {})[s.id] ||= []);

  const clockHTML = (c) => `<span data-${c.kind === 'job' ? 'practice' : 'more'}="${c.key}">${c.text}</span>`;
  function draw() {
    if (!el) return;
    const c = ctx.clock(s.id);   // { kind: 'job' | 'more', running, ready, text, win }
    if (page) page.querySelector('[role=status]').innerHTML = c.ready ? '⭐ Great reading! Finish your page, then ask a grown-up.' : `⏱ ${clockHTML(c)} of 5:00`;
    const chips = bookChips(log());
    if (s.book && !ours(s.book) && !chips.includes(s.book)) chips.unshift(s.book);
    const pick = (list, on, key) => list.map((x) => `<button class="rd-chip ${x === on ? 'on' : ''}" data-${key}="${esc(x)}" aria-pressed="${x === on}">${esc(x)}</button>`).join('');
    const past = log().slice(-3).reverse();
    const status = c.ready ? '⭐ Great reading! Now ask a grown-up to check it off.'
      : `⏱ ${clockHTML(c)} of 5:00${c.kind === 'more' ? ` for ${c.win}` : ''}${c.running ? '' : c.text === '0:00' ? '' : ' · paused'}`;
    el.innerHTML = `<div class="prayer-screen sp-screen rd-screen"><header><b>📚 My reading</b><button class="btn calm-secondary" data-rd="close">✕ Close</button></header>
      <p class="rd-status" role="status">${status}</p>
      <h3>Tap a book to read it</h3>
      <div class="rd-shelf">${BOOKS.map((b) => `<button class="rd-cover ${b.title === s.book ? 'on' : ''}" data-open="${b.dir}"><img src="books/${b.dir}/cover.svg" alt=""><span>${esc(b.title)}</span></button>`).join('')}</div>
      <h3>Or read a paper book</h3>
      <div class="rd-chips">${pick(chips, s.book, 'book')}<button class="rd-chip" data-rd="other">✏️ ${chips.length ? 'Another book' : 'Type its name'}</button></div>
      <h3>Who are you reading to?</h3>
      <div class="rd-chips">${pick(WHO, s.who, 'who')}</div>
      ${c.ready || !s.book || ours(s.book) ? '' : `<button class="btn big calm-primary" data-rd="clock">${c.running ? '⏸ Pause' : '▶ Start reading'}</button>`}
      <button class="btn big rd-check ${c.ready ? 'ready' : ''}" data-rd="check">✅ Grown-up: check it off</button>
      ${past.length ? `<p class="rd-past">Read so far: ${past.map((x) => `${esc(x.book)} to ${esc(someone(x.who))}`).join(' · ')}</p>` : ''}</div>`;
  }

  const keep = () => ctx.keep(s.id, { book: s.book, who: s.who });   // so her choices are still there if the screen closes

  async function check() {
    if (!s.book || !s.who) {
      const need = !s.book ? 'Tap the book you are reading first.' : 'Tap who you are reading to first.';
      ctx.speakFor(s.id, need); return ctx.toast(need);
    }
    const now = s;
    if (!(await ctx.grownUp(`${esc(ctx.name(s.id))} read “${esc(s.book)}” to ${esc(someone(s.who))}`))) return;
    if (s !== now) return;
    const { id, book, who } = s;
    log().push({ t: ctx.now().toISOString(), book, who, min: ctx.minutes(id) });
    await ctx.kvSet('reading', state.reading);
    close();
    await ctx.checked(id);
  }

  async function onClick(e) {
    const b = e.target.closest('button');
    if (!b) return;
    ctx.touch();
    if (b.dataset.open) return openBook(BOOKS.find((x) => x.dir === b.dataset.open));
    if (b.dataset.book) { s.book = b.dataset.book; keep(); return draw(); }
    if (b.dataset.who) { s.who = b.dataset.who; keep(); return draw(); }
    const a = b.dataset.rd;
    if (a === 'close') { close(); return ctx.done(); }
    if (a === 'clock') { await ctx.run(s.id, !ctx.clock(s.id).running); return draw(); }
    if (a === 'check') return check();
    if (a === 'other') return askBook();
  }

  // One of our books, full screen. The clock runs while it is open.
  async function openBook(b) {
    if (page) return;
    s.book = b.title; keep();
    ctx.hush();
    window.readingHost = host(b);
    page = document.createElement('div');
    page.className = 'rd-page';
    page.innerHTML = `<header><button class="btn" data-back>‹ My reading</button><span role="status"></span></header><iframe allow="microphone" title="${esc(b.title)}" src="books/${b.dir}/index.html"></iframe>`;
    page.querySelector('[data-back]').onclick = shut;
    const f = page.querySelector('iframe');
    f.onload = () => { for (const ev of ['pointerdown', 'keydown']) f.contentWindow.addEventListener(ev, ctx.touch); f.contentWindow.document.getElementById('book')?.addEventListener('scroll', ctx.touch, { passive: true }); };   // turning pages counts as using the iPad
    document.body.appendChild(page);
    await ctx.run(s.id, true);
    draw();
  }
  async function shut() {
    ctx.touch();
    leaveBook();
    await ctx.run(s.id, false);
    draw();
  }

  function askBook() {
    const box = ctx.sheet(`<h2>What is your book called?</h2><input class="rd-in" type="text" maxlength="60" autocomplete="off" aria-label="Book name">
      <button class="farm-btn" data-ok>✓ That's my book</button><button class="undo-chip" data-no>Back</button>`, (e, ov) => {
      if (e.target.closest('[data-ok]')) { const v = ov.querySelector('input').value.replace(/\s+/g, ' ').trim(); if (!v) return; if (s) { s.book = v; keep(); } }
      else if (!e.target.closest('[data-no]')) return;
      ov.remove(); draw();
    });
    box.querySelector('input').focus();
  }

  function open(id) {
    close();
    const last = (state.reading?.[id] || []).at(-1);
    s = { id, book: last?.book || '', who: '', ...ctx.picked(id) };
    el = document.createElement('div');
    el.className = 'sp-ov';
    el.addEventListener('click', onClick);
    document.body.appendChild(el);
    draw();
    ctx.speakFor(id, 'Pick your book, and who you are reading to.');
  }
  function close() { leaveBook(); el?.remove(); el = null; s = null; }
  // ---------- grown-ups ----------
  function settingsHTML(k) {
    const c = cfg(k.id);
    const step = (what, label, small, show = c[what]) => `<div class="job-row-edit"><b>${label}<small> ${small}</small></b><span class="stepper"><button data-read-step="${k.id}:${what}:-1" aria-label="Fewer">−</button><b>${show}</b><button data-read-step="${k.id}:${what}:1" aria-label="More">+</button></span></div>`;
    return `<h3>📚 ${esc(k.name)}: books in the app</h3>
      ${step('pages', '“Read to me” pages a day', 'How many pages the iPad reads for them. Hearing the same page again is free', c.pages >= NO_LIMIT ? 'No limit' : c.pages)}
      <div class="job-row-edit"><b>Take turns<small> The iPad reads some words, then ${esc(k.name)} reads the next ones. Off = ${esc(k.name)} reads it all</small></b><button class="farm-btn small" data-read-on="${k.id}">${c.turns ? 'On ✓' : 'Off'}</button></div>
      ${c.turns ? step('ipad', 'Words the iPad reads', 'each turn') + step('hers', `Words ${esc(k.name)} reads`, 'each turn') : ''}`;
  }
  /** Handles the buttons above. The caller saves the settings. */
  function settingsClick(ds) {
    const all = (state.settings.readAloud ||= {});
    if (ds.readOn) { all[ds.readOn] = { ...cfg(ds.readOn), turns: !cfg(ds.readOn).turns }; return; }
    const [id, what, by] = ds.readStep.split(':'), c = cfg(id);
    c[what] = what === 'pages' ? Math.max(0, Math.min(NO_LIMIT, c.pages + Number(by))) : Math.max(1, Math.min(50, c[what] + Number(by)));
    all[id] = c;
  }
  return { settingsHTML, settingsClick, listening: () => { try { return !!bookWindow()?.isReading?.(); } catch { return false; } }, open, close, draw, isOpen: () => !!el, inBook: () => !!page };
}
