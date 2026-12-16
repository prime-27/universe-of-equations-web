const view=el("world");
const renderFrame=createSceneRenderer(view);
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
function draw(){
  renderFrame({yaw,pitch,zoom,clock,params,experiment});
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
