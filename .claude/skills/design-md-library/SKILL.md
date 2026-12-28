---
name: design-md-library
description: 134 real-website DESIGN.md analyses (colors, type, spacing, components) from VoltAgent/awesome-design-md, to borrow a visual direction for a portfolio page, program guide, slide deck or diagram. Use when asked for a design reference, "make it look like X", or to pick a style for documents or presentations. Not for changing the Shelf44 app's own look.
license: MIT
metadata:
  source: https://github.com/VoltAgent/awesome-design-md
---

# DESIGN.md reference library

`references/<brand>.md` holds one DESIGN.md per site (e.g. `notion.md`, `stripe.md`, `apple.md`, `ibm.md`, `gitbook.md`, `mintlify.md`, `linear.app.md`, `claude.md`). Each starts with YAML tokens (colors, typography, spacing, radius) followed by component and layout rules.

## When to use

- Portfolio pages, program guides (설명서·안내서), slide decks, diagrams: pick a direction, then write the output with those tokens.
- The user names a site ("노션처럼", "Stripe 느낌"): read that file.
- The user has no preference: suggest 2-3 files that fit the purpose, one line each, and recommend one. Good starting points:
  - documents and guides: `gitbook`, `mintlify`, `notion`, `ibm`
  - portfolio and presentation: `linear.app`, `apple`, `vercel`, `stripe`, `claude`
  - public-sector or formal reports: `ibm`, `mckinsey`, `deloitte`

## Rules

1. List files with `ls .claude/skills/design-md-library/references/`; read only the one or two you use (each is 20-60 KB).
2. Borrow tokens and layout rules, never the brand itself: no other company's logo, name, slogans or illustrations in the output.
3. The Shelf44 app (`output/shelf44-dev`) has its own design rules (`docs/디자인_체계.md`, README 3-1-1). Do not restyle the app from this library; the shelf44-workflow skill governs app changes.
4. Korean text: when a file names a Latin-only font, pair it with a Korean system font stack (e.g. `"Pretendard", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif`) and say so.
5. State which file you used beside the deliverable.
