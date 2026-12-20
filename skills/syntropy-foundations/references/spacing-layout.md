# Spacing and layout

The `space/*` scale, how to pad components and separate sections, screen margins, breakpoints, grid, and compact vs regular layouts. Open this whenever you set padding, gaps, margins or column structure on a Safqah screen.

## Rules
1. Use `space/*` tokens for every gap and padding. No raw px, no off-scale values (6, 10, 14, 15). If a value is "between", pick the nearest token and adjust the design.
   Why: off-scale values cannot be mapped to tokens in Flutter and drift across screens.
2. The base unit is 4. Everything is a multiple of 4 (with `space/2xs` = 2 as the only hairline exception).
   Why: predictable rhythm on all densities.
3. Space by relationship, not by habit: every step out is clearly bigger than the one inside it (see "Spacing rhythm"). Being on the scale is not enough.
   Why: spacing communicates grouping before the user reads; one gap used everywhere reads as one flat block.
4. Mobile screens keep 16 on each side (`space/lg`) and never let content touch the screen edge.
   Why: edge content collides with gesture zones and looks broken.
5. Use logical (start/end) padding, never left/right. Values never flip in RTL; only the side they apply to does.
   Why: Arabic is canonical; physical padding breaks the mirror.
6. Tap targets are 48 x 48 in the app (never under 44 x 44 anywhere) with `space/sm` (8) between neighbours, even when the visual control is smaller.
   Why: Safqah accessibility rule and WCAG 2.5.8; motor accessibility.
7. Respect safe areas through the platform (`SafeArea` in Flutter). Never hard-code status bar or home indicator padding.
   Why: device insets change across hardware.
8. Component heights come from the component variant (`Button` `Size=lg`), not from manual height.
   Why: sizes are baked into components and match code.

## The scale
| Token | Value | Use |
|---|---|---|
| `space/none` | 0 | Joined elements: segmented controls, toolbars, ButtonGroup seams |
| `space/2xs` | 2 | Hairline: between visually tight elements, inside dense controls |
| `space/xs` | 4 | Icon to its label, status dot to text, label to its input |
| `space/sm` | 8 | Chip padding, dense list row gap, button to button, between tap targets, label to the `Tag` under it |
| `space/md` | 12 | List item vertical padding, item to item. Unsure? Use the rhythm table, not this step by default |
| `space/lg` | 16 | Standard component padding, mobile screen side margin, field to field, text to the buttons under it |
| `space/xl` | 20 | Card padding, distinct content blocks |
| `space/2xl` | 24 | Gap between sections on a screen, top padding of a screen body |
| `space/3xl` | 32 | Major section breaks, padding around heroes |
| `space/4xl` | 48 | Page-level vertical padding, unrelated sections, onboarding |
| `space/5xl` | 64 | Hero margins, marketing layouts |

## Spacing rhythm (which step goes where)
Pick a density row, then use its steps across the whole region. Steps grow by about 1.5 to 2 times, the closest the 4px scale gets to LiftKit's golden ratio (x1.618).

| Density | Inside an item (icon to label, value to caption) | Heading to its content | Item to item | Group to group | Major section break |
|---|---|---|---|---|---|
| High (tables, inboxes, feeds, side panels) | `space/2xs` or `space/xs` | `space/xs` | `space/sm` | `space/xl` | `space/3xl` |
| Medium (default) | `space/xs` | `space/sm` | `space/md` | `space/2xl` | `space/3xl` |
| Low (onboarding, KYC, payment) | `space/sm` | `space/md` | `space/xl` | `space/3xl` | `space/4xl` |

Rhythm rules:
1. **Order:** inside an item < heading to its content < item to item < group to group. Never equal, never reversed.
   Why: a heading as far from its own cards as the cards are from each other belongs to nothing.
2. **Groups are at least 1.5 times the item gap, normally 2.** A group gap one step above the item gap (8 then 12, 12 then 16) reads as uneven, not as a group.
   Why: the eye needs a clear jump to see a boundary.
3. **Padding follows the text size** and is never smaller than the largest gap inside the same box:

   | Largest text in the box | Vertical padding | Horizontal padding |
   |---|---|---|
   | 9 to 13 (chip, caption, dense row) | `space/xs` to `space/sm` | `space/sm` to `space/md` |
   | 14 to 16 (list row, form, default card) | `space/md` to `space/lg` | `space/lg` |
   | 18 to 22 (title block, summary card) | `space/lg` to `space/xl` | `space/xl` |
   | 24 and up (hero amount, page header) | `space/2xl` to `space/3xl` | `space/2xl` |

   Why: the same padding looks cramped around a title and loose around a caption.
4. **Components keep their built-in padding.** These rules set the space between components and inside your own layouts; never override a Syntropy component to fit them.
5. **Forms** keep their own ladder: label to input `space/xs`, field to field `space/lg`, group to group `space/2xl`.
6. **Text to its action:** the gap from the last line of text (or the last field) to the buttons under it is `space/lg`, or `space/2xl` at Low density. It is never smaller than the gap between the title and the text above it.
   Why: a button has its own box, so a small gap looks glued to the sentence; the pause also says "read, then decide".
7. **Label to what sits under it:** plain text value `space/xs`; a `Tag` or badge `space/sm`; a list `space/sm`, with the list items `space/md` apart (High density: `space/xs`, then `space/sm`).
   Why: a tag starts at its border, not at its text, so it needs one step more than plain text to look equally close. Form inputs keep `space/xs` (rule 5).

Set these gaps without being asked. Nobody should have to request space between text and a button.

**Squint test:** blur the screen. If you can still count the groups, the rhythm works. If one value covers most of the gaps, it is flat: move headings one step closer and groups two steps apart.

