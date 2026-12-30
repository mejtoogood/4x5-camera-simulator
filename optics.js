(function(root){
  const filmWidth=127,filmHeight=101.6,coc=0.1;
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  function model(s){
    const f=s.focal/1000,distance=Math.max(s.focus,f+0.01),image=f*distance/(distance-f),tilt=s.tilt*Math.PI/180,swing=s.swing*Math.PI/180;
    const rt=(s.rearTilt||0)*Math.PI/180,rs=(s.rearSwing||0)*Math.PI/180,ct=Math.cos(rt),st=Math.sin(rt),cs=Math.cos(rs),ss=Math.sin(rs);
    const u=[cs,0,-ss],v=[ss*st,ct,cs*st],normal=[ss*ct,-st,cs*ct];
    const lens=[s.shift/1000,1.3+s.rise/1000,0],back=[(s.rearShift||0)/1000,1.3+(s.rearRise||0)/1000,-image];
    const d=dot(normal,lens.map((n,i)=>n-back[i]));
    return {f,image,focus:distance,slopeY:-distance*Math.tan(tilt)/f,slopeX:-distance*Math.tan(swing)/f,shiftX:lens[0],shiftY:lens[1]-1.3,aperture:s.aperture,lens,back,u,v,normal,d};
  }
  function focusAt(m,x,y){const {f,d,normal:n,lens}=m;const denominator=d-f*n[2];if(Math.abs(denominator)<1e-9)return 1e9;return f*(d+n[0]*(x-lens[0])+n[1]*(y-lens[1]))/denominator+m.slopeX*x+m.slopeY*(y-1.3);}
  function blur(m,x,y,z){const target=focusAt(m,x,y);const inverseTarget=Math.abs(target)<1e-9?1e9:1/target;const imageAtTarget=m.f/(1-m.f*inverseTarget),vz=m.f*z/(z-m.f);return Math.abs((m.f/m.aperture)*(imageAtTarget-vz)/vz)*1000;}
  function depthAt(m,x,y){const focus=focusAt(m,x,y);if(!Number.isFinite(focus)||focus<=m.f)return null;const k=coc*m.aperture/(m.f*1000),delta=k*(focus-m.f),near=focus*m.f/(m.f+delta),farDen=m.f-delta;return {near,far:farDen>0?focus*m.f/farDen:Infinity};}
  function limits(m){const f=m.f*1000,d=m.focus*1000,h=f*f/(m.aperture*coc)+f;const near=h*d/(h+d-f),far=h>d-f?h*d/(h-d+f):Infinity;return {near:near/1000,far:far/1000};}
  function project(m,x,y,z){const q=[x-m.lens[0],y-m.lens[1],z],den=dot(m.normal,q),t=-m.d/(Math.abs(den)<1e-9?1e-9:den),hit=q.map((v,i)=>m.lens[i]+t*v-m.back[i]);return {x:-dot(hit,m.u),y:-dot(hit,m.v)};}
  function ray(m,filmX,filmY,z){const film=m.back.map((b,i)=>b-filmX*m.u[i]-filmY*m.v[i]),scale=z/(-film[2]);return [m.lens[0]+(m.lens[0]-film[0])*scale,m.lens[1]+(m.lens[1]-film[1])*scale,z];}
  function fov(m){const a=ray(m,-filmWidth/2000,0,100),b=ray(m,filmWidth/2000,0,100);return (Math.atan2(b[0]-m.lens[0],100)-Math.atan2(a[0]-m.lens[0],100))*180/Math.PI;}
  function toWorld([x,y,z],yaw,pitch){y-=1.3;const cp=Math.cos(pitch),sp=Math.sin(pitch),cy=Math.cos(yaw),sy=Math.sin(yaw),forward=z*cp-y*sp;return [x*cy+forward*sy,1.3+y*cp+z*sp,-x*sy+forward*cy];}
  function toCamera([x,y,z],yaw,pitch){y-=1.3;const cp=Math.cos(pitch),sp=Math.sin(pitch),cy=Math.cos(yaw),sy=Math.sin(yaw),right=x*cy-z*sy,forward=x*sy+z*cy;return [right,1.3+y*cp-forward*sp,y*sp+forward*cp];}
  const api={model,focusAt,blur,depthAt,limits,fov,project,ray,toWorld,toCamera,filmWidth,filmHeight};if(typeof module!=='undefined')module.exports=api;root.Optics=api;
})(typeof window!=='undefined'?window:globalThis);
