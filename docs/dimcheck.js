/* dimcheck core: parse an equation, give every symbol SI dimensions, and check that each
   side and each sum is dimensionally consistent. Browser global or Node module. */
(function (root) {
  "use strict";
  var BASE = ["m", "kg", "s", "A", "K", "mol", "cd"]; // L M T I Θ N J
  var N = BASE.length;
  function dim(arr) { var d = new Array(N).fill(0); (arr || []).forEach(function (v, i) { d[i] = v; }); return d; }
  function mul(a, b) { return a.map(function (v, i) { return v + b[i]; }); }
  function pow(a, k) { return a.map(function (v) { return round(v * k); }); }
  function round(x) { return Math.round(x * 1e9) / 1e9; }
  function eq(a, b) { return a.every(function (v, i) { return Math.abs(v - b[i]) < 1e-9; }); }
  function isNone(a) { return a.every(function (v) { return Math.abs(v) < 1e-9; }); }
  var ONE = dim();

  // units, as base-dimension vectors (scale factors are irrelevant for dimensions)
  var UNITS = {
    m: dim([1]), kg: dim([0, 1]), g: dim([0, 1]), s: dim([0, 0, 1]), A: dim([0, 0, 0, 1]),
    K: dim([0, 0, 0, 0, 1]), mol: dim([0, 0, 0, 0, 0, 1]), cd: dim([0, 0, 0, 0, 0, 0, 1]),
    km: dim([1]), cm: dim([1]), mm: dim([1]), min: dim([0, 0, 1]), h: dim([0, 0, 1]),
    Hz: dim([0, 0, -1]), N: dim([1, 1, -2]), J: dim([2, 1, -2]), W: dim([2, 1, -3]),
    Pa: dim([-1, 1, -2]), C: dim([0, 0, 1, 1]), V: dim([2, 1, -3, -1]), ohm: dim([2, 1, -3, -2]),
    "Ω": dim([2, 1, -3, -2]), F: dim([-2, -1, 4, 2]), H: dim([2, 1, -2, -2]), T: dim([0, 1, -2, -1]),
    Wb: dim([2, 1, -2, -1]), S: dim([-2, -1, 3, 2]), L: dim([3]), eV: dim([2, 1, -2]),
    rad: ONE, sr: ONE, "1": ONE
  };

  // common quantities a student can pick by name
  var QUANTITIES = {
    length: "m", distance: "m", displacement: "m", height: "m", radius: "m", wavelength: "m",
    area: "m^2", volume: "m^3", mass: "kg", time: "s", period: "s",
    velocity: "m/s", speed: "m/s", acceleration: "m/s^2", force: "N", weight: "N",
    momentum: "kg*m/s", impulse: "N*s", energy: "J", work: "J", heat: "J", power: "W",
    pressure: "Pa", density: "kg/m^3", frequency: "Hz", "angular velocity": "rad/s",
    "angular acceleration": "rad/s^2", angle: "rad", torque: "N*m", "moment of inertia": "kg*m^2",
    "angular momentum": "kg*m^2/s", "spring constant": "N/m", "gravitational constant": "N*m^2/kg^2",
    charge: "C", current: "A", voltage: "V", "potential difference": "V", resistance: "ohm",
    capacitance: "F", inductance: "H", "magnetic field": "T", "magnetic flux": "Wb",
    "electric field": "V/m", "permittivity": "F/m", "permeability": "H/m", temperature: "K",
    "amount of substance": "mol", "specific heat capacity": "J/(kg*K)", "gas constant": "J/(mol*K)",
    "boltzmann constant": "J/K", "planck constant": "J*s", "speed of light": "m/s",
    "coulomb constant": "N*m^2/C^2", viscosity: "Pa*s", "surface tension": "N/m",
    "young's modulus": "Pa", stress: "Pa", strain: "1", "refractive index": "1",
    "luminous intensity": "cd", "number": "1", "dimensionless": "1"
  };

  var FUNCS = { sin: 1, cos: 1, tan: 1, exp: 1, ln: 1, log: 1, sqrt: 1, abs: 1, asin: 1, acos: 1, atan: 1 };

  function tokenize(src) {
    var out = [], i = 0, re = /\s*(?:(\d+\.?\d*(?:[eE][-+]?\d+)?|\.\d+)|([A-Za-zΑ-ωΩµ_][A-Za-z0-9Α-ωΩµ_']*)|(\*\*|[-+*/^()=·×]))/y;
    while (i < src.length) {
      re.lastIndex = i;
      var m = re.exec(src);
      if (!m) {
        if (/^\s*$/.test(src.slice(i))) break;
        throw new SyntaxError("I could not read the text starting at \"" + src.slice(i).trim().slice(0, 12) + "\"");
      }
      var s0 = i + m[0].length - m[0].trimStart().length;
      i = re.lastIndex;
      if (m[1] !== undefined) out.push({ t: "num", v: parseFloat(m[1]), s: s0, e: i });
      else if (m[2] !== undefined) out.push({ t: "id", v: m[2], s: s0, e: i });
      else out.push({ t: "op", v: m[3] === "**" ? "^" : m[3] === "·" || m[3] === "×" ? "*" : m[3], s: s0, e: i });
    }
    return out;
  }

  // grammar: equation := sum ('=' sum)* ; sum := term (('+'|'-') term)* ;
  // term := unary (('*'|'/'|implicit) unary)* ; unary := '-' unary | power ;
  // power := atom ('^' unary)? ; atom := num | id | id '(' sum ')' | '(' sum ')'
  function parse(src) {
    var toks = tokenize(src), p = 0;
    function peek() { return toks[p]; }
    function take(v) { var t = toks[p]; if (t && t.t === "op" && t.v === v) { p++; return true; } return false; }
    function need(v) { if (!take(v)) throw new SyntaxError("expected \"" + v + "\""); }
    function text(a, b) { return b > a ? src.slice(toks[a].s, toks[b - 1].e) : ""; }
    function sum() {
      var start = p, terms = [{ sign: "+", node: term(), start: start, end: p }];
      while (peek() && peek().t === "op" && (peek().v === "+" || peek().v === "-")) {
        var s = toks[p++].v, st = p;
        terms.push({ sign: s, node: term(), start: st, end: p });
      }
      if (terms.length === 1) return terms[0].node;
      terms.forEach(function (x) { x.text = text(x.start, x.end); });
      return { k: "sum", terms: terms };
    }
    function term() {
      var n = unary();
      for (;;) {
        var t = peek();
        if (t && t.t === "op" && (t.v === "*" || t.v === "/")) { p++; n = { k: t.v, a: n, b: unary() }; }
        else if (t && (t.t === "id" || t.t === "num" || (t.t === "op" && t.v === "("))) n = { k: "*", a: n, b: unary() };
        else return n;
      }
    }
    function unary() { if (take("-") || take("+")) return { k: "neg", a: unary() }; return power(); }
    function power() {
      var base = atom();
      if (take("^")) {
        var st = p, e = unary();
        return { k: "^", a: base, b: e, etext: text(st, p) };
      }
      return base;
    }
    function atom() {
      var t = toks[p++];
      if (!t) throw new SyntaxError("the expression ends too early");
      if (t.t === "num") return { k: "num", v: t.v };
      if (t.t === "id") {
        if (FUNCS[t.v] && peek() && peek().t === "op" && peek().v === "(") {
          p++; var st = p, arg = sum(), en = p; need(")");
          return { k: "fn", f: t.v, a: arg, text: text(st, en) };
        }
        return { k: "id", v: t.v };
      }
      if (t.v === "(") { var inner = sum(); need(")"); return inner; }
      throw new SyntaxError("unexpected \"" + t.v + "\"");
    }
    var sides = [sum()];
    while (take("=")) sides.push(sum());
    if (p < toks.length) throw new SyntaxError("unexpected \"" + toks[p].v + "\"");
    return sides;
  }

  /** Evaluate a numeric constant expression (for exponents like 1/2). */
  function constValue(n) {
    switch (n.k) {
      case "num": return n.v;
      case "neg": return -constValue(n.a);
      case "*": return constValue(n.a) * constValue(n.b);
      case "/": return constValue(n.a) / constValue(n.b);
      case "^": return Math.pow(constValue(n.a), constValue(n.b));
      default: throw new TypeError("an exponent must be a plain number, like 2 or 1/2");
    }
  }

  /** Dimensions of a unit expression such as "kg*m/s^2" or "J/(mol*K)". */
  function unitDim(src) {
    var sides = parse(String(src).trim() || "1");
    if (sides.length !== 1) throw new SyntaxError("a unit cannot contain \"=\"");
    return evalDim(sides[0], function (name) {
      if (UNITS[name]) return UNITS[name];
      throw new ReferenceError("unknown unit \"" + name + "\"");
    }, []);
  }

  /** Resolve a symbol definition: a unit expression or a quantity name. */
  function defDim(def) {
    var key = String(def).trim().toLowerCase();
    if (QUANTITIES[key] !== undefined) return unitDim(QUANTITIES[key]);
    return unitDim(def);
  }

  function evalDim(n, lookup, problems) {
    switch (n.k) {
      case "num": return ONE;
      case "id": return lookup(n.v);
      case "neg": return evalDim(n.a, lookup, problems);
      case "*": return mul(evalDim(n.a, lookup, problems), evalDim(n.b, lookup, problems));
      case "/": return mul(evalDim(n.a, lookup, problems), pow(evalDim(n.b, lookup, problems), -1));
      case "^": {
        var e = evalDim(n.b, lookup, problems);
        if (!isNone(e)) problems.push({ kind: "exponent", text: n.etext, dim: e });
        return pow(evalDim(n.a, lookup, problems), constValue(n.b));
      }
      case "fn": {
        var d = evalDim(n.a, lookup, problems);
        if (n.f === "sqrt") return pow(d, 0.5);
        if (n.f === "abs") return d;
        if (!isNone(d)) problems.push({ kind: "function", fn: n.f, text: n.text, dim: d });
        return ONE;
      }
      case "sum": {
        var dims = n.terms.map(function (t) { return evalDim(t.node, lookup, problems); });
        var first = dims[0];
        var groups = [];
        dims.forEach(function (d, i) {
          var g = groups.find(function (x) { return eq(x.dim, d); });
          if (g) g.idx.push(i); else groups.push({ dim: d, idx: [i] });
        });
        if (groups.length > 1) {
          groups.sort(function (a, b) { return b.idx.length - a.idx.length; });
          problems.push({ kind: "sum", terms: n.terms.map(function (t, i) { return { text: t.text, dim: dims[i] }; }),
            odd: groups.slice(1).reduce(function (a, g) { return a.concat(g.idx); }, []) });
        }
        return groups[0].dim || first;
      }
    }
    throw new Error("internal: unknown node " + n.k);
  }

  var SUP = { "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", ".": "·", "/": "ᐟ" };
  function frac(x) {
    for (var d = 1; d <= 6; d++) { var n = Math.round(x * d); if (Math.abs(n / d - x) < 1e-9) return d === 1 ? String(n) : n + "/" + d; }
    return String(round(x));
  }
  /** Human-readable SI form, e.g. "kg·m·s⁻²". "1" for dimensionless. */
  function format(d) {
    var parts = [];
    var order = [1, 0, 2, 3, 4, 5, 6]; // kg first, as SI style
    order.forEach(function (i) {
      if (Math.abs(d[i]) < 1e-9) return;
      var e = frac(d[i]);
      parts.push(BASE[i] + (e === "1" ? "" : e.split("").map(function (c) { return SUP[c] || c; }).join("")));
    });
    return parts.length ? parts.join("·") : "1 (dimensionless)";
  }

  /**
   * check("F = m*a", {F: "force", m: "kg", a: "m/s^2"})
   * returns {ok, sides: [{text, dim, unit}], problems: [...], unknown: [names]}
   */
  function check(equation, defs) {
    var sides = parse(equation);
    var unknown = [], cache = {};
    var lookup = function (name) {
      if (cache[name]) return cache[name];
      if (defs && Object.prototype.hasOwnProperty.call(defs, name) && String(defs[name]).trim() !== "") {
        return (cache[name] = defDim(defs[name]));
      }
      if (unknown.indexOf(name) < 0) unknown.push(name);
      return ONE;
    };
    var problems = [];
    var sideDims = sides.map(function (s) { return evalDim(s, lookup, problems); });
    var src = equation.split("=");
    var out = sides.map(function (s, i) { return { text: (src[i] || "").trim(), dim: sideDims[i], unit: format(sideDims[i]) }; });
    for (var i = 1; i < sideDims.length; i++) {
      if (!eq(sideDims[0], sideDims[i])) problems.push({ kind: "sides", left: 0, right: i });
    }
    return { ok: problems.length === 0 && unknown.length === 0, sides: out, problems: problems, unknown: unknown };
  }

  /** All identifiers used in an equation, in order of first use (excluding function names). */
  function symbols(equation) {
    var seen = [];
    tokenize(equation).forEach(function (t, i, all) {
      if (t.t !== "id") return;
      var next = all[i + 1];
      if (FUNCS[t.v] && next && next.t === "op" && next.v === "(") return;
      if (seen.indexOf(t.v) < 0) seen.push(t.v);
    });
    return seen;
  }

  var api = { check: check, parse: parse, unitDim: unitDim, defDim: defDim, format: format,
    symbols: symbols, QUANTITIES: QUANTITIES, UNITS: UNITS, eq: eq };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Dimcheck = api;
})(this);
