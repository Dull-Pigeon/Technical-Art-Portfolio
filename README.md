# Technical Art Portfolio

Existing static portfolio: Node.js renders HTML from JSON. No framework, package installation or backend. YouTube is loaded only after a visitor clicks Play.

Kinetica has three approved muted local clips: the homepage preview and the two short case-study comparisons. The complete Showcase remains on YouTube.

See [Blue Shift](Design/BlueShift/README.md) for the visual identity, application guidelines and reusable design tokens.

## Local development and build

Requires Node.js 20+ and Python 3. From the repository root:

```sh
node Scripts/render.mjs
python3 Scripts/check_links.py
python3 Scripts/audit_public.py
python3 -m http.server 8000 --directory Dist
```

The direct preview above works on case-insensitive filesystems. On a case-sensitive filesystem, run `python3 Scripts/check_links.py --output qa/preview` after rendering and serve that directory with `python3 -m http.server 8000 --directory qa/preview`. Use a fresh output directory for each export.

Open http://localhost:8000. Stop with Ctrl+C. For a direct preview, edit CSS and refresh; after changing templates or content JSON, rerun the renderer. Never clear `Dist`: it also contains authored assets.

Repository directories use initial capitals at every level. Public URLs use lowercase directories. For example, `Dist/Assets/Notes/Confluence-Window-Kit-Facade-Assembly/window-kit-interface.webp` is served at `/assets/notes/confluence-window-kit-facade-assembly/window-kit-interface.webp`. Use the public form in JSON links and CSS URLs. The exporter preserves filenames, including license names.

## Files to edit

- `Content/site.json`: home, About, authorship and project listing.
- `Dist/about.css`: the About link and the authorship page layout.
- `Content/kinetica.json`: Kinetica copy, public source link, credits and media records.
- `Scripts/render.mjs`: shared templates.
- [Media provenance](Documentation/MEDIA_PROVENANCE.md) records Kinetica verification and Window Kit crops.
- `Dist/styles.css`: existing visual system.
- `Dist/Assets/Kinetica/`: optimized Showcase stills, architecture SVG and supplied Shader Graph captures.
- `Dist/Downloads/project-kinetica-breakdown.pdf`: public final Breakdown.
- `Dist/video-config.json`: external Showcase URL.

`Content/site.json` also defines the ordered `focusAreas` array of nonempty labels shared by the homepage intro and every page footer. Update this list once when the portfolio's scope changes; keep the mobile footer scope and back-to-top arrow visible. Native evidence disclosures use a shared marker that changes from `+` to `−` when open.

## Homepage previews

Whenever a Project Confluence development note is added or revised, update Confluence's `noteUrl` in `Content/site.json` to the latest published Project Confluence note, using the same date-descending, slug-ascending order as the Notes renderer. Both the homepage cover and project title must open that note. Keep older article routes and media intact; changing this link does not require replacing the homepage image or changing `published: false`.

Project records may include a `preview` image (`src`, meaningful `alt`, real positive integer `width` and `height`). Unpublished project image previews also require a site-relative `noteUrl` matching an existing note; optional `previewLabel` describes the supplied stage, such as `Early blockout`. Keep Confluence `published: false`: its secondary image/title open the existing development note, without creating a case-study route or a new primary button. Projects without preview data retain the text presentation. Kinetica remains the dominant completed case study, selected by slug rather than array position.

Homepage project covers must use complete 16:9 source images and 16:9 display frames, without cropping, stretching or added letterboxing. The renderer validates their dimensions and rejects crop parameters. Kinetica's `preview` may additionally specify `video: "/assets/kinetica/homepage-hammer-slime.mp4"`; its existing `src` remains the static poster. This exact video is allowed only for Kinetica's homepage. Confluence uses the separate 1920 × 1080 `/assets/confluence/homepage-district-massing.webp`, proportionally reduced from the supplied 3840 × 2160 district massing screenshot. Keep Kinetica's large cover and Confluence's smaller left-image/right-text layout on desktop. On mobile, both covers stack above their text and fill the same content width, without fixed or maximum image widths. Verify file and displayed dimensions when changing records. These cover rules do not apply to article technical images, which retain their original proportions, or alter case-study/YouTube poster framing.

