#!/usr/bin/env node
// dimcheck "F = m*a" F=force m=kg a=m/s^2
const D = require("../docs/dimcheck.js");
const [eq, ...pairs] = process.argv.slice(2);
if (!eq || eq === "-h" || eq === "--help") {
  console.log('usage: dimcheck "EQUATION" SYMBOL=UNIT_OR_QUANTITY ...\n  e.g. dimcheck "v = u + a*t" v=m/s u=velocity a=m/s^2 t=s');
  process.exit(eq ? 0 : 2);
}
const defs = {};
for (const p of pairs) { const i = p.indexOf("="); if (i > 0) defs[p.slice(0, i)] = p.slice(i + 1); }
let r;
try { r = D.check(eq, defs); } catch (e) { console.error("error: " + e.message); process.exit(2); }
r.sides.forEach((s, i) => console.log(`side ${i + 1}: ${s.text}  ->  ${s.unit}`));
for (const n of r.unknown) console.log(`unknown symbol: ${n} (give it a unit, e.g. ${n}=m/s)`);
for (const p of r.problems) {
  if (p.kind === "sum") {
    console.log("these terms cannot be added:");
    p.terms.forEach((t, i) => console.log(`  ${p.odd.includes(i) ? ">" : " "} ${t.text}  ->  ${D.format(t.dim)}`));
  } else if (p.kind === "sides") console.log(`side ${p.left + 1} and side ${p.right + 1} have different units`);
  else if (p.kind === "function") console.log(`${p.fn}( ${p.text} ) needs a dimensionless argument, got ${D.format(p.dim)}`);
  else if (p.kind === "exponent") console.log(`exponent ${p.text} must be dimensionless, got ${D.format(p.dim)}`);
}
console.log(r.ok ? "consistent" : "NOT consistent");
process.exit(r.ok ? 0 : 1);
