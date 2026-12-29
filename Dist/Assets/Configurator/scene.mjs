import {buildLevel, highlighted, trace} from './geometry.mjs';
import {footprints, point, storey, clamp, turn, rangeAt} from './building.mjs';

const vertex = `#version 300 es
layout(location=0) in vec3 lo;
layout(location=1) in vec3 hi;
layout(location=2) in vec4 pigment;
uniform mat4 vp;
out vec3 world, normal, local;
// The material ID in surface.a must stay exact, even on clipped ground triangles.
flat out vec4 surface;
void main(){
  int face = gl_VertexID / 6;
  int i = face / 2;
  vec3 n = vec3(0), u = vec3(0);
  n[i] = face % 2 == 0 ? 1. : -1.;
  u[(i+1)%3] = 1.;
  vec3 v = cross(n,u);
  vec2 uv = vec2[6](vec2(-1,-1),vec2(1,-1),vec2(1,1),vec2(-1,-1),vec2(1,1),vec2(-1,1))[gl_VertexID%6];
  local = (n+uv.x*u+uv.y*v)*.5+.5;
  normal=n;
  world=mix(lo,hi,local);
  surface=pigment;
  gl_Position=vp*vec4(world,1);
}`;
const fragment=`#version 300 es
precision highp float;
precision highp sampler2DShadow;
uniform mat4 lightVP;
uniform vec3 sun;
uniform sampler2DShadow depthMap;
uniform vec2 footprint;
uniform float penumbra;
in vec3 world, normal, local;
flat in vec4 surface;
out vec4 color;

float lighting(float diffuse){
  if(diffuse<=0.)return 0.;
  vec3 p=(lightVP*vec4(world+normal*.028,1)).xyz*.5+.5;
  if(max(abs(p.x-.5),abs(p.y-.5))>.495)return 1.;
  p.z-=.00013;
  float value=0.;
  float radius=surface.a==2. ? 2.8:1.05;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)
    value+=texture(depthMap,p+vec3(vec2(i,j)*radius*penumbra,0.));
  return value/9.;
}
void main(){
  if(surface.a==3.){
    float t=abs(normal.x)>.5 ? local.z : local.x;
    float edge=min(min(t,1.-t)/max(fwidth(t),.0001), min(local.y,1.-local.y)/max(fwidth(local.y),.0001));
    color=vec4(surface.rgb,edge<1.8 ? .92 : .19);
    return;
  }
  float diffuse=max(dot(normal,sun),0.);
  float lit=lighting(diffuse);
  if(surface.a==2.){
    float d=length(max(abs(world.xz)-footprint,vec2(0)));
    float shade=(1.-lit)*.145*(1.-smoothstep(1.,20.,d))+.075*exp(-d*1.5);
    color=vec4(surface.rgb-shade,1.);
    return;
  }
  vec3 sky=vec3(.692,.731,.765)+normal.y*.113;
  vec3 result=surface.rgb*(sky+vec3(.382,.351,.31)*diffuse*lit);
  if(surface.a==1.) {
    float reflected=local.y*.18+.026*sin(world.x*.44+world.z*.32);
    result+=reflected*vec3(.62,.81,.92);
  }
  color=vec4(result,1.);
}`;
const palette={
  wall:[.986,.976,.946],return:[.925,.927,.91],slab:[.862,.89,.91],
  frame:[.185,.276,.355],glass:[.247,.384,.49],rail:[.144,.246,.342],
  ground:[.869,.915,.94],selection:[.075,.389,.795]
};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const add=(a,b,n)=>a.map((x,i)=>x+b[i]*n);
function camera(yaw,pitch,centre,width,height) {
  const s=Math.sin(yaw),c=Math.cos(yaw),v=Math.sin(pitch),w=Math.cos(pitch);
  const right=[c,0,-s], up=[-s*v,w,-c*v], front=[s*w,v,c*w];
  const sx=2/width,sy=2/height,sz=-1/140;
  const m=new Float32Array(16);
  for(let k=0;k<3;k++)m.set([sx*right[k],sy*up[k],sz*front[k],0],k*4);
  m.set([-sx*dot(right,centre),-sy*dot(up,centre),-sz*dot(front,centre),1],12);
  return {right,up,front,centre,m};
}
function program(gl,fs) {
  const p=gl.createProgram();
  for(const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fs]]) {
    const shader=gl.createShader(kind);
    gl.shaderSource(shader,src);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error('Shader unavailable');
    gl.attachShader(p,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw Error('Program unavailable');
  return p;
}

export function scene(canvas) {
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'low-power'});
  if(!gl) throw Error('WebGL 2 unavailable');
  const main=program(gl,fragment);
  const depth=program(gl,'#version 300 es\nprecision highp float; void main(){}');
  const unit=gl.createVertexArray(), buffer=gl.createBuffer();
  gl.bindVertexArray(unit);
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  for(let i=0;i<3;i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i,i===2?4:3,gl.FLOAT,false,40,i*12);
    gl.vertexAttribDivisor(i,1);
  }
  const size=Math.min(2048,gl.getParameter(gl.MAX_TEXTURE_SIZE));
  const map=gl.createTexture(), fb=gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D,map);
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,size,size);
  for(const [key,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],
      [gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]]) {
    gl.texParameteri(gl.TEXTURE_2D,key,v);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,map,0);
  gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) throw Error('Depth buffer unavailable');
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.enable(gl.CULL_FACE);
  gl.enable(gl.DEPTH_TEST);
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(...palette.ground,1);
  const uniform=name=>gl.getUniformLocation(main,name);
  const loc=Object.fromEntries(['vp','lightVP','sun','penumbra','footprint'].map(name=>[name,uniform(name)]));
  const shadowVP=gl.getUniformLocation(depth,'vp');
  const view={};
  let state, frame, scale, boxes=[], cache=[], data=new Float32Array(0);
  let shadowDirty=true, colorsDirty=true, count=0, over=0;
  function reset(angle=0) {
    Object.assign(view,{yaw:angle*Math.PI/2+.47,pitch:.32,zoom:1,panX:0,panY:0,target:null});
  }
  reset();
  function centreOnSelection() {
    const edge=footprints(state.house,state.house.levels[state.level])[state.side];
    const [x,z]=point(edge,state.start+state.end,-.4);
    reset(state.side);
    view.target=[x,(state.level+.5)*storey,z];
    view.zoom=clamp(Math.min(state.house.x*2,storey*state.house.levels.length)/
      Math.max(6,(state.end-state.start)*2+3),1.55,4);
  }
  function sync(s,geometryChanged) {
    const h=s.house;
    if(geometryChanged || !state) {
      const dims=state && h.x===state.house.x && h.z===state.house.z;
      cache=h.levels.map((level,i)=>{
        // Only a changed storey needs new pieces. Keep the cache bounded by
        // the current floor count. Sharing a tile is significant for spans.
        const key=level.rows.map(row=>row.map((u,j)=>u===row[j-1]?'=':JSON.stringify(u)).join('|')).join('/')+level.posts;
        return dims && cache[i]?.key===key ? cache[i] : {key,parts:buildLevel(h,i)};
      });
      boxes=cache.flatMap(c=>c.parts);
      shadowDirty=true;
    }
    state=s;
    colorsDirty=true;
  }
  function load() {
    if((boxes.length+3)*10>data.length) {
      data=new Float32Array(Math.ceil((boxes.length+3)/1024)*10240);
      gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);
    }
    let i=0;
    function write(lo,hi,material,tint=false) {
      const color=palette[material];
      data.set(lo,i);data.set(hi,i+3);
      for(let k=0;k<3;k++)data[i+6+k]=tint ? .56*color[k]+.44*palette.selection[k] : color[k];
      data[i+9]=material==='glass'?1:material==='ground'?2:material==='selection'?3:0;
      i+=10;
    }
    for(const box of boxes) write(box.lo,box.hi,box.material,highlighted(box.tag,state));
    write([-210,-.18,-210],[210,-.002,210],'ground');
    count=i/10;
    const {house,level}=state;
    if(!state.columns)for(const {side,start,end} of [state,turn(state)].filter(Boolean)) {
      const edge=footprints(house,house.levels[level])[side];
      const p=point(edge,start*2,.012),q=point(edge,end*2,.012);
      // Place the highlight on the editable plane, depth-tested against the model.
      write([Math.min(p[0],q[0]),level*storey+.02,Math.min(p[1],q[1])],
            [Math.max(p[0],q[0]),(level+1)*storey-.02,Math.max(p[1],q[1])],'selection');
    }
    over=i/10-count;
    gl.bufferSubData(gl.ARRAY_BUFFER,0,data,0,i);
    colorsDirty=false;
  }
  function draw() {
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h||!state||gl.isContextLost()) return;
    const density=Math.min(2.5,Math.max(1.25,devicePixelRatio),Math.sqrt(4600000/(w*h)),4096/Math.max(w,h));
    const width=Math.round(w*density),height=Math.round(h*density);
    if(canvas.width!==width || canvas.height!==height){canvas.width=width; canvas.height=height}
    const house=state.house,H=house.levels.length*storey;
    const origin=[0,H*.5,0], diameter=Math.hypot(house.x*2,house.z*2);
    const safe=Math.min(38,h*.15);
    scale=Math.min(w/(diameter+2),(h-safe)/(H*.96+diameter*.32+1.4))*.94*view.zoom;
    frame=camera(view.yaw,view.pitch,view.target||origin,w/scale,h/scale);
    frame.m[12]+=2*view.panX;
    frame.shift=2*view.panY-safe/h;
    frame.m[13]-=frame.shift;
    const span=Math.hypot(diameter,H)+8;
    const light=camera(-.67,.91,origin,span,span);
    if(colorsDirty) load();
    if(shadowDirty) {
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
      gl.viewport(0,0,size,size);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(depth);
      gl.uniformMatrix4fv(shadowVP,false,light.m);
      gl.drawArraysInstanced(gl.TRIANGLES,0,36,count-1);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      shadowDirty=false;
    }
    gl.viewport(0,0,width,height);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.useProgram(main);
    gl.uniformMatrix4fv(loc.vp,false,frame.m);
    gl.uniformMatrix4fv(loc.lightVP,false,light.m);
    gl.uniform3fv(loc.sun,light.front);
    gl.uniform2f(loc.footprint,house.x,house.z);
    gl.uniform1f(loc.penumbra,1/size);
    gl.drawArraysInstanced(gl.TRIANGLES,0,36,count);
    if(over) {
      gl.enable(gl.BLEND);
      // Reuse the tail of the same instance buffer for the translucent face.
      for(let i=0;i<3;i++)gl.vertexAttribPointer(i,i===2?4:3,gl.FLOAT,false,40,count*40+i*12);
      gl.drawArraysInstanced(gl.TRIANGLES,0,36,over);
      gl.disable(gl.BLEND);
      for(let i=0;i<3;i++)gl.vertexAttribPointer(i,i===2?4:3,gl.FLOAT,false,40,i*12);
    }
  }
  function pick(clientX,clientY) {
    if(!frame) return null;
    const r=canvas.getBoundingClientRect();
    let eye=add(frame.centre,frame.front,100);
    eye=add(eye,frame.right,(clientX-r.left-r.width*(.5+view.panX))/scale);
    eye=add(eye,frame.up,(-clientY+r.top+r.height*(.5+frame.shift/2))/scale);
    const hit=trace(boxes,eye,frame.front.map(n=>-n));
    if(!hit?.deck)return hit;
    // A shared slab is a single solid. Only its perimeter belongs to the
    // editable strips. Resolve the click using the same face axes as the plan.
    const [x,,z]=hit.contact, level=state.house.levels[hit.index];
    let best=Infinity, selected=null;
    footprints(state.house,level).forEach(([a,b,ux,uz,nx,nz,count],side)=>{
      const t=(x-a)*ux+(z-b)*uz,depth=-((x-a)*nx+(z-b)*nz);
      if(t<0 || t>=2*count || depth>2 || depth<-.001 || depth>=best)return;
      const {start,end}=rangeAt(level.rows[side],Math.floor(t/2));
      selected={index:hit.index,side,start,end};
      best=depth;
    });
    return selected;
  }
  function release() {
    gl.deleteBuffer(buffer);gl.deleteVertexArray(unit);gl.deleteTexture(map);
    gl.deleteFramebuffer(fb);gl.deleteProgram(main);gl.deleteProgram(depth);
  }
  return {sync,draw,view,pick,reset,centreOnSelection,release};
}
