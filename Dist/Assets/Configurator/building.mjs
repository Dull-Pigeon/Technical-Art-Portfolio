// A row is a strip of two-metre tiles. Adjacent tiles sharing an object
// form a single room. The sketch lives in memory for the life of the page.
export const bay = 2, storey = 3.4, limit = 12;
export const labels = {
  wall: 'Solid Wall', window: 'Window', tall: 'Full-Height Window',
  balcony: 'Balcony', arcade: 'Arcade', corner: 'Corner', gap: 'Empty'
};
export const pad = n => String(n).padStart(2, '0');
export const clamp = (n,a,b) => Math.max(a,Math.min(b,n));
export const faceName = side => 'ABCD'[side];

export function part(kind) {
  const rear = kind==='balcony' ? 'tall' : kind==='arcade' ? 'window' : kind;
  return {kind, rear, inset:kind==='arcade'?100:60, floor:0, ceiling:0,
    width:160, height:rear==='tall'?230:150, sill:rear==='tall'?0:90, offset:0};
}

export function runs(row) {
  const result=[];
  for(let i=0;i<row.length;) {
    const unit=row[i], start=i;
    while(row[i]===unit) i++;
    result.push({unit,start,end:i});
  }
  return result;
}
export const rangeAt = (row,i) => runs(row).find(r=>r.start<=i && i<r.end);
export const active = s => s.house.levels[s.level].rows[s.side];
export const selected = s => runs(active(s)).filter(r=>r.end>s.start && r.start<s.end);
export const single = s => {
  const r=rangeAt(active(s),s.start);
  return r && r.start===s.start && r.end===s.end ? r.unit : null;
};
export const nextFace = d => (d+1)%4;
export function turn(s) {
  const u=single(s);
  if(u?.kind!=='corner')return null;
  const d=nextFace(s.side);
  return {side:d,start:0,end:1};
}
export function canTurn(s) {
  return !s.columns && s.end===active(s).length && s.end-s.start===1 &&
    !(s.house.levels[s.level].street && (s.side===0 || s.side===3));
}
export function choose(s,level,side,i,last=i,whole=true) {
  const row=s.house.levels[level].rows[side];
  let start=clamp(Math.min(i,last),0,row.length-1), end=clamp(Math.max(i,last),0,row.length-1)+1;
  if(whole) {
    start=rangeAt(row,start).start;
    end=rangeAt(row,end-1).end;
  }
  Object.assign(s,{level,side,start,end,columns:false});
  if(start===0 && end===1 && row[0].kind==='corner') {
    const prev=(side+3)%4, n=s.house.levels[level].rows[prev].length;
    Object.assign(s,{side:prev,start:n-1,end:n});
  }
}
export function footprints(house,level) {
  const x=house.x, z=house.z, shift=level.street?1:0;
  // Start corner, horizontal direction, outward normal and number of bays.
  return [
    [-x,z-2*shift, 1,0, 0,1,x],
    [x,z-2*shift, 0,-1, 1,0,z-shift],
    [x,-z, -1,0, 0,-1,x],
    [-x,-z, 0,1, -1,0,z-shift]
  ];
}
export function point(edge,along,out=0) {
  return [edge[0]+edge[2]*along+edge[4]*out,edge[1]+edge[3]*along+edge[5]*out];
}

export function levelOf(x,z,street=false) {
  const rows=[x,z-Number(street),x,z-Number(street)].map((count,side)=>
    Array.from({length:count},(_,i)=>part(side%2 && i!==Math.floor(count/2)?'wall':'window')));
  return {rows,street,posts:street?5:0};
}

export function startStudy() {
  const levels=Array.from({length:6},(_,i)=>{
    const level=levelOf(12,6,!i), row=level.rows[0];
    if(i===0) {
      let from=0;
      for(const n of [2,1,3,1,3,1,1]) {
        const shop=part('arcade');
        if(n===1 && from<11) Object.assign(shop,{rear:'tall',height:230,sill:0});
        row.fill(shop,from,from+n);
        from+=n;
      }
    } else {
      for(const start of [1,4,7,9]) {
        if(i===2 && start===4) continue;
        row.fill({...part('balcony'),inset:150},start,start+2);
      }
      level.rows[2].forEach((u,j,a)=>{if(j%4===2) a[j]=part('wall')});
    }
    return level;
  });
  return {house:{x:12,z:6,levels},level:2,side:0,start:4,end:6,columns:false};
}

