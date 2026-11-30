# Results

From `npm run corpus` ([tests/corpus.js](../tests/corpus.js)), saved in
[corpus.json](corpus.json), on 1 December 2026 with Node 24.

## 50 textbook formulas

[data/formulas.json](../data/formulas.json) has 50 standard formulas from mechanics, fluids,
heat, waves, electricity, magnetism and optics, each with its symbol definitions. All 50 are
reported as consistent; none is wrongly flagged.

## Mistakes made on purpose

From each formula, the script makes up to four broken versions, the kinds of slips students
make:

| Mistake | Example | Made | Caught | Rate |
|---|---|---|---|---|
| Wrong power | `K = (1/2)*m*v^3` | 42 | 39 | 93% |
| Missing factor | `F = G*m1/r^2` | 45 | 42 | 93% |
| Divide instead of multiply | `F = m/a` | 45 | 37 | 82% |
| Wrong number in front | `K = m*v^2` | 50 | 0 | 0% |

Unit mistakes in total: 118 of 132 caught (89%). The ones it misses involve symbols that are
dimensionless anyway (π, a number of turns, a refractive index), where the change does not
alter the units. Number-factor mistakes are never caught, which is a limit of dimensional
analysis itself, not of this tool. The page says so next to every result.

## Tests

`npm test`: 12 tests pass (unit parsing, quantity names, sums, sides, sqrt and fractional
powers, function arguments, unknown symbols, implicit multiplication, readable errors).
