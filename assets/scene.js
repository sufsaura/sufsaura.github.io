import * as THREE from './three.module.min.js';
(function(){
var canvas=document.getElementById('scene'),fb=document.getElementById('scene-fallback');
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var renderer;
try{renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:true,powerPreference:'high-performance'});}catch(e){canvas.style.display='none';return;}
if(fb)fb.style.display='none';
var small=Math.min(innerWidth,innerHeight)<700;
renderer.setPixelRatio(Math.min(devicePixelRatio||1,small?1.5:2));
var scene=new THREE.Scene();
var BG=0x060A14;scene.background=new THREE.Color(BG);scene.fog=new THREE.Fog(BG,18,52);
var camera=new THREE.PerspectiveCamera(52,1,.1,120);
var N=small?18:30,S=1.15,count=N*N;
var geo=new THREE.BoxGeometry(.86,1,.86);geo.translate(0,.5,0);
var mat=new THREE.MeshStandardMaterial({roughness:.38,metalness:.35});
var mesh=new THREE.InstancedMesh(geo,mat,count);scene.add(mesh);
scene.add(new THREE.AmbientLight(0x8890b8,.65));
var key=new THREE.DirectionalLight(0xffffff,1.1);key.position.set(10,20,8);scene.add(key);
var glow=new THREE.PointLight(0xE7B955,60,40);glow.position.set(0,6,0);scene.add(glow);
var base=new Float32Array(count),ph=new Float32Array(count);
var seed=7;function rnd(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646;}
for(var i=0;i<N;i++)for(var j=0;j<N;j++){
 var x=(i-N/2)/N,z=(j-N/2)/N,d=Math.sqrt(x*x+z*z);
 var n=.5+.5*Math.sin(x*9+1.3)*Math.cos(z*7-.6);n=n*n;
 var h=.25+rnd()*1.6+n*3.2*(1-Math.min(d*1.5,1));
 if(rnd()>.93)h+=2.5+rnd()*2.5;
 base[i*N+j]=h;ph[i*N+j]=rnd()*6.28;}
base[Math.floor(N/2)*N+Math.floor(N/2)+1]=11;
var cA=new THREE.Color(),cB=new THREE.Color(),tmp=new THREE.Color(),m4=new THREE.Matrix4(),pos=new THREE.Vector3(),q=new THREE.Quaternion(),sc=new THREE.Vector3();
function readAccent(){var cs=getComputedStyle(document.documentElement);cA.set(cs.getPropertyValue('--ac').trim()||'#E7B955');cB.set(cs.getPropertyValue('--ac2').trim()||'#4FD1C5');glow.color.copy(cA);}
readAccent();window.addEventListener('accent',readAccent);
// floating particles
var P=small?120:260,pg=new THREE.BufferGeometry(),pp=new Float32Array(P*3);
for(var k=0;k<P;k++){pp[k*3]=(rnd()-.5)*50;pp[k*3+1]=rnd()*16+1;pp[k*3+2]=(rnd()-.5)*50;}
pg.setAttribute('position',new THREE.BufferAttribute(pp,3));
var pm=new THREE.PointsMaterial({size:.12,color:0xffffff,transparent:true,opacity:.7});
var pts=new THREE.Points(pg,pm);scene.add(pts);
var mx=0,my=0,tmx=0,tmy=0,prog=0,tprog=0;
addEventListener('pointermove',function(e){tmx=e.clientX/innerWidth-.5;tmy=e.clientY/innerHeight-.5;},{passive:true});
function onScroll(){var h=document.documentElement,m=h.scrollHeight-h.clientHeight;tprog=m>0?h.scrollTop/m:0;}
addEventListener('scroll',onScroll,{passive:true});onScroll();
function resize(){var w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
addEventListener('resize',resize);resize();
var t0=performance.now(),run=true;
document.addEventListener('visibilitychange',function(){run=!document.hidden;if(run)requestAnimationFrame(frame);});
function frame(now){
 if(!run)return;
 var t=reduce?0:(now-t0)/1000;
 prog+=(tprog-prog)*.06;mx+=(tmx-mx)*.05;my+=(tmy-my)*.05;
 for(var i=0;i<N;i++)for(var j=0;j<N;j++){
  var id=i*N+j;
  var h=base[id]*(.78+.22*Math.sin(t*.9+ph[id]))+.35*Math.sin(t*1.4+i*.5+j*.4);
  h=Math.max(.15,h);
  pos.set((i-N/2)*S,0,(j-N/2)*S);sc.set(1,h,1);
  m4.compose(pos,q,sc);mesh.setMatrixAt(id,m4);
  tmp.copy(cB).lerp(cA,Math.min(h/6,1));mesh.setColorAt(id,tmp);}
 mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
 var a=.5+prog*Math.PI*1.7+mx*.5,R=24-prog*8,H=8+prog*10+my*3;
 camera.position.set(Math.sin(a)*R,H,Math.cos(a)*R);camera.lookAt(0,1.8+prog*2,0);
 glow.position.set(Math.sin(t*.4)*8,6,Math.cos(t*.4)*8);
 pts.rotation.y=t*.02;
 renderer.render(scene,camera);
 if(!reduce)requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
if(reduce){addEventListener('scroll',function(){requestAnimationFrame(frame);},{passive:true});}
})();
