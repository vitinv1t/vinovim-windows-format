"use client";
import {useEffect,useRef,useState,type ReactNode} from "react";
import {motion,useReducedMotion} from "framer-motion";
import {useIdioma} from "./Idioma";
import "./vinovim.css";

export function GooeyNav({items,active,label}:{items:{id:string;label:string;href:string}[];active:string;label:string}){
 const reduce=useReducedMotion();
 return <nav className="gooey-nav gooey-nav--framed" aria-label={label}>
 <ul className="gooey-nav__list">{items.map(item=><li key={item.id} className="gooey-nav__item">
 <a href={item.href} aria-current={active===item.id?"location":undefined} className="gooey-nav__link">
 {active===item.id&&<motion.span aria-hidden layoutId="vinovim-pill" className="v-pill" transition={{duration:reduce?0:.24,ease:[.22,1,.36,1]}}/>}
 <span>{item.label}</span></a></li>)}</ul></nav>
}
export function BarTheme(){
 const [light,set]=useState(false);
 const {idioma}=useIdioma();
 useEffect(()=>{try{set(localStorage.getItem("vinovim-nav")==="light")}catch{}},[]);
 const label=idioma==="en"?"Light navigation":idioma==="es"?"Barra clara":"Barra clara";
 return <button className="v-theme" title={label} aria-label={label} aria-pressed={light} onClick={()=>{
 set(!light);try{localStorage.setItem("vinovim-nav",light?"dark":"light")}catch{}
 }}><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden>
 {light?<path d="M20.7 14A9 9 0 0 1 10 3.3 9 9 0 1 0 20.7 14Z"/>:<><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></>}</svg></button>
}

export function SpecularButton({children,onClick}:{children:ReactNode;onClick:()=>void}){
 return <button type="button" className="v-spec" onClick={onClick} onPointerMove={e=>{
 const b=e.currentTarget,r=b.getBoundingClientRect();
 b.style.setProperty("--sx",e.clientX-r.left+"px");b.style.setProperty("--sy",e.clientY-r.top+"px")
 }}>{children}</button>
}

const folds=[
 ["M4 12 Q2 11 4 10.4 L26 3.8 Q29 3 28 6 L21 28 Q20.4 30 19.3 28 L14 18 Q13.8 17.5 13.2 17.2 Z","M4 11 Q2 10 4 10 L28 9 Q30 9 28 11 L9 23 Q7 24 8 22 L12 16 Q12.5 15 11 14.5 Z","M4 9 Q2 7 5 7.4 L29 11 Q31 11.4 29 13 L9 27 Q7 28 8 26 L11 16 Q11.2 15.4 10.5 15 Z"],
 ["M14 18 L27.5 4.5","M12 15 L28 10","M11 15.5 L29 12"],
 ["M14 18 L14 18 L14 18","M12 15 L9 22 L15 18","M11 15.5 L16 22 L17 14.5"]];
export function FoldSend({onSend,label,disabled}:{onSend:()=>void|Promise<void>;label:string;disabled:boolean}){
 const reduce=useReducedMotion(),{idioma}=useIdioma();
 const [stage,set]=useState("ready"),timer=useRef<number>(0),version=useRef(0);
 useEffect(()=>()=>{version.current++;clearTimeout(timer.current)},[]);
 const pending=["fold","wait","fly"].includes(stage),done=stage==="done",failed=stage==="error";
 const words=idioma==="en"?["Sending","Sent","Retry"]:idioma==="es"?["Enviando","Enviado","Reintentar"]:["A enviar","Enviado","Repetir"];
 const text=pending?words[0]:done?words[1]:failed?words[2]:label;
 async function send(){
  if(disabled||pending||done)return;
  const token=++version.current;
  const delay=(ms:number)=>new Promise<void>(resolve=>{timer.current=window.setTimeout(resolve,ms)});
  set("fold");
  try{
   const action=Promise.resolve(onSend()).then(()=>true,()=>false);
   if(!reduce)await delay(480);
   if(token!==version.current)return;
   set("wait");
   if(!await action)throw Error();
   if(token!==version.current)return;
   if(!reduce){set("fly");await delay(570)}
   if(token!==version.current)return;
   set("done");await delay(1700);
   if(token===version.current)set("ready");
  }catch{if(token===version.current)set("error")}
 }
 return <motion.button type="button" className="fold-send" data-state={stage} aria-label={text} aria-busy={pending} disabled={disabled||pending||done} onClick={send} whileTap={reduce?{}:{scale:.965}}>
 <motion.span className="fold-send__surface" initial={false} animate={{width:pending?48:"100%"}} transition={{duration:reduce?0:.28}}/>
 <motion.svg viewBox="0 0 32 32" width="21" height="21" stroke={failed?"#f29b91":done?"#8cd8b6":"currentColor"} strokeWidth="2.15" strokeLinecap="round" strokeLinejoin="round" fill="none" aria-hidden
 animate={stage==="fly"?{x:[0,-6,16,48,88],y:[0,2,-5,-34,-86],rotate:[0,6,-6,-23,-43],opacity:[1,1,1,.92,0]}:stage==="fold"&&!reduce?{scale:[1,.86,1],rotate:[0,-16,0],rotateX:[0,58,-10,0]}:{scale:1,x:0,y:0,opacity:1,rotate:0,rotateX:0}} transition={{duration:reduce?0:stage==="fly"?.57:stage==="fold"?.48:.12}}>
 {done||failed?<path d={done?"M5.5 16 L12.5 23 L26.5 9":"M5 11 A12 12 0 1 1 5 21 M5 4 V12 H13"}/>:folds.map((paths,i)=><motion.path key={i} initial={false} fill="currentColor" fillOpacity={i===2?.29:0} animate={{d:stage==="fold"&&!reduce?paths:pending?paths[2]:paths[0],opacity:i===2&&!pending?0:1}} transition={{duration:stage==="fold"&&!reduce?.48:0}}/>)}
 </motion.svg><span role="status">{pending?"":text}</span></motion.button>
}