Homepage Development Notes is a text-only editorial list: date, project classification, complete article title, summary and thin dividers, with no thumbnails, shortened titles, image columns or extra buttons. The shared `noteList` uses full titles on both the homepage and `/notes/`; article heroes/bodies/dates/slugs remain unchanged. The homepage still takes the latest three sorted notes, including empty and single-note states. Removing a referenced note also requires updating the project's optional preview/link; never delete images still used by historical articles.

Keep homepage intro spacing and preview styles scoped to homepage classes. The Hero names the work, its supporting line gives engine/study context, and About describes the approach; avoid repeating the same tagline in all three places. Retain student identity, shared focus areas, existing typography and the original palette.

### Local Kinetica clip exceptions

Only three exact Kinetica exports are approved for local video publication. `Dist/Assets/Kinetica/homepage-hammer-slime.mp4` uses source seconds 0.40–2.40 of the supplied 4.53-second Hammer–Slime clip: a 2.00-second loop retaining a short lead-in, impact, particles, rebound and recovery while removing excess idle time. The 343,328-byte homepage export remains unchanged.

The case-study `materials` and `weapons` records in `Content/kinetica.json` use `type: "local-video"`, their exact `src` paths `/assets/kinetica/material-comparison.mp4` and `/assets/kinetica/weapon-comparison.mp4`, the existing `poster`/`alt`, real `width: 1920` / `height: 1080`, and a nonempty `previewLabel` for the control. Their `start`/`end` fields retain source provenance: 16.00–20.30 and 33.00–37.30 seconds of the supplied complete Showcase, each a 4.30-second loop. The reviewed ranges retain the three-way comparisons, impact, particles and recovery while excluding neighboring solo shots and film transitions. They are baked into the exports, not applied again by the player. Keep captions accurate for video excerpts. The renderer accepts only these two key/path pairs for local comparisons; it must not allow arbitrary video records.

All three clips are proportionally reduced from 3840 × 2160 at 60fps to 1920 × 1080 at 30fps, with no speed change, crop, reverse, padding or new imagery. They use H.264 High / yuv420p, NVENC slow VBR CQ 19, no audio and MP4 fast start. The material and weapon exports are 1,268,617 and 783,523 bytes, respectively. Keep source recordings and transcode intermediates outside tracked publication files. The audit pins each exact path and reviewed SHA-256, with a 6 MB ceiling per clip; replacements require media review and a hash update. Do not allow other local videos or relax the source/credential checks.

`Dist/home-preview.mjs` shares one lightweight controller across the homepage preview (`data-home-preview`) and two case-study frames (`data-local-preview`). It assigns each video URL only when playback is requested, with `preload="none"`, muted inline looping and a 50% visibility threshold measured on the media frame, excluding its caption. Offscreen or background pages pause; each manual pause persists across returns. Reduced motion starts with the poster and requires explicit play. A blocked automatic attempt stays on the poster without repeated automatic retries. Keep the always-visible circular 44 × 44 minimum control separate from the homepage project link, with actual playback events driving its distinct Play/Pause name and icon, visible keyboard focus and no volume/fullscreen/progress controls. Case-study frames have no enclosing link; only their real button controls playback. Pausing a started preview retains its frame; media failures retain the poster. Keep the full-size poster fallback and reserved 16:9 space when JavaScript or playback is unavailable. Preserve the complete Showcase's existing YouTube module, privacy-enhanced domain and click-to-load behavior.

## About and authorship

Maintain the standing AI use and authorship statement in `Content/site.json` under `authorship`. The homepage About section uses `linkLabel` to open `/about/authorship/`. The page uses `title`, `summary` and a `body` array of sections with a `heading` and plain-text `paragraphs`. The renderer reserves `/notes/confluence-ai-assisted-development/` for a static redirect with a fallback link. Check both paths in local and Pages builds. Keep project-specific contributions and AI disclosures in the relevant notes.

