"use client";
import {useEffect,useRef} from "react";
import {Logo} from "./Icon";

export function Cascade(){
 const field=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const el=field.current!;
  const media=matchMedia("(prefers-reduced-motion: reduce)");
  const bodies=Array.from(el.children,(node,i)=>({node:node as HTMLElement,i,x:0,y:0,vx:0,vy:0,angle:0,spin:0}));
  let w=0,h=0,d=0,frame=0,last=0,until=0,visible=false;
  let previous:{x:number;y:number}|null=null;
  function paint(){
   for(const b of bodies){
    b.node.style.transform="translate3d("+(b.x-d*.59)+"px,"+(b.y-d*.59)+"px,0) rotate("+b.angle+"rad)";
   }
  }
  function step(){
   for(const a of bodies){
    if(a.node.hidden)continue;
    a.vy+=d*.004;
    a.x+=a.vx;a.y+=a.vy;a.angle+=a.spin;a.spin*=.985;a.vx*=.996;
   }
   for(let pass=0;pass<5;pass++){
    for(let i=0;i<bodies.length;i++){
     const a=bodies[i];if(a.node.hidden)continue;
     for(let j=0;j<i;j++){
      const b=bodies[j],x=a.x-b.x,y=a.y-b.y;
      if(Math.abs(x)>=d||Math.abs(y)>=d)continue;
      const r=Math.sqrt(x*x+y*y)||.001;
      if(r>=d)continue;
      const nx=x/r,ny=y/r,overlap=(d-r)*.5;
      a.x+=nx*overlap;a.y+=ny*overlap;b.x-=nx*overlap;b.y-=ny*overlap;
      const force=Math.min(0,(a.vx-b.vx)*nx+(a.vy-b.vy)*ny)*.62;
      a.vx-=force*nx;a.vy-=force*ny;b.vx+=force*nx;b.vy+=force*ny;
      a.spin+=force*nx*.16/d;b.spin-=force*nx*.16/d;
     }
     if(a.y>h-d/2){a.y=h-d/2;a.vy=-Math.abs(a.vy)*.28;a.vx*=.85;a.spin*=.8}
     if(a.x<d/2||a.x>w-d/2){a.x=Math.max(d/2,Math.min(w-d/2,a.x));a.vx*=-.4}
    }
   }
  }
  function tick(now:number){
   frame=0;
   if(!visible||media.matches)return;
   if(!last)last=now-16;
   last=Math.max(last,now-48);
   while(last+10<=now){step();last+=10}
   paint();
   if(now<until)frame=requestAnimationFrame(tick);
  }
  function wake(){
   until=performance.now()+3600;
   if(visible&&!frame&&!media.matches){last=0;frame=requestAnimationFrame(tick)}
  }
  function reset(){
   w=el.clientWidth;h=el.clientHeight;
   if(!w||!h)return;
   const cols=w<640?10:19;
   d=w/(cols+.15);
   const count=cols*4-2;
   bodies.forEach((b,i)=>{
    const row=Math.floor(i/cols);
    b.node.hidden=i>=count;
    b.node.style.width=d*1.18+"px";
    b.x=(i%cols+.56)*d;
    b.y=media.matches?h-d*(.54+row):-(.6+row*1.36+(i*79%17)/30)*d;
    b.vx=Math.sin(i*4)*d*.009;b.vy=0;b.angle=Math.sin(i*34)*.5;b.spin=.017*Math.cos(i);
    if(i>=count)b.y=-100000-i*1000;
   });
   paint();wake()
  }
  function point(e:PointerEvent){
   const box=el.getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top;
   const start=previous??{x,y},dx=x-start.x,dy=y-start.y;
   for(const b of bodies){
    const t=Math.max(0,Math.min(1,((b.x-start.x)*dx+(b.y-start.y)*dy)/(dx*dx+dy*dy||1)));
    const dist=Math.hypot(b.x-start.x-t*dx,b.y-start.y-t*dy);
    if(dist>d*.96)continue;
    b.node.getAnimations().forEach(a=>a.cancel());
    b.node.animate([{opacity:1,filter:"none"},{opacity:1,filter:"none",offset:.62},{opacity:.19,filter:"grayscale(1)"}],media.matches?350:2350);
    if(!media.matches&&(e.buttons||e.type==="pointerdown")){
     b.vy=-d*.125;b.vx=Math.max(-d*.11,Math.min(d*.11,dx*.14));b.spin=b.vx/d;
     wake()
    }
   }
   previous={x,y}
  }
  const leave=()=>{previous=null};
  const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)wake();else leave()});
  const ro=new ResizeObserver(reset);
  ro.observe(el);io.observe(el);media.addEventListener("change",reset);
  el.addEventListener("pointermove",point);el.addEventListener("pointerdown",point);el.addEventListener("pointerleave",leave);
  return ()=>{io.disconnect();ro.disconnect();cancelAnimationFrame(frame);media.removeEventListener("change",reset);
   el.removeEventListener("pointermove",point);el.removeEventListener("pointerdown",point);el.removeEventListener("pointerleave",leave)}
 },[]);
 return <div ref={field} className="vv-pile" aria-hidden>{Array.from({length:74},(_,i)=><div key={i}><Logo tamanho={88}/></div>)}</div>
}
