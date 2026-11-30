# Design

dimcheck is a study aid for physics and engineering students. It should feel like a
patient tutor's margin notes: the equation in large type, each term's units underneath, and
the one term that does not fit clearly marked.

## Principles

1. Show the working, not just the verdict. Every term gets its SI units.
2. One accent colour, used only to mark the term that breaks the equation.
3. Works offline, with no account and no tracking, so it can be used in a lab or exam
   revision session without a network.
4. Plain language: "these two terms cannot be added" rather than error codes.

## Tokens

| Role | Light | Dark | Use |
|---|---|---|---|
| paper | `#FAF9F6` | `#14161A` | background |
| ink | `#1B1D22` | `#ECEAE5` | text |
| muted | `#5B606B` | `#A2A6AF` | units, labels |
| rule | `#DAD7CF` | `#2C2F36` | input borders, table lines |
| accent | `#2D4E9B` | `#9DB4F0` | the mismatched term and its units |

No gradients, shadows, glows or emoji. Corners are 4 px.

## Type

- **Literata** (OFL) for headings and the rendered equation.
- **JetBrains Mono** (OFL) for inputs, units and symbol tables.
