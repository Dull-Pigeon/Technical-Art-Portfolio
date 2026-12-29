import {active, runs, single, selected, faceName, part, labels, limits, pad, storey, canTurn, nextFace} from './building.mjs';
import {miniature} from './plan.mjs';

const paths={
  split:'M3 4h18v16H3zM8 4v16m8-16v16',
  plan:'M3 3h18v18H3zM9 3v10H3m6 0h6v8M9 8h12',
  model:'m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10',
  expand:'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
  collapse:'M10 4v6H4m16 0h-6V4m0 16v-6h6m-16 0h6v6',
  undo:'M9 5l-6 6 6 6M3 11h11q7 0 7 8',
  redo:'M15 5l6 6-6 6m6-6H10q-7 0-7 8',
  reset:'M4 4v6h6M4 10a8.4 8.4 0 1 1 .5 6',
  levels:'m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  building:'M2 21h20M5 21V3h10v18m0-13h5v13M8 7h3m-3 4h3m-3 4h3',
  select:'M4 3l16 8-7 2-3 7z',
  paint:'m4 16 12-12q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zm10-10 4 4M4 16l4 4',
  erase:'m3 14 11-11 7 7L10 21H9zM7 10l7 7m-5 4h12',
  move:'M12 2v20M2 12h20M9 5l3-3 3 3m0 14-3 3-3-3M5 9l-3 3 3 3m14 0 3-3-3-3',
  copy:'M9 9h12v12H9zM5 15H3V3h12v2',
  paste:'M9 5H5v16h14V5h-4m-6-2h6v4H9zM9 12h6m-6 4h5',
  minus:'M5 12h14',plus:'M5 12h14M12 5v14',
  fit:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5M8 8h8v8H8z',
  focus:'M12 2v5m0 10v5M2 12h5m10 0h5m-3 0a7 7 0 1 1-14 0 7 7 0 0 1 14 0',
  pan:'M8 12V6a1.5 1.5 0 0 1 3 0v4-6a1.5 1.5 0 0 1 3 0v6-5a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v7l-3 6H9l-6-7q-1-4 2-2l3 3Z',
  up:'m5 12 7-7 7 7m-7-7v15',down:'m5 12 7 7 7-7m-7 7V4',
  remove:'M3 6h18m-12 0V3h6v3M5 6l1 15h12l1-15m-9 4v7m4-7v7',
  close:'m5 5 14 14M5 19 19 5',help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9a3 3 0 1 1 5 2q-2 1-2 3m0 2v.6',
  adjust:'M4 6h5m4 0h7M4 12h10m4 0h2M4 18h2m4 0h10M9 4h4v4H9zm5 6h4v4h-4zm-8 6h4v4H6z',
  wall:'M3 4h18v16H3z',window:'M3 3h18v18H3zM7 7h10v9H7z',tall:'M3 21V3h18v18m-14 0V7h10v14',
  balcony:'M3 6h18M5 6v11m4-11v11m6-11v11m4-11v11M2 17h20M2 20h20',
  arcade:'M2 4h20M4 7v13M20 7v13M2 20h20M8 16V8h8v8',gap:'M4 4h4m8 0h4v4m0 8v4h-4m-8 0H4v-4M4 8V4',
  columns:'M2 4h20M2 20h20M4 4v16m8-16v16m8-16v16',
  corner:'M3 3h18v18h-6V9H3z'
};
export const icon=name=>`<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
export function button(action,glyph,title,label='',attrs='') {
  return `<button type="button" data-do="${action}" title="${title}" aria-label="${title}" ${attrs}>${glyph?icon(glyph):''}${label?`<span>${label}</span>`:''}</button>`;
}
const opt=(value,label,current)=>`<option value="${value}" ${current===value?'selected':''}>${label}</option>`;
export function kinds(s,kind,includeTurn=false) {
  return Object.entries(labels).filter(([key])=>key!=='gap' && (key!=='corner'||includeTurn&&canTurn(s)) &&
    (s.side===0 && s.house.levels[s.level].street?key!=='balcony':key!=='arcade'))
    .map(([key,label])=>opt(key,label,kind)).join('');
}
const logo=`<svg class="logo" viewBox="0 0 32 32" aria-hidden="true"><path fill="#63b8e3" d="m1 8 15-7 15 7-15 7z"/><path fill="#226bb8" d="m1 13 15 7 15-7v4l-15 7-15-7z"/><path fill="#11253f" d="m1 21 15 7 15-7v3l-15 7-15-7z"/></svg>`;
const zoom=(key)=>`<div class="zoom" data-pane="${key}">
  ${button(key+'-pan','pan','Pan '+key+' view')}
  ${button(key+'-out','minus','Zoom out of '+key)}
  ${button(key+'-in','plus','Zoom into '+key)}
  ${key==='model'?button('focus','focus','Frame selection'):''}
  ${button(key+'-reset','fit','Reset '+key+' view')}