// The two sets of perpendicular walls share a 20 cm corner pier. An end
// recess needs a closed neighbour, otherwise the side opening would collide.
export function validate(s) {
  const {levels,x,z}=s.house;
  if(!Number.isInteger(x)||!Number.isInteger(z)||x<6||x>16||z<4||z>10)
    throw Error('Use 6–16 bays across and 4–10 bays deep.');
  if(levels.length<1 || levels.length>limit) throw Error('Keep 1–12 floors.');
  levels.forEach((level,f)=>{
    const edges=footprints(s.house,level);
    level.rows.forEach((row,d)=>{
      const at='Floor '+pad(f+1)+' · '+faceName(d);
      if(row.length!==edges[d][6]) throw Error(at+' has no room for that span.');
      for(const {unit:u,start,end} of runs(row)) {
        if(!Object.hasOwn(labels,u.kind)) throw Error('Choose a unit type.');
        if(u.kind==='corner' && !(start===0 && level.rows[(d+3)%4].at(-1)===u ||
            end===row.length && level.rows[nextFace(d)][0]===u))
          throw Error('A corner needs one bay on each adjoining face.');
        if(u.width/2+Math.abs(u.offset)>80 && (start===0||end===row.length))
          throw Error('Centre the opening before moving it to an end bay.');
        if(u.kind==='arcade' && !(level.street && d===0))
          throw Error('Arcades belong on the recessed street frontage.');
        if(u.kind==='balcony' && level.street && d===0)
          throw Error('Keep the covered walkway clear. Choose a different facade.');
        if(u.kind==='balcony'||u.kind==='arcade') {
          for(const [edge,other,index] of [[start===0,(d+3)%4,-1],[end===row.length,(d+1)%4,0]]) {
            if(edge && level.rows[other].at(index).kind!=='wall')
              throw Error(at+' needs a solid return on '+faceName(other)+' at this corner.');
          }
        }
      }
    });
  });
  if(s.start<0||s.end>active(s).length||s.end<=s.start) throw Error('Selection outside this facade.');
}

function disconnect(level,unit,erase=false) {
  if(unit.kind!=='corner')return;
  for(const row of level.rows)for(const i of [0,row.length-1]) {
    if(row[i]===unit)row[i]=erase?part('gap'):{...unit,kind:unit.rear};
  }
}

export function changePart(s,next) {
  const other=turn(s);
  active(s).fill(next,s.start,s.end);
  if(other)s.house.levels[s.level].rows[other.side][0]=next;
}

export function replace(s,kind) {
  const row=active(s);
  const level=s.house.levels[s.level];
  if(kind==='corner') {
    if(!canTurn(s))throw Error('Select one bay at the end of the facade.');
    const next=level.rows[nextFace(s.side)];
    if(next[0]===next[1]||!['window','tall','wall','gap'].includes(next[0].kind))
      throw Error('Clear the first bay of the next facade before turning.');
    row[s.start]=next[0]={...part('window'),kind:'corner'};
    return;
  }
  for(const unit of row.slice(s.start,s.end))disconnect(level,unit,kind==='gap');
  if(kind==='gap') {
    for(let i=s.start;i<s.end;i++) row[i]=part('gap');
  } else row.fill(part(kind),s.start,s.end);
  s.columns=false;
}

export function resizeUnit(s,n) {
  const row=active(s), u=single(s);
  if(!u || n<1 || s.start+n>row.length) throw Error('Span reaches past the corner.');
  if(row.slice(s.end,s.start+n).some(t=>t.kind!=='gap'))
    throw Error('Occupied bays. Erase them first or paint across the whole range.');
  for(let i=s.start+n;i<s.end;i++) row[i]=part('gap');
  s.end=s.start+n;
  row.fill(u,s.start,s.end);
}
export function copyRange(s) {
  const items=structuredClone(active(s).slice(s.start,s.end));
  // A straight copy carries the opening on this face only.
  for(const u of items)if(u.kind==='corner')u.kind=u.rear;
  return items;
}
export function putRange(s,items,side,index,move=false) {
  const target=s.house.levels[s.level].rows[side];
  if(index<0||index+items.length>target.length) throw Error('This run would cross the corner.');
  if(move) {
    if(selected(s).some(r=>r.unit.kind==='corner'))throw Error('Change the corner to a straight unit before moving it.');
    replace(s,'gap');
  }
  for(const u of target.slice(index,index+items.length))disconnect(s.house.levels[s.level],u);
  target.splice(index,items.length,...structuredClone(items));
  choose(s,s.level,side,index,index+items.length-1,false);
}

