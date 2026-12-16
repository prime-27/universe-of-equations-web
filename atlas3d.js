// Bind each scene to the variables of the selected equation.
const atlas3D=(()=>{
  const models=new Map();
  function add(keys,experiment,values,note,zoom=1){
    for(const key of keys)models.set(key,{experiment,values,note,zoom});
  }
  const radians=deg=>deg*Math.PI/180;
  add(["Weak deflection"],8,p=>[p.probe],
    "Parallel rays pass the lens at the same impact distance. The gold ray bends away from the dashed straight path. Distances are schematic.",.84);
  add(["Einstein angle"],13,p=>[p.probe],
    "An aligned source and observer lie on opposite sides of the lens. View along their axis to see the Einstein ring.");
  add(["Sphere surface","Sphere volume","Solid sphere inertia"],9,p=>[p.probe],"Rotate the sphere to compare latitude circles with its equator.");
  add(["Cylinder volume"],10,p=>[p.probe,3],"The gold segment marks the radius. The mesh wraps around the central axis.");
  add(["Solid disk inertia"],10,p=>[p.probe,.12],"The disk turns about its symmetry axis. The gold segment marks its radius.");
  add(["Cone volume"],11,p=>[p.probe,3],"Circular slices narrow toward the apex. The height is fixed at 3.");
  add(["Disk method"],11,p=>[p.probe,p.probe],"Revolve y = x around its axis. Each circular slice has radius x.");
  add(["Torus volume"],12,p=>[p.probe],"A circular tube sweeps around an axis at a fixed major radius of 5.");
  add(["Cross magnitude","Dot product","Unit vector","Projection"],15,p=>[p.probe],
    "Gold and green are unit vectors. The pink perpendicular shows their cross product at double scale.",.77);
  add(["euler-characteristic"],16,p=>[p.probe],"Count the vertices and edges of a pyramid as you change its base.");
  add(["Two by two determinant"],17,p=>[p.probe],"The parallelogram spans the two column vectors. The gold normal changes direction with the sign of the determinant.",.76);
  add(["gradient"],26,p=>[p.probe],"The gold points trace successive steps down x² from x = 4 toward zero.",.85);
  add(["relativity"],1,p=>[p.mass/7],"Flamm’s embedding of a nonrotating spatial slice. Mass changes the throat radius. Spin is omitted.",.86);
  add(["Gravitational potential","Gravitational field magnitude","Potential energy"],18,p=>[3/p.probe],
    "Illustrative potential well. The depth marker scales with inverse distance.",.85);
  add(["kepler","Specific energy","Mean motion"],2,p=>[.5,p.probe],
    "The central body is at a focus. A larger semimajor axis increases the period. Large orbits are scaled to fit.");
  add(["Periapsis","Apoapsis","Semilatus rectum"],2,p=>[p.probe,2],
    "Vary eccentricity while holding the semimajor axis fixed. The planet moves faster near the star.");
  add(["Kepler equation","Radius from eccentric anomaly"],2,p=>[.5,2,p.probe],
    "The slider positions the planet by eccentric anomaly E. Drag to inspect the orbit plane.");
  add(["Orbit shape"],2,p=>[.5,2,2*Math.atan2(Math.sqrt(.5)*Math.sin(p.probe/2),Math.sqrt(1.5)*Math.cos(p.probe/2))],
    "The true anomaly is measured from the focus. Move the slider to place the planet.");
  add(["Bohr radius"],3,p=>[.82,.82*p.radius],"Hydrogen 1s probability cloud. The gold shell marks your probe radius.");
  add(["schrodinger"],29,p=>[p.level,p.width,p.time],"Green shows the rotating complex amplitude in the well. The gold probability density stays fixed.");
  add(["maxwell"],27,p=>[p.probe],"The wire sphere encloses a uniformly charged ball. Gold points are inside the measuring surface.");
  add(["Electric dipole"],4,p=>[-1,p.probe/2],
    "A planar slice through the field of opposite charges. Arrow lengths are compressed near each charge.");
  add(["Electric field","Coulomb force magnitude","Point charge potential"],25,p=>[p.probe],
    "The electric field points away from a positive source. The green probe follows the distance slider.",.83);
  add(["maxwell-full"],28,p=>[p.probe],"Green electric and gold magnetic components oscillate at right angles to the blue propagation axis.");
  add(["Straight wire field"],5,p=>[1,.7*p.probe],
    "Magnetic field lines encircle the wire. The white marker shows the probe position.");
  add(["navier-stokes"],6,p=>[1.6,1.8,p.probe],"Tracers move fastest along the center. The gold sphere marks the chosen radial position.");
  add(["Laminar pipe flow"],6,p=>[p.probe**2/4,p.probe],"At constant pressure gradient, a wider pipe increases both area and center speed.",.76);
  add(["Two source intensity"],7,p=>[p.probe,1.3,4],"Two coherent sources. Vary phase to shift the interference pattern.",.85);
  add(["Photon sphere","Innermost stable circular orbit","Horizon area"],14,p=>{
    const r=.13*p.probe;
    return [r,r*(selected==="space-photon-sphere"?1.5:selected==="space-horizon-area"?1:3)];
  },"Spherical horizon and a highlighted radius for a nonrotating object.",.48);
  add(["projectile"],19,p=>[p.speed,radians(p.angle),p.gravity],"The blue height guide connects the moving object to its ground projection.",.88);
  add(["pendulum"],20,p=>[p.length,p.gravity,radians(p.angle)],"Small-angle pendulum approximation. Drag to look along the swing plane.",.85);
  add(["pythagorean"],21,p=>{
    const size=2.4/Math.max(p.a,p.b);
    return [size*p.a,size*p.b];
  },"The two leg squares together have the same area as the gold hypotenuse square.",.67);
  add(["quadratic"],22,p=>[p.a,p.b,p.c],"The parabola extends across the second axis to form a parabolic cylinder. Vertical scale adjusts to fit.",.85);
  add(["waves"],23,p=>[p.amplitude,p.wavelength,p.frequency],"Parallel wavefronts move along one axis. Gold highlights a single cross-section.",.83);
  add(["fourier"],24,p=>[p.terms,p.amplitude,p.frequency],"Individual odd harmonics are blue. The gold wave is their sum.",.83);

  const panel=$("model-panel");
  const view=$("model-space");
  const render=createSceneRenderer(view);
  const frame={};
  let current,entry,playing=false,drag=null,previous=0,pending=false;
  function draw(){
    if(panel.hidden)return;
    frame.params=current.values(params);
    render(frame);
  }
  function reset(){
    Object.assign(frame,{experiment:current.experiment,yaw:current.experiment===8?-.26:-.54,
      pitch:current.experiment===8 ? .32 : .56,zoom:current.zoom,clock:0});
    draw();
  }
  function schedule(){
    if(!pending && playing && !panel.hidden){
      pending=true;
      requestAnimationFrame(animate);
    }
  }
  function animate(now){
    pending=false;
    if(panel.hidden||!playing)return;
    const delta=Math.min(.06,(now-previous)/1000);
    if(now-previous>=32){
      previous=now;
      frame.clock+=delta;
      if(!drag && ![6,7,8,14,19,20,23,24,29].includes(frame.experiment)
          && (frame.experiment!==2 || frame.params[2]!==undefined))frame.yaw+=delta*.34;
      draw();
    }
    schedule();
  }
  function play(active){
    playing=active;
    $("model-play").textContent=active?"Pause":"Play";
    schedule();
  }
  function show(e,active){
    const config=models.get(e.id)||models.get(e.name);
    const enabled=!!config&&active;
    panel.hidden=!enabled;
    document.querySelector(".stage").classList.toggle("in-space",enabled);
    if(enabled && e!==entry){
      entry=e;
      current=config;
      $("model-note").textContent=config.note;
      reset();
      play([2,6,7,8,14,19,20,23,24,29].includes(config.experiment));
    }
    if(enabled){draw();schedule();}
    return !!config;
  }
  view.onpointerdown=event=>{
    drag=[event.clientX,event.clientY];
    view.setPointerCapture(event.pointerId);
  };
  view.onlostpointercapture=()=>{drag=null;};
  view.onpointermove=event=>{
    if(!drag)return;
    frame.yaw+=(event.clientX-drag[0])*.01;
    frame.pitch=Math.max(-1.57,Math.min(1.57,frame.pitch+(event.clientY-drag[1])*.01));
    drag=[event.clientX,event.clientY];
    draw();
  };
  function zoom(factor){
    frame.zoom=Math.max(.15,Math.min(3,frame.zoom*factor));
    draw();
  }
  view.onwheel=event=>{event.preventDefault();zoom(Math.exp(-event.deltaY*.001));};
  view.onkeydown=event=>{
    if(!["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(event.key))return;
    event.preventDefault();
    frame.yaw+=event.key==="ArrowLeft" ? -.15 : event.key==="ArrowRight" ? .15 : 0;
    frame.pitch+=event.key==="ArrowUp" ? .15 : event.key==="ArrowDown" ? -.15 : 0;
    draw();
  };
  $("model-in").onclick=()=>zoom(1.2);
  $("model-out").onclick=()=>zoom(1/1.2);
  $("model-camera").onclick=reset;
  $("model-play").onclick=()=>play(!playing);
  const supports=e=>models.has(e.id)||models.has(e.name);
  return {show,draw,view,supports,active:()=>!panel.hidden};
})();
