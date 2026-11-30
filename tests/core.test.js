const test = require("node:test");
const assert = require("node:assert");
const D = require("../docs/dimcheck.js");

test("units parse to base dimensions", () => {
  assert.strictEqual(D.format(D.unitDim("N")), "kg·m·s⁻²");
  assert.strictEqual(D.format(D.unitDim("J/(mol*K)")), "kg·m²·s⁻²·K⁻¹·mol⁻¹");
  assert.strictEqual(D.format(D.unitDim("1")), "1 (dimensionless)");
  assert.ok(D.eq(D.unitDim("V*A"), D.unitDim("W")));
  assert.ok(D.eq(D.unitDim("ohm*F"), D.unitDim("s")));
});

test("quantity names resolve", () => {
  assert.ok(D.eq(D.defDim("Force"), D.unitDim("kg*m/s^2")));
  assert.ok(D.eq(D.defDim("speed of light"), D.unitDim("m/s")));
});

test("Newton's second law is consistent", () => {
  const r = D.check("F = m*a", { F: "force", m: "kg", a: "m/s^2" });
  assert.ok(r.ok);
  assert.strictEqual(r.sides[0].unit, "kg·m·s⁻²");
});

test("a wrong sum is found and the odd term named", () => {
  const r = D.check("v = u + a*t^2", { v: "m/s", u: "m/s", a: "m/s^2", t: "s" });
  assert.ok(!r.ok);
  const sum = r.problems.find((p) => p.kind === "sum");
  assert.ok(sum);
  assert.deepStrictEqual(sum.odd, [1]);
  assert.strictEqual(sum.terms[1].text, "a * t ^ 2");
});

test("mismatched sides", () => {
  const r = D.check("E = m*c", { E: "energy", m: "mass", c: "speed of light" });
  assert.ok(!r.ok);
  assert.ok(r.problems.some((p) => p.kind === "sides"));
});

test("fractional powers and sqrt", () => {
  assert.ok(D.check("T = 2*pi*sqrt(L/g)", { T: "s", pi: "1", L: "m", g: "m/s^2" }).ok);
  assert.ok(D.check("v = (2*g*h)^(1/2)", { v: "m/s", g: "m/s^2", h: "m" }).ok);
});

test("function arguments must be dimensionless", () => {
  const r = D.check("x = A*sin(w*t)", { x: "m", A: "m", w: "rad/s", t: "s" });
  assert.ok(r.ok);
  const bad = D.check("x = A*sin(t)", { x: "m", A: "m", t: "s" });
  assert.ok(bad.problems.some((p) => p.kind === "function"));
});

test("dimensioned exponents are flagged", () => {
  const r = D.check("N = N0*exp(-t)", { N: "1", N0: "1", t: "s" });
  assert.ok(r.problems.some((p) => p.kind === "function"));
});

test("unknown symbols are listed, not guessed", () => {
  const r = D.check("p = m*v", { p: "momentum", m: "kg" });
  assert.deepStrictEqual(r.unknown, ["v"]);
  assert.ok(!r.ok);
});

test("symbols() lists identifiers without function names", () => {
  assert.deepStrictEqual(D.symbols("x = A*sin(w*t) + x0"), ["x", "A", "w", "t", "x0"]);
});

test("implicit multiplication and unicode operators", () => {
  assert.ok(D.check("F = m a", { F: "N", m: "kg", a: "m/s^2" }).ok);
  assert.ok(D.check("P = V·I", { P: "W", V: "V", I: "A" }).ok);
});

test("syntax errors are readable", () => {
  assert.throws(() => D.check("F = m*", {}), /ends too early/);
  assert.throws(() => D.check("F = m $ a", {}), /could not read/);
  assert.throws(() => D.unitDim("furlong"), /unknown unit/);
});
