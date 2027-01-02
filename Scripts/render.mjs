import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { confluenceCase } from './confluence.mjs';
import { youtubeId } from '../Dist/external-video.mjs';
import { createHash } from 'node:crypto';
const site = JSON.parse(readFileSync(new URL('../Content/site.json', import.meta.url)));
const project = JSON.parse(readFileSync(new URL('../Content/kinetica.json', import.meta.url)));
const confluence = JSON.parse(readFileSync(new URL('../Content/confluence.json', import.meta.url)));
const notes = JSON.parse(readFileSync(new URL('../Content/notes.json', import.meta.url)));
const root = new URL('../Dist/', import.meta.url);
const {showcaseUrl, confluenceShowcaseUrl} = JSON.parse(readFileSync(new URL('video-config.json',root)));
if (confluenceShowcaseUrl != null && (!youtubeId(confluenceShowcaseUrl) || youtubeId(confluenceShowcaseUrl) === youtubeId(showcaseUrl))) {
 throw new Error('Use a distinct approved YouTube URL for T1 or leave confluenceShowcaseUrl null');
}
// Repository folders use title case. Published slugs and links stay lowercase.
const noteFolder = slug => slug.split('-').map(word =>
 word === 'ai' ? 'AI' : word[0].toUpperCase()+word.slice(1)
).join('-');
const assetVersion = name => createHash('sha256').update(readFileSync(new URL(name, root))).digest('hex').slice(0, 12);
const portfolioIcon = ext => `/assets/branding/portfolio-l.${ext}?v=${assetVersion('Assets/Branding/portfolio-l.'+ext)}`;
const icons = `<link rel="icon" type="image/x-icon" href="${portfolioIcon('ico')}">
<link rel="icon" type="image/svg+xml" sizes="any" href="${portfolioIcon('svg')}">
<link rel="apple-touch-icon" sizes="512x512" href="${portfolioIcon('png')}">`;
const stylesheet = name => {
 const version = assetVersion(name);
 return `<link rel="stylesheet" href="/${name}?v=${version}">`;
};
const commonStyles = stylesheet('styles.css');
const homeStyles = stylesheet('home.css');
const caseStyles = stylesheet('kinetica.css');
const confluenceStyles = stylesheet('confluence.css');
const notesStyles = stylesheet('notes.css');
const aboutStyles = stylesheet('about.css');
const mediaStyles = stylesheet('media.css');
const pageTransition = stylesheet('page-transition.css');
const coverLinks = stylesheet('cover-links.css');
const sectionMotion = '<script type="module" src="/section-motion.mjs"></script>';
const sliderScript = '<script type="module" src="/media.mjs"></script>';
const authorship = site.authorship;
const authorshipUrl = '/about/authorship/';
const legacySlug = 'confluence-ai-assisted-development';
const basePath = (process.env.SITE_BASE_PATH || '').replace(/\/$/, '');
if (basePath && !/^\/[A-Za-z0-9_/-]+$/.test(basePath)) throw new Error('Invalid SITE_BASE_PATH');
const e = x => String(x).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
if (!Array.isArray(site.focusAreas) || !site.focusAreas.length || site.focusAreas.some(value => typeof value !== 'string' || !value.trim())) throw new Error('Site focus areas must contain nonempty text');

const a = (url,label,cls='',download=false) => `<a class="${cls}" href="${e(url)}"${download?' download':''}>${label}</a>`;
// Text links are the default; only primary actions opt into button styling.
const portfolioUrl = new URL('https://dull-pigeon.github.io/Technical-Art-Portfolio/');
const githubMark = readFileSync(new URL('Assets/github-mark.svg',root),'utf8').trim();
const action = (url,label,cls='text-link',icon='') => {
 const clean = label.replace(/^[←]\s*|\s*[→↗↓↑]$/g,'');
 const download = /\.pdf$/i.test(new URL(url,portfolioUrl).pathname);
 return a(url,icon+`<span class="action-label">${e(clean)}</span>`,cls+' action-link',download);
};
const back = (url,parent) => action(url,'Back to '+parent);
// Size the figure (including its caption) from the height budget and source ratio.
const frame = ({width,height,readableWidth},size='study') =>
 `data-size="${size}" style="--ratio:${width} / ${height}${readableWidth?';--readable:'+readableWidth+'px':''}"`;
