// How useful is a dimension check? Run it on 50 textbook formulas (all should pass) and on
// four kinds of mistakes students make, created automatically from each formula.
// node tests/corpus.js  -> prints the table used in docs/RESULTS.md
const D = require("../docs/dimcheck.js");
const formulas = require("../data/formulas.json");

function mutate(eq) {
  const out = {};
  // 1. wrong power: first "^2" becomes "^3", or first symbol on the right gets "^2"
  if (/\^2/.test(eq)) out.power = eq.replace(/\^2/, "^3");
  else out.power = eq.replace(/=\s*([A-Za-z]\w*)/, (m, s) => "= " + s + "^2");
  // 2. missing factor: drop the last "*symbol" on the right-hand side
  const rhs = eq.split("=").slice(1).join("=");
  const m = rhs.match(/\*([A-Za-z]\w*)(?!.*\*[A-Za-z])/);
  if (m) out.dropped = eq.slice(0, eq.indexOf("=")) + "=" + rhs.replace(new RegExp("\\*" + m[1] + "(?!.*\\*[A-Za-z])"), "");
  // 3. division instead of multiplication (first * on the right)
  if (rhs.includes("*")) out.divide = eq.slice(0, eq.indexOf("=")) + "=" + rhs.replace("*", "/");
  // 4. numeric factor error: the kind a dimension check cannot see
  out.factor = eq.includes("(1/2)*") ? eq.replace("(1/2)*", "") : eq.replace(/=\s*/, "= 2*");
  return out;
}

const counts = {};
let ok = 0;
const fails = [];
for (const f of formulas) {
  const r = D.check(f.eq, f.defs);
  if (r.ok) ok++; else fails.push(f.name);
  for (const [kind, bad] of Object.entries(mutate(f.eq))) {
    if (bad === f.eq) continue;
    const c = (counts[kind] = counts[kind] || { made: 0, caught: 0 });
    c.made++;
    let caught;
    try { caught = !D.check(bad, f.defs).ok; } catch (e) { caught = true; }
    if (caught) c.caught++;
  }
}
console.log(JSON.stringify({ formulas: formulas.length, consistent: ok, wrongly_flagged: fails, mistakes: counts }, null, 2));
