# Method

## Dimensions

Every quantity is a vector of exponents over the seven SI base units
(m, kg, s, A, K, mol, cd). `N` is `[1, 1, -2, 0, 0, 0, 0]`: m¹·kg¹·s⁻². Multiplying adds
vectors, dividing subtracts, raising to a power scales. Scale factors (km against m, g against
kg) are ignored, because they do not change dimensions.

Derived units known to the parser: Hz, N, J, W, Pa, C, V, Ω (`ohm`), F, H, T, Wb, S, L, eV,
rad, sr, plus km, cm, mm, g, min, h. There are 62 quantity names (`force`, `capacitance`,
`planck constant` ...) that map to units.

## Parsing

A small recursive-descent parser in [`docs/dimcheck.js`](dimcheck.js):

```text
equation := sum ('=' sum)*
sum      := term (('+' | '-') term)*
term     := unary (('*' | '/' | juxtaposition) unary)*
unary    := '-' unary | power
power    := atom ('^' unary)?
atom     := number | name | function '(' sum ')' | '(' sum ')'
```

`**`, `·` and `×` are accepted as operators. Exponents must be plain numbers (`2`, `1/2`,
`-3`).

## Rules checked

1. **Sums.** All terms of a sum must have the same dimensions. When they do not, the terms
   are grouped by dimension, and every term outside the largest group (ties go to the first
   term) is marked.
2. **Sides.** Every side of the equation must have the same dimensions.
3. **Functions.** The argument of `sin`, `cos`, `tan`, `asin`, `acos`, `atan`, `exp`, `ln`
   and `log` must be dimensionless. `sqrt` halves the exponents; `abs` keeps them.
4. **Exponents.** An exponent must be dimensionless.
5. **Unknown symbols** are listed and never guessed.

## What it cannot check

Pure numbers have no dimensions, so a missing ½, a wrong sign, 2π against π, or swapping two
quantities with the same units are invisible to it. The corpus test measures this.
