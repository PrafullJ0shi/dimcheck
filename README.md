<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-dark.png">
    <img alt="dimcheck: check the units of every term in a physics equation" src="docs/assets/banner-light.png" width="100%">
  </picture>
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-2D4E9B"></a>
  <img alt="No dependencies" src="https://img.shields.io/badge/dependencies-none-2D4E9B">
  <img alt="Tests: 12 passed" src="https://img.shields.io/badge/node%20--test-12%20passed-2D4E9B">
  <a href="docs/RESULTS.md"><img alt="Unit mistakes caught: 118 of 132" src="https://img.shields.io/badge/unit%20mistakes%20caught-118%2F132-2D4E9B"></a>
  <img alt="Runs offline in the browser" src="https://img.shields.io/badge/runs-offline%20in%20the%20browser-2D4E9B">
</p>

# dimcheck: a dimensional analysis checker for physics and engineering equations, with SI units for every term

**dimcheck** checks whether a physics or engineering equation is dimensionally consistent.
Type the equation, say what each symbol is (a unit like `m/s^2` or a name like
`acceleration`), and it shows the SI units of every term. If two terms cannot be added,
the two sides do not match, or a sine or exponential has an argument with units, it marks the
exact term. It runs in the browser, offline, with no account.

**Try it:** [prafullj0shi.github.io/dimcheck](https://prafullj0shi.github.io/dimcheck/)

| A wrong equation of motion | A sine with units inside |
|---|---|
| ![s = ut + ½at flagged: the last term has units of m/s](docs/assets/demo-mistake.png) | ![sin(t) flagged: the argument has units of seconds](docs/assets/demo-sine.png) |

## Why

Checking units is the fastest way to catch a wrong formula, and it is one of the first
habits physics teachers try to build. Students skip it because it is tedious by hand.
dimcheck does the bookkeeping and shows its working, so the student still sees why a formula
fails.

## Status

Version 0.1.0. What is true today ([full results](docs/RESULTS.md)):

- All 50 textbook formulas in the test corpus pass, none wrongly flagged.
- Of 132 deliberate unit mistakes (wrong power, missing factor, divide instead of multiply)
  it caught 118 (89%).
- Of 50 wrong-number mistakes (a missing ½, an extra 2) it caught none. No dimension check
  can; the page says so under every result.

## Use it

Open the [live page](https://prafullj0shi.github.io/dimcheck/), or run it locally.

Windows (PowerShell or Command Prompt), with [Node.js 18+](https://nodejs.org):

```powershell
git clone https://github.com/PrafullJ0shi/dimcheck
cd dimcheck
npm start
```

Open http://localhost:8000. The same commands work on macOS and Linux, or open
`docs/index.html` directly.

### Command line

```powershell
node scripts/cli.js "v = u + a*t^2" v=m/s u=velocity a=m/s^2 t=s
```

```text
side 1: v  ->  m·s⁻¹
side 2: u + a*t^2  ->  m·s⁻¹
these terms cannot be added:
    u  ->  m·s⁻¹
  > a*t^2  ->  m
NOT consistent
```

The exit code is 0 when consistent, 1 when not and 2 on a syntax error, so it can be used in
scripts. `npm link` installs it as `dimcheck`.

### In your own code

```js
const D = require("./docs/dimcheck.js");
const r = D.check("E = m*c^2", { E: "energy", m: "kg", c: "speed of light" });
r.ok;            // true
r.sides[0].unit; // "kg·m²·s⁻²"
```

## How it works

Each symbol becomes a vector of exponents over the seven SI base units. A small parser walks
the equation, multiplying, dividing and raising those vectors, and checks every sum, every
side, every function argument and every exponent. Details: [docs/METHOD.md](docs/METHOD.md).

```mermaid
flowchart LR
  E["equation text"] --> P["parser"]
  S["symbol → unit or<br/>quantity name"] --> V["SI exponent vectors<br/>(7 base units)"]
  P --> C["check every sum, side,<br/>function argument, exponent"]
  V --> C
  C --> R["SI units per term,<br/>mismatched term marked"]
```

## Tests

```bash
npm test         # 12 unit tests
npm run corpus   # the 50-formula corpus and mistake rates in docs/RESULTS.md
```

Result on 1 December 2026: `npm test` 12 passed, 0 failed.

## Project layout

```text
docs/dimcheck.js            the parser and checker (no dependencies)
docs/index.html, app.js     the web page (served by GitHub Pages)
docs/*.md                   method, results, roadmap
data/formulas.json          50 formulas with symbol definitions
scripts/cli.js, serve.js    command line tool and local server
tests/                      node:test suite and corpus benchmark
```

## Documentation

[Method](docs/METHOD.md) · [Results](docs/RESULTS.md) · [Roadmap](docs/ROADMAP.md) ·
[Changelog](CHANGELOG.md) · [Design notes](DESIGN.md)

## Roadmap

- A numeric spot check that catches some factor mistakes when a reference formula is given.
- Unit conversion, such as "120 km/h in m/s".
- Paste a formula from LaTeX.

Full list: [docs/ROADMAP.md](docs/ROADMAP.md).

## Limits

- It cannot catch wrong numbers such as a missing ½ (0 of 50 caught); no dimension check can.
- It missed 14 of 132 deliberate unit mistakes, all involving symbols that are dimensionless anyway (π, a number of turns, a refractive index).
- Quantity names cover common physics; unusual quantities need a unit typed in.

## Credits

Fonts: Literata and JetBrains Mono (SIL Open Font License). This project was built with
AI-assisted coding (an AI assistant helped write the parser, tests and documentation). Every
number in it comes from a script in this repository and can be re-run.

## Licence

MIT. See [LICENSE](LICENSE).
