import {Journal,active,choose,faceName,part,labels,limit,pad,clamp,copyRange,putRange,changePart,
        replace,single,setNumber,floors,startStudy,validate} from './building.mjs';
import {scene} from './scene.mjs';
import {plan} from './plan.mjs';
import {layout,stack,fields,dimensions,kinds,icon} from './controls.mjs';

export async function mount(slot) {
  const host=slot.querySelector('[data-workspace]');
  const root=host.attachShadow({mode:'open'});
  const $=q=>root.querySelector(q), all=q=>[...root.querySelectorAll(q)];
  const button=name=>$('[data-do="'+name+'"]');
  const sheet=document.createElement('link');
  sheet.rel='stylesheet';
  sheet.href=new URL('./editor.css',import.meta.url).href;
  const ready=new Promise((ok,fail)=>{sheet.onload=ok;sheet.onerror=fail});
  root.innerHTML=layout();
  root.prepend(sheet);
  const studio=$('.studio'),dialog=$('dialog'),canvas=$('canvas'),drawing=$('.drawing');
  const planView=plan(drawing), log=new Journal();
  const get=()=>log.now;
  let model=scene(canvas);
  await ready;
  // The original screenshot and its inspection links are never discarded.
  const evidence=slot.querySelector('.cf-draft'),details=document.createElement('details');
  details.className='cf-original';
  const summary=document.createElement('summary');
  summary.textContent=slot.querySelector('[data-capture]').dataset.summary;
  details.append(summary);
  evidence.replaceWith(details);
  details.append(evidence);
  host.hidden=false;
  slot.querySelector('.demo-caption').hidden=false;
  const mode=()=>studio.dataset.view;
  const tiny=()=>studio.clientWidth<=620;
  const narrow=()=>studio.clientWidth<=780;
  let clip=null,tool='select',paint='balcony',pan='',ghost=null,slider=null,noticeTimer,trim;
  let pending=false,visible=true,lost=false,needsModel=true;
  let previousScroll=0,oldOverflow='',previousView='',gesture=null;
  studio.dataset.view=tiny()?'model':'split';

  function draw() {
    if(pending)return;
    pending=true;
    requestAnimationFrame(()=>{
      pending=false;
      if(document.hidden || lost || (!visible&&!dialog.open)) return;
      planView.draw(get(),ghost);
      if(needsModel && canvas.clientWidth) {
        model.draw();
        needsModel=false;
      }
    });
  }
  function redraw(){needsModel=true;draw()}
  function panel(name='') {
    studio.dataset.panel=name;
    if(name==='props')$('.fields').scrollTop=0;
    redraw();
  }
  function alertUser(message) {
    const el=$('.notice');
    clearTimeout(noticeTimer);
    el.textContent=message;
    el.hidden=!message;
    if(message)noticeTimer=setTimeout(()=>el.hidden=true,3800);
  }
  function status(message='') {
    const s=get(), n=s.end-s.start;
    const path='Floor '+pad(s.level+1)+' · '+faceName(s.side)+' · ';
    const location=s.columns?'Columns':(n===1?'Bay '+pad(s.start+1):'Bays '+pad(s.start+1)+'–'+pad(s.end))+' · '+n*2+' m';
    $('.status strong').textContent=path+location;
    const kind=single(s)?.kind, range=active(s).slice(s.start,s.end);
    const pair=!s.columns && n===2 && !kind && range.every(u=>u.kind==='window') && !(s.side===0&&s.house.levels[s.level].street);
    const note=pan?'Drag to pan. Press Pan again to finish.':
      tool==='move'?'Choose a destination in plan. Occupied bays will be replaced.':
      tool==='erase'?'Drag to clear bays. The other units stay in place.':
      tool==='paint'?'Drag across bays to paint one '+labels[paint].toLowerCase()+'.':
      pair?'Turn two windows into one 4 m balcony.':
      kind==='balcony'?'Adjust Inset, then try Floor Extension.':
      mode()==='model'?'Drag to orbit · Select a wall to edit it.':'Drag for a range · Shift-click to extend · Drag the building to orbit';
    $('.status span').textContent=message||note;
    const quick=$('.strip [data-do=quick]');
    quick.hidden=!pair;
    $('.strip>span').textContent=s.columns?'Column array':faceName(s.side)+' '+pad(s.start+1)+(n>1?'–'+pad(s.end):'')+' · '+n*2+' m';
  }
  const pressed=(name,on)=>button(name).setAttribute('aria-pressed',String(on));
  function syncTools() {
    for(const v of ['plan','split','model'])pressed(v,mode()===v);
    for(const t of ['select','paint','erase','move'])pressed(t,tool===t);
    for(const key of ['plan','model'])pressed(key+'-pan',pan===key);
    canvas.classList.toggle('pan',pan==='model');
    drawing.classList.toggle('pan',pan==='plan');
    drawing.classList.toggle('marking',tool!=='select');
    const brush=$('[data-input=brush]');
    if(!kinds(get(),paint).includes('selected'))paint='window';
    brush.innerHTML=kinds(get(),paint);
    brush.hidden=tool!=='paint';
    button('copy').disabled=button('move').disabled=get().columns;
    button('paste').disabled=!clip||get().columns;
    button('undo').disabled=!log.past.length;
    button('redo').disabled=!log.future.length;
    status();
  }
  function adjustTracks(){
    for(const r of all('input[type=range]')) {
      r.style.setProperty('--fill',((r.valueAsNumber-r.min)/(r.max-r.min))*100+'%');
    }
  }
  function syncFields(keepScroll=false) {
    const box=$('.fields'),y=box.scrollTop,focus=root.activeElement;
    const field=box.contains(focus)?focus.dataset?.field:null;
    box.innerHTML=fields(get());
    adjustTracks();
    if(field)box.querySelector('input[type="'+focus.type+'"][data-field="'+field+'"]')?.focus({preventScroll:true});
    box.scrollTop=keepScroll?y:0;
  }
  function refresh(geometry=true,message='',keepScroll=false) {
    const s=get(), floors=s.house.levels;
    const list=$('.stack');
    const old=list.scrollTop;
    list.innerHTML=stack(s);
    list.scrollTop=old;
    const current=list.querySelector('[aria-pressed=true]');
    if(current.offsetTop<list.scrollTop)list.scrollTop=current.offsetTop;
    if(current.offsetTop+current.offsetHeight>list.scrollTop+list.clientHeight)
      list.scrollTop=current.offsetTop+current.offsetHeight-list.clientHeight;
    $('.dimensions').innerHTML=dimensions(s);
    const street=floors[s.level];
    $('.posts').hidden=!street.street;
    if(street.street) {
      $('.posts').innerHTML='<button data-do="posts" aria-pressed="'+s.columns+'">'+icon('columns')+
        (street.posts?'Columns · '+street.posts:'Restore columns')+'</button>';
    }
    $('.count').textContent=floors.length;
    $('[data-input=level]').innerHTML=floors.map((_,i)=>`<option value="${i}" ${i===s.level?'selected':''}>Floor ${pad(i+1)}</option>`).reverse().join('');
    $('[data-input=side]').value=s.side;
    button('up').disabled=s.level===floors.length-1;
    button('down').disabled=s.level===0;
    button('remove').disabled=floors.length===1;
    button('duplicate').disabled=button('add').disabled=floors.length>=limit;
    syncFields(keepScroll);
    syncTools();
    if(message)status(message);
    model.sync(s,geometry);
    redraw();
  }
  function finishSlide() {
    if(!slider)return;
    log.commit(slider.origin);
    slider=null;
    syncTools();
    syncFields(true);
  }
  function edit(fn,message='',keepScroll=false) {
    finishSlide();
    const origin=get();
    let ok=true;
    try {log.edit(fn);log.commit(origin);alertUser('')}
    catch(e){alertUser(e.message);ok=false}
    refresh(ok,ok?message:'',keepScroll);
    return ok;
  }
  function changeLevel(i){
    const s=get();
    if(i===s.level)return;
    const start=s.start;
    choose(s,i,s.side,start);
    if(model.view.target)model.centreOnSelection();
    if(tool==='move')tool='select';
    refresh(false);
  }
  function changeSide(side){
    choose(get(),get().level,side,0);
    model.reset(side);
    planView.reset();
    tool='select';
    refresh(false);
  }
  function type(kind) {
    if(!kind)return;
    if(edit(s=>replace(s,kind)) && kind==='balcony') {
      if(narrow()) {
        if(mode()==='model' && !model.view.target)model.centreOnSelection();
        panel('props');
      }
      status('One continuous balcony. Try 150 cm of inset.');
    }
  }
  function resetView(){
    model.reset(get().side);planView.reset();pan='';
    syncTools();redraw();
  }
  function switchView(v) {
    studio.dataset.view=v;
    pan='';
    if(narrow())panel();
    syncTools();redraw();
  }
  function expand() {
    if(dialog.open)return collapse();
    previousScroll=window.scrollY;
    oldOverflow=document.documentElement.style.overflow;
    document.documentElement.style.overflow='hidden';
    dialog.append(studio);
    dialog.showModal();
    sizeToggle(true);
    button('expand').focus({preventScroll:true});
    redraw();
  }
  function sizeToggle(open) {
    const b=button('expand'),name=open?'Collapse':'Expand';
    b.setAttribute('aria-label',name);b.title=name;
    b.innerHTML=icon(name.toLowerCase())+'<span>'+name+'</span>';
  }
  function collapse(){
    if(!dialog.open)return;
    dialog.close();
    dialog.before(studio);
    document.documentElement.style.overflow=oldOverflow;
    sizeToggle(false);
    button('expand').focus({preventScroll:true});
    window.scrollTo({top:previousScroll,behavior:'instant'});
    redraw();
  }
  function escape(){
    if(trim){trim=null;$('.confirm').hidden=true}
    else if(!$('.guide').hidden){$('.guide').hidden=true;button('help').focus({preventScroll:true})}
    else if(studio.dataset.panel)panel();
    else if(dialog.open)collapse();
    else {tool='select';pan='';syncTools()}
  }
  dialog.oncancel=e=>{e.preventDefault();escape()};
  function zoom(name,mul) {
    const view=name==='plan'?planView.view:model.view;
    view.zoom=clamp(view.zoom*mul,.45,name==='plan'?9:8);
    redraw();
  }
  function act(action){
    finishSlide();
    alertUser('');
    const s=get();
    if(trim) {
      const {key,value}=trim;
      trim=null;$('.confirm').hidden=true;
      if(action==='trim') {
        if(edit(d=>setNumber(d,key,value,true)))resetView();
        return;
      }
      if(action==='cancel')return;
    }
    if(['model','split','plan'].includes(action))return switchView(action);
    if(['add','duplicate','up','down','remove'].includes(action)){
      if(edit(d=>floors(d,action))) {
        if(model.view.target)model.centreOnSelection();
        if(narrow()&&action==='add')panel();
      }
      return;
    }
    if(/^(plan|model)-/.test(action)){
      const [key,op]=action.split('-');
      if(op==='pan'){pan=pan===key?'':key;syncTools()}
      else if(op==='reset') {
        if(key==='plan')planView.reset();else model.reset(s.side);
        pan='';syncTools();redraw();
      } else zoom(key,op==='in'?1.25:.8);
      return;
    }
    switch(action){
      case 'expand':return expand();
      case 'help':$('.guide').hidden=!$('.guide').hidden;return;
      case 'dismiss':return panel();
      case 'building':return panel(studio.dataset.panel==='floors'?'':'floors');
      case 'no-posts':return edit(d=>{d.house.levels[d.level].posts=0;d.columns=false});
      case 'posts':{
        if(!s.house.levels[s.level].posts) edit(d=>{d.house.levels[d.level].posts=5});
        choose(get(),get().level,0,0);
        get().columns=true;model.reset();refresh(false);
        panel(narrow()?'props':'');return;
      }
      case 'properties':return panel(studio.dataset.panel==='props'?'':'props');
      case 'focus':model.centreOnSelection();redraw();return;
      case 'all-reset':return resetView();
      case 'quick':tool='select';return type('balcony');
      case 'undo':case 'redo':
        log.travel(action==='redo');
        if(model.view.target)model.centreOnSelection();
        return refresh(true,action==='undo'?'Last edit undone.':'Edit restored.');
      case 'reset':
        log.now=startStudy();log.commit(s);
        tool='select';pan='';clip=null;panel();resetView();
        return refresh(true,'Building 01 restored. Undo brings back your draft.');
      case 'copy':
        if(!s.columns){clip=copyRange(s);syncTools();status('Copied. Choose the first destination bay and paste.')}
        return;
      case 'paste':
        if(clip && !s.columns)edit(d=>putRange(d,clip,d.side,d.start));
        return;
      case 'select':case 'paint':case 'erase':case 'move':
        if(action==='move' && mode()==='model')switchView(tiny()?'plan':'split');
        tool=action;pan='';syncTools();return;
    }
  }
  studio.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.dataset.floor!==undefined) {
      changeLevel(Number(b.dataset.floor));
      if(studio.dataset.panel==='floors')panel();
    } else act(b.dataset.do);
  });
  studio.addEventListener('change',e=>{
    const el=e.target;
    if(el.type==='range'){finishSlide();return}
    if(el.type==='number'){
      const value=el.valueAsNumber, key=el.dataset.field;
      if(!Number.isFinite(value)){
        el.value=el.defaultValue;
        alertUser('Enter a valid number. The previous value is unchanged.');
        return;
      }
      if(value===Number(el.defaultValue))return;
      if((key==='x'||key==='z') && el.validity.valid && value<get().house[key]*2){
        el.value=el.defaultValue;
        trim={key,value};
        $('.confirm strong').textContent='Reduce '+(key==='x'?'width':'depth')+' to '+value+' m?';
        $('.confirm').hidden=false;
        button('trim').focus({preventScroll:true});
        return;
      }
      if(edit(s=>setNumber(s,key,value),'',true) && ['x','z'].includes(key))resetView();
      return;
    }
    switch(el.dataset.input) {
      case 'level':return changeLevel(+el.value);
      case 'side':return changeSide(+el.value);
      case 'brush':paint=el.value;status();return;
      case 'kind':return type(el.value);
      case 'rear':{
        const v=part(el.value);
        edit(s=>changePart(s,{...single(s),rear:v.kind,width:v.width,height:v.height,sill:v.sill,offset:0}),'',true);
        return;
      }
    }
  });
  studio.addEventListener('input',e=>{
    const el=e.target;
    if(el.type!=='range')return;
    const key=el.dataset.field;
    if(!slider)slider={origin:get(),key};
    try {log.edit(s=>setNumber(s,key,el.valueAsNumber),slider.origin)}
    catch(err){alertUser(err.message);return}
    const number=$('input[type=number][data-field="'+key+'"]');
    number.value=el.value;
    if(key==='posts')$('.spacing').textContent=((get().house.x*2-.4)/(el.valueAsNumber-1)).toFixed(2);
    adjustTracks();
    model.sync(get(),true);redraw();
  });
  studio.addEventListener('pointercancel',finishSlide);
  // Keep the plan focused for shortcuts without framing it during pointer edits.
  drawing.addEventListener('pointerdown',()=>drawing.classList.add('pointer-focus'));
  drawing.addEventListener('blur',()=>drawing.classList.remove('pointer-focus'));
  studio.addEventListener('focusout',e=>{if(e.target.type==='range')finishSlide()});
  studio.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      if(e.target.type==='number') {e.target.value=e.target.defaultValue;e.target.blur()}
      else escape();
      e.preventDefault();return;
    }
    if(e.target.matches('input,select')){
      if(e.key==='Enter' && e.target.type==='number'){e.preventDefault();e.target.blur()}
      return;
    }
    const cmd=e.metaKey||e.ctrlKey,key=e.key.toLowerCase();
    const shortcut=cmd?({c:'copy',v:'paste',z:e.shiftKey?'redo':'undo',y:'redo'})[key]:null;
    if(shortcut){e.preventDefault();act(shortcut);return}
    if(cmd || e.altKey)return;
    if(e.target===drawing||e.target===canvas){
      const plan=e.target===drawing,s=get();
      const step={arrowleft:-1,arrowright:1,arrowdown:-1,arrowup:1}[key];
      if(step) {
        if(plan){
          drawing.classList.remove('pointer-focus');
          const i=clamp(step>0?s.end:s.start-1,0,active(s).length-1);
          choose(s,s.level,s.side,i,e.shiftKey?(step>0?s.start:s.end-1):i);
          refresh(false);
        } else {
          if(['arrowleft','arrowright'].includes(key))model.view.yaw+=step*.16;
          else model.view.pitch=clamp(model.view.pitch+step*.1,.05,1.48);
          redraw();
        }
      } else if(key==='enter'&&plan) {
        if(tool==='paint'||tool==='erase')edit(d=>replace(d,tool==='erase'?'gap':paint));
        else if(narrow())panel('props');else $('[data-input=kind]')?.focus();
      } else if(key==='+'||key==='='||key==='-')zoom(plan?'plan':'model',key==='-' ? .8 : 1.25);
      else if(key==='delete'||key==='backspace'){
        if(s.columns)act('no-posts');else edit(d=>replace(d,'gap'));
      }
      else return;
      e.preventDefault();
    }
  });

  function stroke(e) {
    const g=gesture;
    if(!g?.hit || g.hit.columns)return;
    const hit=planView.pick(e.clientX,e.clientY,g.hit.side);
    const s=get(), first=g.hit.i, last=hit.i;
    if(tool==='move') {
      ghost={side:hit.side,start:last,end:last+s.end-s.start};
      ghost.invalid=ghost.end>s.house.levels[s.level].rows[hit.side].length;
    } else ghost={side:hit.side,start:Math.min(first,last),end:Math.max(first,last)+1};
    if(tool==='paint' || tool==='erase'){
      const d=structuredClone(s);
      choose(d,s.level,ghost.side,ghost.start,ghost.end-1,false);
      replace(d,tool==='paint'?paint:'gap');
      try{validate(d)}catch{ghost.invalid=true}
    }
    status('Facade '+faceName(ghost.side)+' · '+(ghost.end-ghost.start)*2+' m · '+(ghost.invalid?'Check the corner':tool==='paint'?labels[paint]:tool==='erase'?'Erase':'Selection'));
    draw();
  }
  function pointerSetup(el,name) {
    const isPlan=name==='plan';
    const view=isPlan?planView.view:model.view;
    const pointers=new Map();
    const distance=()=>{
      const [a,b]=pointers.values();
      return Math.max(1,Math.hypot(b.x-a.x,b.y-a.y));
    };
    el.oncontextmenu=e=>e.preventDefault();
    el.addEventListener('wheel',e=>{
      if(!dialog.open || e.ctrlKey || e.metaKey)return;
      e.preventDefault();
      zoom(name,Math.exp(clamp(-e.deltaY*.0015,-.25,.25)));
    },{passive:false});
    el.onpointerdown=e=>{
      if(e.button>2 || (gesture && gesture.owner!==el))return;
      const side=e.target.closest('[data-side]')?.dataset.side;
      if(side!==undefined){changeSide(+side);return}
      el.focus({preventScroll:true});
      el.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(pointers.size>1) {
        ghost=null;
        gesture={owner:el,kind:'pinch',dist:distance(),zoom:view.zoom};
        draw();return;
      }
      const hit=isPlan?planView.pick(e.clientX,e.clientY):null;
      const kind=e.button || pan===name || (isPlan&&!hit)?'pan':isPlan?'edit':'orbit';
      gesture={owner:el,kind,hit,x:e.clientX,y:e.clientY,base:{...view},drag:false};
      if(kind==='edit')stroke(e);
    };
    el.onpointermove=e=>{
      const g=gesture;
      if(!g || g.owner!==el || !pointers.has(e.pointerId))return;
      pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(g.kind==='pinch') {
        if(pointers.size===2)view.zoom=clamp(g.zoom*distance()/g.dist,.45,8);
        redraw();return;
      }
      const dx=e.clientX-g.x,dy=e.clientY-g.y;
      if(Math.hypot(dx,dy)>4)g.drag=true;
      if(!g.drag)return;
      if(g.kind==='edit'){stroke(e);return}
      if(g.kind==='pan'){
        view.panX=g.base.panX+dx/el.clientWidth;
        view.panY=g.base.panY+dy/el.clientHeight;
      } else {
        view.yaw=g.base.yaw-dx*.009;
        view.pitch=clamp(g.base.pitch+dy*.007,.045,1.48);
      }
      redraw();
    };
    function finish(e,cancel) {
      if(!pointers.delete(e.pointerId))return;
      const g=gesture;
      if(!g || g.owner!==el || pointers.size)return;
      const draft=ghost;
      gesture=null;ghost=null;
      draw();status();
      if(cancel || g.kind==='pinch' || g.kind==='pan')return;
      const s=get();
      if(g.kind==='orbit'){
        if(g.drag)return;
        const hit=model.pick(e.clientX,e.clientY);
        if(!hit)return;
        const extend=e.shiftKey&&s.level===hit.index&&s.side===hit.side;
        choose(s,hit.index,hit.side,extend?Math.min(hit.start,s.start):hit.start,extend?Math.max(s.end,hit.end)-1:hit.end-1);
        s.columns=!!hit.columns;
        if(model.view.target)model.centreOnSelection();
        refresh(false);return;
      }
      if(g.hit.columns) {
        if(tool==='erase') {act('no-posts');return}
        choose(s,s.level,0,0);s.columns=true;tool='select';refresh(false);
        if(narrow())panel('props');
        return;
      }
      if(!draft)return;
      const {side,start,end}=draft;
      if(tool==='move') {
        const items=copyRange(s);
        if(edit(d=>putRange(d,items,side,start,true))) {tool='select';syncTools()}
      } else if(tool==='select') {
        const extend=e.shiftKey && side===s.side && !s.columns;
        choose(s,s.level,side,extend?Math.min(s.start,start):start,extend?Math.max(s.end,end)-1:end-1);
        if(Math.cos(model.view.yaw-side*Math.PI/2)<.25)model.reset(side);
        if(model.view.target)model.centreOnSelection();
        refresh(false);
      } else {
        const kind=tool==='paint'?paint:'gap';
        if(edit(d=>{choose(d,d.level,side,start,end-1,false);replace(d,kind)})) {
          if(Math.cos(model.view.yaw-side*Math.PI/2)<.25)model.reset(side);
        }
      }
    }
    el.onpointerup=e=>finish(e,false);
    el.onpointercancel=el.onlostpointercapture=e=>finish(e,true);
  }
  pointerSetup(canvas,'model');
  pointerSetup(drawing,'plan');

  const resize=new ResizeObserver(()=>{
    if(tiny()&&mode()==='split') {previousView='split';switchView('model')}
    else if(!tiny()&&previousView) {switchView(previousView);previousView=''}
    if(studio.clientWidth>1080 || (!narrow()&&studio.dataset.panel==='props'))studio.dataset.panel='';
    redraw();
  });
  for(const el of [studio,drawing,canvas])resize.observe(el);
  const visibility=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible)redraw();
  });
  visibility.observe(studio);
  document.addEventListener('visibilitychange',redraw);
  function revealEvidence() {
    if(dialog.open)collapse();
    host.hidden=true;
    slot.querySelector('.demo-caption').hidden=true;
    details.open=true;
    slot.querySelector('[data-fallback]').hidden=false;
  }
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();
    lost=true;
    revealEvidence();
  });
  canvas.addEventListener('webglcontextrestored',()=>{
    try{
      const view={...model.view};
      model=scene(canvas);
      Object.assign(model.view,view);
      lost=false;
      slot.querySelector('[data-fallback]').hidden=true;
      host.hidden=false;details.open=false;
      slot.querySelector('.demo-caption').hidden=false;
      refresh(true,'3D preview restored. Your draft is intact.');
    }catch{revealEvidence()}
  });
  refresh();
}
