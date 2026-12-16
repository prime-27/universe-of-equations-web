// Explanatory diagrams use a shared coordinate system. Numeric curves remain in Graph.
(() => {
  const {sin,cos,tan,asin,atan,atan2,sqrt,abs,min,max,exp,log,PI,hypot,round,floor}=Math;
  const tau=2*PI;
  const mint="#74ebd5",gold="#ffca7b",blue="#89b7ff",pink="#ff95a9",muted="#96abc6",white="#edf6ff";
  const faint="#30465e";
  const clamp=(v,a=0,b=1)=>min(b,max(a,v));
  const num=x=>String(+x.toPrecision(4));
  const names=new Map(equations.map(e=>[e.name,e]));
  const ids=new Map(equations.map(e=>[e.id,e]));
  const toggle=document.getElementById("view-choice");
  let diagram=true;

  function attach(key,kind){
    const entry=names.get(key)||ids.get(key);
    if(!entry?.inspect)throw Error("Missing example for "+key);
    entry.scene=kind;
  }

  // Coordinate frame, drawing tools and accessible text equivalents.
  function draw(c,w,h,e,p,time){
    const timed=e.timed && experiments[e.id](p);
    const [,variable,,lo,hi]=e.params[0];
    const u=timed ? time%10/10 : (p.probe-lo)/(hi-lo);
    const x=timed ? timed[0]+u*(timed[1]-timed[0]) : p.probe;
    const [value,second]=timed ? [timed[4](x)] : e.inspect(x);
    const key=e.name;
    const kind=e.scene;
    const ratio=timed ? u : clamp(e.fraction(x));
    const W=640;
    const H=300;
    c.save();
    const scale=min(w/W,h/H);
    c.translate((w-W*scale)/2,(h-H*scale)/2);
    c.scale(scale,scale);
    c.lineCap="round";
    c.lineJoin="round";
    function line(a,b,d,f,color=faint,width=1.5,dashed=false){
      c.beginPath();c.moveTo(a,b);c.lineTo(d,f);
      if(dashed)c.setLineDash([5,6]);
      c.lineWidth=width;c.strokeStyle=color;c.stroke();c.setLineDash([]);
    }
    function path(points,color,width=2,fill=null){
      c.beginPath();
      for(const [a,b] of points)c.lineTo(a,b);
      if(fill){c.closePath();c.fillStyle=fill;c.fill();}
      c.lineWidth=width;c.strokeStyle=color;c.stroke();
    }
    function curve(fn,color=mint,width=2,n=140){
      path(Array.from({length:n+1},(_,i)=>fn(i/n)),color,width);
    }
    function arrow(a,b,d,f,color=mint,width=2.2){
      const angle=atan2(f-b,d-a),size=min(10,hypot(f-b,d-a)*.4);
      line(a,b,d,f,color,width);
      for(const offset of [-.46,.46])line(d,f,d-size*cos(angle+offset),f-size*sin(angle+offset),color,width);
    }
    function ellipse(a,b,r,s,color,fill=null,width=1.6){
      c.beginPath();c.ellipse(a,b,abs(r),abs(s),0,0,tau);
      if(fill){c.fillStyle=fill;c.fill();}
      c.lineWidth=width;c.strokeStyle=color;c.stroke();
    }
    function circle(a,b,r,color,fill=null,width=1.6){ellipse(a,b,r,r,color,fill,width);}
    function point(a,b,r,color){circle(a,b,r,color,color,1);}
    function box(a,b,d,f,fill,stroke=faint){
      c.fillStyle=fill;c.fillRect(a,b,d,f);
      c.lineWidth=1.5;c.strokeStyle=stroke;c.strokeRect(a,b,d,f);
    }
    function text(s,a,b,color=white,size=15,width=245){
      c.font="500 "+size+"px 'Segoe UI', sans-serif";c.textAlign="center";c.textBaseline="middle";
      c.fillStyle=color;c.fillText(s,a,b,width);
    }
    function halo(a,b,r,color){
      const g=c.createRadialGradient(a,b,0,a,b,r);
      g.addColorStop(0,color+"aa");g.addColorStop(1,color+"00");
      c.fillStyle=g;c.fillRect(a-r,b-r,2*r,2*r);
    }
    function star(a,b,r,color=gold){
      halo(a,b,r*2.1,color);
      const g=c.createRadialGradient(a-.24*r,b-.3*r,0,a,b,r);
      g.addColorStop(0,"#fffbea");g.addColorStop(.72,color);g.addColorStop(1,"#da7940");
      point(a,b,r,g);
    }
    function stars(){
      for(let i=1;i<=164;i++){
        const a=320+311*sin(i*113.53),b=139+124*cos(i*27.63);
        point(a,b,i%7?.33:.85,i%5?"#41516b":"#768ca8");
      }
    }
    function planet(a,b,r,color=blue){
      const g=c.createRadialGradient(a-r*.55,b-r*.45,0,a,b,r);
      g.addColorStop(0,"#d6f5ff");g.addColorStop(.45,color);g.addColorStop(1,"#182840");
      circle(a,b,r,color,g);
    }
    function axes(cx=320,cy=142){
      line(42,cy,598,cy,faint);line(cx,26,cx,254,faint);
    }
    function polygon(n,r,angle=-PI/2){
      return Array.from({length:n},(_,i)=>[320+r*cos(angle+i*tau/n),140+r*sin(angle+i*tau/n)]);
    }
    function wave(a,b,len,amp,cycles,color=mint,phase=0){
      curve(t=>[a+t*len,b-amp*sin(tau*t*cycles+phase)],color,2.4,260);
    }
    let caption="";
    if(e.group==="Space" || kind==="lens" || kind==="gravity")stars();
    switch(kind){
      case "population": {
        const size=min(480,round(value));
        for(let i=0;i<size;i++){
          const t=i*2.4,r=95*sqrt(i/p.capacity);
          point(315+2.35*r*cos(t),138+r*sin(t),3,mint);
        }
        ellipse(315,138,230,100,muted);
        caption="Population at t = "+num(x)+" · capacity "+p.capacity;
        break;
      }
      case "samples": {
        for(let i=0;i<200;i++){
          const a=(i+.5)/200;
          const z=sqrt(-2*log(a))*cos(i*2.4);
          const pos=320+32*(p.mean+p.sigma*z);
          point(pos,57+(i*79)%143,2.6,blue);
        }
        line(320+32*p.mean,32,320+32*p.mean,226,gold,2);
        for(let i=-8;i<=8;i+=2)text(i,320+i*32,241,muted,13);
        caption="Illustrative normal sample · mean in gold";
        break;
      }
      case "ohmic": {
        path([[120,114],[120,68],[259,68],[270,43],[290,93],[310,43],[330,93],[350,43],[370,93],[382,68],[520,68],[520,210],[120,210],[120,150]],mint,3);
        line(92,114,148,114,gold,4);line(103,150,137,150,gold,4);
        text(num(p.resistance)+" Ω",320,22);
        text(num(value)+" V",66,135,gold);
        arrow(452,182,451-230*x/5,182,blue,3);
        text(num(x)+" A",320,139,blue,18);
        caption="Ohm’s law · current through a resistor";
        break;
      }
      case "cosmic": {
        for(let i=1;i<=12;i++){
          const t=i*2.4,r=32+i*5;
          const a=320+1.8*r*cos(t),b=137+r*sin(t);
          const speed=r*p.hubble/300;
          ellipse(a,b,8,3,blue);
          arrow(a,b,a+1.8*speed*cos(t),b+speed*sin(t),mint);
        }
        star(320,137,7);
        caption="Higher H₀ increases recession speeds at all distances";
        break;
      }
      case "gauss": {
        axes(320,224);
        curve(t=>[110+420*t,224-60*x*(2*t-1)**2],mint);
        for(const sign of [-1,1]){
          const px=320+sign*210/sqrt(3);
          line(px,224,px,224-20*x,gold,3);
          point(px,224-20*x,6,gold);
          text((sign<0?"−":"+")+"1/√3",px,244,gold);
        }
        caption="Two equal-weight samples integrate a quadratic exactly";
        break;
      }


      case "lens": {
        if(key==="Weak deflection"){
          const b=x*1.26;
          const slope=tan(value);
          const y=min(188-b,221-slope*310);
          const cy=y+b;
          const ray=s=>y+.5*slope*(s+hypot(s,b));
          for(let i=1;i<=9;i++)ellipse(300,cy,i*14,i*5,"#26384b");
          halo(300,cy,43,gold);
          circle(300,cy,9,gold,"#080b13",2.4);
          ellipse(300,cy,19,4,gold);
          line(30,y,606,y,muted,1.5,true);
          line(300,cy,300,y,blue,1.7,true);
          line(294,y,306,y,blue,2);
          text("b",b<38?253:282,cy-max(23,b/2),blue,17);
          curve(t=>[30+576*t,ray(576*t-270)],mint,3.2);
          for(const s of [-185,-75,110,245])arrow(287+s,ray(s-13),300+s,ray(s),mint,2.6);
          const end=ray(306);
          line(607,y,607,end,gold,1.6);
          text("Incoming light",106,y-19,mint);
          text("Straight path",527,y-17,muted);
          text("α̂ = "+num(value)+" rad",508,end+20,gold,16);
          text("Lens mass M",300,cy+59,gold);
          caption="Smaller impact parameter b → stronger bending  ·  schematic";
        }else if(key==="Einstein angle"){
          const r=43*value;
          halo(320,136,r+25,blue);
          circle(320,136,r,mint,null,4);
          circle(320,136,r+5,blue);
          star(320,136,8);
          arrow(320,136,320+r,136,gold);
          text("θᴱ = "+num(value),496,120,gold);
          text("Einstein ring",496,151,mint);
          caption="A perfectly aligned background source appears as a ring";
        }else{
          const beta=key==="Lens equation"?value:x;
          const plus=(beta+hypot(beta,2))/2,minus=beta-plus;
          const unit=255/max(2,abs(beta),abs(plus),abs(minus));
          line(32,142,608,142,muted,1,true);
          circle(320,142,unit,"#445f86");
          star(320,142,10);
          const source=320+unit*beta;
          line(source,72,source,142,muted,1,true);
          point(source,72,5,white);
          text("Source β",clamp(source,64,576),50);
          for(const [angle,sign] of [[plus,"+"],[minus,"−"]]){
            const a=320+unit*angle;
            const stretch=min(40,9/sqrt(abs(beta)||.01));
            ellipse(a,142,4,stretch,mint,"#73edcc80",2);
            text("θ"+sign,clamp(a,32,608),201,mint,18);
          }
          text("Lens",320,235,gold);
          caption="Apparent images on opposite sides of the lens · angles in θᴱ";
        }
        break;
      }
      case "orbit": {
        let ecc=.5,theta=x,a=196;
        if(["Periapsis","Apoapsis","Semilatus rectum"].includes(key)){
          ecc=x;theta=key==="Periapsis"?0:key==="Apoapsis"?PI:PI/2;
        }else if(key==="Vis viva")theta=acosSafe((1.5/x-1)/ecc);
        else if(key==="Kepler equation"||key==="Radius from eccentric anomaly"){
          theta=atan2(sqrt(1-ecc*ecc)*sin(x),cos(x)-ecc);
        }else if(key!=="Orbit shape" && key!=="Mean anomaly"){
          a=56+142*u;ecc=0;theta=.65;
        }else if(key==="Mean anomaly")theta=value;
        function acosSafe(v){return Math.acos(clamp(v,-1,1));}
        const b=a*sqrt(1-ecc*ecc),sy=min(1,105/b);
        const focus=320+a*ecc;
        ellipse(320,140,a,b*sy,blue);
        const r=a*(1-ecc*ecc)/(1+ecc*cos(theta));
        const px=focus+r*cos(theta),py=140-sy*r*sin(theta);
        line(focus,140,px,py,mint,2,true);
        star(focus,140,10);
        planet(px,py,6);
        const dx=-sin(theta),dy=-(ecc+cos(theta))*sy;
        arrow(px,py,px+42*dx,py+42*dy,mint);
        text("Central mass",102,33,gold);text("Velocity",536,33,mint);
        caption="Projected orbit · gold marks the focus";
        break;
      }
      case "binary": {
        const t=key==="Radial velocity"?x:.45;
        const a=42+96*u,b=182-a;
        for(const [r,sign,color] of [[a,1,gold],[b,-1,blue]]){
          ellipse(320,139,r,.58*r,color);
          const px=320+sign*r*cos(t),py=139+sign*r*.58*sin(t);
          line(320,139,px,py,muted,1,true);
          star(px,py,8+16*(1-r/182),color);
        }
        point(320,139,3,white);
        text("Center of mass",320,245);
        caption="Two bodies orbit their common center · schematic";
        break;
      }
      case "transit": {
        const b=key==="Impact parameter"?value:0;
        const radius=(key==="Impact parameter"||key.startsWith("Transit density")) ? .1 : x;
        const y=145-87*b;
        star(238,145,87);
        line(72,y,401,y,mint,1.5,true);
        circle(238,y,87*radius,blue,"#080d1b");
        const depth=radius**2;
        const occultation=clamp((1+radius-b)/(2*radius));
        const drop=90*depth/.04*occultation;
        path([[418,95],[452,95],[468,95+drop],[547,95+drop],[563,95],[604,95]],mint);
        text("Starlight",513,69,mint);
        text("Time →",511,217,muted);
        caption="Planet crossing a star · illustrative brightness dip";
        break;
      }
      case "black": {
        const r=key==="Static gravitational redshift"?13:12+24*u;
        const outer=key==="Photon sphere"?1.5:key.startsWith("Innermost")?3:key==="Static gravitational redshift"?x:1;
        const radius=min(105,r*outer);
        halo(320,138,r*2.5,gold);
        for(let i=0;i<16;i++)ellipse(320,138,r*(1.35+i*.12),r*(.26+i*.042),i%3?"#975437":"#ebb777");
        circle(320,138,r,gold,"#02040a",2);
        circle(320,138,radius,mint,null,2);
        line(320+radius,138,494,91,mint);
        text(key==="Static gravitational redshift"?"Emitter":key==="Photon sphere"?"Photon sphere":key.startsWith("Innermost")?"Stable orbit limit":"Horizon",515,71,mint);
        if(key==="Static gravitational redshift")point(320+radius,138,5,mint);
        text("rₛ",320,138,gold);
        caption="Nonrotating black hole · illustrative disk";
        break;
      }
      case "expansion": {
        const factor=key==="Scale and redshift"?value:.2+.8*u;
        for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){
          const px=320+i*84*factor,py=142+j*50*factor;
          if(!i&&!j)star(px,py,6);
          else{
            ellipse(px,py,6,2,blue);
            point(px,py,2,white);
            arrow(px,py,px+i*8,py+j*7,mint,1.3);
          }
        }
        caption="Expanding grid · farther galaxies have larger recession speeds";
        break;
      }
      case "light": {
        const wavelength=key==="Photon energy"?1/(.5+x):key==="Redshift"?x/500:key==="Wien displacement"?1000/x:
          key==="Photon momentum"?x/2:.26+1.25*u;
        text("Reference",95,77,blue);
        wave(181,77,405,26,6,blue);
        text("Comparison",95,181,gold);
        wave(181,181,405,26,6/wavelength,gold);
        line(181,232,181+67.5*wavelength,232,white);
        text("λ",181+34*wavelength,247);
        caption="Wavelength is the spacing between successive crests";
        break;
      }
      case "star": {
        const size=/radius|axis/i.test(variable)?u:.48;
        const r=44+50*size;
        const heat=/^T|temperature/i.test(variable)?u:ratio;
        const color=heat>.65?blue:heat>.3?gold:"#fc905f";
        star(302,140,r,color);
        for(let i=0;i<16;i++){
          const t=tau*i/16,d=r+12+heat*38;
          arrow(302+(r+6)*cos(t),140+(r+6)*sin(t),302+d*cos(t),140+d*sin(t),color,1.7);
        }
        if(/gradient|structure|continuity|density|Hydrostatic/i.test(key)){
          circle(302,140,r*u,white);
          line(302,140,302+r*u,140,"#33405a",2);
          text("Interior shell",495,135);
        }else text("Radiation",485,144,color);
        caption="Stellar cross-section · schematic, relative brightness";
        break;
      }
      case "distance": {
        const d=130+320*(/parallax/i.test(key)?1-u:u);
        const end=86+d;
        line(86,49,86,227,blue,2);
        line(86,49,end,138,mint,2);line(86,227,end,138,mint,2);
        line(86,138,end,138,muted,1,true);
        planet(86,49,7);planet(86,227,7);star(end,138,11);
        text("Baseline",86,248,blue);
        text("Line of sight",270,58,mint);
        caption="A fixed baseline subtends a smaller angle at greater distance";
        break;
      }
      case "sky": {
        const angle=/Zenith/.test(key)?value*PI/180:key==="Hour angle"?value*PI/12:key==="Altitude"||key==="Upper culmination"?value:x;
        const r=109;
        circle(318,145,r,blue);
        line(94,145,550,145,muted,1.5,true);
        line(318,33,318,254,faint);
        arrow(318,145,318+r*cos(angle),145-r*sin(angle),mint);
        star(318+r*cos(angle),145-r*sin(angle),6);
        curve(t=>[318+42*cos(t*angle),145-42*sin(t*angle)],gold);
        text("Horizon",514,163,muted);text("Zenith",318,16,blue);
        caption="Angular geometry · projected sky";
        break;
      }
      case "telescope": {
        const aperture=key==="Collecting area"||key==="Rayleigh resolution"||key==="Focal ratio"?24+78*u:77;
        const focus=408+150*u;
        ellipse(272,140,12,aperture,blue,"#608deb44");
        for(let i=-3;i<=3;i++){
          const y=140+aperture*i/3;
          line(55,y,272,y,mint);line(272,y,focus,140,gold);
        }
        point(focus,140,5,gold);
        text("Aperture",270,21,blue);text("Focus",focus,170,gold);
        caption="Parallel rays converge at the focal plane";
        break;
      }
      case "flux": {
        const d=138+278*u;
        star(107,142,19);
        for(let i=-6;i<=6;i++)line(107,142,554,142+i*18,"#ffca7b72",1.4);
        const r=d*.242;
        ellipse(107+d,142,10+r*.14,r,mint,"#75e1d325");
        arrow(107,252,107+d,252,blue);
        text("Source",107,94,gold);
        text("Distance",107+d/2,232,blue);
        caption="The same light spreads across a growing area";
        break;
      }
      case "cloud": {
        const depth=e.id==="beer-lambert"?log(10)*value:key==="Optical depth"?value:key==="Absorption extinction"||key==="Constant source solution"||e.id==="radiative-transfer"?x:3*u;
        const particles=round(20+145*u);
        box(173,40,296,195,"#142538");
        for(let i=1;i<=particles;i++)point(180+(i*113)%280,48+(i*139)%181,1.7,blue);
        for(let i=0;i<7;i++){
          line(49,76+20*i,173,76+20*i,gold,2);
          for(let j=0;j<30;j++){
            c.globalAlpha=exp(-depth*j/30);
            line(173+j*9.86,76+20*i,183+j*9.86,76+20*i,gold,2);
          }
          c.globalAlpha=exp(-depth);
          line(469,76+20*i,586,76+20*i,gold,2);
          c.globalAlpha=1;
        }
        text("Incident",100,43,gold);text("Transmitted",539,43,gold);
        caption="Matter along the line of sight · direct beam only";
        break;
      }

      case "motion": {
        const pos=105+368*(/position|displacement/i.test(key)?ratio:u);
        line(50,204,590,204,muted,2);
        for(let i=0;i<=10;i++)line(70+i*50,205,70+i*50,214,faint);
        box(pos-38,147,76,40,"#25445e",blue);
        for(const offset of [-22,22])circle(pos+offset,192,11,blue,"#0a1724",3);
        arrow(pos,122,pos+106*ratio,122,mint,3);
        text(e.output,pos+48,96,mint,15,170);
        line(105,234,pos,234,gold,2,true);
        caption="Straight-line motion · arrow represents the relative magnitude";
        break;
      }
      case "fall": {
        const d=169*u;
        line(125,231,510,231,muted);
        line(295,231-d,295,231,blue,2,true);
        planet(326,217-d,13,gold);
        arrow(358,211-d,358,245-d,mint);
        text("g",378,228-d,mint);text("Height",238,231-d/2,blue);
        caption="Uniform gravity near the surface";
        break;
      }
      case "rotor": {
        const r=/inertia|parallel axis/i.test(key)?15+87*u:90;
        const angle=/Angle/.test(variable)?x:tau*u*.84;
        const a=315+r*cos(angle),b=140-r*sin(angle);
        circle(315,140,r,blue,"#89b7ff14");
        if(key.includes("disk")||key.includes("sphere"))circle(315,140,r*.86,blue,"#89b7ff33");
        line(315,140,a,b,gold,3);point(315,140,4,white);point(a,b,9,gold);
        const length=22+40*ratio;
        arrow(a,b,a-length*sin(angle),b-length*cos(angle),mint,3);
        arrow(a,b,a-.6*r*cos(angle),b+.6*r*sin(angle),pink,2);
        text("Tangential",100,96,mint);text("Inward",100,123,pink);
        text("Radius",100,150,gold);caption="Circular motion · velocity is perpendicular to the radius";
        break;
      }
      case "slope": {
        const a=cos(x),b=sin(x);
        const px=319,py=138;
        path([[px-111*a,py+111*b],[px+111*a,py-111*b],[px+111*a,py+111*b]],muted,2,"#15283b");
        c.save();c.translate(px,py);c.rotate(-x);
        box(-18,-27,36,27,"#345169",blue);c.restore();
        const sx=px-13*b,sy=py-13*a;
        arrow(sx,sy,sx,sy+84,gold);
        arrow(sx,sy,sx-84*a*b,sy+84*b*b,pink);
        arrow(sx,sy,sx-84*a*b,sy-84*a*a,mint);
        text("Weight",505,94,gold);text("Normal",505,126,mint);text("Downslope",505,158,pink);
        caption="Inclined plane · forces resolved along and across the slope";
        break;
      }
      case "spring": {
        const pos=310+130*(/Restoring|Stretch|Extension/.test(key+variable)?2*u-1:
          /frequency|Critical|quality|speed/i.test(key)?u:clamp(value,-1,1));
        line(80,62,80,209,muted,5);
        line(80,180,559,180,muted);
        const coils=[[80,144]];
        for(let i=0;i<26;i++)coils.push([88+i*(pos-128)/25,144+(i%2?19:-19)]);
        coils.push([pos-31,144]);path(coils,mint,3);
        box(pos-31,110,62,69,"#294765",blue);
        line(310,65,310,210,muted,1,true);
        arrow(pos,89,310,89,gold,3);
        text("Equilibrium",310,233,muted);
        caption="Mass and spring · restoring force points toward equilibrium";
        break;
      }
      case "gravity": {
        const d=89+306*u;
        planet(128,141,57);
        planet(128+d,141,10,gold);
        line(128,141,128+d,141,blue,1,true);
        arrow(118+d,141,118+d-60*(1-u*.82),141,mint,3);
        line(128,225,128+d,225,muted);
        text("r",128+d/2,242);text("M",128,141);
        caption="Attraction toward the central mass";
        break;
      }
      case "elastic": {
        const len=180+210*u;
        box(103,92,len,87,"#173452",blue);
        for(let i=1;i<12;i++)line(103+i*len/12,92,103+i*len/12,179,blue);
        arrow(103,135,48,135,gold,3);arrow(103+len,135,166+len,135,gold,3);
        line(103,216,283,216,muted,2,true);line(283,216,103+len,216,mint,3);
        text("Original length",190,238,muted);text("Extension",374,238,mint);
        caption="Material deformation · exaggerated for visibility";
        break;
      }
      case "fluid": {
        const gap=key==="Laminar pipe flow"?22+74*u:78;
        for(const s of [-1,1])line(54,141+s*gap,586,141+s*gap,blue,4);
        for(let i=-5;i<=5;i++){
          const a=i/5,y=141+a*gap;
          const len=(1-a*a)*(48+112*(e.id==="navier-stokes"?1:u));
          for(let j=0;j<3;j++)arrow(76+j*167,y,76+j*167+len,y,mint,2);
        }
        if(e.id==="navier-stokes")line(58,141+gap*x,582,141+gap*x,gold,3);
        text("Flow →",324,25,mint);
        caption="Pipe cross-section · laminar profile, slower at the wall";
        break;
      }
      case "water": {
        box(165,77,310,157,"#173750",blue);
        line(165,77,475,77,mint,2);
        if(key==="Buoyancy"){
          const r=15+40*u;
          box(320-r,115-r,2*r,2*r,"#855d35",gold);
          arrow(320,115,320,47,mint,3);
          text("Buoyancy",421,43,mint);
        }else{
          const y=80+137*u;
          line(210,77,210,y,gold,2,true);
          text("Depth",113,(y+77)/2,gold);
          point(320,y,5,gold);
          for(let i=1;i<=5;i++)arrow(477,76+i*30,477+i*18,76+i*30,mint);
        }
        caption="Fluid pressure increases with depth";
        break;
      }
      case "drop": {
        const r=16+87*u;
        circle(320,139,r,mint,"#154050",2);
        for(let i=0;i<12;i++){
          const t=tau*i/12;
          arrow(320+r*cos(t),139+r*sin(t),320+.62*r*cos(t),139+.62*r*sin(t),blue);
        }
        line(320,139,320+r,139,gold,2);text("r",320+r/2,122,gold);
        caption="Surface tension pulls inward along a curved interface";
        break;
      }
      case "gas": {
        const width=variable==="Volume"||e.id==="ideal-gas"?90+308*u:396;
        const motion=variable==="Volume" ? .5 : u;
        const count=e.id==="ideal-gas"?round(p.moles*40):key==="Mass density"?65:48;
        box(109,45,width,188,"#122234",blue);
        box(109+width,45,11,188,"#36516c",blue);
        line(121+width,139,574,139,blue,6);
        for(let i=1;i<=count;i++){
          const a=118+((i*193)%251)/251*(width-21),b=54+(i*61)%168;
          const len=e.id==="ideal-gas"?sqrt(p.temp)/2:3+motion*13;
          line(a,b,a+len*cos(i*17),b+len*sin(i*17),gold,1.6);
          point(a,b,3,mint);
        }
        caption="Gas in a chamber · particle trails illustrate thermal motion";
        break;
      }
      case "thermal": {
        const fraction=key==="First law of thermodynamics"?u:key==="Carnot limit"?value:key==="Engine efficiency"?value:
          key==="Cycle work"?value/10:clamp(x/10);
        box(62,55,126,164,"#502c32",pink);
        box(450,55,126,164,"#153454",blue);
        text("Hot",125,138,pink,20);text("Cold",513,138,blue,20);
        arrow(190,134,295,134,pink,6);
        circle(320,134,25,gold,"#2f2630");
        arrow(348,134,445,134,blue,2+7*(1-fraction));
        arrow(320,161,320,196+52*fraction,mint,4);
        text("Work",365,219,mint);
        caption="Heat exchange and work · schematic cycle";
        break;
      }
      case "heat": {
        const temp=u;
        for(let i=0;i<18;i++){
          const t=i/17;
          box(119+i*22,91,22,90,"hsl("+round(208-195*temp*(1-t))+",60%,48%)");
        }
        arrow(118,211,119+395*temp,211,gold,3);
        text("Heating",158,60,gold);text("Cooler end",471,60,blue);
        caption="Thermal energy transfer · relative temperature colors";
        break;
      }
      case "temperature": {
        line(230,218,230,34,blue,20);
        line(230,218,230,213-u*173,pink,11);
        point(230,221,21,pink);
        for(let i=0;i<=10;i++)line(250,213-i*17.3,i%5?263:276,213-i*17.3,muted);
        text(num(x)+" "+variable,411,104,blue,22);
        text(num(value)+" "+e.output,411,164,gold,22);
        caption="Two temperature scales, one thermometer";
        break;
      }
      case "charge": {
        const r=52+165*u;
        for(let i=0;i<16;i++){
          const t=tau*i/16;
          for(const d of [42,76,107])arrow(320+d*cos(t),140+d*sin(t),320+(d+3900/d**2*8)*cos(t),140+(d+3900/d**2*8)*sin(t),blue,1.5);
        }
        halo(320,140,48,gold);circle(320,140,20,gold,"#483725");text("+",320,139,gold,24);
        if(e.id==="maxwell")circle(320,140,30+80*u,mint);
        else{
          line(320,140,320+r,140,white,1,true);point(320+r,140,6,mint);
          arrow(320+r,140,320+r+12+61*(1-u)**2,140,mint,3);
          text("Probe",320+r,112,mint);
        }
        caption="Positive charge · outward electric field";
        break;
      }
      case "plates": {
        const gap=key==="Parallel plates"?22+208*u:148;
        for(let i=-1;i<=1;i+=2){
          const pos=320+i*gap/2,col=i===-1?gold:blue;
          line(pos,42,pos,235,col,7);
          for(let j=0;j<7;j++)text(i===-1?"+":"−",pos+i*21,55+j*28,col,18);
        }
        const count=3+round(7*u);
        for(let j=0;j<count;j++)arrow(328-gap/2,52+174*j/(count-1),312+gap/2,52+174*j/(count-1),mint);
        caption="Field between oppositely charged plates";
        break;
      }
      case "magnet": {
        if(/wire|toroid|cyclotron|Gyroradius/i.test(key)){
          for(let i=1;i<6;i++){
            const r=20*i;
            circle(320,139,r,"#417084");
            arrow(321+r,143,320+r,126,mint);
          }
          point(320,139,8,gold);point(320+16+87*u,139,6,white);
          text("Field",487,74,mint);text("Axis",480,139,gold);
        }else{
          for(let i=0;i<7;i++)arrow(126,49+i*30,511,49+i*30,blue);
          const theta=variable==="Angle"?x:.48;
          c.save();c.translate(314,140);c.rotate(-theta);
          ellipse(0,0,28,90,gold,"#ffca7b14",3);arrow(0,0,48+103*u,0,mint,4);
          c.restore();
          text("B",546,49,blue);
        }
        caption="Magnetic field geometry · schematic";
        break;
      }
      case "circuit": {
        const parallel=key.startsWith("Parallel");
        const capacitor=/capacitance|capacitor|RC circuit/i.test(key);
        const part=(a,b)=>{
          if(capacitor){
            for(const sign of [-1,1]){
              line(a+sign*40,b,a+sign*8,b,blue,2);
              line(a+sign*8,b-21,a+sign*8,b+21,mint,4);
            }
          }else{
            const nodes=[[a-40,b]];
            for(let i=0;i<8;i++)nodes.push([a-31+9*i,b+(i%2?12:-12)]);
            nodes.push([a+40,b]);path(nodes,mint,3);
          }
        };
        path([[125,130],[125,70],[280,70]],blue);
        path([[360,70],[512,70],[512,217],[125,217],[125,150]],blue);
        line(99,130,151,130,gold,3);line(112,150,138,150,gold,3);
        part(320,70);
        if(parallel){
          path([[213,70],[213,141],[280,141]],blue);
          path([[360,141],[424,141],[424,70]],blue);part(320,141);
        }else if(/series|divider|RC circuit/i.test(key))part(320,217);
        text("+",82,120,gold);text("−",82,160,gold);
        text(e.output+"  "+num(value),320,32,mint,15,400);
        arrow(182,181,182+93*ratio,181,gold,3);
        caption="Circuit schematic · gold arrow tracks the displayed value";
        break;
      }
      case "wave": {
        const cycles=/harmonic|closed end/i.test(key)?(key==="One closed end"?2*x-1:x)/2:2;
        const phase=key==="Path phase shift"?value:tau*u;
        const standing=/harmonic|closed end/i.test(key);
        const interference=key==="Two source intensity"||key==="Beat frequency";
        line(52,142,588,142,faint);
        if(interference){
          const f=key==="Beat frequency"?x/44:3;
          const g=key==="Beat frequency"?10:3;
          const phi=key==="Beat frequency"?0:x;
          wave(52,51,536,18,g,blue);wave(52,111,536,18,f,gold,phi);
          curve(t=>[52+536*t,206-24*(sin(tau*g*t)+sin(tau*f*t+phi))],mint);
          caption="Two waves above · their sum below";
        }else if(standing){
          wave(52,142,536,80,cycles);wave(52,142,536,80,cycles,blue,PI);
          for(let i=0;i<=2*cycles;i++)point(52+536*i/(2*cycles),142,4,gold);
          caption="Standing wave · gold points mark nodes";
        }else{
          wave(52,142,536,62,cycles,blue);
          wave(52,142,536,62,cycles,mint,-phase);
          arrow(201,43,441,43,gold);
          caption="Traveling wave · position and phase";
        }
        break;
      }
      case "optics": {
        const incoming=key==="Snell law"?x:key==="Brewster angle"?value:.61;
        const outgoing=key==="Snell law"?value:key==="Brewster angle"?PI/2-value:incoming;
        box(40,140,560,115,"#143344");
        line(320,22,320,251,muted,1,true);
        arrow(320-116*sin(incoming),140-116*cos(incoming),320,140,gold,3);
        arrow(320,140,320+116*sin(outgoing),140+116*cos(outgoing),mint,3);
        text("Incident ray",132,61,gold);text("Transmitted",500,213,mint);
        caption="Ray angles measured from the surface normal";
        break;
      }
      case "slits": {
        for(const y of [107,173]){
          for(let j=1;j<=9;j++){
            const r=j*38;
            curve(t=>[177+r*cos((t-.5)*.85),y+r*sin((t-.5)*.85)],"#3f829c",1.2);
          }
        }
        for(let j=-6;j<=6;j++)line(535,141+j*18,559,141+j*18,j===round(x)?gold:mint,5);
        for(const [s,t] of [[25,101],[113,167],[179,252]])line(177,s,177,t,white,4);
        line(177,140,535,141-10*ratio*10,gold,2,true);
        caption="Diffracted waves and bright fringes · schematic";
        break;
      }
      case "relativity": {
        const speed=variable==="v/c"?x:u*.98;
        const factor=sqrt(1-speed**2);
        for(const [y,f,col] of [[79,1,muted],[190,factor,mint]]){
          const end=131+332*f;
          box(131,y-21,332*f,42,col+"33",col);
          for(let i=1;i<10;i++)line(131+33.2*i*f,y-21,131+33.2*i*f,y-6,col);
          if(y===190)arrow(end+8,y,end+15+88*speed,y,gold,3);
        }
        text("Rest frame",280,34);
        text("Moving length × "+num(factor),306,242,mint);
        caption="Lorentz contraction along the direction of motion";
        break;
      }
      case "quantum": {
        const n=round(x);
        const start=key==="Infinite well energy"?1:0;
        const limit=max(5,n);
        for(let i=start;i<=limit;i++){
          const fraction=key==="Infinite well energy"?(i/limit)**2:i/limit;
          const y=232-186*fraction;
          line(113,y,527,y,i===n?gold:blue,i===n?3:1);
          if(i===n)text("n = "+i,76,y,gold);
        }
        if(key==="Infinite well energy"){
          line(111,30,111,249,white,3);line(529,30,529,249,white,3);
          wave(113,232-186*(n/limit)**2,414,15,n/2,mint);
        }
        caption="Allowed levels · selected state in gold";
        break;
      }
      case "diffusion": {
        const spread=24+80*sqrt(u);
        for(let i=1;i<=300;i++){
          const r=spread*sqrt(-log(i/301));
          if(abs(r*sin(i*2.4))<105)point(320+1.6*r*cos(i*2.4),142+r*sin(i*2.4),2,mint);
        }
        caption="Diffusion from a point · spreading distribution";
        break;
      }

      case "geometry": {
        const a=25*x,b=75;
        let points;
        if(key==="Rhombus area")points=[[320-a/2,142],[320,142-b/2],[320+a/2,142],[320,142+b/2]];
        else if(key==="Triangle area")points=[[320-a/2,180],[320,105],[320+a/2,180]];
        else if(key==="Trapezoid area")points=[[320-a/2,180],[295,105],[345,105],[320+a/2,180]];
        else points=[[320-a/2,180],[320-a/2,105],[320+a/2,105],[320+a/2,180]];
        path(points,key.includes("perimeter")?gold:mint,3,"#1e4050");
        line(320-a/2,210,320+a/2,210,gold,2);
        text("Width "+num(x),320,234,gold);
        text("3",320+a/2+29,142,blue,18);
        caption="A unit of length spans one grid interval";
        for(let i=-5;i<=5;i++)line(320+i*25,65,320+i*25,196,"#89b7ff35",1);
        break;
      }
      case "disk": {
        const r=17*x;
        const sector=["Sector area","Arc length","Chord length"].includes(key);
        circle(320,140,r,sector?muted:mint,key==="Disk area"?"#184342":null,2.5);
        if(sector){
          const outline=Array.from({length:61},(_,i)=>[320+r*cos(i*PI/180),140-r*sin(i*PI/180)]);
          if(key==="Sector area")path([[320,140],...outline],mint,2,"#224a48");
          else path(outline,mint,3);
          line(320,140,320+r*.5,140-r*sqrt(3)/2,blue);
          if(key==="Chord length")line(320+r,140,320+r*.5,140-r*sqrt(3)/2,gold,3);
        }
        line(320,140,320+r,140,gold,2);point(320,140,3,white);
        text("r = "+num(x),491,139,gold);
        caption=sector?"Central angle 60°":"Radius controls circumference and area";
        break;
      }
      case "triangle": {
        const height=sqrt(25-x*x/4);
        const outer=25/height/2;
        const s=key==="Circumradius"?min(37,100/outer):37;
        const top=key==="Circumradius"?140-s*outer:61;
        const base=top+s*height;
        path([[320-x*s/2,base],[320,top],[320+x*s/2,base]],mint,2,"#163744");
        if(key==="Inradius")circle(320,base-value*s,s*value,gold);
        if(key==="Circumradius")circle(320,140,s*outer,gold);
        line(320,top,320,base,gold,1.8,true);
        text("5",290-x*s/4,(top+base)/2);
        text("5",350+x*s/4,(top+base)/2);
        text(num(x),320,base+14,gold);
        caption="Isosceles triangle · sides fixed at 5";
        break;
      }
      case "solid": {
        const r=x*24;
        if(key.includes("Sphere")){
          circle(320,143,r,mint,"#163a48");
          ellipse(320,143,r,r*.3,blue);
          ellipse(320,143,r*.34,r,blue);
          line(320,143,320+r,143,gold,2);
        }else if(key==="Torus volume"){
          for(let i=0;i<90;i++){
            const a=tau*i/90;
            circle(320+130*cos(a),140+39*sin(a),x*13,"#75e1d376");
          }
        }else{
          const top=key==="Cone volume"?0:r;
          ellipse(320,186,r,r*.29,mint,"#194050");
          ellipse(320,114,top,top*.29,mint,"#194050");
          for(const sign of [-1,1])line(320+sign*top,114,320+sign*r,186,mint,2);
          line(320,114,320,186,gold,2,true);
          text("h = 3",480,150,gold);
        }
        caption="Projected solid · radius "+num(x);
        break;
      }
      case "polygon":
      case "network": {
        const n=round(x);
        const points=polygon(n,104);
        if(kind==="polygon"){
          path(points,mint,2,"#173846");
          const [p,q]=points;
          line(320,140,(p[0]+q[0])/2,(p[1]+q[1])/2,gold,2);
          if(key==="Diagonals")for(let i=0;i<n;i++)for(let j=i+2;j<n;j++)if(i!==0||j!==n-1)line(...points[i],...points[j],blue,1);
        }else if(key==="Complete bipartite edges"){
          for(let i=0;i<n;i++){
            const y=40+i*200/(n-1);
            for(let j=0;j<3;j++)line(189,y,446,72+70*j,blue,1);
            point(189,y,5,mint);
          }
          for(let j=0;j<3;j++)point(446,72+70*j,6,gold);
          caption=n+" vertices connected to 3 vertices";
          break;
        }else for(let i=1;i<n;i++){
          if(key==="Tree edges")line(...points[i-1],...points[i],blue,2);
          else for(let j=0;j<i;j++)line(...points[j],...points[i],blue,1.4);
        }
        for(const p of points)point(...p,4,mint);
        caption=kind==="network"?n+" vertices · "+key:"Regular "+n+"-gon · scaled to fit";
        break;
      }
      case "unit": {
        const t=key==="Roots of unity"?x*tau/8:x;
        const a=320+101*cos(t),b=140-101*sin(t);
        axes(320,140);
        circle(320,140,101,blue);
        line(a,b,a,140,mint,2,true);
        line(320,140,a,140,gold,4);
        arrow(320,140,a,b,white,2);
        point(a,b,5,mint);
        if(key==="Roots of unity")for(const p of polygon(8,101,0))point(...p,3,gold);
        const factor=key.includes("Triple ")||key==="De Moivre"?3:key.startsWith("Double ")?2:1;
        const angle=factor*t+(key.includes(" sum") ? .5 :key.includes(" difference")?-.5:0);
        if(angle!==t)arrow(320,140,320+101*cos(angle),140-101*sin(angle),pink,3);
        text("cos θ",126,111,gold);text("sin θ",126,144,mint);
        if(angle!==t)text("Combined angle",514,124,pink);
        caption="Unit circle · horizontal and vertical projections";
        break;
      }
      case "tangent": {
        const span=hi-lo;
        const dx=.001*span;
        const height=e.inspect(x)[0];
        const slope=second??(e.inspect(x+dx)[0]-e.inspect(x-dx)[0])/(2*dx);
        const samples=Array.from({length:161},(_,i)=>e.inspect(lo+i*span/160)[0]);
        const a=min(...samples),b=max(...samples);
        const X=z=>70+500*(z-lo)/span,Y=z=>232-179*(z-a)/max(.001,b-a);
        c.save();c.beginPath();c.rect(56,28,528,222);c.clip();
        path(samples.map((v,i)=>[70+i*500/160,Y(v)]),mint,3);
        line(70,Y(height+slope*(lo-x)),570,Y(height+slope*(hi-x)),gold,2);
        point(X(x),Y(height),5,white);
        c.restore();
        text("Slope "+num(slope),320,17,gold);
        caption="Tangent at the selected input · green curve is the function";
        break;
      }
      case "area": {
        const start=key==="Reciprocal integral"?.2:lo;
        const fn=z=>key==="Gaussian integral"?exp(-z*z):key==="Bolometric flux"?1:key==="Average value"||key.includes("rule")?z*z:
          key==="Integration by parts"?z*exp(z):key==="Fundamental theorem of calculus"?z*z:e.inspect(z)[0];
        const samples=Array.from({length:181},(_,i)=>fn(start+i*(hi-start)/180));
        const a=min(0,...samples),b=max(0,...samples);
        const X=z=>67+507*(z-start)/(hi-start),Y=z=>239-192*(z-a)/(b-a||1);
        line(67,Y(0),574,Y(0),muted);
        const region=Array.from({length:101},(_,i)=>{const z=start+i*(x-start)/100;return [X(z),Y(fn(z))];});
        path([[67,Y(0)],...region,[X(x),Y(0)]],gold,1,"#ffca7b42");
        path(samples.map((v,i)=>[67+507*i/180,Y(v)]),mint,2.6);
        if(key==="Midpoint rule")box(67,Y(fn(x/2)),X(x)-67,Y(0)-Y(fn(x/2)),"#75e1d329",blue);
        if(key==="Trapezoid rule")line(67,Y(0),X(x),Y(fn(x)),blue,2);
        text(num(start),67,255);text(num(x),X(x),28,gold);
        caption=key==="Gaussian integral"?"Positive half of the symmetric integral":"Shaded region from "+num(start)+" to "+num(x);
        break;
      }
      case "logic": {
        const bits=[floor(x/2),x%2];
        for(let i=0;i<2;i++){
          const py=80+i*120;
          circle(120,py,27,bits[i]?mint:muted,"#192f40");
          text((i?"Q ":"P ")+bits[i],120,py);
          line(147,py,244,140,bits[i]?mint:muted,2);
        }
        box(244,107,150,66,"#162435",blue);
        text(key,319,140,white,15,135);
        arrow(394,140,479,140,value?mint:muted);
        circle(510,140,30,value?mint:muted,value?"#185044":"#172131");
        text(String(value),510,140,white,22);
        caption="Logic inputs and output · 1 is true, 0 is false";
        break;
      }
      case "chance": {
        const prob=clamp(key==="Radioactive decay law"?value/100:value);
        for(let i=0;i<100;i++){
          const a=137+i%20*19,b=95+floor(i/20)*21;
          point(a,b,6,i<round(100*prob)?mint:faint);
        }
        text(num(prob*100)+"%",320,44,mint,24);
        caption="Fraction of 100 highlighted · rounded for display";
        break;
      }
      case "sequence": {
        const n=round(x);
        const vals=Array.from({length:n},(_,i)=>e.inspect(i+1)[0]);
        const peak=max(...vals,1);
        const width=480/n;
        vals.forEach((v,i)=>{
          const height=174*v/peak;
          box(80+i*width,224-height,width*.85,height,i===n-1?"#956434":"#22524f",i===n-1?gold:mint);
          text(i+1,80+(i+.425)*width,242,muted,13);
        });
        caption="Sequence through term "+n+" · current term in gold";
        break;
      }
      case "roots": {
        const roots=[(-x-sqrt(x*x+4))/2,(-x+sqrt(x*x+4))/2];
        const X=z=>320+44*z,Y=z=>141-11*z;
        axes(320,141);
        c.save();c.beginPath();c.rect(35,26,570,218);c.clip();
        curve(t=>{const z=12*t-6;return [X(z),Y(z*z+x*z-1)];});
        c.restore();
        roots.forEach((r,i)=>{point(X(r),141,5,gold);text(num(r),X(r),i?118:164,gold);});
        point(X(-x/2),Y(-1-x*x/4),5,blue);
        caption="Zeros in gold · vertex in blue";
        break;
      }
      case "conic": {
        axes();
        const unit=key==="Hyperbola"?27:33;
        if(key==="Ellipse focal offset"){
          ellipse(320,142,99,x*33,mint);
          for(const s of [-1,1])point(320+s*33*value,142,5,gold);
        }else{
          for(const s of [-1,1]){
            curve(t=>[320+unit*(lo+(hi-lo)*t),142-s*unit*e.inspect(lo+(hi-lo)*t)[0]],mint);
            if(key==="Hyperbola")curve(t=>[320-unit*(lo+(hi-lo)*t),142-s*unit*e.inspect(lo+(hi-lo)*t)[0]],mint);
            point(320+unit*x,142-s*unit*value,5,gold);
          }
        }
        caption=key==="Ellipse focal offset"?"Foci in gold":"Equal axis scales · selected coordinates in gold";
        break;
      }

      case "thinLens": {
        const unit=220/max(x,x/(x-1)),object=320-unit*x,image=320+unit*x/(x-1);
        const height=min(92,92*(x-1));
        const finalHeight=height/(x-1);
        axes(320,140);
        ellipse(320,140,15,109,blue,"#203658");
        for(const sign of [-1,1])point(320+sign*unit,140,3,white);
        arrow(object,140,object,140-height,gold,3);
        arrow(image,140,image,140+finalHeight,mint,3);
        path([[object,140-height],[320,140-height],[image,140+finalHeight]],gold);
        line(object,140-height,image,140+finalHeight,blue);
        text("Object",138,23,gold);text("Inverted image",489,24,mint);
        caption="Converging lens · white dots mark the focal points";
        break;
      }
      case "well": {
        for(const a of [120,520])line(a,25,a,222,blue,3);
        line(120,222,520,222,blue,3);
        curve(t=>[120+400*t,222-160*sin(PI*t)**2],mint,3);
        const a=120+400*x;
        const points=Array.from({length:101},(_,i)=>[120+4*i*x,222-160*sin(PI*i*x/100)**2]);
        path([...points,[a,222],[120,222]],gold,1,"#ffca7b42");
        line(a,40,a,222,gold,1.5,true);
        text("0",120,241);text("1",520,241);
        caption="Ground-state density · shaded probability to the left of x";
        break;
      }
      case "collision": {
        const a=110+u*405;
        line(110,149,a,149,muted,1.5,true);
        planet(110,149,16);planet(a,149,28,gold);
        point(110+(a-110)*2/3,149,5,mint);
        arrow(110+(a-110)*2/3,82,110+(a-110)*2/3,135,mint);
        text("Center of mass",110+(a-110)*2/3,60,mint);
        caption="Mass ratio 1 to 2 · the balance point lies closer to the heavier mass";
        break;
      }
      case "lever": {
        const arm=32+161*u;
        path([[320,141],[345,199],[295,199]],blue,2,"#1b3245");
        line(80,139,560,139,white,5);
        for(const sign of [-1,1]){
          arrow(320+sign*arm,65,320+sign*arm,132,gold,3);
          text("F",320+sign*arm,43,gold);
        }
        text("Pivot",320,226,muted);
        caption="Equal forces at equal distances give opposite moments";
        break;
      }
      case "piston": {
        const span=key==="Pressure"?50+280*u:145;
        const depth=33+59*ratio;
        box(320-span/2,113,span,110,"#1c4257",blue);
        line(320-span/2,113,320+span/2,113,white,6);
        for(let i=1;i<=5;i++){
          const a=320-span/2+span*i/6;
          arrow(a,109-depth,a,109,gold,2);
        }
        text("Pressure",320,170,mint);
        caption="Force distributed across the contact area";
        break;
      }
      case "reflection": {
        box(320,34,273,202,"#142b40");
        line(320,34,320,236,blue,2);
        const reflection=(x-1)/(x+1);
        wave(54,82,266,29,4,mint);
        wave(54,177,266,29*reflection,4,gold);
        wave(320,132,260,29*(1+reflection),4,blue);
        text("Incident →",169,32,mint);text("← Reflected",169,228,gold);
        text("Transmitted →",453,64,blue);
        caption="Pressure waves at a boundary · left impedance 1, right "+num(x);
        break;
      }
      case "steps": {
        const n=key==="Arithmetic sum"||key==="Geometric sum for r≠1"?x:10;
        const data=Array.from({length:n},(_,i)=>key==="Arithmetic sum"?2+3*i:
          key==="Geometric sum for r≠1"?2*.8**i:2*x**i);
        let pos=78;
        const total=data.reduce((s,v)=>s+abs(v),0)||1;
        data.forEach((v,i)=>{
          const width=480*abs(v)/total;
          box(pos,120,width,50,i%2?"#2f4564":"#206457",mint);
          pos+=width;
        });
        caption="Each segment represents one term of the sum";
        break;
      }
      case "factor": {
        const a=abs(x),side=52*a;
        const size=52;
        const sx=320-(side+size)/2,sy=138-(side+size)/2;
        box(sx,sy,side,side,"#235550",mint);
        box(sx+side,sy,size,side,"#343856",blue);
        box(sx,sy+side,side,size,"#343856",blue);
        box(sx+side,sy+side,size,size,"#624727",gold);
        if(side>28)text("a²",sx+side/2,sy+side/2,mint);
        text("1",sx+side+26,sy+side+26,gold);
        const sign=(key==="Square of sum"?x:-x)<0?"−":"+";
        if(side>29){
          text(sign+"|a|",sx+side+26,sy+side/2,blue);
          text(sign+"|a|",sx+side/2,sy+side+26,blue);
        }
        caption="Signed areas · a² "+sign+" 2|a| + 1";
        break;
      }
      case "squares": {
        const size=61*abs(x);
        box(204-size/2,141-size/2,size,size,"#194c48",mint);
        box(422,110,61,61,"#614528",gold);
        text("−",352,141,white,28);
        text("a² = "+num(x*x),204,246,mint);
        text("b² = 1",452,246,gold);
        caption="Subtract the area of the gold square from the green square";
        break;
      }
      case "vector": {
        axes();
        const a=key==="Modulus"||key==="Conjugate product"?x:1;
        const b=key==="Modulus"||key==="Conjugate product"?1:x;
        const scale=100/max(1,abs(a),abs(b));
        line(320,142,320+a*scale,142,gold,2);
        line(320+a*scale,142,320+a*scale,142-b*scale,blue,2);
        arrow(320,142,320+a*scale,142-b*scale,mint,3);
        text("Real",552,165,gold);text("Imaginary",257,43,blue);
        caption="Complex plane · the diagonal length is the modulus";
        break;
      }
      case "fit": {
        const A=150,B=491;
        const py=y=>224-17*y;
        axes(92,224);
        if(key==="Least squares normal equations"){
          line(92,224,508,py(value*2.08),mint,2);
          for(const [t,v] of [[1,1],[2,x]]){
            line(92+t*200,py(v),92+t*200,py(t*value),gold,2,true);
            point(92+t*200,py(v),5,gold);
          }
        }else{
          line(A,py(2),B,py(x),mint,2);
          point(A,py(2),5,gold);point(B,py(x),5,gold);
          line(A,py(2),B,py(2),muted,1,true);
          line(B,py(2),B,py(x),blue,2);
          text("(1, 2)",A,py(2)-22);text("(2, "+num(x)+")",B,py(x)-22);
        }
        caption="Data in gold · fitted line in green";
        break;
      }
      case "sets": {
        circle(245,140,103,blue,"#89b7ff18");circle(385,140,103,mint,"#75e1d318");
        const overlap=min(2,x);
        const only=x-overlap;
        const count=(a,n,col)=>{for(let i=0;i<n;i++)point(a+(i%2)*25,126+24*floor(i/2),5,col);};
        count(197,only,blue);count(304,overlap,gold);count(396,4-overlap,mint);
        text("A",205,78,blue);text("B",419,78,mint);
        caption="Shared elements appear once in gold";
        break;
      }
      case "matrix": {
        const a=key==="Characteristic equation"?1-x:x;
        const b=key==="Characteristic equation"?2-x:2;
        const sx=64,sy=38;
        const points=[[320,140],[320+sx*a,140-sy],[320+sx*(a+1),140-sy*(b+1)],[320+sx,140-sy*b]];
        const dy=140-(min(...points.map(p=>p[1]))+max(...points.map(p=>p[1])))/2;
        for(const p of points)p[1]+=dy;
        path(points,blue,2,"#233d58");
        arrow(...points[0],...points[1],mint,3);
        arrow(...points[0],...points[3],gold,3);
        caption="Column vectors span a parallelogram · signed area tracks the determinant";
        break;
      }
      case "dotset": {
        const n=round(x),m=key==="Cartesian product"?4:n;
        const size=min(24,200/max(1,n,m));
        for(let i=0;i<n;i++)for(let j=0;j<m;j++){
          const a=320+(i-(n-1)/2)*size,b=140+(j-(m-1)/2)*size;
          const same=i===j;
          const on=key==="Cartesian product"||key==="Permutations"&&!same||key==="Combinations"&&j>i;
          point(a,b,size*.28,on?mint:faint);
        }
        caption=key==="Cartesian product"?"One dot for every ordered pair":"Highlighted pairs · "+key;
        break;
      }
      case "trigTriangle": {
        const a=260+126*cos(x),b=207-126*sin(x);
        path([[260,207],[428,207],[a,b]],mint,2.3,"#1c394c");
        line(a,b,a,207,gold,2,true);
        text("4",341,232);text("3",225+62*cos(x),194-63*sin(x));
        curve(t=>[260+35*cos(x*t),207-35*sin(x*t)],gold);
        caption="Two sides fixed · adjust the included angle in radians";
        break;
      }

      case "averages": {
        const X=t=>65+51*t;
        line(65,149,575,149,blue,2);
        for(let i=0;i<=10;i++){
          line(X(i),143,X(i),155,muted);
          text(i,X(i),173,muted);
        }
        point(X(2),149,6,blue);point(X(x),149,6,gold);
        const center=key==="Percent change"?(x+2)/2:value;
        if(key==="Percent change"){
          arrow(X(2),106,X(x),106,mint,3);
          text(num(value)+"%",X(center),68,mint,18);
        }else{
          line(X(center),87,X(center),135,mint,3);
          text("Mean "+num(center),X(center),63,mint,18);
        }
        caption="Blue marks 2 · gold marks the second value";
        break;
      }
      case "plane": {
        axes(113,220);
        const a=113+x*48,b=81;
        if(key==="Point slope"){
          line(113,208,497,16,mint);
          point(a,220-12*value,6,gold);
          caption="Line through (0, 1) with slope 2 · separate axis scales";
        }else if(key==="Point to line"){
          line(113,174,184,38,mint);
          const foot=(x+4)/5;
          line(a,b,113+48*foot,220-46*(2*foot+1),gold,3);
          point(a,b,5,gold);
          caption="Shortest distance to y = 2x + 1";
        }else{
          line(113,220,a,b,mint,3);
          line(113,220,a,220,gold,2);line(a,220,a,b,blue,2);
          point(a,b,5,white);text("("+num(x)+", 3)",a,55);
          point((a+113)/2,150.5,5,gold);
          text("x",(.5*a+56),240,gold);text("3",a+20,144,blue);
          caption="Horizontal run and vertical rise · midpoint in gold";
        }
        break;
      }
      case "secant": {
        const a=key==="Derivative definition"?1:key==="Secant iteration"?0:x;
        const b=key==="Derivative definition"?1+x:x;
        const X=t=>100+128*t,Y=t=>215-19*t;
        const f=t=>t*t-(key==="Derivative definition"?0:2);
        const slope=b===a?2*a:(f(b)-f(a))/(b-a);
        axes(100,215);
        curve(t=>[X(3*t),Y(f(3*t))],mint);
        const y=t=>Y(f(a)+(t-a)*slope);
        line(X(0),y(0),X(3),y(3),gold,2);
        for(const z of [a,b])point(X(z),Y(f(z)),5,white);
        if(key!=="Derivative definition")point(X(value),215,6,gold);
        caption=key==="Derivative definition"?"Reduce h to bring the secant closer to the tangent":"Line intercept in gold · next root estimate";
        break;
      }
      case "cycle": {
        const n=key==="Totient"?round(x):key.startsWith("Euler theorem")?2*x+1:
          key==="Kernel size"?round(x):key==="Orbit stabilizer"||key==="Lagrange order"?round(x):7;
        const nodes=polygon(n,102);
        function coprime(a,b){while(b)[a,b]=[b,a%b];return a===1;}
        circle(320,140,102,faint);
        nodes.forEach(([a,b],i)=>{
          const selected=key==="Totient"?coprime(i,n):key==="Kernel size"?(2*i)%n===0:i===value%n;
          point(a,b,7,selected?gold:blue);
          text(i,320+(a-320)*1.19,140+(b-140)*1.19,white,12);
        });
        caption=key==="Totient"?"Gold residues are coprime to n":key==="Kernel size"?"Gold residues map to zero under doubling":"Residues arranged around a circle · modulus "+n;
        break;
      }
      case "inputPair": {
        const maximum=max(.001,abs(value),abs(second));
        for(const [v,py,col] of [[value,85,mint],[second,185,blue]]){
          line(79,py,561,py,faint,1,true);
          arrow(320,py,320+219*v/maximum,py,col,4);
          text(num(v),320,py-31,col,19);
        }
        line(320,74,320,226,muted);
        caption="Signed values at the selected input · difference "+num(value-second);
        break;
      }
      case "lineTransform": {
        const maxValue=max(1,abs(value),abs(x));
        const X=t=>320+231*t/maxValue;
        line(69,81,571,81,muted);
        line(69,196,571,196,muted);
        line(320,60,320,213,faint,1,true);
        arrow(X(x),81,X(value),196,mint);
        point(X(x),81,6,gold);point(X(value),196,6,mint);
        text(variable+" = "+num(x),clamp(X(x),135,505),49,gold);
        text(e.output+" = "+num(value),clamp(X(value),140,500),229,mint,15,270);
        caption="Input to output · both number lines use the same scale";
        break;
      }
      case "noise": {
        const n=min(120,max(1,round(120*ratio)));
        box(96,33,445,199,"#102137",muted);
        for(let i=1;i<=n;i++)point(109+(i*149)%418,47+((i*i*61+39*i)%171),2.8,gold);
        caption="Photon counts on a detector · illustrative relative count";
        break;
      }
      case "spacetime": {
        const X=t=>138+91*t,Y=t=>235-89*t;
        axes(138,235);
        line(138,235,X(2.33),Y(2.33),gold,2);
        arrow(138,235,X(x),Y(2),mint,3);point(X(x),Y(2),5,white);
        text("ct",107,33);text("Space",545,251);text("Light",389,29,gold);
        caption=value>0?"Timelike separation":value===0?"Lightlike separation":"Spacelike separation";
        break;
      }
      case "polarizer": {
        ellipse(315,135,37,96,blue,"#18324b");
        line(315,41,315,229,blue,2,true);
        line(315-61*sin(x),135-61*cos(x),315+61*sin(x),135+61*cos(x),gold,4);
        wave(34,135,205,52,3,white);
        wave(390,135,205,52*cos(x),3,mint);
        text("Incident",127,48);text("Transmitted",494,48,mint);
        caption="Polarizer · transmitted amplitude is proportional to cos θ";
        break;
      }
      case "lattice": {
        const step=key==="Bragg law"?38:18+30*ratio;
        for(let j=-2;j<=2;j++)for(let i=-5;i<=5;i++)point(320+i*43,142+j*step,4,blue);
        if(key==="Bragg law"){
          const dy=154*sin(value),dx=154*cos(value);
          arrow(319-dx,142-dy,319,142,gold);
          arrow(319,142,319+dx,142-dy,mint);
        }
        line(77,142,77,142+step,gold,2);
        caption="Crystal planes · gold segment indicates the lattice spacing";
        break;
      }
      case "shock": {
        const speed=key==="Mach number"?value:1/(.45+ratio);
        const center=510;
        for(let i=1;i<=8;i++){
          const r=12*i;
          circle(center-r*speed,142,r,blue);
        }
        point(center,142,7,gold);
        arrow(center+10,142,579,142,gold);
        caption="Wavefronts from successive positions of a moving source";
        break;
      }
      case "hydraulic": {
        const y=123-55*u;
        path([[131,y],[131,218],[510,218],[510,99],[369,99],[369,180],[178,180],[178,y]],blue,2,"#154268");
        line(131,y,178,y,white,6);line(369,99,510,99,white,6);
        arrow(155,y-13-36*u,155,y-4,gold,3);
        arrow(439,96,439,88-57*u,mint,3);
        text("Input",91,43,gold);text("Output",523,44,mint);
        caption="A larger piston area produces a larger output force";
        break;
      }
      case "capillary": {
        const r=12+54*u;
        const level=170-128*ratio;
        box(99,171,442,76,"#173950",blue);
        box(320-r,level,2*r,184-level,"#173950",mint);
        for(const s of [-1,1])line(320+s*r,25,320+s*r,222,white,2);
        arrow(423,171,423,level,gold);
        caption="Narrower tubes lift a wetting liquid farther";
        break;
      }
      case "jet": {
        const level=212-156*u;
        box(89,level,166,229-level,"#163553",blue);
        path([[89,33],[89,233],[255,233],[255,33]],white);
        const range=310*sqrt(u);
        curve(t=>[255+range*t,212+43*t*t],mint,4);
        text("Head",52,134,blue);text("Outflow",409,171,mint);
        caption="Higher liquid level increases exit speed";
        break;
      }
      case "rod": {
        const len=64+297*u;
        const shift=key==="Parallel axis theorem"?111*u:0;
        box(320-len/2,131,len,21,"#254467",blue);
        line(320+shift,45,320+shift,234,gold,2,true);
        point(320,142,5,mint);
        text("Axis",320+shift,27,gold);
        caption="Mass along a rod · central point in green";
        break;
      }
      case "sound": {
        for(let j=1;j<=8;j++){
          const r=12*j;
          circle(320,139,r,"#75e1d3",null,.4+ratio*1.9);
        }
        point(320,139,7,gold);
        caption="Pressure waves · brighter rings represent a stronger signal";
        break;
      }
      case "velocity": {
        const a=key==="Proper motion"?x:key==="Space velocity"?x:value;
        const b=key==="Astrometric tangential speed"?0:key==="Proper motion"?1:3;
        const unit=key==="Astrometric tangential speed"?12:30;
        axes(301,206);
        arrow(301,206,301+a*unit,206,gold);
        arrow(301+a*unit,206,301+a*unit,206-b*unit,blue);
        arrow(301,206,301+a*unit,206-b*unit,mint,3);
        caption="Perpendicular velocity components and their resultant";
        break;
      }
      case "atmosphere": {
        const r=55;
        for(let j=9;j>=1;j--)circle(320,143,r+j*(1+4.5*ratio),"#74b6ff44","#74b6ff0d");
        planet(320,143,r);
        arrow(320,88,320,80-46*ratio,mint);
        caption="Atmosphere above the surface · thickness exaggerated";
        break;
      }
      case "galaxy": {
        const size=key==="Infinite exponential disk mass"?u:1;
        for(let j=1;j<=950;j++){
          const angle=j*2.4;
          const a=22+size*46;
          const r=-log((j+.5)/951)*a;
          if(r<230)point(320+r*cos(angle),141+.44*r*sin(angle),.9,blue);
        }
        halo(320,141,33,gold);star(320,141,5);
        if(key==="Exponential disk")ellipse(320,141,36*x,15.84*x,mint);
        caption="Projected stellar disk · brightness decreases outward";
        break;
      }
      case "spectrum": {
        const width=key==="Equivalent width"?8+u*80:key==="Resolving power"?46-32*u:8+u*42;
        for(let i=0;i<420;i++){
          const intensity=1-.84*exp(-(((i-210)/width)**2));
          line(110+i,62,110+i,137,"hsl("+(272-i*.64)+",80%,"+intensity*56+"%)",2);
        }
        curve(t=>[110+t*420,177+59*exp(-(((420*t-210)/width)**2))],mint);
        caption="Absorption feature and its intensity profile";
        break;
      }
      case "energyTriangle": {
        const d=40*x;
        axes(315,211);
        line(315,211,315+d,211,gold,3);
        line(315+d,211,315+d,171,blue,3);
        line(315,211,315+d,171,mint,3);
        text("E = "+num(value),315+d/2,126,mint,18);
        caption="Momentum and rest energy as perpendicular sides · c = 1";
        break;
      }
      case "cone": {
        const r=48*x;
        const end=135+74*x;
        ellipse(end,140,r*.25,r,mint,"#143545");
        line(135,140,end,140-r,mint);
        line(135,140,end,140+r,mint);
        for(let j=1;j<8;j++)ellipse(135+j*74*x/8,140,r*j/32,r*j/8,blue);
        caption="Rotating y = x around the horizontal axis creates circular slices";
        break;
      }
      case "arc": {
        const length=x*42;
        line(191,232,191+length,232,blue);
        line(191+length,232,191+length,232-length,blue);
        line(191,232,191+length,232-length,gold,3);
        text("Length "+num(value),443,114,gold);
        caption="Diagonal distance along y = x";
        break;
      }
      case "cubes": {
        for(const [a,len] of [[220,abs(x)*48],[446,48]]){
          const b=147+len*.45,d=len*.29;
          box(a-len/2,b-len,len,len,"#18424a",mint);
          path([[a-len/2,b-len],[a-len/2+d,b-len-d],[a+len/2+d,b-len-d],[a+len/2,b-len]],mint,1,"#2c6566");
          path([[a+len/2,b],[a+len/2+d,b-d],[a+len/2+d,b-len-d],[a+len/2,b-len]],mint,1,"#1a2d40");
        }
        text(key==="Sum of cubes"?"+":"−",362,139,white,26);
        text(num(x**3),225,241,gold);text("1",446,241,gold);
        caption="Cube sizes show absolute volumes · labels retain the sign";
        break;
      }
      case "pyramid": {
        const base=polygon(x,142).map(([a,b])=>[a,194+(b-140)*.31]);
        path(base,blue,2,"#193341");
        base.forEach(p=>{line(...p,320,37,mint);point(...p,3,gold);});
        point(320,37,4,gold);
        caption=(x+1)+" vertices − "+(2*x)+" edges + "+(x+1)+" faces = 2";
        break;
      }
      case "polar": {
        for(let i=1;i<=4;i++)ellipse(320,143,i*48,i*24,blue);
        for(let i=0;i<16;i++)line(320,143,320+192*cos(i*PI/8),143+96*sin(i*PI/8),blue);
        const r=x*48;
        const sector=Array.from({length:31},(_,j)=>[320+r*cos(j*PI/240),143-r*.5*sin(j*PI/240)]);
        path([[320,143],...sector],mint,2,"#306565");
        if(key==="Cylindrical volume"){
          for(const [a,b] of [sector[0],sector[30],[320,143]])line(a,b,a,b-62,gold);
          path([[320,81],...sector.map(([a,b])=>[a,b-62])],gold,2,"#51492e");
        }
        caption="Equal angular increments span longer arcs at larger radii";
        break;
      }
      case "angle": {
        circle(320,140,100,blue);
        line(220,140,420,140,muted);
        line(320,140,320+100*cos(x),140-100*sin(x),mint,3);
        if(key==="Sine law")line(320+100*cos(x),140,320+100*cos(x),140-100*sin(x),gold,3);
        else curve(t=>[320+72*cos(x+t*(PI-x)),140-72*sin(x+t*(PI-x))],gold);
        caption=key==="Sine law"?"Vertical projection scales with sin θ":"Gold arc marks the remaining angle π − θ";
        break;
      }
      case "lightScatter": {
        const theta=key==="Compton shift"?x:.7;
        wave(52,151,245,12,key==="Compton shift"?7:4+u*6);
        point(298,151,10,gold);
        c.save();c.translate(298,151);c.rotate(-theta);
        if(key==="Compton shift")wave(0,0,119,9,3.4/(1+value),blue);
        else arrow(0,0,40+144*ratio,0,blue,3);
        c.restore();
        text("Photon",123,96,mint);text(key==="Compton shift"?"Scattered photon":"Electron",478,210,blue);
        caption=key==="Compton shift"?"Scattering changes the photon wavelength":"An incident photon transfers energy to an electron";
        break;
      }
      case "spin": {
        ellipse(320,102,102,28,blue);
        line(320,241,320,39,muted,1,true);
        const height=key==="Angular projection"?x*27:91*ratio;
        const r=sqrt(105**2-height**2);
        arrow(320,143,320+r,143-height,mint,3);
        line(320+r,143-height,320,143-height,blue,1,true);
        arrow(320,143,320,143-height,gold,3);
        caption="Angular momentum · schematic vector and vertical component";
        break;
      }
      case "bell": {
        const width=key==="Zero point spread"?24+100*ratio:62;
        const y=t=>221-174*exp(-.5*((t-320)/width)**2);
        line(49,221,591,221,muted);
        curve(t=>[50+540*t,y(50+540*t)],mint);
        for(const sign of [-1,1])line(320+sign*width,221,320+sign*width,y(320+sign*width),blue,2,true);
        if(key==="Standard score")line(320+62*value,221,320+62*value,52,gold,2);
        caption="Illustrative Gaussian spread · dashed lines at one standard deviation";
        break;
      }
      case "critical": {
        box(40,143,560,110,"#163954");
        line(320,46,320,253,muted,1,true);
        arrow(320-107*sin(value),143+107*cos(value),320,143,mint,3);
        arrow(320,143,562,143,gold,3);
        text("Refracted along boundary",465,103,gold);
        caption="Critical incidence · refraction angle 90°";
        break;
      }
      case "slit": {
        line(152,34,152,108,muted,7);line(152,174,152,249,muted,7);
        for(let i=0;i<10;i++)line(152,108+i*7,536,142-x*10,blue,1);
        for(let i=-110;i<=110;i++){
          const z=i*PI/10;
          const brightness=i===0?1:abs(sin(z)/z);
          line(536,142+i,561,142+i,"rgba(117,235,210,"+sqrt(brightness)+")");
        }
        arrow(589,142-10*x,566,142-10*x,gold);
        caption="Single slit · gold arrow marks a dark minimum";
        break;
      }
      case "distribution": {
        const inverse=key==="Fick flux"?x:1;
        for(let i=0;i<200;i++){
          const a=((i*137)%211)/211;
          const b=((i*71)%223)/223;
          if(b<.52+inverse*(a-.5)/3)point(85+a*462,82+((i*37)%119),3,blue);
        }
        arrow(320,49,320+value*48,49,mint,3);
        caption="Net diffusion points down the concentration gradient";
        break;
      }
      case "partial": {
        const n=key==="Binomial theorem"?10:round(x);
        const cols=key==="Power set"?2**n:n+1;
        if(key==="Power set"){
          for(let j=0;j<cols;j++)box(153+j%24*14,70+floor(j/24)*14,10,10,"#2d686a",mint);
          caption="Each tile represents a distinct subset, including the empty set";
        }else{
          for(let i=0;i<=n;i++)for(let j=0;j<=i;j++){
            const active=key==="Binomial theorem"?i===10&&j===x:i===n&&j===2;
            const previous=key!=="Binomial theorem"&&i===n-1&&(j===1||j===2);
            let number=1;
            for(let k=1;k<=j;k++)number*=((i-k+1)/k);
            text(round(number),320+(j-i/2)*44,30+i*21,active?gold:previous?mint:muted,active?18:13);
          }
          caption="Pascal’s triangle · selected coefficient in gold";
        }
        break;
      }
      case "scatter": {
        const a=[1,2,x],mean=(3+x)/3;
        const X=z=>74+48*z;
        line(74,141,554,141,muted);
        a.forEach((v,i)=>{
          line(X(v),141,X(v),71+55*i,blue,1,true);
          point(X(v),71+55*i,6,mint);
          line(X(mean),71+55*i,X(v),71+55*i,blue);
        });
        line(X(mean),43,X(mean),214,gold,2);
        text("Mean "+num(mean),X(mean),235,gold);
        caption="Spread of three observations around their mean";
        break;
      }
      case "shade": {
        const amplitude=key==="Apparent magnitude"?u:1-u;
        star(184,133,29);
        c.globalAlpha=.12+.88*amplitude;
        star(452,133,29,key==="Apparent magnitude"?gold:blue);
        c.globalAlpha=1;
        text("Reference",184,216);text("Comparison",452,216);
        caption="Illustrative brightness comparison · scaled for display";
        break;
      }
    }
    text(caption,320,280,muted,15,610);
    c.restore();
  }

  ["Mean","Weighted mean","Geometric mean","Harmonic mean","Percent change"].forEach(key=>attach(key, 'averages'));
  ["Simple interest","Compound balance","Continuous balance","Present value","Effective annual rate","Power product","Power quotient","Nested power","Power of a product","Negative exponent","Log product","Log quotient","Log power","Change of base","Inverse logarithm","Hyperbolic sine","Hyperbolic cosine","Hyperbolic tangent","Hyperbolic identity","Inverse hyperbolic sine","Gradient","Divergence","Laplacian","Transpose product","Covariance","Correlation","Bisection midpoint","Forward Euler","Central difference","Lagrange condition","Newton optimization step","Mean square error","Absolute loss","Potential gradient","Refractive index","Acoustic impedance","matrix","gradient","chemical-equilibrium","nernst","transfer"].forEach(key=>attach(key, 'lineTransform'));
  ["Difference of squares"].forEach(key=>attach(key, 'squares'));
  ["Square of sum","Square of difference"].forEach(key=>attach(key, 'factor'));
  ["Quadratic formula","Root sum","Root product","Vertex ordinate","Factored form"].forEach(key=>attach(key, 'roots'));
  ["Arithmetic term","Geometric term","Integer sum","Square sum","Cube sum","Odd sum","Telescoping sum"].forEach(key=>attach(key, 'sequence'));
  ["Arithmetic sum","Geometric sum for r≠1"].forEach(key=>attach(key, 'steps'));
  ["Rectangle area","Rectangle perimeter","Triangle area","Trapezoid area","Rhombus area"].forEach(key=>attach(key, 'geometry'));
  ["Circumference","Disk area","Arc length","Sector area","Chord length"].forEach(key=>attach(key, 'disk'));
  ["Semiperimeter","Heron area","Inradius","Circumradius","Median"].forEach(key=>attach(key, 'triangle'));
  ["Sphere volume","Sphere surface","Cylinder volume","Cone volume","Torus volume"].forEach(key=>attach(key, 'solid'));
  ["Interior angle","Exterior angle","Diagonals","Polygon area","Apothem"].forEach(key=>attach(key, 'polygon'));
  ["Slope","Point slope","Midpoint","Plane distance","Point to line"].forEach(key=>attach(key, 'plane'));
  ["Circle","Ellipse","Hyperbola","Parabola","Ellipse focal offset"].forEach(key=>attach(key, 'conic'));
  ["Cosine law","Sine area"].forEach(key=>attach(key, 'trigTriangle'));
  ["Tangent ratio","Sine sum","Cosine sum","Tangent sum","Sine difference","Cosine difference","Double sine","Double cosine","Double tangent","Triple sine","Triple cosine","Euler formula","De Moivre","Roots of unity","Dot product","Cross magnitude","Projection","Unit vector","Triple product","Polar x","Polar y","Spherical volume","trig-identity"].forEach(key=>attach(key, 'unit'));
  ["Modulus","Conjugate product"].forEach(key=>attach(key, 'vector'));
  ["Constant derivative","Power derivative","Product rule","Quotient rule","Chain rule","Sine derivative","Cosine derivative","Tangent derivative","Exponential derivative","Log derivative","Arcsine derivative","Arctangent derivative","Sinh derivative","Cosh derivative","Tanh derivative"].forEach(key=>attach(key, 'tangent'));
  ["Power integral for n≠−1","Reciprocal integral","Exponential integral","Sine integral","Cosine integral","Integration by parts","Average value","Gaussian integral","Midpoint rule","Trapezoid rule","Simpson rule","integral"].forEach(key=>attach(key, 'area'));
  ["Exponential series","Sine series","Cosine series","Log series for |x| below one","Arctangent series for |x| below one","Curl of gradient","Divergence of curl","Matrix product","Rank nullity","Singular value decomposition","Stationary point"].forEach(key=>attach(key, 'inputPair'));
  ["Two by two determinant","Trace","Determinant product","Characteristic equation","Inverse product"].forEach(key=>attach(key, 'matrix'));
  ["Least squares normal equations","Regression slope","Regression intercept"].forEach(key=>attach(key, 'fit'));
  ["Complement","Union","Conditional probability","Independence","Total probability for a partition","Bernoulli mass","Binomial mass","Poisson mass","Geometric first success","Uniform die","Discrete expectation","Variance","Standard deviation","michaelis-menten","shannon","nuclear-decay"].forEach(key=>attach(key, 'chance'));
  ["Permutations","Combinations","Cartesian product"].forEach(key=>attach(key, 'dotset'));
  ["Totient","Euler theorem for coprime bases","Homomorphism","Inverse order","Kernel size","fermat-little"].forEach(key=>attach(key, 'cycle'));
  ["Cardinality of union","Difference","Symmetric difference"].forEach(key=>attach(key, 'sets'));
  ["Handshake lemma","Complete graph edges","Tree edges","Complete bipartite edges","Cycle rank"].forEach(key=>attach(key, 'network'));
  ["Constant acceleration ODE","Average velocity","Instantaneous velocity","Instantaneous acceleration","Jerk","Displacement from velocity","Velocity after time","Position after time","Velocity and distance","Mean velocity","Momentum","Impulse","Center velocity","Perfectly inelastic collision","Work","Kinetic energy","Mechanical power","newton"].forEach(key=>attach(key, 'motion'));
  ["Oscillator ODE","Spring energy","Restoring force","Spring frequency","Harmonic position","Harmonic acceleration","Maximum speed","Damped oscillator","Damped frequency","Underdamped envelope","Critical damping","Oscillator quality factor","Lagrangian","Canonical momentum","Euler Lagrange","Hamiltonian"].forEach(key=>attach(key, 'spring'));
  ["Newton iteration","Secant iteration","derivative"].forEach(key=>attach(key, 'secant'));
  ["Double negation","Implication","Contrapositive","Absorption","Exclusive or","demorgan"].forEach(key=>attach(key, 'logic'));
  ["Free fall from rest","Uniform gravity potential","energy"].forEach(key=>attach(key, 'fall'));
  ["Angular frequency","Period","Tangential speed","Centripetal acceleration","Centripetal force","Torque","Rotational dynamics","Angular momentum about axis","Rotational energy","Rotational power","Point mass inertia","Solid disk inertia","Solid sphere inertia"].forEach(key=>attach(key, 'rotor'));
  ["Center of mass"].forEach(key=>attach(key, 'collision'));
  ["Static friction limit","Sliding friction","Incline normal without other forces","Downslope weight"].forEach(key=>attach(key, 'slope'));
  ["Torque equilibrium"].forEach(key=>attach(key, 'lever'));
  ["Thin rod perpendicular through center","Parallel axis theorem"].forEach(key=>attach(key, 'rod'));
  ["Gravitational field magnitude","Gravitational potential","Potential energy","Escape speed","Uniform binding energy","Spherical enclosed mass","Bondi radius convention"].forEach(key=>attach(key, 'gravity'));
  ["Gravitational flux","Coulomb force magnitude","Coulomb constant","Electric field","Point charge potential","Electric potential energy","maxwell"].forEach(key=>attach(key, 'charge'));
  ["Normal stress","Normal strain","Shear modulus","Poisson ratio","Linear expansion","Volume expansion","hooke"].forEach(key=>attach(key, 'elastic'));
  ["Bulk modulus","Pressure"].forEach(key=>attach(key, 'piston'));
  ["Mass density","Gas sound speed","Boyle at fixed T","Charles at fixed P","Isochoric pressure","Reversible adiabatic gas","Isothermal reversible work","Enthalpy","Simple closed system","Mean kinetic energy","RMS speed","Most probable speed","Mean speed","Kinetic pressure","Inverse temperature","Partition function","State probability","Canonical free energy","Mean energy","boltzmann"].forEach(key=>attach(key, 'gas'));
  ["Hydrostatic pressure","Buoyancy"].forEach(key=>attach(key, 'water'));
  ["Ideal hydraulic lift"].forEach(key=>attach(key, 'hydraulic'));
  ["Volume flow","Mass flow","Reynolds number","Laminar pipe flow","Stokes drag magnitude","bernoulli","navier-stokes"].forEach(key=>attach(key, 'fluid'));
  ["Surface tension","Drop pressure jump","Soap bubble pressure jump"].forEach(key=>attach(key, 'drop'));
  ["Capillary rise"].forEach(key=>attach(key, 'capillary'));
  ["Torricelli outflow"].forEach(key=>attach(key, 'jet'));
  ["Wave equation","String wave speed","Fixed string harmonics","One closed end","Beat frequency","Plane wave amplitudes","Poynting vector","Momentum operator","Group velocity","Phase velocity","Group speed","Path phase shift","Two source intensity","Deep water waves","Chirp rate","maxwell-full","gw-strain","bloch"].forEach(key=>attach(key, 'wave'));
  ["Intensity","Spherical intensity","Distance modulus","Isotropic flux","Uniform equilibrium temperature"].forEach(key=>attach(key, 'flux'));
  ["Sound intensity level"].forEach(key=>attach(key, 'sound'));
  ["Mach number"].forEach(key=>attach(key, 'shock'));
  ["Absolute temperature","Fahrenheit scale"].forEach(key=>attach(key, 'temperature'));
  ["Sensible heat","Latent heat","Conduction rate","Convective heat rate","Net gray radiation","Helmholtz energy","Gibbs energy","Reversible entropy","Thermal diffusivity"].forEach(key=>attach(key, 'heat'));
  ["Engine efficiency","Cycle work","Carnot limit","Refrigerator coefficient","Heat pump coefficient","first-law"].forEach(key=>attach(key, 'thermal'));
  ["Uniform electric flux","Potential difference","Electric dipole","Capacitance","Parallel plates","Capacitor energy","Electric energy density"].forEach(key=>attach(key, 'plates'));
  ["Dipole torque","Lorentz force","Wire force","Gyroradius","Cyclotron frequency","Magnetic moment","Straight wire field","Loop center field","Long solenoid","Ideal toroid","Parallel wire force per length","Uniform magnetic flux","Faraday coil emf","Motional emf perpendicular","Self induction","Inductor energy","Magnetic energy density"].forEach(key=>attach(key, 'magnet'));
  ["Parallel capacitance","Series capacitance","Current","Current density","Drift current magnitude","Wire resistance","Conductivity","Series resistance","Parallel resistance","Joule heating","Unloaded divider","Resistor temperature model","RMS voltage","Inductive reactance","Capacitive reactance","Series RLC magnitude","Resonant frequency","rc-circuit"].forEach(key=>attach(key, 'circuit'));
  ["Speed of light","Photon energy","Photon momentum","Photon rate","Spectral flux conversion","Redshift","Low speed radial motion","Wien displacement"].forEach(key=>attach(key, 'light'));
  ["Snell law","Brewster angle"].forEach(key=>attach(key, 'optics'));
  ["Thin lens","Transverse magnification"].forEach(key=>attach(key, 'thinLens'));
  ["Double slit maxima","Small angle fringe spacing"].forEach(key=>attach(key, 'slits'));
  ["Malus law"].forEach(key=>attach(key, 'polarizer'));
  ["Lorentz factor","Time dilation","Length contraction","Collinear velocity addition","Relativistic momentum","Total energy","Relativistic kinetic energy","Rapidity"].forEach(key=>attach(key, 'relativity'));
  ["Spacetime interval"].forEach(key=>attach(key, 'spacetime'));
  ["Normalization","Expectation","Stationary states"].forEach(key=>attach(key, 'well'));
  ["Infinite well energy","Oscillator levels"].forEach(key=>attach(key, 'quantum'));
  ["Bragg law","Cubic plane spacing"].forEach(key=>attach(key, 'lattice'));
  ["Diffusion equation","One dimensional diffusion"].forEach(key=>attach(key, 'diffusion'));
  ["Pressure reflection","Intensity transmission"].forEach(key=>attach(key, 'reflection'));
  ["Vis viva","Periapsis","Apoapsis","Semilatus rectum","Orbit shape","Mean motion","Mean anomaly","Kepler equation","Radius from eccentric anomaly","Specific energy","Specific angular momentum","Areal rate","Hill radius for circular orbit","Fluid Roche limit","Angular rotation","kepler"].forEach(key=>attach(key, 'orbit'));
  ["Reduced mass","Barycenter","Relative axis","Velocity amplitude","Binary mass function","Mass ratio","Radial velocity","Circular eclipse crossing","Virial equilibrium","Chirp mass","Dominant frequency"].forEach(key=>attach(key, 'binary'));
  ["Parallax distance","Small angular size"].forEach(key=>attach(key, 'distance'));
  ["Tangential speed","Space velocity","Proper motion"].forEach(key=>attach(key, 'velocity'));
  ["Hour angle","Altitude","Zenith distance","Geometric rise hour angle","Upper culmination","Angular separation","Sky solid angle","Circular sky cap","Full sky","Plane parallel airmass"].forEach(key=>attach(key, 'sky'));
  ["Collecting area","Rayleigh resolution","Focal ratio","Eyepiece magnification","Plate scale"].forEach(key=>attach(key, 'telescope'));
  ["Detected counts","Shot noise","Independent image stacking"].forEach(key=>attach(key, 'noise'));
  ["Extinction ratio","Optical depth","Source function","Constant source solution","Absorption extinction","Photon mean free path","Column density","Emission measure","Dispersion measure","Recombination time","Strömgren radius","Free fall time","Jeans mass","Virial parameter","radiative-transfer"].forEach(key=>attach(key, 'cloud'));
  ["Bolometric magnitude","Bolometric correction","Rayleigh Jeans limit","Blackbody surface flux","Radiation energy density","Isotropic radiation pressure","Mass continuity","Luminosity gradient","Mean stellar density","Ideal stellar gas","Radiative gradient","Dynamical time","Kelvin Helmholtz time","Nuclear lifetime estimate","Solar type mass luminosity","Eddington luminosity","Power law initial mass function","Population mass","Mass to light ratio","Specific star formation","Gas depletion time","stellar-structure","stellar-luminosity","planck-law"].forEach(key=>attach(key, 'star'));
  ["Equivalent width","Thermal velocity spread"].forEach(key=>attach(key, 'spectrum'));
  ["Transit depth","Impact parameter","Transit probability","Central transit duration","Transit density for small planet"].forEach(key=>attach(key, 'transit'));
  ["Atmospheric height","Isothermal density"].forEach(key=>attach(key, 'atmosphere'));
  ["Exponential disk","Infinite exponential disk mass"].forEach(key=>attach(key, 'galaxy'));
  ["Photon sphere","Innermost stable circular orbit","Horizon area","Static gravitational redshift","Hawking temperature","Accretion luminosity","Eddington ratio","Spherical inflow","Newtonian disk flux"].forEach(key=>attach(key, 'black'));
  ["Weak deflection","Einstein angle","Lens equation","Image positions","Point magnification for u=β/θ_E positive"].forEach(key=>attach(key, 'lens'));
  ["Scale and redshift","Critical density","Density parameter","CMB temperature","Deceleration parameter","Hubble distance","Comoving radial distance","Luminosity distance","Angular diameter distance","Lookback time","lcdm"].forEach(key=>attach(key, 'expansion'));
  ["particle-energy"].forEach(key=>attach(key, 'energyTriangle'));

  ["Disk method"].forEach(key=>attach(key, 'cone'));
  ["Graph arc length"].forEach(key=>attach(key, 'arc'));
  ["Sum of cubes","Difference of cubes"].forEach(key=>attach(key, 'cubes'));
  ["euler-characteristic"].forEach(key=>attach(key, 'pyramid'));
  ["Polar area","Cylindrical volume"].forEach(key=>attach(key, 'polar'));
  ["Sine law","Triangle angle sum"].forEach(key=>attach(key, 'angle'));
  ["Compton shift","Photoelectric maximum"].forEach(key=>attach(key, 'lightScatter'));
  ["Angular momentum squared","Angular projection","Spin magnitude"].forEach(key=>attach(key, 'spin'));
  ["Zero point spread","Standard score"].forEach(key=>attach(key, 'bell'));
  ["Critical angle for n₁ above n₂"].forEach(key=>attach(key, 'critical'));
  ["Single slit minima for nonzero m"].forEach(key=>attach(key, 'slit'));
  ["Fick flux"].forEach(key=>attach(key, 'distribution'));
  ["binomial","Pascal recurrence","Power set"].forEach(key=>attach(key, 'partial'));
  ["Sample variance"].forEach(key=>attach(key, 'scatter'));
  ["Apparent magnitude","Color index","Color excess"].forEach(key=>attach(key, 'shade'));
  ["bayes","hardy-weinberg","Fermi occupation","Error function"].forEach(key=>attach(key, 'chance'));
  ["Astrometric tangential speed"].forEach(key=>attach(key, 'velocity'));
  ["Isothermal sound speed"].forEach(key=>attach(key, 'sound'));
  ["Factorial recurrence","Catalan numbers","Euclidean algorithm","GCD and LCM","Bézout coefficients","Lagrange order","Orbit stabilizer"].forEach(key=>attach(key, 'sequence'));
  ["Bolometric flux"].forEach(key=>attach(key, 'area'));
  ["ode-growth","chemical-equilibrium","Infinite sum for |r| below one","Standard error for independent samples","Integrating factor for y′+py=q","Separable ODE y′=fg","Wronskian","Laplace transform","Laplace derivative","Laplace constant","Laplace sine","Fourier transform","Gamma integral","Gamma recurrence","Beta function","Isotropic expansion coefficient","Rest energy","Reduced Planck constant","Band effective mass","Einstein mobility","Action","Background limited ratio"].forEach(key=>attach(key, 'lineTransform'));
  ["Monte Carlo uniform estimate","Half gamma"].forEach(key=>attach(key, 'inputPair'));
  ["Photon energy"].forEach(key=>attach(key, 'light'));
  ["Resolving power"].forEach(key=>attach(key, 'spectrum'));
  ["jeans-instability"].forEach(key=>attach(key, 'cloud'));
  attach("Two point Gauss on ±1","gauss");
  const timedModels={
    normal:"samples","biology-growth":"population","ideal-gas":"gas",
    ohm:"ohmic","beer-lambert":"cloud",hubble:"cosmic"
  };
  for(const [id,kind] of Object.entries(timedModels)){
    const entry=ids.get(id);
    entry.scene=kind;
    entry.timed=true;

  }
  const buttons=toggle.querySelectorAll("button");
  let inSpace=false;
  function sync(entry){
    const supported=atlas3D.show(entry,inSpace);
    if(!supported)inSpace=false;
    toggle.hidden=!entry.scene&&!supported;
    buttons[0].textContent=entry.scene?"Diagram":"Model";
    buttons[1].hidden=!entry.scene;
    buttons[2].hidden=!supported;
    buttons[2].setAttribute("aria-pressed",String(inSpace));
    const active=!inSpace && (diagram || !entry.scene);
    document.querySelector(".stage").classList.toggle("timed-diagram",!!entry.timed && active);
    buttons[0].setAttribute("aria-pressed",String(active));
    buttons[1].setAttribute("aria-pressed",String(!active && !inSpace));
    return active;
  }
  toggle.onclick=event=>{
    const button=event.target.closest("button");
    if(!button)return;
    inSpace=button===buttons[2];
    if(!inSpace)diagram=button===buttons[0];
    sync(ids.get(selected));
    resize();
  };
  for(const e of equations){
    if(!e.scene)continue;
    const graph=e.draw;
    e.draw=(c,w,h,t,p)=>{
      if(diagram)draw(c,w,h,e,p,t);
      else graph(c,w,h,t,p);
    };
  }
  window.updateDiagramChoice=sync;
})();

