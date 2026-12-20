# 4DCall chadcn — Figma ↔ code component mapping

Version 1.0 · 4 Nov 2026 · Owner: Design
Figma library `xv7XBV6PsXqYnoOXqhowhi` ("4DCall chadcn") — 90 component sets.

## 1. Read this first
**This library is not stock shadcn and never was.** It is a richer kit built in shadcn's style: 90 component sets against shadcn's ~50, with properties shadcn has no concept of (`Roundness` on nearly everything, `Position` for grouped controls, `Mini` and `Extra Large` sizes, Toggle Button at 384 variants).

So there is no shadcn "original" to restore it to. There is only a decision about how closely the two vocabularies should track each other. **The decision taken: align the vocabulary where it is free, keep the extras, and write the mapping down.** Forcing an exact match would have deleted working capability — in this file alone `Mini` is used 73 times, `Round` 116 times — and would have made the library *look* code-identical while `Mini`, `Roundness` and `Position` still had no counterpart. False confidence is worse than a visible difference.

## 2. What changed in this pass
| Change | Sets touched | Variants renamed | Why |
|---|---|---|---|
| `Variant: Primary` → `Default` | Button, Icon Button ×2, Badge | 108 | shadcn calls it `default`. This was the one real mismatch. |
| `Size: Regular` → `Default` | Input, Tab, Tabs, Menu Item | 56 | Half the library started its size scale at `Default`, half at `Regular`. Now all at `Default`. |
| `Skin` → `Variant`, `Outlined` → `Outline` | Button Group, Button Group Icon Button, Toggle Button, Toggle Icon Button | 960 | `Skin` was a second name for the same idea. One word now. |
| Alert property `Property 1` → `Variant`, `style` → `Style` | Alert / Status | 15 | The property was literally unnamed. |
| `worning` → `warning`, `outtline` → `outline` | Alert / Status | — | Typos. `outtline` meant `primary` had no working outline variant at all. |

Renaming a variant value is non-destructive — instances follow the component ID, not the string. Nothing was deleted.

## 3. Figma → code mapping
### Button
| Figma | Code (`buttonVariants`) |
|---|---|
| `Variant: Default` | `variant="default"` |
| `Variant: Secondary` | `variant="secondary"` |
| `Variant: Outline` | `variant="outline"` |
| `Variant: Ghost` | `variant="ghost"` |
| `Variant: Destructive` | `variant="destructive"` |
| `Size: Default` | `size="default"` |
| `Size: Small` | `size="sm"` |
| `Size: Large` | `size="lg"` |
| `Size: Mini` | **no counterpart — add a `xs` entry to the CVA or stop using it** |
| `Size: Extra Large` | **no counterpart — add `xl` or stop using it** (2 instances only) |
| `Roundness: Round` | **no counterpart — a `rounded-full` override or a CVA entry** |
| `State: *` | not a prop. Hover / focus / disabled are CSS states |
| — | `variant="link"` exists in code with **no Figma variant**. Use `Link Button` instead, or add it. |

### Badge
`Default | Secondary | Outline | Ghost | Destructive` → shadcn ships `default | secondary | destructive | outline`. **`Ghost` has no counterpart.**

### Others
`Input`, `Tab`, `Tabs`, `Menu Item` now all start at `Size: Default`. `Button Group`, `Toggle Button` and their icon variants now use `Variant: Outline | Ghost`.

`State` is never a code prop anywhere — it exists in Figma so designers can show hover, focus, error and disabled. Developers get those from CSS pseudo-classes and `aria-*`.

## 4. Duplicates — found, labelled, not deleted
Nothing was deleted because every copy but one is still referenced, and usage in consuming files cannot be seen from the library.

| Set | Instances in this file | Action |
|---|---|---|
| `Alert` `58:5416` — Neutral / Error | 33 | **Keep.** This is the shadcn shape. Described as the default choice. |
| `Alert / Status` `3033:1389` — 5 variants × 3 styles | 7 | **Renamed.** Not a duplicate — a different alert system that happened to share the name. Now distinguishable. |
| `Icon Button` `9:775` | 248 | **Keep.** Canonical. |
| `Icon Button (duplicate — consolidate)` `3025:1338` | 48 | **Renamed.** Structurally identical. Reassign the 48 instances, then delete. |
| `Textarea` `16:1745` | 10 | **Moved.** Was filed on the *Tooltip* page. Now on Textarea. |
| `Textarea (duplicate — unused, safe to delete)` `3023:43229` | 0 | **Renamed.** Zero references. Safe to delete once another file is ruled out. |

## 5. Open decisions
| Item | Note |
|---|---|
| Delete the two flagged duplicates | Needs someone to confirm no consuming file references them. Deleting detaches any instance that does. |
| `Mini` / `Extra Large` / `Roundness` | Either add matching CVA entries in code, or retire them from Figma. Right now a designer can specify something a developer cannot build. `Extra Large` has only 2 instances — the cheapest to retire. |
| `link` variant and `icon` size | Both exist in shadcn's Button CVA with no Figma equivalent. `Link Button` and `Icon Button` cover them as separate sets, which is a reasonable choice — but say so, or developers will look for `variant="link"` on Button. |
| Badge `Ghost` | No shadcn counterpart. Add to the CVA or drop. |
| Value ordering | `Badge.Variant` and `Tab.Size` now list `Default` last in the picker, because Figma orders by first occurrence. Cosmetic; fixable by reordering the variant children if it bothers anyone. |
| Publish | None of this reaches consuming files until the library is published and the update accepted there. |
