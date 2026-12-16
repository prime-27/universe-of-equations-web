function createSceneRenderer(view){
  const pen=view.getContext("2d");
  const tau=2*Math.PI;
  const mint="#75e1d3", gold="#ffbd70", blue="#85aaff", white="#fff";
  let yaw,pitch,zoom,clock,params,experiment;
  function sphere(center,radius,color){
    const [cx,cy]=project(...center);
    const r=Math.max(1,radius*80*zoom);
    const grad=pen.createRadialGradient(cx-r*.32,cy-r*.35,0,cx,cy,r);
    grad.addColorStop(0,"#fff6e3");
    grad.addColorStop(.4,color);
    grad.addColorStop(1,"#100e1d");
    pen.fillStyle=grad;
    pen.beginPath();
    pen.arc(cx,cy,r,0,tau);
    pen.fill();
  }
  function project(x,y,z){
    const along=x*Math.sin(yaw)+y*Math.cos(yaw);
    const depth=along*Math.cos(pitch)+z*Math.sin(pitch);
    const scale=80*zoom/(1-depth/32);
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
  function draw(frame){
    ({yaw,pitch,zoom,clock,params,experiment}=frame);
    if(experiment===12)zoom*=.44;
    if(experiment===9||experiment===10||experiment===11)zoom*=.7;
    if(experiment===2 && params[1]>2.5)zoom*=2.5/params[1];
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
      if(Number.isFinite(k))E=k;
      curve(150,t=>orbit(t*tau),mint,2);
      line([[0,0,0],orbit(E)],blue);
      sphere([0,0,0],Math.min(.22,.25*b*(1-a)),gold);
      sphere(orbit(E),Math.min(.13,.18*b*(1-a)),blue);
    } else if(experiment===3){
      for(const xyz of cloud)point(xyz.map(n=>n*a),1.8,"#76dafa77");
      if(b)for(let j=0;j<8;j++){
        const angle=j*Math.PI/8;
        curve(72,t=>[b*Math.cos(t*tau),b*Math.sin(t*tau)*Math.cos(angle),b*Math.sin(t*tau)*Math.sin(angle)],gold+"99",1.5);
      }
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
      if(b)point([b,0,0],6,white);
      if(a)for(let r=.6;r<=3.6;r+=.6){
        curve(90,t=>[r*Math.cos(t*tau),r*Math.sin(t*tau),0],blue,Math.min(5,Math.abs(a)/r*2));
        for(let j=0;j<6;j++){
          const t=j*tau/6;
          const s=Math.sign(a)*.38;
          arrow(r*Math.cos(t),r*Math.sin(t),0,-s*Math.sin(t),s*Math.cos(t),mint);
        }
      }
    } else if(experiment===8){
      // Parallel incident rays with the weak-field bend 4GM/(bc²).
      const impact=a/30;
      const tangent=Math.tan(4/a);
      const ray=(s,angle)=>{
        const deflection=tangent*.5*(s+Math.hypot(s,impact));
        const distance=impact-deflection;
        return [s,Math.cos(angle)*distance,Math.sin(angle)*distance];
      };
      for(let j=0;j<8;j++){
        const angle=tau*j/8;
        const color=j===2?gold:mint+"a0";
        curve(100,t=>ray(9*t-4.5,angle),color,j===2?4:1.9);
        point(ray(9*((clock*.23)%1)-4.5,angle),j===2?6:3,color);
      }
      pen.setLineDash([8,8]);
      line([[-4.5,0,impact],[4.5,0,impact]],blue,2);
      line([[0,0,0],[0,0,impact]],gold,2);
      pen.setLineDash([]);
      sphere([0,0,0],.21,gold);
    } else if(experiment>=9 && experiment<=12){
      const r=a;
      const ring=(z,radius,theta)=>[radius*Math.cos(theta),radius*Math.sin(theta),z];
      function surface(t,angle){
        if(experiment===9){
          const phi=Math.PI*(t-.5);
          return ring(r*Math.sin(phi),r*Math.cos(phi),angle);
        }
        if(experiment===12)return ring(r*Math.sin(t*tau),5+r*Math.cos(t*tau),angle);
        return ring(b*(t-.5),experiment===10?r:r*(1-t),angle);
      }
      for(let i=0;i<=24;i++){
        curve(96,t=>surface(i/24,t*tau),i===12?gold:mint+"9c",i===12?3:1.5);
        curve(64,t=>surface(t,i/24*tau),blue+"99",1.5);
      }
      if(experiment===10||experiment===11){
        for(let i=0;i<24;i++){
          line([[0,0,-b/2],surface(0,i/24*tau)],blue+"77");
          if(experiment===10)line([[0,0,b/2],surface(1,i/24*tau)],blue+"77");
        }
        line([[0,0,-b/2],[0,0,b/2]],gold,3);
      }
      const center=experiment===12?5:0;
      const height=experiment===11?-b/2:0;
      line([[center,0,height],[center+r,0,height]],gold,4);
      point([center+r,0,height],5,gold);
    } else if(experiment===13){
      // Angular positions on the sky are shown on a plane behind the lens.
      const radius=Math.sqrt(a);
      for(let i=0;i<16;i++){
        const az=tau*i/16;
        const midpoint=[radius*Math.cos(az),radius*Math.sin(az),0];
        line([[0,0,3],midpoint,[0,0,-3]],mint+"88",1.5);
      }
      curve(128,t=>[radius*Math.cos(t*tau),radius*Math.sin(t*tau),0],gold,4);
      sphere([0,0,0],.24,blue);
      point([0,0,3],8,gold);
      point([0,0,-3],8,white);
    } else if(experiment===14){
      sphere([0,0,0],a,"#696079");
      for(let i=0;i<9;i++){
        const tilt=i*Math.PI/9;
        curve(100,t=>[b*Math.cos(t*tau),b*Math.sin(t*tau)*Math.cos(tilt),b*Math.sin(t*tau)*Math.sin(tilt)],i===0?gold:blue+"77",i===0?3:1);
      }
      point([b*Math.cos(clock),b*Math.sin(clock),0],5,gold);
    } else if(experiment===15){
      const origin=[0,0,0];
      const end=[2*Math.cos(a),2*Math.sin(a),0];
      const result=[0,0,4*Math.sin(a)];
      line([origin,[2,0,0],[2+end[0],end[1],0],end,origin],blue,2);
      line([origin,[2,0,0]],gold,4);
      line([origin,end],mint,4);
      line([origin,result],"#ff94b6",4);
      point(result,6,"#ff94b6");
      point(end,6,mint);
    } else if(experiment===16){
      const base=Array.from({length:a},(_,i)=>[2.6*Math.cos(tau*i/a),2.6*Math.sin(tau*i/a),-1.3]);
      base.forEach((v,i)=>{
        line([v,base[(i+1)%a]],blue,3);
        line([v,[0,0,2.2]],mint,2.6);
        point(v,5,gold);
      });
      point([0,0,2.2],6,gold);
    } else if(experiment===17){
      const normalizer=Math.max(1,Math.abs(a)/3);
      const start=[0,0,0];
      const v=[a/normalizer,1/normalizer,0];
      const u=[1/normalizer,2/normalizer,0];
      line([start,v,[v[0]+u[0],v[1]+u[1],0],u,start],mint,3);
      line([start,[0,0,(2*a-1)/3]],gold,4);
      point([0,0,(2*a-1)/3],5,gold);
    } else if(experiment===18){
      for(let j=-3;j<=3;j++){
        const y=j*.75;
        for(let i=-3;i<=3;i++){
          const x=i*.75;
          if(i||j)line([[x,y,0],[x,y,-a/(1+x*x+y*y)]],blue+"77");
        }
      }
      for(let i=-20;i<=20;i++){
        const cross=(x,y)=>[x,y,-a/Math.sqrt(1+x*x+y*y)];
        curve(80,t=>cross(i*.19,7.6*t-3.8),mint+"ac",1.5);
        curve(80,t=>cross(7.6*t-3.8,i*.19),blue+"aa",1.4);
      }
      sphere([0,0,0],.28,gold);
    } else if(experiment===19){
      // Two perpendicular projections of a trajectory, scaled equally.
      const flight=2*a*Math.sin(b)/k;
      const range=a*Math.cos(b)*flight;
      const peak=k*flight**2/8;
      const unit=Math.min(7/range,4.6/peak);
      const position=t=>[(t-.5)*range*unit,0,-2.25+4*t*(1-t)*peak*unit];
      const pos=position((clock/flight)%1);
      curve(120,position,mint,3);
      line([pos,[pos[0],0,-2.25]],blue,2);
      sphere(pos,.14,gold);
    } else if(experiment===20){
      const length=a*.9;
      const angle=k*Math.cos(clock*Math.sqrt(b/a));
      const bob=t=>[length*Math.sin(t),0,2.25-length*Math.cos(t)];
      curve(100,t=>bob(k*(2*t-1)),blue,2);
      line([[0,0,2.25],bob(angle)],mint,3);
      sphere(bob(angle),.23,gold);
    } else if(experiment===21){
      const points=[[-a/2,-b/2,0],[a/2,-b/2,0],[-a/2,b/2,0]];
      for(let i=0;i<3;i++){
        const start=points[i], end=points[(i+1)%3];
        const color=[blue,gold,mint][i];
        const dx=end[0]-start[0],dy=end[1]-start[1];
        const move=p=>[p[0]+dy,p[1]-dx,0];
        line([start,end,move(end),move(start),start],color,3);
        for(let j=1;j<10;j++){
          const p=[start[0]+dx*j/10,start[1]+dy*j/10,0];
          line([p,move(p)],color+"55");
        }
      }
    } else if(experiment===22){
      const fn=x=>a*x*x+b*x+k;
      const scale=2.7/Math.max(1,Math.abs(fn(-3)),Math.abs(fn(3)),Math.abs(k));
      for(let i=-12;i<=12;i++)curve(80,t=>[6*t-3,i/5,fn(6*t-3)*scale],i===0?gold:mint+"88",i===0?4:1.5);
      for(let i=-15;i<=15;i++)line([[i/5,-2.4,fn(i/5)*scale],[i/5,2.4,fn(i/5)*scale]],blue+"99");
    } else if(experiment===23){
      for(let i=-15;i<=15;i++){
        curve(100,t=>[8*t-4,i/5,a*Math.sin(tau*((8*t-4)/b-k*clock))],i===0?gold:mint+"77",i===0?4:1.5);
      }
    } else if(experiment===24){
      const n=Math.ceil(a/2);
      const component=(j,t)=>4*b*Math.sin((2*j+1)*(tau*t*k-clock))/(Math.PI*(2*j+1));
      for(let j=0;j<n;j++)curve(280,t=>[7*t-3.5,3-j*5/n,component(j,t)],blue+"aa",1.8);
      curve(320,t=>{
        let total=0;
        for(let j=0;j<n;j++)total+=component(j,t);
        return [7*t-3.5,-2.6,total];
      },gold,3);
    } else if(experiment===25){
      for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)for(let l=-3;l<=3;l++){
        const d=Math.hypot(i,j,l);
        if(!d || d>3.2)continue;
        const v=[i,j,l];
        line([v,v.map(n=>n*(1+.6/d**2))],blue+"99",1.5);
      }
      sphere([0,0,0],.25,gold);
      sphere([a*.7,0,0],.1,mint);
    } else if(experiment===26){
      // The descent example uses f(x) = x². Extrude it along y.
      const surface=(x,y)=>[x-1,y,x*x/4-2];
      for(let j=-10;j<=10;j++){
        curve(64,t=>surface(7*t-3,j*.28),blue+"99",1.5);
      }
      for(let j=-12;j<=16;j++)line([surface(j/4,-2.8),surface(j/4,2.8)],mint+"88");
      for(let i=0;i<=a;i++){
        const x=4*.6**i;
        if(i)line([surface(x/.6,0),surface(x,0)],gold,3);
        sphere(surface(x,0),i===a ? .14 : .06,gold);
      }
    } else if(experiment===27){
      for(let j=0;j<16;j++){
        const angle=j*Math.PI/16;
        curve(64,t=>[a*Math.cos(t*tau),a*Math.sin(t*tau)*Math.sin(angle),a*Math.sin(t*tau)*Math.cos(angle)],mint+"aa",1.5);
      }
      for(let i=0;i<180;i++){
        const height=2*(i+.5)/180-1;
        const r=Math.sqrt(1-height*height);
        const radius=Math.cbrt(((i*73)%180+.5)/180);
        point([r*radius*Math.cos(i*2.4),r*radius*Math.sin(i*2.4),radius*height],2.8,radius<=a?gold:blue);
      }
    } else if(experiment===28){
      const fields=x=>[x,Math.sin(x*2-a),Math.sin(x*2-a)];
      for(let i=-20;i<=20;i++){
        const [x,y,z]=fields(i/5);
        line([[x,0,0],[x,0,z]],mint,2);
        line([[x,0,0],[x,-y,0]],gold,2);
      }
      line([[-4,0,0],[4,0,0]],blue,2);
    } else if(experiment===29){
      const wave=t=>{
        const amplitude=Math.sqrt(2/b)*Math.sin(a*Math.PI*t);
        return [7*t-3.5,amplitude*Math.sin(k+clock),amplitude*Math.cos(k+clock)];
      };
      line([[-3.5,0,0],[3.5,0,0]],blue,2);
      curve(160,wave,mint,3);
      for(let i=0;i<=80;i++){
        const pos=wave(i/80);
        line([[pos[0],0,0],pos],blue+"77");
      }
      curve(160,t=>[7*t-3.5,2,-2+2/b*Math.sin(a*Math.PI*t)**2],gold,3);
    } else if(experiment===6){
      for(let j=-3;j<=3;j++)curve(72,t=>[j,b*Math.cos(t*tau),b*Math.sin(t*tau)],blue+"77");
      for(let j=0;j<160;j++){
        const r=Math.sqrt(j/160), angle=j*2.4;
        const speed=a*(1-r*r);
        const x=(j*1.618+clock*speed)%6-3;
        const y=r*b*Math.cos(angle),z=r*b*Math.sin(angle);
        line([[x,y,z],[x+.12*speed,y,z]],mint,3);
        point([x,y,z],2,gold);
      }
      if(Number.isFinite(k))sphere([0,b*k,0],.1,gold);
    }
  }

  return draw;
}
