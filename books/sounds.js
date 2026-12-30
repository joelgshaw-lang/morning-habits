// 🔍 Sounding words out (30 Dec 2026, Joel): "that word pops up and the different letters are highlighted, or whatever is the most
// effective for kids as they're learning how to read, to sound out certain things."
// Each word is cut the way reading teachers do it: letters that make one sound stay together (sh·e·d, n·igh·t), an ending with a
// silent e stays in one piece (br·ave), long words go by syllables (spa·ghet·ti). A part in (brackets) doesn't follow the rules and has to
// be learned by heart: it shows in orange. Every word in the Josie Plum book is cut by hand here; other words go by the rule below.
const CUT = `
a|a·b·ou·t|(a)·ll|al·w·ay·s|a·n|a·n·d|an·(sw)·er|(are)|a·s|a·s·k·ed|a·t|(ate)|a·wake|b·a·ck|b·(a)·ll|b·e|b·e·d|b·e·ll|b·e·s·t|bet·ter|b·i·g|bis·c(ui)t|b·i·t|b·ites
bl·ame|bl·ue|b·o·x|br·ave|br·(ea)·th|br·oke|bro·ther|br·ow·n|b·u·m·p·ed|b·u·n·s|b·u·t|c·ame|c·a·n|c·a·t|ch·a·p·ter|cl·ay|cl·i·m(b)·ed|c·o·l·d|c·(ou)·ch|c·(oul)·d
cr·a·sh|cr·o·ss|d·ay|d·i·d|did·n·t|d·ie·d|din·ner|d·(o)|d·o·g|d·oor|d·ow·n|d·u·ck·ed|d·u·g|ea·sy|(eigh)·t|e·ven|ev·ery|ev·ery·thing|f·a·s·t|f·a·t|f·ee·l
f·ee·t|f·e·l·t|f·e·n·ce|f·i·sh|f·ive|f·or|for·g·(ive)|for·giv·en|for·g·(ives)|f·ou·n·d|fr·o·m|gar·den|g·ave|g·e·t|G·o·d|g·o·t|gr·a·ss|h·a·d|h·air|h·a·s|h·(ave)
h·e|h·e·l·d|h·e·l·p|h·er|h·i·d|h·i·s|h·ole|h·ome|h·u·g|h·u·sh|i|i·f|i·n|in·side|in·t(o)|i·s|i·t|i·t·s|i·m|jo·sie|j·u·s·t|k·ee·p|k·i·ck|k·i·ck·ed|k·i·ck·s|kn·ee·s
kn·ew|kn·o·ck|l·a·s·t|l·e·f·t|l·e·g·s|lem·on|l·e·t|lick·ing|l·ike|lit·tle|l·o·ng|l·oo·k·ed|l·(ove)|l·ow|ly·ing|m·ade|m·(any)|m·e|m·ea·n·s|me·ow|m·i·ss·ed|mon·(ey)
m·oon|m·ore|mor·ning|m·o·s·t·ly|(mr)|m·u·m|m·y|n·ear|n·ee·d|n·e·x·t|n·o|n·o·t|n·ow|o·f|oh|o·l·d|o·n|(one)|o·pen·ed|or·ange|ou·t|o·ver|p·aw|p·ee·p·ed|p·ie·ces|pil·low
pl·a·n·t|pl·ea·se|pl·u·m|p·oor|p·o·t|p·(u)·t|qu·i·et|qu·ite|r·a·n|r·igh·t|r·o·ll·ed|ro·sie|r·ule|s·a·d|s·(ai)·d|s·a·m|s·ame|s·a·t|s·ay|sh·e|sh·e·d|sh·(oes)|sh·(oul)·d
s·i·ck|s·ide|sit·ting|sl·ee·p|small·er|sm·iled|s·(ome)|sor·ry|s·ou·n·d|spa·ghet·ti|st·e·p·s|st·i·ll|st·one|st·oo·d|stop·ping|str·o·ng|t·e·ll|th·a·t|th·e|th·e·n|th·(ere)
th·i·ng|th·i·n·k·s|th·i·s|th·(ough)·t|thr·ee|t·ime|t·imes|t·(o)|to·day|t·o·l·d|to·mor·row|t·oo|t·oo·k|t·oo·th|tr·ee|trou·ble|tr·ue|tr·u·th|tum·my|t(wo)|uh·oh|u·p|u·s
v·er·y|w·(a)·s|w·(a)·s·n·t|wa·ter·ed|w·e|w·e·ll|w·e·n·t|wh·a·ck|wh·(a)·t|wh·e·n|whis·per·ed|(wh)·ole|w·ife|w·i·ll|with·out|wob·bled|wob·bly|w·o·n·t|w·or·l·d|y·ear
y·ear·s|y·(ou)|y·(ou)·r`.trim().split(/[|\n]/);
const PARTS = new Map(CUT.map((c) => [c.replace(/[^A-Za-z]/g, '').toLowerCase(), c]));
const NUMBER = { 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten' };
// Letters that make one sound together, longest first.
const TEAMS = /igh|tch|dge|air|ear|oor|ore|sh|ch|th|wh|ph|ck|ng|qu|kn|wr|ee|ea|ai|ay|oa|oo|ou|ow|oi|oy|ie|ue|ew|aw|au|ar|er|ir|or|ur|bb|dd|ff|gg|ll|mm|nn|pp|rr|ss|tt|zz|[a-z]/g;

/** The word cut into its sounds: [{ t: 'sh' }, { t: 'e' }, { t: 'd' }]. `tricky` is a part to learn by heart. Capitals and ’ are kept. */
export function sounds(word) {
  const w = String(word).replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, '');
  if (/^\d+$/.test(w)) return NUMBER[w] ? sounds(NUMBER[w]) : [{ t: w }];
  const k = w.toLowerCase().replace(/[^a-z]/g, '').replace(/([a-z])\1{2,}/g, '$1');
  let cut = PARTS.get(k);
  if (!cut && /[’']s$/i.test(w) && PARTS.has(k.slice(0, -1))) cut = `${PARTS.get(k.slice(0, -1))}·s`;
  if (!cut) cut = (k.match(/^(.*?)([aeiou][^aeiouwxy]e)$/) || [0, k, '']).slice(1).map((p, i) => (i ? p : (p.match(TEAMS) || []).join('·'))).filter(Boolean).join('·');
  let at = 0;
  const out = [];
  for (const part of cut.split('·')) for (const bit of part.split(/(\([^)]*\))/).filter(Boolean)) {
    const n = bit.replace(/[()]/g, '').length; let t = '', got = 0;
    while (at < w.length && (got < n || !/[a-z]/i.test(w[at]))) { if (/[a-z]/i.test(w[at])) got++; t += w[at++]; }
    if (/([a-z])\1\1/i.test(w)) while (t && w[at]?.toLowerCase() === t.slice(-1).toLowerCase() && w[at + 1]) t += w[at++];   // Meeeow
    out.push(bit[0] === '(' ? { t, tricky: true } : { t });
  }
  return out;
}
/** Is this word cut by hand here? (for checking a new book) */
export const known = (word) => { const k = String(word).toLowerCase().replace(/[^a-z0-9]/g, '').replace(/([a-z])\1{2,}/g, '$1'); return !!NUMBER[k] || PARTS.has(k) || PARTS.has(k.replace(/s$/, '')); };
