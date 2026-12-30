(()=>{
'use strict';
const defaults={focal:150,aperture:16,focus:8,rise:0,shift:0,tilt:0,swing:0,rearRise:0,rearShift:0,rearTilt:0,rearSwing:0};let s={...defaults},az=-0.65,el=0.53,drag=null,yaw=0,pitch=0,glassDrag=null;const $=id=>document.getElementById(id),scene=$('scene'),glass=$('glass');
const specs=[['focal','Focal length',65,300,5,'mm'],['aperture','Aperture',4,64,1,'ƒ/'],['focus','Focus distance',2,25,.5,'m'],['rise','Rise / fall',-35,35,1,'mm'],['shift','Shift',-35,35,1,'mm'],['tilt','Tilt',-12,12,.1,'°'],['swing','Swing',-12,12,.1,'°'],['rearRise','Rise / fall',-35,35,1,'mm'],['rearShift','Shift',-35,35,1,'mm'],['rearTilt','Tilt',-12,12,.1,'°'],['rearSwing','Swing',-12,12,.1,'°']];
function val(id,v){if(id==='aperture')return 'ƒ/'+v;return (v>0&&['rise','shift','tilt','swing','rearRise','rearShift','rearTilt','rearSwing'].includes(id)?'+':'')+v+(id==='focus'?' m':id==='tilt'||id==='swing'||id==='rearTilt'||id==='rearSwing'?'°':' mm');}
for(const [id,label,min,max,step] of specs){const parent=$(id==='focal'||id==='aperture'||id==='focus'?'lensControls':id.startsWith('rear')?'rearControls':'movementControls'),div=document.createElement('div');div.className='control';div.innerHTML=`<div class="control-top"><label for="${id}">${label}</label><output id="${id}Out"></output></div><input type="range" id="${id}" min="${min}" max="${max}" step="${step}"><div class="range-labels"><span>${val(id,min)}</span><span>${val(id,max)}</span></div>`;parent.append(div);$(id).addEventListener('input',e=>{s[id]=Number(e.target.value);update();});}
$('reset').onclick=()=>{s={...defaults};az=-.65;el=.53;yaw=0;pitch=0;update()};
scene.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};scene.setPointerCapture(e.pointerId)});scene.addEventListener('pointermove',e=>{if(!drag)return;az+=(e.clientX-drag.x)*.008;el=Math.max(.15,Math.min(1.3,el+(e.clientY-drag.y)*.008));drag={x:e.clientX,y:e.clientY};update()});scene.addEventListener('pointerup',()=>drag=null);scene.addEventListener('pointercancel',()=>drag=null);
glass.addEventListener('pointerdown',e=>{glassDrag={x:e.clientX,y:e.clientY};glass.setPointerCapture(e.pointerId)});glass.addEventListener('pointermove',e=>{if(!glassDrag)return;yaw=Math.max(-1.05,Math.min(1.05,yaw-(e.clientX-glassDrag.x)*.003));pitch=Math.max(-.8,Math.min(.8,pitch+(e.clientY-glassDrag.y)*.003));glassDrag={x:e.clientX,y:e.clientY};update()});glass.addEventListener('pointerup',()=>glassDrag=null);glass.addEventListener('pointercancel',()=>glassDrag=null);
function canvasCtx(canvas){const r=canvas.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,2),w=Math.max(1,Math.round(r.width*d)),h=Math.max(1,Math.round(r.height*d));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}const c=canvas.getContext('2d');c.setTransform(d,0,0,d,0,0);return {c,w:r.width,h:r.height};}
const objects=[];function poly(points,color){objects.push({points,color,center:points.reduce((a,p)=>a.map((v,i)=>v+p[i]/points.length),[0,0,0])});}function box(x,z,w,h,d,color,top,side){poly([[x-w/2,0,z-d/2],[x+w/2,0,z-d/2],[x+w/2,h,z-d/2],[x-w/2,h,z-d/2]],color);poly([[x+w/2,0,z-d/2],[x+w/2,0,z+d/2],[x+w/2,h,z+d/2],[x+w/2,h,z-d/2]],side);poly([[x-w/2,h,z-d/2],[x+w/2,h,z-d/2],[x+w/2,h,z+d/2],[x-w/2,h,z+d/2]],top);}
box(-2.8,13,2.1,3.1,1.5,'#e3cba7','#f1ddbe','#bfa886');box(-2.8,13,1,1.4,1.55,'#638070','#789787','#4e6c60');box(2.9,18,2.4,4.2,1.5,'#d3c2a6','#e4d6bc','#b3a58d');box(2.9,18,1,1.9,1.56,'#668275','#87a18d','#526c62');
function tree(x,z,scale){box(x,z,.18*scale,1.2*scale,.18*scale,'#8d765b','#a48c6f','#76654f');for(let i=0;i<3;i++){let y=(.65+i*.5)*scale,r=(1.1-i*.23)*scale;poly([[x-r,y,z],[x+r,y,z],[x,y+1.9*scale,z]],['#66876c','#759779','#86a586'][i]);}}
tree(-4.4,8,1);tree(4.2,11,1.3);tree(-5.1,19,1.6);tree(5.7,22,1.5);box(-.45,5.4,.65,.85,.65,'#ba8b65','#dfb992','#976d53');box(.65,9,.75,1.3,.75,'#d8af7a','#e7c99c','#b79166');box(-.2,15,1,1.7,1,'#a98268','#caa58a','#896b5b');
function polygon(c,points,fill,stroke,width=1){if(points.some(p=>!p||!Number.isFinite(p[0])||!Number.isFinite(p[1])))return;c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
function drawScene(m){const {c,w,h}=canvasCtx(scene);c.clearRect(0,0,w,h);c.fillStyle='#eef2e8';c.fillRect(0,0,w,h);const center=[0,0,9],scale=Math.min(w/23,h/19);function p(v){let x=v[0]-center[0],y=v[1]-center[1],z=v[2]-center[2];let X=x*Math.cos(az)-z*Math.sin(az),Z=x*Math.sin(az)+z*Math.cos(az);return [w*.5+X*scale,h*.63-(y*Math.cos(el)-Z*Math.sin(el))*scale];}
polygon(c,[[-10,0,0],[10,0,0],[10,0,25],[-10,0,25]].map(p),'#e1e9d9');for(let z=0;z<=24;z+=3){polygon(c,[[-10,0,z],[10,0,z]].map(p),null,'#cad9c8')}for(let x=-9;x<=9;x+=3)polygon(c,[[x,0,0],[x,0,25]].map(p),null,'#cad9c8');
let corners=(z)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>Optics.ray(m,x*Optics.filmWidth/2000,y*Optics.filmHeight/2000,z));let end=corners(20),origin=[m.shiftX,1.3+m.shiftY,0];const world=v=>Optics.toWorld(v,yaw,pitch);for(let i=0;i<4;i++)polygon(c,[p(world(origin)),p(world(end[i])),p(world(end[(i+1)%4]))],'#8caab317','#8ba9b480');
function focusPlane(z,color,stroke){const extent=5;let pts=[[-extent,-1],[extent,-1],[extent,5],[-extent,5]].map(([x,y])=>[x,y,z+(Optics.focusAt(m,x,y)-m.focus)]);for(const [bound,keep] of [[.2,1],[27,-1]]){const input=pts;pts=[];for(let i=0;i<input.length;i++){const a=input[i],b=input[(i+1)%input.length],insideA=keep*(a[2]-bound)>=0,insideB=keep*(b[2]-bound)>=0;if(insideA)pts.push(a);if(insideA!==insideB){const t=(bound-a[2])/(b[2]-a[2]);pts.push(a.map((v,j)=>v+(b[j]-v)*t));}}}if(pts.length>=3)polygon(c,pts.map(world).map(p),color,stroke)}function depthSurface(which){const steps=10;for(let ix=0;ix<steps;ix++)for(let iy=0;iy<steps;iy++){const x=-5+10*ix/steps,y=-1+6*iy/steps,dx=10/steps,dy=6/steps;const points=[[x,y],[x+dx,y],[x+dx,y+dy],[x,y+dy]].map(([a,b])=>{const d=Optics.depthAt(m,a,b);return d?[a,b,Math.max(.2,Math.min(27,d[which]))]:null});if(points.every(Boolean))polygon(c,points.map(world).map(p),'#83ad8d16','#91b89c18');}}depthSurface('near');depthSurface('far');focusPlane(m.focus,'#e7b45e35','#d3a05a');
[...objects].sort((a,b)=>b.center[2]-a.center[2]).forEach(o=>polygon(c,o.points.map(p),o.color,'#546c5620'));boxCamera();function boxCamera(){const body=[[-.55,.7,-.4],[.55,.7,-.4],[.55,1.8,-.4],[-.55,1.8,-.4]];polygon(c,body.map(world).map(p),'#334b3e','#233a30');const lens=[[-.32,1,.3],[.32,1,.3],[.32,1.6,.3],[-.32,1.6,.3]];polygon(c,[body[0],body[1],lens[1],lens[0]].map(world).map(p),'#5b705b');polygon(c,[body[1],body[2],lens[2],lens[1]].map(world).map(p),'#405d4b');polygon(c,lens.map(world).map(p),'#294538','#d4b17c');const q=p(world([0,1.3,.32]));c.fillStyle='#d3b27c';c.beginPath();c.arc(q[0],q[1],3,0,Math.PI*2);c.fill();}}
function drawGlass(m){
  const {c,w,h}=canvasCtx(glass);c.clearRect(0,0,w,h);
  const local=v=>Optics.toCamera(v,yaw,pitch);
  function project(v){const q=Optics.project(m,v[0],v[1],v[2]);return [w*(.5+q.x/(Optics.filmWidth/1000)),h*(.5-q.y/(Optics.filmHeight/1000))];}
  const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#b8d0c5');sky.addColorStop(1,'#dae1ce');c.fillStyle=sky;c.fillRect(0,0,w,h);
  const a=project(local([-1000000,1.3,1000000])),b=project(local([1000000,1.3,1000000]));
  const horizon=x=>a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
  const ground=c.createLinearGradient(0,0,0,h);ground.addColorStop(0,'#b3c3a1');ground.addColorStop(1,'#7e9d79');polygon(c,[[0,horizon(0)],[w,horizon(w)],[w,h],[0,h]],ground);
  function clipNear(pts){const out=[],near=.2;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],aIn=a[2]>=near,bIn=b[2]>=near;if(aIn)out.push(a);if(aIn!==bIn){const t=(near-a[2])/(b[2]-a[2]);out.push(a.map((v,j)=>v+(b[j]-v)*t));}}return out;}
  function line(a,b){a=local(a);b=local(b);if(a[2]<.2&&b[2]<.2)return;if(a[2]<.2||b[2]<.2){const t=(.2-a[2])/(b[2]-a[2]),v=a.map((n,i)=>n+(b[i]-n)*t);if(a[2]<.2)a=v;else b=v;}polygon(c,[project(a),project(b)],null,'#e3e8d340');}
  for(let z=3;z<=24;z+=3)line([-12,0,z],[12,0,z]);for(let x=-10;x<=10;x+=2)line([x,0,2],[x,0,30]);
  const visible=objects.map(o=>{const points=clipNear(o.points.map(local));return {points,color:o.color,center:points.length?points[0].map((_,i)=>points.reduce((sum,p)=>sum+p[i],0)/points.length):[0,0,-1]};}).filter(o=>o.points.length>=3).sort((a,b)=>b.center[2]-a.center[2]);
  visible.forEach(o=>drawFocusedFace(c,o,m,project));
  c.strokeStyle='#ffffff24';c.lineWidth=1;c.beginPath();c.moveTo(w/3,0);c.lineTo(w/3,h);c.moveTo(w*2/3,0);c.lineTo(w*2/3,h);c.moveTo(0,h/3);c.lineTo(w,h/3);c.moveTo(0,h*2/3);c.lineTo(w,h*2/3);c.stroke();
}
// Sample focus across each surface instead of applying one blur to an entire object face.
function drawFocusedFace(c,object,m,project){
  const pts=object.points,steps=5;
  const baseBlur=Optics.blur(m,...object.center);c.save();c.filter=`blur(${Math.min(8,Math.max(0,(baseBlur-.05)*30))}px)`;polygon(c,pts.map(project),object.color);c.restore();
  function triangle(a,b,d){
    const point=(u,v)=>a.map((n,i)=>n+(b[i]-n)*u+(d[i]-n)*v);
    function tile(vertices){const center=vertices[0].map((_,i)=>vertices.reduce((sum,p)=>sum+p[i],0)/vertices.length);const blur=Optics.blur(m,...center);const clip=vertices.map(project);c.save();c.beginPath();clip.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.clip();c.filter=`blur(${Math.min(8,Math.max(0,(blur-.05)*30))}px)`;polygon(c,pts.map(project),object.color);c.restore();}
    for(let i=0;i<steps;i++)for(let j=0;j<steps-i;j++){
      const u=i/steps,v=j/steps,n=1/steps;
      tile([point(u,v),point(u+n,v),point(u,v+n)]);
      if(i+j<steps-1)tile([point(u+n,v),point(u+n,v+n),point(u,v+n)]);
    }
  }
  for(let i=1;i<pts.length-1;i++)triangle(pts[0],pts[i],pts[i+1]);
}
function drawCamera(m){
  const {c,w,h}=canvasCtx($('cameraModel'));c.clearRect(0,0,w,h);
  const tilt=s.tilt*Math.PI/180,swing=s.swing*Math.PI/180;
  const back=[[-.0635,-.0508],[.0635,-.0508],[.0635,.0508],[-.0635,.0508]].map(([x,y])=>[m.back[0]+x*m.u[0]+y*m.v[0],m.back[1]-1.3+x*m.u[1]+y*m.v[1],x*m.u[2]+y*m.v[2]]);
  function front(x,y){const yt=y*Math.cos(tilt),zt=y*Math.sin(tilt);return [m.shiftX+x*Math.cos(swing)+zt*Math.sin(swing),m.shiftY+yt,m.image-x*Math.sin(swing)+zt*Math.cos(swing)];}
  const face=[front(-.057,-.045),front(.057,-.045),front(.057,.045),front(-.057,.045)];
  const usable=h-30,row=usable/3,unit=Math.min((row-25)/.19,(w-48)/.18),lengthScale=(w-58)/.43;
  const rearColor='#4e7394',frontColor='#bd7950',grid='#dce6db';
  const projections=[v=>[w*.5+v[0]*unit,row*.5+4-v[1]*unit],v=>[30+(v[2]+.025)*lengthScale,row*1.5+4-v[1]*unit],v=>[30+(v[2]+.025)*lengthScale,row*2.5+4-v[0]*unit]];
  c.font='600 9px Segoe UI, sans-serif';c.textBaseline='top';
  ['FRONT VIEW','SIDE VIEW','TOP VIEW'].forEach((label,i)=>{c.fillStyle='#718374';c.fillText(label,10,i*row+9);if(i){c.strokeStyle=grid;c.lineWidth=1;c.beginPath();c.moveTo(10,i*row);c.lineTo(w-10,i*row);c.stroke();}});
  c.font='9px Segoe UI, sans-serif';c.fillStyle=rearColor;c.fillText('REAR',w-88,9);c.fillStyle=frontColor;c.fillText('FRONT',w-48,9);
  function line(a,b,color,width=1,dash=[]){c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();c.setLineDash([]);}
  function path(pts,projection,color,width=2){const p=pts.map(projection);c.strokeStyle=color;c.lineWidth=width;c.beginPath();p.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.closePath();c.stroke();}
  // Front view overlays the standards; side and top show their separation and lean.
  const frontView=projections[0];line(frontView([-.09,0,0]),frontView([.09,0,0]),grid,1,[3,3]);line(frontView([0,-.08,0]),frontView([0,.08,0]),grid,1,[3,3]);
  path(back,frontView,rearColor,2);path(face,frontView,frontColor,2);
  let center=frontView(front(0,0));c.strokeStyle=frontColor;c.lineWidth=1.5;c.beginPath();c.arc(center[0],center[1],Math.max(3,Math.min(10,(s.focal/s.aperture)*.23)),0,Math.PI*2);c.stroke();
  for(let i=1;i<3;i++){
    const project=projections[i],planeY=row*(i+.5)+4;
    line([19,planeY],[w-18,planeY],grid,1,[3,3]);
    const mid=(a,b)=>a.map((value,k)=>(value+b[k])/2);
    const endpoints=points=>i===1?[mid(points[0],points[1]),mid(points[3],points[2])]:[mid(points[0],points[3]),mid(points[1],points[2])];
    const rearLine=endpoints(back).map(project),frontLine=endpoints(face).map(project);
    line(rearLine[0],frontLine[0],'#bacabe',1);line(rearLine[1],frontLine[1],'#bacabe',1);
    line(rearLine[0],rearLine[1],rearColor,2.5);line(frontLine[0],frontLine[1],frontColor,2.5);
    const b=project([(m.back[0]),m.back[1]-1.3,0]),f=project(front(0,0));
    c.fillStyle=rearColor;c.beginPath();c.arc(...b,2,0,Math.PI*2);c.fill();c.fillStyle=frontColor;c.beginPath();c.arc(...f,2,0,Math.PI*2);c.fill();
  }
  $('extensionValue').textContent='Extension '+(m.image*1000).toFixed(0)+' mm';$('apertureValue').textContent='ƒ/'+s.aperture;
}
function update(){for(const [id] of specs){$(id).value=s[id];$(id+'Out').textContent=val(id,s[id]);}let m=Optics.model(s);$('fovValue').textContent=Optics.fov(m).toFixed(1)+'°';$('focusValue').textContent=s.focus.toFixed(1)+' m';drawScene(m);drawGlass(m);drawCamera(m)}window.addEventListener('resize',update);update();
let installEvent;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;$('install').hidden=false});$('install').onclick=async()=>{if(installEvent){await installEvent.prompt();installEvent=null;$('install').hidden=true}};window.addEventListener('appinstalled',()=>{$('install').hidden=true});if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(console.error);
})();











