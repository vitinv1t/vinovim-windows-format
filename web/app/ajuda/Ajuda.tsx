"use client";

import { useEffect, useRef, useState } from "react";
import { SignalOrb, PulseHeart, SpecularButton } from "@/components/VinovimUI";
import { useIdioma } from "@/components/Idioma";
import { RodapeCinema, Topo } from "@/components/Cinema";
import { Palavras, Rotulo } from "@/components/CinemaUI";
import { Icon } from "@/components/Icon";
import { AssistenteAjuda } from "@/components/AssistenteAjuda";
import { Reveal } from "@/components/Reveal";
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
        <section id="guias" className="cn-s cn-aj-g">
          <div className="cn-w">
            <div className="cn-cab">
              <Rotulo icone="wrench" cor="ambar">{GUIAS_R[idioma]}</Rotulo>
              <Palavras texto={GUIAS[idioma]} />
            </div>
            <div className="aj-grade cn-ajg">
              {ITENS.map((it, i) => (
                <Reveal key={i} atraso={(i % 2) * 0.08}>
                  <details className="aj-cartao" open={i === 0}>
                    <summary>
                      <span>{String(i + 1).padStart(2, "0")}</span>
                      {it.p[idioma]}
                      <Icon nome="plus" tamanho={18} />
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
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      </main>
      <RodapeCinema />
    </>;
}
