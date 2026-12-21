# Blue Shift design guidelines

[Overview](README.md) · [Tokens](tokens.json) · [Color](#color-system) · [Type](#typography) · [Layout](#layout-and-spacing) · [Interaction](#components-and-interaction) · [Evidence](#images-and-technical-presentation) · [Cross-media use](#cross-media-application)

Blue Shift gives technical work two reading distances. Across a page, a condensed title, an italic counterpoint and a large image establish the subject. Up close, the reader can follow a label to a parameter, compare two results or inspect a connection in a graph. The composition has to work at both distances.

| Status | How to use it |
| --- | --- |
| **Established** | Apply the approved visual principle or shared color role across projects. |
| **Application-specific** | Use the recorded value or behavior to understand a particular surface. Check its fit before reusing it elsewhere. |
| **Proposed** | Test with real material in the intended medium. Approval is still pending. |

## Design principles

**Established**

- **Lead with the work.** Give the moving material, environment or technical question the strongest visual position. Keep the signature small. A project name, date or technology belongs where it helps identify the work.
- **Create tension through alignment.** Set a compact, heavy title against a more expansive italic line. Offset the second line to a deliberate edge, then align the explanation with the next image or column. Leave the resulting space open.
- **Change pace with the subject.** A dark field can hold a moving study. A mist field can open a landscape or mark a change of section. Return to a quiet reading surface for sustained explanation. Keep the alignment continuous across the change.
- **Keep the evidence legible.** Separate the claim, the image that supports it and any qualification needed to interpret it. Remove repeated metadata and production notes. Keep distinctions between a plan, a test and a completed result.
- **Give every mark a job.** A rule divides adjacent readings, a border contains evidence, a highlight identifies a change. Avoid decorative curves, arrows on every link, oversized signatures and repeated panels around ordinary prose.

### Implementation history and precedence

**Application-specific.** The [Portfolio redesign](https://github.com/Dull-Pigeon/Technical-Art-Portfolio/commit/d8f70b055c03941875faa5ce62b90ca8d7d8a460) established the current web composition. A [later comparison revision](https://github.com/Dull-Pigeon/Technical-Art-Portfolio/commit/bec75fbe681dc8010499791c6b3786f0df8aeb3d) tightened the presentation of paired evidence. Use the current rendering when a historical example differs.

The [renderer](../../Scripts/render.mjs) loads [base CSS](../../Dist/styles.css) first. It supplies the reset, body metrics, links, figures, controls and older root defaults. [Blue Shift CSS](../../Dist/home.css) defines the shared palette and type on `.portfolio-home`, `.kinetica-case`, `.portfolio-journal` and `.portfolio-error`. These body values supersede inherited root values. [Case](../../Dist/kinetica.css), [Notes](../../Dist/notes.css) and [About](../../Dist/about.css) styles follow where needed. Check selector specificity, inherited properties, the active media query and the nearest painted background.

The shared frame uses a 1520px maximum and Accent `#226BB8`. The [404 page](../../Dist/404.html) pairs Anton numerals with an offset Source Serif 4 italic message and a secondary return link on Paper. It uses the shared signature, navigation and footer. The footer reassigns two color variables locally and shows a single descriptor on wider screens.

## Color system

**Established.** The seven primitives below define the palette. The roles in [tokens.json](tokens.json) refer to these primitives by key. Select the role against the actual surface. A section can change surface while keeping the same text hierarchy.

| Primitive | sRGB | Portfolio variable | Role, pairing and limit |
| --- | --- | --- | --- |
| Paper | `#EDF2F5` | `--paper` | Main reading surface with Ink, Muted or Accent. Also the main light text on Ink. Its small difference from Panel cannot identify a control by itself. |
| Panel | `#E0EAF2` | `--panel` | Alternate field for a section, comparison or contextual header. Use Ink or Muted for small text. Avoid nesting indistinguishable pale surfaces. |
| Ink | `#11253F` | `--ink` | Primary type on light backgrounds and the inverse field behind media. Pair an Ink field with Paper, Panel or Sky. |
| Accent | `#226BB8` | `--accent` | Links, active navigation and selective emphasis on Paper. Check small text on Panel. Switch emphasis to Sky on Ink. |
| Sky | `#63B8E3` | `--sky` | Inverse highlights, labels and focus cues on Ink. Too faint for text or essential marks on the two light fields. |
| Muted | `#40576C` | `--muted` | Secondary prose, dates and captions on Paper or Panel. Low contrast on Ink. |
| Line | `#AFC2D0` | `--line` | Fine editorial rules and figure seams on light surfaces. Use a stronger cue for essential boundaries, focus or dimensions. |

### Contrast in context

Calculated from opaque sRGB colors using relative luminance and the ratio of lighter to darker luminance after adding 0.05 to each. Ratios below are rounded for display. Compare unrounded values with 4.5:1 for ordinary text, 3:1 for large text (18pt regular or 14pt bold and above), and 3:1 for visual cues required to identify controls, states or graphics. Decorative separators have a different purpose. [WCAG 2.2 text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) · [Non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)

| Foreground | On Paper | On Panel | On Ink | Decision |
| --- | ---: | ---: | ---: | --- |
| Ink | 13.69:1 | 12.66:1 | — | Primary reading text on either light surface. |
| Muted | 6.66:1 | 6.16:1 | 2.06:1 | Secondary text on light surfaces only. |
| Accent | 4.82:1 | 4.46:1 | 2.84:1 | Ordinary text on Paper. Large text or essential marks on Panel. Avoid on Ink. |
| Sky | 1.96:1 | 1.81:1 | 6.98:1 | Use for emphasis on Ink. |
| Line | 1.63:1 | 1.50:1 | 8.42:1 | On light surfaces, keep it supplementary to grouping and labels. |
| Paper | — | 1.08:1 | 13.69:1 | Inverse reading text. |

**Portfolio only.** Accent on Panel measures 4.46:1, below the ordinary-text target. Use Accent Strong (`--accent-strong`, `#2166AF`, 4.80:1 on Panel) for the Confluence progress line, Kinetica material names, the Notes archive return link and hover or keyboard focus in the Kinetica contents bar while it sits on Panel. This local value lives in `applicationSpecific.portfolio.color.accentStrong`. Keep the seven primitives unchanged.

Keep Accent on Paper and on large Panel headings such as About. The authorship link on Panel uses underlined Muted text (6.16:1) and changes to Ink on hover or keyboard focus. Check overlaid text against the changing image behind it.

The Portfolio primary action uses Ink on `#C5E5F6` (11.70:1). The footer uses `#B7E4FA` for links (11.39:1 on Ink), `#C5D5E5` for secondary text (10.31:1) and `#A7BBCD` for the central descriptor (7.82:1). Selection uses Ink on `#C4E5F1` (11.63:1). These are local treatments. The footer link and secondary values override `--accent` and `--muted` within the footer.

### Tool colors

**Application-specific.** The Project Confluence Building Configurator uses the same seven values. Map Ink by its text role and Panel by its blue section role. The tool calls these `--text` and `--blue-panel`. Its own `--panel` is a lighter working surface (`#F8FAFC`). Matching variable names alone would substitute the wrong color.

| Tool role | Treatment | Boundary |
| --- | --- | --- |
| Success, warning, error | Green `#086858`, amber `#8A4B08`, red `#B42E45` with a status label | Operational feedback. Check the actual tint beneath each message. |
| Current selection | A pale blue fill with a stronger edge, or an inverse mark for the active mode | Keep selection distinguishable from hover, focus and validity. |
| Functional categories | Use local keys and labels for the kinds of elements in a view | A category describes what an item is. A status describes what happened. Keep the two readings independent. |

The tool observations come from a read-only review of its stylesheet and documentation. The [published example](../../Dist/notes/confluence-a-building-in-two-metre-bays/index.html) shows the working view. No cross-project category palette has been established.

## Typography

**Established.** Set short focal statements in Anton Regular. Its native 400 face supplies the visual weight. Use Source Serif 4 for editorial hierarchy and its drawn italic for the signature, the masthead response and selected phrases. Use Inter for sustained explanation, captions and controls. Give technical values stable alignment. Let long titles wrap at the available width.

**Application-specific font resolution.** The Portfolio requests the following families, in order.

| Role | Fallback order | Typical use |
| --- | --- | --- |
| Display | `"Portfolio Condensed", Impact, Haettenschweiler, "Arial Narrow Bold", "Roboto Condensed", system-ui, sans-serif` | MAKING and Kinetica |
| Serif | `"Source Serif 4", Georgia, "Times New Roman", serif` | Section and article headings, italic accents, About text |
| Body | `Inter, "Segoe UI", "Helvetica Neue", Arial, sans-serif` | Paragraphs, navigation, dates, captions, controls |
| Technical label | `"Courier New", monospace` | Short metadata terms and micro labels |

`Portfolio Condensed` is the CSS alias for the self-hosted Anton file. The Portfolio disables synthesis on display titles. Source Serif 4 and Inter use separate upright and italic variable files covering 400–700. Use their native italic outlines without added skew. Font files load relative to the stylesheets with `font-display: swap`. The system families in the table provide fallbacks while files load or when a glyph is missing.

The files below are the Latin WOFF2 subsets supplied by Google Fonts. Keep each SIL Open Font License with its family. When adding text outside this coverage, inspect the rendered glyphs and supply any needed licensed subsets.

| Family and source | Hosted files | License |
| --- | --- | --- |
| [Anton](https://fonts.google.com/specimen/Anton) | [Regular](../../Dist/assets/fonts/anton-normal.woff2) | [Anton OFL](../../Dist/assets/fonts/anton-OFL.txt) |
| [Source Serif 4](https://fonts.google.com/specimen/Source+Serif+4) | [Upright](../../Dist/assets/fonts/sourceserif4-normal.woff2) · [Italic](../../Dist/assets/fonts/sourceserif4-italic.woff2) | [Source Serif 4 OFL](../../Dist/assets/fonts/sourceserif4-OFL.txt) |
| [Inter](https://fonts.google.com/specimen/Inter) | [Upright](../../Dist/assets/fonts/inter-normal.woff2) · [Italic](../../Dist/assets/fonts/inter-italic.woff2) · [U+2260 for the Kinetica inequality sign](../../Dist/assets/fonts/inter-not-equal.woff2) | [Inter OFL](../../Dist/assets/fonts/inter-OFL.txt) |

**Portfolio calibration.** Inter uses `size-adjust: 96%` on each face to keep the reading measure close to the earlier Segoe UI layout. Keep nominal sizes and line heights in the styles below. Do not apply this correction twice. Source Serif 4 uses weight 450 for headings and 400 for regular prose and the main italic accents. Check the actual faces, including the inequality sign, in a browser after replacing any files.

| Portfolio role | Size | Weight / line height | Tracking and use |
| --- | --- | --- | --- |
| Masthead lead | `clamp(3.5rem, 10.8vw, 10.2rem)` | 400 / 0.94 | Normal tracking, uppercase |
| Masthead response | `clamp(2.5rem, 5.5vw, 5.3rem)` | 400 / 1.15 | −0.05em, italic serif |
| Kinetica case title | `clamp(4rem, 11vw, 10.5rem)` | 400 / 0.98 | Normal tracking, uppercase. The italic subtitle uses −0.035em. |
| Home section heading | `clamp(2.15rem, 3.8vw, 3.6rem)` | 450 / 1.12 | −0.05em, serif. Archive title overrides size with `clamp(2.35rem, 4.7vw, 4.5rem)`. |
| Article title | `clamp(1.95rem, 3.55vw, 3.55rem)` | 450 / 1.1 | −0.045em, balanced wrapping |
| Article section | `clamp(1.55rem, 2.35vw, 2.2rem)` | 450 / 1.15 | −0.035em, balanced wrapping |
| Body and article prose | 16px base, 1.0625rem article | 400 / 1.65 and 1.72 respectively | Normal base tracking, −0.01em for article paragraphs. Article prose becomes 1rem at 650px and below. |
| Figure caption | 0.8125rem base, 0.875rem in Notes | 400 / 1.6 and 1.5 respectively | Sans serif. Keep the label close to the visual. |
| Date and technical term | 0.9rem date, 0.75rem definition term | 400 / 1.65 by default | Keep tabular dates on one line with −0.03em tracking. Uppercase monospaced terms use 1px tracking. |

Homepage Notes titles use the body family, archive entry titles use serif, and the month label uses the body family at 600 with 0.07em tracking. Keep that distinction when matching the site. The Configurator uses a compact 13px/1.45 interface with tabular numbers and a Segoe UI, Arial, sans-serif stack. Its density suits repeated values and short controls.

## Layout and spacing

**Established.** Establish a shared outer edge, then decide which element may cross the interior columns. Let the image occupy the larger span. Align its explanation with an edge or baseline visible in the image area. Keep related values close, separate changes of subject more generously and give a new chapter enough space to read as a new chapter.

**Application-specific web layout**

| Surface | Wide layout | Change as space narrows |
| --- | --- | --- |
| Shared frame | Centered header, main and footer with a 1520px maximum **including** inline padding. Each side uses `clamp(20px, 4.5vw, 72px)`. Section colors extend beyond this frame. | Padding is 64.8px per side at 1440px and 20px at 375px. Let navigation wrap when needed. |
| Homepage | Twelve equal tracks with `clamp(12px, 1.6vw, 24px)` gaps. The lead begins on track 1, italic phrase on 3 and introduction on 9. | At 850px and below the introduction moves under the headline. At 650px and below the two headline sizes use the compact expressions in the tokens. |
| Project spreads | Kinetica uses two tracks for the vertical title and ten for moving media. Confluence begins on the opposite edge, with nine tracks for the environment and three for text below a right-aligned title. | Confluence shifts to eight and four tracks at 850px. At 650px and below both projects stack media first, with horizontal titles and aligned text. |
| Kinetica case | The opening and comparison layouts pair a narrow explanation with wide media, reversing the media side for the weapon comparison. Most chapters use `clamp(44px, 5.5vw, 84px)` block padding. Many paragraphs are capped at 69ch. | Media stacks at 900px and below. The contents bar wraps and stops sticking at 650px. |
| Development Notes | Month, date and entry form a reading path. Articles put contents beside the text. Previous and Next share equal columns with the target dates. | At 850px and below month groups stack and the contents rail disappears. At 650px and below dates stack with titles and neighboring articles stack in reading order. |

The homepage introduction uses a 35ch measure on wide screens. About uses up to 54ch of serif prose. Disclosed Kinetica paragraphs can use their entire available width. These choices respond to the content. The project grid, section padding and breakpoints belong to the website. There is no universal spacing increment or slide grid implied by these values.

## Components and interaction

**Established.** Give the main action a clear place in the reading sequence. Identify secondary destinations in words. Distinguish persistent selection from temporary hover, keep keyboard focus visible and preserve the meaning of each action when motion is disabled.

**Application-specific web behavior** follows the [interaction grammar](../../README.md#visual-interaction-grammar).

- **Actions.** Reserve a filled button for Explore case study or a primary PDF download. Use a 600-weight label at 0.875rem, 13px vertical and 20px horizontal padding, and a square profile. The light fill becomes white on hover and Panel while pressed. Preserve the PDF download attribute. Place the source or related case link beside or after the action as text.
- **Links and navigation.** Secondary action links use 1rem at 600. Blue links on light fields change to `#0C4862` on hover or keyboard focus. Linked titles keep their own typography. Each of the four header links keeps a 44px minimum width and height. The current item uses Accent and a 1px underline with a 0.35em offset. Hover or focus turns other items blue and darkens the current item without moving the text. Keyboard focus retains its outline. The top Notes link leads to the homepage list. Its heading opens the archive.
- **Focus and selection.** Links and summaries normally have a 3px solid focus outline with 6px offset. Use the local inset or contrasting outline on media and dark fields. The 2px image highlight accompanies keyboard focus. Keep focus visible even where hover only changes text color. Text selection, the active page and a selected object in an editor are separate states.
- **Surfaces and rules.** Use a continuous section field for a change of subject and a 1px rule for adjacent entries. The sticky Kinetica contents bar follows the Paper or Panel underneath when enhanced. The footer places Contact opposite a GitHub mark and label in a 1px Panel outline with an 8px radius. Below its rule, the signature and Back to top flank an independently centered descriptor, hidden at 560px and below. The badge radius belongs to this component.
- **Technical disclosures.** Use a descriptive native summary, a plus or minus marker and a focusable, named scrolling region for wide evidence. Enter and Space operate the summary. Keep the result and its interpretation accessible outside optional implementation detail.
- **Video.** Keep the central Showcase play affordance separate from the local video controls. The [local player](../../Dist/home-preview.mjs) uses a 44px circular button at the lower right, outside the homepage project link. Local clips are muted and can start at 50% visibility. Pause offscreen and in a hidden tab. Honor manual pause, keep the poster after blocked playback and wait for deliberate play under reduced motion. The [Showcase](../../Dist/external-video.mjs) loads on activation.

**Application-specific web motion.** The [homepage sequence](../../Dist/home-motion.mjs) and its CSS use a 500ms entrance from 12px below, with delays of 0, 80 and 160ms. Sections reveal their text groups once over 420ms from 8px below. Both use `cubic-bezier(.22, .65, .28, 1)`. Link color transitions take 180ms with ease-out. Keep the media, its controls and section edges stationary. The reading order survives with scripting off. Reduced motion skips the entrances and reveals.

**Application-specific tool behavior.** Persistent modes and selected items can use a filled surface, edge and icon. Compact controls and tabular values leave space for the working view. Keep controls grouped by task and retain feedback for keyboard operation. A tool's selection fill is too strong for the Portfolio's ordinary navigation.

**Portfolio navigation.** The header styles the same `aria-current` attribute that announces the selection. The homepage uses `location` for the current section, starting with Work at the top. Child pages use `true` for their parent section. Kinetica belongs to Work, the archive and articles belong to Notes, and the authorship statement belongs to About. The 404 page has no current item.

## Images and technical presentation

**Established**

1. Start with the clearest view of the result. A single image can establish scale, show a detail or explain an assembly. If two images say the same thing, keep the clearer one.
2. Pair views when a reader can identify a specific difference. Match camera, subject scale and crop where the evidence allows. State what changed and what stayed fixed. Name any other differences that affect interpretation.
3. Preserve the evidence. Keep units, signs, precision, parameter boundaries, versions, node connections and runtime state legible. Do not recolor a render, redraw a graph or replace a measured value for a cleaner composition. Keep annotations clear of the source information.
4. Let a thin frame absorb the change from a light page to a dark editor capture. Keep the caption inside the frame, separated by a rule. Explain the observation in the caption and describe the visible evidence in the alternative text.
5. Review public captures at native resolution and at delivery size. Remove sensitive information according to the [media privacy rules](../../AGENTS.md#screenshot-and-media-privacy). Hold an image if protecting privacy would change its technical meaning.

**Application-specific.** Portfolio covers and local video frames use full 16:9 sources. Technical illustrations retain their native proportions. Fit ordinary views, constrain tall diagrams and allow horizontal inspection only for a designated wide figure. Keep neighboring text within the page width. For a comparison under one caption, use two equal-size sources touching across one 1px Line seam. At 850px and below, the same seam runs horizontally between stacked views. Separately captioned figures retain their own frames. See the [Notes media formats](../../README.md#development-notes).

## Cross-media application

| Medium | Status | Carry the identity into the task |
| --- | --- | --- |
| Portfolio websites | Application-specific | Use the masthead to establish voice, uninterrupted media to show the result and a calmer measure for explanation. Check the stacked order as well as the desktop spread. |
| Development tools | Application-specific | The Building Configurator uses short labels, aligned numbers and distinct working surfaces. Let the selected object and its parameters remain visible together. |
| Technical diagrams | Proposed | Start with the system boundary and one reading direction. Draw essential paths in Ink on Paper. Use Accent to trace one relationship and an explicit key to distinguish line meanings. Keep dimension labels beside their witness lines with units. |
| Technical documentation and PDF | Proposed | Use the serif hierarchy for sections, sans serif for procedures and aligned values for settings. Keep figures with their captions across page breaks. Check at final print size and in grayscale. |
| Presentation slides | Proposed | Put a short claim on one edge and the evidence on the other. Move the detailed graph to its own slide when it becomes illegible from the back of the room. |
| Technical Breakdown videos | Proposed | Establish the end result, isolate the relevant control, then return to the same view to show the consequence. Check annotations on the brightest and darkest frames. |
| Motion graphics | Proposed | Use typography and a single changing emphasis to guide the eye. Leave the subject still while a label needs to be read. |

### Proposed video and motion treatments

- **Title cards and lower thirds.** Try a short condensed subject with a single italic qualifier. Reduce the lower third to a component name and its function. Use a bounded Ink field with Paper type over unpredictable footage. Keep the subject and subtitles clear.
- **Annotations and dimensions.** Attach a leader to a stable feature. End dimension lines at real boundaries. Keep units alongside tabular values and mark the exact setting that changes. Highlight one component at a time, leaving neighboring parts visible for orientation.
- **Comparisons.** Align the camera and timing for before and after. Keep labels persistent and show the input beside the result. If the sources differ in framing or conditions, label the two views individually and avoid implying a controlled test.
- **Motion hierarchy.** Try a camera move to establish location, a pause for inspection, then a diagram transition anchored to the same component. Let a parameter update precede its visible effect. Test hold time at playback speed and provide a legible still when needed.

All video transitions, durations and easing choices remain **Proposed** until reviewed in an actual production. The web timings above document browser behavior only.

## Usage examples

| Reference | Preserve | Common misuse |
| --- | --- | --- |
| [Portfolio opening](../../Dist/index.html) | The offset italic phrase completes MAKING. The small signature leaves room for the work. | Enlarging the signature to fill the open space or repeating the discipline above each project. |
| [Kinetica architecture](../../Dist/assets/kinetica/architecture.svg) and [case study](../../Dist/projects/kinetica/index.html) | Solid and dashed paths retain distinct meanings. The caption explains them. | Unifying all strokes for visual consistency or cropping a subscriber off the diagram. |
| [Corner modules and dimensions](../../Dist/notes/confluence-corner-modules-and-building-dimensions/index.html) | Two and three columns are compared at a fixed 200 cm module width. The settings remain visible. | Rescaling the buildings independently or cutting off the setting that explains the change. |
| [A building in two-metre bays](../../Dist/notes/confluence-a-building-in-two-metre-bays/index.html) | One plan identifies the selected corner. Matched views show the effect of the balcony edit. | Pairing unrelated plan and perspective views as if they were before and after. |
