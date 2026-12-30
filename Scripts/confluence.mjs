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

export function confluenceCase(data, project, latest, {e, measuredText, action, back, navLink, noteImageContent: image, frame, caption, comparison}) {
 const {opening, showcase, district, transition, system, editor, kit, building, next, authorship, media} = data;
 const prose = block => block.paragraphs.map(p => `<p>${e(p)}</p>`).join('');
 const reference = ({link}) => action(link.url,link.label);
 const title = text => {
  const split = text.lastIndexOf(' ');
  return `${e(text.slice(0,split))} <em>${e(text.slice(split+1))}</em>`;
 };
 if (!showcase.poster.src.startsWith('/assets/confluence/') || showcase.poster.width * 9 !== showcase.poster.height * 16) {
  throw new Error('T1 requires a local 16:9 Confluence poster');
 }
 const still = key => image(media[key]);
 const figure = (key,size='study') => {
  const item = media[key];
  return `<figure class="media cf-${key}" ${frame(item,size)}>${image(item,key==='overview')}${caption(item,key==='draft')}</figure>`;
 };
 const contents = [['showcase','Showcase'],['district','District'],['facades','Facades'],['assembly','Assembly'],['configurator','Configurator'],['wall-kit','Wall Kit'],['building-01','Building 01'],['authorship','Contribution']];
 const videoTitle = project.name+' — Building System T1 Showcase';
 const metadata = [['Role',opening.role],['Engine',project.engine],['Tools',opening.tools],['Project',opening.project],['Status',project.status]];
 const [name, subtitle] = data.title.split(' — ');
 const films = [
  {id:'building-assembly', name:'Building assembly', poster:'building', duration:22, steps:system.steps, caption:'Building 01 · Five floors above the shops.'},
  {id:'balcony-assembly', name:'Balcony breakdown', poster:'parts', duration:10.2, steps:system.balconySteps, caption:'Floor 03 · One balcony across two bays.'}
 ];
 const study = ({id,name,poster,duration,steps,caption},index) => {
  if (!steps.length || steps[0].start!==0 || steps.some(({start,hold},i)=>
    !Number.isFinite(start) || !Number.isFinite(hold) || start>hold || hold>=(steps[i+1]?.start ?? duration)
  )) throw new Error('Invalid stage timing for '+name);
  return `<div class="cf-stages" id="film-${id}"${index?' hidden':''}>
   <figure class="cf-study" data-preview-label="${name.toLowerCase()}" hidden>
    <div class="cf-screen">
     ${still(poster)}
     <video width="1440" height="810" data-src="/assets/confluence/${id}.mp4" aria-label="${name}" muted playsinline preload="none" hidden></video>
    </div>
    <div class="cf-playback" hidden>
     <button type="button" data-study-play hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z"/><path d="M5 4h5v16H5zm9 0h5v16h-5z"/></svg></button>
     <input type="range" min="0" max="${duration}" step="0.01" value="0" aria-label="Seek through ${name.toLowerCase()}">
     <span class="cf-time"></span>
     <button type="button" data-replay aria-label="Replay ${name.toLowerCase()}" title="Replay ${name.toLowerCase()}"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.2" d="M12 5a7.5 7.5 0 1 1-7 5"/><path d="M13 1 7 5l6 4z"/></svg></button>
    </div>
    <figcaption>${e(caption)}</figcaption>
   </figure>
   <ol aria-label="${name} stages">${steps.map(({start,hold,title,image:key,text},i)=>`<li data-start="${start}" data-hold="${hold}">${key?still(key):''}<div><strong><span>0${i+1}</span>${e(title)}</strong><p>${measuredText(text)}</p></div></li>`).join('')}</ol>
  </div>`;
 };
 return `<article class="cf" aria-labelledby="cf-title">
  <div class="cf-opening" id="overview">
   <div class="cf-top">${back('/#work','Selected Work')}</div>
   <h1 class="cf-title" id="cf-title"><span>${e(name.replace(/^Project /, ''))}</span><em> ${e(subtitle)}</em></h1>
   <div class="cf-view">${figure('overview','hero')}
    <div class="cf-copy"><p class="cf-lead">${e(opening.lead)}</p><p>${e(opening.text)}</p>
     <dl class="metadata">${metadata.map(([label,value])=>`<div><dt>${e(label)}</dt><dd>${e(value)}</dd></div>`).join('')}</dl>
    </div>
   </div>
  </div>
  <nav class="cf-contents" aria-label="Case study sections">${contents.map(([id,label])=>navLink('#'+id,label)).join('')}</nav>
  <section class="cf-band cf-ink cf-showcase cf-view" id="showcase">
   <div class="cf-copy"><span class="cf-label">Showcase</span><h2>${title(showcase.title)}</h2><p>${e(showcase.text)}</p></div>
   <figure class="media" ${frame(showcase.poster,'showcase')}>
    <div class="external-video" data-external-video="confluence" data-video-title="${e(videoTitle)}" data-play-label="Play ${e(videoTitle)}" data-play-caption="${e(showcase.playCaption)}">${image(showcase.poster)}<span class="video-play-icon" aria-hidden="true"></span></div>
    <figcaption>${e(showcase.caption)}</figcaption>
   </figure>
  </section>
  <section id="district" class="cf-band">
   <div class="cf-heading"><h2>${title(district.title)}</h2><p>${e(district.intro)}</p></div>
   <figure class="media cf-coast">
    <div class="cf-pair">${still('district')}${still('coastSection')}</div>
    <figcaption>${e(district.caption)}</figcaption>
   </figure>
   <div class="cf-essay"><div><h3>Shelter along the street</h3><p>${measuredText(district.shelter)}</p></div>
    <div><h3>${e(district.proposalTitle)}</h3><p>${measuredText(district.proposal)}</p>${reference(district)}</div>
   </div>
  </section>
  <section id="facades" class="cf-band cf-mist">
   <div class="cf-origin">
    <div><h2>${title(transition.title)}</h2><p>${e(transition.intro)}</p>${reference(transition)}</div>
    ${figure('t0','detail')}
   </div>
   <div class="cf-heading cf-choice"><h3>One setback, two uses</h3><p>${e(transition.lead)}</p></div>
   ${comparison({images:transition.plans,caption:transition.comparison},'class="media cf-plans"')}
   <p class="cf-rule">${e(transition.rule)}</p>
  </section>
  <section id="assembly">
   <div class="cf-band cf-ink cf-unit">
    <div class="cf-heading"><h2>${title(system.title)}</h2><p>${e(system.intro)}</p></div>
    <div class="cf-exploded">
     <figure class="cf-illustration">${still('axon')}</figure>
     <dl class="cf-key">${system.parts.map(([term,text],i)=>`<div><dt><span>0${i+1}</span>${e(term)}</dt><dd>${e(text)}</dd></div>`).join('')}</dl>
    </div>
   </div>
   <div class="cf-band cf-sequence" id="building-assembly">
    <div class="cf-deck">
     <div class="cf-film-heading">
      <h2>${title(system.buildingTitle)}</h2>
      <div class="cf-films" role="group" aria-label="Assembly films" hidden>
       ${films.map(({id,name})=>`<button type="button" aria-controls="film-${id}">${name}</button>`).join('')}
      </div>
     </div>
     ${films.map(study).join('')}
    </div>
    ${reference(system)}
   </div>
  </section>
  <section class="cf-band cf-mist" id="configurator">
   <div class="cf-editor-intro"><h2>${title(editor.title)}</h2><div>${prose(editor)}</div></div>
   <div class="cf-demo" id="building-demo" data-building-study>
    <div data-workspace hidden></div>
    <p class="demo-caption" hidden>${e(editor.demo.caption)}</p>
    <p data-fallback hidden>${e(editor.demo.fallback)}</p>
    <div data-capture data-summary="${e(editor.demo.evidence)}">${figure('draft','diagram')}</div>
   </div>
   <div class="cf-view cf-reverse cf-edit">
    <div class="cf-copy"><span class="cf-label">Floor 03 · Two drafts</span><h3>${e(editor.insetTitle)}</h3><p>${e(editor.insetText)}</p></div>
    ${insetPlan}
   </div>
   <div class="cf-heading cf-apply"><h3>Apply in Unreal</h3><div><p>${e(editor.apply)}</p>${reference(editor)}</div></div>
   ${comparison({images:[media.before,media.after],caption:editor.comparison,slider:editor.slider},'class="media cf-result" id="balcony-comparison"')}
   <div class="cf-check"><h3>${e(editor.validationTitle)}</h3>
    <dl>${editor.counts.map(([number,label])=>`<div><dt>${e(label)}</dt><dd>${e(number)}</dd></div>`).join('')}</dl>
    <p>${e(editor.validation)}</p>
   </div>
   <div id="wall-kit" class="cf-kit">
    <div><span class="cf-label">Wall Kit · Independent test</span><h3>${e(kit.title)}</h3>${prose(kit)}${reference(kit)}</div>
    <figure class="media cf-evidence">
     <div class="cf-variant-result">${still('variant')}${still('window')}</div>
     <figcaption>${e(kit.comparison)}</figcaption>
    </figure>
   </div>
  </section>
  <section class="cf-band cf-building" id="building-01">
   <div class="cf-heading"><h2>${title(building.title)}</h2><p>${e(building.lead)}</p></div>
   ${figure('arcade','hero')}
   <div class="cf-views">
    <div>${figure('frontage')}<h3>Across the street</h3><p>${e(building.mass)}</p></div>
    <div>${figure('sunset','detail')}<h3>Above the shops</h3><p>${e(building.detail)}</p></div>
   </div>
   ${latest?action(project.noteUrl,latest.title):''}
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
