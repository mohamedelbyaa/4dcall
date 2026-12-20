# 4DCall — Typography system (4dcall shadcn)

Version 2.0 · 4 Nov 2026 · Owner: Design
Figma library file `fkJGd7o0m2XmzD8bAQ2Jjj` ("4dcall shadcn") — the live library the design file subscribes to.

> **v1.0 of this doc described file `xv7XBV6PsXqYnoOXqhowhi`, which was deleted** after a font-size regression. That file and the work recorded in v1.0 no longer exist. This version records the current library only. Nothing below is a plan; all of it is the live state, verified by reading the file.

## 1. Why there was work to do here

The semantic `typography` collection in this library did not own its own type scale. Every size, line height, letter spacing and paragraph spacing in it was an **alias to two remote libraries**:

- `Antillia — Typography Primitives` — where `family/primary` is **Poppins**, not Urbanist
- `Antillia — Spacing` — supplying `heading N/spacing` via `spacing/2`, `spacing/4`, `spacing/5`, `spacing/12`

Those are the same Antillia libraries that were removed from the design file, which is what produced the orphaned typography bindings found during the relink (see `22_library_relink_log`). So the library's type scale could be cut from under it by a change in a file nobody on this project controls.

## 2. The three layers, as they now stand

| Layer | Collection | Count | What it is |
|---|---|---|---|
| Primitives | `typography primitives` · `VariableCollectionId:5009:2` · mode `shadcn` | **92** | The raw vocabulary: families, sizes, line heights, letter spacings, weights, paragraph spacing. Local to this library. |
| Semantic | `typography` · `VariableCollectionId:845:1253573` · mode `shadcn` | 70 | The roles: `heading 1–6`, `paragraph/large · regular · small · mini`, `caption`, `monospaced`, `font definitions/*`. Every one is now an alias to a local primitive. |
| Text styles | 20 styles | 20 | What a designer applies. **Left untouched in this pass — see §5.** |

## 3. Primitives (92)

**Families (3)** — `family/primary` Urbanist · `family/secondary` Poppins · `family/mono` Geist Mono

**Weights (9)** — thin, extralight, light, regular, medium, semibold, bold, extrabold, black
Stored with Figma's exact style names, so `semibold` holds `SemiBold`, not `Semibold`. The old literal `"Semibold"` was an invalid style string that Figma was quietly normalising; the primitive removes the ambiguity.

**Sizes (27)** — 8, 9, 10, 11, 12, **13**, 14, 15, 16, 18, 20, 22, 24, 26, 28, 30, 32, 36, 40, 44, 48, 56, 60, 64, 72, 96, 128

**Line heights (31)** — 10, 12, 14, 16, 18, 20, 21, 22, 24, 26, 27, 28, 30, 32, **33.6**, 34, 36, **39.2**, 40, 44, **44.8**, 48, 52, 56, 60, 64, 68, 72, 80, 104, 136
The three fractional values are Antillia's 1.4× ratios. They are kept deliberately: `heading 3`, `heading 4` and `heading 5` resolved to them, so dropping them would have moved type. They are legacy, not a pattern to extend.

**Letter spacing (12)** — −3, −2, −1.5, −1, −0.5, −0.25, 0, 0.25, 0.5, 1, 1.5, 2 (px)

**Paragraph spacing (10)** — 0, 4, 8, 12, 16, 20, 24, 30, 32, 48

## 4. What was done

**58 semantic tokens re-pointed from remote to local**, each onto a primitive holding the **identical value**, so nothing rendered differently:

- 48 numeric tokens off `Antillia — Typography Primitives` and `Antillia — Spacing` (sizes, line heights, letter spacings, paragraph spacings for `heading 1–6`, `paragraph/large · regular · small · mini`, `caption`, `monospaced`)
- `font definitions/font-family-body` off Antillia's `family/primary` onto local `family/secondary` — both resolve to **Poppins**. This was the heaviest binding in the file: **1,983 text nodes and 13 text styles**.
- 7 literal strings turned into aliases: `font-family-serif`, `monospaced/font-weight`, `caption/font-weight`, `paragraph/paragraph-weight`, `paragraph/paragraph-medium-weight`, `paragraph/paragraph-bold-weight`, `font-family-monospace`

**Verified: zero remote aliases remain in the `typography` collection.** The Antillia dependency is gone.

**One value deliberately changed** — `font definitions/font-family-monospace` was `"poppins"`, a proportional font behind a monospace token. It now points at `family/mono` (Geist Mono). Blast radius: 1 text style, 0 text nodes. The `monospaced` style is now Geist Mono Regular 16/24.

**Renamed** (non-destructive; bindings follow the variable ID) — `heading 3/heading 3 weight` → `heading 3/weight`; `paragraph/small/line height` and `paragraph/mini/line height` → `…/line-height`. Those two were the only tokens using a space instead of a hyphen, which breaks any script globbing the collection.

**Verified after the pass** — 3,024 text nodes and all 20 text styles re-read. Font sizes in use unchanged (8, 11, 12, 14, 16, 18, 32, 36, 40, 48, 96). Weights unchanged. Families unchanged. Only `monospaced` moved, as intended.

## 5. What was deliberately not touched

**The 20 text styles.** Binding text styles to variables — specifically converting `lineHeight` from AUTO to fixed px and switching `h 6`'s family — is exactly what caused the earlier regression and cost a whole file. The primitives now exist; binding the styles to them is a separate, reversible decision to take on purpose.

## 6. Two switches now ready, each one variable

Both are things previously asked for. Neither was applied, because each moves roughly two thousand text nodes at once and that should be a deliberate act, not a side effect of adding variables.

| Want | Change | Blast radius |
|---|---|---|
| Urbanist as the real primary across the library | `font definitions/font-family-body` → `family/primary` | 1,983 text nodes + 13 text styles flip Poppins → Urbanist |
| Paragraph base at 13 | `paragraph/regular/font-size` → `size/13` (currently `size/16`) | 60 text nodes + 4 text styles |

Today the library's headings are Urbanist (203 nodes) and its body is Poppins (2,021 nodes). That split is intentional only if someone decided it; otherwise the first switch is the fix.

## 7. Open points

| Point | Note |
|---|---|
| Publish the library | None of this reaches the design file until the library is published and the update accepted there. |
| `h 3` size mismatch | The `heading 3/font-size` token says 32; the `h 3` text style is 36. Pre-existing — the style is not bound to the token. Pick one. |
| Font loading cost | Nine weights per family is real page weight in the build. Subset to what semantic roles actually bind — currently regular, medium, semibold. |
| Arabic | Urbanist has no Arabic coverage. An Arabic companion face with its own size and line-height ramp is still needed; Arabic generally wants more line height at the same optical size. See `13_ux_writing_rtl_guide`. |
| Secondary family's job | If body moves to Urbanist, Poppins needs a defined job (marketing surfaces, say) or should be dropped, rather than sitting as an undefined second option. |
| Stray Inter and Geist | 798 text nodes render Inter and 2 render Geist, bound to nothing in this collection. Worth a sweep. |