## Development Notes

`Content/notes.json` is an array of published notes. The renderer produces `/notes/` and `/notes/<slug>/`, sorted by publication date (newest first), and adds the latest three to the homepage between Selected Work and About. An empty array shows an empty state; one note is sufficient. Existing project case studies remain the primary portfolio content.

To add a note, append an object with a unique lowercase, hyphen-separated `slug`, an ISO `date` (`YYYY-MM-DD`, the publication date), `project`, `title`, `summary`, `body`, and `media`. `body` contains sections with an optional `heading`, a `paragraphs` array of plain text, and optional `links` (`label` and `url`, with `primary: true` only for an important download). Link order in JSON is preserved; place the primary PDF download before related secondary links. Optional `tags` is an array of strings. Text is escaped by the renderer; HTML and Markdown are not interpreted. Keep published slugs stable and do not silently rewrite old notes when adding new ones.

Use only supplied media. Store note-specific images under `Dist/Assets/Notes/<Title-Case-Slug>/`; existing project images may be referenced directly. Optional `hero` and each `media` item use `src`, meaningful `alt`, positive integer `width` and `height`, and optional `caption`. URLs must be site-relative (for example `/assets/notes/<slug>/image.webp`) or HTTPS. Images retain their aspect ratios; optimize supplied files consistently with existing assets. Captioned note figures, including comparisons and disclosed evidence, keep a shared thin outer border and a thin separator above the caption. No placeholder imagery or local video in notes.

Each body section may also include an optional `media` array, using the same image fields. It renders after that section's paragraphs, before any related links. Omit `layout` for a full-width figure; use `layout: "portrait"` to center and constrain a tall diagram, or mark two adjacent images `layout: "paired"` for a desktop comparison that stacks at 850px and below. Pairs must contain two adjacent images; a wide technical figure may follow the pair in the same array. The existing hero and end-of-article media arrays remain supported. Keep readable source resolution, use supplied imagery only, and retain original aspect ratios without fixed crops.

For a comparison with one shared caption, use a section media group: `{ "layout": "paired", "images": [firstImage, secondImage], "caption": "Shared comparison caption" }`. Each panel uses `src`, `alt`, `width` and `height`, without its own caption or layout; both prepared images must have identical dimensions. The group renders as one figure with two equal desktop columns and one caption, stacking at 850px and below. Normalize screenshot framing and subject scale before export using faithful crops, proportional resizing or neutral padding; retain technical results and readable parameters. Existing individual paired figures remain supported.

A full-width section image may include `disclosure: "Supporting evidence / Construction Script logic"` to use the same native, initially closed details/summary treatment as the case study. Preserve its alt text, dimensions and caption; disclosure labels must be nonempty text and cannot be combined with image groups or layout variants. The summary remains keyboard operable with visible focus.

The Window Kit interface is technical panel evidence: it uses this existing disclosure and `readableWidth` treatment so the complete module and interface remain available without shrinking the panel text on mobile. Other ordinary screenshots retain their fitted layout.

For a wide technical figure that becomes unreadable when fitted to the page, a single disclosed note image or a case-study image record may opt into `readableWidth`, a positive integer minimum display width no larger than its actual source width. Both use the shared image-reading helper: only that figure gains horizontal scrolling and a named, keyboard-focusable region. Preserve the full image's aspect ratio, original nodes and connections, caption frame and supplied caption. Use this for wide Blueprint and Shader Graph evidence, not homepage covers, ordinary screenshots or video posters. Kinetica's runtime architecture and stacked portrait captures retain their fitted layout without horizontal scrolling. Existing figures without this field retain their rendering; never apply a minimum width globally to technical media.

The Spline infrastructure note's hero uses a faithful crop of the supplied editor screenshot to remove surrounding editor chrome and unused viewport space while retaining the complete generated path, repeated modules and direction arrow. Its export remains 2400 × 1350 (16:9). This note-specific crop does not change the complete technical evidence images or any homepage cover.