Example, a back-office inbox with grouped cards (High density):

| Relationship | Flat (wrong) | With rhythm |
|---|---|---|
| Title to meta line inside a card | `space/sm` | `space/xs` |
| Group heading to first card | `space/sm` | `space/xs` |
| Card to card | `space/sm` | `space/sm` |
| Group to group | `space/lg` | `space/xl` |
| Toolbar to the list | `space/sm` | `space/xl` |

Example, a back-office review card (Medium density): a title, one sentence, then Accept and Reject, with a details card under it:

| Relationship | Wrong | Right |
|---|---|---|
| Card title to the sentence | `space/2xl` | `space/sm` |
| Sentence to Accept and Reject | `space/xs` | `space/lg` |
| Accept to Reject | `space/sm` | `space/sm` |
| "Approval status" label to its `Tag` | `space/none` | `space/sm` |
| "Risk factors" label to its list | `space/xs` | `space/sm` |
| Risk factor to risk factor | `space/xs` | `space/md` |
| Details row to the "Risk factors" group | `space/md` | `space/2xl` |

Primitive mirror (never reference in UI): `Spacing/0` to `Spacing/96`. 80 and 96 have no semantic token and are reserved for desktop or large marketing surfaces.

## Common recipes
| Element | Padding / gap |
|---|---|
| Card | `space/xl` padding (or `space/lg` on dense lists), `space/md` between rows inside |
| List row | `space/md` vertical, `space/lg` horizontal, `space/md` between leading icon and text |
| Form | label to input `space/xs`, input to helper `space/xs`, field to field `space/lg` |
| Button row | `space/sm` between buttons, `space/lg` above the row (`space/2xl` at Low density), whatever is above it: text, field or list |
| Label and value | text value `space/xs`, `Tag` `space/sm`, list `space/sm` |
| Screen | `space/lg` side margins, `space/2xl` top padding, `space/2xl` between sections |
| Section header to its content | `space/sm` (always less than the gap between the items under it) |
| Chip / tag | `space/sm` horizontal, `space/xs` vertical |
| Bottom sheet | `space/lg` sides, `space/2xl` top below the handle, CTA above the home indicator inset |
| Hero amount block | `space/3xl` around it |

## Density
| Context | Density | Typical values |
|---|---|---|
| Investor product default (deal list, portfolio) | Medium | `space/md` gaps, `body / 14 / regular`, `Button` `Size=md` |
| Data-heavy (transactions, schedules, tables) | High | `space/sm` between rows, `space/xs` within a row, `body / 13 / regular` |
| First-time and high-stakes (onboarding, KYC, payment) | Low | `space/lg` to `space/2xl` gaps, `body / 16 / regular`, `Button` `Size=lg` |

Do not ship a density toggle; pick the density for the dominant task.

## Breakpoints and grid
| Breakpoint | Width | Container | Side padding / gutter | Columns |
|---|---|---|---|---|
| mobile (default, primary) | 0 to 599 | fluid | 16 | 4 |
| tablet | 600 to 1023 | max 720, centred | 24 | 8 |
| foldable inner | 669 to 951 | 2 x 390 columns | 16 | 8 (even counts only) |
| desktop | 1024 to 1439 | max 1200, centred | 32 | 12 |
| wide | 1440 + | max 1400, centred | 32 | 12 |

These follow Material 3 window size classes. Safqah is Flutter mobile-first; desktop is for web admin and back-office tools.

## Compact vs regular layouts
- **Compact width** (phones, the closed foldable outer display, split view): one column, the production phone layout. Content column on the phone canvas is 390 minus 2 x 16.
- **Regular width** (tablet, foldable inner display): rearrange, never stretch. Use split view (list + detail), reflow (one stack becomes two even columns) or a right column that holds the form while the other half stays free. Keep the same content, functionality and hierarchy as compact.
- Prefer even column counts on foldables and never place interactive elements on the fold line.
- Foldable measurements on the Layout foundation page (outer 466 x 678, inner 951 x 669, table pose 669 x 951, 84 pt vertical system bar on the right that does not mirror in Arabic) are placeholders to verify before final specs.

## Stack vs grid
| Use a Stack (auto layout, one axis) for | Use a Grid (equal cells) for |
|---|---|
| Forms, lists, page sections, icon + text | KPI tiles, deal card galleries, option pickers, 2x2 stat quadrants |

If cells are not equal weight, use a wrapping stack instead of a grid.

## Sizing reference (from components, not tokens)
| Element | Compact | Default | Comfortable |
|---|---|---|---|
| Button | 32 | 40 | 48 (primary mobile CTA) |
| Input | 40 | 48 | 56 (financial inputs) |
| App bar | 48 | 56 | 64 |
| Tab bar | 56 | 64 | 80 |
| List item, 1 line | 44 | 56 | 64 |
| List item, 2 lines | 56 | 72 | 80 |
| IconButton | 32 | 40 | 48 (keep a 48 tap area in the app) |

## Examples
| Do | Don't |
|---|---|
| Deal card with `space/xl` padding and `space/md` between rows | `padding: 14px` |
| Arabic form with `space/lg` start padding (right side in RTL) | `paddingLeft: 16` that stays left in Arabic |
| Tablet: list on one side, deal detail on the other | Phone layout stretched to 900 wide |
| Two 32 px icon buttons with 48 tap areas and space between | Two 24 px icons touching each other |

## Sources
- Proportional steps adapted from LiftKit by Chainlift: https://www.chainlift.io/liftkit (Syntropy keeps its own 4px tokens; LiftKit values are never used directly).
- `data/tokens-resolved.json` (`space/*`, `Spacing/*` with descriptions).
- Figma foundation page Layout 69:884 (`data/foundations/layout.md`).
