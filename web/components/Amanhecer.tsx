"use client";

import { useEffect, useRef } from "react";
import { Logo } from "./Icon";
import { useT } from "./Idioma";
import "./amanhecer.css";

function Studio() {
  const t = useT();
  return <div className="studio" aria-hidden="true">
    <div className="floor" />
    <div className="print"><i /></div>
    <div className="sunlight" />
    <div className="desk">
      <div className="lamp"><i /></div>
      <div className="plant">
        {Array.from({length: 15}, (_,i) => <i key={i} style={{transform: `rotate(${i*10-70}deg) scaleY(${.65+(i*7%11)/22})`}} />)}
      </div>
      <div className="books" />
      <div className="cup" />
      <div className="machine">
        <div className="keyboard"><i /></div>
        <div className="lid">
          <div className="cover"><Logo tamanho={32}/></div>
          <div className="display">
            <div className="vista" />
            <div className="query"><b>Vinovim Windows</b><span>{t("Reinstalar o Windows")}</span></div>
          </div>
        </div>
      </div>
    </div>
  </div>;
}

export function Amanhecer() {
  const t = useT();
  const root = useRef<HTMLElement>(null);
  const search = t("Reinstalar o Windows");
  useEffect(() => {
    const section = root.current!;
    const stage = section.querySelector<HTMLElement>(".dawn-stage")!;
    const machine = section.querySelector<HTMLElement>(".machine")!;
    const room = section.querySelector<HTMLElement>(".studio")!;
    const result = section.querySelector<HTMLElement>(".dawn-result")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const canvas=section.querySelector("canvas")!;
    let active=true;
    let model: ReturnType<typeof import("./studio").studio> | undefined;
    if(!reduced.matches && window.WebGL2RenderingContext) {
      import("./studio").then(({studio})=>{
        if(!active)return;
        model=studio(canvas,search);
        draw();
        stage.classList.add("ready");
      }).catch(()=>{model?.dispose();model=undefined;});
    }
    let frame = 0, dx = 0, dy = 0, zoom = 1;
    function draw() {
      frame = 0;
      const p = reduced.matches ? 0 : -section.getBoundingClientRect().top / Math.max(1,section.offsetHeight-stage.offsetHeight);
      const ease = (a:number,b:number) => {
        const x = Math.max(0, Math.min(1,(p-a)/(b-a)));
        return x*x*(3-2*x);
      };
      model?.draw(p,stage.clientWidth,stage.clientHeight);
      const move = ease(0,.42);
      const dive = ease(.62,.94);
      const scale = Math.pow(Math.min(zoom,1.65),move)*(1+dive*(zoom/Math.min(zoom,1.65)-1));
      if(!model) room.style.transform = `translate(${dx*move}px,${dy*move}px) scale(${scale})`;
      const set = (key:string,value:number,unit="") => stage.style.setProperty("--"+key,value+unit);
      set("intro",1-ease(.01,.19));
      set("hinge",reduced.matches ? 0 : -81*(1-ease(.12,.43)),"deg");
      set("typed",Math.floor(ease(.4,.61)*20)*5,"%");
      set("query",1-ease(.63,.76));
      set("finish",ease(.81,.96));
      result.inert = p < .87;
      section.querySelector<HTMLElement>(".dawn-copy")!.inert = p > .18;
    }
    function measure() {
      room.style.transform = "none";
      const r = machine.getBoundingClientRect(), box = stage.getBoundingClientRect();
      dx = box.width/2 - (r.left-box.left+r.width/2);
      dy = box.height/2 - (r.top-box.top+r.height/2);
      zoom = Math.max(box.width/r.width,box.height/r.height)*1.12;
      room.style.transformOrigin = (box.width/2-dx)+"px "+(box.height/2-dy)+"px";
      draw();
    }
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
      <Studio/>
      <canvas className="studio-view" aria-hidden="true"/>
      <div className="dawn-copy">
        <small>Windows 10 &amp; 11 · x64 / ARM64</small>
        <h1>{t("Formate o Windows")}<br/><em>{t("sem pen-drive.")}</em></h1>
        <p>{t("Uma forma mais simples de formatar, reinstalar e reparar o Windows, e de saber o que vai acontecer antes de acontecer.")}</p>
        <a href="#experimente">{t("Experimente a app")}　↗</a>
        <a href="#como-funciona">{t("Como funciona")}　↓</a>
      </div>
      <div className="dawn-result" inert>
        <small>Vinovim Windows Format</small>
        <h2>{t("Teste a app aqui mesmo.")}</h2>
        <a href="#experimente">{t("Experimente a app")}　↓</a>
      </div>
    </div>
  </section>;
}
