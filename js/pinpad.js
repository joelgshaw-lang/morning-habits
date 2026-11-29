// A big PIN pad (4 digits for kids' codes, 6 for the grown-up PIN). Resolves with the code, 'forgot', or null (cancelled).
// Digits are never read aloud, so siblings can't overhear a secret code.

export function askPin({ title, note = '', color = '#1f2430', expect = null, create = false, forgot = false, length = 4 }) {
  return new Promise((resolve) => {
    let code = '';
    let first = null;
    let msg = title;
    const el = document.createElement('div');
    el.className = 'pin-ov';
    el.style.setProperty('--kid', color);
    document.body.appendChild(el);

    const draw = (shake = false) => {
      el.innerHTML = `
        <div class="pin-sheet ${shake ? 'shake' : ''}">
          ${note ? `<div class="pin-note">${note}</div>` : ''}
          <h2>${msg}</h2>
          <div class="pin-dots">${Array.from({ length }, (_, i) => `<span class="${i < code.length ? 'on' : ''}"></span>`).join('')}</div>
          <div class="pin-pad">
            ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => `<button data-pin="${d}">${d}</button>`).join('')}
            <button data-pin="cancel" class="pin-soft">✕</button>
            <button data-pin="0">0</button>
            <button data-pin="back" class="pin-soft">⌫</button>
          </div>
          ${forgot ? '<button class="pin-forgot" data-pin="forgot">Forgot my code</button>' : ''}
        </div>`;
    };

    const done = (value) => { el.remove(); resolve(value); };

    const check = () => {
      if (create) {
        if (first == null) { first = code; code = ''; msg = 'Type it again to check'; return draw(); }
        if (code === first) return done(code);
        first = null; code = ''; msg = "Those didn't match. Make your code again"; return draw(true);
      }
      Promise.resolve(typeof expect === 'function' ? expect(code) : code === expect).then((ok) => {
        if (ok) return done(code);
        code = ''; msg = 'Not quite. Try again'; draw(true);
      });
    };

    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-pin]');
      if (!b) return;
      const p = b.dataset.pin;
      if (p === 'cancel') return done(null);
      if (p === 'forgot') return done('forgot');
      if (p === 'back') { code = code.slice(0, -1); return draw(); }
      if (code.length < length) code += p;
      draw();
      if (code.length === length) setTimeout(check, 150);
    });
    draw();
  });
}

// The grown-up PIN can be changed in Grown-ups → Settings → App (29 Nov 2026, Joel: "I'm gonna change the pin number").
// A changed PIN is kept on this device only, as a scrambled copy (a hash), so the new number is never written in the app's
// public code. Until it is changed, the PIN in config.js works.
const PIN_KEY = 'grownPinHash';
async function scramble(code) {
  const text = 'morning-habits:' + code;
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return 's:' + Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    let h = 5381; for (const c of text) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0;
    return 'h:' + h.toString(16);
  }
}
export function grownPinChanged() { try { return !!localStorage.getItem(PIN_KEY); } catch { return false; } }
export async function grownPinOk(code, fallbackPin) {
  let saved = null;
  try { saved = localStorage.getItem(PIN_KEY); } catch {}
  if (!saved) return code === fallbackPin;
  return saved === (await scramble(code));
}
export async function setGrownPin(code) { localStorage.setItem(PIN_KEY, await scramble(code)); }
