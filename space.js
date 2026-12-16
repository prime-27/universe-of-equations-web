const view=el("world");
const pen=view.getContext("2d");
const tau=2*Math.PI;
const mint="#75e1d3", gold="#ffbd70", blue="#85aaff";
let yaw,pitch,zoom,clock,paused,params,experiment;
const models=[
  ["3D surface","gradient","z = A sin(kx) cos(ky)","Explore ridges, valleys and stationary points on a two-variable function.",[["Amplitude",.1,2,1],["Frequency",.2,3,1.5]]],
  ["Spacetime curvature","relativity","z = 2√[rₛ(r − rₛ)]","Flamm’s paraboloid shows a spatial slice outside a spherical mass. The vertical coordinate represents embedding depth.",[["Schwarzschild radius",.2,2,1]]],
  ["Planetary orbit","kepler","M = E − e sin E","A planet moves around one focus of an ellipse. Its changing speed follows Kepler’s equation in normalized units.",[["Eccentricity",0,.88,.5],["Semimajor axis",1,3,2.2]]],
  ["Quantum probability cloud","schrodinger","|ψ₁ₛ|² ∝ exp(−2r/a)","Each point samples a hydrogen 1s position. The cloud is stationary. Playback rotates the view.",[["Orbital scale",.3,1.3,.85]]],
  ["Electric field","maxwell","E ∝ Σ qᵢ rᵢ / |rᵢ|³","Arrows show field direction in the plane of two point charges. Arrow lengths are compressed near the charges.",[["Second charge",-2,2,-1],["Half separation",.5,2.5,1.5]]],
  ["Magnetic field","maxwell-full","B = μ₀I / (2πr)","The field circles a long straight wire. Reverse the current to reverse the direction of the arrows.",[["Current",-3,3,1.5]]],
  ["Fluid flow","navier-stokes","v(r) = v₀ [1 − (r/R)²]","Steady laminar flow through a pipe. Fluid near the wall travels more slowly than fluid at the center.",[["Center speed",.1,3,1.5],["Radius",.5,2,1.4]]],
  ["Wave interference","waves","z = A[sin(kr₁−ωt) + sin(kr₂−ωt+φ)]","Two coherent sources with constant amplitude. Adjust phase and separation to move the nodal lines.",[["Phase (rad)",0,6.28,0],["Half separation",.2,2.8,1.3],["Wave number",1,6,4]]]
];
models.forEach(([label],i)=>el("model").add(new Option(label,i)));
function reset(){
  yaw=-.55; pitch=.6; zoom=1; clock=0;
  experiment=Number(el("model").value);
  const [,id,law,note,controls]=models[experiment];
  el("law").textContent=law;
  el("read").href="./#eq="+id;
  el("explain").textContent=note;
  paused=[0,1,4,5].includes(experiment);
  el("motion").textContent=paused?"Rotate":"Pause";
  params=controls.map(row=>row[3]);
  el("sliders").replaceChildren(...controls.map(([label,min,max,value],i)=>{
    const wrap=document.createElement("label");
    const out=document.createElement("output");
    const input=document.createElement("input");
    Object.assign(input,{type:"range",min,max,step:.01,value});
    input.setAttribute("aria-label",label);
    input.oninput=()=>{out.value=input.value;params[i]=+input.value;draw();};
    out.value=value;
    wrap.append(label,out,input);
    return wrap;
  }));
  draw();
}
function project(x,y,z){
  const along=x*Math.sin(yaw)+y*Math.cos(yaw);
  const depth=along*Math.cos(pitch)+z*Math.sin(pitch);
  const scale=80*zoom/(1-depth/22);
  return [480+scale*(x*Math.cos(yaw)-y*Math.sin(yaw)),360+scale*(along*Math.sin(pitch)-z*Math.cos(pitch))];
}
function line(points,color,width=1){
  pen.beginPath();
  for(const point of points)pen.lineTo(...project(...point));
  pen.strokeStyle=color;
  pen.lineWidth=width;
  pen.stroke();
}
function point(pos,r,color){
  const [x,y]=project(...pos);
  pen.beginPath();pen.arc(x,y,r*zoom,0,tau);
  pen.fillStyle=color;pen.fill();
}
function curve(count,fn,color,width){
  line(Array.from({length:count+1},(_,i)=>fn(i/count)),color,width);
}
function arrow(x,y,z,u,v,color){
  line([[x,y,z],[x+u,y+v,z]],color,2);
  line([[x+.65*u+.2*v,y+.65*v-.2*u,z],[x+u,y+v,z],[x+.65*u-.2*v,y+.65*v+.2*u,z]],color,2);
}
const cloud=Array.from({length:4500},()=>{
  const r=-Math.log(Math.random()*Math.random()*Math.random())/2;
  const z=2*Math.random()-1;
  const a=tau*Math.random();
  const s=r*Math.sqrt(1-z*z);
  return [s*Math.cos(a),s*Math.sin(a),r*z];
});
function draw(){
  const [a,b,k]=params;
  pen.clearRect(0,0,960,720);
  for(let j=-4;j<=4;j++){
    line([[j,-4,-2.25],[j,4,-2.25]],"#233348");
    line([[-4,j,-2.25],[4,j,-2.25]],"#233348");
  }
  if(experiment===0 || experiment===7){
    function surface(x,y){
      const wave=d=>k*Math.hypot(x+d,y)-clock*3;
      const z=experiment===0?a*Math.sin(b*x)*Math.cos(b*y):
        .36*(Math.sin(wave(b))+Math.sin(wave(-b)+a));
      return [x,y,z];
    }
    for(let i=-24;i<=24;i++){
      curve(80,t=>surface(i/7,7*t-3.5),mint+"99",1.3);
      curve(80,t=>surface(7*t-3.5,i/7),blue+"aa",1.4);
    }
    if(experiment===7)for(const x of [-b,b])point(surface(x,0),7,gold);
  } else if(experiment===1){
    function slice(t,theta){
      const r=a+(3.8-a)*t*t;
      return [r*Math.cos(theta),r*Math.sin(theta),2*Math.sqrt(a*(r-a))-2];
    }
    for(let j=0;j<=32;j++){
      curve(100,t=>slice(j/32,t*tau),j?mint+"bd":gold,j?1.3:4);
      curve(48,t=>slice(t,j*tau/32),blue+"aa");
    }
  } else if(experiment===2){
    const orbit=E=>[b*(Math.cos(E)-a),b*Math.sqrt(1-a*a)*Math.sin(E),0];
    const M=clock*2/b**1.5%tau;
    let E=Math.PI;
    for(let j=0;j<10;j++)E-=(E-a*Math.sin(E)-M)/(1-a*Math.cos(E));
    curve(150,t=>orbit(t*tau),mint,2);
    line([[0,0,0],orbit(E)],blue);
    point([0,0,0],22,gold);point(orbit(E),11,blue);
  } else if(experiment===3){
    for(const xyz of cloud)point(xyz.map(n=>n*a),1.8,"#76dafa77");
    point([0,0,0],5,gold);
  } else if(experiment===4){
    for(let i=-7;i<=7;i++)for(let j=-7;j<=7;j++){
      const x=i/2,y=j/2;
      let u=0,v=0;
      for(const [offset,q] of [[-b,1],[b,a]]){
        const factor=q/Math.max(.01,Math.hypot(x-offset,y))**3;
        u+=factor*(x-offset);v+=factor*y;
      }
      const length=Math.hypot(u,v);
      if(length>0)arrow(x,y,0,u*.36/(length+.04),v*.36/(length+.04),mint);
    }
    point([-b,0,0],12,gold);point([b,0,0],12,a===0?"gray":a>0?gold:blue);
  } else if(experiment===5){
    line([[0,0,-3],[0,0,3]],gold,6);
    if(a)for(let r=.6;r<=3.6;r+=.6){
      curve(90,t=>[r*Math.cos(t*tau),r*Math.sin(t*tau),0],blue,Math.min(5,Math.abs(a)/r*2));
      for(let j=0;j<6;j++){
        const t=j*tau/6;
        const s=Math.sign(a)*.38;
        arrow(r*Math.cos(t),r*Math.sin(t),0,-s*Math.sin(t),s*Math.cos(t),mint);
      }
    }
  } else {
    for(let j=-3;j<=3;j++)curve(72,t=>[j,b*Math.cos(t*tau),b*Math.sin(t*tau)],blue+"77");
    for(let j=0;j<160;j++){
      const r=Math.sqrt(j/160), angle=j*2.4;
      const speed=a*(1-r*r);
      const x=(j*1.618+clock*speed)%6-3;
      const y=r*b*Math.cos(angle),z=r*b*Math.sin(angle);
      line([[x,y,z],[x+.12*speed,y,z]],mint,3);
      point([x,y,z],2,gold);
    }
  }
}
let drag;
view.onpointerdown=e=>{drag=[e.clientX,e.clientY];view.setPointerCapture(e.pointerId);};
view.onlostpointercapture=()=>{drag=null;};
view.onpointermove=e=>{
  if(!drag)return;
  yaw+=(e.clientX-drag[0])*.01;
  pitch=Math.max(-1.55,Math.min(1.55,pitch+(e.clientY-drag[1])*.01));
  drag=[e.clientX,e.clientY];
  draw();
};
view.onwheel=e=>{e.preventDefault();zoom=Math.max(.4,Math.min(3,zoom*Math.exp(-e.deltaY*.001)));draw();};
el("model").onchange=reset;
el("reset").onclick=reset;
el("motion").onclick=()=>{
  paused=!paused;
  el("motion").textContent=paused?"Play":"Pause";
};
reset();
let previous=0;
function animate(now){
  requestAnimationFrame(animate);
  if(now-previous<32)return;
  const dt=Math.min(.1,(now-previous)/1000);
  previous=now;
  if(paused || el("studio").hidden)return;
  clock+=dt;
  if([0,1,3,4,5].includes(experiment)&&!drag)yaw+=.28*dt;
  draw();
}
requestAnimationFrame(animate);
