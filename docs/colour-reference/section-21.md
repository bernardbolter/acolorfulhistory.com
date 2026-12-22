## 21. Colour, Reveal and Adverts (added 22 Dec 2026)

Working reference: `docs/colour-reference/index.html`. Where this section and an older one disagree, this section wins.

### 21.1 The rule

The ground stays light grey. **Colour appears in whole, flat shapes, and it comes from a painting or from the logo.** No full-width colour bands, no gradients, no tinted buttons. Only one strong area of colour is active at a time.

The idea behind it: parts of history are always hidden. Paint covers part of the photograph, and colour covers part of the name.

| Moment | What happens |
|---|---|
| Hero (first painting only) | The painted fields fly in and land. Unchanged, see the hero briefs. If no hero plays, the first painting gets the strip. |
| Every other painting in the list | A strip crosses a black and white version and turns it to colour. §21.3 |
| Text beside a painting | A shape from the painting sits behind it, in colour, then fades to grey. §21.4 |
| Opening a page | One colour fills the screen and hides its letter in the logo. §21.6 |
| CTA sections | Reworked adverts, 1900 to 1920. §21.7 |

### 21.2 Data per painting

`lib/painting-accents.json`, keyed by slug, proposed by `scripts/extract_accents.py` and approved by Bernard.

| Key | Use |
|---|---|
| `accent` | The painting's most distinctive painted colour. Year label, start of the page transition, slight tint of the ground. |
| `page` | The logo colour nearest to `accent`. The full-screen colour. |
| `shapeHex`, `shape` | One convex painted shape and its colour. At least 4.5:1 against `#1A1A1A`. |
| `locked` | Set to true after a hand correction, so the script leaves it alone. |

No entry for a painting: neutral grey year label, no shape, `page` = `$paint-sky-warm`. Never an error.

**Ground tint:** the page background moves to 96% `#EFEFEF` + 4% `accent` for the painting at the middle of the screen, over 1.2s. Between paintings it returns to `$surface-page`.

### 21.3 The strip

- At `l:` the text sits beside the painting, on the right, aligned to its bottom edge. Below `l:` it sits under the painting.
- Start: the painting in black and white (`grayscale(1) contrast(.92) brightness(1.08)` on the same image file).
- A vertical strip crosses it. Behind the strip: full colour. The strip shows the single column of the painting that it is crossing, stretched sideways. A 7px `$paint-warm-white` gap on each side while it moves.
- It travels **towards the text**. If the text sits on the left, it runs right to left. If the text sits below, left to right.
- It steps 10px outside the painting, stops, and fades. As it fades, the text slides 24px into the space.
- It plays once per painting per visit, when 45% of the painting is in view. Two paintings never play at the same time.

| Part | Duration | Easing |
|---|---|---|
| Wait after coming into view | 350ms | |
| Crossing | 1650ms | ease-in-out (quadratic) |
| Hold at the side | 260ms | |
| Strip fades | 550ms | ease |
| Text slides 24px (desktop only) | 700ms | `cubic-bezier(.5,0,.15,1)` |
| Shape fades to grey | 1500ms, 150ms delay | ease |

Strip width 10px, 24px in the middle of the crossing.

### 21.4 The shape behind the text

The painting's `shape`, stretched to fill the text block, behind title, year and medium line. It holds `shapeHex` while the painting is black and white, and fades to `#1A1A1A` at 10% as the strip crosses, so the colour seems to move into the painting. Text on it is always `#1A1A1A`.

**Year label:** flat rectangle in `accent`, text `#1A1A1A` or `#F4F2EE`, whichever has more contrast. It keeps its colour: the one small accent left over.

### 21.5 Artwork page

- The historical dates section carries the painting's `shape` in `shapeHex`, large, at the right edge of the page, never touching text. It does not fade.
- **Look back:** A new control on the painting itself. The existing RevealSlider modal stays as it is. The strip can be dragged over the painting to compare. Uses the transfer image from `ach.revealSlider` when there is one, otherwise the black and white version. Keyboard and touch must work.

### 21.6 Page transition

- One flat logo colour fills the screen (680ms), the logo sits centred with its matching letter gone, holds, then the colour shrinks away (680ms). About two seconds in total.
- Opening a painting: starts from the painting's own shape in `accent`, becomes `page`, and shrinks back into the painting on the new page.
- From the menu, the logo or an advert: grows out of the letter in that page's colour and shrinks back into it.
- "HISTORY" turns `$paint-warm-white` on `$paint-forest-green` and `$paint-gate`.
- `$paint-gate` may be used here. The once-per-page limit applies to page content.

| Page | Letter | Token |
|---|---|---|
| Paintings `/` | F | `$paint-sky-warm` |
| Shop, Small Histories | A | `$paint-deep-gold` |
| Commissions | O (first) | `$paint-terracotta` |
| Mediums of Perception | U | `$paint-sky-vivid` |
| About | O (second) | `$paint-mid-green` |

### 21.7 The adverts

Contained panels, max 940px, on the grey ground. Printed clean and flat: no fake ageing, no sepia, no paper texture.

| Section | Model | Key parts |
|---|---|---|
| Mediums of Perception | Stereoscope card | `$paint-dusty-salmon` mount, 16px corners, **three** arched windows, black and white until hover or focus |
| Commissions | Newspaper notice, about 1900 | `#F7F6F1` ground, 7px black border with a thin inner line, halftone picture with one flat gold field, three modes, prices on dotted lines |
| Small Histories | Photograph of five framed prints, headline set on the wall | Needs Bernard's photograph. Until then, five framed prints drawn in CSS |

**Type inside adverts only:** Abril Fatface (headlines and mode names in the notice) and Old Standard TT (text in the notice and the card). Limelight for the other two headlines. These two faces appear nowhere else on the site.

Round corners are allowed on the stereoscope card only.

### 21.8 Always

- `prefers-reduced-motion`: everything in its final state. Paintings in colour, shapes grey, no page transition.
- Server-rendered HTML shows the finished state. Black and white is added by script, so a painting is never stuck without colour.
- While a painting waits in black and white, its loading placeholder is `$paint-warm-white`, not the city colour, so there is no colour flash first.
- Filters or sorting applied: no reveals, no adverts.
