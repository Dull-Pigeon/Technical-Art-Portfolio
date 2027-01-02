# Media provenance

## Application marks

The approved artwork in [Design/Branding](../Design/Branding) includes SVG, ICO and PNG versions of both marks. Lin Wenqi’s personal mark uses the outlined capital L from [Sonsie One](https://github.com/google/fonts/tree/main/ofl/sonsieone), copyright © 2011 Sorkin Type Co, licensed under the [SIL Open Font License 1.1](https://github.com/google/fonts/blob/main/ofl/sonsieone/OFL.txt). The site ships the finished artwork without the font software. The three-storey building identifies the embedded Building Configurator.

[Published assets](../Dist/Assets/Branding) contain the personal SVG favicon, ICO fallback and PNG touch icon, plus the configurator SVG for its toolbar. Both marks retain their Paper background. The Confluence page keeps the personal favicon in both editor views.

## Project Kinetica

The supplied Showcase provides the optimized stills. `hero.webp` and `debug.webp` show representative frames. `materials.webp` and `weapons.webp` are the comparison strips from the final Breakdown, ordered Slime / Stone / Metal and Hammer / Sword / Spear. The architecture SVG comes from the final Breakdown workflow. The two Shader Graph captures preserve the supplied nodes and connections. The supplied nine-page PDF was checked for metadata and rendering before integration.

The full Showcase is hosted on YouTube and configured in `Dist/video-config.json`. The three approved local clips are covered by the [export specifications](../README.md#local-kinetica-clip-exceptions) and the [publication audit](../Scripts/audit_public.py).

`Dist/Assets/Kinetica/homepage-hammer-slime.mp4` uses source seconds 0.40–2.40 of the user-supplied `Hammer vs Slime.mp4` clip (4.53 seconds, 3840 × 2160, 60fps). This 2.00-second excerpt retains the complete impact, particles, rebound and recovery with short pauses, scaled proportionally to 1920 × 1080 and reduced to 30fps. Its H.264 High / yuv420p export uses NVENC slow VBR CQ 19, no audio, fast start, and no speed change, crop, reversal, padding, graphics or frame synthesis. It is 343,328 bytes and is pinned by SHA-256 in the publication audit. The source clip and processing files are not published. The homepage reuses the existing `hero.webp` poster; all case-study YouTube media remains unchanged.

The two case-study comparisons use 16.00–20.30 and 33.00–37.30 seconds of the full Showcase. Each is a silent 4.30-second 1920 × 1080 H.264 export at 30 fps with no crop, padding or speed change.

### Frozen implementation evidence

The content review used commit `eb011e727cf2e4299ad9a5585ee6a5ecf75b9e35` from [the Kinetica record](../Content/kinetica.json) and the public selected-source repository. Evidence included eight C# scripts, three animation clips and their attack events, six ScriptableObject presets, Shader Graph connections, three VFX prefabs, the Breakdown and the Showcase. The final credits establish the Lin Wenqi / Dull Pigeon identity.

- Mass × velocity provides a momentum-inspired strength. The attack window uses animation events on non-looping clips, a single-hit SphereCast and collider deduplication.
- The system calls deformation directly before raising the event. VFX and Debug subscribe to the event. Glancing impacts still produce material particles.
- Contact area maps directly to deformation radius. The shader holds the initial response, then uses a damped cosine with a factor of two and negative-lobe rebound scaling. Frequency is angular.
- VFX placement uses a spawn offset and the surface normal. The implementation has no reflected-velocity effect.
- `Penetrated` and `isBroken` classify impacts without damaging geometry. Each receiver retains one impact state.
- Footage demonstrates visible behaviour. The 60 fps recording rate provides no runtime performance measurement.

## Project Confluence / Window Kit

The [Window Kit figures](../Dist/Assets/Notes/Confluence-Window-Kit-Facade-Assembly/) come from four 3840 × 2160 originals. Crop coordinates are in source pixels as `(left, top, right, bottom)`, excluding the right and bottom edges. Opaque background pixels remove local output paths from the interface capture. The visible run summary refers to a different output directory and cannot validate the pictured module.

| Original | Use / export | Crop coordinates | Final dimensions |
| --- | --- | --- | --- |
| `1.png` | Hero / `facade-assembly-context.webp` | `(10, 336, 3034, 2070)` | 1920 × 1101 |
| `2.png` | Module and tool panel / `window-kit-interface.webp` | `(1120, 235, 3100, 1720)` | 1584 × 1188 |
| `3-1.png` | Five-column, two-floor configuration / `facade-five-columns-two-floors.webp` | Viewport `(230, 400, 2790, 2000)`; parameters `(3078, 1238, 3654, 1510)` | 576 × 648 |
| `3-2.png` | Eight-column, three-floor configuration / `facade-eight-columns-three-floors.webp` | Viewport `(180, 336, 2932, 2056)`; parameters `(3078, 1238, 3654, 1510)` | 576 × 648 |

The Hero is high-quality WebP (quality 92). The tool panel and both configurations are lossless WebP. Both viewport crops have a true 8:5 ratio and reduce proportionally to 576 × 360. Each parameter crop is exactly 576 × 272 and retains only four rows of parameter names and values, without the Default header, reset controls or surrounding panel. It sits at `(0, 376)` below a 16-pixel neutral separator. Both composites therefore have the same actual parameter-to-result height ratio, 272:360, with no padding around either region. The parameter pixels are unchanged. The cameras use different scales, so the pair illustrates two configurations without controlling for scale.

## Project Confluence / Building System T1

The [case study stills](../Dist/Assets/Confluence/) use supplied Unreal Engine renders, assembly visualisations and interface captures. The site reuses the earlier district blockout. New exports preserve the source framing and colours, except for the indicated interface crop. WebP files omit embedded metadata.

| Export | Evidence and preparation |
| --- | --- |
| `b01-at-sunset.webp`, `arcade.webp` | T1 sunset sequence. Proportional exports of 3840 × 2160 Unreal renders at 2240 × 1260 and 1440 × 810. |
| `b01-street.webp` | Building 01 sunset study, Unreal render from the closing shot. The unobstructed view is used for the homepage and case opening. The 1920 × 1080 export and 480, 896 and 1056 px variants use the same 3840 × 2160 frame with Lanczos2 downsampling. |
| `balcony-showcase.webp` | The [T1 film](https://youtu.be/baJkT14LD4M) uses a separate web poster from the frontal Unreal sunset view, 1920 × 1080. No lettering or platform thumbnail is baked into it. |
| `b01-elevation.webp` | Full six-storey view from the opposite street corner, reduced from 3840 × 2160 to 1600 × 900. |
| `balcony-parts.webp` | Unit assembly visualisation, 1440 × 810. The parts are separated for explanation. |
| `coastal-section.svg` | Conceptual section drawn from the [first blockout elevations](https://github.com/Dull-Pigeon/Project-Confluence-Public/blob/main/Documentation/World-and-Design.md#urban-structure). The 30, 50 and 70 m labels identify terrain levels. Massing and horizontal distances are schematic. |
| `balcony-axonometric.svg` | Explanatory drawing based on the existing exploded balcony and [spatial unit rules](https://github.com/Dull-Pigeon/Project-Confluence-Public/blob/main/Documentation/Space-driven-Building-System.md#spatial-units-and-generators). The two equal dimensions run along the frontage. Separation between components is illustrative. |
| `balcony-assembly.mp4` | Silent excerpt of the T1 film, 7.40–17.60 s. The original orbit, exploded hold, callouts and reassembly are retained. |
| `building-assembly.mp4` | Silent excerpt of the T1 film, 18.50–40.50 s. Original highlight order, camera, stage labels and final whole-building hold. |
| `facade.webp`, `perimeter.webp`, `white.webp` | Offline views of the recorded T1 geometry. The 1280 × 720 drawings isolate the full 24 m frontage and the assembled ground floor, including the slab above the arcade. The six-storey view is 1600 × 900. |
| `balcony-draft.webp` | Configurator Split view reduced from 6144 × 3456 to 1920 × 1080. This is the draft before Apply. |
| `two-windows.webp`, `one-balcony.webp` | Matched Unreal captures before and after Apply. Both use the full width of the 3840 × 2160 source and rows 300 through 1859, reduced to 1280 × 520. |
| `variant-panel.webp` | The registered Wall Kit selection and opening dimensions. Lossless crop from (1280, 418) to (1600, 793), right and bottom excluded. |
| `window-front.webp` | Frontal Unreal view of the 130 × 140 cm opening with a 90 cm sill on Floor 02 and the standard opening above it. The camera and sunlight were adjusted in a separate copy of the four-storey test map. The full 3200 × 2000 frame was reduced to 1600 × 1000. |

The plan drawing in [the case template](../Scripts/confluence.mjs) uses the recorded Floor 03 facade coordinates. The front is at Y = 600 cm, the two rear wall positions are at Y = 540 and 450 cm, and the span runs from X = −400 to 0 cm. The illustration compares two balcony drafts. The Unreal pair compares the original windows with the applied 150 cm recess.

The six-storey film study combined bays 5 and 6 on Floor 03, facade A, into SU 04. The test compared mesh and transform records. Of 1,641 original placements, 1,631 matched after the edit. Ten were removed and 54 added for a total of 1,685. The separate four-storey Wall Kit test checked registration and reuse.

Both excerpts use the 3840 × 2160, 60 fps Showcase master. The full frame was reduced to 1440 × 810 at 30 fps with Lanczos resampling and H.264 High, BT.709, yuv420p. Audio, source tags and chapters were excluded. The two playback posters use the existing balcony parts and six-storey model stills. The dark exploded drawing remains a separate illustration. The [audit](../Scripts/audit_public.py) pins each export.

## Project Confluence / Five Columns, Three Shops, One Arcade

The [arcade study](../Dist/Assets/Notes/Confluence-Five-Columns-Three-Shops-One-Arcade/) carries the development date 2026-12-26 (UTC+8). Its drawings distinguish plan dimensions, test records and design intent.

- `arcade-sunset.webp` shows the covered walk at sunset, downsampled from a 3840 × 2160 Unreal render to 1920 × 1080. `under-the-arcade.webp` uses a six-storey Unreal material study, reduced from 1920 × 1080 to 1600 × 900.
- [Three grids](../Dist/Assets/Notes/Confluence-Five-Columns-Three-Shops-One-Arcade/three-grids.svg) is an explanatory cutaway of the [proposed 6 / 12 / 6 m shop divisions](https://github.com/Dull-Pigeon/Project-Confluence-Public/blob/main/Documentation/Space-driven-Building-System.md#one-frontage-three-ways-to-measure-it). The upper floor is omitted. The window treatment, lighting and walking arrow illustrate the design intent. The 24 m frontage stays horizontal at 42 drawing units per metre, with twelve 2 m bays. The 3 m depth projects 72 units to the right and 84.43 units up. Each 0.40 m post starts at a multiple of 5.90 m. The four-storey and six-storey examples use five and seven Arcade entries respectively.
- [Column spacing](../Dist/Assets/Notes/Confluence-Five-Columns-Three-Shops-One-Arcade/column-spacing.svg) uses 100 units per metre for the first two posts. Their centres are at drawing x = 105 and 695, and the inner faces at 125 and 675. The enlarged end uses 360 units per metre. The outer face is flush with the building at x = 100, the centre is at 172 and the inner face at 244.
- `balcony-plan.svg` and `arcade-plan.svg` use the same plan origin and 105 units per metre. Each drawing shows two 2 m bays with a 1 m inset. `street-section.svg` measures the section plane at 120 units per metre. The outer shop wall face is at x = 210, and the column runs from 522 to 570. Finished paving is at y = 544, the local base at 556 and the soffit at 148. The figure is a scale reference. Receding surfaces are diagrammatic.
- `erase-preview.webp` is a lossless 1600 × 960 capture of the four-storey configurator view before erasing the array. The two `columns-*.svg` files are simplified front elevations drawn from the four-storey test records. They show the recorded opening and column positions with schematic materials and railings. Comparing the complete mesh and world transform records, including multiplicity, confirmed that only the five posts disappeared (1,018 to 1,013). Undo and Redo reproduced the corresponding states.

## Project Confluence / A City Built Up the Mountainside

The [mountainside study](../Dist/Assets/Notes/Confluence-A-City-Built-Up-The-Mountainside/) carries the editorial date 2027-01-02 (UTC+8). The ten Unreal views retain the full 3840 × 2160 frames, reduced to WebP. The maps describe an imagined coast. Scene elevations use the current water surface as zero.

- `valley.webp` shows the north shore and its two crossings before the station revision, at 1920 × 1080.
- `district-edge.webp` and `island-blockout.webp` compare the original district with the separate static mesh island study. Both use the camera 80 m behind the original viewpoint, a horizontal field of view of 37.497° and a 1152 × 648 output. Lighting and exposure differ.
- [Island drainage](../Dist/Assets/Notes/Confluence-A-City-Built-Up-The-Mountainside/island-drainage.webp) preserves the full 1680 × 1304 relief and runoff map before terracing. The earlier sea is shaded by depth. A north arrow and 4 km bar sit in open water. The matching [coastline bands](../Dist/Assets/Notes/Confluence-A-City-Built-Up-The-Mountainside/coast-bands.webp) store only the relative flooding order between the earlier and present shores as a lossless greyscale WebP. Permanent water and high ground each use a single value. At each step the canvas shades the newly covered terrain by relative depth, with smoothing confined to the advancing edge.
- The static fallback uses `river-valleys.webp` and `flooded-valleys.webp`, lossless WebP exports of matching 800 × 500 crops starting at (452, 366) in the 1680 × 1304 regional relief maps. Both use the same eroded surface before terracing. Only the lower water level view includes the runoff overlay.
- `first-relief.webp` and `revised-relief.webp` compare the static mesh island and the later Landscape including earthworks, on a common 15.625 m grid. Both maps use the same extent, palette and 100 m contour interval. The 4 km scale bar was redrawn before reducing the 2001 × 1553 maps to 1280 × 993. The final north arrows share the same position and geometry. Lossless WebP preserves the existing pixels outside the compass area. The low, gently sloping area counts samples above 0 m and below +30 m with a gradient under 12%. It measures terrain shape only.
- `station-below.webp` and `station-extended.webp` show the north shore before and after revising the central district. Both frames use the same position, rotation, 67° horizontal field of view, projection, exposure and 1536 × 864 output.
- [Walking profile](../Dist/Assets/Notes/Confluence-A-City-Built-Up-The-Mountainside/walk-profile.svg) follows the smoothed walking replay from the tram platform, excluding the approach by rail. Horizontal position accumulates travel in plan, including turns back along the same street. The line simplifies foot elevations with approximately 2.46× vertical exaggeration. Dots identify selected points along the route.
- `tram-hall.webp`, `street-corner.webp`, `under-cover.webp`, `looking-back.webp` and `between-homes.webp` are individual eye-level views from the revised blockout. The arcade and upper landing use 1536 × 864, the other three use 1152 × 648. Positions, directions and lenses vary. The figures are scale references.

The author proposed the terrain sequence and directed the spatial revisions. Codex implemented terrain generation and scene assembly in Unreal, captured the views, selected the images, prepared the maps, walking profile and interactive coastline study, and drafted the English text for review by the author.
