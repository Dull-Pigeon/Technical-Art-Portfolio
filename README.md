# Technical Art Portfolio

[View the portfolio](https://dull-pigeon.github.io/Technical-Art-Portfolio/) · [Blue Shift design system](https://github.com/Dull-Pigeon/Blue-Shift) · [Media provenance](Documentation/MEDIA_PROVENANCE.md) · [Maintenance rules](AGENTS.md)

Node.js renders the homepage, Kinetica and Confluence case studies, Development Notes, authorship statement and 404 page from JSON and shared templates. The site needs no framework, package installation or backend.

## Local development and build

Use Node.js 20+ and Python 3 from the repository root. Leave `SITE_BASE_PATH` unset for local builds.

```sh
node Scripts/render.mjs
python3 Scripts/check_links.py --output qa/preview
python3 -m http.server 8000 --bind 127.0.0.1 --directory qa/preview
```

Open [the local preview](http://127.0.0.1:8000/) and stop it with Ctrl+C. The export is a snapshot. After edits, render again and export to a fresh directory outside `Dist`. The exporter refuses to overwrite an existing directory.

On case-insensitive filesystems, serve the working files directly with `python3 -m http.server 8000 --bind 127.0.0.1 --directory Dist`. Rerun the renderer after JSON, template or stylesheet changes. Stylesheet URLs include a content hash.

**Never clear `Dist`.** Generated HTML shares the directory with authored styles, scripts, configuration, media, fonts and downloads. The renderer overwrites its pages in place and leaves old routes intact.

## Files to edit

| Task | Source |
| --- | --- |
| Edit the homepage, project listings, About or authorship | [Content/site.json](Content/site.json) |
| Update Kinetica copy, credits, source links or media records | [Content/kinetica.json](Content/kinetica.json) |
| Update Confluence chapters, evidence or T1 poster | [Content/confluence.json](Content/confluence.json), [template](Scripts/confluence.mjs) and [styles](Dist/confluence.css) |
| Adjust assembly stage holds or playback | [Stage data](Content/confluence.json), [case player](Dist/confluence.mjs) and [shared controller](Dist/home-preview.mjs) |
| Maintain the interactive building study | [Editor](Dist/Assets/Configurator/editor.mjs), [sketch](Dist/Assets/Configurator/building.mjs), [plan](Dist/Assets/Configurator/plan.mjs), [geometry](Dist/Assets/Configurator/geometry.mjs), [WebGL view](Dist/Assets/Configurator/scene.mjs), [controls](Dist/Assets/Configurator/controls.mjs) and [styles](Dist/Assets/Configurator/editor.css) |
| Add or revise a Development Note | [Content/notes.json](Content/notes.json) |
| Change shared markup, page generation or content validation | [Scripts/render.mjs](Scripts/render.mjs) |
| Adjust figure sizing, technical evidence or the comparison slider | [Media styles](Dist/media.css), [Notes layout](Dist/notes.css) and [slider](Dist/media.mjs) |
| Review Kinetica assets or the final PDF | [Media](Dist/Assets/Kinetica/) and [Technical Breakdown](Dist/Downloads/project-kinetica-breakdown.pdf) |
| Adjust the Portfolio styles | [Base styles](Dist/styles.css), [shared Blue Shift styles](Dist/home.css), [Kinetica](Dist/kinetica.css), [Notes](Dist/notes.css) and [About](Dist/about.css) |
| Update the external Showcase URLs | [Dist/video-config.json](Dist/video-config.json) |

Use repository casing in file paths and Markdown links. The exporter lowercases directory segments and preserves filenames. For example, `Dist/Assets/Fonts/anton-OFL.txt` becomes `/assets/fonts/anton-OFL.txt`. Use public paths in JSON and CSS. The renderer adds the Pages base path to site-relative HTML links.

## Homepage previews

Kinetica remains the featured completed study. Confluence has a case study at `/projects/confluence/`. Both projects use `published: true` for page availability. Confluence remains “In development”. Each cover, title and shared “Explore case study” button opens its project. Keep the district blockout and historical note images intact.

- A `preview` needs `src`, meaningful `alt` and the actual positive integer `width` and `height`. Use complete 16:9 sources and frames without cropping, stretching or letterboxing. Only Kinetica may set `preview.video`. Its 1920 × 1080 `preview.src` remains the poster.
- An unpublished project with a preview requires a site-relative `noteUrl`. Optional `previewLabel` identifies the stage. The renderer verifies that the destination exists. [Select the latest Confluence note](#development-notes) when editing the data.
- Keep the [Blue Shift project layouts](https://github.com/Dull-Pigeon/Blue-Shift/blob/main/GUIDELINES.md#layout-and-spacing). Stack the full-width cover above the text through 650px for Kinetica and below 768px for Confluence. The Confluence action uses Ink on its light section. Keep the pale blue action on Kinetica.
- Keep both spreads on the main grid. On short desktops, adjust the width of the media column alone. The Kinetica frame stays on the right and Confluence on the left.

Keep `focusAreas` as a nonempty array of nonempty strings for renderer validation. The introduction displays `intro`. The footer uses a separate descriptor, hidden at 560px and below.

The Confluence cover and case opening share the B01 sunset render. Export each responsive width in `media.overview.widths` directly from the full frame, using the filename pattern `b01-street-<width>.webp`. Check the railings at actual display sizes.

## About and authorship

Edit the `authorship` object in `Content/site.json`. Its `linkLabel` appears below the homepage About text and opens `/about/authorship/`. The page uses `title`, `summary` and a `body` array of sections. Each section needs a `heading` and a nonempty array of plain-text `paragraphs`.

The renderer reserves `/notes/confluence-ai-assisted-development/` for a static redirect with a fallback link. The statement stays outside the archive, homepage note list and Previous/Next navigation.

## Development Notes

`Content/notes.json` holds published notes. Sort order is descending `date`, then ascending `slug`. The homepage shows up to three entries. The archive at `/notes/` groups entries by month. Both lists show the date, full title including the project name, and summary. The same order drives Previous/Next links.

**When adding or revising a Confluence note**, set its project's `noteUrl` in `Content/site.json` to `/notes/<slug>/` for the latest published Confluence entry. The renderer checks this order and uses the full note title in the case study. If removing a note, update incoming links and remove only its generated route. Preserve shared media. Empty and single-note lists work when all project links remain valid.

### Note fields

| Field | Format |
| --- | --- |
| `slug` | A unique string of lowercase letters and digits with hyphens between words. Keep published slugs stable. |
| `date` | Editorial date in `YYYY-MM-DD`. Use the publication date unless the author specifies a development date. |
| `project`, `title`, `summary` | Nonempty text. Include the project name in the title. |
| `body` | One or more sections with a nonempty `paragraphs` array and optional `heading`, `media` and `links`. Each paragraph is plain text or a pair of nonempty `label` and `text` strings. The label appears in bold before an em dash. All text is escaped. |
| `links` within a section | Ordered records with `label` and `url`. Use site-relative or HTTPS URLs. See [action roles](#visual-interaction-grammar) for `primary`. |
| `media` at note level | Required end-of-article image array. Use `[]` when empty. |
| `hero`, `tags` | Optional opening image and optional array of tag strings. |
| `layout` | Optional `"sequence"` uses [article-specific styles](Dist/note-layouts.css) for full-column diagrams and side-by-side comparisons, with separate height limits for centred single views and sliders. Consecutive split groups sit side by side in wide reading columns. |

### Images and comparisons

Store supplied note images in `Dist/Assets/Notes/<Title-Case-Slug>/` and reference them as `/assets/notes/<slug>/filename.webp`. Existing project images may be reused. Each image needs `src`, meaningful `alt` and actual positive integer `width` and `height`. Preserve aspect ratios and supplied captions. Section media follows the last paragraph by default. Set `afterParagraph` to a one-based paragraph number to place a figure earlier. Each figure group belongs to the paragraphs since the previous group. Related links close the section.

- On an ordinary illustration, `"composition": "wrap"` floats the figure and caption together. Text returns to its regular measure below the figure. The next group always starts clear.
- Use `"composition": "split"` for a self-contained example, including a shared-caption pair. Both layouts return to one reading column when the article body is narrower than 49rem. Give sliders, expanded evidence and broad technical drawings their own row.

- Omit `layout` for a single figure. Use `"portrait"` for a tall diagram. Set `"size": "detail"` on a supporting close-up.
- For separate captions, place two adjacent `layout: "paired"` images in the section.
- For one shared caption, use a group with `layout: "paired"`, a nonempty `caption` and an `images` array of exactly two panels. The panels must have identical dimensions and omit individual captions, layouts and disclosures.
- The mountainside note adds `coastline` to a static pair. Its `src`, `width`, `height`, `alt` and `caption` describe the island. The local `bands` image must match the relief pixel for pixel and encode the order in which contours flood. [Coastline playback](Dist/coastline.mjs) enhances the pair only on articles that request it. Keep both fallback panels available.
- A nonempty `disclosure` on a single full-width section image creates a collapsed, keyboard-operable figure. Keep the shared plus/minus marker. Only use a disclosure to reveal additional content. A visible figure has a single presentation size and can link to the original for detail.
- For wide Blueprint, Shader Graph or interface evidence, use `readableWidth` on a single disclosed note image or a case-study image. The value is a positive integer no greater than the source width. Only that figure gains a named, keyboard-focusable horizontal scroll region. Fit ordinary screenshots, covers, posters, portrait captures and Kinetica's runtime architecture to the page.

Size the frame and caption together from the source aspect ratio. On desktop, cap article heroes at 73svh, Showcase at 67svh, diagrams at 63svh, ordinary studies and comparisons at 54–55svh, and details at 39svh. Available width can reduce these sizes. Stacked pairs can take more than one screen on phones. An expanded technical view retains its readable width and horizontal scrolling even when its height exceeds the viewport.

Ordinary images are static. Home covers still open their case studies. For technical evidence, use a native disclosure or named scroll region and a separate “View full resolution” text link to the source. Preserve the three original panels of Kinetica’s temporal Shader Graph as one continuous image with a minimum reading width of 1280 px.

Set `"slider": true` only on a shared-caption pair with verified matching camera, crop, scale and pixel dimensions. Confluence uses the same flag on `editor`. The two Floor 03 edits use the shared comparison helper. Before and After reveal each full frame. Without JavaScript the panels retain the thin seam, stacking at 850px and below.

## Visual interaction grammar

Follow the [Blue Shift interaction rules](https://github.com/Dull-Pigeon/Blue-Shift/blob/main/GUIDELINES.md#components-and-interaction). Use Inter for technical labels and numbered steps. Separate peer entries with a single thin rule. Let changes of background mark chapters, preserving the two homepage Notes rules and the frames and seams around evidence.

Use `action` for links and `back` for parent navigation. Keep source links, returns and Notes navigation secondary. Reserve filled buttons for “Explore case study” and primary PDF downloads. In note links, put the primary PDF first with `primary: true` and the related case study second. Retain the native `download` attribute.

Keep Work, Notes, About and Contact in the header. The Notes link targets `/#notes`. The Development Notes heading opens `/notes/`. The homepage tracks the current section with `aria-current="location"`, including under reduced motion. Child pages mark the parent section with `aria-current="true"`. The 404 page has no current item. Keep the label metrics fixed and use blue with slightly thicker outlines for the current link. Same-page navigation and Back to top scroll continuously from the current position. Use 300 ms plus 180 ms times the square root of the distance in viewport heights, capped at 900 ms. Skip heading entrances during travel and respect reduced motion. Preserve hover feedback and visible keyboard focus.

Use `navLink` for header and case navigation so the active weight has room without shifting adjacent links. Both case studies track reading position with `case-contents.mjs` and `aria-current="location"`. Leave the bar unselected before the first chapter and in unlisted chapters. Keep native fragment navigation and allow for the measured sticky bar height.

Keep the three staggered homepage masthead entrances and one 500 ms entrance for each case title. Selected headings can enter once over 360 ms during ordinary reading. Rapid scroll and fragment navigation skip entrances. The cover and title share hover feedback. Use three interaction timings. Button and link feedback and disclosure markers take 120 ms. Film switches, selection markers, disclosure content, comparison shortcuts and configurator panels take 180 ms. Supported same-origin navigations use a native 220 ms page fade. Presses, playback controls and direct manipulation respond immediately. Header and chapter selection remain free of underlines. Reduced motion skips nonessential movement.

## YouTube Showcase

The [full Kinetica Showcase](https://youtu.be/U2FNPUOYYns?si=NcpO51QfnYB17_hm) uses `showcaseUrl` from `Dist/video-config.json`. The centered play control loads the privacy-enhanced YouTube embed on activation. Preserve the poster fallback.

[Building System T1](https://youtu.be/baJkT14LD4M) uses `confluenceShowcaseUrl` in the same file. Rerender after any URL change. Keep the text-free 16:9 `showcase.poster` in `Content/confluence.json` independent of the platform thumbnail. Verify both players on activation. Keep masters and working footage outside the repository.

### Local Kinetica clip exceptions

Only the following exports under `Dist/Assets/Kinetica/` are approved. Prefix each filename with `/assets/kinetica/` in JSON.

| Record | Filename | Source interval | Bytes |
| --- | --- | --- | ---: |
| Kinetica `preview.video` | `homepage-hammer-slime.mp4` | 0.40–2.40 s of the 4.53 s Hammer–Slime clip | 343,328 |
| `media.materials` | `material-comparison.mp4` | 16.00–20.30 s of the full Showcase | 1,268,617 |
| `media.weapons` | `weapon-comparison.mp4` | 33.00–37.30 s of the full Showcase | 783,523 |

Comparison records require `type: "local-video"`, the matching `src`, approved `poster`, `alt`, `width: 1920`, `height: 1080` and a distinct `previewLabel`. The `start` and `end` fields document the baked-in intervals. Each comparison retains all three impacts and recovery without adjacent shots or transitions.

All three exports scale 3840 × 2160 at 60 fps to 1920 × 1080 at 30 fps. Preserve silent H.264 High, yuv420p, NVENC slow VBR CQ 19 and MP4 fast start. Keep the original framing, direction and speed.

[The shared controller](Dist/home-preview.mjs) assigns URLs on demand with `preload="none"`. Muted inline loops start automatically when at least 50% of the frame is visible, excluding captions. Keep the circular play/pause button visible when enhanced, at least 44 × 44 CSS pixels. Playback events drive its icon and accessible name. The homepage button sits outside the project link. Other clicks on the cover open the case study. Comparison frames have no enclosing link.

### Local Confluence clip exceptions

Only the two silent excerpts below may appear on the Confluence case page. Each has a 6 MB ceiling and an exact path and SHA-256 in the [public audit](Scripts/audit_public.py). Keep the complete film on YouTube. Do not use either file in Notes.

| File | Source interval | Bytes | Purpose |
| --- | --- | ---: | --- |
| [Balcony assembly](Dist/Assets/Confluence/balcony-assembly.mp4) | 7.40–17.60 s | 1,309,654 | Separate and reassemble one two-bay balcony |
| [Building assembly](Dist/Assets/Confluence/building-assembly.mp4) | 18.50–40.50 s | 4,803,307 | Follow the assembly from a unit to six storeys |

The exploded drawing stays in Spatial Units. Both excerpts share a light presentation area in From Unit to Building. Building assembly opens first. Switching films changes the stage list and preserves each film’s position. Both wait for input, play once and pause on a film switch, when scrolled away or when the tab is hidden. Keep the local play, pause and replay icons and their accessible names.

The building stages use `system.steps` and the balcony stages use `system.balconySteps`. In each list, `start` sets the stage boundary and `hold` selects a paused frame in seconds within that film. Selecting a stage never changes films. Without scripting the four building stills remain visible. If an excerpt fails, show its own stills or poster and descriptions. Review the frames, stills and timing before changing a file or its audit hash.

## Interactive building study

Open `/projects/confluence/#building-demo` in the local build. The Confluence player imports the editor as the reader approaches the figure. Keep the original capture accessible below the workspace and visible on its own if JavaScript or WebGL 2 is unavailable. A normal static web server is sufficient for the native modules.

The demonstration uses independent browser code, an in-memory sketch and procedural solids. It has no external runtime dependency, project file format, account, persistent storage or connection to a production tool. All shipped code and example values are public. Keep the documentation of the original Unreal workflow and its measurements separate from this interactive example.

Each bay is 2 m wide. The example has six 3.4 m storeys, a 24 × 12 m envelope and a 10 m deep street floor with a recessed frontage. The four faces of a floor share a rectangular footprint. Each corner unit links two perpendicular end bays. Recesses at the ends require a solid return. Changing width or depth affects the stack. Reducing either dimension offers a trim with Undo. Reloading starts a fresh sketch.

Check the two selected windows on Floor 03, painting and erasing across a row, the four facades, floor changes, resizing and history. Confirm that Expand retains both camera views, Escape restores the article, and gestures outside the active controls still scroll the page. Test the exported lowercase asset paths under the Pages prefix, high pixel densities, a lost WebGL context and the static fallback. Keep review captures and test fixtures in ignored `qa/`.

## Maintenance

Run these checks from the repository root with `SITE_BASE_PATH` unset. Stage intended new files before the audit, which reads Git's tracked file list.

```sh
node --check Scripts/render.mjs
node --check Scripts/confluence.mjs
node --check Dist/home-motion.mjs
node --check Dist/section-motion.mjs
node --check Dist/anchor-motion.mjs
node --check Dist/home-preview.mjs
node --check Dist/external-video.mjs
node --check Dist/case-contents.mjs
node --check Dist/confluence.mjs
node --check Dist/media.mjs
node --check Dist/Assets/Configurator/building.mjs
node --check Dist/Assets/Configurator/controls.mjs
node --check Dist/Assets/Configurator/editor.mjs
node --check Dist/Assets/Configurator/geometry.mjs
node --check Dist/Assets/Configurator/plan.mjs
node --check Dist/Assets/Configurator/scene.mjs
node Scripts/render.mjs
python3 Scripts/check_links.py
python3 Scripts/check_pages.py
python3 Scripts/audit_public.py
git diff --check
git diff --cached --check
```

The link check covers internal files, anchors, CSS URLs, responsive sources, posters, lazy media and the legacy redirect. Check canonical and Open Graph URLs against the production Pages base. The Pages check renders and exports `/Technical-Art-Portfolio` in a temporary copy, leaving the local build at the root. Check Markdown references and external destinations separately.

- Inspect the homepage, both case studies, Notes archive, articles, authorship and 404 at desktop and mobile widths. Check images, caption frames, overflow, navigation, focus, Back to top and the old authorship URL. Python's default server can show `/404.html` directly. Test missing routes on a server that returns the custom page with HTTP 404.
- Verify autoplay, offscreen and hidden-tab pauses, persistent manual pause per clip, explicit play under reduced motion and poster fallback without JavaScript or on failure. Blocked autoplay must not retry automatically. Check keyboard operation and the separate homepage project link.
- Inspect short desktop and phone viewports. Check text flow around illustrations, matched scales, access to original evidence, keyboard scrolling, slider endpoints, touch scrolling and static comparisons without JavaScript. Check that ordinary pictures have no action or focus stop.
- Test each film’s stage selection before first play, switching and returning, seeking, replay, visibility pauses and isolated failure. Check that inactive content occupies no space and the original configurator capture opens in one step.

## Deployment

[GitHub Actions](.github/workflows/pages.yml) deploys pushes to `main` and supports manual runs. Pages supplies `SITE_BASE_PATH`. The workflow audits the repository, rebuilds HTML and uploads the verified `--output` directory. Keep generated HTML in Git for direct previews.

[AGENTS.md](AGENTS.md#validation-and-publication) covers authorization and release checks. The original private Sites deployment is separate.

Portfolio media and third-party assets carry no blanket redistribution license.
