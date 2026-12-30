// 📚 Annabelle's reading (30 Dec 2026, Joel): she opens the iPad, picks her book, reads it to somebody, and a grown-up checks it off.
// Our own books (books/) open right here in the app, with no other app needed. Paper books count too.
// The clocks are the ordinary ones in app.js (the 5-minute job, then every 5 more minutes for coins and a visit). They run while one of our books is open, or while she reads a paper book.
// Neither counts until a grown-up checks it with the PIN. Every check is kept in kv 'reading': { kid: [{ t, book, who, min }] }.
// To add a book: put it in books/<dir>/ (index.html, cover.svg, audio/), add it here, and add its files to ART in sw.js.
export const BOOKS = [{ dir: 'josie-plum-big-blue-pot', title: 'Josie Plum and the Big Blue Pot' }];
const ours = (title) => BOOKS.find((b) => b.title === title);
const WHO = ['Mum', 'Dad', 'Grandma', 'Grandpa', 'Eliana', 'Someone else'];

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
      ${past.length ? `<p class="rd-past">Read so far: ${past.map((x) => `${esc(x.book)} to ${esc(x.who === 'Someone else' ? 'someone' : x.who)}`).join(' · ')}</p>` : ''}</div>`;
  }

  const keep = () => ctx.keep(s.id, { book: s.book, who: s.who });   // so her choices are still there if the screen closes

  async function check() {
    if (!s.book || !s.who) {
      const need = !s.book ? 'Tap the book you are reading first.' : 'Tap who you are reading to first.';
      ctx.speakFor(s.id, need); return ctx.toast(need);
    }
    const now = s;
    if (!(await ctx.grownUp(`${esc(ctx.name(s.id))} read “${esc(s.book)}” to ${esc(s.who === 'Someone else' ? 'someone' : s.who)}`))) return;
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
    page = document.createElement('div');
    page.className = 'rd-page';
    page.innerHTML = `<header><button class="btn" data-back>‹ My reading</button><span role="status"></span></header><iframe title="${esc(b.title)}" src="books/${b.dir}/index.html"></iframe>`;
    page.querySelector('[data-back]').onclick = shut;
    const f = page.querySelector('iframe');
    f.onload = () => { for (const ev of ['pointerdown', 'keydown']) f.contentWindow.addEventListener(ev, ctx.touch); f.contentWindow.document.getElementById('book')?.addEventListener('scroll', ctx.touch, { passive: true }); };   // turning pages counts as using the iPad
    document.body.appendChild(page);
    await ctx.run(s.id, true);
    draw();
  }
  async function shut() {
    ctx.touch();
    page?.remove(); page = null;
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
  function close() { page?.remove(); page = null; el?.remove(); el = null; s = null; }
  return { open, close, draw, isOpen: () => !!el, inBook: () => !!page };
}