</div>`;
export function layout() {
  return `<section class="studio" tabindex="-1" aria-label="Interactive building editor">
  <div class="top">
    <div class="brand">${logo}<strong>Building Configurator</strong><small>Interactive Demo</small></div>
    <div class="switch" aria-label="View">
      ${button('plan','plan','Floor Plan','Floor Plan')}
      ${button('split','split','Split','Split')}
      ${button('model','model','3D Preview','3D Preview')}
    </div>
    <div class="draft">
      ${button('help','help','How to edit')}
      ${button('reset','reset','Reset Draft','Reset Draft')}
      ${button('expand','expand','Expand','Expand')}
    </div>
  </div>
  <div class="workspace">
    <aside class="floors" aria-label="Building">
      <div class="bar">${icon('building')} Building 01 ${button('dismiss','close','Close building panel')}</div>
      <div class="dimensions"></div>
      <div class="posts"></div>
      <div class="floortitle"><b>Floors</b><span class="count"></span>${button('add','plus','Add floor')}</div>
      <div class="stack"></div>
      <div class="arrange">${button('duplicate','copy','Duplicate floor','Duplicate')}${button('up','up','Move floor up')}${button('down','down','Move floor down')}${button('remove','remove','Delete floor')}</div>
    </aside>
    <div class="centre">
      <div class="tools">
        <div class="group hist">${button('undo','undo','Undo')}${button('redo','redo','Redo')}</div>
        ${button('building','building','Manage floors and dimensions')}
        <label class="level-choice">${icon('levels')}<select data-input="level" aria-label="Floor"></select></label>
        <select data-input="side" aria-label="Facade">${['A','B','C','D'].map((d,i)=>opt(i,'Facade '+d,0)).join('')}</select>
        <div class="group clipboard">${button('copy','copy','Copy selection')}${button('paste','paste','Paste at selection')}${button('move','move','Move selection')}</div>
        ${button('all-reset','fit','Reset View','Reset View')}
      </div>
      <div class="panes">
        <div class="plan pane">
          <div class="brush">
            <div class="group">
              ${button('select','select','Select','Select')}
              ${button('paint','paint','Paint','Paint')}
              ${button('erase','erase','Erase','Erase')}
            </div>
            <select data-input="brush" aria-label="Paint type" hidden></select>
          </div>
          <svg class="drawing" role="application" tabindex="0" aria-label="Editable floor plan. Use the arrow keys to select bays, Shift to extend a range and Enter to paint." xmlns="http://www.w3.org/2000/svg"></svg>
          <div class="plan-bottom"><span class="bay-key">2 m bay</span>${zoom('plan')}</div>
        </div>
        <div class="model pane">
          <canvas tabindex="0" aria-label="3D building. Drag to orbit, use the arrow keys to rotate or select a wall."></canvas>
          ${zoom('model')}
        </div>
      </div>
    </div>
    <aside class="props" aria-label="Selection Properties">
      <div class="bar">Selection Properties ${button('dismiss','close','Close properties')}</div>
      <div class="fields"></div>
    </aside>
    <div class="strip">${button('properties','adjust','Selection Properties','Properties')}<span></span>${button('quick','','Create balcony','Create balcony')}</div>
  </div>
  <div class="status"><strong></strong><span role="status" aria-live="polite"></span></div>
  <div class="notice" role="alert" hidden></div>
  <div class="confirm" hidden>
    <strong>Shorten the building?</strong>
    <p>This trims end bays on every floor and closes exposed corners. Undo restores the previous footprint.</p>
    ${button('trim','','Trim end bays','Trim end bays')} ${button('cancel','','Cancel','Cancel')}
  </div>
  <div class="guide" hidden>
    ${button('help','close','Close help')}<strong>Edit the building</strong>
    <p>Start on Floor 03. Choose Balcony to replace both windows, then move Inset from 60 to 150 cm.</p>
    <p>Select a unit in either view. Drag across bays or Shift-click to extend. Paint a continuous run to make one unit. Erase leaves the space open.</p>
    <p>Copy, then choose a destination and paste. Move replaces the destination on the same floor. Ctrl / ⌘ + C, V and Z work inside the editor.</p>
    <p>Drag the model to orbit. Use Pan or the right mouse button to move. Zoom with + and −, or the wheel in expanded view. Escape closes a panel or the expanded view.</p>
    <p>Changes stay on this page. This simplified model has no connection to Unreal Engine.</p>
  </div>
  </section><dialog aria-label="Expanded Building Configurator"></dialog>`;
}

export function stack(s) {
  const levels=s.house.levels;
  return levels.map((level,i)=>`<button type="button" data-floor="${i}" aria-pressed="${i===s.level}">
    ${miniature(s.house,i)}
    <span>Floor ${pad(i+1)}<small>${i===0?'Ground':(i*storey).toFixed(1)+' m'}</small></span>
  </button>`).reverse().join('');
}
export function dimensions(s) {
  return ['x','z'].map((key,i)=>`<label>${i?'Depth':'Width'}
    <span class="number"><input aria-label="Building ${i?'depth':'width'}" type="number" min="${i?8:12}" max="${i?20:32}" step="2" value="${s.house[key]*2}" data-field="${key}"><em>m</em></span></label>`).join('');
}
const titles={width:'Opening Width',height:'Opening Height',sill:'Sill Height',offset:'Horizontal Offset',inset:'Inset',floor:'Floor Extension',ceiling:'Ceiling Extension',posts:'Column Count',span:'Span'};
export function fields(s) {
  const level=s.house.levels[s.level],items=selected(s),u=single(s);
  const count=s.end-s.start;
  const kind=s.columns?'columns':u?.kind;
  const multi=items.every(r=>r.unit.kind==='window')? count+' Windows':'Bay selection';
  const name=s.columns?'Column Array':kind?labels[kind]:multi;
  const ordinal=runs(active(s)).findIndex(r=>r.start===s.start)+1;
  const path=`Floor ${pad(s.level+1)}<i>›</i>Facade ${faceName(s.side)}`+
    (u && !s.columns && u.kind!=='gap'?'<i>›</i>SU '+pad(ordinal):'');
  const width=s.columns?2*s.house.x:count*2;
  const title=`<div class="selection">
    <b>${icon(kind||'select')}${name}</b>
    <div class="trail">${path}</div>
    <div class="size">${s.columns?'Street frontage':count===1?'Bay '+pad(s.start+1):'Bays '+pad(s.start+1)+'–'+pad(s.end)}<strong>${width} m</strong></div>
    </div>`;
  function number(key){
    const [min,max,step]=limits(s,u||part('wall'),key);
    const value=key==='posts'?level.posts:key==='span'?count:u[key];
    const attrs=`min="${min}" max="${max}" step="${step}" data-field="${key}" value="${value}"`;
    const slide=key!=='span' && max>min;
    return `<div class="field"><div class="field-top"><span>${titles[key]}</span>
     <label class="number"><input type="number" aria-label="${titles[key]}" ${attrs}><em>${key==='span'?'bay'+(value===1?'':'s'):key==='posts'?'':'cm'}</em></label></div>
     ${slide?`<input type="range" aria-label="Adjust ${titles[key]}" ${attrs}>`:''}</div>`;
  }
  if(s.columns) return title+`<div class="block">${number('posts')}<div class="info">40 × 40 cm columns<br><span class="spacing">${((s.house.x*2-.4)/(level.posts-1)).toFixed(2)}</span> m centre spacing</div>${button('no-posts','remove','Remove columns','Remove columns')}</div>`;
  const recessed=kind==='balcony'||kind==='arcade';
  const options=kinds(s,kind,true);
  const select=`<label class="pick">Unit Type<select data-input="kind" aria-label="Unit Type">${!u||kind==='gap'?opt('',kind==='gap'?'Empty':'Replace selection…',''):''}${options}</select></label>`;
  const rear=recessed?`<label class="pick">Rear Wall<select data-input="rear" aria-label="Rear Wall">${['wall','window','tall'].map(k=>opt(k,labels[k],u.rear)).join('')}</select></label>`:'';
  const structure=[select];
  if(kind==='corner') structure.push('<div class="info">2 m on '+faceName(s.side)+' + 2 m on '+faceName(nextFace(s.side))+'<br>Both windows share these settings.</div>');
  else if(canTurn(s))structure.push('<div class="info">Corner also replaces the first bay on '+faceName(nextFace(s.side))+'.</div>');
  if(kind && kind!=='gap' && kind!=='corner' && s.start<active(s).length-1) structure.push(number('span'));
  if(!u && options.includes('balcony'))structure.push(button('quick','','Create balcony','Create balcony'));
  if(!u && !options.includes('balcony'))structure.push('<div class="info">Choose a type to replace the selected bays.</div>');
  const depth=recessed?`<div class="block">${number('inset')}${kind==='balcony'?number('floor')+number('ceiling'):''}${rear}</div>`:'';
  const opening=u && ['window','tall'].includes(u.rear)?
    `<div class="block">${number('width')}${number('height')}${u.rear==='window'?number('sill'):''}${number('offset')}</div>`:'';
  return title+'<div class="block">'+structure.join('')+'</div>'+depth+opening;
}
