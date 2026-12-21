# Media provenance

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
