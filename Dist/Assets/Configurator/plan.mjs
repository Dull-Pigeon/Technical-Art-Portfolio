import {footprints,point,runs,clamp,faceName,turn} from './building.mjs';

const tone={window:'#527ca4',tall:'#476587',wall:'#40576c',arcade:'#705994',balcony:'#247d81',gap:'#afc2d0',corner:'#8a622d'};
const rect=(x,y,w,h,fill,stroke='none',sw=.05)=>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;

export function miniature(house,index) {
  const level=house.levels[index],edges=footprints(house,level);
  let svg=rect(-house.x,-house.z,house.x*2,house.z*2,'#fff','#afc2d0',.22);
  edges.forEach(([x,z,dx,dz,nx,nz],side)=>{
    svg+=`<g transform="matrix(${dx} ${dz} ${nx} ${nz} ${x} ${z})">`;
    for(const {unit,start,end} of runs(level.rows[side])){
      svg+=rect(start*2+.1,-1.6,(end-start)*2-.2,1.6,tone[unit.kind]);
    }
    svg+='</g>';
  });
  if(level.street) for(let i=0;i<level.posts;i++)
    svg+=rect(-house.x+(house.x*2-.85)*i/(level.posts-1),house.z-.85,.85,.85,'#40576c');
  return `<svg aria-hidden="true" viewBox="${-house.x-.35} ${-house.z-.35} ${house.x*2+.7} ${house.z*2+.7}">${svg}</svg>`;
}