export function resizeHouse(s,axis,n,trim=false) {
  const h=s.house;
  h[axis]=n;
  for(const floor of h.levels) {
    const edges=footprints(h,floor);
    floor.rows.forEach((row,d)=>{
      const count=edges[d][6];
      if(d%2!==(axis==='x'?0:1)) return;
      if(count<row.length && !trim && row.slice(count).some(t=>t.kind!=='gap'))
        throw Error('Shortening this building will trim occupied bays.');
      if(count!==row.length)disconnect(floor,row.at(-1));
      row.length=Math.min(row.length,count);
      while(row.length<count) row.push(part('wall'));
      if(trim) {
        const next=floor.rows[nextFace(d)][0];
        if(['arcade','balcony'].includes(next.kind) ||
          (row.at(-1).kind==='balcony' && next.kind!=='wall'))row[count-1]=part('wall');
        const u=row[count-1];
        if(u.width/2+Math.abs(u.offset)>80)row[count-1]={...u,offset:0};
      }
    });
    floor.posts=Math.min(floor.posts,h.x+1);
  }
  choose(s,s.level,s.side,s.start);
}
export function floors(s,action) {
  const all=s.house.levels, f=s.level;
  let next=f;
  if(action==='add'||action==='duplicate') {
    all.splice(f+1,0,action==='add'?levelOf(s.house.x,s.house.z):structuredClone(all[f]));
    next++;
  } else if(action==='remove') {
    if(all.length===1) throw Error('Keep at least one floor.');
    all.splice(f,1);
    next=Math.min(f,all.length-1);
  } else {
    next+=action==='up'?1:-1;
    if(!all[next]) throw Error('End of the floor stack.');
    [all[f],all[next]]=[all[next],all[f]];
  }
  choose(s,next,s.side,s.start);
}

export function limits(s,u,key) {
  const x=(s.start===0 || s.end===active(s).length?80:90)-u.width/2;
  return {
    span:[1,active(s).length-s.start,1], inset:[20,180,5],
    floor:[0,120,5], ceiling:[0,120,5], width:[50,160,5],
    height:[50,Math.min(280,300-u.sill),5], sill:[0,Math.min(160,300-u.height),5],
    offset:[-x,x,2.5], posts:[2,Math.min(9,s.house.x+1),1]
  }[key];
}

export function setNumber(s,key,n,trim=false) {
  if(!Number.isFinite(n)) throw Error('Enter a number.');
  if(key==='x'||key==='z') {
    if(n%2 || n< (key==='x'?12:8) || n>(key==='x'?32:20)) throw Error('Use a 2 m increment inside the marked range.');
    return resizeHouse(s,key,n/2,trim);
  }
  const unit=single(s)||part('wall');
  const [min,max,step]=limits(s,unit,key);
  if(n<min || n>max || Math.abs((n-min)/step-Math.round((n-min)/step))>1e-6)
    throw Error('Use '+min+' to '+max+' in steps of '+step+'.');
  if(key==='span') return resizeUnit(s,n);
  if(key==='posts') { s.house.levels[s.level].posts=n; return; }
  const next={...unit,[key]:n};
  if(key==='width') {
    const [low,high]=limits(s,next,'offset');
    next.offset=clamp(unit.offset,low,high);
  }
  changePart(s,next);
}

export class Journal {
  constructor() {
    this.now=startStudy();
    this.past=[];
    this.future=[];
  }
  // A gesture is previewed from one immutable starting point on every input.
  edit(change,origin=this.now) {
    const next=structuredClone(origin);
    change(next);
    validate(next);
    this.now=next;
  }
  commit(origin) {
    if(this.now===origin) return;
    this.past.push(origin);
    if(this.past.length>60) this.past.shift();
    this.future.length=0;
  }
  travel(redo) {
    const source=redo?this.future:this.past;
    if(!source.length) return;
    (redo?this.past:this.future).push(this.now);
    this.now=source.pop();
  }
}
