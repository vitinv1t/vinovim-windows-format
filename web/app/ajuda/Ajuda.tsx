"use client";

import { useEffect, useState } from "react";
import { SignalOrb, PulseHeart, SpecularButton } from "@/components/VinovimUI";
import { useIdioma, useT } from "@/components/Idioma";
import { RodapeCinema, Topo, useTourMotion } from "@/components/Cinema";

import { AssistenteAjuda } from "@/components/AssistenteAjuda";
import { ITENS, type L4 } from "@/lib/ajudaBase";

const TITULO: L4={"pt-PT":"Como podemos", "pt-BR":"Como podemos", en:"How can we",es:"¿Cómo podemos"};
const FINAL: L4={"pt-PT":"ajudar?", "pt-BR":"ajudar?", en:"help?",es:"ayudarte?"};
const SAVE:L4={"pt-PT":"Guardar guia","pt-BR":"Salvar guia",en:"Save guide",es:"Guardar guía"};
const SAVED:L4={"pt-PT":"Guia guardado","pt-BR":"Guia salvo",en:"Saved guide",es:"Guía guardada"};
const INTRO:L4={"pt-PT":"Escreva ou diga o que aconteceu no seu PC. Pode também consultar os guias de instalação e recuperação.","pt-BR":"Digite ou diga o que aconteceu no seu PC, ou consulte os guias de instalação e recuperação.",en:"Type or say what happened on your PC, or browse the installation and recovery guides.",es:"Escribe o di qué ha pasado en tu PC, o consulta las guías de instalación y recuperación."};
const PERGUNTAR: L4 = { "pt-PT": "Perguntar ao assistente", en: "Ask the assistant", es: "Preguntar al asistente", "pt-BR": "Perguntar ao assistente" };
const GUIAS: L4 = { "pt-PT": "Guias passo a passo", en: "Step-by-step guides", es: "Guías paso a paso", "pt-BR": "Guias passo a passo" };
const GUIAS_R: L4 = { "pt-PT": "Do erro à solução", en: "From error to solution", es: "Del error a la solución", "pt-BR": "Do erro à solução" };

export function Ajuda() {
  const { idioma } = useIdioma();
  const t=useT();
  const root=useTourMotion();
  const [saved,setSaved]=useState<string[]>([]);
  useEffect(()=>{try{
    const list=JSON.parse(localStorage.getItem("vinovim-guides")||"[]");
    if(Array.isArray(list))setSaved(list.filter(x=>ITENS.some(it=>it.p["pt-PT"]===x)));
  }catch{}},[]);
  const toggle=(id:string)=>{
    const next=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];
    setSaved(next);
    try{localStorage.setItem("vinovim-guides",JSON.stringify(next))}catch{}
  };
  return <>
    <Topo/>
    <div className="edition-site" id="topo"><a className="edition-news" href="/#versoes">Vinovim Windows Format · {t("Em breve")}</a></div>
    <div className="vw help-tour" ref={root}>
    <main className="cn ajuda aj v-help">
      <section className="cn-w v-intro">
        <div className="v-lead">
          <SignalOrb/>
          <small>Vinovim Windows</small>
          <h1>{TITULO[idioma]} <span>{FINAL[idioma]}</span></h1>
          <p>{INTRO[idioma]}</p>
          <div className="v-actions">
            <SpecularButton onClick={()=>{
              const field=document.querySelector<HTMLTextAreaElement>(".assist textarea");
              field?.scrollIntoView({block:"center",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
              field?.focus({preventScroll:true});
            }}>{PERGUNTAR[idioma]}</SpecularButton>
            <a href="#guias">{GUIAS[idioma]}</a>
          </div>
        </div>
        <AssistenteAjuda/>
      </section>
    </main>
    <section id="guias" className="vw-block vw-faq help-guides">
      <small>[ {GUIAS_R[idioma]} ]</small>
      <h2>{GUIAS[idioma]}</h2>
      {ITENS.map((it, i) => (
                
                  <details key={i} open={i === 0}>
                    <summary>
                      <span>{String(i + 1).padStart(2, "0")}</span>
                      {it.p[idioma]}
                      
                    </summary>
                    <ol>
                      {it.r.map((r, j) => (
                        <li key={j}>{r[idioma]}</li>
                      ))}
                    </ol>
                    <div className="v-save">
                      {saved.includes(it.p["pt-PT"])?SAVED[idioma]:SAVE[idioma]}
                      <PulseHeart label={(saved.includes(it.p["pt-PT"])?SAVED:SAVE)[idioma]+" · "+it.p[idioma]} liked={saved.includes(it.p["pt-PT"])} count={saved.length} onChange={()=>toggle(it.p["pt-PT"])}/>
                    </div>
                  </details>
                
              ))}
    </section>
    <RodapeCinema help/>
    </div>
    </>;
}
