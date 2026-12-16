importScripts("vendor/math.js","vendor/nerdamer.js");

function expression(input) {
  if (!input || input.length > 180 || !/^[a-zA-Z0-9.+*/^() -]+$/.test(input))
    throw Error("Enter a mathematical expression, for example 2*x + 3.");
  const node = math.parse(input);
  node.traverse(part => {
    if (part.isOperatorNode && ["+","-","*","/","^"].includes(part.op)) return;
    if (part.isConstantNode || part.isParenthesisNode) return;
    if (part.isSymbolNode && /^([a-zA-Z]|pi|sin|cos|tan|sqrt|exp|log|abs)$/.test(part.name)) return;
    if (part.isFunctionNode && /^(sin|cos|tan|sqrt|exp|log|abs)$/.test(part.name) && part.args.length===1) return;
    throw Error("Use single-letter variables, arithmetic and standard functions.");
  });
  return node.toString({implicit:"show"});
}

function units(input, target) {
  if (!/^[a-zA-Z0-9. */^()+-]+$/.test(input+target)) throw Error("Check the unit symbols.");
  const from = math.unit(input), to = math.unit(target);
  const dim = unit => unit.dimensions.map((power,index) =>
    power ? ["mass","length","time","current","temperature","light","amount","angle","bit"][index]+"^"+power : ""
  ).filter(Boolean).join(" · ") || "dimensionless";
  if (!from.equalBase(to)) return {lines:["Incompatible dimensions",dim(from),"Target "+dim(to)]};
  return {lines:[from.toString(), "Dimensions  "+dim(from), from.to(target).format({precision:10})]};
}

function calculate({mode,input,variable}) {
  if (mode==="Units") return units(input,variable);
  if (!/^[a-zA-Z]$/.test(variable) || variable==="e") throw Error("Choose a single letter. e is Euler’s number.");
  const parts = input.replaceAll("−","-").replaceAll("×","*").split("=").map(s=>expression(s.trim()));
  if (parts.length>2) throw Error("Enter one equation.");
  const [lhs,rhs="0"]=parts;
  const v=variable;
  const residual="("+lhs+")-("+rhs+")";
  let graph=lhs;
  const lines=[];
  if (mode==="Solve") {
    graph=residual;
    const reduced=nerdamer(residual).toString();
    lines.push("Move all terms to the left", reduced+" = 0");
    if (!nerdamer(reduced).variables().includes(v)) {
      lines.push(reduced==="0"?"Identity wherever defined":"No "+v+" term remains. Check the remaining constraint.");
    } else {
      let coefficients;
      try { coefficients=nerdamer("coeffs("+reduced+","+v+")").toString().slice(1,-1).split(","); }
      catch { coefficients=[]; }
      if (coefficients.length===2) {
        const [b,a]=coefficients;
        lines.push("Isolate the variable term", "("+a+") "+v+" = "+nerdamer("-("+b+")"),
                   "Divide both sides by "+a+" (nonzero)");
      } else if (coefficients.length===3) {
        const [c,b,a]=coefficients;
        const delta=nerdamer("("+b+")^2-4*("+a+")*("+c+")");
        lines.push("Identify a = "+a+", b = "+b+", c = "+c,
          "Discriminant  b² − 4ac = "+delta,"Apply (−b ± √Δ)/(2a), assuming a ≠ 0");
      } else {
        lines.push("Search for candidate roots. Numerical results may be incomplete.");
      }
      const roots=nerdamer.solveEquations(reduced,v).map(String);
      if (!roots.length) lines.push("No solution found by this method.");
      for(const root of new Set(roots)) {
        let check;
        try { check=nerdamer(residual,{[v]:root}).evaluate().text("decimals"); }
        catch {continue;}
        if (!Number.isNaN(Number(check)) && Math.abs(Number(check))>1e-5) continue;
        lines.push(v+" = "+root, "Substitution residual   "+check);
      }
      if (!lines.some(line=>line.startsWith(v+" = "))) lines.push("No verified root. Review the domain.");
    }
  } else if (mode==="Differentiate" || mode==="Integrate") {
    if (parts.length>1) throw Error("For calculus enter only the expression.");
    const derivative=mode==="Differentiate";
    const result=nerdamer(derivative?"diff("+lhs+","+v+")":"integrate("+lhs+","+v+")");
    if (result.toString().includes("integrate(")) throw Error("No closed form found.");
    graph=result.toString();
    lines.push("Start with "+lhs, derivative?"Differentiate with respect to "+v:"Find a primitive with respect to "+v,
      graph+(derivative?"":" + C"));
    if (!derivative) lines.push("Differentiate to check",nerdamer("diff("+graph+","+v+")").toString());
  } else {
    graph=parts.length===2 && lhs!=="y" ? residual : parts.at(-1);
    lines.push("Plot against "+v, graph);
  }
  const samples=[];
  try {
    const fn=math.compile(expression(graph));
    for(let i=-400;i<=400;i++) {
      const y=fn.evaluate({[v]:i/40});
      samples.push(Number.isFinite(y)?y:null);
    }
  } catch { samples.length=0; }
  if (!samples.some(Number.isFinite)) lines.push("For a real graph, give numerical values to the other variables.");
  else lines.push("Graph   "+graph+"    •    "+v+" from −10 to 10");
  return {lines,samples};
}

onmessage=event=>{
  try {postMessage(calculate(event.data));}
  catch(error) {postMessage({lines:["Could not calculate", error.message.slice(0,170)]});}
};