const caption = (item, original=false) => {
 return item.caption || original ? `<figcaption>${item.caption?e(item.caption):''}${original?sourceLink(item):''}</figcaption>` : '';
};
const sourceLink = item => `<a class="text-link original" href="${e(item.src)}" aria-label="View full resolution · ${e(item.label || item.disclosure || item.alt)}">View full resolution</a>`;
// Opt in per technical figure; ordinary photos and video posters still fit the page.
const readableImage = (image,markup,label) => {
 if (image.readableWidth === undefined) return markup;
 if (!Number.isInteger(image.readableWidth) || image.readableWidth <= 0 || !Number.isInteger(image.width) || image.readableWidth > image.width || typeof label !== 'string' || !label.trim()) throw new Error('Readable images require a label and a positive minimum width within the source width');
 return `<div class="evidence-pan" tabindex="0" role="region" aria-label="${e(label)}" style="--evidence-width:${image.readableWidth}px">${markup}</div>`;
};
const previewToggle = (label='preview') => `<button class="preview-toggle" type="button" aria-label="Play ${e(label)}" hidden><svg class="preview-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg><svg class="preview-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h5v16H5zM14 4h5v16h-5z"/></svg></button>`;
const comparisonVideos = {materials:'/assets/kinetica/material-comparison.mp4',weapons:'/assets/kinetica/weapon-comparison.mp4'};
const localComparison = (key,image) => {
 if (!Object.hasOwn(comparisonVideos,key) || image.src !== comparisonVideos[key] || image.width !== 1920 || image.height !== 1080 || typeof image.poster !== 'string' || !image.poster.startsWith('/assets/kinetica/') || typeof image.alt !== 'string' || !image.alt.trim() || typeof image.previewLabel !== 'string' || !image.previewLabel.trim()) throw new Error('Local comparisons require their reviewed video, poster, label and 1920 by 1080 dimensions');
 return `<div class="local-preview" data-local-preview data-preview-label="${e(image.previewLabel)}"><img src="${e(image.poster)}" alt="${e(image.alt)}" width="${image.width}" height="${image.height}" loading="lazy"><video class="preview-video" width="${image.width}" height="${image.height}" poster="${e(image.poster)}" data-src="${e(image.src)}" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>${previewToggle(image.previewLabel)}</div>`;
};
const media = (key,compact=false) => {
 const m=project.media[key];
 const width=m.width||1920, height=m.height||1080;
 if (m.type !== undefined && !['external-video','local-video'].includes(m.type)) throw new Error('Unsupported project media type');
 const body=m.type==='local-video' ? localComparison(key,m) : m.type==='external-video' ? `<div class="external-video" data-external-video data-start="${m.start||0}" data-end="${m.end||0}" data-play-label="${e(m.playLabel||`Play ${m.label}`)}"${m.playCaption?` data-play-caption="${e(m.playCaption)}"`:''}><img src="${e(m.poster)}" alt="${e(m.alt)}" width="${width}" height="${height}" loading="lazy"><span class="video-play-icon" aria-hidden="true"></span></div>` : m.src ? `<img src="${e(m.src)}" alt="${e(m.alt)}" loading="${key==='hero'?'eager':'lazy'}" width="${width}" height="${height}">` : `<div class="media-placeholder"><span class="frame-corner" aria-hidden="true"></span><div><span class="micro">IMAGE</span><p>${e(m.label)}</p></div><span class="aspect micro">16:9</span></div>`;
 if (m.readableWidth !== undefined && (!m.src || m.type !== undefined)) throw new Error('Readable width is limited to technical images');
 const size = m.type==='external-video'?'showcase':m.readableWidth?'inspect':key==='architecture'?'diagram':'study';
 const debug = key==='debug';
 const heading = !debug && !m.type && m.src ? `<div class="evidence-heading"><strong>${e(m.label)}</strong>${sourceLink(m)}</div>` : '';
 return `<figure class="media media-${e(key)} ${compact?'compact':''}" ${frame({width,height,readableWidth:m.readableWidth},size)}>${heading}${readableImage(m,body,m.label)}${caption(m,debug)}</figure>`;
};

