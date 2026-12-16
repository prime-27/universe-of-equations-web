// An example specifies its independent variable, domain, output and fixed conditions.
(() => {
  const {PI,sin,cos,tan,asin,acos,atan,sinh,cosh,tanh,asinh,atanh,exp,log,log2,log10,
    abs,hypot,min,max,floor,sqrt,cbrt} = Math;
  const tau=2*PI;
  const mint="#75e1d3", gold="#ffca80", blue="#91adff", ink="#c4d3e9";
  const byName=new Map(equations.map(e=>[e.name,e]));
  const byId=new Map(equations.map(e=>[e.id,e]));
  const discreteAxes=new Set(["k","n","m","Microstates"]);

  function gcd(a,b){return b ? gcd(b,a%b) : a;}
  function phi(n){
    let count=0;
    for(let i=1;i<=n;i++) if(gcd(i,n)===1) count++;
    return count;
  }
  function fact(n){return n<2?1:n*fact(n-1);}
  function choose(n,k){return k>n?0:fact(n)/(fact(k)*fact(n-k));}
  function erf(x){
    let sum=0;
    for(let i=0;i<100;i++)sum+=exp(-(((i+.5)*x/100)**2));
    return 2*x*sum/(100*sqrt(PI));
  }
  function gamma(x){
    let scale=1;
    while(x<10){scale*=x;x++;}
    return sqrt(tau/x)*(x/Math.E)**x*(1+1/(12*x)+1/(288*x*x))/scale;
  }
  function format(n){
    if(abs(n)<1e-14)return "0";
    return abs(n)>=1e5 || abs(n)<.001 ? n.toExponential(2) : String(+n.toPrecision(4));
  }
  function label(c,text,x,y,color=ink,align="center",width=250){
    c.fillStyle=color;
    c.textAlign=align;
    c.font="12px 'Segoe UI', sans-serif";
    c.fillText(text,x,y,width);
  }
  function stroke(c,x,y,u,v,color,width=1){
    c.beginPath();
    c.moveTo(x,y);
    c.lineTo(u,v);
    c.strokeStyle=color;
    c.lineWidth=width;
    c.stroke();
  }
  function plot(key,axis,low,high,output,note,f,g){
    const entry=byName.get(key)||byId.get(key);
    if(!entry || entry.params.length)throw Error("Check plot key "+key);
    const discrete=discreteAxes.has(axis);
    const count=discrete?high-low:300;
    const step=discrete?1:10**floor(log10((high-low)/100));
    const curves=g?[f,g]:[f];
    const series=curves.map(fn=>Array.from({length:count+1},(_,i)=>fn(low+(high-low)*i/count)));
    let bottom=min(0,...series.flat()),top=max(0,...series.flat());
    if(bottom===top) top=bottom+1;
    const initial=+(low+Math.round(.6*(high-low)/step)*step).toPrecision(8);
    const conditions=note+". "+(discrete?"Each bar represents one integer input.":"Drag across the graph or use the slider to inspect a value.");
    entry.defaults={probe:initial};
    entry.params=[["probe",axis,"",low,high,step]];
    entry.chart=true;
    entry.output=output;
    entry.inspect=input=>curves.map(fn=>fn(input));
    entry.fraction=input=>(f(input)-bottom)/(top-bottom);
    entry.sub=entry.type==="Reference"?note:entry.sub;
    if(entry.type==="Reference")entry.description=entry.name+" · "+conditions;
    else entry.description+=" "+conditions;
    entry.metrics=({probe:x})=>[[axis,format(x),""],[output,format(f(x)),""],
      g?["Second curve",format(g(x)),""]:["Domain",format(low)+" to "+format(high),""]];
    entry.draw=(c,w,h,t,{probe})=>{
      const left=62,right=w-22,base=h-40,ceiling=42;
      const band=discrete?(right-left)/(count+1):0;
      const X=x=>left+band/2+(right-left-band)*(x-low)/(high-low);
      const Y=y=>base-(base-ceiling)*(y-bottom)/(top-bottom);
      c.save();
      label(c,output,left,20,mint,"left",w*.52);
      if(g)label(c,"Second series",right,20,blue,"right",w*.28);
      for(let i=0;i<=4;i++){
        const value=bottom+(top-bottom)*i/4;
        stroke(c,left,Y(value),right,Y(value),"#2b394c");
        label(c,format(value),left-9,Y(value)+4,ink,"right",48);
      }
      stroke(c,left,Y(0),right,Y(0),"#68819c");
      if(low<0)stroke(c,X(0),base,X(0),ceiling,"#445670");
      for(const x of [low, high])label(c,format(x),X(x),base+21);
      label(c,axis,(left+right)/2,base+23,ink,"center",(right-left)*.5);
      series.forEach((values,j)=>{
        const color=j?blue:mint;
        c.beginPath();
        c.strokeStyle=color;
        c.lineWidth=2.4;
        values.forEach((value,i)=>{
          const x=X(low+i*(high-low)/count);
          if(discrete){
            const width=band*.72/series.length;
            c.fillStyle=color+"bb";
            c.fillRect(x-band*.36+j*width,Y(0),width,Y(value)-Y(0));
          }else c.lineTo(x,Y(value));
        });
        if(j)c.setLineDash([6,5]);
        c.stroke();
        c.setLineDash([]);
      });
      const cursor=X(probe);
      stroke(c,cursor,ceiling,cursor,base,gold+"99");
      curves.forEach((fn,i)=>dot(c,cursor,Y(fn(probe)),i?4:5,i?blue:gold));
      const value=curves.map(fn=>format(fn(probe))).join("  /  ");
      const size=min(160,c.measureText(value).width+24);
      const center=min(right-size/2,max(left+size/2,cursor));
      const py=Y(f(probe))<ceiling+38?Y(f(probe))+26:Y(f(probe))-22;
      c.fillStyle="#111b29";
      c.fillRect(center-size/2,py-14,size,24);
      label(c,value,center,py+2,gold);
      c.restore();
    };
    entry.probeAt=(x,w)=>{
      const band=discrete?(w-84)/(count+1):0;
      const fraction=max(0,min(1,(x-62-band/2)/(w-84-band)));
      return low+fraction*(high-low);
    };
  }

  // Working with numbers
  plot("Mean", "b", 1, 10, "Mean", "Second value, a = 2", x => (x+2)/2);
  plot("Weighted mean", "b", 1, 10, "Weighted, weights 1 and 2", "Second value, a = 2", x => (2+2*x)/3);
  plot("Geometric mean", "b", 1, 10, "Geometric", "Second value, a = 2", x => sqrt(2*x));
  plot("Harmonic mean", "b", 1, 10, "Harmonic", "Second value, a = 2", x => 4*x/(2+x));
  plot("Percent change", "b", 1, 10, "Change (%)", "Second value, a = 2", x => 50*(x-2));

  // Rates and finance
  plot("Simple interest", "r", 0, .25, "Interest", "Principal 100, 5 years, monthly compounding", x => 500*x);
  plot("Compound balance", "r", 0, .25, "Balance", "Principal 100, 5 years, monthly compounding", x => 100*(1+x/12)**60);
  plot("Continuous balance", "r", 0, .25, "Balance", "Principal 100, 5 years, monthly compounding", x => 100*exp(5*x));
  plot("Present value", "r", 0, .25, "PV of 100", "Principal 100, 5 years, monthly compounding", x => 100/(1+x)**5);
  plot("Effective annual rate", "r", 0, .25, "Annual rate", "Principal 100, 5 years, monthly compounding", x => (1+x/12)**12-1);

  // Factoring polynomials
  plot("Difference of squares", "a", -3, 3, "Difference", "Fix b at 1 and compare both sides", x => x*x-1, x => (x+1)*(x-1));
  plot("Square of sum", "a", -3, 3, "Squared sum", "Fix b at 1 and compare both sides", x => (x+1)**2, x => x*x+2*x+1);
  plot("Square of difference", "a", -3, 3, "Squared difference", "Fix b at 1 and compare both sides", x => (x-1)**2, x => x*x-2*x+1);
  plot("Sum of cubes", "a", -3, 3, "Cube sum", "Fix b at 1 and compare both sides", x => x**3+1, x => (x+1)*(x*x-x+1));
  plot("Difference of cubes", "a", -3, 3, "Cube difference", "Fix b at 1 and compare both sides", x => x**3-1, x => (x-1)*(x*x+x+1));

  // Quadratic roots for a≠0
  plot("Quadratic formula", "b", -5, 5, "Root pair", "Roots of z² + bz − 1 with c = −1", x => (-x+sqrt(x*x+4))/2, x => (-x-sqrt(x*x+4))/2);
  plot("Root sum", "b", -5, 5, "Sum", "Roots of z² + bz − 1 with c = −1", x => -x);
  plot("Root product", "b", -5, 5, "Product", "Roots of z² + bz − 1 with c = −1", x => -1);
  plot("Vertex ordinate", "b", -5, 5, "Vertex y", "Roots of z² + bz − 1 with c = −1", x => -1-x*x/4);
  plot("Factored form", "b", -5, 5, "f(2)", "Roots of z² + bz − 1 with c = −1", x => 3+2*x);

  // Positive bases
  plot("Power product", "x", -3, 3, "Product", "Base a = 2, b = 3 and y = 2", x => 2**x*4);
  plot("Power quotient", "x", -3, 3, "Quotient", "Base a = 2, b = 3 and y = 2", x => 2**x/4);
  plot("Nested power", "x", -3, 3, "Power", "Base a = 2, b = 3 and y = 2", x => (2**x)**2);
  plot("Power of a product", "x", -3, 3, "Product base", "Base a = 2, b = 3 and y = 2", x => 6**x);
  plot("Negative exponent", "x", -3, 3, "Reciprocal", "Base a = 2, b = 3 and y = 2", x => 2**(-x));

  // Positive arguments and valid bases
  plot("Log product", "a", .1, 5, "Log product", "Use b = 2 and exponent 3", x => log(2*x));
  plot("Log quotient", "a", .1, 5, "Log ratio", "Use b = 2 and exponent 3", x => log(x/2));
  plot("Log power", "a", .1, 5, "Triple log", "Use b = 2 and exponent 3", x => 3*log(x));
  plot("Change of base", "a", .1, 5, "Base 2", "Use b = 2 and exponent 3", x => log2(x));
  plot("Inverse logarithm", "a", .1, 5, "Recovered a", "Use b = 2 and exponent 3", x => exp(log(x)));

  // Progressions indexed from one
  plot("Arithmetic term", "n", 1, 12, "Term", "First term 2, step 3 or ratio 0.8", x => 2+3*(x-1));
  plot("Arithmetic sum", "n", 1, 12, "Sum", "First term 2, step 3 or ratio 0.8", x => x*(4+3*(x-1))/2);
  plot("Geometric term", "n", 1, 12, "Term", "First term 2, step 3 or ratio 0.8", x => 2*.8**(x-1));
  plot("Geometric sum for r≠1", "n", 1, 12, "Sum", "First term 2, step 3 or ratio 0.8", x => 10*(1-.8**x));
  plot("Infinite sum for |r| below one", "r", -.9, .9, "Sum", "First term 2", x => 2/(1-x));

  // Sums from 1 to n
  plot("Integer sum", "n", 1, 12, "Sum", "Accumulate terms from 1 through n", x => x*(x+1)/2);
  plot("Square sum", "n", 1, 12, "Squares", "Accumulate terms from 1 through n", x => x*(x+1)*(2*x+1)/6);
  plot("Cube sum", "n", 1, 12, "Cubes", "Accumulate terms from 1 through n", x => (x*(x+1)/2)**2);
  plot("Odd sum", "n", 1, 12, "Odds", "Accumulate terms from 1 through n", x => x*x);
  plot("Telescoping sum", "n", 1, 12, "Partial sum", "Accumulate terms from 1 through n", x => x/(x+1));

  // Plane figures
  plot("Rectangle area", "Width", 0, 8, "Area", "Height or second diagonal 3, upper base 2", x => 3*x);
  plot("Rectangle perimeter", "Width", 0, 8, "Perimeter", "Height or second diagonal 3, upper base 2", x => 2*(x+3));
  plot("Triangle area", "Width", 0, 8, "Area", "Height or second diagonal 3, upper base 2", x => 1.5*x);
  plot("Trapezoid area", "Width", 0, 8, "Area", "Height or second diagonal 3, upper base 2", x => 1.5*(x+2));
  plot("Rhombus area", "Width", 0, 8, "Area", "Height or second diagonal 3, upper base 2", x => 1.5*x);

  // Circles with angles in radians
  plot("Circumference", "Radius", 0, 6, "Length", "Angle fixed at π/3 radians", x => tau*x);
  plot("Disk area", "Radius", 0, 6, "Area", "Angle fixed at π/3 radians", x => PI*x*x);
  plot("Arc length", "Radius", 0, 6, "Length", "Angle fixed at π/3 radians", x => PI*x/3);
  plot("Sector area", "Radius", 0, 6, "Area", "Angle fixed at π/3 radians", x => PI*x*x/6);
  plot("Chord length", "Radius", 0, 6, "Chord", "Angle fixed at π/3 radians", x => x);

  // Triangle measures
  plot("Semiperimeter", "Base", 1, 9, "Half perimeter", "Isosceles triangle with two sides of length 5", x => 5+x/2);
  plot("Heron area", "Base", 1, 9, "Area", "Isosceles triangle with two sides of length 5", x => x*sqrt(25-x*x/4)/2);
  plot("Inradius", "Base", 1, 9, "Inradius", "Isosceles triangle with two sides of length 5", x => x*sqrt(25-x*x/4)/(10+x));
  plot("Circumradius", "Base", 1, 9, "Circumradius", "Isosceles triangle with two sides of length 5", x => 25/(2*sqrt(25-x*x/4)));
  plot("Median", "Base", 1, 9, "Median to base", "Isosceles triangle with two sides of length 5", x => sqrt(25-x*x/4));

  // Solids
  plot("Sphere volume", "Radius", 0, 4, "Volume", "Height 3, torus major radius 5", x => 4*PI*x**3/3);
  plot("Sphere surface", "Radius", 0, 4, "Area", "Height 3, torus major radius 5", x => 4*PI*x*x);
  plot("Cylinder volume", "Radius", 0, 4, "Volume", "Height 3, torus major radius 5", x => 3*PI*x*x);
  plot("Cone volume", "Radius", 0, 4, "Volume", "Height 3, torus major radius 5", x => PI*x*x);
  plot("Torus volume", "Radius", 0, 4, "Volume", "Height 3, torus major radius 5", x => 10*PI**2*x*x);

  // Regular polygons with n sides
  plot("Interior angle", "n", 3, 15, "Degrees", "Regular polygon of unit side", x => 180*(x-2)/x);
  plot("Exterior angle", "n", 3, 15, "Degrees", "Regular polygon of unit side", x => 360/x);
  plot("Diagonals", "n", 3, 15, "Count", "Regular polygon of unit side", x => x*(x-3)/2);
  plot("Polygon area", "n", 3, 15, "Area", "Regular polygon of unit side", x => x/(4*tan(PI/x)));
  plot("Apothem", "n", 3, 15, "Apothem", "Regular polygon of unit side", x => .5/tan(PI/x));

  // Lines and distances
  plot("Slope", "x", 1, 8, "Slope", "From (0,0) to (x,3), line y = 2x + 1", x => 3/x);
  plot("Point slope", "x", 1, 8, "Line y", "From (0,0) to (x,3), line y = 2x + 1", x => 2*x+1);
  plot("Midpoint", "x", 1, 8, "Midpoint x", "From (0,0) to (x,3), line y = 2x + 1", x => x/2);
  plot("Plane distance", "x", 1, 8, "Distance", "From (0,0) to (x,3), line y = 2x + 1", x => hypot(x,3));
  plot("Point to line", "x", 1, 8, "Distance to line", "From (0,0) to (x,3), line y = 2x + 1", x => abs(2*x-2)/sqrt(5));

  // Standard conics
  plot("Circle", "x", -3, 3, "Circle y", "Centered curves with horizontal semiaxis 3", x => sqrt(max(0,9-x*x)), x => -sqrt(max(0,9-x*x)));
  plot("Ellipse", "x", -3, 3, "Ellipse y", "Centered curves with horizontal semiaxis 3", x => 2*sqrt(max(0,1-x*x/9)), x => -2*sqrt(max(0,1-x*x/9)));
  plot("Hyperbola", "x", 1, 4, "Hyperbola y", "a and b both 1", x => sqrt(x*x-1), x => -sqrt(x*x-1));
  plot("Parabola", "x", 0, 4, "Parabola y", "p is 1", x => 2*sqrt(x), x => -2*sqrt(x));
  plot("Ellipse focal offset", "b", 0, 3, "Focus", "Major semiaxis 3", x => sqrt(9-x*x));

  // Triangle relations
  plot("Sine law", "Angle", .05, 3.1, "Side a for diameter 4", "Radians, sides 3 and 4 for cosine and area", x => 4*sin(x));
  plot("Cosine law", "Angle", .05, 3.1, "Side c", "Radians, sides 3 and 4 for cosine and area", x => sqrt(25-24*cos(x)));
  plot("Sine area", "Angle", .05, 3.1, "Area", "Radians, sides 3 and 4 for cosine and area", x => 6*sin(x));
  plot("Triangle angle sum", "Angle", .05, 3.1, "Remaining angle sum", "Radians, sides 3 and 4 for cosine and area", x => PI-x);
  plot("Tangent ratio", "Angle", -1.4, 1.4, "Ratio", "Radians", x => tan(x));

  // Angle addition
  plot("Sine sum", "a", -1, 1, "Sine", "Radians, b fixed at 0.5", x => sin(x+.5));
  plot("Cosine sum", "a", -1, 1, "Cosine", "Radians, b fixed at 0.5", x => cos(x+.5));
  plot("Tangent sum", "a", -1, 1, "Tangent", "Radians, b fixed at 0.5", x => tan(x+.5));
  plot("Sine difference", "a", -1, 1, "Sine", "Radians, b fixed at 0.5", x => sin(x-.5));
  plot("Cosine difference", "a", -1, 1, "Cosine", "Radians, b fixed at 0.5", x => cos(x-.5));

  // Multiple angles
  plot("Double sine", "x", -3.14, 3.14, "Sine", "Angle in radians", x => sin(2*x));
  plot("Double cosine", "x", -3.14, 3.14, "Cosine", "Angle in radians", x => cos(2*x));
  plot("Double tangent", "x", -.72, .72, "Tangent", "Radians", x => tan(2*x));
  plot("Triple sine", "x", -3.14, 3.14, "Sine", "Angle in radians", x => sin(3*x));
  plot("Triple cosine", "x", -3.14, 3.14, "Cosine", "Angle in radians", x => cos(3*x));

  // Exponential definitions
  plot("Hyperbolic sine", "x", -3, 3, "Sinh", "Real argument", x => sinh(x));
  plot("Hyperbolic cosine", "x", -3, 3, "Cosh", "Real argument", x => cosh(x));
  plot("Hyperbolic tangent", "x", -3, 3, "Tanh", "Real argument", x => tanh(x));
  plot("Hyperbolic identity", "x", -3, 3, "Difference", "Real argument", x => cosh(x)**2-sinh(x)**2);
  plot("Inverse hyperbolic sine", "x", -3, 3, "Inverse", "Real argument", x => asinh(x));

  // Complex plane
  plot("Euler formula", "θ", 0, 6.28, "Real / imaginary", "Unit circle components, angle in radians", x => cos(x), x => sin(x));
  plot("Modulus", "a", -3, 3, "Modulus", "b fixed at 1", x => hypot(x,1));
  plot("Conjugate product", "a", -3, 3, "Squared modulus", "b fixed at 1", x => x*x+1);
  plot("De Moivre", "θ", 0, 6.28, "Cube components", "Unit circle components, angle in radians", x => cos(3*x), x => sin(3*x));
  plot("Roots of unity", "k", 0, 7, "Eighth roots", "Real and imaginary coordinates", x => cos(tau*x/8), x => sin(tau*x/8));

  // Differentiation rules
  plot("Constant derivative", "x", -2, 2, "Constant / slope", "Compare a function with its derivative", x => 3, x => 0);
  plot("Power derivative", "x", -2, 2, "Cubic / slope", "Compare a function with its derivative", x => x**3, x => 3*x*x);
  plot("Product rule", "x", -2, 2, "Product / slope", "Compare a function with its derivative", x => x*sin(x), x => sin(x)+x*cos(x));
  plot("Quotient rule", "x", -2, 2, "Ratio / slope", "Compare a function with its derivative", x => x/(1+x*x), x => (1-x*x)/(1+x*x)**2);
  plot("Chain rule", "x", -2, 2, "Composite / slope", "Compare a function with its derivative", x => sin(x*x), x => 2*x*cos(x*x));

  // Elementary derivatives
  plot("Sine derivative", "x", -3, 3, "Sine / slope", "Function and derivative in radians", x => sin(x), x => cos(x));
  plot("Cosine derivative", "x", -3, 3, "Cosine / slope", "Function and derivative in radians", x => cos(x), x => -sin(x));
  plot("Tangent derivative", "x", -1.2, 1.2, "Tangent / slope", "Radians", x => tan(x), x => 1/cos(x)**2);
  plot("Exponential derivative", "x", -3, 3, "Exp / slope", "Function and derivative in radians", x => exp(x), x => exp(x));
  plot("Log derivative", "x", .2, 4, "Log / slope", "Positive domain", x => log(x), x => 1/x);

  // Inverse and hyperbolic derivatives
  plot("Arcsine derivative", "x", -.98, .98, "Arcsine / slope", "Principal branch", x => asin(x), x => 1/sqrt(1-x*x));
  plot("Arctangent derivative", "x", -2, 2, "Atan / slope", "Function and derivative", x => atan(x), x => 1/(1+x*x));
  plot("Sinh derivative", "x", -2, 2, "Sinh / slope", "Function and derivative", x => sinh(x), x => cosh(x));
  plot("Cosh derivative", "x", -2, 2, "Cosh / slope", "Function and derivative", x => cosh(x), x => sinh(x));
  plot("Tanh derivative", "x", -2, 2, "Tanh / slope", "Function and derivative", x => tanh(x), x => 1/cosh(x)**2);

  // Antiderivatives with constant C
  plot("Power integral for n≠−1", "x", -3, 3, "Power / integral", "Integrand and primitive with C set to zero", x => x*x, x => x**3/3);
  plot("Reciprocal integral", "x", .2, 4, "Reciprocal / integral", "Positive domain", x => 1/x, x => log(x));
  plot("Exponential integral", "x", -3, 3, "Exp / integral", "Integrand and primitive with C set to zero", x => exp(x), x => exp(x));
  plot("Sine integral", "x", -3, 3, "Sine / integral", "Integrand and primitive with C set to zero", x => sin(x), x => -cos(x));
  plot("Cosine integral", "x", -3, 3, "Cosine / integral", "Integrand and primitive with C set to zero", x => cos(x), x => sin(x));

  // Definite integrals
  plot("Integration by parts", "b", .1, 4, "∫ x exp(x) dx", "Integrate from 0 to b", x => (x-1)*exp(x)+1);
  plot("Average value", "b", .1, 4, "Mean of x²", "Integrate from 0 to b", x => x*x/3);
  plot("Disk method", "b", .1, 4, "Volume for y of x", "Integrate from 0 to b", x => x**3*PI/3);
  plot("Graph arc length", "b", .1, 4, "Length of y of x", "Integrate from 0 to b", x => x*sqrt(2));
  plot("Gaussian integral", "b", 0, 4, "Gaussian area", "Interval from −b to b", x => sqrt(PI)*erf(x));

  // Maclaurin expansions starting at zero
  plot("Exponential series", "x", -.98, .98, "Exp / estimate", "Exact value and first two series terms", x => exp(x), x => 1+x);
  plot("Sine series", "x", -.98, .98, "Sine / estimate", "Exact value and first two series terms", x => sin(x), x => x-x**3/6);
  plot("Cosine series", "x", -.98, .98, "Cosine / estimate", "Exact value and first two series terms", x => cos(x), x => 1-x*x/2);
  plot("Log series for |x| below one", "x", -.98, .98, "Log / estimate", "Exact value and first two series terms", x => log(1+x), x => x-x*x/2);
  plot("Arctangent series for |x| below one", "x", -.98, .98, "Atan / estimate", "Exact value and first two series terms", x => atan(x), x => x-x**3/3);

  // Smooth fields
  plot("Gradient", "x", -3, 3, "∂x of x²", "Along the x axis for smooth polynomial fields", x => 2*x);
  plot("Divergence", "x", -3, 3, "Divergence of (x²,0,0)", "Along the x axis for smooth polynomial fields", x => 2*x);
  plot("Laplacian", "x", -3, 3, "Laplacian of x³", "Along the x axis for smooth polynomial fields", x => 6*x);
  plot("Curl of gradient", "x", -3, 3, "Mixed derivatives of x²y", "Along the x axis for smooth polynomial fields", x => 2*x, x => 2*x);
  plot("Divergence of curl", "x", -3, 3, "Canceling terms for Fz of x²y", "Along the x axis for smooth polynomial fields", x => 2*x, x => -2*x);

  // Euclidean vectors
  plot("Dot product", "θ", 0, 3.14, "Dot", "Unit vectors at angle θ in radians", x => cos(x));
  plot("Cross magnitude", "θ", 0, 3.14, "Cross", "Unit vectors at angle θ in radians", x => sin(x));
  plot("Projection", "θ", 0, 3.14, "Projection x onto x axis", "Unit vectors at angle θ in radians", x => cos(x));
  plot("Unit vector", "θ", 0, 3.14, "Unit vector components", "Unit vectors at angle θ in radians", x => cos(x), x => sin(x));
  plot("Triple product", "θ", 0, 3.14, "x × (x × b) y component", "Unit vectors at angle θ in radians", x => -sin(x));

  // Square matrices
  plot("Two by two determinant", "a", -3, 3, "Determinant", "A has rows (a,1) and (1,2), B is 2I", x => 2*x-1);
  plot("Trace", "a", -3, 3, "Trace", "A has rows (a,1) and (1,2), B is 2I", x => x+2);
  plot("Determinant product", "a", -3, 3, "Product determinant", "A has rows (a,1) and (1,2), B is 2I", x => 4*(2*x-1));
  plot("Characteristic equation", "λ", -1, 4, "Characteristic", "A has a fixed at 1", x => (1-x)*(2-x)-1);
  plot("Inverse product", "a", 1, 5, "Inverse entry 11", "B is 2I", x => 1/(2*x-1));

  // Matrix operations
  plot("Transpose product", "a", -3, 3, "Transposed product 11", "A is diagonal (a,2), B is diagonal (3,1)", x => 3*x);
  plot("Matrix product", "a", -3, 3, "Product 22 and 11", "A is diagonal (a,2), B is diagonal (3,1)", x => 2, x => 3*x);
  plot("Rank nullity", "k", 0, 5, "Rank / nullity", "Five columns and rank k", x => x, x => 5-x);
  plot("Singular value decomposition", "a", -3, 3, "Singular values", "A is diagonal (a,2), B is diagonal (3,1)", x => max(abs(x),2), x => min(abs(x),2));
  plot("Least squares normal equations", "a", 0, 6, "Fit slope", "Fit (1", x => (1+2*x)/5);

  // Event rules with nonzero denominators
  plot("Complement", "p", 0, 1, "Complement", "A has probability p and B is independent with probability 0.4", x => 1-x);
  plot("Union", "p", 0, 1, "Union", "A has probability p and B is independent with probability 0.4", x => .4+.6*x);
  plot("Conditional probability", "p", 0, 1, "Conditional", "A has probability p and B is independent with probability 0.4", x => x);
  plot("Independence", "p", 0, 1, "Joint", "A has probability p and B is independent with probability 0.4", x => .4*x);
  plot("Total probability for a partition", "p", 0, 1, "Total", "Partition weights p and 1−p with rates 0.8 and 0.2", x => .8*x+.2*(1-x));

  // Discrete distributions
  plot("Bernoulli mass", "k", 0, 1, "Mass", "p is 0.3", x => x?.3:.7);
  plot("Binomial mass", "k", 0, 10, "Mass", "Ten trials at p of 0.4", x => choose(10,x)*.4**x*.6**(10-x));
  plot("Poisson mass", "k", 0, 12, "Mass", "Mean 4", x => exp(-4)*4**x/fact(x));
  plot("Geometric first success", "k", 1, 12, "Mass", "Success chance 0.3", x => .3*.7**(x-1));
  plot("Uniform die", "k", 1, 6, "Mass", "Fair six sided die", x => 1/6);

  // Moments
  plot("Discrete expectation", "p", 0, 1, "Mean", "Bernoulli outcome with success probability p", x => x);
  plot("Variance", "p", 0, 1, "Variance", "Bernoulli outcome with success probability p", x => x*(1-x));
  plot("Standard deviation", "p", 0, 1, "Spread", "Bernoulli outcome with success probability p", x => sqrt(x*(1-x)));
  plot("Covariance", "p", 0, 1, "Covariance with complement", "Bernoulli outcome with success probability p", x => -x*(1-x));
  plot("Correlation", "p", .01, .99, "Correlation", "With the complementary outcome", x => -1);

  // Sample estimates
  plot("Sample variance", "x", 1, 10, "Variance of 1, 2, x", "Vary the last observation", x => (x*x-3*x+3)/3);
  plot("Standard error for independent samples", "n", 1, 30, "Error", "Sample standard deviation 2", x => 2/sqrt(x));
  plot("Standard score", "x", 1, 10, "Score", "Mean 5 and standard deviation 2", x => (x-5)/2);
  plot("Regression slope", "x", 1, 10, "Slope through (1,2) and (2,x)", "Vary the last observation", x => x-2);
  plot("Regression intercept", "x", 1, 10, "Intercept through same pair", "Vary the last observation", x => 4-x);

  // Counting selections
  plot("Factorial recurrence", "n", 2, 10, "Factorial", "Selections of two objects", x => fact(x));
  plot("Permutations", "n", 2, 10, "Arrangements", "Selections of two objects", x => x*(x-1));
  plot("Combinations", "n", 2, 10, "Choices", "Selections of two objects", x => choose(x,2));
  plot("Pascal recurrence", "n", 2, 10, "Pascal sum", "Selections of two objects", x => choose(x-1,1)+choose(x-1,2));
  plot("Catalan numbers", "n", 2, 10, "Catalan", "Selections of two objects", x => choose(2*x,x)/(x+1));

  // Positive integers
  plot("Euclidean algorithm", "n", 1, 24, "GCD", "Integer arithmetic with a second number 12", x => gcd(x,12));
  plot("GCD and LCM", "n", 1, 24, "GCD times LCM", "Integer arithmetic with a second number 12", x => x*12);
  plot("Bézout coefficients", "n", 1, 24, "Least positive combination", "Integer arithmetic with a second number 12", x => gcd(x,12));
  plot("Totient", "n", 1, 24, "Totient", "Integer arithmetic with a second number 12", x => phi(x));
  plot("Euler theorem for coprime bases", "n", 1, 12, "Residue", "Base 2 and odd modulus 2n+1", x => 2**phi(2*x+1)%(2*x+1));

  // Finite sets
  plot("Cardinality of union", "n", 0, 8, "Union", "Set sizes n and 4 with overlap min(n,2)", x => x+4-min(x,2));
  plot("Cartesian product", "n", 0, 8, "Pairs", "Set sizes n and 4 with overlap min(n,2)", x => 4*x);
  plot("Power set", "n", 0, 8, "Subsets", "Set sizes n and 4 with overlap min(n,2)", x => 2**x);
  plot("Difference", "n", 0, 8, "Only A", "Set sizes n and 4 with overlap min(n,2)", x => x-min(x,2));
  plot("Symmetric difference", "n", 0, 8, "Exactly one", "Set sizes n and 4 with overlap min(n,2)", x => x+4-2*min(x,2));

  // Finite undirected graphs
  plot("Handshake lemma", "n", 2, 12, "Degree sum of complete graph", "Simple graphs on n vertices", x => x*(x-1));
  plot("Complete graph edges", "n", 2, 12, "Edges", "Simple graphs on n vertices", x => x*(x-1)/2);
  plot("Tree edges", "n", 2, 12, "Tree edges", "Simple graphs on n vertices", x => x-1);
  plot("Complete bipartite edges", "n", 2, 12, "Bipartite edges with other part 3", "Simple graphs on n vertices", x => 3*x);
  plot("Cycle rank", "n", 2, 12, "Independent cycles of complete graph", "Simple graphs on n vertices", x => x*(x-1)/2-x+1);

  // Common solution families
  plot("Constant acceleration ODE", "x", 0, 5, "Position from rest", "Examples with unit coefficients", x => x*x/2);
  plot("Oscillator ODE", "x", 0, 5, "Cosine solution", "Examples with unit coefficients", x => cos(x));
  plot("Integrating factor for y′+py=q", "x", 0, 5, "Factor for p of 1", "Examples with unit coefficients", x => exp(x));
  plot("Separable ODE y′=fg", "x", 0, 5, "Solution of y′ of y", "Examples with unit coefficients", x => exp(x));
  plot("Wronskian", "x", 0, 5, "Wronskian of sin and cos", "Examples with unit coefficients", x => -1);

  // Iterative methods
  plot("Newton iteration", "x", 1, 3, "Next estimate", "One numerical step for z² − 2", x => (x+2/x)/2);
  plot("Secant iteration", "x", 1, 3, "Secant with other point 0", "One numerical step for z² − 2", x => 2/x);
  plot("Bisection midpoint", "x", 1, 3, "Midpoint with 0", "One numerical step for z² − 2", x => x/2);
  plot("Forward Euler", "h", 0, 1, "Euler step for y′ of y", "Initial value 1", x => 1+x);
  plot("Central difference", "h", .01, 1, "Slope of cubic", "At z of 1", x => 3+x*x);

  // Approximating integrals over a to b with midpoint m
  plot("Midpoint rule", "b", 0, 3, "Midpoint", "Approximation and exact integral of x² from 0 to b", x => x**3/4, x => x**3/3);
  plot("Trapezoid rule", "b", 0, 3, "Trapezoid", "Approximation and exact integral of x² from 0 to b", x => x**3/2, x => x**3/3);
  plot("Simpson rule", "b", 0, 3, "Simpson", "Approximation and exact integral of x² from 0 to b", x => x**3/3, x => x**3/3);
  plot("Two point Gauss on ±1", "a", 0, 3, "Gauss", "Integrate a times x² from −1 to 1", x => 2*x/3);
  plot("Monte Carlo uniform estimate", "b", 0, 3, "Estimate from three samples", "Approximation and exact integral of x² from 0 to b", x => x**3*(.1**2+.46**2+.87**2)/3, x => x**3/3);

  // Integral transforms
  plot("Laplace transform", "s", .25, 5, "Transform of t", "Transform pairs for positive s", x => 1/x**2);
  plot("Laplace derivative", "s", .25, 5, "Transform of derivative of t²", "Transform pairs for positive s", x => 2/x**2);
  plot("Laplace constant", "s", .25, 5, "Constant transform", "Transform pairs for positive s", x => 1/x);
  plot("Laplace sine", "s", .25, 5, "Sine with a of 2", "Transform pairs for positive s", x => 2/(x*x+4));
  plot("Fourier transform", "ω", -5, 5, "Gaussian transform", "Transform of exp(−t²)", x => sqrt(PI)*exp(-x*x/4));

  // Positive real arguments
  plot("Gamma integral", "x", .1, 4, "Gamma", "Special function values", x => gamma(x));
  plot("Gamma recurrence", "x", .1, 4, "Next gamma", "Special function values", x => x*gamma(x));
  plot("Half gamma", "x", .1, 4, "Gamma near ½", "Special function values", x => gamma(x), x => sqrt(PI));
  plot("Beta function", "x", .1, 4, "Beta with y of 2", "Special function values", x => 1/(x*(x+1)));
  plot("Error function", "x", .1, 4, "Error function", "Special function values", x => erf(x));

  // Objective functions
  plot("Stationary point", "x", -3, 3, "Objective / slope", "Quadratic objective and residual losses", x => x*x, x => 2*x);
  plot("Lagrange condition", "x", -1, 1, "Gradient multiplier", "Objective x² with constraint x fixed", x => 2*x);
  plot("Newton optimization step", "x", -3, 3, "Step for x²", "Quadratic objective and residual losses", x => -x);
  plot("Mean square error", "x", -3, 3, "Squared residual", "Quadratic objective and residual losses", x => x*x);
  plot("Absolute loss", "x", -3, 3, "Absolute residual", "Quadratic objective and residual losses", x => abs(x));

  // Coordinate changes
  plot("Polar x", "θ", 0, 6.28, "Horizontal", "Unit radius, radians", x => cos(x));
  plot("Polar y", "θ", 0, 6.28, "Vertical", "Unit radius, radians", x => sin(x));
  plot("Polar area", "r", 0, 4, "Area factor", "Polar Jacobian", x => x);
  plot("Cylindrical volume", "r", 0, 4, "Volume factor", "Cylindrical Jacobian", x => x);
  plot("Spherical volume", "θ", 0, 3.14, "Volume factor", "Radius 2", x => 4*sin(x));

  // Finite groups
  plot("Lagrange order", "n", 1, 12, "Group order with subgroup size 3 and index n", "Cyclic groups under addition", x => 3*x);
  plot("Orbit stabilizer", "n", 1, 12, "Orbit size for order 2n and stabilizer 2", "Cyclic groups under addition", x => x);
  plot("Homomorphism", "n", 1, 12, "Doubling mod 7", "Cyclic groups under addition", x => 2*x%7);
  plot("Inverse order", "n", 1, 12, "Inverse of n plus 2 mod 7", "Cyclic groups under addition", x => (21-x-2)%7);
  plot("Kernel size", "n", 1, 12, "Kernel size for doubling mod n", "Cyclic groups under addition", x => gcd(2,x));

  // Boolean identities
  plot("Double negation", "k", 0, 3, "Truth", "Truth table rows 0 to 3 correspond to PQ of 00, 01, 10, 11", x => floor(x/2));
  plot("Implication", "k", 0, 3, "Truth", "Truth table rows 0 to 3 correspond to PQ of 00, 01, 10, 11", x => x===2?0:1);
  plot("Contrapositive", "k", 0, 3, "Truth", "Truth table rows 0 to 3 correspond to PQ of 00, 01, 10, 11", x => x===2?0:1);
  plot("Absorption", "k", 0, 3, "Truth", "Truth table rows 0 to 3 correspond to PQ of 00, 01, 10, 11", x => floor(x/2));
  plot("Exclusive or", "k", 0, 3, "Truth", "Truth table rows 0 to 3 correspond to PQ of 00, 01, 10, 11", x => x===1||x===2?1:0);

  // Motion along a line
  plot("Average velocity", "Time", 0, 4, "Average speed", "Position t⁴ from rest", x => x**3);
  plot("Instantaneous velocity", "Time", 0, 4, "Speed", "Position t⁴ from rest", x => 4*x**3);
  plot("Instantaneous acceleration", "Time", 0, 4, "Acceleration", "Position t⁴ from rest", x => 12*x*x);
  plot("Jerk", "Time", 0, 4, "Jerk", "Position t⁴ from rest", x => 24*x);
  plot("Displacement from velocity", "Time", 0, 4, "Displacement", "Position t⁴ from rest", x => x**4);

  // Constant acceleration
  plot("Velocity after time", "Time", 0, 5, "Velocity", "Initial speed 1, acceleration 2, start at origin", x => 1+2*x);
  plot("Position after time", "Time", 0, 5, "Position", "Initial speed 1, acceleration 2, start at origin", x => x+x*x);
  plot("Velocity and distance", "Distance", 0, 10, "Speed", "Initial speed 1 and acceleration 2", x => sqrt(1+4*x));
  plot("Mean velocity", "Time", 0, 5, "Mean speed", "Initial speed 1, acceleration 2, start at origin", x => 1+x);
  plot("Free fall from rest", "Height (m)", 0, 100, "Time (s)", "Earth gravity", x => sqrt(2*x/9.81));

  // Uniform circular motion
  plot("Angular frequency", "Frequency", 0.1, 5, "Angular frequency", "Unit radius and unit mass", x => tau*x);
  plot("Period", "Frequency", 0.1, 5, "Period", "Unit radius and unit mass", x => 1/x);
  plot("Tangential speed", "Frequency", 0.1, 5, "Speed", "Unit radius and unit mass", x => tau*x);
  plot("Centripetal acceleration", "Frequency", 0.1, 5, "Acceleration", "Unit radius and unit mass", x => (tau*x)**2);
  plot("Centripetal force", "Frequency", 0.1, 5, "Force", "Unit radius and unit mass", x => (tau*x)**2);

  // Classical systems
  plot("Momentum", "Speed", 0, 8, "Momentum", "Mass 2, companion at rest of mass 1", x => 2*x);
  plot("Impulse", "Time", 0, 5, "Impulse", "Constant force 2", x => 2*x);
  plot("Center of mass", "Position", 0, 8, "Center", "Mass 2 at x with unit mass at origin", x => 2*x/3);
  plot("Center velocity", "Speed", 0, 8, "Center speed", "Mass 2, companion at rest of mass 1", x => 2*x/3);
  plot("Perfectly inelastic collision", "Speed", 0, 8, "Final speed", "Mass 2, companion at rest of mass 1", x => 2*x/3);

  // Mechanical energy
  plot("Work", "Distance", 0, 5, "Work", "Unit mass and steady force 2", x => 2*x);
  plot("Kinetic energy", "Speed", 0, 5, "Energy", "Unit mass", x => x*x/2);
  plot("Uniform gravity potential", "Height", 0, 5, "Energy", "Unit mass on Earth", x => 9.81*x);
  plot("Spring energy", "Stretch", 0, 5, "Energy", "Spring stiffness 3", x => 1.5*x*x);
  plot("Mechanical power", "Speed", 0, 5, "Power", "Parallel force 2", x => 2*x);

  // Contact forces
  plot("Static friction limit", "Angle", 0, 1.57, "Force with μₛ of 0.5", "Incline in radians with weight 10", x => 5*cos(x));
  plot("Sliding friction", "Angle", 0, 1.57, "Force with μₖ of 0.3", "Incline in radians with weight 10", x => 3*cos(x));
  plot("Incline normal without other forces", "Angle", 0, 1.57, "Normal force", "Incline in radians with weight 10", x => 10*cos(x));
  plot("Downslope weight", "Angle", 0, 1.57, "Downhill force", "Incline in radians with weight 10", x => 10*sin(x));
  plot("Torque equilibrium", "Lever arm", 0, 5, "Balancing torques", "Opposing moments of forces", x => 2*x, x => -2*x);

  // Rigid body about fixed axis
  plot("Torque", "Angle", 0, 3.14, "Moment", "Unit arm and force 3", x => 3*sin(x));
  plot("Rotational dynamics", "α", 0, 6, "Torque", "Inertia 2", x => 2*x);
  plot("Angular momentum about axis", "ω", 0, 6, "Momentum", "Inertia 2 and torque 3", x => 2*x);
  plot("Rotational energy", "ω", 0, 6, "Energy", "Inertia 2 and torque 3", x => x*x);
  plot("Rotational power", "ω", 0, 6, "Power", "Inertia 2 and torque 3", x => 3*x);

  // Moments of inertia about symmetry axes
  plot("Point mass inertia", "Size", 0, 5, "Inertia", "Mass 2, size is radius or rod length", x => 2*x*x);
  plot("Solid disk inertia", "Size", 0, 5, "Inertia", "Mass 2, size is radius or rod length", x => x*x);
  plot("Solid sphere inertia", "Size", 0, 5, "Inertia", "Mass 2, size is radius or rod length", x => .8*x*x);
  plot("Thin rod perpendicular through center", "Size", 0, 5, "Inertia", "Mass 2, size is radius or rod length", x => x*x/6);
  plot("Parallel axis theorem", "Offset", 0, 5, "Inertia", "Central inertia 1 and mass 2", x => 1+2*x*x);

  // Spherical mass exterior
  plot("Gravitational field magnitude", "r", 1, 8, "Field", "GM and test mass set to one", x => 1/x**2);
  plot("Gravitational potential", "r", 1, 8, "Potential", "GM and test mass set to one", x => -1/x);
  plot("Potential energy", "r", 1, 8, "Energy", "GM and test mass set to one", x => -1/x);
  plot("Escape speed", "r", 1, 8, "Escape speed", "GM and test mass set to one", x => sqrt(2/x));
  plot("Gravitational flux", "Mass", 0, 5, "Flux", "G set to one", x => -4*PI*x);

  // Small deformations
  plot("Normal stress", "Force", 0, 10, "Stress", "Area 2 and initial length 2", x => x/2);
  plot("Normal strain", "Extension", 0, 1, "Strain", "Initial length 2", x => x/2);
  plot("Bulk modulus", "Pressure rise", 0, 5, "Bulk modulus", "Volume decreases by one percent", x => 100*x);
  plot("Shear modulus", "Shear stress", 0, 5, "Modulus", "Shear strain 0.1", x => 10*x);
  plot("Poisson ratio", "Lateral compression", 0, .005, "Ratio", "Axial strain 0.01", x => 100*x);

  // Static liquids
  plot("Mass density", "Volume", 1, 8, "Density", "Mass 10", x => 10/x);
  plot("Pressure", "Area", 1, 8, "Pressure", "Force 10", x => 10/x);
  plot("Hydrostatic pressure", "Depth (m)", 0, 10, "Gauge kPa", "Water surface as zero", x => 9.81*x);
  plot("Buoyancy", "Liters", 0, 10, "Force (N)", "Displaced water", x => 9.81*x);
  plot("Ideal hydraulic lift", "Input force", 0, 10, "Output force", "Area ratio 4", x => 4*x);

  // Steady flow
  plot("Volume flow", "Speed", 0, 5, "Flow", "Area 2, density 3, viscosity and length 1", x => 2*x);
  plot("Mass flow", "Speed", 0, 5, "Mass flow", "Area 2, density 3, viscosity and length 1", x => 6*x);
  plot("Reynolds number", "Speed", 0, 5, "Reynolds", "Area 2, density 3, viscosity and length 1", x => 3*x);
  plot("Laminar pipe flow", "Radius", 0, 3, "Flow", "Unit pressure drop and viscosity and length", x => PI*x**4/8);
  plot("Stokes drag magnitude", "Speed", 0, 5, "Drag", "Unit radius and viscosity", x => 6*PI*x);

  // Interfaces and flow
  plot("Surface tension", "Length", .2, 4, "Tension", "Unit force", x => 1/x);
  plot("Drop pressure jump", "Radius", .2, 4, "Pressure", "Unit surface tension and perfect wetting", x => 2/x);
  plot("Soap bubble pressure jump", "Radius", .2, 4, "Pressure", "Unit surface tension and perfect wetting", x => 4/x);
  plot("Capillary rise", "Radius", .2, 4, "Rise for unit density and gravity", "Unit surface tension and perfect wetting", x => 2/x);
  plot("Torricelli outflow", "Height", 0, 4, "Speed", "Earth gravity", x => sqrt(19.62*x));

  // Ideal mass on a spring
  plot("Restoring force", "Extension", -2, 2, "Force", "Stiffness 4", x => -4*x);
  plot("Spring frequency", "Mass", .1, 5, "Frequency", "Stiffness 4", x => sqrt(4/x));
  plot("Harmonic position", "Time", 0, 10, "Position", "Amplitude 1 and angular frequency 2", x => cos(2*x));
  plot("Harmonic acceleration", "Time", 0, 10, "Acceleration", "Amplitude 1 and angular frequency 2", x => -4*cos(2*x));
  plot("Maximum speed", "Amplitude", 0, 5, "Speed", "Angular frequency 2", x => 2*x);

  // Linear viscous damping with β=b/(2m)
  plot("Damped oscillator", "Time", 0, 16, "Position", "Natural frequency 2 and damping rate 0.2", x => exp(-.2*x)*cos(sqrt(3.96)*x));
  plot("Damped frequency", "β", 0, 2, "Frequency", "Natural frequency 2", x => sqrt(4-x*x));
  plot("Underdamped envelope", "Time", 0, 16, "Envelope", "Natural frequency 2 and damping rate 0.2", x => exp(-.2*x));
  plot("Critical damping", "Mass", .1, 5, "Critical b", "Stiffness 4", x => 4*sqrt(x));
  plot("Oscillator quality factor", "Damping", .1, 2, "Q", "Unit mass and natural frequency 2", x => 2/x);

  // Linear waves
  plot("Wave equation", "Position", 0, 12, "Wave at t of 0 and 1", "Unit wave speed", x => sin(x), x => sin(x-1));
  plot("String wave speed", "Tension", 0, 10, "Speed", "Unit linear density", x => sqrt(x));
  plot("Fixed string harmonics", "n", 1, 10, "Frequency", "Speed 2 and unit length", x => x);
  plot("One closed end", "n", 1, 10, "Frequency", "Speed 2 and unit length", x => (2*x-1)/2);
  plot("Beat frequency", "Frequency", 430, 450, "Beats (Hz)", "Reference tone 440 Hz", x => abs(x-440));

  // Sound propagation
  plot("Gas sound speed", "Pressure", 1, 10, "Speed", "Unit density and γ of 1.4", x => sqrt(1.4*x));
  plot("Intensity", "Area", 1, 8, "Intensity", "Power 1", x => 1/x);
  plot("Spherical intensity", "Radius", 1, 8, "Intensity", "Unit power radiating uniformly", x => 1/(4*PI*x*x));
  plot("Sound intensity level", "Ratio", 1, 100, "Level dB", "Intensity divided by reference intensity", x => 10*log10(x));
  plot("Mach number", "Speed", 0, 900, "Mach", "Sound speed 343 m/s", x => x/343);

  // Temperature and expansion
  plot("Absolute temperature", "°C", -40, 100, "Kelvin", "Temperature scales", x => x+273.15);
  plot("Fahrenheit scale", "°C", -40, 100, "Fahrenheit", "Temperature scales", x => 1.8*x+32);
  plot("Linear expansion", "ΔT", 0, 100, "Length change", "Unit length and α of 0.00001", x => .00001*x);
  plot("Volume expansion", "ΔT", 0, 100, "Volume change", "Unit volume and β of 0.00003", x => .00003*x);
  plot("Isotropic expansion coefficient", "α", 0, .001, "Volume coefficient", "Isotropic solid", x => 3*x);

  // Heat transfer
  plot("Sensible heat", "ΔT", 0, 100, "Heat", "Unit mass, area and transfer constants", x => x);
  plot("Latent heat", "Mass", 0, 10, "Heat", "Latent heat 2", x => 2*x);
  plot("Conduction rate", "ΔT", 0, 100, "Power for length 2", "Unit mass, area and transfer constants", x => x/2);
  plot("Convective heat rate", "ΔT", 0, 100, "Power", "Unit mass, area and transfer constants", x => x);
  plot("Net gray radiation", "T (K)", 100, 800, "Power (W)", "Black surface 1 m² in 300 K room", x => 5.67e-8*(x**4-300**4));

  // Fixed amount of ideal gas
  plot("Boyle at fixed T", "Volume", 1, 5, "Pressure", "Unit initial volume and pressure", x => 1/x);
  plot("Charles at fixed P", "Temperature", 1, 5, "Volume", "Unit ratio V to T", x => x);
  plot("Isochoric pressure", "Temperature", 1, 5, "Pressure", "Unit ratio P to T", x => x);
  plot("Reversible adiabatic gas", "Volume", 1, 5, "Pressure with γ of 1.4", "Unit initial volume and pressure", x => x**(-1.4));
  plot("Isothermal reversible work", "Volume", 1, 5, "Work with nRT of 1", "Unit initial volume and pressure", x => log(x));

  // State functions
  plot("Enthalpy", "Pressure", 1, 10, "Enthalpy", "Internal energy 10 and volume 2", x => 10+2*x);
  plot("Helmholtz energy", "T", 1, 10, "Helmholtz", "Energy 10 and entropy 1", x => 10-x);
  plot("Gibbs energy", "T", 1, 10, "Gibbs with H of 12", "Energy 10 and entropy 1", x => 12-x);
  plot("Reversible entropy", "T", 1, 10, "Entropy change for unit heat", "Energy 10 and entropy 1", x => 1/x);
  plot("Simple closed system", "dS", 0, .1, "Internal energy change", "T of 4 at fixed volume", x => 4*x);

  // Heat cycles using positive heat magnitudes
  plot("Engine efficiency", "Cold heat", 0, 9, "Efficiency", "Hot reservoir receives or supplies 10 heat units", x => (10-x)/10);
  plot("Cycle work", "Cold heat", 0, 9, "Work", "Hot reservoir receives or supplies 10 heat units", x => 10-x);
  plot("Carnot limit", "Cold T", 100, 500, "Efficiency", "Hot temperature 500 K", x => 1-x/500);
  plot("Refrigerator coefficient", "Cold heat", 0, 9, "Cooling COP", "Hot reservoir receives or supplies 10 heat units", x => x/(10-x));
  plot("Heat pump coefficient", "Cold heat", 0, 9, "Heating COP", "Hot reservoir receives or supplies 10 heat units", x => 10/(10-x));

  // Classical ideal gas
  plot("Mean kinetic energy", "T", 0, 5, "Energy", "Particle mass, number density and Boltzmann constant normalized to 1", x => 1.5*x);
  plot("RMS speed", "T", 0, 5, "RMS speed", "Particle mass, number density and Boltzmann constant normalized to 1", x => sqrt(3*x));
  plot("Most probable speed", "T", 0, 5, "Mode", "Particle mass, number density and Boltzmann constant normalized to 1", x => sqrt(2*x));
  plot("Mean speed", "T", 0, 5, "Mean speed", "Particle mass, number density and Boltzmann constant normalized to 1", x => sqrt(8*x/PI));
  plot("Kinetic pressure", "T", 0, 5, "Pressure", "Particle mass, number density and Boltzmann constant normalized to 1", x => x);

  // Canonical ensemble
  plot("Inverse temperature", "T", .2, 5, "β", "Energies 0 and 1, Boltzmann constant 1", x => 1/x);
  plot("Partition function", "T", .2, 5, "Z", "Energies 0 and 1, Boltzmann constant 1", x => 1+exp(-1/x));
  plot("State probability", "T", .2, 5, "Excited probability", "Energies 0 and 1, Boltzmann constant 1", x => 1/(1+exp(1/x)));
  plot("Canonical free energy", "T", .2, 5, "Free energy", "Energies 0 and 1, Boltzmann constant 1", x => -x*log(1+exp(-1/x)));
  plot("Mean energy", "T", .2, 5, "Energy", "Energies 0 and 1, Boltzmann constant 1", x => 1/(1+exp(1/x)));

  // Point charges in vacuum
  plot("Coulomb force magnitude", "r", .5, 5, "Force", "Point source of unit charge, k set to one", x => 1/x**2);
  plot("Coulomb constant", "r (m)", .5, 5, "Force per unit charge product", "Vacuum Coulomb constant in SI", x => 8.98755e9/x**2);
  plot("Electric field", "r", .5, 5, "Field", "Point source of unit charge, k set to one", x => 1/x**2);
  plot("Point charge potential", "r", .5, 5, "Potential", "Point source of unit charge, k set to one", x => 1/x);
  plot("Electric potential energy", "r", .5, 5, "Energy for test charge 2", "Point source of unit charge, k set to one", x => 2/x);

  // Electric fields
  plot("Uniform electric flux", "Angle", 0, 3.14, "Flux", "Unit field and area, angles in radians", x => cos(x));
  plot("Potential difference", "Distance", 0, 5, "Voltage", "Uniform field 2 along path", x => -2*x);
  plot("Potential gradient", "x", -3, 3, "Field", "Potential x²", x => -2*x);
  plot("Electric dipole", "Separation", 0, 5, "Dipole", "Charge 2", x => 2*x);
  plot("Dipole torque", "Angle", 0, 3.14, "Torque with unit dipole", "Unit field and area, angles in radians", x => sin(x));

  // Ideal capacitors
  plot("Capacitance", "Voltage", 1, 8, "Capacitance at charge 2", "Capacitors in normalized units", x => 2/x);
  plot("Parallel plates", "Gap", .1, 3, "Capacitance", "Unit permittivity and area", x => 1/x);
  plot("Capacitor energy", "Voltage", 1, 8, "Energy with C of 2", "Capacitors in normalized units", x => x*x);
  plot("Parallel capacitance", "C₂", 0, 5, "Combined C", "First capacitance 2", x => 2+x);
  plot("Series capacitance", "C₂", 0, 5, "Combined C", "First capacitance 2", x => 2*x/(2+x));

  // Uniform conductors
  plot("Current", "Time", 0, 6, "Current for charge t²", "Uniform conductors in scaled units", x => 2*x);
  plot("Current density", "Area", 1, 5, "Density", "Current 3", x => 3/x);
  plot("Drift current magnitude", "Drift speed", 0, 5, "Current", "Unit charge and density with area 2", x => 2*x);
  plot("Wire resistance", "Length", 0, 5, "Resistance", "Unit resistivity and area 2", x => x/2);
  plot("Conductivity", "Resistivity", .1, 5, "Conductivity", "Reciprocal relationship", x => 1/x);

  // Ideal lumped resistors
  plot("Series resistance", "R₂", 1, 10, "Resistance", "First resistance 3 Ω, supply 12 V", x => 3+x);
  plot("Parallel resistance", "R₂", 1, 10, "Resistance", "First resistance 3 Ω, supply 12 V", x => 3*x/(3+x));
  plot("Joule heating", "Current", 0, 5, "Power", "Resistance 3 Ω", x => 3*x*x);
  plot("Unloaded divider", "R₂", 1, 10, "Voltage", "First resistance 3 Ω, supply 12 V", x => 12*x/(3+x));
  plot("Resistor temperature model", "ΔT", 0, 100, "Resistance", "Initial 3 Ω and α of 0.004", x => 3*(1+.004*x));

  // Moving charges and currents
  plot("Lorentz force", "B", .1, 5, "Force without electric field", "Unit positive charge, perpendicular speed 2, unit mass", x => 2*x);
  plot("Wire force", "B", .1, 5, "Force for unit length and current", "Unit positive charge, perpendicular speed 2, unit mass", x => x);
  plot("Gyroradius", "B", .1, 5, "Radius", "Unit positive charge, perpendicular speed 2, unit mass", x => 2/x);
  plot("Cyclotron frequency", "B", .1, 5, "Frequency", "Unit positive charge, perpendicular speed 2, unit mass", x => x);
  plot("Magnetic moment", "Current", 0, 5, "Moment", "Two turns and unit area", x => 2*x);

  // Steady fields in vacuum
  plot("Straight wire field", "Distance", .5, 5, "Field", "Unit permeability and current", x => 1/(tau*x));
  plot("Loop center field", "Radius", .5, 5, "Field", "Unit current and permeability", x => 1/(2*x));
  plot("Long solenoid", "Turn density", 0, 5, "Field", "Unit current and permeability", x => x);
  plot("Ideal toroid", "Distance", .5, 5, "Field for 10 turns", "Unit permeability and current", x => 10/(tau*x));
  plot("Parallel wire force per length", "Distance", .5, 5, "Force per length for unit currents", "Unit permeability and current", x => 1/(tau*x));

  // Magnetic flux
  plot("Uniform magnetic flux", "Time", 0, 12, "Flux with field cos t", "Single loop and sinusoidal driving", x => cos(x));
  plot("Faraday coil emf", "Time", 0, 12, "EMF with flux cos t", "Single loop and sinusoidal driving", x => sin(x));
  plot("Motional emf perpendicular", "Speed", 0, 5, "EMF", "Unit field and length", x => x);
  plot("Self induction", "Time", 0, 12, "EMF for current sin t and L of 1", "Single loop and sinusoidal driving", x => -cos(x));
  plot("Inductor energy", "Time", 0, 12, "Energy for same current", "Single loop and sinusoidal driving", x => .5*sin(x)**2);

  // Sinusoidal steady state
  plot("RMS voltage", "Peak voltage", 0, 10, "RMS", "Sine wave", x => x/sqrt(2));
  plot("Inductive reactance", "ω", .2, 5, "Reactance", "Unit inductance, capacitance and resistance", x => x);
  plot("Capacitive reactance", "ω", .2, 5, "Reactance", "Unit inductance, capacitance and resistance", x => 1/x);
  plot("Series RLC magnitude", "ω", .2, 5, "Impedance", "Unit inductance, capacitance and resistance", x => hypot(1,x-1/x));
  plot("Resonant frequency", "Capacitance", .2, 5, "Frequency", "Unit inductance", x => 1/sqrt(x));

  // Vacuum fields
  plot("Speed of light", "Time (ns)", 0, 10, "Distance (m)", "Light travels at c", x => .299792458*x);
  plot("Plane wave amplitudes", "E", 0, 5, "B (T)", "Light in vacuum, SI units", x => x/299792458);
  plot("Electric energy density", "E", 0, 5, "Energy density", "Light in vacuum, SI units", x => 4.427e-12*x*x);
  plot("Magnetic energy density", "B (T)", 0, 1, "Energy density", "Vacuum", x => x*x/(8*PI*1e-7));
  plot("Poynting vector", "E", 0, 5, "Flux for perpendicular fields with B of 1 T", "Light in vacuum, SI units", x => x/(4*PI*1e-7));

  // Paraxial rays
  plot("Refractive index", "v/c", .25, 1, "Index", "Speed relative to c", x => 1/x);
  plot("Snell law", "Angle", 0, 1.57, "Refraction angle", "Angles in radians, air to glass", x => asin(sin(x)/1.5));
  plot("Critical angle for n₁ above n₂", "n₁", 1.01, 3, "Critical angle", "Second medium air", x => asin(1/x));
  plot("Thin lens", "Object distance", 1.1, 6, "Image distance", "Unit focal length", x => x/(x-1));
  plot("Transverse magnification", "Object distance", 1.1, 6, "Magnification", "Unit focal length", x => -1/(x-1));

  // Coherent light
  plot("Double slit maxima", "m", 1, 8, "Angle (rad)", "Slit width or spacing 10 wavelengths", x => asin(x/10));
  plot("Single slit minima for nonzero m", "m", 1, 8, "Angle (rad)", "Slit width or spacing 10 wavelengths", x => asin(x/10));
  plot("Small angle fringe spacing", "Screen distance", 0, 10, "Spacing", "Spacing of 10 wavelengths", x => x/10);
  plot("Malus law", "θ", 0, 3.14, "Intensity", "Unit incident intensity", x => cos(x)**2);
  plot("Brewster angle", "n₂", 1, 3, "Angle (rad)", "First medium air", x => atan(x));

  // Inertial frames
  plot("Lorentz factor", "v/c", 0, .99, "Lorentz factor", "Natural units with c of 1", x => 1/sqrt(1-x*x));
  plot("Time dilation", "v/c", 0, .99, "Time for proper interval 2", "Natural units with c of 1", x => 2/sqrt(1-x*x));
  plot("Length contraction", "v/c", 0, .99, "Length for rest length 2", "Natural units with c of 1", x => 2*sqrt(1-x*x));
  plot("Collinear velocity addition", "v/c", 0, .99, "Result for u′ of 0.5", "Natural units with c of 1", x => (x+.5)/(1+.5*x));
  plot("Spacetime interval", "Distance", 0, 4, "Interval squared", "Time interval 2", x => 4-x*x);

  // Massive particles
  plot("Rest energy", "Mass", 0, 5, "Energy", "Energy in natural units", x => x);
  plot("Relativistic momentum", "v/c", 0, .99, "Momentum", "Unit rest mass and c of 1", x => x/sqrt(1-x*x));
  plot("Total energy", "v/c", 0, .99, "Energy", "Unit rest mass and c of 1", x => 1/sqrt(1-x*x));
  plot("Relativistic kinetic energy", "v/c", 0, .99, "Kinetic", "Unit rest mass and c of 1", x => 1/sqrt(1-x*x)-1);
  plot("Rapidity", "v/c", 0, .99, "Rapidity", "Unit rest mass and c of 1", x => atanh(x));

  // Photons and matter
  plot("Photon energy", "ν", 0, 5, "Energy", "Units with Planck constant 1", x => x);
  plot("Photon momentum", "λ", .2, 5, "Momentum", "Unit Planck constant", x => 1/x);
  plot("Reduced Planck constant", "Cycles", 0, 5, "Angular momentum", "Compare h and ℏ per radian", x => x, x => x/tau);
  plot("Photoelectric maximum", "ν", 1, 5, "Kinetic above threshold", "Unit work function and h", x => x-1);
  plot("Compton shift", "θ", 0, 3.14, "Shift", "In Compton wavelengths", x => 1-cos(x));

  // One dimensional states
  plot("Normalization", "Position", 0, 1, "Cumulative probability", "Ground state in a unit width well", x => x-sin(tau*x)/tau);
  plot("Momentum operator", "k", -4, 4, "Momentum of plane wave", "Reduced Planck constant 1", x => x);
  plot("Expectation", "Position", 0, 1, "Position expectation integrand", "Ground state in a unit width well", x => 2*x*sin(PI*x)**2);
  plot("Stationary states", "Position", 0, 1, "Wave and Hψ in units of ground energy", "Ground state in a unit width well", x => sqrt(2)*sin(PI*x), x => sqrt(2)*sin(PI*x));
  plot("Infinite well energy", "n", 1, 8, "Relative energy", "Ground energy as unit", x => x*x);

  // Bound systems
  plot("Oscillator levels", "n", 0, 8, "Energy with ω of 1", "Natural units with ℏ and mass 1", x => x+.5);
  plot("Zero point spread", "ω", .2, 5, "Spread", "Ground state", x => sqrt(.5/x));
  plot("Angular momentum squared", "n", 0, 8, "L² for ℓ of n", "Natural units with ℏ and mass 1", x => x*(x+1));
  plot("Angular projection", "m", -3, 3, "Projection", "ℓ fixed at 3", x => x);
  plot("Spin magnitude", "n", 0, 8, "Spin for s of n", "Natural units with ℏ and mass 1", x => sqrt(x*(x+1)));

  // Periodic crystals
  plot("Bragg law", "n", 1, 5, "Angle", "Spacing 3 wavelengths", x => asin(x/6));
  plot("Cubic plane spacing", "n", 1, 8, "Spacing", "Unit cube and indices (n 1 1)", x => 1/sqrt(x*x+2));
  plot("Group velocity", "k", -3, 3, "Velocity", "Band energy −2 cos k in units with ℏ of 1", x => 2*sin(x));
  plot("Band effective mass", "k", -1.4, 1.4, "Mass", "Energy −2 cos k and ℏ of 1", x => .5/cos(x));
  plot("Fermi occupation", "Energy", -5, 5, "Occupation", "Zero chemical potential and thermal energy 1", x => 1/(exp(x)+1));

  // Linear transport
  plot("Fick flux", "Gradient", -3, 3, "Flux", "Unit diffusivity", x => -x);
  plot("Diffusion equation", "Time", .1, 5, "Density at origin for unit point release", "Unit diffusion coefficient", x => 1/sqrt(4*PI*x));
  plot("One dimensional diffusion", "Time", .1, 5, "Mean squared distance", "Unit diffusion coefficient", x => 2*x);
  plot("Thermal diffusivity", "Density", .2, 5, "Diffusivity", "Unit conductivity and specific heat", x => 1/x);
  plot("Einstein mobility", "Temperature", .2, 5, "Mobility", "Unit diffusivity and charge and Boltzmann constant", x => 1/x);

  // Conservative mechanical systems
  plot("Lagrangian", "Time", 0, 6.28, "Lagrangian", "Unit oscillator with position cos t", x => -.5*cos(2*x));
  plot("Action", "Time", 0, 6.28, "Action from time zero", "Unit oscillator with position cos t", x => -.25*sin(2*x));
  plot("Canonical momentum", "Time", 0, 6.28, "Momentum", "Unit oscillator with position cos t", x => -sin(x));
  plot("Euler Lagrange", "Time", 0, 6.28, "Force and momentum derivative", "Unit oscillator with position cos t", x => -cos(x), x => -cos(x));
  plot("Hamiltonian", "Time", 0, 6.28, "Energy and potential", "Unit oscillator with position cos t", x => .5, x => .5*cos(x)**2);

  // Dispersion and interference
  plot("Phase velocity", "k", .1, 6, "Speed", "Dispersion ω equals k²", x => x);
  plot("Group speed", "k", .1, 6, "Speed", "Dispersion ω equals k²", x => 2*x);
  plot("Path phase shift", "Distance", 0, 5, "Phase", "Wavelength 2", x => PI*x);
  plot("Two source intensity", "Phase", 0, 6.28, "Intensity", "Each source intensity 1", x => 2+2*cos(x));
  plot("Deep water waves", "k", .1, 6, "Frequency", "Earth gravity", x => sqrt(9.81*x));

  // Acoustic boundaries at normal incidence
  plot("Acoustic impedance", "Density", .1, 6, "Impedance", "Sound speed 2", x => 2*x);
  plot("Pressure reflection", "Z₂", .1, 6, "Amplitude ratio", "First medium impedance 1", x => (x-1)/(x+1));
  plot("Intensity transmission", "Z₂", .1, 6, "Transmission", "First medium impedance 1", x => 4*x/(1+x)**2);

  // Elliptical orbits with μ=G(M+m)
  plot("Vis viva", "r", 1, 3, "Speed", "Semimajor axis 2 and GM of 1", x => sqrt(2/x-.5));
  plot("Periapsis", "e", 0, .9, "Periapsis", "Semimajor axis 2 and GM of 1", x => 2*(1-x));
  plot("Apoapsis", "e", 0, .9, "Apoapsis", "Semimajor axis 2 and GM of 1", x => 2*(1+x));
  plot("Semilatus rectum", "e", 0, .9, "Semilatus", "Semimajor axis 2 and GM of 1", x => 2*(1-x*x));
  plot("Orbit shape", "ν", 0, 6.28, "Radius", "Eccentricity 0.5 and axis 2", x => 1.5/(1+.5*cos(x)));

  // Keplerian motion
  plot("Mean motion", "a", .5, 6, "Motion", "GM of 1 and eccentricity 0.5", x => x**(-1.5));
  plot("Mean anomaly", "Time", 0, 6, "Anomaly", "Mean motion 2 and epoch 0", x => 2*x);
  plot("Kepler equation", "E", 0, 6.28, "Mean anomaly", "Eccentricity 0.5", x => x-.5*sin(x));
  plot("Radius from eccentric anomaly", "E", 0, 6.28, "Radius", "Axis 2 and eccentricity 0.5", x => 2-cos(x));
  plot("Specific energy", "a", .5, 6, "Energy", "GM of 1 and eccentricity 0.5", x => -.5/x);

  // Two body systems
  plot("Reduced mass", "Mass", 1, 8, "Reduced mass", "Companion mass 1", x => x/(1+x));
  plot("Barycenter", "Mass", 1, 8, "First radius for total separation 1", "Companion mass 1", x => 1/(1+x));
  plot("Relative axis", "First radius", 0, 5, "Axis", "Second radius 2", x => x+2);
  plot("Specific angular momentum", "a", .1, 6, "Momentum", "Circular orbit GM of 1", x => sqrt(x));
  plot("Areal rate", "h", 0, 6, "Rate", "Conserved angular momentum", x => x/2);

  // Nearby stars
  plot("Parallax distance", "Parallax", .1, 1, "Parsecs", "Arcseconds", x => 1/x);
  plot("Astrometric tangential speed", "Distance", 1, 20, "km/s at 0.2 arcsecond per year", "Distance in parsecs", x => .948094*x);
  plot("Space velocity", "Radial speed", -5, 5, "Speed", "Tangential speed 3", x => hypot(x,3));
  plot("Proper motion", "RA component", -5, 5, "Motion", "Declination component 1", x => hypot(x,1));
  plot("Small angular size", "Distance", 1, 20, "Radians for size 0.01 pc", "Distance in parsecs", x => .01/x);

  // Observer at latitude φ
  plot("Hour angle", "LST", 0, 24, "Hour angle", "Right ascension 3 hours", x => x-3);
  plot("Altitude", "δ", -.9, .9, "Altitude at meridian", "Latitude 0.5 radian, declination in radians", x => PI/2-abs(.5-x));
  plot("Zenith distance", "Altitude", 0, 90, "Zenith", "Degrees above horizon", x => 90-x);
  plot("Geometric rise hour angle", "δ", -.9, .9, "Rise angle magnitude", "Latitude 0.5 radian, declination in radians", x => acos(-tan(.5)*tan(x)));
  plot("Upper culmination", "δ", -.9, .9, "Maximum altitude", "Latitude 0.5 radian, declination in radians", x => PI/2-abs(.5-x));

  // Sky geometry
  plot("Angular separation", "Angle", 0, 3.14, "Separation for two equatorial points", "Angles in radians", x => acos(cos(x)));
  plot("Sky solid angle", "δ", -1.57, 1.57, "Solid angle factor", "Declination in radians", x => cos(x));
  plot("Circular sky cap", "Angle", 0, 3.14, "Solid angle", "Angles in radians", x => tau*(1-cos(x)));
  plot("Full sky", "Angle", 0, 3.14, "Sky coverage in sr", "Angles in radians", x => tau*(1-cos(x)), x => 4*PI);
  plot("Plane parallel airmass", "Zenith angle", 0, 1.3, "Airmass", "Plane parallel model", x => 1/cos(x));

  // Optical telescopes
  plot("Collecting area", "D (m)", .1, 4, "Area", "Wavelength 500 nm and objective focal length 4 m", x => PI*x*x/4);
  plot("Rayleigh resolution", "D (m)", .1, 4, "Arcseconds", "Wavelength 500 nm and objective focal length 4 m", x => 1.22*5e-7*206265/x);
  plot("Focal ratio", "D (m)", .1, 4, "Focal ratio", "Wavelength 500 nm and objective focal length 4 m", x => 4/x);
  plot("Eyepiece magnification", "Eyepiece mm", 5, 50, "Magnification", "Objective 4000 mm", x => 4000/x);
  plot("Plate scale", "Focal mm", 200, 2000, "Arcsec per mm", "Plate scale", x => 206265/x);

  // Photon counting
  plot("Photon rate", "λ (nm)", 300, 900, "Rate per watt", "Photon wavelength", x => x*1e-9/1.98644586e-25);
  plot("Detected counts", "Time", 1, 20, "Counts", "Count rate 100 and efficiency 0.8", x => 80*x);
  plot("Shot noise", "Counts", 1, 100, "Noise", "Poisson noise", x => sqrt(x));
  plot("Background limited ratio", "Background", 10, 200, "Signal to noise", "Signal 5 counts", x => 5/sqrt(x));
  plot("Independent image stacking", "n", 1, 25, "Signal to noise", "Single image ratio 3", x => 3*sqrt(x));

  // Magnitudes and extinction
  plot("Apparent magnitude", "Flux ratio", .1, 10, "Magnitude", "Photometric magnitudes", x => -2.5*log10(x));
  plot("Distance modulus", "Parsecs", 1, 100, "Modulus", "No extinction", x => 5*log10(x/10));
  plot("Color index", "Flux ratio", .1, 10, "Color for equal zero points", "Photometric magnitudes", x => -2.5*log10(x));
  plot("Color excess", "Observed color", 0, 2, "Excess", "Intrinsic color 0.2", x => x-.2);
  plot("Extinction ratio", "Excess", .1, 1, "Ratio", "Extinction 1 magnitude", x => 1/x);

  // Flux and luminosity
  plot("Isotropic flux", "Distance", 1, 10, "Flux at luminosity 1", "Isotropic source", x => 1/(4*PI*x*x));
  plot("Bolometric magnitude", "Solar luminosities", .1, 10, "Magnitude", "Solar magnitude 4.74", x => 4.74-2.5*log10(x));
  plot("Bolometric correction", "Visual magnitude", 0, 8, "Correction", "Bolometric magnitude 4", x => 4-x);
  plot("Spectral flux conversion", "λ", 1, 5, "Flux per wavelength", "Constant unit spectral flux with c set to 1", x => 1/x**2);
  plot("Bolometric flux", "Bandwidth", 0, 5, "Integrated flux", "Unit flat spectrum", x => x);

  // Spectral lines
  plot("Redshift", "λ (nm)", 400, 800, "Redshift", "Rest wavelength 500 nm", x => x/500-1);
  plot("Low speed radial motion", "Redshift", -.01, .01, "km/s", "Small redshift", x => 299792*x);
  plot("Resolving power", "λ (nm)", 400, 800, "Resolving power at 0.1 nm resolution", "Rest wavelength 500 nm", x => x*10);
  plot("Equivalent width", "Line width", 0, 10, "Width", "Rectangular absorption depth 0.4", x => .4*x);
  plot("Thermal velocity spread", "Temperature", 0, 10, "Spread", "Unit mass and Boltzmann constant", x => sqrt(x));

  // Blackbody spectra
  plot("Wien displacement", "T (K)", 1000, 10000, "Peak nm", "Blackbody in SI units", x => 2897772/x);
  plot("Rayleigh Jeans limit", "T (K)", 1000, 10000, "Radiance at 1 GHz", "Blackbody in SI units", x => 2*1.380649e-23*1e18*x/299792458**2);
  plot("Blackbody surface flux", "T (K)", 1000, 10000, "W per m²", "Blackbody in SI units", x => 5.670374e-8*x**4);
  plot("Radiation energy density", "T (K)", 1000, 10000, "J per m³", "Blackbody in SI units", x => 7.5657e-16*x**4);
  plot("Isotropic radiation pressure", "T (K)", 1000, 10000, "Pressure Pa", "Blackbody in SI units", x => 7.5657e-16*x**4/3);

  // Uniform medium
  plot("Optical depth", "Path length", 0, 5, "Optical depth", "Absorption coefficient 2", x => 2*x);
  plot("Source function", "Absorption", .1, 5, "Source", "Unit emissivity", x => 1/x);
  plot("Constant source solution", "τ", 0, 5, "Intensity", "Incoming intensity 1 and source 0.2", x => .2+.8*exp(-x));
  plot("Absorption extinction", "τ", 0, 5, "Magnitudes", "Incoming intensity 1 and source 0.2", x => 2.5*x/log(10));
  plot("Photon mean free path", "Density", .1, 5, "Path", "Unit cross section", x => 1/x);

  // Spherical stars
  plot("Mass continuity", "r", 1, 5, "Mass gradient", "Illustrative local values with density and energy generation 1", x => 4*PI*x*x);
  plot("Luminosity gradient", "r", 1, 5, "Luminosity gradient", "Illustrative local values with density and energy generation 1", x => 4*PI*x*x);
  plot("Mean stellar density", "r", 1, 5, "Density for unit mass", "Illustrative local values with density and energy generation 1", x => 3/(4*PI*x**3));
  plot("Ideal stellar gas", "T", 0, 10, "Pressure", "Unit particle density and Boltzmann constant", x => x);
  plot("Radiative gradient", "r", 1, 5, "Temperature slope with other factors 1", "Illustrative local values with density and energy generation 1", x => -3/(64*PI*x*x));

  // Characteristic scales
  plot("Dynamical time", "Mass", .5, 3, "Time", "Other factors held at unity in scaled units", x => 1/sqrt(x));
  plot("Kelvin Helmholtz time", "Mass", .5, 3, "Time", "Other factors held at unity in scaled units", x => x*x);
  plot("Nuclear lifetime estimate", "Mass", .5, 3, "Time", "Other factors held at unity in scaled units", x => x);
  plot("Solar type mass luminosity", "Solar masses", .7, 1.4, "Solar luminosities", "Approximate solar neighborhood scaling", x => x**3.5);
  plot("Eddington luminosity", "Mass", .5, 3, "Luminosity", "Other factors held at unity in scaled units", x => 4*PI*x);

  // Counting stars
  plot("Power law initial mass function", "Mass", 1, 10, "Population density", "Power law index 2.35 and amplitude 1", x => x**(-2.35));
  plot("Population mass", "Mass", 1, 10, "Mass integrated from 1", "Power law index 2.35 and amplitude 1", x => (1-x**(-.35))/.35);
  plot("Mass to light ratio", "Mass", 1, 10, "Ratio at luminosity 2", "Power law index 2.35 and amplitude 1", x => x/2);
  plot("Specific star formation", "Mass", 1, 10, "Specific rate at SFR of 1", "Power law index 2.35 and amplitude 1", x => 1/x);
  plot("Gas depletion time", "Mass", 1, 10, "Time at SFR of 1", "Power law index 2.35 and amplitude 1", x => x);

  // Spectroscopic binaries
  plot("Velocity amplitude", "Inclination", 0, 1.57, "Velocity", "Circular orbit with period and radius 1", x => tau*sin(x));
  plot("Binary mass function", "K", 0, 5, "Mass function", "Period 2π and G of 1 and circular orbit", x => x**3);
  plot("Mass ratio", "K₁", 0, 8, "Ratio", "Second speed 2", x => x/2);
  plot("Radial velocity", "True anomaly", 0, 6.28, "Velocity", "Circular orbit with amplitude 1 and zero offsets", x => cos(x));
  plot("Circular eclipse crossing", "Relative speed", .1, 5, "Duration", "Unit radius", x => 2/x);

  // Circular transits with uniform stellar brightness
  plot("Transit depth", "Radius ratio", .01, .2, "Depth", "Axis 10 stellar radii and unit period", x => x*x);
  plot("Impact parameter", "Inclination", 1.4, 1.57, "Impact", "Axis 10 stellar radii", x => 10*cos(x));
  plot("Transit probability", "Radius ratio", .01, .2, "Probability", "Axis 10 stellar radii and unit period", x => (1+x)/10);
  plot("Central transit duration", "Radius ratio", .01, .2, "Duration in periods", "Axis 10 stellar radii and unit period", x => asin((1+x)/10)/PI);
  plot("Transit density for small planet", "Axis ratio", 2, 12, "Density", "Unit period and G", x => 3*PI*x**3);

  // Planet environments
  plot("Uniform equilibrium temperature", "Distance", .3, 5, "Kelvin for zero albedo", "Distances in AU from a solar twin", x => 278.3/sqrt(x));
  plot("Atmospheric height", "Gravity", .1, 5, "Scale height", "Unit thermal energy and mass", x => 1/x);
  plot("Isothermal density", "Height", 0, 6, "Relative density", "Height in scale heights", x => exp(-x));
  plot("Hill radius for circular orbit", "Distance", .3, 5, "Hill AU for mass ratio 0.000003", "Distances in AU from a solar twin", x => .01*x);
  plot("Fluid Roche limit", "Density ratio", .1, 5, "Roche in primary radii", "Primary over satellite", x => 2.44*cbrt(x));

  // Clouds and ionization
  plot("Column density", "Density", .2, 5, "Column", "Uniform ionized hydrogen with path length 2", x => 2*x);
  plot("Emission measure", "Density", .2, 5, "Emission", "Uniform ionized hydrogen with path length 2", x => 2*x*x);
  plot("Dispersion measure", "Density", .2, 5, "Dispersion", "Uniform ionized hydrogen with path length 2", x => 2*x);
  plot("Recombination time", "Density", .2, 5, "Time at unit recombination coefficient", "Uniform ionized hydrogen with path length 2", x => 1/x);
  plot("Strömgren radius", "Density", .2, 5, "Radius at unit rate and coefficient", "Uniform ionized hydrogen with path length 2", x => cbrt(3/(4*PI*x*x)));

  // Uniform clouds
  plot("Free fall time", "Density", .2, 5, "Time", "Unit gravitational constant and sound speed", x => sqrt(3*PI/(32*x)));
  plot("Jeans mass", "Density", .2, 5, "Mass", "Unit gravitational constant and sound speed", x => 4*PI*x*(sqrt(PI/x)/2)**3/3);
  plot("Virial parameter", "Dispersion", 0, 3, "Virial ratio", "Unit radius mass and G", x => 5*x*x);
  plot("Uniform binding energy", "Radius", .2, 5, "Energy", "Unit mass and G", x => -.6/x);
  plot("Isothermal sound speed", "T", 0, 5, "Speed", "Unit particle mass and Boltzmann constant", x => sqrt(x));

  // Galaxies and clusters
  plot("Spherical enclosed mass", "Radius", .5, 6, "Mass", "Unit circular speed, scale radius and G", x => x);
  plot("Angular rotation", "Radius", .5, 6, "Rotation rate", "Unit circular speed, scale radius and G", x => 1/x);
  plot("Virial equilibrium", "Kinetic energy", 0, 5, "Potential energy", "Time averaged virial balance", x => -2*x);
  plot("Exponential disk", "Radius", .5, 6, "Surface density for central value 1", "Unit circular speed, scale radius and G", x => exp(-x));
  plot("Infinite exponential disk mass", "Scale length", .5, 6, "Mass", "Unit central density", x => tau*x*x);

  // Nonrotating compact objects
  plot("Photon sphere", "Solar masses", 1, 20, "Radius km", "Nonrotating compact object", x => 4.43*x);
  plot("Innermost stable circular orbit", "Solar masses", 1, 20, "Radius km", "Nonrotating compact object", x => 8.86*x);
  plot("Horizon area", "Solar masses", 1, 20, "Area km²", "Nonrotating compact object", x => 4*PI*(2.953*x)**2);
  plot("Static gravitational redshift", "r/rₛ", 1.05, 8, "Redshift", "Observed at infinity", x => 1/sqrt(1-1/x)-1);
  plot("Hawking temperature", "Solar masses", 1, 20, "Kelvin", "Nonrotating compact object", x => 6.17e-8/x);

  // Steady spherical and thin disk estimates
  plot("Accretion luminosity", "Rate", 0, 5, "Luminosity at 10% efficiency", "Normalized units with c and G set to one", x => .1*x);
  plot("Eddington ratio", "Luminosity", 0, 5, "Ratio", "Eddington limit 2", x => x/2);
  plot("Spherical inflow", "Radius", 1, 5, "Rate", "Unit density and speed", x => 4*PI*x*x);
  plot("Bondi radius convention", "Sound speed", .2, 5, "Radius", "Unit GM", x => 1/x);
  plot("Newtonian disk flux", "Radius", 1, 6, "Flux", "Unit GM and rate and inner radius", x => 3*(1-1/sqrt(x))/(8*PI*x**3));

  // Thin point lens with angular diameter distances
  plot("Weak deflection", "Impact", 10, 100, "Deflection", "Impact measured in GM/c²", x => 4/x);
  plot("Einstein angle", "Mass", .1, 5, "Einstein angle", "Geometry and constants normalized", x => sqrt(x));
  plot("Lens equation", "Angle", .2, 4, "Source angle", "Angles in Einstein radii", x => x-1/x);
  plot("Image positions", "Angle", .2, 4, "Two images", "Angles in Einstein radii", x => (x+sqrt(x*x+4))/2, x => (x-sqrt(x*x+4))/2);
  plot("Point magnification for u=β/θ_E positive", "Angle", .2, 4, "Magnification", "Angles in Einstein radii", x => (x*x+2)/(x*sqrt(x*x+4)));

  // Expanding universe with present scale one
  plot("Scale and redshift", "Redshift", 0, 6, "Scale", "Present scale factor 1", x => 1/(1+x));
  plot("Critical density", "H", 0, 5, "Density", "Gravitational constant 1", x => 3*x*x/(8*PI));
  plot("Density parameter", "Density", 0, 5, "Fraction", "Critical density 2", x => x/2);
  plot("CMB temperature", "Redshift", 0, 6, "Temperature K", "Present scale factor 1", x => 2.7255*(1+x));
  plot("Deceleration parameter", "Power", .3, 3, "Deceleration", "Scale proportional to time raised to this power", x => 1/x-1);

  // Cosmological distance measures
  plot("Hubble distance", "H₀", 50, 100, "Mpc", "Hubble constant in km/s/Mpc", x => 299792/x);
  plot("Comoving radial distance", "Redshift", 0, 5, "Distance", "Flat model with constant H, distances in c/H", x => x);
  plot("Luminosity distance", "Redshift", 0, 5, "Distance", "Flat model with constant H, distances in c/H", x => x*(1+x));
  plot("Angular diameter distance", "Redshift", 0, 5, "Distance", "Flat model with constant H, distances in c/H", x => x/(1+x));
  plot("Lookback time", "Redshift", 0, 5, "Time in Hubble units", "Flat model with constant H, distances in c/H", x => log(1+x));

  // Circular binary at leading order
  plot("Chirp mass", "Mass", .1, 5, "Chirp mass", "Equal masses in normalized units", x => x/2**.2);
  plot("Dominant frequency", "Orbital Hz", 0, 50, "GW frequency", "Circular binary", x => 2*x);
  plot("Chirp rate", "Frequency", .01, .1, "Chirp rate", "Unit chirp mass and G and c", x => 96/5*PI**(8/3)*x**(11/3));
  // Guided atlas entries
  plot("newton","Acceleration",0,10,"Force (N)","Mass 2 kg, acceleration in m/s²",x=>2*x);
  plot("energy","Height (m)",0,10,"Potential / kinetic (J)","1 kg falling from 10 m without drag",x=>9.81*x,x=>9.81*(10-x));
  plot("first-law","Heat (J)",0,20,"ΔU (J)","Work done by the system is 5 J",x=>x-5);
  plot("maxwell","Radius",.1,3,"Enclosed flux","Uniform unit charged ball, radius and permittivity 1",x=>min(x**3,1));
  plot("maxwell-full","Position",0,12,"E and cB","Plane wave at a fixed instant in vacuum",x=>sin(x),x=>sin(x));
  plot("bernoulli","Speed",0,4,"Pressure","Unit density at fixed height with total pressure 10",x=>10-x*x/2);
  plot("navier-stokes","Radius",-1,1,"Speed","Laminar pipe flow along a diameter, peak speed 1",x=>1-x*x);
  plot("rc-circuit","Time (s)",0,6,"Voltage (V)","5 V supply with a 1 s time constant",x=>5*(1-exp(-x)));
  plot("derivative","Step h",.01,2,"Secant / tangent","Compare slopes of x² at x of 1",x=>2+x,x=>2);
  plot("integral","Upper bound",0,4,"Integral / slope","Area under t² from zero and its rate of change",x=>x**3/3,x=>x*x);
  plot("matrix","Vector scale",-3,3,"Original / transformed","Eigenvector along x with eigenvalue 2",x=>x,x=>2*x);
  plot("bayes","Prior",0,1,"Posterior","Likelihood 0.9 and false positive probability 0.1",x=>.9*x/(.9*x+.1*(1-x)));
  plot("gradient","k",0,12,"Iterate","Minimize x² from 4 with step size 0.2",x=>4*.6**x);
  plot("kepler","Axis (AU)",.1,10,"Period (yr)","Orbit around a solar mass",x=>x**1.5);
  plot("stellar-structure","r/R",0,1,"Pressure fraction","Uniform density star with zero surface pressure",x=>1-x*x);
  plot("stellar-luminosity","T/T☉",.2,2,"L/L☉","Fixed solar radius",x=>x**4);
  plot("gw-strain","Time",0,10,"Strain × 10²¹","Illustrative sinusoidal wave",x=>sin(3*x));
  plot("nernst","Q",.1,10,"Voltage (V)","298 K, one electron and standard potential 1 V",x=>1-.02569*log(x));
  plot("michaelis-menten","Substrate",0,10,"Rate","Half saturation at 2 and limiting rate 1",x=>x/(2+x));
  plot("shannon","Probability",.001,.999,"Bits","Binary outcome",x=>-x*log2(x)-(1-x)*log2(1-x));
  plot("transfer","Frequency",0,10,"Gain","First order low pass with unit time constant, rad/s",x=>1/hypot(1,x));
  plot("radiative-transfer","Optical depth",0,6,"Intensity","Source function 2 with unit incoming intensity",x=>2-exp(-x));
  plot("trig-identity","Angle",0,tau,"Sine² / cosine²","The two heights add to 1",x=>sin(x)**2,x=>cos(x)**2);
  plot("ode-growth","Time",0,6,"Amount","Initial amount 1 and growth rate 0.5",x=>exp(.5*x));
  plot("fermat-little","n",1,14,"Residue","n⁶ modulo 7, including multiples of 7 for comparison",x=>x**6%7);
  plot("binomial","k",0,10,"Coefficient","Coefficients in the tenth power of a sum",x=>choose(10,x));
  plot("euler-characteristic","n",3,12,"V + F and E + 2","Pyramid with an n-sided base",x=>2*(x+1),x=>2*x+2);
  plot("demorgan","k",0,3,"Both truth values","Rows 00, 01, 10, 11 for the two inputs",x=>x===3?0:1,x=>Number(!(floor(x/2)&&x%2)));
  plot("boltzmann","Microstates",1,32,"Entropy in kB","Equally likely microstates",x=>log(x));
  plot("nuclear-decay","Time",0,10,"Expected count","Initial population 100 and half-life 2",x=>100*.5**(x/2));
  plot("particle-energy","Momentum",-4,4,"Energy","Unit mass and c of 1",x=>hypot(x,1));
  plot("chemical-equilibrium","Reactant activity",.1,5,"Product activity","One-to-one reaction at equilibrium with K of 2",x=>2*x);
  plot("hardy-weinberg","Allele p",0,1,"p² and 2pq","Homozygote and heterozygote fractions",x=>x*x,x=>2*x*(1-x));
  plot("hooke","Strain",0,.001,"Stress (MPa)","Young’s modulus 200 GPa",x=>200000*x);
  plot("planck-law","hν/kT",.01,10,"Scaled radiance","Fixed temperature and frequency spectrum",x=>x**3/(exp(x)-1));
  plot("lcdm","Scale factor",.2,2,"H/H₀","Flat model with matter 0.3 and dark energy 0.7",x=>sqrt(.3/x**3+.7));
  plot("jeans-instability","Density",.1,5,"Jeans length","Unit sound speed and gravitational constant",x=>sqrt(PI/x));
  plot("bloch","Position",0,12,"Real / imaginary","Phase k of 1 and periodic envelope cos(3x)",x=>cos(3*x)*cos(x),x=>cos(3*x)*sin(x));
  const a0=52.9177; // picometres
  const levels=["Bohr radius","Bohr orbit","Hydrogen energy","Rydberg spectrum","Transition frequency"];
  const levelEnergy=n=>-13.6057/(n*n);
  const radiusDensity=r=>4*r*r*exp(-2*r);
  const radiusNote="The gold circle marks one Bohr radius (52.9 pm). The cloud samples the hydrogen 1s state. The curve shows probability per unit radius, which peaks at a₀. Move the probe to compare shells.";
  const notes=[
    radiusNote,
    "In the historical Bohr model, the allowed radius grows as n². The circles are model orbits. A quantum state has a probability distribution.",
    "Hydrogen’s bound energy levels cluster near zero as n increases. The selected level is highlighted in gold.",
    "A drop to a lower level emits light. Choose the lower level and jump size to change the wavelength. The wave is drawn to a relative scale.",
    "A larger energy gap means a higher photon frequency. Compare the highlighted levels and the wave crest spacing."
  ];
  // Exact radial sampling for the dimensionless hydrogen 1s density 4r² exp(−2r).
  const cloud=Array.from({length:4600},()=>{
    const r=-log(Math.random()*Math.random()*Math.random())/2;
    const angle=Math.random()*tau;
    const projected=r*sqrt(1-(Math.random()*2-1)**2);
    return [projected*cos(angle),projected*sin(angle)];
  });
  function circle(c,x,y,r,color){
    c.beginPath();
    c.arc(x,y,r,0,tau);
    c.strokeStyle=color;
    c.stroke();
  }
  function hydrogen(c,w,h,mode,p){
    const cx=w*.24,cy=h*.5;
    const scale=min(w*.19,h*.36);
    c.save();
    if(mode===0){
      const unit=scale/3;
      c.fillStyle="#75c7ff5c";
      for(const [x,y] of cloud){
        if(hypot(x,y)<3.25)c.fillRect(cx+x*unit,cy+y*unit,1.6,1.6);
      }
      c.lineWidth=1.6;
      circle(c,cx,cy,unit,gold);
      c.setLineDash([3,4]);
      circle(c,cx,cy,p.radius*unit,mint);
      c.setLineDash([]);
      dot(c,cx,cy,4,gold);
      stroke(c,cx,cy-unit,cx,cy-scale-6,gold);
      label(c,"a₀ ≈ 52.9 pm",cx,cy-scale-12,gold);
      label(c,"Hydrogen 1s",cx,h-16);
      const X=r=>w*(.5+.108*r),Y=v=>h*(.8-v*1.05);
      label(c,"Radial probability",w*.73,26,mint);
      stroke(c,X(0),Y(0),X(4.25),Y(0),ink);
      stroke(c,X(0),Y(0),X(0),Y(.6),ink);
      for(let i=0;i<=4;i++)label(c,i+"",X(i),Y(0)+16);
      label(c,"Radius / a₀",w*.72,h-12);
      c.beginPath();
      for(let i=0;i<=200;i++)c.lineTo(X(i/50),Y(radiusDensity(i/50)));
      c.strokeStyle=mint;
      c.lineWidth=2.5;
      c.stroke();
      stroke(c,X(1),Y(0),X(1),Y(radiusDensity(1)),gold);
      label(c,"a₀",X(1),Y(radiusDensity(1))-10,gold);
      dot(c,X(p.radius),Y(radiusDensity(p.radius)),5,mint);
    }else{
      const n=p.level+(p.jump||0);
      const maxN=max(4,n);
      const energyY=i=>h*(.17-.048*levelEnergy(i));
      const y=i=>mode===1?energyY(i):h*(.86-.72*(i-1)/(maxN-1));
      const left=mode===1?w*.57:w*.14;
      const end=mode===1?w*.94:w*.42;
      label(c,mode===1?"Energy (eV)":"Hydrogen levels",(left+end)/2,20,ink,"center",w*.4);
      for(let i=1;i<=maxN;i++){
        const active=i===n || i===p.level;
        stroke(c,left,y(i),end,y(i),active?gold:"#516583",active?3:1);
        if(mode!==1||active)label(c,"n="+i,left-6,y(i)+4,active?gold:ink,"right");
        if(mode===1)circle(c,cx,cy,scale*(i/maxN)**2,active?gold:"#37465f");
      }
      if(mode===1){
        dot(c,cx,cy,4,gold);
        const r=scale*(n/maxN)**2;
        stroke(c,cx,cy,cx+r,cy,mint);
        dot(c,cx+r,cy,4,mint);
        label(c,"r = "+n*n+" a₀",cx,h-15,mint);
        label(c,levelEnergy(n).toFixed(3),end,y(n)+17,gold,"right");
      }else if(mode===2){
        label(c,"Actual spacing (eV)",w*.73,20,mint,"center",w*.46);
        for(let i=1;i<=maxN;i++)stroke(c,w*.58,energyY(i),w*.93,energyY(i),i===n?gold:blue,i===n?3:1);
        stroke(c,end,y(n),w*.58,energyY(n),gold);
        label(c,levelEnergy(n).toFixed(3)+" eV",w*.75,h-14,gold);
      }else{
        const mid=(left+end)/2,tip=y(p.level);
        stroke(c,mid,y(n),mid,tip,mint,3);
        for(const d of [-1,1])stroke(c,mid,tip,mid+d*6,tip-9,mint,3);
        const gap=levelEnergy(n)-levelEnergy(p.level);
        label(c,"Emitted light",w*.74,h*.27,mint);
        c.beginPath();
        for(let i=0;i<=500;i++){
          const t=i/500;
          c.lineTo(w*(.53+.42*t),cy+h*.1*sin(tau*t*gap));
        }
        c.strokeStyle=mint;
        c.lineWidth=2;
        c.stroke();
        label(c,format(1239.842/gap)+" nm",w*.74,h*.74,gold);
      }
    }
    c.restore();
  }

  levels.forEach((name,mode)=>{
    const e=byName.get(name);
    e.chart=true;
    e.params=mode===0?[["radius","Probe radius","a₀",0,3,.01]]:
      [["level",mode>=3?"Lower level":"Energy level","n",1,mode>=3?3:5,1]];
    if(mode>=3)e.params.push(["jump","Level difference","Δn",1,4,1]);
    e.defaults=mode===0?{radius:1}:mode>=3?{level:2,jump:1}:{level:2};
    e.description=notes[mode];
    e.sub=mode===0?"Hydrogen · ground state":mode===1?"Historical Bohr model":"Hydrogen · heavy nucleus approximation";
    e.draw=(c,w,h,t,p)=>hydrogen(c,w,h,mode,p);
    e.metrics=p=>{
      if(mode===0)return [["Bohr radius",a0,"pm"],["Probe",format(p.radius*a0),"pm"],["Radial density",format(radiusDensity(p.radius)),"per a₀"]];
      if(mode<3)return [["Level",p.level,""],["Bohr model radius",format(a0*p.level**2),"pm"],["Energy",format(levelEnergy(p.level)),"eV"]];
      const gap=levelEnergy(p.level+p.jump)-levelEnergy(p.level);
      return [["Energy gap",format(gap),"eV"],["Wavelength",format(1239.842/gap),"nm"],["Frequency",format(241.799*gap),"THz"]];
    };
  });
  const surface=document.getElementById("canvas");
  function inspect(event){
    const e=byId.get(selected);
    if(!e?.probeAt)return;
    const rect=surface.getBoundingClientRect();
    const input=document.querySelector('[data-param="probe"]');
    if(!input || !rect.width)return;
    input.value=e.probeAt(event.clientX-rect.left,rect.width);
    input.dispatchEvent(new Event("input",{bubbles:true}));
  }
  surface.addEventListener("pointerdown",event=>{
    if(!byId.get(selected)?.probeAt)return;
    surface.setPointerCapture(event.pointerId);
    inspect(event);
  });
  surface.addEventListener("pointermove",event=>{
    if(surface.hasPointerCapture(event.pointerId))inspect(event);
  });
})();

