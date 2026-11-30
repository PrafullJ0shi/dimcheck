(function () {
  "use strict";
  var D = window.Dimcheck, $ = function (id) { return document.getElementById(id); };
  var defs = { s: "displacement", u: "velocity", a: "acceleration", t: "time" };
  var dl = $("quantities");
  Object.keys(D.QUANTITIES).forEach(function (q) { var o = document.createElement("option"); o.value = q; dl.appendChild(o); });

  function el(tag, text, cls) { var e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; }
  function siOf(def) { try { return def.trim() ? D.format(D.defDim(def)) : "—"; } catch (e) { return e.message; } }

  function renderDefs(syms) {
    var tb = $("defs").querySelector("tbody");
    var focused = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.sym : null;
    tb.innerHTML = "";
    syms.forEach(function (s) {
      var tr = el("tr"), inp = el("input");
      inp.value = defs[s] || ""; inp.setAttribute("list", "quantities"); inp.dataset.sym = s;
      inp.setAttribute("aria-label", "Unit or quantity for " + s); inp.spellcheck = false;
      var si = el("td", siOf(inp.value));
      inp.oninput = function () { defs[s] = inp.value; si.textContent = siOf(inp.value); run(false); };
      tr.appendChild(el("td", s)); var td = el("td"); td.appendChild(inp); tr.appendChild(td); tr.appendChild(si);
      tb.appendChild(tr);
      if (focused === s) setTimeout(function () { inp.focus(); }, 0);
    });
  }

  function run(rebuild) {
    var eq = $("eq").value, v = $("verdict"), sides = $("sides"), probs = $("problems");
    sides.innerHTML = ""; probs.innerHTML = "";
    var syms;
    try { syms = D.symbols(eq); } catch (e) { syms = []; }
    if (rebuild !== false) renderDefs(syms);
    var r;
    try { r = D.check(eq, defs); } catch (e) { v.textContent = e.message; v.className = "verdict bad"; return; }
    r.sides.forEach(function (s, i) {
      var p = el("p", null, "side");
      p.appendChild(el("span", (r.sides.length > 1 ? (i === 0 ? "Left: " : "Right: ") : "") + s.text + "  →  ", "term"));
      p.appendChild(el("span", s.unit, "unit"));
      sides.appendChild(p);
    });
    r.unknown.forEach(function (n) { probs.appendChild(el("li", "Say what " + n + " is in the symbols table.")); });
    r.problems.forEach(function (p) {
      var li = el("li");
      if (p.kind === "sum") {
        li.appendChild(el("span", "These terms cannot be added or subtracted, because their units differ:"));
        var ul = el("ul", null, "terms");
        p.terms.forEach(function (t, i) {
          var li2 = el("li"), ex = el("span", t.text, p.odd.indexOf(i) >= 0 ? "odd" : "");
          li2.appendChild(ex); li2.appendChild(el("span", "   " + D.format(t.dim), "unit"));
          ul.appendChild(li2);
        });
        li.appendChild(ul);
      } else if (p.kind === "sides") {
        li.textContent = "The two sides have different units: " + r.sides[p.left].unit + " and " + r.sides[p.right].unit + ".";
      } else if (p.kind === "function") {
        li.textContent = p.fn + "( " + p.text + " ) needs a dimensionless argument, but it has units of " + D.format(p.dim) + ".";
      } else if (p.kind === "exponent") {
        li.textContent = "The exponent " + p.text + " must be dimensionless, but it has units of " + D.format(p.dim) + ".";
      }
      probs.appendChild(li);
    });
    if (r.unknown.length && !r.problems.length) { v.textContent = "Fill in every symbol"; v.className = "verdict"; }
    else if (r.ok) { v.textContent = "Dimensionally consistent"; v.className = "verdict"; }
    else { v.textContent = "Not dimensionally consistent"; v.className = "verdict bad"; }
  }

  $("eq").addEventListener("input", function () { run(true); });
  Array.prototype.forEach.call(document.querySelectorAll(".examples button"), function (b) {
    b.addEventListener("click", function () { $("eq").value = b.dataset.eq; defs = JSON.parse(b.dataset.defs); run(true); });
  });
  run(true);
})();