// Validate structured notes before writing any generated pages.
const slugs = new Set([legacySlug]);
const requiredText = (value, field) => {
 if (typeof value !== 'string' || !value.trim()) throw new Error(`Missing ${field}`);
};
for (const field of ['linkLabel','title','summary']) requiredText(authorship[field], 'authorship '+field);
if (!Array.isArray(authorship.body) || !authorship.body.length) throw new Error('Missing authorship sections');
for (const section of authorship.body) {
 requiredText(section.heading, 'authorship heading');
 if (!Array.isArray(section.paragraphs) || !section.paragraphs.length) throw new Error('Missing authorship paragraphs');
 section.paragraphs.forEach(p => requiredText(p, 'authorship paragraph'));
}
const noteUrl = value => {
 requiredText(value, 'URL');
 if (!/^\/(?!\/)/.test(value) && !/^https:\/\//.test(value)) throw new Error('Note URLs must be site-relative or HTTPS');
 return value;
};
// Exported directly from the UHD render to control aliasing on fine railings.
const coverSources = image => {
 if (image.src !== confluence.media.overview.src) return '';
 const variants = confluence.media.overview.widths.map(width =>
  `${basePath}${image.src.replace('.webp', '-'+width+'.webp')} ${width}w`);
 variants.push(`${basePath}${image.src} ${image.width}w`);
 return ` srcset="${e(variants.join(', '))}" sizes="(max-width: 900px) 91vw, (max-width: 1520px) 68vw, 1040px"`;
};
const noteImageContent = (image,eager=false) => {
 noteUrl(image.src);
 requiredText(image.alt, 'image alt text');
 if (!Number.isInteger(image.width) || image.width <= 0 || !Number.isInteger(image.height) || image.height <= 0) throw new Error('Note images require positive integer dimensions');
 if (image.layout !== undefined && !['paired','portrait'].includes(image.layout)) throw new Error('Invalid note image layout');
 if (image.readableWidth !== undefined && (typeof image.disclosure !== 'string' || !image.disclosure.trim() || image.layout !== undefined)) throw new Error('Readable width requires a single disclosed note image');
 return `<img src="${e(image.src)}"${coverSources(image)} alt="${e(image.alt)}" width="${image.width}" height="${image.height}" loading="${eager?'eager':'lazy'}">`;
};
const noteImage = (image,eager=false) => {
 if (image.size !== undefined && image.size !== 'detail') throw new Error('Unsupported note image size');
 const img = noteImageContent(image,eager);
 const body = readableImage(image,img,image.disclosure);
 const size = eager?'hero':image.readableWidth?'inspect':image.src.endsWith('.svg')?'diagram':image.size;
 return `<figure class="media note-media${image.layout?' note-media-'+image.layout:''}" ${frame(image,size)}>${body}${caption(image,!!image.disclosure && size!=='diagram')}</figure>`;
};
// Homepage project covers show complete 16:9 images; article media keeps its own ratio.
const previewImage = (image,eager=false) => {
 if (!image || typeof image !== 'object' || Array.isArray(image)) throw new Error('Preview images require an image record');
 if (image.layout !== undefined || image.images !== undefined || image.caption !== undefined || image.disclosure !== undefined || image.cropTop !== undefined) throw new Error('Project previews must be plain image records without crops');
 const body = noteImageContent(image,eager);
 if (image.width * 9 !== image.height * 16) throw new Error('Homepage project covers require 16:9 dimensions');
 if (image.video !== undefined && image.video !== '/assets/kinetica/homepage-hammer-slime.mp4') throw new Error('Only the reviewed Kinetica homepage video is allowed');
 const video = image.video ? `<video class="preview-video" width="${image.width}" height="${image.height}" poster="${e(image.src)}" data-src="${e(image.video)}" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>` : '';
 return `<figure class="media preview-media">${body}${video}</figure>`;
};
const comparison = ({images,caption,slider=false},attributes='class="media note-media note-comparison"') => {
 if (!Array.isArray(images) || images.length !== 2 || typeof slider !== 'boolean') throw new Error('A comparison needs two images and an optional slider flag');
 requiredText(caption, 'comparison caption');
 const panels = images.map(image => {
  if (!image || image.images !== undefined || image.layout !== undefined || image.caption !== undefined || image.disclosure !== undefined) throw new Error('Comparison panels must be plain images without layout, captions or disclosures');
  return noteImageContent(image);
 });
 if (images[0].width !== images[1].width || images[0].height !== images[1].height) throw new Error('Comparison images require identical dimensions');
 return `<figure ${attributes} ${frame(images[0],'pair')}${slider?' data-compare':''}><div class="comparison-panels">${panels.join('')}</div><figcaption>${e(caption)}</figcaption></figure>`;
};
// The existing pair stays usable without scripting or if the map cannot load.
const coastlineStudy = item => {
 const map = item.coastline;
 if (!map || item.layout !== 'paired' || item.slider || item.disclosure || item.composition) throw new Error('Coastline studies require a static fallback pair');
 requiredText(map.caption, 'coastline caption');
 noteUrl(map.bands);
 if (![map.src,map.bands].every(src=>src?.startsWith('/assets/notes/'))) throw new Error('Coastline assets must be local');
 // Exchange the fallback during parsing, before lazy loading can request its
 // two large crops. With scripts disabled the pair is ordinary article HTML.
 return `<template data-src="/coastline.mjs?v=${assetVersion('coastline.mjs')}">
  <figure class="media note-media coast-study" ${frame(map,'coastline')}>
   <div class="coast-map">${noteImageContent(map)}<canvas data-src="${e(map.bands)}" aria-hidden="true"></canvas></div>
   <div class="coast-controls" role="group" aria-label="Coastline playback">
    <button type="button" class="coast-play" aria-label="Play coastline change" disabled>
     <svg viewBox="0 0 24 24" aria-hidden="true"><path class="play" d="M6 3v18l15-9Z"/><path class="pause" d="M5 4h5v16H5zm9 0h5v16h-5Z"/><g class="replay"><path d="M6 7a8 8 0 1 1-1.7 7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 2v8h8Z"/></g></svg>
     <span>Play</span>
    </button>
    <div class="coast-scrub">
     <button type="button" disabled>Earlier coastline</button>
     <input type="range" min="0" max="1" step="any" value="0" aria-label="Coastline change" aria-valuetext="Earlier coastline" disabled>
     <button type="button" disabled>Present coastline</button>
    </div>
   </div>
   <figcaption>${e(map.caption)}</figcaption>
  </figure>
 </template>${comparison(item)}
 <script>{
  const pair = document.currentScript.previousElementSibling;
  const source = pair.previousElementSibling;
  const map = source.content.firstElementChild;
  pair.replaceWith(map);
  import(source.dataset.src).then(module => module.enhance(map, pair)).catch(() => map.replaceWith(pair));
  source.remove();
 }</script>`;
};
const noteSectionMedia = item => {
 if (item.coastline !== undefined) return coastlineStudy(item);
 if (item.slider !== undefined && !item.images) throw new Error('A slider requires a shared-caption pair');
 if (item.disclosure !== undefined) {
  requiredText(item.disclosure, 'media disclosure label');
  if (item.layout !== undefined || item.images !== undefined) throw new Error('Note disclosures require a single full-width image');
  let evidence = noteImage(item);
  if (item.readings) {
   const {label,values} = item.readings;
   requiredText(label,'measurement label');
   if (!Array.isArray(values) || !values.length) throw new Error('Missing diagram readings');
   values.forEach(v=>requiredText(v,'diagram reading'));
   evidence = `<div class="measured-figure">${evidence}<div><h3>${e(label)}</h3><ol>${values.map(v=>`<li>${e(v)}</li>`).join('')}</ol></div></div>`;
  }
  return `<details class="note-evidence"><summary>${e(item.disclosure)} <span class="disclosure-marker" aria-hidden="true"></span></summary>${evidence}</details>`;
 }
 if (item.images === undefined) return noteImage(item);
 if (item.layout !== 'paired') throw new Error('Note comparisons require paired layout');
 return comparison(item);
};
if (!Array.isArray(notes)) throw new Error('Notes must be an array');
for (const note of notes) {
 for (const field of ['slug','date','project','title','summary']) requiredText(note[field], field);
 if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(note.slug) || slugs.has(note.slug)) throw new Error('Invalid or duplicate note slug');
 slugs.add(note.slug);
 if (!/^\d{4}-\d{2}-\d{2}$/.test(note.date) || !Number.isFinite(Date.parse(note.date)) || new Date(note.date).toISOString().slice(0,10) !== note.date) throw new Error('Invalid note publication date');
 if (!Array.isArray(note.body) || !note.body.length || !Array.isArray(note.media)) throw new Error('Note body and media must be arrays');
 if (note.tags !== undefined && (!Array.isArray(note.tags) || note.tags.some(tag => typeof tag !== 'string' || !tag.trim()))) throw new Error('Invalid note tags');
 if (note.layout !== undefined && note.layout !== 'sequence') throw new Error('Invalid article layout');
 if (note.hero) noteImage(note.hero);
 note.media.forEach(image => noteImage(image));
 for (const block of note.body) {
  if (block.heading !== undefined) requiredText(block.heading, 'heading');
  if (!Array.isArray(block.paragraphs) || !block.paragraphs.length) throw new Error('Note sections require paragraphs');
  for (const p of block.paragraphs) {
   if (typeof p === 'string') requiredText(p,'paragraph');
   else {
    requiredText(p?.label,'paragraph label');
    requiredText(p?.text,'paragraph text');
   }
  }
  if (block.media !== undefined) {
   if (!Array.isArray(block.media)) throw new Error('Note section media must be an array');
   const position = item => item.afterParagraph ?? block.paragraphs.length;
   block.media.forEach(item => {
    noteSectionMedia(item);
    const at = position(item);
    if (!Number.isInteger(at) || at<1 || at>block.paragraphs.length) throw new Error('Invalid figure position');
    if (item.composition !== undefined && (!['wrap','split'].includes(item.composition) || item.disclosure || item.slider ||
        block.media.some(other => other!==item && position(other)===at))) throw new Error('Wrap and split need a single illustration or comparison');
   });
   for (let i=0; i<block.media.length; i++) {
    if (block.media[i].layout === 'paired' && block.media[i].images === undefined) {
     if (block.media[i+1]?.layout !== 'paired' || block.media[i+1].images !== undefined || position(block.media[i])!==position(block.media[i+1])) throw new Error('Paired note images must be adjacent pairs');
     i++;
    }
   }
  }
  if (block.links !== undefined) {
   if (!Array.isArray(block.links)) throw new Error('Note links must be an array');
   block.links.forEach(link => { requiredText(link.label, 'link label'); noteUrl(link.url); if (link.primary !== undefined && typeof link.primary !== 'boolean') throw new Error('Note link primary must be a boolean'); });
  }
 }
}
notes.sort((a,b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
for (const item of site.projects) {
 if (item.preview !== undefined) {
  previewImage(item.preview);
  if (item.preview.video && item.slug !== 'kinetica') throw new Error('Local video is limited to the Kinetica homepage preview');
  if (!item.published && !item.noteUrl) throw new Error('Unpublished image previews require an existing note link');
 }
 if (item.previewLabel !== undefined) requiredText(item.previewLabel, 'project preview label');
 if (item.noteUrl !== undefined) {
  noteUrl(item.noteUrl);
  if (!notes.some(note=>item.noteUrl === '/notes/'+note.slug+'/')) throw new Error('Project preview must link to an existing note');
 }
}
// Protect short reading units without changing source text or metadata.
const measuredText = text => e(text).replace(/(\d) (mm|cm|m)\b/g,'$1&nbsp;$2');
const summaryText = text => measuredText(text)
 .replace(/\b(Building Configurator|Unreal Engine(?: 5)?)\b/g,name=>name.replaceAll(' ','&nbsp;'))
 .replace(/\b[a-z]{2,8}-[a-z]{2,8}\b/gi,word=>`<span class="compound">${word}</span>`);
const noteList = (items, metadata, heading = 'h3') => items.length ? `<div class="note-list">${items.map(note => `<article class="note-preview"><div class="note-preview-copy">${metadata(note)}<${heading}>${action('/notes/'+note.slug+'/',note.title,'heading-link')}</${heading}><p>${summaryText(note.summary)}</p></div></article>`).join('')}</div>` : '<p>No development notes published yet.</p>';
const noteDate = note => `<time class="note-date" datetime="${e(note.date)}">${e(note.date)}</time>`;
const homeNotes = `<section id="notes" class="home-notes" aria-labelledby="notes-heading"><div class="section-heading"><h2 id="notes-heading">${action('/notes/','Development Notes','heading-link')}</h2></div>${noteList(notes.slice(0,3),noteDate)}</section>`;
const featuredProject = site.projects.find(item=>item.slug === 'kinetica' && item.published);
if (!featuredProject) throw new Error('The completed Kinetica study must remain featured');
const featuredImage = a('/projects/kinetica/',featuredProject.preview?previewImage(featuredProject.preview,true):media('hero'),'project-image');
const featuredPreview = featuredProject.preview?.video ? `<div class="project-preview" data-home-preview data-preview-label="Project Kinetica preview">${featuredImage}${previewToggle()}</div>` : featuredImage;
const projectTitle = (href, name) => action(href, name.replace(/^Project /, ''), 'heading-link');
const exploreCase = url => action(url, 'Explore case study', 'button');
const projectDescription = item => `${item.statement ? `<h4 class="project-statement">${e(item.statement)}</h4>` : ''}<p>${e(item.summary)}</p>`;
const confluenceProject = site.projects.find(item=>item.slug === 'confluence');
if (!confluenceProject?.published || confluenceProject.status !== 'In development') throw new Error('Keep the Confluence case study available and its project in development');
const latestConfluence = notes.find(note=>note.project === confluenceProject.name);
const confluenceUrl = '/projects/confluence/';
if (latestConfluence && confluenceProject.noteUrl !== '/notes/'+latestConfluence.slug+'/') throw new Error('Update Confluence noteUrl to match the latest Confluence note');

const otherProjects = site.projects.filter(item => item !== featuredProject).map(item => {
 const isConfluence = item === confluenceProject;
 const url = isConfluence ? confluenceUrl : item.noteUrl;
 const image = item.preview ? a(url,previewImage(item.preview),'project-image secondary-project-image') : '';
 const title = url ? projectTitle(url,item.name) : e(item.name);
 const explore = isConfluence ? exploreCase(url) : '';
 return `<article class="future${image?' future-preview':''}">${image}<h3 class="environment-title">${title}</h3><div class="secondary-project-info"><span class="project-progress">${item.previewLabel?e(item.previewLabel)+' / ':''}${e(item.status)}</span>${projectDescription(item)}${explore}</div></article>`;
}).join('');

const footer=()=>{
 return `<footer id="contact"><div><h2>Contact</h2></div><div class="footer-links">${action(site.github,'GitHub','text-link github-badge',githubMark)}${site.email?action('mailto:'+site.email,site.email):''}${site.resume?action(site.resume,'Résumé'):''}</div><div class="colophon"><span>${e(site.name)}</span><span class="footer-studies">TECHNICAL ART &amp; ENVIRONMENT STUDIES</span>${action('#top','Back to top')}</div></footer>`;
};
const navLink = (href,label,current='') =>
 `<a class="nav-link" href="${e(href)}" data-label="${e(label)}"${current}><span>${e(label)}</span></a>`;
const navigation = (active,home) => ['Work','Notes','About','Contact'].map(label => {
 const id = label.toLowerCase();
 const href = id === 'contact' ? '#contact' : '/#'+id;
 const current = active === id ? ` aria-current="${home?'location':'true'}"` : '';
 return navLink(href,label,current);
}).join('');
// Social previews need production URLs even in the root-relative preview.
const sharing = (title,description,{route,image,date}) => {
 const url = e(new URL(route.slice(1),portfolioUrl).href);
 const src = e(new URL(image.src.slice(1),portfolioUrl).href);
 return `<link rel="canonical" href="${url}">
<meta property="og:type" content="${date?'article':'website'}"><meta property="og:url" content="${url}">
<meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(description)}">
<meta property="og:image" content="${src}"><meta property="og:image:width" content="${image.width}"><meta property="og:image:height" content="${image.height}"><meta property="og:image:alt" content="${e(image.alt)}">
<meta name="twitter:card" content="summary_large_image">${date?`<meta property="article:published_time" content="${e(date)}">`:''}`;
};
const shell=(title,description,body,active,design,share,extraStyles='')=>`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${e(title)} — ${e(site.name)}</title><meta name="description" content="${e(description)}">${share?sharing(title,description,share):''}<meta name="color-scheme" content="light">${icons}${commonStyles}${homeStyles}${pageTransition}${design==='portfolio-home'?coverLinks:''}${design==='portfolio-home'||design.endsWith('-case')?sectionMotion:''}${design==='kinetica-case'?caseStyles:''}${design==='confluence-case'?confluenceStyles:''}${design==='portfolio-journal'?notesStyles:''}${design==='portfolio-home'||active==='about'?aboutStyles:''}${body.includes('data-size=')?mediaStyles:''}${extraStyles}${body.includes('data-compare')?sliderScript:''}<script type="module" src="/anchor-motion.mjs"></script><script type="module" src="/external-video.mjs"></script></head><body id="top" class="${design}"><a class="skip" href="#main">Skip to content</a><header><a class="brand" href="/">${e(site.name)}</a><nav aria-label="Main navigation">${navigation(active,design==='portfolio-home')}</nav></header><main id="main">${body}</main>${footer()}</body></html>`.replace(/(href|src|poster|data-src)="\/(?!\/)/g, `$1="${basePath}/`);
const home = `
<section class="home-introduction" aria-labelledby="intro-heading">
 <h1 class="masthead" id="intro-heading"><strong>${e(site.headline[0])}</strong> <em>${e(site.headline[1])}</em></h1>
 <p class="cover-intro">${e(site.intro)}</p>
</section>
<section id="work" class="work" aria-labelledby="work-heading">
 <div class="section-heading work-rule"><h2 id="work-heading">Selected Work</h2></div>
 <article class="featured">
  ${featuredPreview}
  <h3 class="study-title">${projectTitle('/projects/kinetica/',featuredProject.name)}</h3>
  <div class="study-copy">
   <div><span class="status">${e(featuredProject.status)}</span>${projectDescription(featuredProject)}</div>${exploreCase('/projects/kinetica/')}
  </div>
 </article>
 ${otherProjects}
</section>
${homeNotes}
<section id="about" class="home-about" aria-labelledby="about-heading">
 <h2 id="about-heading">About</h2>
 <div><p>${e(site.about)}</p>${action(authorshipUrl,authorship.linkLabel)}</div>
</section>`;
const homeScripts = '<script type="module" src="/home-motion.mjs"></script>' +
 (featuredProject.preview?.video?'<script type="module" src="/home-preview.mjs"></script>':'');
writeFileSync(new URL('index.html',root),shell('Technical Art Portfolio',site.intro,home+homeScripts,'work','portfolio-home',{route:'/',image:featuredProject.preview || confluence.media.overview}));
const sections=[['overview','Overview'],['systems','Systems'],['comparisons','Comparisons'],['iterations','Iterations'],['scope','Sources']];
const study = `
<section class="case-hero" aria-labelledby="case-title">
  <div class="case-topline">${back('/#work','Selected Work')}<span class="status">${e(featuredProject.status)}</span></div>
  <div class="case-masthead"><h1 id="case-title">Kinetica</h1><p>${e(featuredProject.category)}</p></div>
  <div class="case-opening">
    <div class="case-brief"><p class="case-intro">${e(project.summary)}</p>
      <dl class="metadata">${project.meta.map(([label,value])=>`<div><dt>${e(label)}</dt><dd>${e(value)}</dd></div>`).join('')}</dl>
    </div>
    ${media('showcase')}
  </div>
</section>
<nav class="case-contents" aria-label="Case study sections">${sections.map(([id,label])=>navLink('#'+id,label)).join('')}</nav>
<div class="case-content">
  <section id="overview">
    <div class="overview-intro"><h2>From weapon motion<br><em>to material response.</em></h2>
      <p>Reusable weapon and material presets keep the calculations separate from the authored response.</p>
    </div>
    <ol class="pipeline">${['Weapon motion','Contact detection','Impact evaluation','Visual response'].map((stage,i)=>`<li><span aria-hidden="true">0${i+1}</span>${stage}</li>`).join('')}</ol>
  </section>
  <section id="systems">
    <h2>Technical <em>systems.</em></h2>
    <div class="system-highlights">${project.highlights.map(h=>`<article class="highlight"><span class="micro">${e(h.label)}</span><h3>${e(h.title)}</h3><p>${e(h.text)}</p><p class="secondary">${e(h.detail)}</p>${h.media?media(h.media,true):''}</article>`).join('')}</div>
  </section>
  <section id="comparisons">
    <h2>Comparing <em>responses.</em></h2>
    <div class="comparison-spread"><div class="comparison-text"><h3>Hammer <em>on three materials.</em></h3>
      <dl class="material-key">${project.materials.map(([name,result,detail])=>`<div><dt>${e(name)}</dt><dd><strong>${e(result)}</strong> ${e(detail)}</dd></div>`).join('')}</dl>
    </div>${media('materials')}</div>
    <div class="comparison-spread comparison-weapons"><div class="comparison-text"><h3>Three weapons <em>on Slime.</em></h3>
      <p>The material stays the same. Each weapon has its own motion and contact area, which sets the radius of the deformation.</p>
    </div>${media('weapons')}</div>
  </section>
  <section id="iterations">
    <div class="chapter-columns"><h2>Iterations <em>&amp; evidence.</em></h2>
      <div>${project.iterations.map(([title,detail])=>`<article class="iteration"><h3>${e(title)}</h3><p>${e(detail)}</p></article>`).join('')}</div>
    </div>
    <details class="runtime-evidence"><summary>Runtime debugging <span class="disclosure-marker" aria-hidden="true"></span></summary>
      <div class="runtime-study">
       <div><h3>${e(project.media.debug.label)}</h3>
        <p>The solver classifies this hammer strike on Slime as Squashed. The panel and the VFX manager read the same impact event.</p>
        <dl>${project.media.debug.readings.map(([name,value])=>`<div><dt>${e(name)}</dt><dd>${e(value)}</dd></div>`).join('')}</dl>
        <p>ImpactReceiver scales the solver’s deformation force using the material’s hardness and elasticity before sending the result to the shader.</p>
       </div>
       ${media('debug',true)}
      </div>
    </details>
    <details class="technical-evidence"><summary>Architecture and Shader Graph captures <span class="disclosure-marker" aria-hidden="true"></span></summary>
      ${media('architecture',true)}${media('shaderSpatial',true)}${media('shaderTemporal',true)}
    </details>
  </section>
  <section id="scope">
    <h2>Scope <em>&amp; sources.</em></h2>
    <div class="scope-grid"><div>
      <p>A single swept point represents the weapon’s contact region. The shader displaces rendered vertices while mesh topology and collision geometry stay fixed.</p>
      <p>Each renderer stores its most recent hit. Each impact spawns a separate material-specific particle effect.</p>
      <div class="source-links">${action(project.breakdown,'Download technical breakdown (PDF)','button')}${action(project.repository,'View source on GitHub')}</div>
    </div><div class="credits"><h3>Credits</h3>${project.credits.map(([use,asset,source])=>`<div><span class="micro">${e(use)}</span><p><strong>${e(asset)}</strong><br>${e(source)}</p></div>`).join('')}</div></div>
  </section>
</div>`;
mkdirSync(new URL('Projects/Kinetica/',root),{recursive:true});
writeFileSync(new URL('Projects/Kinetica/index.html',root),shell('Project Kinetica',project.summary,study+'<script type="module" src="/home-preview.mjs"></script><script type="module" src="/case-contents.mjs"></script>','work','kinetica-case'));
const confluenceDir = new URL('Projects/Confluence/',root);
const architecture = confluenceCase(confluence,confluenceProject,latestConfluence,{e,measuredText,action,back,navLink,noteImageContent,frame,caption,comparison});
mkdirSync(confluenceDir,{recursive:true});
writeFileSync(new URL('index.html',confluenceDir),shell(confluence.title,confluence.summary,architecture+'<script type="module" src="/case-contents.mjs"></script><script type="module" src="/confluence.mjs"></script>','work','confluence-case',{route:confluenceUrl,image:confluence.media.overview}));

const missingPage = `<div class="error-message">
 <h1><span>404</span> <em>Page not found.</em></h1>
 ${back('/','Portfolio')}
</div>`;
writeFileSync(new URL('404.html',root),shell('404 — Page not found','The requested page could not be found. Return to the portfolio.',missingPage,null,'portfolio-error'));
mkdirSync(new URL('Notes/',root),{recursive:true});
const monthName = new Intl.DateTimeFormat('en', {month:'long', year:'numeric', timeZone:'UTC'});
const archiveMonths = new Map();
for (const note of notes) {
 const month = note.date.slice(0,7);
 if (!archiveMonths.has(month)) archiveMonths.set(month,[]);
 archiveMonths.get(month).push(note);
}
const archive = Array.from(archiveMonths, ([month,items]) => `<section class="archive-month">
 <h2><time datetime="${month}">${monthName.format(new Date(items[0].date))}</time></h2>
 ${noteList(items,noteDate)}
</section>`).join('');
const notesIndex = `<section class="journal" aria-labelledby="journal-title">
 <div class="journal-opening">${back('/#notes','Portfolio')}
  <h1 id="journal-title">Development Notes</h1>
 </div>
 ${archive || '<p>No development notes published yet.</p>'}
</section>`;
writeFileSync(new URL('Notes/index.html',root),shell('Development Notes','Development records for technical art and environment projects.',notesIndex,'notes','portfolio-journal',{route:'/notes/',image:notes[0]?.hero || confluence.media.overview}));

const articleSection = (block,index) => {
 const {heading,paragraphs,media=[],links=[]} = block;
 const title = heading?`<h2 id="section-${index+1}">${e(heading)}</h2>`:'';
 const actions = links.length?`<div class="note-links">${links.map(link=>action(noteUrl(link.url),link.label,link.primary?'button':'text-link')).join('')}</div>`:'';
 const figures = items => items.length?`<div class="note-section-media">${items.map(noteSectionMedia).join('')}</div>`:'';
 // Each illustration belongs to the paragraphs since the last figure break.
 let body = '', copy = '';
 paragraphs.forEach((p,i)=>{
  const items = media.filter(m=>(m.afterParagraph??paragraphs.length)===i+1);
  const last = i===paragraphs.length-1;
  const text = typeof p === 'string' ? measuredText(p) : `<strong>${e(p.label)}</strong> — ${measuredText(p.text)}`;
  copy += `<p>${text}</p>`;
  if (!items.length && !last) return;
  const related = last ? actions : '';
  const composition = items[0]?.composition;
  if (composition==='wrap') body += `<div class="note-wrap">${figures(items)}${copy}${related}</div>`;
  else if (composition==='split') body += `<div class="note-split"><div class="note-copy">${copy}${related}</div>${figures(items)}</div>`;
  else body += copy + figures(items) + related;
  copy = '';
 });
 return `<section>${title}${body}</section>`;
};
const authorshipPage = `<article class="authorship note-page" aria-labelledby="authorship-title">
 ${back('/#about','About')}
 <div class="note-heading"><h1 id="authorship-title">${e(authorship.title)}</h1><p class="note-summary">${e(authorship.summary)}</p></div>
 <div class="note-body">${authorship.body.map(articleSection).join('')}</div>
</article>`;
const authorshipDir = new URL('About/Authorship/',root);
mkdirSync(authorshipDir,{recursive:true});
writeFileSync(new URL('index.html',authorshipDir),shell(authorship.title,authorship.summary,authorshipPage,'about','portfolio-journal'));

// Keep published bookmarks working without duplicating the statement or requiring JavaScript.
const legacyDir = new URL('Notes/'+noteFolder(legacySlug)+'/',root);
const destination = basePath + authorshipUrl;
mkdirSync(legacyDir,{recursive:true});
writeFileSync(new URL('index.html',legacyDir),`<!doctype html><html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(authorship.title)} — ${e(site.name)}</title><meta name="description" content="${e(authorship.summary)}">
${icons.replaceAll('href="/', `href="${basePath}/`)}
<link rel="canonical" href="${destination}"><meta http-equiv="refresh" content="0;url=${destination}">
</head><body><main><h1>${e(authorship.title)}</h1>${action(destination,authorship.linkLabel)}</main></body></html>`);

// Keep short items in a list title together without forcing a line break.
const articleTitle = title => {
 const [projectName, subject, extra] = title.split(' — ');
 if (extra !== undefined || !subject?.includes(', ')) return e(title);
 const phrases = subject.split(/(?<=,) /).map(part=>`<span class="title-phrase">${e(part)}</span>`);
 return e(projectName)+' — '+phrases.join(' ');
};
const adjacentNote = (note,direction) => note ? `<div class="neighbor neighbor-${direction}"><span>${direction === 'previous' ? 'Previous note' : 'Next note'} · ${noteDate(note)}</span>${action('/notes/'+note.slug+'/',note.title,'heading-link')}</div>` : '';
for (const [index,note] of notes.entries()) {
 const contents = note.body.flatMap((block,i)=>block.heading?[a('#section-'+(i+1),e(block.heading))]:[]);
 const body = `<article class="note-page${note.layout==='sequence'?' note-sequence':''}">
  <div class="article-dateline">${back('/notes/','Development Notes')}${noteDate(note)}</div>
  <div class="note-heading"><h1>${articleTitle(note.title)}</h1><p class="note-summary">${summaryText(note.summary)}</p></div>
${note.hero?noteImage(note.hero,true):''}
  <div class="article-reading">
${contents.length>1?`<aside><nav aria-label="Article contents"><span>Contents</span>${contents.join('')}</nav></aside>`:''}
   <div class="note-body">${note.body.map(articleSection).join('')}${note.media.map(image=>noteImage(image)).join('')}
${note.tags?.length?`<div class="tags" aria-label="Technical tags">${note.tags.map(tag=>`<span>${e(tag)}</span>`).join('')}</div>`:''}
   </div>
  </div>
  <nav id="article-navigation" class="article-navigation" aria-label="Development Notes navigation">
   <div class="neighbors">${adjacentNote(notes[index+1],'previous')}${adjacentNote(notes[index-1],'next')}</div>
  </nav>
 </article>${contents.length>1?'<script type="module" src="/case-contents.mjs"></script>':''}`;
 const directory = new URL('Notes/'+noteFolder(note.slug)+'/',root);
 mkdirSync(directory,{recursive:true});
 const extraStyles = note.layout === 'sequence' ? stylesheet('note-layouts.css') : '';
 writeFileSync(new URL('index.html',directory),shell(note.title,note.summary,body,'notes','portfolio-journal',{route:'/notes/'+note.slug+'/',image:note.hero || (note.project === confluenceProject.name ? confluence.media.overview : featuredProject.preview),date:note.date},extraStyles));
}
console.log(`Rendered home, authorship, legacy redirect, Kinetica, Confluence, 404, notes index and ${notes.length} note pages.`);