Rerun `node Scripts/render.mjs`, then both Python checks above and `node --check Scripts/render.mjs` / `node --check Dist/external-video.mjs` / `node --check Dist/home-preview.mjs`. Preview the homepage, case study, notes index and note routes at desktop and mobile widths; check images, caption frames and horizontal overflow. Check local preview viewport/background pauses, persistent manual pause, reduced motion, failed autoplay, keyboard controls and the separate case-study link. For local Pages validation, run `python3 Scripts/check_pages.py`. It builds and checks the `/Technical-Art-Portfolio` URLs in a temporary copy so the preview server serves root-relative URLs throughout. The link check includes lazy `data-src` URLs. Never clear `Dist`. When removing a note intentionally, remove only its generated route as well; the renderer does not delete old output.

Preserve the visual design. Notes describe ongoing work or supplied retrospectives, not finished functionality that has not been demonstrated. Base project claims on supplied project material. The initial Kinetica retrospective uses the existing public content and its frozen-source constraints; its date records this note's publication date, not a project milestone. Confluence notes require real supplied progress, text and media before publication.

## Visual interaction grammar

Use the shared action helper for text links and primary buttons. Label navigation and downloads in words, including “Back to top” and “Download technical breakdown (PDF)”. PDF links retain the download attribute. The footer GitHub badge includes the site's inline mark and a visible text label. Text links change color on hover and keyboard focus. Preserve the keyboard focus outline. Keep the centered play icon on YouTube posters and the separate play/pause controls on local clips.

The main navigation uses `aria-current` for its blue underline. The homepage tracks the visible section in `Dist/home-motion.mjs` even with reduced motion. Other pages mark their parent section. The shared 404 page leaves all four links unmarked. Test missing paths with a server that returns `Dist/404.html` and HTTP 404, since Python's default file server supplies its own error page.

The arrowless homepage Development Notes heading opens `/notes/`, while the Notes navigation item targets `/#notes`; do not add a duplicate View all notes button. Note pages align with the main content container. Keep completed work dominant and Notes editorial; do not turn whole rows into competing boxed CTAs. The homepage Notes heading/content boundary and Notes/About boundary use the existing thin divider color. Redistribute spacing around the bottom divider without widening the overall gap. Preserve this grammar when extending templates or content.

## YouTube Showcase

The final Project Kinetica Showcase is published on YouTube: [Watch the Showcase](https://youtu.be/U2FNPUOYYns?si=NcpO51QfnYB17_hm). `Dist/video-config.json` is the canonical runtime configuration for that URL. Its player uses YouTube's privacy-enhanced embed domain and loads only after a visitor clicks Play. The two short comparison sections use the reviewed local excerpts described above; the complete Showcase is not published as a local video.

Apart from the three exact reviewed Kinetica clips above, never add MP4s or other local video, raw recordings, Base64 video, Unity files or third-party source assets. Existing optimized stills and technical captures are retained.

## Deployment

GitHub Pages uses **GitHub Actions** as its publishing source. `.github/workflows/pages.yml` validates and builds on every push to `main` and supports manual runs. It uploads the verified copy exported by `Scripts/check_links.py --output` so published paths retain their original casing. No personal token or stored deployment secret is required. Pages supplies the repository base path through `SITE_BASE_PATH`; this keeps routes, styles, downloads and images correct under the repository URL. Local builds default to the domain root.

Codex workflow: edit this repository, run the checks above, review the diff, commit and push to `main`; check the Pages workflow completes successfully. Generated HTML is retained for direct previews; Actions rebuilds it before deployment. URL-only updates require only the video configuration change.

`.openai/hosting.json` records the original private Sites identity for reference. It does not control GitHub Pages; do not create another Site or alter the private Unity repository. The former Sites URL is not synchronized by this workflow.

## Maintenance

Read `AGENTS.md`. Run the publication audit before every push; it checks common credential patterns, local paths and forbidden source/video files. Review binary additions manually. This repository starts with a clean snapshot and does not import earlier deployment history. No blanket redistribution license is granted to portfolio media or third-party assets.
