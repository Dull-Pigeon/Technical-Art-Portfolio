# Portfolio maintenance

Read [README.md](README.md) for the build, content schemas, interaction rules and validation steps. Work only in this portfolio. Preserve the approved layout, copy, identity and media unless the user requests changes. Keep unrelated work intact.

Edit the JSON sources and shared templates, then regenerate HTML. Never clear `Dist` or hand-edit generated pages. Preserve the original private Sites identity in `.openai/hosting.json`. Do not create another Site or modify or publish the private Kinetica Unity project.

## Repository naming

- Use initial capitals at every directory level. Keep `Content`, `Design`, `Dist`, `Documentation` and `Scripts`, including the `Design/BlueShift` migration notice. Examples include `Dist/About/Authorship`, `Dist/Assets/Fonts` and `Dist/Projects/Confluence`.
- Capitalize each hyphen-separated word in note folders, preserving `AI`. Match the folder names under `Dist/Notes` and `Dist/Assets/Notes`. Keep public URL directories and slugs lowercase. Use exact repository casing in file references and Markdown links.
- Keep `README.md` and `AGENTS.md` as the only Markdown files at the repository root. Put supporting documents in `Documentation`, including [media provenance](Documentation/MEDIA_PROVENANCE.md). Use uppercase Markdown stems with underscores and a lowercase `.md` extension.
- Use lowercase filenames with hyphens for web files and media, and underscores for Python scripts. Preserve license filenames, `.github/workflows` and `.openai`. Keep temporary captures and verification files in ignored `qa/`.

## Publication language

Publish site content and documentation in English, including captions, alt text, navigation and visible text in new media. Preserve established names, technical identifiers and stable URLs. Keep the author's student identity and approved wording. Never invent contact details, imagery, milestones, results or performance claims.

Keep internal test and revision identifiers out of public copy, captions, alt text, diagrams and documentation. Use descriptive names for each study. Keep captions focused on what the reader can see.

## Content and authorship

- Tie Kinetica implementation claims to `sourceCommit` in [Content/kinetica.json](Content/kinetica.json). Deployment work alone requires no new source review.
- Keep Kinetica dominant. Confluence has its own case study with `published: true` and status “In development”. Its cover and title open `/projects/confluence/`. Keep the [homepage preview rules](README.md#homepage-previews). Link the latest note from the case study and distinguish planned work, isolated tests and changes in the district.
- Use [Development Notes](README.md#development-notes) for documented progress, design decisions, technical problems, validation and evidence-based retrospectives. Require supplied progress for Confluence. Preserve prior titles, dates, slugs, bodies, heroes and media when adding notes. Update Confluence's `noteUrl` to its latest published note whenever adding or revising one.
- Maintain the [standing AI statement](README.md#about-and-authorship) in `Content/site.json` under `authorship`. Keep the About entry and legacy redirect. Scope claims to the relevant project and stage. Preserve each article's disclosures about personal contributions and AI assistance.
- When adding or revising a technical note, check the project's public GitHub repository. Where public documentation adds technical detail, include a descriptive secondary link in the relevant section. Revisit earlier notes when documentation appears later. Skip unrelated links and never link private implementations or unapproved material.

## Design and media

Use the independent [Blue Shift guidelines](https://github.com/Dull-Pigeon/Blue-Shift/blob/main/GUIDELINES.md) and [tokens](https://github.com/Dull-Pigeon/Blue-Shift/blob/main/tokens.json) as design references. Keep the implementation and font files local. Follow the [visual interaction grammar](README.md#visual-interaction-grammar). Reuse shared helpers. Scope intro and preview styles to homepage classes. Preserve the approved fonts, licenses, palette, contrast and reduced-motion behavior. Avoid new decorative animation or dependencies.

Keep Selected Work above the text-only Notes list. Preserve thin dividers below the Notes heading and before About, natural title wrapping and balanced spacing. Avoid thumbnails, duplicate archive links and competing buttons. Keep the footer GitHub mark and label together.

Use only supplied evidence. Reserve pairs for direct comparisons. Match framing and scale where the evidence allows, preserve parameters and results, and keep the clearest single image for an overview or detail. Follow the [figure formats](README.md#images-and-comparisons). Captioned figures retain a thin outer frame and caption separator. Pairs meet at one thin divider even when stacked at 850px and below.

Preserve the reviewed 2400 × 1350 Spline hero crop and all technical connections. Keep the Window Kit disclosure readable. Its run summary points to a different output directory and cannot validate the pictured module.

Use separate [external Showcase URLs](README.md#youtube-showcase) for Kinetica and Confluence. Keep the T1 poster text-free and use it as the playback entry. Allow only the [three Kinetica clips](README.md#local-kinetica-clip-exceptions) and [two silent Confluence assembly studies](README.md#local-confluence-clip-exceptions) as local video. The latter belong only on the Confluence case page. Pin each file by exact path and SHA-256 with a 6 MB ceiling in the [audit](Scripts/audit_public.py). Replacements require media review and updated hashes. Preserve the posters, shared playback controller and controls. Do not add local videos to notes, extra players, audio or effects.

## Screenshot and Media Privacy

Review new or changed media, including posters, video frames, thumbnails and review copies. Before capture, check panels, logs, file pickers and recent files for local paths, usernames, accounts, credentials and unauthorized personal or school details. Hide unrelated tabs, notifications and desktop content. Reframe or retake when needed.

For historical captures, cover sensitive text and its edges in the source image with opaque pixels sampled from the surrounding background. Never use generative reconstruction, blur, translucent masks or page overlays. Preserve parameters, versions, results, runtime state, node connections, code, authorized names, public links, relative paths and Unreal virtual paths. Strip unnecessary EXIF, GPS and XMP metadata while retaining required color profiles.

Inspect final files at native resolution and verify the built site loads the sanitized assets. OCR may assist. If redaction risks exposing sensitive information or changing evidence, hold the affected media and report it.

## Validation and publication

Run the [README checks](README.md#maintenance) and inspect the full diff before committing. Review authored sources, rendered pages and binary changes. The audit is heuristic. Keep credentials, local absolute paths, temporary files, raw recordings, Base64 video, Unity files and third-party source assets out of Git.

Respect the user's publication instructions. For local-only review, stop before committing or pushing. Run the audit before every push. Pushing to `main` deploys automatically. After an authorized push, wait for the matching Pages workflow and verify the live pages, assets and affected redirects.

## Commit Messages

Use a concise, single-line English title. Start with a capitalized imperative verb, describe the change and omit type prefixes and the final period. Leave the body empty, including for squash merges.
