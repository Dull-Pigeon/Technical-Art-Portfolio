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
| Add or revise a Development Note | [Content/notes.json](Content/notes.json) |
| Change shared markup, page generation or content validation | [Scripts/render.mjs](Scripts/render.mjs) |
| Review Kinetica assets or the final PDF | [Media](Dist/Assets/Kinetica/) and [Technical Breakdown](Dist/Downloads/project-kinetica-breakdown.pdf) |
| Adjust the Portfolio styles | [Base styles](Dist/styles.css), [shared Blue Shift styles](Dist/home.css), [Kinetica](Dist/kinetica.css), [Notes](Dist/notes.css) and [About](Dist/about.css) |
| Update the external Showcase URLs | [Dist/video-config.json](Dist/video-config.json) |

Use repository casing in file paths and Markdown links. The exporter lowercases directory segments and preserves filenames. For example, `Dist/Assets/Fonts/anton-OFL.txt` becomes `/assets/fonts/anton-OFL.txt`. Use public paths in JSON and CSS. The renderer adds the Pages base path to site-relative HTML links.

## Homepage previews

Kinetica remains the featured completed study. Confluence has a case study at `/projects/confluence/`. Both projects use `published: true` for page availability. Confluence remains “In development”. Each cover, title and shared “Explore case study” button opens its project. Keep the district blockout and historical note images intact.

- A `preview` needs `src`, meaningful `alt` and the actual positive integer `width` and `height`. Use complete 16:9 sources and frames without cropping, stretching or letterboxing. Only Kinetica may set `preview.video`. Its 1920 × 1080 `preview.src` remains the poster.
- An unpublished project with a preview requires a site-relative `noteUrl`. Optional `previewLabel` identifies the stage. The renderer verifies that the destination exists. [Select the latest Confluence note](#development-notes) when editing the data.
- Keep the [Blue Shift project layouts](https://github.com/Dull-Pigeon/Blue-Shift/blob/main/GUIDELINES.md#layout-and-spacing). Stack the full-width cover above the text through 650px for Kinetica and below 768px for Confluence. The Confluence action uses Ink on its light section. Keep the pale blue action on Kinetica.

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
| `body` | One or more sections with a nonempty `paragraphs` array of plain text and optional `heading`, `media` and `links`. Text is escaped. |
| `links` within a section | Ordered records with `label` and `url`. Use site-relative or HTTPS URLs. See [action roles](#visual-interaction-grammar) for `primary`. |
| `media` at note level | Required end-of-article image array. Use `[]` when empty. |
| `hero`, `tags` | Optional opening image and optional array of tag strings. |

### Images and comparisons

Store supplied note images in `Dist/Assets/Notes/<Title-Case-Slug>/` and reference them as `/assets/notes/<slug>/filename.webp`. Existing project images may be reused. Each image needs `src`, meaningful `alt` and actual positive integer `width` and `height`. Preserve aspect ratios and supplied captions. Section media follows the paragraphs and precedes the links.

- Omit `layout` for full width. Use `"portrait"` for a tall diagram.
- For separate captions, place two adjacent `layout: "paired"` images in the section.
- For one shared caption, use a group with `layout: "paired"`, a nonempty `caption` and an `images` array of exactly two panels. The panels must have identical dimensions and omit individual captions, layouts and disclosures.
- A nonempty `disclosure` on a single full-width section image creates a collapsed, keyboard-operable figure. Keep the shared plus/minus marker. For a diagram that should remain visible, use `inspect` instead of `disclosure` with a caption and `readableWidth`. Narrow views show the full figure first and let readers expand it.
- For wide Blueprint, Shader Graph or interface evidence, use `readableWidth` on a single disclosed note image or a case-study image. The value is a positive integer no greater than the source width. Only that figure gains a named, keyboard-focusable horizontal scroll region. Fit ordinary screenshots, covers, posters, portrait captures and Kinetica's runtime architecture to the page.

Keep the Floor 03 before and after views at the same scale and crop. The pair shares one caption and a thin divider, stacking below desktop widths.

## Visual interaction grammar

Follow the [Blue Shift interaction rules](https://github.com/Dull-Pigeon/Blue-Shift/blob/main/GUIDELINES.md#components-and-interaction). Use Inter for technical labels and numbered steps. Separate peer entries with a single thin rule. Let changes of background mark chapters, preserving the two homepage Notes rules and the frames and seams around evidence.

Use `action` for links and `back` for parent navigation. Keep source links, returns and Notes navigation secondary. Reserve filled buttons for “Explore case study” and primary PDF downloads. In note links, put the primary PDF first with `primary: true` and the related case study second. Retain the native `download` attribute.

Keep Work, Notes, About and Contact in the header. The Notes link targets `/#notes`. The Development Notes heading opens `/notes/`. The homepage tracks the current section with `aria-current="location"`, including under reduced motion. Child pages mark the parent section with `aria-current="true"`. The 404 page has no current item. Use blue and heavier type for the current link without an underline. Preserve hover feedback and visible keyboard focus.

Use `navLink` for header and case navigation so the active weight has room without shifting adjacent links. Both case studies track reading position with `case-contents.mjs` and `aria-current="location"`. Leave the bar unselected before the first chapter and in unlisted chapters. Keep native fragment navigation and allow for the measured sticky bar height.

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

## Maintenance

Run these checks from the repository root with `SITE_BASE_PATH` unset. Stage intended new files before the audit, which reads Git's tracked file list.

```sh
node --check Scripts/render.mjs
node --check Scripts/confluence.mjs
node --check Dist/home-motion.mjs
node --check Dist/home-preview.mjs
node --check Dist/external-video.mjs
node --check Dist/case-contents.mjs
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

## Deployment

[GitHub Actions](.github/workflows/pages.yml) deploys pushes to `main` and supports manual runs. Pages supplies `SITE_BASE_PATH`. The workflow audits the repository, rebuilds HTML and uploads the verified `--output` directory. Keep generated HTML in Git for direct previews.

[AGENTS.md](AGENTS.md#validation-and-publication) covers authorization and release checks. The original private Sites deployment is separate.

Portfolio media and third-party assets carry no blanket redistribution license.
