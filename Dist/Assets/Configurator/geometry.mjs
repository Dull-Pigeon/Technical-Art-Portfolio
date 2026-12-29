import {bay, storey, footprints, point, runs, turn} from './building.mjs';

// Each piece is a closed axis-aligned solid in metres. The plan uses the
// same four edge frames. A wall is built around its opening, never behind it.
export function buildLevel(house,index) {
  const level=house.levels[index], base=index*storey;
  const boxes=[];
  const halfX=house.x, halfZ=house.z;
  let tag={index,deck:true};
  function solid(x0,x1,y0,y1,z0,z1,material) {
    if(x1-x0<1e-5 || y1-y0<1e-5 || z1-z0<1e-5) return;
    boxes.push({lo:[x0,base+y0,z0],hi:[x1,base+y1,z1],material,tag});
  }
  solid(-halfX,halfX,0,.1,-halfZ,halfZ,'slab');
  solid(-halfX,halfX,3.3,3.4,-halfZ,halfZ,'slab');
  if(level.street) {
    tag={index,side:0,start:0,end:house.x,columns:true};
    for(let i=0;i<level.posts;i++) {
      const x=-halfX+.2+(2*halfX-.4)*i/(level.posts-1);
      solid(x-.2,x+.2,.1,3.3,halfZ-.4,halfZ,'wall');
    }
  }
  footprints(house,level).forEach((edge,side)=>{
    const row=level.rows[side], length=row.length*bay;
    function box(left,right,bottom,top,back,front,kind) {
      const a=point(edge,left,back), b=point(edge,right,front);
      solid(Math.min(a[0],b[0]),Math.max(a[0],b[0]),bottom,top,
            Math.min(a[1],b[1]),Math.max(a[1],b[1]),kind);
    }
    // The end pier is shared by both faces. It stays in place during edits.
    tag=row[0].kind==='corner'?{index,side,start:0,end:1}:null;
    box(0,.2,.1,3.3,-.2,0,'wall');
    function panel(left,right,centre,face,u) {
      const wall=(l,r,b,t)=>box(l,r,b,t,face-.2,face,'wall');
      if(u.rear==='wall') return wall(left,right,.1,3.3);
      const x=centre+u.offset/100, l=x-u.width/200, r=x+u.width/200;
      const b=.1+u.sill/100, t=b+u.height/100;
      wall(left,l,.1,3.3);
      wall(r,right,.1,3.3);
      wall(l,r,.1,b);
      wall(l,r,t,3.3);
      const rim=(a,c,y,z)=>box(a,c,y,z,face-.145,face-.055,'frame');
      const k=.055;
      rim(l,l+k,b,t);
      rim(r-k,r,b,t);
      rim(l+k,r-k,b,b+k);
      rim(l+k,r-k,t-k,t);
      box(l+k,r-k,b+k,t-k,face-.105,face-.082,'glass');
    }
    for(const {unit:u,start,end} of runs(row)) {
      tag={index,side,start,end};
      if(u.kind==='gap') continue;
      const balcony=u.kind==='balcony', arcade=u.kind==='arcade';
      const back=balcony||arcade ? -u.inset/100 : 0;
      const l=bay*start, r=bay*end;
      for(let j=start;j<end;j++) {
        panel(Math.max(.2,j*bay),Math.min(length-.2,(j+1)*bay),j*bay+1,back,u);
      }
      if(arcade) {
        // Close just the change of depth on the more recessed side.
        for(const [other,x] of [[row[start-1],l],[row[end],r-.1]]) {
          if(!other) continue;
          const z=other.kind==='arcade'?-other.inset/100:0;
          if(z>back) box(x,x+.1,.1,3.3,back,z,'return');
        }
      }
      if(!balcony) continue;
      if(l>0) box(l,l+.1,.1,3.3,back,0,'return');
      if(r<length) box(r-.1,r,.1,3.3,back,0,'return');
      const ext=u.floor/100;
      box(l,r,0,.1,0,ext,'slab');
      box(l,r,3.3,3.4,0,u.ceiling/100,'slab');
      // A continuous cap and a pair of short returns share their end posts.
      const left=l+(l===0 ? .2 : .1),right=r-(r===length ? .2 : .1),z=ext-.045;
      const a=left+.025, b=right-.025;
      box(left,right,1.109,1.16,z-.028,z+.028,'rail');
      box(left,right,.18,.21,z-.016,z+.016,'rail');
      const count=(end-start)*14;
      for(let q=0;q<=count;q++) {
        const x=a+(b-a)*q/count, post=q%7===0, w=post ? .022 : .011;
        if(post) box(x-w,x+w,.1,.18,z-w,z+w,'rail');
        box(x-w,x+w,.21,1.109,z-w,z+w,'rail');
      }
      if(ext>0) for(const x of [a,b]) {
        // Reach the outer face of the end wall, including a very short return.
        box(x-.025,x+.025,1.109,1.16,-.025,z-.028,'rail');
        box(x-.016,x+.016,.18,.21,-.025,z-.016,'rail');
        const count=Math.ceil(ext/.15);
        for(let j=0;j<count;j++) {
          const p=-.02+(z+.02)*j/count;
          if(p>z-.05) continue;
          const t=j===0 ? .02 : .011;
          if(!j) box(x-t,x+t,.1,.18,p-t,p+t,'rail');
          box(x-t,x+t,.21,1.109,p-t,p+t,'rail');
        }
      }
    }
  });
  return boxes;
}

export function highlighted(tag,s) {
  if(tag && tag.index===s.level && tag.side!==s.side && tag.start===0 && turn(s)?.side===tag.side)return true;
  return !!tag && tag.index===s.level && tag.side===s.side &&
    (s.columns?!!tag.columns:!tag.columns && tag.end>s.start && tag.start<s.end);
}

export function trace(boxes,origin,ray) {
  let nearest=Infinity, hit=null;
  for(const box of boxes) {
    let a=0,b=nearest;
    for(let k=0;k<3 && a<=b;k++) {
      if(Math.abs(ray[k])<1e-8) {
        if(origin[k]<box.lo[k]||origin[k]>box.hi[k]) b=-1;
      } else {
        const near=(box.lo[k]-origin[k])/ray[k],far=(box.hi[k]-origin[k])/ray[k];
        a=Math.max(a,Math.min(near,far));
        b=Math.min(b,Math.max(near,far));
      }
    }
    if(a<=b && a<nearest) {nearest=a;hit=box.tag}
  }
  if(hit?.deck)return {...hit,contact:origin.map((n,i)=>n+nearest*ray[i])};
  return hit;
}
