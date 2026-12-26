// Plan dimensions from the two Floor 03 drafts. One drawing unit is one centimetre.
const insetPlan = `<figure class="media cf-plan">
 <svg viewBox="0 0 584 298" role="img" aria-labelledby="plan-name plan-desc">
  <title id="plan-name">Two bays in plan</title>
  <desc id="plan-desc">Across two 200 cm bays the rear wall moves from 60 to 150 cm behind the same facade line. The dashed line shows the first draft.</desc>
  <path d="M32 76H432V226H32Z" fill="var(--panel)"/>
  <g stroke="var(--muted)" stroke-width="1.5" fill="none">
   <path d="M32 55V20M232 55V20M432 55V20M32 40H432"/>
   <path d="M26 46l12-12m188 12 12-12m188 12 12-12"/>
   <path d="M232 62V226" stroke-dasharray="3 5"/>
   <path d="M432 76H461M432 166H461M432 226H461"/>
  </g>
  <path d="M32 226V76H432V226" stroke="var(--ink)" stroke-width="5" fill="none"/>
  <path d="M32 166H432" stroke="var(--muted)" stroke-width="3" stroke-dasharray="9 7"/>
  <path d="M32 226H432" stroke="var(--accent)" stroke-width="4"/>
  <g text-anchor="middle" fill="var(--ink)">
   <text x="132" y="30">2 m</text><text x="332" y="30">2 m</text>
   <text x="232" y="265">Facade line</text>
  </g>
  <text x="474" y="83" fill="var(--ink)">150 cm</text>
  <text x="474" y="173" fill="var(--muted)">60 cm</text>
  <text x="474" y="233" fill="var(--accent)">0 cm</text>
 </svg>
 <figcaption>Floor 03 · Plan of the two drafts. The dashed line marks the first rear wall position.</figcaption>
</figure>`;

