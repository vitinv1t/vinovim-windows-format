"use client";

import { useEffect, useRef } from "react";

import { useT } from "./Idioma";
import "./amanhecer.css";

export function Amanhecer() {
  const t = useT();
  const root = useRef<HTMLElement>(null);
  const search = t("Reinstalar o Windows");
  useEffect(() => {
    const section = root.current!;
    const stage = section.querySelector<HTMLElement>(".dawn-stage")!;
    const result = section.querySelector<HTMLElement>(".dawn-result")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const canvas=section.querySelector("canvas")!;
    let active=true;
    let model: ReturnType<typeof import("./studio").studio> | undefined;
    if(!reduced.matches && window.WebGL2RenderingContext) {
      import("./studio").then(({studio})=>{
        if(!active)return;
        model=studio(canvas,search);
        stage.classList.add("ready");
        draw();
      }).catch(()=>{stage.classList.remove("ready");model?.dispose();model=undefined;});
    }
    let frame=0;
    function draw() {
      frame = 0;
      const p = reduced.matches || !model ? 0 : -section.getBoundingClientRect().top / Math.max(1,section.offsetHeight-stage.offsetHeight);
      const ease = (a:number,b:number) => {
        const x = Math.max(0, Math.min(1,(p-a)/(b-a)));
        return x*x*(3-2*x);
      };
      model?.draw(p,stage.clientWidth,stage.clientHeight);
      const set = (key:string,value:number,unit="") => stage.style.setProperty("--"+key,value+unit);
      set("intro",1-ease(.01,.19));
      set("finish",ease(.81,.96));
      result.inert = p < .87;
      section.querySelector<HTMLElement>(".dawn-copy")!.inert = p > .18;
    }
    function measure(){draw()}
    function scroll() { if (!frame) frame = requestAnimationFrame(draw); }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    reduced.addEventListener("change",measure);
    window.addEventListener("scroll",scroll,{passive:true});
    return () => {
      active=false;
      stage.classList.remove("ready");
      model?.dispose();
      observer.disconnect();
      reduced.removeEventListener("change",measure);
      window.removeEventListener("scroll",scroll);
      cancelAnimationFrame(frame);
    };
  },[search]);
  return <section id="inicio" ref={root} className="dawn">
    <div className="dawn-stage">
      
      <canvas className="studio-view" aria-hidden="true"/>
      <div className="dawn-copy">
        <small>Windows 10 &amp; 11 · x64 / ARM64</small>
        <h1>{t("Formate o Windows")}<br/><em>{t("sem pen-drive.")}</em></h1>
        <p>{t("Uma forma mais simples de formatar, reinstalar e reparar o Windows, e de saber o que vai acontecer antes de acontecer.")}</p>
        <a href="#experimente">{t("Experimente a app")}</a>
        <a href="#como-funciona">{t("Como funciona")}</a>
      </div>
      <div className="dawn-result" inert>
        <small>Vinovim Windows Format</small>
        <h2>{t("Teste a app aqui mesmo.")}</h2>
        <a href="#experimente">{t("Experimente a app")}</a>
      </div>
    </div>
  </section>;
}
