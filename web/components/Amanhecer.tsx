"use client";
import {useEffect,useRef} from "react";
import {useT} from "./Idioma";
import "./amanhecer.css";

const keyboard=[
 "esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 del",
 "º 1 2 3 4 5 6 7 8 9 0 ' « backspace",
 "tab Q W E R T Y U I O P + ´ ~",
 "caps A S D F G H J K L Ç ª enter",
 "shift < Z X C V B N M , . - shift",
 "ctrl fn win alt space altgr ctrl home end"
];
function Notebook(){
 const t=useT();
 return <div aria-hidden className="vv-device">
  <div className="vv-base">
    <div className="vv-keys">{keyboard.map(row=><div key={row}>{row.split(" ").map((k,i)=><i key={i} style={{flex:k==="space"?6:k.length>3?1.9:k.length>2?1.35:1}}>{k==="space"?"":k}</i>)}</div>)}</div>
    <div className="vv-pad"/>
  </div>
  <div className="vv-lid">
    <div className="vv-display">
      <svg viewBox="0 0 960 600" preserveAspectRatio="xMidYMid slice">
       <defs>
        <linearGradient id="vv-silk" x1="0" x2=".95" y1=".1" y2=".6">
         <stop stopColor="#051021"/><stop offset=".22" stopColor="#214b86"/><stop offset=".42" stopColor="#a1d6ff"/><stop offset=".49" stopColor="#508cef"/><stop offset=".65" stopColor="#184490"/><stop offset=".9" stopColor="#0d1932"/><stop offset="1" stopColor="#030714"/>
        </linearGradient>
        <linearGradient id="vv-glass" x2=".25" y2="1"><stop stopColor="#000" stopOpacity=".84"/><stop offset=".56" stopColor="#112347" stopOpacity="0"/><stop offset="1" stopColor="#050815" stopOpacity=".7"/></linearGradient>
       </defs>
       <rect width="960" height="600" fill="#060b17"/>
       {Array.from({length:15},(_,i)=><path key={i} d="M-180 620 C 170 660 170 -35 517 146 S 648 615 1170 5 L1200 850H-180Z" fill="url(#vv-silk)" stroke="#d4edff" strokeOpacity=".22" transform={`translate(${i*16-68} ${i*21-142}) rotate(${i*2-17} 520 310)`}/>)}
       <rect width="960" height="600" fill="url(#vv-glass)"/>
      </svg>
      <div className="vv-search"><strong>Vinovim Windows</strong><span>{t("Reinstalar o Windows")}</span></div>
    </div>
  </div>
 </div>
}

export function Amanhecer(){
 const t=useT(),root=useRef<HTMLElement>(null);
 useEffect(()=>{
  const el=root.current!,stage=el.querySelector<HTMLElement>(".dawn-stage")!;
  const intro=el.querySelector<HTMLElement>(".dawn-copy")!,end=el.querySelector<HTMLElement>(".dawn-result")!;
  const device=el.querySelector<HTMLElement>(".vv-device")!;
  const reduce=matchMedia("(prefers-reduced-motion: reduce)");
  let raf=0,last=-1,zoom=1,span=1;
  function paint(){
   raf=0;
   const p=reduce.matches?0:Math.min(1,Math.max(0,-el.getBoundingClientRect().top/span));
   if(p===last)return;
   last=p;
   const ease=(a:number,b:number)=>{
    const x=Math.min(1,Math.max(0,(p-a)/(b-a)));return x*x*(3-2*x);
   };
   const move=ease(0,.42),dive=ease(.6,.95);
   const set=(key:string,n:number,unit="")=>stage.style.setProperty("--"+key,n+unit);
   set("away",1-move);set("tilt",1-ease(.03,.38));set("intro",1-ease(0,.21));
   set("scale",Math.pow(1.16,move*(1-dive))*Math.pow(zoom,dive));
   set("query",ease(.29,.4)*(1-ease(.61,.76)));
   set("type",Math.round(ease(.4,.6)*20)*5,"%");
   set("finish",ease(.79,.95));
   intro.inert=p>.18;end.inert=p<.88;
  }
  function scroll(){if(!raf)raf=requestAnimationFrame(paint)}
  function measure(){
    span=Math.max(1,el.offsetHeight-stage.clientHeight);
    zoom=Math.max(stage.clientWidth/device.offsetWidth,stage.clientHeight/device.offsetHeight)*1.13;
    last=-1;scroll();
  }
  const obs=new ResizeObserver(measure);obs.observe(stage);obs.observe(device);
  reduce.addEventListener("change",measure);window.addEventListener("scroll",scroll,{passive:true});measure();
  return ()=>{obs.disconnect();reduce.removeEventListener("change",measure);window.removeEventListener("scroll",scroll);cancelAnimationFrame(raf)};
 },[]);
 return <section id="inicio" ref={root} className="dawn">
   <div className="dawn-stage">
    <Notebook/>
    <div className="dawn-copy">
     <small>Vinovim Windows Format</small>
     <h1>{t("Formate o Windows")}<br/><em>{t("sem pen-drive.")}</em></h1>
     <p>Windows 10 &amp; 11 <span>·</span> x64 / ARM64</p>
     <div className="vv-actions"><a href="#experimente">{t("Experimente a app")}</a><a href="#como-funciona">{t("Como funciona")}</a></div>
    </div>
    <div className="dawn-result" inert>
     <small>Vinovim Windows Format</small><h2>{t("Teste a app aqui mesmo.")}</h2>
     <a href="#experimente">{t("Experimente a app")}</a>
    </div>
   </div>
 </section>;
}
