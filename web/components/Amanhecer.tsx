"use client";
import {useEffect,useRef} from "react";
import {useT} from "./Idioma";
import "./amanhecer.css";
import "./sequence.css";

function Wordmark(){
 return <svg className="seq-word" viewBox="0 0 1240 128" fill="currentColor" role="img" aria-label="Vinovim">
 <path d="M0 4H68L101 87 134 4H200L141 124H60Z M202 4H260V124H202Z M268 4H334L406 70V4H462V124H398L324 58V124H268Z"/>
 <path fillRule="evenodd" d="M572 0Q678 0 678 64T572 128Q466 128 466 64T572 0M572 36Q528 36 528 64T572 92Q616 92 616 64T572 36"/>
 <path d="M674 4H742L775 87 808 4H874L815 124H734Z M876 4H934V124H876Z M942 4H1035L1091 77 1147 4H1240V124H1182V49L1124 124H1058L1000 49V124H942Z"/>
 </svg>
}

function Disc(){
 return <div className="seq-art" aria-hidden>
  <div className="seq-sheet"><div className="seq-disc"><span>VINOVIM &nbsp; / &nbsp; ISO</span></div></div>
  <div className="seq-stub"><b>64</b><span>Windows Format<br/>x64 &amp; ARM64</span></div>
  <div className="seq-tape">VINOVIM &nbsp; WINDOWS &nbsp; 11</div>
 </div>
}

export function Amanhecer(){
 const t=useT(),hero=useRef<HTMLElement>(null);
 useEffect(()=>{
  const el=hero.current!,bars=el.querySelectorAll<HTMLElement>(".seq-bar");
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let timer=0,visible=false;
  const animate=()=>{
   clearTimeout(timer);
   if(!visible||reduced.matches||document.hidden)return;
   const wave=performance.now()/480;
   bars.forEach((bar,i)=>{
    const value=1+Math.round(7*Math.pow(.5+.5*Math.cos(i*.84-wave),1.2));
    bar.style.setProperty("--cut",(8-value)*12.5+"%");
   });
   timer=window.setTimeout(animate,135);
  };
  const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;animate()});
  observer.observe(el);reduced.addEventListener("change",animate);document.addEventListener("visibilitychange",animate);
  return ()=>{clearTimeout(timer);observer.disconnect();reduced.removeEventListener("change",animate);document.removeEventListener("visibilitychange",animate)};
 },[]);
 return <>
 <section id="inicio" ref={hero} className="seq-hero">
   <h1><Wordmark/></h1>
   <div className="seq-meta"><span>Windows Format</span><span>Windows 10 / 11</span><span>x64 / ARM64</span><span>{t("Em breve")}</span></div>
   <p>{t("Formate o Windows")} {t("sem pen-drive.")}</p>
   <div className="seq-bars" aria-hidden>{[3,5,7,8,7,4,2,1].map((n,i)=><div key={i} className="seq-bar" style={{"--cut":(8-n)*12.5+"%"} as React.CSSProperties}>{Array.from({length:8},(_,j)=><i key={j}/>)}</div>)}</div>
 </section>
 <section className="seq-split" id="funcionalidades">
  <Disc/>
  <div className="seq-copy">
   <small>Vinovim<br/>Windows Format</small>
   <h2>{t("Formate o Windows")}<br/>{t("sem pen-drive.")}</h2>
   <p>{t("Uma forma mais simples de formatar, reinstalar e reparar o Windows, e de saber o que vai acontecer antes de acontecer.")}</p>
   <p>{t("O pen-drive passa a ser uma partição.")} {t("Em vez de copiar o instalador para um pen-drive, a app guarda-o numa pequena partição do próprio disco e diz ao Windows para arrancar por ela uma única vez.")}</p>
   <a className="seq-link" href="#experimente">{t("Experimente a app")}</a>
  </div>
 </section>
 </>
}

export function CloseSequence(){
 const t=useT();
 return <footer className="seq-end">
  <div className="seq-globe" aria-hidden>{Array.from({length:9},(_,i)=><i key={i} style={{width:11+i*11+"%"}}/>)}</div>
  <div className="seq-outro"><h2>{t("Teste a app aqui mesmo.")}</h2>
   <div><a href="#experimente">{t("Experimente a app")}</a><a href="/ajuda">{t("Ajuda")}</a><a href="/ajuda#guias">{t("Guias passo a passo")}</a><a href="#inicio">{t("Voltar ao topo")}</a></div>
  </div>
  <Wordmark/>
  <div className="seq-meta"><span>© 2026 Vinovim</span><span>Windows Format</span><span>{t("Em breve")}</span></div>
 </footer>
}
