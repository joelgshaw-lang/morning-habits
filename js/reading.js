// 📚 Annabelle's reading (30 Dec 2026, Joel): she opens the iPad, picks her book, reads it to somebody, and a grown-up checks it off.
// The books are the real Billie B Brown books, borrowed free from the library in the Libby app. Nothing is copied into this app.
// The clocks are the ordinary ones in app.js (the 5-minute job, then every 5 more minutes for coins and a visit). They keep going while she is in Libby.
// Neither counts until a grown-up checks it with the PIN. Every check is kept in kv 'reading': { kid: [{ t, book, who, min }] }.
const LIBBY = 'https://libbyapp.com/shelf';
const BILLIE = ['The Midnight Feast', 'The Missing Tooth', 'The Soccer Star', 'The Best Project', 'The Big Sister', 'The Spotty Holiday', 'The Second-best Friend', 'The Little Lie'];
const WHO = ['Mum', 'Dad', 'Grandma', 'Grandpa', 'Eliana', 'Someone else'];

/** Her last few books first, then Billie B Brown ones, no repeats. */
export function bookChips(log, n = 6) {
  const seen = new Set(), out = [];
  for (const b of [...log.map((x) => x.book).reverse(), ...BILLIE]) {
    const key = (b || '').toLowerCase();
    if (key && !seen.has(key)) { seen.add(key); out.push(b); }
  }
  return out.slice(0, n);
}

export function createReading(ctx) {
  const { state, esc } = ctx;
  let el = null, s = null;
  const log = () => ((state.reading ||= {})[s.id] ||= []);

  function draw() {
    if (!el) return;
    const c = ctx.clock(s.id);   // { kind: 'job' | 'more', running, ready, text, win }
    const chips = bookChips(log());
    if (s.book && !chips.includes(s.book)) chips.unshift(s.book);
    const pick = (list, on, key) => list.map((x) => `<button class="rd-chip ${x === on ? 'on' : ''}" data-${key}="${esc(x)}" aria-pressed="${x === on}">${esc(x)}</button>`).join('');
    const past = log().slice(-3).reverse();
    const status = c.ready ? '⭐ Great reading! Now ask a grown-up to check it off.'
      : `⏱ <span data-${c.kind === 'job' ? 'practice' : 'more'}="${c.key}">${c.text}</span> of 5:00${c.kind === 'more' ? ` for ${c.win}` : ''}${c.running ? '' : c.text === '0:00' ? '' : ' · paused'}`;
    el.innerHTML = `<div class="prayer-screen sp-screen rd-screen"><header><b>📚 My reading</b><button class="btn calm-secondary" data-rd="close">✕ Close</button></header>
      <p class="rd-status" role="status">${status}</p>
      <h3>What are you reading?</h3>
      <div class="rd-chips">${pick(chips, s.book, 'book')}<button class="rd-chip" data-rd="other">✏️ Another book</button></div>
      <h3>Who are you reading to?</h3>
      <div class="rd-chips">${pick(WHO, s.who, 'who')}</div>
      <div class="pray-actions">
        <a class="btn big calm-primary" data-rd="libby" href="${LIBBY}" target="_blank" rel="noopener">📖 Open my books</a>
        ${c.ready ? '' : `<button class="btn calm-secondary" data-rd="clock">${c.running ? '⏸ Pause' : '▶ I have a paper book'}</button>`}
      </div>
      <button class="btn big rd-check ${c.ready ? 'ready' : ''}" data-rd="check">✅ Grown-up: check it off</button>
      ${past.length ? `<p class="rd-past">Read so far: ${past.map((x) => `${esc(x.book)} to ${esc(x.who === 'Someone else' ? 'someone' : x.who)}`).join(' · ')}</p>` : ''}</div>`;
  }

  const keep = () => ctx.keep(s.id, { book: s.book, who: s.who });   // so her choices are still there after Libby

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
    const b = e.target.closest('button, a');
    if (!b) return;
    ctx.touch();
    if (b.dataset.book) { s.book = b.dataset.book; keep(); return draw(); }
    if (b.dataset.who) { s.who = b.dataset.who; keep(); return draw(); }
    const a = b.dataset.rd;
    if (a === 'close') { close(); return ctx.done(); }
    if (a === 'libby') { await ctx.run(s.id, true); return draw(); }   // the link opens by itself; the clock starts
    if (a === 'clock') { await ctx.run(s.id, !ctx.clock(s.id).running); return draw(); }
    if (a === 'check') return check();
    if (a === 'other') return askBook();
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
    ctx.speakFor(id, 'Pick your book, and who you are reading to. Then open your books.');
  }
  function close() { el?.remove(); el = null; s = null; }
  return { open, close, draw, isOpen: () => !!el };
}
