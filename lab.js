const el = id => document.getElementById(id);
function route(){
  const studio = location.hash === "#studio";
  el("solver").hidden = studio;
  el("studio").hidden = !studio;
  for(const a of document.querySelectorAll("nav a")){
    a.classList.toggle("active", a.hash === (studio ? "#studio" : "#solver"));
  }
}
window.addEventListener("hashchange",route);
route();

function graph(samples){
  const canvas = el("plot");
  const visible = samples?.some(Number.isFinite);
  canvas.style.display = visible ? "block" : "none";
  if(!visible) return;
  const ctx = canvas.getContext("2d");
  const values = samples.filter(Number.isFinite).sort((a,b)=>a-b);
  const percentile = f => values[Math.floor((values.length-1)*f)];
  const min = Math.min(-1, percentile(.025)*1.12);
  const max = Math.max(1, percentile(.975)*1.12);
  const y = n => 520 - (n-min)*480/(max-min);
  ctx.clearRect(0,0,900,570);
  ctx.font="18px monospace";
  ctx.fillStyle="#b7cbe3";
  ctx.textAlign="center";
  for(let i=0;i<=10;i++){
    const x=76+79*i;
    const row=520-48*i;
    ctx.strokeStyle="#273449";
    ctx.beginPath();
    ctx.moveTo(x,40);ctx.lineTo(x,520);
    ctx.moveTo(76,row);ctx.lineTo(866,row);
    ctx.stroke();
    ctx.fillText(2*i-10,x,550);
    if(i%2===0)ctx.fillText(+(min+(max-min)*i/10).toPrecision(3),38,row,70);
  }
  ctx.strokeStyle="#93a5bf";
  ctx.beginPath();
  ctx.moveTo(471,40);ctx.lineTo(471,520);
  ctx.moveTo(76,y(0));ctx.lineTo(866,y(0));ctx.stroke();
  ctx.save();
  ctx.beginPath();ctx.rect(76,40,790,480);ctx.clip();
  ctx.strokeStyle="#75e1d3";
  ctx.lineWidth=3;
  ctx.beginPath();
  let last=null;
  samples.forEach((value,i)=>{
    if(value!==null){
      const x=76+790*i/800;
      if(last===null || Math.abs(y(value)-y(last))>480) ctx.moveTo(x,y(value));
      else ctx.lineTo(x,y(value));
    }
    last=value;
  });
  ctx.stroke();
  ctx.restore();
}

let worker;
let timer;
function calculate(){
  clearTimeout(timer);
  worker?.terminate();
  worker=new Worker("solver.js");
  const variable=el("unknown").value.trim();
  const mode=el("operation").value;
  el("steps").textContent="Calculating…";
  graph([]);
  function finish({lines,samples}){
    clearTimeout(timer);
    worker.terminate();
    el("steps").replaceChildren(...lines.map(line=>{
      const item=document.createElement("div");
      item.textContent=line;
      if(line.startsWith(variable+" = ") || line.endsWith(" + C")) item.className="result";
      return item;
    }));
    graph(samples);
  }
  worker.onmessage=event=>finish(event.data);
  worker.onerror=()=>finish({lines:["Calculation failed. Reload and try a simpler expression."]});
  timer=setTimeout(()=>finish({lines:["Time limit reached. Try a simpler expression."]}),9000);
  worker.postMessage({mode,input:el("entry").value.trim(),variable});
}
const examples={
  Solve:[["x^2 - 5*x + 6 = 0","x"],["F = m*a","a"],["3*x + 2 = 17","x"]],
  Graph:[["sin(x)","x"],["y = x^3 - 4*x","x"],["1/x","x"]],
  Differentiate:[["x^2*sin(x)","x"],["exp(t)","t"]],
  Integrate:[["3*x^2","x"],["cos(t)","t"]],
  Units:[["72 km/h","m/s"],["1 N","kg m/s^2"],["10 m","s"]]
};
function choose(){
  const mode=el("operation").value;
  const units=mode==="Units";
  el("target").textContent=units?"Convert to":"Variable";
  el("prompt").textContent=units?"Quantity":mode==="Solve"?"Equation":"Expression";
  el("hint").textContent=units?"Include a number and unit. Compare dimensions by entering a target unit.":"Use single letters for unknowns, * for multiplication and ^ for powers. Angles use radians.";
  el("examples").replaceChildren(...examples[mode].map(([input,v])=>{
    const b=document.createElement("button");
    b.textContent=input+" → "+v;
    b.onclick=()=>{
      el("entry").value=input;
      el("unknown").value=v;
      calculate();
    };
    return b;
  }));
  el("examples").firstChild.click();
}
el("work").onsubmit=event=>{event.preventDefault();calculate();};
el("operation").onchange=choose;
choose();