export function PulseHeart({liked,count,label,onChange}:{liked:boolean;count:number;label:string;onChange:()=>void}){
 const reduce=useReducedMotion();
 return <motion.button type="button" aria-pressed={liked} aria-label={label} title={label} className="pulse-heart" onClick={onChange} whileTap={reduce?{}:{scale:.97}}>
 <motion.svg key={String(liked)} viewBox="0 0 24 24" width="23" height="23" fill={liked?"currentColor":"none"} stroke="currentColor" strokeWidth="1.6" initial={{scale:1}} animate={{scale:reduce?1:[1,.3,1.17,1]}} transition={{duration:.56,times:[0,.4,.72,1]}} aria-hidden><path d="M12 21C9 18 2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-7 10-10 13Z"/></motion.svg>
 <motion.span key={count} initial={reduce?false:{y:12,opacity:0}} animate={{y:0,opacity:1}} transition={{duration:.35}}>{count}</motion.span></motion.button>
}

const fragment=`#version 300 es
precision highp float;
uniform float time,resolution;
uniform vec2 cursor;
uniform vec3 tint,light;
out vec4 color;
float grain(vec2 p){
 vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
 q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(grain(i),grain(i+vec2(1,0)),f.x),mix(grain(i+vec2(0,1)),grain(i+1.),f.x),f.y)-.5;
}
float haze(vec2 p){
 mat2 m=mat2(1.69,1.27,-1.27,1.69);
 return noise(p)+.48*noise(m*p)+.24*noise(m*m*p)+.12*noise(m*m*m*p);
}
void main(){
 float t=time;
 vec2 p=(gl_FragCoord.xy/resolution*2.-1.)/(.84+.006*sin(t*2.));
 float phase=5.1*p.x-3.2*t+.34*sin(p.x*2.4+t*1.6)-cursor.x*.7;
 float swell=.5+.5*sin(2.2*t);
 p/=vec2(1.032,.941);p.y-=(.03+.019*swell)*sin(phase);
 float d=length(p)-1.,aa=max(1./resolution,.5*fwidth(d));
 float coverage=1.-smoothstep(-aa,aa,d);
 if(coverage<=0.){color=vec4(0.);return;}
 vec3 mist=mix(light,vec3(1.),.65),deep=tint*vec3(.17,.14,.28);
 float z=sqrt(max(0.,1.-dot(p,p))),arc=1.-z;
 vec2 q=(p-cursor*vec2(.12,.16)*z)*(1.+.8*arc);
 float angle=(.18+.24*sin(.82*t)+.56*z)*.37;
 q=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*q;
 float band=(.23+.094*swell)*sin(phase+2.1*arc);
 q.y-=.54*arc+.46*band;
 vec2 drift=vec2(haze(q*1.45-vec2(t*.42,.7)),haze(q*1.15+vec2(2.,t*.36)));
 vec2 flow=q+.62*drift;
 float vapor=haze(flow*1.7-vec2(.31*t,0.)),wisps=haze(flow*vec2(2.6,6.4)+vapor*.78-t*.16);
 float h=q.y-.54*band+(.44*drift.y+.36*vapor+.092*wisps)*.7;
 float shade=.26*vapor+.35*drift.x-.18*drift.y,offset=p.x+.27+shade,beam=exp(-1.85*offset*offset);
 float cloud=h+.072*wisps+.10*drift.y,height=p.y+.61*drift.y+.15*vapor;
 vec3 sky=mix(mix(tint,light,.49+.41*beam),tint*.54,smoothstep(.06,1.57,height));
 sky=mix(sky,mist,(.14+.69*beam)*smoothstep(-.41,.16,h)*(1.-smoothstep(.12,.68,cloud)));
 float wake=p.y+.25-.23*sin(phase+.84+2.3*arc)+.26*vapor;
 float fold=mix(h+.34+.37*drift.x-.14*flow.x,wake,.55);
 float front=smoothstep(-.32,.13,fold);
 vec3 base=mix(deep,tint*.94,smoothstep(-.95,0.,h-shade));
 base=mix(base,light,.52*front*smoothstep(-.45,.21,h+shade+.16));
 vec3 col=mix(base,sky,smoothstep(-.15,.34,cloud));
 col=mix(col,deep,.44*(1.-front));
 col=mix(col,light,(1.-smoothstep(0.,.21,abs(fold+.07*vapor)))*(.035+.20*beam));
 float key=dot(vec3(p,z),normalize(vec3(-.5,.58,.64)+vec3(cursor*.14,0.)));
 float fill=smoothstep(-.12,.98,dot(p,vec2(.76,-.65)));
 col*=.23+.85*smoothstep(-.18,.88,key+.1*shade);
 col=mix(col,mist,.18*smoothstep(.62,1.,key+.11*shade));
 col+=tint*fill*(.17+.65*arc);
 col=mix(col,light,arc*arc*(.2+.46*fill+.52*smoothstep(-.31,.65,key)));
 col+=(grain(gl_FragCoord.xy)-.5)*.068;
 color=vec4(clamp(col,0.,1.)*coverage,coverage);
}`;
export function SignalOrb(){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const el=ref.current!,gl=el.getContext("webgl2",{antialias:false,depth:false});
  if(!gl)return;
  const program=gl.createProgram();if(!program)return;
  function attach(type:number,source:string){
   const shader=gl!.createShader(type);if(!shader)return;
   gl!.shaderSource(shader,source);gl!.compileShader(shader);gl!.attachShader(program!,shader);gl!.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER,`#version 300 es
  void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`);
  attach(gl.FRAGMENT_SHADER,fragment);gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return}
  gl.useProgram(program);
  const u=(n:string)=>gl.getUniformLocation(program,n),time=u("time"),cursor=u("cursor");
  gl.uniform3f(u("tint"),40/255,82/255,245/255);gl.uniform3f(u("light"),126/255,201/255,1);
  gl.uniform1f(u("resolution"),el.width);
  let frame=0,x=0,y=0,px=0,py=0,visible=false;
  const reduce=matchMedia("(prefers-reduced-motion: reduce)");
  const paint=(now:number)=>{
   px+=(x-px)*.1;py+=(y-py)*.1;
   gl.uniform1f(time,reduce.matches?0:now*.00082);gl.uniform2f(cursor,px,py);
   gl.drawArrays(gl.TRIANGLES,0,3);el.dataset.ready="";
   if(visible&&!reduce.matches)frame=requestAnimationFrame(paint);
  };
  const sync=()=>{cancelAnimationFrame(frame);if(visible)frame=requestAnimationFrame(paint)};
  const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()});
  const move=(e:PointerEvent)=>{const r=el.getBoundingClientRect();x=(e.clientX-r.left)*2/r.width-1;y=1-(e.clientY-r.top)*2/r.height};
  const leave=()=>{x=y=0};
  observer.observe(el);reduce.addEventListener("change",sync);el.addEventListener("pointermove",move);el.addEventListener("pointerleave",leave);
  return ()=>{observer.disconnect();cancelAnimationFrame(frame);reduce.removeEventListener("change",sync);el.removeEventListener("pointermove",move);el.removeEventListener("pointerleave",leave);gl.deleteProgram(program)};
 },[]);
 return <canvas aria-hidden className="signal-orb" width={408} height={408} ref={ref}/>;
}
