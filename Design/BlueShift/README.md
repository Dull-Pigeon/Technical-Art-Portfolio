# Blue Shift

Blue Shift is Lin Wenqi's visual identity for presenting technical art and building related tools. This directory in the Technical Art Portfolio repository is its canonical reference.

The Portfolio introduced the contrast between an emphatic condensed title and an offset italic serif phrase. The same composition gives the author a small signature and the work a large, uninterrupted field. Cool paper, mist-blue sections, deep navy and thin rules carry that hierarchy into long articles. In the Building Configurator, the same colors help distinguish the drawing, the controls and the current selection.

The reference typefaces are **Anton** for display, **Source Serif 4** for editorial headings and italics, and **Inter** for reading and controls. The Portfolio serves its own WOFF2 files. See [Typography](GUIDELINES.md#typography) for the font sources, licenses, fallback order and web-specific adjustments.

## Start here

| Question | Reference |
| --- | --- |
| What should lead, how should it read, and what can change? | The [guidelines](GUIDELINES.md) cover visual decisions, measured contrast, examples and adaptations. |
| Which values can a tool or agent reuse? | The [token file](tokens.json) records the palette, semantic roles and scoped parameters in plain JSON. |
| What does the website actually render? | [Shared templates](../../Scripts/render.mjs), [base styles](../../Dist/styles.css), [Blue Shift styles](../../Dist/home.css), [Kinetica](../../Dist/kinetica.css), [Notes](../../Dist/notes.css) and [About](../../Dist/about.css) define the cascade. |

## Scope

**Applied today** — The Technical Art Portfolio shares one web implementation across the homepage, Kinetica Case Study, Development Notes, authorship statement and 404 page. The Project Confluence Building Configurator adapts the identity to a dense editing workspace.

**Proposed extensions** — Technical Breakdown, Motion Graphics, Technical Diagrams, Presentation Slides, Technical Documentation and additional Development Tools. Existing diagrams and downloads provide examples of content. Each new medium still needs its own review.

The identity governs the presentation around the work. The game world's art direction, architecture, environmental palette and fictional brands belong to their respective projects. A warm render or a multicolored graph can sit intact on a Blue Shift page.

## Adopt it

1. Identify the main task and the evidence it needs. Choose the first thing a viewer should see, the explanation that follows and the action they can take.
2. Read the relevant section of the guidelines. **Established** applies across projects. **Application-specific** describes an implementation in context. **Proposed** needs a trial and approval in the target medium.
3. Parse the tokens with a standard JSON reader. Resolve each `established.color.roles` value by key in `established.color.primitives`. For example, `textPrimary` resolves to `ink`, then `#11253F`. Start with `established.typefaces` for the family names. The Portfolio's `typography.families` and `typography.webFonts` map the same roles to CSS stacks and local files. Preserve CSS units and responsive expressions when implementing for the web.
4. Map the roles to local styles. Borrow from `applicationSpecific.portfolio` or `applicationSpecific.buildingConfigurator` only when the purpose and constraints match. The Portfolio and Configurator maintain their own styles independently of the JSON reference.
5. Review real content at the intended size. Check the widest label, a long title, the smallest annotation and the busiest image. Test the fallback typeface, contrast, keyboard use and reduced motion where applicable.

## Maintain it

Update the guidelines and tokens together when an approved identity decision changes. Record the role, scope, evidence and any exceptions. Promote a local adjustment only after reviewing its use across projects. Keep project-specific mappings with the project and link back here for the full specification. Use Git history to trace revisions.

**For AI agents** — Read this entry point, the [guidelines](GUIDELINES.md) and [tokens](tokens.json) alongside the destination project's instructions. Resolve roles before copying values. Check actual rendering and flag conflicts, missing fonts or unverified assumptions. Keep proposed treatments out of established defaults. Follow the [Portfolio maintenance rules](../../AGENTS.md) for changes here.
