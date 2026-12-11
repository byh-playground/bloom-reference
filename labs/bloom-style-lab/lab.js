import * as T from './vendor/three.module.js';
import { createLoop } from './vendor/simloop.js';
import { PartList } from './vendor/three-kit.js';
import { createDOMInput } from './vendor/input.js';
import { petalArt } from './art/petal-art.js';

const $ = id => document.getElementById(id);
const canvas = $('world');
const clamp = (n,a,b) => Math.max(a,Math.min(b,n));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const worldmsg = $('worldmsg');
let renderer;
try {
  renderer = new T.WebGLRenderer({canvas, antialias:true, alpha:false, powerPreference:'low-power'});
} catch {
  worldmsg.textContent = '이 브라우저에서 WebGL을 사용할 수 없어. Chrome이나 Safari에서 다시 열어 봐.';
  worldmsg.hidden = false;
  for (const button of document.querySelectorAll('button, input, select')) button.disabled = true;
  throw new Error('WebGL unavailable');
}
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.outputColorSpace = T.SRGBColorSpace;
const stage = $('stage');
const depthAware=renderer.capabilities.isWebGL2||renderer.extensions.has('WEBGL_depth_texture');
function lowResolutionTarget(){
  const target=new T.WebGLRenderTarget(2,2,{
    minFilter:T.NearestFilter,magFilter:T.NearestFilter,generateMipmaps:false
  });
  if(depthAware){
    target.depthTexture=new T.DepthTexture(2,2,T.UnsignedIntType);
    target.depthTexture.minFilter=target.depthTexture.magFilter=T.NearestFilter;
  }
  return target;
}
const pixelTarget=lowResolutionTarget(), actorTarget=lowResolutionTarget();
const composite=new T.Scene();
const pixelGrid={size:{value:new T.Vector2(2,2)},inset:{value:new T.Vector2()},zoom:{value:1}};
const actorLayer={
  actorImage:{value:actorTarget.texture},
  actorDepth:{value:actorTarget.depthTexture??actorTarget.texture},
  worldDepth:{value:pixelTarget.depthTexture??pixelTarget.texture},
  depthAware:{value:depthAware},
  floorDepthEpsilon:{value:.002},
  actorOffset:{value:new T.Vector3()},
  actorBounds:{value:new T.Vector4()}
};
const present=new T.RawShaderMaterial({
  uniforms:{image:{value:pixelTarget.texture},...pixelGrid,...actorLayer},depthTest:false,depthWrite:false,
  vertexShader:'precision highp float; attribute vec3 position; void main(){gl_Position=vec4(position,1.);}',
  fragmentShader:`
    precision highp float;
    uniform sampler2D image, actorImage, actorDepth, worldDepth;
    uniform vec2 size, inset;
    uniform float zoom;
    uniform bool depthAware;
    uniform float floorDepthEpsilon;
    uniform vec3 actorOffset;
    uniform vec4 actorBounds;
    vec4 actor(vec2 cell,float worldZ){
      vec2 uv=(cell+0.5)/size;
      vec4 c=texture2D(actorImage,uv);
      // A shifted flat shadow can be compared against the adjacent ground texel.
      // Allow that ground slope only for the translucent shadow, not the opaque sheep.
      float epsilon=c.a<.95?floorDepthEpsilon:.00004;
      if(depthAware && c.a>0. && texture2D(actorDepth,uv).r+actorOffset.z>worldZ+epsilon) return vec4(0.);
      return c;
    }
    void main(){
      vec2 p=(gl_FragCoord.xy+inset)/zoom;
      vec2 worldUV=(floor(p)+.5)/size;
      vec3 c=texture2D(image,worldUV).rgb;
      vec2 q=p-actorOffset.xy;
      if(all(greaterThanEqual(q,actorBounds.xy))&&all(lessThan(q,actorBounds.zw))){
        // Integrate only the footprint of one output pixel. The inside of each texel stays crisp.
        float halfPixel=.5/zoom;
        vec2 cell=floor(q-halfPixel);
        vec2 f=clamp((q+halfPixel-cell-1.)*zoom,0.,1.);
        float z=depthAware?texture2D(worldDepth,worldUV).r:1.;
        vec4 sum=actor(cell,z)*(1.-f.x)*(1.-f.y);
        if(f.x>0.) sum+=actor(cell+vec2(1.,0.),z)*f.x*(1.-f.y);
        if(f.y>0.) sum+=actor(cell+vec2(0.,1.),z)*(1.-f.x)*f.y;
        if(f.x>0.&&f.y>0.) sum+=actor(cell+vec2(1.),z)*f.x*f.y;
        c=c*(1.-sum.a)+sum.rgb;
      }
      gl_FragColor=vec4(mix(12.92*c,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(vec3(.0031308),c)),1.);
    }`
});
composite.add(new T.Mesh(new T.PlaneGeometry(2,2),present));
const orthoQuad = new T.Camera();