export function confluenceCase(data, project, latest, {e, action, back, noteImageContent: image, readableImage}) {
 const {opening, showcase, district, transition, system, editor, kit, building, next, authorship, media} = data;
 const prose = block => block.paragraphs.map(p => `<p>${e(p)}</p>`).join('');
 const reference = ({link}) => action(link.url,link.label);
 if (!showcase.poster.src.startsWith('/assets/confluence/') || showcase.poster.width * 9 !== showcase.poster.height * 16) {
  throw new Error('T1 requires a local 16:9 Confluence poster');
 }
 if (media.before.width !== media.after.width || media.before.height !== media.after.height) {
  throw new Error('Use matching dimensions for the Unreal comparison');
 }
 const figure = key => {
  const {readableWidth, inspect, ...item} = media[key];
  const overview = image(item,key==='overview');
  const detail = readableWidth ? `<details><summary>${e(inspect)} <span class="disclosure-marker" aria-hidden="true"></span></summary>${readableImage(media[key],overview,inspect)}</details>` : '';
  return `<figure class="media cf-${key}">${detail}${overview}${item.caption?`<figcaption>${e(item.caption)}</figcaption>`:''}</figure>`;
 };
 const contents = [['showcase','Showcase'],['district','District'],['facades','Facades'],['assembly','Assembly'],['configurator','Configurator'],['wall-kit','Wall Kit'],['building-01','Building 01'],['authorship','Contribution']];
 const videoTitle = project.name+' — Building System T1 Showcase';
 const [name, title] = data.title.split(' — ');
 return `<article class="cf" aria-labelledby="cf-title">
  <div class="cf-opening" id="overview">
   <div class="cf-top">${back('/#work','Selected Work')}<span class="status">${e(project.status)} · ${e(project.engine)}</span></div>
   <h1 class="cf-title" id="cf-title"><span>${e(name)}</span><em> ${e(title)}</em></h1>
   <div class="cf-view">${figure('overview')}
    <div class="cf-copy"><p class="cf-subtitle">${e(data.subtitle)}</p><p class="cf-lead">${e(opening.lead)}</p><p>${e(opening.text)}</p><p>${e(opening.role)}</p></div>
   </div>
  </div>
  <nav class="cf-contents" aria-label="Case study sections">${contents.map(([id,label])=>action('#'+id,label,'cf-jump')).join('')}</nav>
  <section class="cf-band cf-showcase cf-view" id="showcase">
   <div class="cf-copy"><span class="cf-label">Showcase</span><h2>${e(showcase.title)}</h2><p>${e(showcase.text)}</p></div>
   <figure class="media">
    <div class="external-video" data-external-video="confluence" data-video-title="${e(videoTitle)}" data-play-label="Play ${e(videoTitle)}" data-play-caption="${e(showcase.playCaption)}">${image(showcase.poster)}<span class="video-play-icon" aria-hidden="true"></span></div>
    <figcaption>${e(showcase.caption)}</figcaption>
   </figure>
  </section>
  <section id="district" class="cf-band cf-view">
   <div class="cf-copy"><span class="cf-label">${e(data.principle)}</span><h2>${e(district.title)}</h2>${prose(district)}${reference(district)}</div>
   ${figure('district')}
  </section>
  <section id="facades" class="cf-band cf-mist">
   <div class="cf-view cf-reverse">
    <div class="cf-copy"><span class="cf-label">${e(district.principle)}</span><h2>${e(transition.title)}</h2>${prose(transition)}${reference(transition)}</div>
    ${figure('t0')}
   </div>
   <div class="cf-heading cf-choice"><h3>One setback, two uses</h3><p>${e(transition.tradeoff)}</p></div>
  </section>
  <section id="assembly" class="cf-band">
   <div class="cf-view">
    <div class="cf-copy"><h2>${e(system.title)}</h2>${prose(system)}${reference(system)}</div>
    ${figure('parts')}
   </div>
   <ol class="cf-sequence">${system.steps.map(step=>`<li>${image(media[step.image])}<h3>${e(step.title)}</h3><p>${e(step.text)}</p></li>`).join('')}</ol>
  </section>
  <section class="cf-band cf-mist" id="configurator">
   <div class="cf-heading"><h2>${e(editor.title)}</h2><div>${prose(editor)}</div></div>
   ${figure('draft')}
   <div class="cf-view cf-reverse cf-edit">
    <div class="cf-copy"><h3>${e(editor.insetTitle)}</h3><p>${e(editor.insetText)}</p><p>${e(editor.apply)}</p>${reference(editor)}</div>
    ${insetPlan}
   </div>
   <figure class="media cf-result" id="balcony-comparison">
    <div class="cf-compare">${image(media.before)}${image(media.after)}</div>
    <figcaption>${e(editor.comparison)}</figcaption>
   </figure>
   <div class="cf-heading cf-check"><h3>${e(editor.validationTitle)}</h3><p>${e(editor.validation)}</p></div>
   <div class="cf-view cf-kit" id="wall-kit">
    <div class="cf-copy"><span class="cf-label">Wall Kit · Blender</span><h3>${e(kit.title)}</h3>${prose(kit)}${reference(kit)}</div>
    <figure class="media cf-evidence">
     <div class="cf-variant-result">${image(media.variant)}${image(media.window)}</div>
     <figcaption>${e(kit.comparison)}</figcaption>
    </figure>
   </div>
  </section>
  <section class="cf-band" id="building-01">
   <div class="cf-view">
    <div class="cf-copy"><h2>${e(building.title)}</h2>${prose(building)}</div>
    ${figure('frontage')}
   </div>
   <div class="cf-view cf-reverse">
    <div class="cf-copy"><h3>${e(building.lightTitle)}</h3><p>${e(building.light[0])}</p>${latest?action(project.noteUrl,latest.title):''}</div>
    ${figure('arcade')}
   </div>
   <div class="cf-view">
    <div class="cf-copy"><h3>Above the shops</h3><p>${e(building.light[1])}</p></div>
    ${figure('sunset')}
   </div>
  </section>
  <section class="cf-band cf-heading cf-mist" id="reflection">
   <h2>${e(next.title)}</h2><div>${prose(next)}</div>
  </section>
  <section class="cf-band cf-heading" id="authorship">
   <h2>${e(authorship.title)}</h2>
   <div class="cf-copy">${prose(authorship)}<div class="cf-links">${action('/about/authorship/','AI use and authorship')}${action('https://github.com/Dull-Pigeon/Project-Confluence-Public','Public project documentation')}</div></div>
  </section>
 </article>`;
}