export function plan(canvas) {
  const view={zoom:1,panX:0,panY:0};
  let toWorld, edges, level, house, pixels;
  function reset() {Object.assign(view,{zoom:1,panX:0,panY:0})}
  function draw(s,ghost) {
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    house=s.house;
    level=house.levels[s.level];
    edges=footprints(house,level);
    const X=house.x,Z=house.z;
    const p=pixels=Math.min((w-66)/(X*2),(h-88)/(Z*2))*view.zoom;
    if(p<=0)return;
    const cx=(.5+view.panX)*w,cy=(.5+view.panY)*h;
    toWorld=(x,y)=>[(x-cx)/p,(y-cy)/p];
    const font=clamp(1.1*p,10,13);
    const line=(a,b,c,d,color='#70899f',dash='')=>
      `<path d="M${a} ${b} L${c} ${d}" stroke="${color}" stroke-width="1" stroke-dasharray="${dash}"/>`;
    const text=(x,y,content,size=font,fill='#40576c',weight=600)=>
      `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${weight}" text-anchor="middle" dominant-baseline="central">${content}</text>`;
    const defs=`<defs>
      <pattern id="hatch" patternUnits="userSpaceOnUse" width="${7/p}" height="${7/p}" patternTransform="rotate(42)">
        <path d="M0 0V${7/p}" stroke="#75afe3" stroke-width="${3/p}"/>
      </pattern></defs>`;
    let svg=rect(-X,-Z,X*2,Z*2,'#fbfdff','#89a1b6',1/p);
    let labels='', layer='';
    const zFront=Z-(level.street?2:0);
    for(let x=-X+2;x<X;x+=2)svg+=`<path d="M${x} ${-Z}V${Z}" stroke="#e1eaf1" stroke-width="${.75/p}"/>`;
    for(let z=-Z+2;z<Z;z+=2)svg+=`<path d="M${-X} ${z}H${X}" stroke="#e1eaf1" stroke-width="${.75/p}"/>`;
    edges.forEach((edge,side)=>{
      const [x,z,dx,dz,nx,nz,count]=edge;
      const transform=`<g transform="matrix(${dx} ${dz} ${nx} ${nz} ${x} ${z})">`;
      svg+=transform;
      const other=turn(s),mark=side===s.side&&!s.columns;
      const inset=side%2===0?0:Math.min(1.2,2/count*3);
      for(const {unit:u,start,end} of runs(level.rows[side])) {
        const ink=tone[u.kind],recess=u.kind==='arcade'||u.kind==='balcony';
        const back=recess?u.inset/100:0;
        const a=start*2, span=(end-start)*2;
        const l=a+(start===0?inset:0);
        const r=a+span-(end===count?inset:0);
        const focus=mark && s.start<end && s.end>start;
        if(u.kind==='gap') {
          svg+=rect(l,-2,r-l,2,'#fff','#abbfce',1/p);
        } else {
          svg+=rect(l,-2,r-l,2,(recess?'#d5ecee':u.kind==='wall'?'#d5dfe8':'#dce9f7'),'#90a8bc',.8/p);
          if(u.kind==='balcony') {
            svg+=rect(l,-back,r-l,back+u.floor/100,'#eff9fb',ink,1/p);
            svg+=rect(l,-back,.11,back,ink)+rect(r-.11,-back,.11,back,ink);
            if(u.ceiling) svg+=`<path d="M${l} 0v${u.ceiling/100}H${r}V0" fill="none" stroke="#526a7e" stroke-width="${1.3/p}" stroke-dasharray="${3/p} ${2/p}"/>`;
          }
          svg+=rect(l,-back-.23,r-l,.23,ink);
          if(u.rear!=='wall') for(let i=start;i<end;i++) {
            const x=i*2+1+u.offset/100-u.width/200;
            svg+=rect(x,-back-.18,u.width/100,.13,'#fff',ink,.5/p);
            if(u.rear==='tall')svg+=rect(x,-back-.055,u.width/100,.055,ink);
          }
        }
        for(let j=start+1;j<end;j++)
          svg+=`<path d="M${2*j} -2V0" stroke="#6f97b3" stroke-width="${.8/p}" stroke-dasharray="${2/p} ${3/p}"/>`;
        if((end-start>1 || p>=19) && p>7 && r-l>1.3) {
          const xy=point(edge,(l+r)/2,-1);
          const px=cx+xy[0]*p,py=cy+xy[1]*p;
          labels+=`<circle cx="${px}" cy="${py}" r="${Math.min(9,p*.77)}" fill="white" stroke="${focus?'#226bb8':ink}"/>`+
            text(px,py,end-start,Math.min(font,11),focus?'#164f86':ink);
        }
      }
      svg+='</g>';
      if(mark) layer+=transform+rect(s.start*2,-2,(s.end-s.start)*2,2,'#499dec36')
        +rect(s.start*2,-2,(s.end-s.start)*2,2,'url(#hatch)','#1769b2',2/p)+'</g>';
      if(side===other?.side)layer+=transform+rect(0,-2,2,2,'url(#hatch)','#1769b2',2/p)+'</g>';
      if(ghost?.side===side) layer+=transform+rect(ghost.start*2,-2,(ghost.end-ghost.start)*2,2,
        ghost.invalid?'#b42e4540':'#226bb84a',ghost.invalid?'#b42e45':'#104e90',2.5/p)+'</g>';
      const [ax,az]=point(edge,count,(19/p)+(side===0&&level.street?2:0));
      const px=cx+ax*p,py=cy+az*p;
      const hot=s.side===side;
      labels+=`<g data-side="${side}" style="cursor:pointer"><circle cx="${px}" cy="${py}" r="11.5" fill="${hot?'#226bb8':'#fff'}" stroke="${hot?'#226bb8':'#90a8bc'}"/>`+
        text(px,py,faceName(side),12,hot?'#fff':'#40576c')+'</g>';
      const tail=14,tip=24;
      const arrow=(t,off)=>[px+t*dx+off*nx,py+t*dz+off*nz];
      labels+=line(...arrow(tail,0),...arrow(tip,0))+line(...arrow(tip-3,3),...arrow(tip,0))+line(...arrow(tip-3,-3),...arrow(tip,0));
    });
    if(level.street)for(let i=0;i<level.posts;i++){
      const x=-X+.2+(2*X-.4)*i/(level.posts-1),k=Math.max(.4,6/p);
      svg+=rect(x-k/2,Z-.2-k/2,k,k,s.columns?'#226bb8':'#344f67',s.columns?'#63b8e3':'#fff',1/p);
    }
    const mid=cy+p*(zFront-Z)/2;
    if(p*(2*Z-4-(level.street?2:0))>20 && (X*2-4)*p>83) {
      const value=X*2+' × '+(zFront+Z)+' m';
      labels+=rect(cx-42,mid-10,84,20,'#fbfdff')+text(cx,mid,value,12);
    }
    if(p*2>=15)for(let i=0;i<house.x;i++){
      const x=cx+(-X+2*i+1)*p,y=cy+Z*p+40;
      const on=s.side===0 && s.start<=i && s.end>i;
      labels+=text(x,y,i+1,11,on?'#165ba0':'#40576c',on?700:400);
    }
    canvas.setAttribute('viewBox','0 0 '+w+' '+h);
    canvas.innerHTML=defs+`<g transform="translate(${cx} ${cy}) scale(${p})">${svg}${layer}</g>`+labels;
  }
  function pick(clientX,clientY,stick=null) {
    if(!toWorld)return;
    const rect=canvas.getBoundingClientRect();
    const [x,z]=toWorld(clientX-rect.left,clientY-rect.top);
    if(level.street && stick===null) {
      for(let i=0;i<level.posts;i++){
        const px=-house.x+.2+(2*house.x-.4)*i/(level.posts-1);
        if(Math.hypot(x-px,z-house.z+.2)<Math.max(.4,7/pixels))return {columns:true,side:0};
      }
    }
    const hits=[];
    edges.forEach(([a,b,ux,uz,nx,nz,count],side)=>{
      if(stick!==null && side!==stick)return;
      const t=(x-a)*ux+(z-b)*uz, depth=-((x-a)*nx+(z-b)*nz);
      const i=clamp(Math.floor(t/2),0,count-1);
      if(stick===side || (t>=0&&t<=count*2&&depth>=-Math.max(.25,level.rows[side][i].floor/100)&&depth<=2.2))
        hits.push({side,i,d:Math.abs(depth)});
    });
    return hits.sort((a,b)=>a.d-b.d || a.side%2-b.side%2)[0];
  }
  return {draw,view,reset,pick};
}