function random(seed) {
  return () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0) / 4294967296);
}
function addParts(parent, fn, cast = true) {
  const p = new PartList(T);
  fn(p);
  const mesh = new T.Mesh(p.build(),new T.MeshLambertMaterial({vertexColors:true}));
  mesh.castShadow=cast;mesh.receiveShadow=true;
  parent.add(mesh);
  return mesh;
}
function plane(parent,w,h,color,x,y,z,{opacity=1,add=false,texture=null}={}) {
  const mesh = new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({
    color,map:texture,transparent:opacity<1||!!texture||add,opacity,depthWrite:!add&&opacity===1&&!texture,
    blending:add?T.AdditiveBlending:T.NormalBlending,polygonOffset:true,polygonOffsetFactor:-1
  }));
  mesh.rotation.x=-Math.PI/2;mesh.position.set(x,y,z);parent.add(mesh);return mesh;
}
function lighting(scene,sky,ground,ambient,intensity,xyz,range) {
  const hemi = new T.HemisphereLight(sky,ground,ambient);scene.add(hemi);
  const sun = new T.DirectionalLight(0xffffff,intensity);
  sun.position.set(...xyz);sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-range,right:range,top:range,bottom:-range,near:.1,far:80});
  sun.shadow.normalBias=.035;sun.shadow.bias=-.00025;
  scene.add(sun);return {hemi,sun};
}
function tiles(scene,w,h,palette,seed,scale=1,y=0) {
  const rng=random(seed);
  return addParts(scene,p=>{
    for(let z=-h/2;z<h/2;z++)for(let x=-w/2;x<w/2;x++)
      p.box(scale,.15,scale,palette[Math.floor(rng()*palette.length)],(x+.5)*scale,y-.075,(z+.5)*scale);
  },false);
}
function glowTexture() {
  const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d');
  const grad=ctx.createRadialGradient(32,32,0,32,32,32);
  grad.addColorStop(0,'#ffffffdc');grad.addColorStop(.27,'#ffffff78');grad.addColorStop(1,'#ffffff00');
  ctx.fillStyle=grad;ctx.fillRect(0,0,64,64);return new T.CanvasTexture(c);
}
const glow=glowTexture();
function pixelActor(kind) {
  const c=document.createElement('canvas');c.width=24;c.height=32;const ctx=c.getContext('2d');
  const fill=(s,x,y,w,h)=>{ctx.fillStyle=s;ctx.fillRect(x,y,w,h);};
  if(kind==='hero'){
    fill('#22212e',8,2,8,2);fill('#22212e',6,4,12,12);fill('#423849',7,4,11,7);fill('#766185',9,4,7,3);
    fill('#f8c799',9,8,8,6);fill('#392e37',14,9,2,2);fill('#a55c56',11,12,5,1);
    fill('#22212e',5,15,13,12);fill('#6e405f',6,15,10,8);fill('#ab657e',8,15,7,4);fill('#f3a076',9,17,7,2);
    fill('#743958',3,16,4,9);fill('#9d5578',2,23,8,4);fill('#252633',7,24,4,6);fill('#272732',13,24,4,6);
    fill('#95829b',6,29,6,2);fill('#95829b',13,29,6,2);fill('#f8ca9c',16,17,3,4);
    fill('#cf9b8d',10,11,2,1);fill('#d68498',9,15,6,1);fill('#472f49',6,20,8,4);
    fill('#7b555d',7,22,6,1);fill('#d89d62',11,22,2,2);fill('#ac667d',4,18,2,4);
    fill('#a18a99',8,5,1,3);fill('#69566e',9,6,4,1);fill('#b193a2',7,29,3,1);

  }else{
    fill('#33303a',2,10,20,5);fill('#8f715c',3,10,18,3);fill('#c09470',3,10,2,2);fill('#674c46',19,11,2,3);
    fill('#292c36',5,5,14,23);fill('#646071',6,7,12,19);fill('#9e8d8a',6,7,12,3);
    fill('#a87953',5,16,14,4);fill('#4b3942',5,17,14,2);fill('#deb76e',9,13,6,7);fill('#724257',10,14,4,5);
    fill('#77655d',7,10,2,5);fill('#574c51',16,9,1,5);fill('#a88368',7,21,2,4);fill('#4d4651',16,20,1,6);
    fill('#303039',4,26,16,4);fill('#867364',5,27,14,2);fill('#443a45',8,3,8,4);fill('#9c777a',9,3,6,2);
  }
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.NearestFilter;tex.minFilter=T.NearestFilter;tex.generateMipmaps=false;
  const spr=new T.Sprite(new T.SpriteMaterial({map:tex,alphaTest:.08,depthWrite:true}));
  spr.scale.set(1.65,2.2,1);spr.center.set(.5,.025);return spr;
}
const battle=new T.Scene();
function duskSky(){
  const art=document.createElement('canvas');art.width=384;art.height=256;
  const ctx=art.getContext('2d'), bg=ctx.createLinearGradient(0,0,0,170);
  bg.addColorStop(0,'#54445d');bg.addColorStop(.38,'#887087');bg.addColorStop(.72,'#c28c91');bg.addColorStop(1,'#f3b78e');
  ctx.fillStyle=bg;ctx.fillRect(0,0,384,256);
  const sun=ctx.createRadialGradient(83,41,0,83,41,66);
  sun.addColorStop(0,'#ffd98cdf');sun.addColorStop(.29,'#ffae8d6f');sun.addColorStop(1,'#fac39900');
  ctx.fillStyle=sun;ctx.fillRect(0,0,384,210);
  ctx.fillStyle='#ffe2a6';ctx.beginPath();ctx.arc(83,41,10,0,Math.PI*2);ctx.fill();
  const rng=random(161);
  for(let i=0;i<54;i++){
    const y=26+rng()*104;ctx.fillStyle=i%3===0?'#ffd0af25':'#62587526';
    ctx.fillRect(rng()*360-25,y,14+rng()*82,.5+rng()*2);
  }
  const tex=new T.CanvasTexture(art);tex.colorSpace=T.SRGBColorSpace;return tex;
}
battle.background=duskSky();
battle.fog=new T.FogExp2('#a18a98',.034);
const bcam=new T.PerspectiveCamera(38,1,.1,100);
const bLight=lighting(battle,0xffe3d4,0x5b6283,1.47,1.65,[-7,7,3],13);
bLight.sun.color.set('#ffd0a2');
function trailBed(){
  const art=document.createElement('canvas');art.width=416;art.height=336;
  const ctx=art.getContext('2d'), rng=random(836);
  const road=z=>.32*Math.sin(z*.83)+.47*Math.sin(z*.31);
  const earth=['#82715d','#81705d','#8a7761','#7d705c','#857663'];
  const grass=['#4e5a44','#59634a','#555e49','#515b42','#626a50'];
  for(let pz=0;pz<art.height;pz+=2)for(let px=0;px<art.width;px+=2){
    const x=(px/art.width-.5)*24,z=(pz/art.height-.5)*20;
    const edge=1.75+.28*Math.sin(x*.79)+.17*Math.sin(x*1.47+z*.66);
    const dust=clamp((edge-Math.abs(z-road(x)))*2+.20,0,1);
    const colors=rng()<dust?earth:grass;
    const noise=(Math.sin(x*2+Math.sin(z*1.34))+.6*Math.sin(z*2.69-x*.64))*.14+.48;
    ctx.fillStyle=colors[clamp(Math.floor((noise*.72+rng()*.28)*colors.length),0,colors.length-1)];
    ctx.fillRect(px,pz,2,2);
  }
  const tex=new T.CanvasTexture(art);tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.NearestFilter;
  const ground=new T.Mesh(new T.PlaneGeometry(24,20),new T.MeshLambertMaterial({map:tex}));
  ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;battle.add(ground);
}
trailBed();
const brng=random(18);
for(let i=0;i<4;i++){
  const verts=[], level=[.53,.91,1.36,1.8][i], stride=[.75,1.4,2.1,3.4][i];
  for(let j=0;j<=68;j++){
    const x=(j-34)*stride;
    const fold=Math.sin(j*.32+i*1.5)*.61+Math.sin(j*.81+i)*.31;
    const y=level+fold*(.84+.32*i)+brng()*(.24+i*.20);
    verts.push(x,y,-9.5-i*8,x,-8,-9.5-i*8);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  const indices=[];for(let j=0;j<68;j++){const k=j*2;indices.push(k,k+1,k+2,k+2,k+1,k+3);}
  geo.setIndex(indices);
  battle.add(new T.Mesh(geo,new T.MeshBasicMaterial({color:['#475452','#59626d','#746d83','#9e8693'][i],side:T.DoubleSide})));
}
addParts(battle,p=>{
  const rng=random(74);
  for(let i=0;i<180;i++){
    const x=(rng()-.5)*21,z=(rng()-.5)*14;
    if(Math.abs(z)<1.55||Math.abs(x)<4.8&&Math.abs(z)<2.5) continue;
    const h=.10+rng()*.30,leaf=['#77875b','#a3a26b','#5f7853'][i%3];
    for(let j=0;j<3;j++)p.box(.028,h*(1-j*.18),.025,leaf,x+j*.063,h*.38,z,{rotation:[0,j,.27-j*.29]});
    if(i%13===0){p.box(.07,.06,.07,'#ccac76',x+.012,h*.90,z);p.box(.06,.04,.05,'#c9969b',x+.11,h*.7,z);}
  }
  function pine(x,z,h){
    p.cylinder(.085*h,h*.57,'#453a3c',x,h*.27,z,{top:.05*h});
    const colors=['#3c5550','#49605a','#586c63'];
    for(let k=0;k<3;k++)p.cylinder(.33*h*(1-k*.21),h*.51,colors[k],x,h*(.44+k*.18),z,{top:.02*h});
  }
  for(let i=0;i<38;i++)pine((rng()-.5)*30,-6.7-rng()*3.5,.7+rng()*1.6);
  for(const [x,z,h] of [[-5.5,-3.9,3.2],[5.2,-4.4,3.0],[-7.2,-2.2,4.2],[7.1,-2.6,3.7]])pine(x,z,h);
  for(let x=-9;x<=9;x+=1.55){
    p.box(.17,.9,.2,'#5d4842',x,.45,-3.25);
    p.box(.20,.082,.23,'#887365',x,.923,-3.25);
  }
  for(let x=-8.25;x<9;x+=1.55)for(const y of [.31,.62]){
    p.box(1.47,.10,.09,'#927961',x,y,-3.25,{rotation:[0,0,(rng()-.5)*.09]});
  }
  for(const [x,z] of [[-3.95,-2.18],[3.72,-2.37]]){
    p.cylinder(.27,.64,'#4b4548',x,.32,z,{top:.16});
    p.box(.37,.10,.37,'#65575a',x,.66,z);
    p.box(.18,.24,.16,'#e97a43',x,.84,z,{rotation:[0,.5,.29]});
    p.box(.10,.17,.10,'#ffd187',x+.027,.83,z+.049,{rotation:[0,.1,.28]});
    const torch=new T.PointLight(0xff9e58,10,4,2);torch.position.set(x,.98,z);battle.add(torch);
    plane(battle,2.7,2.7,0xf78046,x,.013,z,{opacity:.27,texture:glow,add:true});
  }
  const stone=p.geometry('trail stones',()=>new T.DodecahedronGeometry(1,0));
  for(let i=0;i<78;i++){
    const x=(rng()-.5)*16,z=(rng()-.5)*4.2;
    const major=i%9===0, width=(major?.18:.044)+rng()*(major?.18:.09);
    p.add(stone, ['#8f846d','#aa9a80','#686957'][i%3],{position:[x,.009,z],scale:[width,width*.24,width*.71],rotation:[0,rng()*6,0]});
  }
  for(const [x,z] of [[-4.7,2.45],[4.1,2.63],[-5.0,-1.9],[5.3,-2.0]]){
    for(let i=0;i<4;i++){
      const w=.23+i*.112;
      p.add(stone,'#62615b',{position:[x+(rng()-.5)*1.1,w*.26,z+(rng()-.5)*.50],scale:[w,w*.65,w*.60],rotation:[.22,i,0]});
    }
  }
});
function pixelBlade(){
  const art=document.createElement('canvas');art.width=7;art.height=21;
  const ctx=art.getContext('2d');
  for(const [h,x,y,w,k] of [
    ['#302931',2,2,3,18],['#626c8a',2,2,3,13],['#d0e4e9',3,1,2,12],
    ['#f3ead3',4,0,1,12],['#e4be81',0,13,7,2],['#9a644e',2,15,3,2],
    ['#3d2c3a',3,17,1,3],['#e0ad71',2,20,3,1],
  ]){ctx.fillStyle=h;ctx.fillRect(x,y,w,k);}
  const tex=new T.CanvasTexture(art);tex.colorSpace=T.SRGBColorSpace;
  tex.magFilter=T.NearestFilter;tex.minFilter=T.NearestFilter;tex.generateMipmaps=false;
  const blade=new T.Sprite(new T.SpriteMaterial({map:tex,alphaTest:.08,depthWrite:true}));
  blade.scale.set(.45,1.09,1);blade.center.set(.54,.20);
  return blade;
}
const hero=pixelActor('hero'), dummy=pixelActor('dummy');
const blade=pixelBlade();battle.add(blade);
hero.position.set(-1.85,.035,.53);dummy.position.set(1.18,.035,-.05);
battle.add(hero,dummy);
const heroX=hero.position.x, dummyX=dummy.position.x;
plane(battle,1.65,.86,0x0d1115,heroX,.025,.54,{opacity:.68,texture:glow});
plane(battle,1.5,.9,0x0e1018,dummyX,.025,-.04,{opacity:.76,texture:glow});
const flash=new T.PointLight(0xff52ae,0,5,2);
flash.position.set(dummyX,.65,-.05);battle.add(flash);
const ring=plane(battle,6.8,5.0,0xff4eaa,dummyX,.034,-.05,{opacity:0,texture:glow,add:true});
function vfxRibbon(points,color){
  const curve=new T.CatmullRomCurve3(points.map(([x,y])=>new T.Vector3(x,y,0)));
  const pos=[], indices=[], alpha=[];
  for(let i=0;i<=24;i++){
    const u=i/24, center=curve.getPoint(u), dir=curve.getTangent(u);
    const width=.24*Math.pow(Math.sin(Math.PI*u),.7)*(1-u*.45)+.006;
    for(const side of [-1,1]){
      pos.push(center.x-dir.y*width*side,center.y+dir.x*width*side,0);
      alpha.push(Math.pow(Math.sin(Math.PI*u),.40)*(side===1?.94:.50)+.03);
    }
    if(i<24){const j=i*2;indices.push(j,j+1,j+2,j+1,j+3,j+2);}
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geometry.setAttribute('strength',new T.Float32BufferAttribute(alpha,1));
  geometry.setIndex(indices);
  return new T.Mesh(geometry,new T.ShaderMaterial({
    uniforms:{hue:{value:new T.Color(color)},fade:{value:0}},transparent:true,side:T.DoubleSide,depthWrite:false,
    vertexShader:`attribute float strength; varying float a; void main(){a=strength;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform vec3 hue; uniform float fade; varying float a; void main(){gl_FragColor=vec4(hue,a*fade);
      #include <colorspace_fragment>
    }`
  }));
}
const drawShadow=plane(battle,2.8,1.75,0x261329,heroX,.036,.45,{opacity:0,texture:glow});
const sweep=vfxRibbon([[-.72,-.26],[-.27,-.39],[.56,-.34],[1.17,.09],[1.43,.55]],'#ff97bd');
const wave=vfxRibbon([[-.48,-.31],[.10,-.31],[.73,-.03],[1.23,.43],[1.61,1.02],[1.98,1.68]],'#5cc8ee');
const waveFoam=vfxRibbon([[-.12,-.30],[.43,-.17],[.91,.15],[1.32,.55],[1.70,1.04],[2.01,1.45]],'#b6e8f4');
battle.add(sweep,wave,waveFoam);
// Place front VFX as world-space planes ahead of the target cutout.
// Keep depth testing on so closer geometry can still occlude them.
const battleDepthNormal=new T.Vector3();
let flowerActorDepth=0;
function keepPetalInFront(mesh,lead){
  // Advance along the camera ray and compensate scale. The authored screen
  // path stays the same while the petal clears both actor cutouts in depth.
  const cameraDepth=bcam.position.dot(battleDepthNormal);
  const original=cameraDepth-mesh.position.dot(battleDepthNormal);
  const limit=cameraDepth-flowerActorDepth-lead;
  if(original<=limit)return;
  const scale=limit/original;
  mesh.position.sub(bcam.position).multiplyScalar(scale).add(bcam.position);
  mesh.scale.multiplyScalar(scale);
}
function placeFrontEffect(mesh,x,y,z,lead,roll=0){
  battleDepthNormal.set(0,0,1).applyQuaternion(bcam.quaternion);
  mesh.position.set(x,y,z);
  const offset=lead-(mesh.position.dot(battleDepthNormal)-dummy.position.dot(battleDepthNormal));
  mesh.position.addScaledVector(battleDepthNormal,offset);
  mesh.quaternion.copy(bcam.quaternion);
  mesh.rotateZ(roll);
}

const blossomMarks=[];
for(let i=0;i<5;i++){
  const mark=new T.Mesh(new T.RingGeometry(.78,.805,18,1,i*Math.PI*2/5,.86),
    new T.MeshBasicMaterial({color:0xffb8cc,transparent:true,depthWrite:false,side:T.DoubleSide}));
  mark.rotation.x=-Math.PI/2;mark.position.set(dummyX,.043,-.05);battle.add(mark);blossomMarks.push(mark);
}
const contact=[];
for(let i=0;i<5;i++){
  const gem=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
    color:0xffdec7,transparent:true,depthWrite:false,side:T.DoubleSide,
  }));
  gem.rotation.z=i*Math.PI/5;contact.push(gem);battle.add(gem);
}
function petalTexture({ width, height, rgba }) {
  const pixels = Uint8Array.from(rgba.match(/../g), (hex) => Number.parseInt(hex, 16));
  const tex = new T.DataTexture(pixels, width, height, T.RGBAFormat);
  tex.colorSpace = T.SRGBColorSpace;
  tex.magFilter = tex.minFilter = T.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  renderer.initTexture(tex);
  return tex;
}
const petalTextures = petalArt.map(petalTexture);
function petalMaterial(map) {
  return new T.MeshBasicMaterial({
    map, transparent: true, alphaTest: 1 / 255, depthWrite: false, side: T.DoubleSide,
  });
}
// The raster replaces the leaf surface only. Keep the authored world pivot
// (root at y = 0 for the five petals, center for airborne scatter).
const haloGeom = new T.PlaneGeometry(.92, 1.20).translate(0, .60, 0);
const petalsHalo = Array.from({ length: 5 }, (_, i) => {
  const mesh = new T.Mesh(haloGeom, petalMaterial(petalTextures[i % 3]));
  mesh.visible = false;
  battle.add(mesh);
  return mesh;
});
const petalGeom = new T.PlaneGeometry(.98, 1.22).translate(0, -.04, 0);
const dropGeom = new T.PlaneGeometry(.52, 1);
const petals = [];
const fxrng = random(97);
for (let i = 0; i < 64; i++) {
  const dropMaterial = new T.MeshBasicMaterial({
    color: 0xffffff, transparent: true, depthWrite: false, side: T.DoubleSide,
  });
  const flowerMaterial = petalMaterial(petalTextures[3 + i % 3]);
  const mesh = new T.Mesh(petalGeom, flowerMaterial);
  mesh.visible = false;
  battle.add(mesh);
  petals.push({ mesh, flowerMaterial, dropMaterial, u: fxrng(), v: fxrng(), w: fxrng(), k: fxrng() });
}
const farm=new T.Scene();farm.background=new T.Color('#556246');farm.fog=new T.Fog('#556246',20,43);
const fcam=new T.OrthographicCamera(-9,9,6,-6,.1,55);
fcam.position.set(5.3,14.3,13.6);fcam.lookAt(0,0,0);
const fl=lighting(farm,0xfff1c3,0x727f52,1.12,2.03,[-9,10,-5],12);
tiles(farm,32,32,['#677c47','#72894d','#74844a','#7c8d50','#6b7f4a','#77874b','#70834b'],51);
const blocks=[{x:-2.8,z:-2.8,r:.56},{x:3.1,z:-3.1,r:.52},{x:-4.2,z:2.7,r:.51},{x:4.3,z:1.9,r:.58}];
addParts(farm,p=>{
  const rng=random(8);
  for(const {x,z} of blocks) {
    p.cylinder(.25,1.72,'#5c4941',x,.86,z,{top:.16});
    p.add(p.geometry('rock',()=>new T.IcosahedronGeometry(1,0)),'#466848',{position:[x-.22,2.43,z],scale:[1.21,1.51,1.11]});
    p.add(p.geometry('rock',()=>new T.IcosahedronGeometry(1,0)),'#678b54',{position:[x+.46,2.02,z+.27],scale:[.86,.84,.91]});
  }
  for(let k=-6;k<=6;k++){
    for(const z of [-4.5,4.5]){
      if(z>0&&Math.abs(k)<2)continue;
      const x=k*.94;
      p.box(.13,.72,.16,'#83714e',x,.36,z);
      if(k<6&&!(z>0&&k===-2))for(const y of [.25,.5])p.box(.90,.083,.085,'#b29a63',x+.47,y,z);
    }
  }
  for(const x of [-5.66,5.66])for(let k=-4;k<=4;k++){
    p.box(.14,.74,.15,'#83714e',x,.37,k);
    if(k<4)for(const y of [.25,.49])p.box(.085,.09,.94,'#aa935e',x,y,k+.5);
  }
  for(let i=0;i<88;i++){
    const x=(rng()-.5)*12,z=(rng()-.5)*9;
    if(i%4===0){const h=.07+rng()*.12;p.box(.10,h,.07,'#a5ab64',x,h*.5,z,{rotation:[0,0,.29]});p.box(.08,.07,.08,i%8?'#d6c37d':'#c8adbe',x,h,z);}
    else p.box(.2,.024,.14,i%2?'#607644':'#809254',x,.008,z,{rotation:[0,rng()*3,0]});
  }
});
function sheep(x,z,controlled=false) {
  const group=new T.Group();group.position.set(x,0,z);farm.add(group);
  addParts(group,p=>{
    p.box(.69,.53,.80,'#f4e5bc',0,.49,0);
    p.box(.57,.47,.73,'#f9edcc',0,.61,-.025);
    p.box(.42,.42,.44,'#685c57',0,.53,.49);
    p.box(.38,.19,.36,'#e4d8b4',0,.77,.48);
    p.box(.15,.105,.23,'#7d6960',-.25,.65,.5,{rotation:[0,0,.3]});
    p.box(.15,.105,.23,'#7d6960',.25,.65,.5,{rotation:[0,0,-.3]});
    for(const x of [-.145,.145])p.box(.056,.062,.027,'#241d27',x,.56,.718);
    if(!controlled)for(const x of [-.23,.23])for(const z of [-.26,.25])p.box(.105,.30,.11,'#57494b',x,.15,z);
    p.box(.19,.22,.20,'#e9d8b1',0,.46,-.44);
  });
  return group;
}
const lamb=sheep(-2.8,1.0,true), other1=sheep(1.2,2.45), other2=sheep(-.4,-2);
other1.rotation.y=-1.3;other2.rotation.y=.9;
// World simulation stays continuous; the pixel pass only quantizes the visual anchor.
const lambSim={x:lamb.position.x,z:lamb.position.z,yaw:0,gait:0,stride:0};
const lambPrevious={...lambSim};
const lambMesh=lamb.children[0];
const hoofShape=new T.BoxGeometry(.105,.30,.11);
const hoofMaterial=new T.MeshLambertMaterial({color:'#57494b',fog:false});
const lambLegs=[];
for(const x of [-.23,.23])for(const z of [-.26,.25]){
  const pivot=new T.Group(), hoof=new T.Mesh(hoofShape,hoofMaterial);
  pivot.position.set(x,.30,z);
  hoof.position.y=-.15;
  pivot.add(hoof);lamb.add(pivot);
  lambLegs.push({pivot,hoof,sign:x*z>0?1:-1});
}
function poseLambLegs(wave){
  for(const {pivot,sign} of lambLegs)pivot.rotation.x=.51*wave*sign;
}
let pixelGait=0;
const ACTOR_LAYER=1;
lamb.traverse(object=>object.layers.set(ACTOR_LAYER));
lambMesh.material.fog=false;
fl.hemi.layers.enable(ACTOR_LAYER);
fl.sun.layers.enable(ACTOR_LAYER);
const shadowMaterial=new T.MeshBasicMaterial({
  color:0x161d21,transparent:true,opacity:.35,depthWrite:true,fog:false,side:T.DoubleSide
});
const lambShadow=new T.Mesh(new T.BufferGeometry(),shadowMaterial);
lambShadow.visible=false;
lambShadow.layers.set(ACTOR_LAYER);
farm.add(lambShadow);
const facingStep=Math.PI/4;
let pixelYaw=0;
let farmShadowDirty=true, actorDirty=true;
let poseTick=-1, poseAlpha=0;
function convexHull(points){
  points.sort((a,b)=>a.x-b.x||a.y-b.y);
  const half=seq=>{
    const hull=[];
    for(const point of seq){
      while(hull.length>1){
        const a=hull[hull.length-2],b=hull[hull.length-1];
        if((b.x-a.x)*(point.y-a.y)-(b.y-a.y)*(point.x-a.x)>0)break;
        hull.pop();
      }
      hull.push(point);
    }
    return hull.slice(0,-1);
  };
  return half(points).concat(half(points.reverse()));
}
let shadowYaw=NaN, shadowAtNight=null;
function updatePixelShadow(){
  if(shadowYaw===pixelYaw&&shadowAtNight===nighttime)return;
  shadowYaw=pixelYaw;shadowAtNight=nighttime;
  // Project the silhouette once per facing/light change, not through a second moving shadow grid.
  const points=[], v=new T.Vector3(), pos=lambMesh.geometry.getAttribute('position');
  const axis=new T.Vector3(0,1,0), sun=fl.sun.position;
  for(let i=0;i<pos.count;i++){
    v.fromBufferAttribute(pos,i).applyAxisAngle(axis,pixelYaw);
    points.push(new T.Vector2(v.x-v.y*sun.x/sun.y,-v.z+v.y*sun.z/sun.y));
  }
  // Keep the broad shadow planted as the little hoof shapes alternate.
  for(const {pivot} of lambLegs)for(const dx of [-.0525,.0525])for(const dz of [-.055,.055]){
    v.set(pivot.position.x+dx,0,pivot.position.z+dz).applyAxisAngle(axis,pixelYaw);
    points.push(new T.Vector2(v.x,-v.z));
  }
  const hull=convexHull(points);
  lambShadow.geometry.dispose();
  lambShadow.geometry=new T.ShapeGeometry(new T.Shape(hull));
  lambShadow.rotation.x=-Math.PI/2;
  shadowMaterial.color.set(nighttime?'#101836':'#283421');
  shadowMaterial.opacity=nighttime?.32:.40;
}
const actorAnchor=new T.Vector3(), actorProject=new T.Vector3(), snapDelta=new T.Vector3(), viewRay=new T.Vector3();
const actorClear=new T.Color();
function updateFacing(){
  const angle=lambSim.yaw-pixelYaw;
  if(Math.abs(Math.atan2(Math.sin(angle),Math.cos(angle)))<=facingStep*.66)return;
  pixelYaw=Math.round(lambSim.yaw/facingStep)*facingStep;
  actorDirty=true;
}
function renderActorLayer(){
  // Bake the model once at a fixed phase. Translation never re-rasterizes its contour.
  const a=actorProject.set(0,0,0).project(fcam);
  const cellCenter=(n,size)=>(Math.floor((n+1)*size/2)+.5)*2/size-1;
  snapDelta.set(cellCenter(a.x,pw),cellCenter(a.y,ph),a.z).unproject(fcam).sub(a.unproject(fcam));
  fcam.getWorldDirection(viewRay);
  snapDelta.addScaledVector(viewRay,-snapDelta.y/viewRay.y);
  lamb.position.copy(snapDelta);lamb.position.y=0;lamb.rotation.y=pixelYaw;
  poseLambLegs(pixelGait/2);
  actorAnchor.copy(lamb.position).project(fcam);
  const cx=(actorAnchor.x+1)*pw*.5,cy=(actorAnchor.y+1)*ph*.5;
  const radius=Math.ceil(2.7*pw/(fcam.right-fcam.left))+2;
  actorLayer.actorBounds.value.set(cx-radius,cy-radius,cx+radius,cy+radius);
  if(lambShadow.visible){
    updatePixelShadow();
    lambShadow.position.set(lamb.position.x,.013,lamb.position.z);
  }
  const sky=farm.background;
  renderer.getClearColor(actorClear);
  const alpha=renderer.getClearAlpha();
  farm.background=null;
  renderer.setClearColor(0,0);
  fcam.layers.set(ACTOR_LAYER);
  renderer.setRenderTarget(actorTarget);
  renderer.render(farm,fcam);
  renderer.setClearColor(actorClear,alpha);
  farm.background=sky;
  fcam.layers.set(0);
  actorDirty=false;
}
const goal=new T.Vector2(1.55,-1.05);
const matRing=new T.MeshBasicMaterial({color:0xffe88c,transparent:true,opacity:.82,side:T.DoubleSide,depthWrite:false});
const goalRing=new T.Mesh(new T.RingGeometry(.50,.58,28),matRing);
goalRing.rotation.x=-Math.PI/2;goalRing.position.set(goal.x,.022,goal.y);farm.add(goalRing);
plane(farm,1.4,1.4,0xfbd879,goal.x,.017,goal.y,{opacity:.28,texture:glow,add:true});
const fireflies=[]; const fr=random(55);
for(let i=0;i<28;i++){
  const mesh=new T.Sprite(new T.SpriteMaterial({color:i%3?0xffdb73:0xaadfff,map:glow,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
  const r=.14+fr()*.21;mesh.scale.set(r,r,1);farm.add(mesh);
  fireflies.push({mesh,x:(fr()-.5)*11,z:(fr()-.5)*8,p:fr()*6.28});
}

let active='battle', nighttime=false, destination=null, won=false, localTime=0, spell=null, lastPhase=-1;
let pending=null;
const phases=[...document.querySelectorAll('.phase span')];
function selectScene(name){
  if(active!==name){destination=null; input.releaseAll();Object.assign(lambPrevious,lambSim);}
  active=name;
  const b=name==='battle';$('battle').setAttribute('aria-pressed',b);$('farm').setAttribute('aria-pressed',!b);
  $('battleUI').hidden=!b;$('farmUI').hidden=b;
  $('kind').textContent=b?'ELEMENTAL VFX':'PIXELATED 3D';
  $('sceneTitle').textContent=b?'꽃검과 물결':'달빛 목장';
  $('tip').textContent=b?'같은 표적에 두 기술을 써 봐. 꽃은 사방으로 흩어지고, 물은 한쪽으로 솟아올라.':'한 장면의 낮과 밤을 바꿔 봐. 해상도를 낮춰도 나무와 울타리 그림자는 그대로 살아 있어.';
  $('place').textContent=b?'황혼 고개':'달빛 목장';
  canvas.setAttribute('aria-label',b?'꽃검과 물결 전투 무대':'양 이동: 탭 또는 방향키');
  worldmsg.hidden=!(won&&!b);
  resize();
}
function trigger(kind){
  if(active!=='battle')return;
  pending=kind;
}
$('battle').onclick=()=>selectScene('battle');$('farm').onclick=()=>selectScene('farm');
$('petal').onclick=()=>trigger('petal');$('water').onclick=()=>trigger('water');

function setLight(night){
  nighttime=night;
  $('day').setAttribute('aria-pressed',!night);$('night').setAttribute('aria-pressed',night);
  farm.background.set(night?'#1b283c':'#556246');farm.fog.color.copy(farm.background);
  fl.hemi.color.set(night?'#8fb7f9':'#fff1c3');fl.hemi.groundColor.set(night?'#35335e':'#727f52');fl.hemi.intensity=night?1.27:1.12;
  fl.sun.color.set(night?'#9ac9ff':'#ffe2a3');fl.sun.intensity=night?1.31:2.03;fl.sun.position.set(night?8:-9,10,night?3:-5);
  farmShadowDirty=true;actorDirty=true;
}
$('day').onclick=()=>setLight(false);$('night').onclick=()=>setLight(true);
$('resolution').onchange=resize;
$('shadows').onchange=()=>{fl.sun.castShadow=$('shadows').checked;farmShadowDirty=true;actorDirty=true;};
setLight(false);
const ray=new T.Raycaster(), groundPlane=new T.Plane(new T.Vector3(0,1,0),0);
canvas.addEventListener('pointerup',event=>{
  if(active==='battle'){trigger(spell?.kind==='petal'?'water':'petal');return;}
  const rect=canvas.getBoundingClientRect();
  const x=(event.clientX-rect.left)/rect.width, y=1-(event.clientY-rect.top)/rect.height;
  const zoom=pixelGrid.zoom.value, inset=pixelGrid.inset.value;
  const sx=ph?(x*outW+inset.x)/(pw*zoom):x, sy=ph?(y*outH+inset.y)/(ph*zoom):y;
  ray.setFromCamera(new T.Vector2(sx*2-1,sy*2-1),fcam);
  const hit=ray.ray.intersectPlane(groundPlane,new T.Vector3());
  if(hit)destination=new T.Vector2(clamp(hit.x,-5.15,5.15),clamp(hit.z,-4,4));
});
const input=createDOMInput({
  target:canvas,
  keys:{ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right',Digit1:'petal',Digit2:'water'},
  excludeTarget:el=>el!==canvas&&!!el?.closest?.('button, select, input, a, textarea, [contenteditable]'),
});
const keyLabel = ['up','down','left','right','petal','water'];
let pw=0,ph=0,outW=0,outH=0;
function resize(){
  const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight),aspect=w/h;
  const preferred=active==='farm'?+$('resolution').value:0;
  const ratio=preferred?(devicePixelRatio||1):Math.min(devicePixelRatio||1,1.5);
  outW=Math.round(w*ratio);outH=Math.round(h*ratio);
  renderer.setSize(outW,outH,false);
  const narrow=aspect<1.4;
  bcam.position.set(.25,narrow?4.6:4.0,narrow?10.9:9.7);
  bcam.lookAt(.05,1.04,-.75);bcam.aspect=aspect;bcam.updateProjectionMatrix();
  let zoom=1;
  ph=0;
  if(preferred){
    const fine=Math.max(1,Math.round(outH/216));
    zoom=preferred===216?fine:Math.max(fine+1,Math.round(outH/144));
    ph=Math.ceil(outH/zoom);
    pw=Math.ceil(outW/zoom);
    pixelTarget.setSize(pw,ph);actorTarget.setSize(pw,ph);
    pixelGrid.size.value.set(pw,ph);
    pixelGrid.inset.value.set(Math.floor((pw*zoom-outW)/2),Math.floor((ph*zoom-outH)/2));
    pixelGrid.zoom.value=zoom;
  }
  const farmAspect=ph?pw/ph:aspect;
  const half=narrow?7.3:6.5, wide=Math.max(half*farmAspect,7.7);
  const fHalf=wide/farmAspect;
  Object.assign(fcam,{left:-wide,right:wide,top:fHalf,bottom:-fHalf});
  fcam.updateProjectionMatrix();
  fcam.updateMatrixWorld();
  if(ph){
    fcam.getWorldDirection(viewRay);
    const groundSlope=Math.hypot(viewRay.x,viewRay.z)/Math.abs(viewRay.y);
    actorLayer.floorDepthEpsilon.value=1.6*(fcam.top-fcam.bottom)/ph*groundSlope/(fcam.far-fcam.near);
  }
  farmShadowDirty=true;actorDirty=true;
  $('mode').textContent=active==='battle'?'낮은 사선 시점':ph?pw+' × '+ph+' · '+zoom+'배 확대':'기본 해상도';
}
new ResizeObserver(resize).observe(stage);
resize();
function farmStep(dt,k){
  Object.assign(lambPrevious,lambSim);
  let x=k[3]-k[2],z=k[1]-k[0];
  if(x||z){
    destination=null;
    const right=new T.Vector3().setFromMatrixColumn(fcam.matrixWorld,0);
    const up=new T.Vector3().setFromMatrixColumn(fcam.matrixWorld,1);
    const nx=x*right.x-z*up.x,nz=x*right.z-z*up.z;x=nx;z=nz;
  } else if(destination){
    x=destination.x-lambSim.x;z=destination.y-lambSim.z;
    if(Math.hypot(x,z)<.09){destination=null;x=0;z=0;}
  }
  const d=Math.hypot(x,z);
  if(d>.001){
    const speed=Math.min(dt*2.75,d);
    const nx=clamp(lambSim.x+x/d*speed,-5.17,5.17),nz=clamp(lambSim.z+z/d*speed,-4,4);
    const valid=(a,b)=>blocks.every(o=>Math.hypot(o.x-a,o.z-b)>o.r+.26);
    if(valid(nx,lambSim.z))lambSim.x=nx;
    if(valid(lambSim.x,nz))lambSim.z=nz;
    if(Math.hypot(lambSim.x-lambPrevious.x,lambSim.z-lambPrevious.z)>1e-5)lambSim.yaw=Math.atan2(x,z);
  }
  const walked=Math.hypot(lambSim.x-lambPrevious.x,lambSim.z-lambPrevious.z);
  lambSim.gait+=walked*Math.PI*2/1.42;
  lambSim.stride=clamp(lambSim.stride+(walked>1e-5?.44:-.5),0,1);
  const onGoal=Math.hypot(goal.x-lambSim.x,goal.y-lambSim.z)<.57;
  if(onGoal&&!won){
    won=true;worldmsg.textContent='양이 달맞이 풀밭에 도착했어!';worldmsg.hidden=false;
  }
}
const session={
  inputSize:6,profile:{tickRate:30,maxCatchupSteps:4},closed:false,resimulating:false,pace:1,tick:0,
  poll(){},
  advance(k){
    localTime+=1/30;
    if(active==='battle'){
      const kind=pending||(k[4]?'petal':k[5]?'water':null);
      if(kind)spell={kind,start:localTime};
    } else farmStep(1/30,k);
    pending=null;
    return {status:'advanced',tick:++this.tick};
  }
};
const keyPacket=new Uint8Array(6), keySample={};
function battleFrame(t){
  const water=spell?.kind==='water';
  const action=water?{windup:.27,recover:1.40,freeze:.48}:{windup:.32,recover:1.78,freeze:.51};
  const life=spell?($('freeze').checked?action.freeze:t-spell.start):5;
  const phase=life<action.windup?0:life<action.windup+.27?1:life<action.recover?2:-1;
  if(phase!==lastPhase){phases.forEach((el,i)=>el.classList.toggle('active',phase===i));lastPhase=phase;}
  const color=water?0x67d7fa:0xf67ea8;
  const strike=Math.max(0,life-action.windup);
  const cue=phase===0?Math.sin(life/action.windup*Math.PI*.5):0;
  const recoil=life>=action.windup?Math.exp(-strike*4.8)*clamp(strike*41,0,1):0;
  const smooth=x=>{const f=clamp(x,0,1);return f*f*(3-2*f);};
  const swingStart=action.windup-.085;
  const swing=smooth((life-swingStart)/.13);
  const returnToIdle=1-smooth((strike-.10)/.47);
  const dash=swing*returnToIdle;
  const prep=cue*(1-swing);
  hero.position.x=heroX+(reduced.matches?0:dash*1.46-prep*.27);
  dummy.position.x=dummyX+(reduced.matches?0:recoil*.45);
  hero.material.rotation=reduced.matches?0:prep*.11-dash*.22;
  dummy.material.rotation=reduced.matches?0:-recoil*.21;
  blade.position.set(hero.position.x+.48+(reduced.matches?0:.19*dash),.80,.66);
  const swingAngle=water?(-1.26+.72*smooth((strike-.025)/.21)):-1.19;
  blade.material.rotation=reduced.matches?0:.74*prep+swingAngle*dash;
  if(water&&!reduced.matches)blade.position.y+=dash*.13;
  const poolFollows=smooth((life-.075)/.23);
  drawShadow.visible=!water&&life>.075&&life<action.windup+.40;
  drawShadow.position.x=T.MathUtils.lerp(heroX+.48,dummyX,poolFollows);
  drawShadow.position.z=T.MathUtils.lerp(.47,-.04,poolFollows);
  drawShadow.material.opacity=.71*poolFollows*(1-smooth((strike-.08)/.34));
  for(let i=0;i<contact.length;i++){
    const spark=contact[i],age=strike-i*.007,a=i*Math.PI*2/5+.42;
    spark.visible=life>=action.windup&&age>=0&&age<.14;
    spark.position.set(dummyX-.40+Math.cos(a)*(.035+age*1.25),.98+Math.sin(a)*(.03+age*.99),.72);
    spark.scale.set(.02,.07+age*.26,1);spark.rotation.z=a;
    spark.material.opacity=Math.max(0,.94-age*6.1);
    spark.material.color.setHex(water?0xe0f8fc:0xffdcbd);
  }
  flash.color.setHex(color);
  flash.intensity=$('localLight').checked?(recoil*(water?12:16)+prep*2.6):0;
  flash.position.x=phase===0?heroX+.37:dummyX;
  ring.material.color.setHex(color);
  ring.material.opacity=$('localLight').checked?recoil*.49:0;
  ring.scale.setScalar(.46+Math.min(.87,strike*1.55));
  const waveFade=smooth(strike/.105)*(1-smooth((strike-.17)/.46));
  const sweepFade=clamp(strike/.035,0,1)*clamp(1-strike*3.6,0,1);
  sweep.visible=!water&&life>=action.windup&&sweepFade>.005;
  if(sweep.visible)placeFrontEffect(sweep,dummyX-1.07,.95,.52,.42,-.11+strike*1.7);
  sweep.material.uniforms.fade.value=sweepFade*.96;
  wave.visible=waveFoam.visible=water&&life>=action.windup&&waveFade>.005;
  if(wave.visible){
    placeFrontEffect(wave,dummyX-.24,.51,.14,.42);
    placeFrontEffect(waveFoam,dummyX-.24,.52,.22,.47);
  }
  wave.scale.setScalar(.54+Math.min(.63,strike*3.58));
  waveFoam.scale.setScalar(.52+Math.min(.63,strike*3.40));
  wave.material.uniforms.fade.value=waveFade*.95;
  waveFoam.material.uniforms.fade.value=waveFade*.82;
  for(const mark of blossomMarks){
    mark.visible=!water&&life>=action.windup&&strike<.62;
    mark.scale.setScalar(.68+Math.min(.87,strike*3.5));
    mark.material.opacity=.63*Math.max(0,1-strike*1.72);
  }
  if(!water){
    battleDepthNormal.set(0,0,1).applyQuaternion(bcam.quaternion);
    flowerActorDepth=Math.max(hero.position.dot(battleDepthNormal),dummy.position.dot(battleDepthNormal));
  }
  for(let i=0;i<petalsHalo.length;i++){
    const mesh=petalsHalo[i],a=i*Math.PI*2/5+.06,scale=.38+Math.min(.61,strike*2.9);
    mesh.visible=!water&&life>=action.windup&&strike<.59;
    mesh.position.set(dummyX+Math.sin(a)*.69,1.50+Math.cos(a)*.45,-.53);
    if(!mesh.visible)continue;
    mesh.rotation.set(0,0,-a);
    mesh.scale.set(scale*1.13,scale,1);
    keepPetalInFront(mesh,.51+i*.013);
    mesh.material.opacity=clamp(strike/.09,0,1)*Math.max(0,.73-strike*.88);
  }
  for(let i=0;i<petals.length;i++){
    const {mesh,flowerMaterial,dropMaterial,u,v,w,k}=petals[i];
    const charge=phase===0&&i<(water?11:14);
    const delay=water?.098+v*.15:.047+v*.11;
    const age=strike-delay;
    const alive=life>=action.windup&&age>=0&&age<(water?.69:1.28)*(.65+k*.35);
    mesh.visible=(charge||alive)&&(!reduced.matches||i<29);
    if(!mesh.visible)continue;
    mesh.geometry=water?dropGeom:petalGeom;
    mesh.material=water?dropMaterial:flowerMaterial;
    if(charge){
      const a=u*6.28+life*8,r=(1-prep*.74)*(.28+v*.72);
      mesh.position.set(heroX+.46+Math.cos(a)*r,1.0+Math.sin(a)*r,.65+w*.12);
      mesh.scale.setScalar(.043+.065*k);
      mesh.material.opacity=.28+prep*.50;
    }else {
      const a=u*6.283, spread=2.55+v*2.72;
      mesh.position.set(
        dummyX+(water?.46+age*(2.65+v*3.2):Math.cos(a)*(.54+age*spread)),
        Math.max(.055,(water?1.20:.93)+v*.20+(water?3.1+w*3.7:1.23+w*1.88)*age-(water?5.8:2.6)*age*age),
        -.01+(water?(v-.48)*age*1.51:Math.sin(a)*(.31+age*spread*.58))
      );
      const size=(water?.044:.068)+(water?.073:.12)*k;
      mesh.scale.set(size*(water?.80:1.22),size*(water?1.9:1.0),1);
      mesh.material.opacity=(water?.78:.94)*Math.max(0,1-age*(water?1.51:.79));
    }
    if(water)mesh.rotation.set(0,0,-.76+v*.85+Math.max(0,age)*.93);
    else{
      mesh.rotation.set(v*2+t*w*2,k*2+t*u*3,w*5+t*v*2);
      keepPetalInFront(mesh,.24+w*.065);
    }
    if(water)dropMaterial.color.setHex(i%5===0?0xc8f3f9:i%2?0x87d6f1:0x5bb4dd);
  }
  if(!battle.userData.shadowReady){renderer.shadowMap.needsUpdate=true;battle.userData.shadowReady=true;}
  renderer.render(battle,bcam);
}
function farmFrame(t,alpha){
  for(const f of fireflies){
    f.mesh.visible=nighttime;
    f.mesh.position.set(f.x+Math.sin(t*.9+f.p)*.32,.29+.41*(.5+.5*Math.sin(t*1.55+f.p)),f.z+Math.cos(t*.68+f.p)*.31);
    f.mesh.material.opacity=.34+.56*(.5+.5*Math.sin(t*2+f.p));
  }
  matRing.color.set(won?'#dcff9a':'#ffe88c');
  matRing.opacity=won?.96:reduced.matches?.77:.72+.15*Math.sin(t*3);
  if(poseTick!==session.tick){poseTick=session.tick;poseAlpha=0;}
  poseAlpha=Math.max(poseAlpha,alpha);
  const x=T.MathUtils.lerp(lambPrevious.x,lambSim.x,poseAlpha);
  const z=T.MathUtils.lerp(lambPrevious.z,lambSim.z,poseAlpha);
  const gait=T.MathUtils.lerp(lambPrevious.gait,lambSim.gait,poseAlpha);
  const stride=T.MathUtils.lerp(lambPrevious.stride,lambSim.stride,poseAlpha);
  const wave=reduced.matches?0:Math.sin(gait)*stride;
  lambMesh.castShadow=!ph;
  lambMesh.receiveShadow=!ph;
  for(const {hoof} of lambLegs){hoof.castShadow=!ph;hoof.receiveShadow=!ph;}
  lambShadow.visible=!!ph&&fl.sun.castShadow;
  if(ph){
    updateFacing();
    const gaitFrame=Math.round(wave*2);
    if(gaitFrame!==pixelGait){pixelGait=gaitFrame;actorDirty=true;}
    fcam.layers.set(0);
    renderer.shadowMap.needsUpdate=farmShadowDirty;
    farmShadowDirty=false;
    renderer.setRenderTarget(pixelTarget);
    renderer.render(farm,fcam);
    if(actorDirty)renderActorLayer();
    actorProject.set(x,0,z).project(fcam).sub(actorAnchor);
    actorLayer.actorOffset.value.set(actorProject.x*pw*.5,actorProject.y*ph*.5,actorProject.z*.5);
    renderer.setRenderTarget(null);
    renderer.render(composite,orthoQuad);
  }else{
    lamb.position.set(x,0,z);
    poseLambLegs(wave);
    lamb.rotation.y=lambSim.yaw;
    fcam.layers.enable(ACTOR_LAYER);
    renderer.shadowMap.needsUpdate=true;
    renderer.render(farm,fcam);
  }
}
createLoop({
  session,
  rates:{baseHz:30,inputHz:30},
  maxBacklogTicks:30,
  getInput(){
    for(let i=0;i<keyLabel.length;i++){
      input.state.sampleInto(keyLabel[i],keySample);
      keyPacket[i]=(i<4?keySample.held:keySample.pressed)?1:0;
    }
    input.state.consume();
    return keyPacket;
  },
  render(frame){
    const alpha=clamp(frame.alpha??0,0,1), t=localTime+alpha/30;
    if(active==='battle')battleFrame(t);else farmFrame(t,alpha);
  },
  onError(error){
    worldmsg.textContent='목업 실행 중 문제가 발생했어. 새로고침으로 다시 열어 봐.';
    worldmsg.hidden=false;
    console.error(error);
  }
}).start();
