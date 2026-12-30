(function(root){
  const filmWidth=127,filmHeight=101.6,coc=0.1;
  function model(s){const f=s.focal/1000, distance=Math.max(s.focus,f+0.01), image=f*distance/(distance-f), tilt=s.tilt*Math.PI/180, swing=s.swing*Math.PI/180; return {f,image,focus:distance,slopeY:-distance*Math.tan(tilt)/f,slopeX:-distance*Math.tan(swing)/f,shiftX:s.shift/1000,shiftY:s.rise/1000,aperture:s.aperture};}
  function focusAt(m,x,y){return Math.max(m.f+0.01,m.focus+m.slopeX*x+m.slopeY*(y-1.3));}
  function blur(m,x,y,z){const target=focusAt(m,x,y); const v=m.f*target/(target-m.f); const vz=m.f*z/(z-m.f);return Math.abs((m.f/m.aperture)*(v-vz)/vz)*1000;}
  function limits(m){const f=m.f*1000, d=m.focus*1000, h=f*f/(m.aperture*coc)+f;const near=h*d/(h+d-f),far=h>d-f?h*d/(h-d+f):Infinity;return {near:near/1000,far:far/1000};}
  function fov(m){return 2*Math.atan((filmWidth/1000)/(2*m.image))*180/Math.PI;}
  // Upright film coordinates relative to the fixed rear standard, in metres.
  function project(m,x,y,z){return {x:(x-m.shiftX)*m.image/z-m.shiftX,y:(y-1.3-m.shiftY)*m.image/z-m.shiftY};}
  function ray(m,filmX,filmY,z){return [m.shiftX+(filmX+m.shiftX)*z/m.image,1.3+m.shiftY+(filmY+m.shiftY)*z/m.image,z];}
  function toWorld([x,y,z],yaw,pitch){y-=1.3;const cp=Math.cos(pitch),sp=Math.sin(pitch),cy=Math.cos(yaw),sy=Math.sin(yaw),forward=z*cp-y*sp;return [x*cy+forward*sy,1.3+y*cp+z*sp,-x*sy+forward*cy];}
  function toCamera([x,y,z],yaw,pitch){y-=1.3;const cp=Math.cos(pitch),sp=Math.sin(pitch),cy=Math.cos(yaw),sy=Math.sin(yaw),right=x*cy-z*sy,forward=x*sy+z*cy;return [right,1.3+y*cp-forward*sp,y*sp+forward*cp];}
  const api={model,focusAt,blur,limits,fov,project,ray,toWorld,toCamera,filmWidth,filmHeight};if(typeof module!=='undefined')module.exports=api;root.Optics=api;
})(typeof window!=='undefined'?window:globalThis);
