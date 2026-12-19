"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import PillNav from "./PillNav";
import { BarTheme } from "./VinovimUI";
import dynamic from "next/dynamic";
const AssistenteAjuda=dynamic(()=>import("./AssistenteAjuda").then(m=>m.AssistenteAjuda));
import { Amanhecer } from "./Amanhecer";
import { AppTeste } from "./AppTeste";
import "./tour.css";
import { DownloadButton } from "./DownloadButton";
import { Icon, Logo, type NomeIcone } from "./Icon";
import { SeletorIdioma, useIdioma, useT } from "./Idioma";
import { Reveal } from "./Reveal";
import { useRelease } from "./useRelease";
import { Palavras, Papel, Rotulo, useEcraCheio } from "./CinemaUI";
import { PERGUNTAS } from "@/lib/conteudo";
import { EM_BREVE } from "@/lib/config";
import type { Release } from "@/lib/release";

const LIGACOES = [
  { id: "inicio", nome: "Início" },
  { id: "experimente", nome: "Demonstração" },
  { id: "funcionalidades", nome: "Funcionalidades" },
  { id: "como-funciona", nome: "Como funciona" },
  { id: "versoes", nome: "Versões" },
  { id: "perguntas", nome: "Perguntas" },
  { id: "ajuda", nome: "Ajuda" },
] as const;

const FLUXO: { n: string; icone: NomeIcone; titulo: string; texto: string }[] = [
  { n: "01", icone: "scan", titulo: "Diagnóstico", texto: "Verifica espaço, energia, ativação, BitLocker e saúde do disco antes de mexer em nada." },
  { n: "02", icone: "layers", titulo: "Modo", texto: "Formatar, reinstalar ou reparar. A app recomenda o certo para o seu PC." },
  { n: "03", icone: "disc", titulo: "Imagem ISO", texto: "Descarrega a ISO oficial da Microsoft ou usa a que já tem, e confirma que serve ao processador." },
  { n: "04", icone: "shield", titulo: "Confirmação", texto: "Resume o que vai acontecer. Só altera o disco depois de confirmar." },
  { n: "05", icone: "check", titulo: "Concluído", texto: "O Windows novo arranca sozinho e a partição temporária desaparece." },
];

export function Topo({ release = null }: { release?: Release | null }) {
  const t = useT();
  const {idioma}=useIdioma();
  const [light,setLight]=useState(false);
  const links=LIGACOES.map(({id,nome})=>({
    href:id==="ajuda"?"/ajuda":"/#"+id,
    label:id==="experimente"?(idioma==="en"?"Demo":idioma==="es"?"Demostración":nome):id==="versoes"?(idioma==="en"?"Versions":idioma==="es"?"Versiones":nome):t(nome)
  }));
  const [ativa,setAtiva]=useState("inicio");
  useEffect(()=>{
    if(location.pathname.startsWith("/ajuda")){setAtiva("ajuda");return}
    const sections=LIGACOES.filter(l=>l.id!=="ajuda").map(l=>document.getElementById(l.id)).filter((el):el is HTMLElement=>!!el);
    let frame=0;
    const update=()=>{
      frame=0;
      const anchor=Math.min(180,innerHeight*.28);
      let current="inicio", nearest=-Infinity;
      for(const section of sections){const top=section.getBoundingClientRect().top;if(top<=anchor && top>nearest){current=section.id;nearest=top}}
      setAtiva(current);
    };
    const scroll=()=>{if(!frame)frame=requestAnimationFrame(update)};
    update(); window.addEventListener("scroll",scroll,{passive:true});window.addEventListener("resize",scroll);
    return ()=>{window.removeEventListener("scroll",scroll);window.removeEventListener("resize",scroll);cancelAnimationFrame(frame)};
  },[]);
  return (
    <header className="cn-topo v-bar v-pill-header">
      <div className="v-pill-host">
        <PillNav items={links} activeHref={ativa==="ajuda"?"/ajuda":"/#"+ativa}
          logo={<Logo tamanho={26}/>} logoHref="/#inicio" logoAlt={t("Vinovim Windows Format, início")}
          ariaLabel={"Vinovim Windows · "+t("Secções")} theme={light?"light":"dark"}
          menuLabels={idioma==="en"?["Open menu","Close menu"]:idioma==="es"?["Abrir menú","Cerrar menú"]:["Abrir menu","Fechar menu"]}
          intro={false} bounce={.08} stretch={.12} barColor={light?"#f6f7faed":"#17181bee"}/>
      </div>
      <div className="cn-dir">
        <BarTheme light={light} set={setLight}/>
        <SeletorIdioma />
        {!EM_BREVE && <PilulaAcao release={release} />}
      </div>
    </header>
  );
}

function PilulaAcao({ release, grande = false, escuro = false }: { release: Release | null; grande?: boolean; escuro?: boolean }) {
  const t = useT();
  if (!EM_BREVE && release) return <DownloadButton release={release} escuro={escuro} />;
  return (
    <span className="vv-status">{t("Em breve")}</span>
  );
}

/* ───────── hero ───────── */
function Jogo() {
  const t = useT();
  const [tam, setTam] = useState(1);
  const [raio, setRaio] = useState(18);
  const [sombra, setSombra] = useState(60);
  const [cheio, setCheio] = useEcraCheio();
  const larg = ["600px", "880px", "1080px"][tam];
  return (
    <section className="cn-s" id="experimente">
      <div className="cn-w">
        <div className="cn-cab-d">
          <div className="cn-cab">
            <Rotulo icone="sliders" cor="azul">{t("Experimente a app")}</Rotulo>
            <Palavras texto={t("Teste a app aqui mesmo.")} />
          </div>
          <p>{t("É uma versão de demonstração da janela real: avance pelos 4 passos, escolha o modo, descarregue a ISO e confirme. Nada é alterado no seu PC.")}</p>
        </div>
        <Reveal className="cn-jogo">
          <div className="cn-jogo-p" style={{ ["--r" as string]: `${raio}px`, ["--s" as string]: sombra / 100, ["--l" as string]: larg } as CSSProperties}>
            <Papel className="fundo" />
            <div className="cn-jogo-j">
              <AppTeste compacto={tam === 0} />
            </div>
            <button type="button" className="cn-tela" onClick={() => setCheio(true)}>
              <Icon nome="panel" tamanho={15} />
              {t("Ver em ecrã inteiro")}
            </button>
          </div>
          <div className="cn-ctrl">
            <label>
              <span>
                <Icon nome="layers" tamanho={14} />
                {t("Arredondamento")}
                <b>{raio} px</b>
              </span>
              <input type="range" min={0} max={28} value={raio} onChange={(e) => setRaio(Number(e.target.value))} />
            </label>
            <label>
              <span>
                <Icon nome="sliders" tamanho={14} />
                {t("Sombra da janela")}
                <b>{sombra}%</b>
              </span>
              <input type="range" min={0} max={100} value={sombra} onChange={(e) => setSombra(Number(e.target.value))} />
            </label>
            <div className="seg-w">
              <span>
                <Icon nome="panel" tamanho={14} />
                {t("Tamanho da janela")}
              </span>
              <div role="tablist" className="seg">
                {["Compacta", "Normal", "Larga"].map((x, i) => (
                  <button key={x} role="tab" aria-selected={i === tam} className={i === tam ? "on" : ""} onClick={() => setTam(i)}>
                    {t(x)}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <p className="cn-pilnota">
            <Icon nome="check" tamanho={13} />
            {t("O tamanho, o arredondamento e a sombra são só para brincar. A app real tem estes 4 passos.")}
          </p>
        </Reveal>
      </div>
      {cheio && (
        <div className="cn-sobre" role="dialog" aria-modal="true" aria-label={t("Ver em ecrã inteiro")} onClick={() => setCheio(false)}>
          <button type="button" className="cn-fechar" aria-label={t("Fechar")} onClick={() => setCheio(false)} autoFocus>
            <Icon nome="plus" tamanho={18} />
          </button>
          <div className="cn-sobre-j" onClick={(e) => e.stopPropagation()}>
            <AppTeste />
          </div>
          <p>
            <kbd>Esc</kbd> {t("para sair")}
          </p>
        </div>
      )}
    </section>
  );
}

/* ───────── fluxo horizontal preso ao scroll ───────── */
function LazyHelp(){
 const ref=useRef<HTMLDivElement>(null);
 const [ready,setReady]=useState(false);
 useEffect(()=>{
   const observer=new IntersectionObserver(([e])=>{if(e.isIntersecting){setReady(true);observer.disconnect()}},{rootMargin:"600px"});
   observer.observe(ref.current!);return ()=>observer.disconnect();
 },[]);
 return <div ref={ref} style={{minHeight:470}}>{ready&&<AssistenteAjuda/>}</div>
}
export function RodapeCinema({ release = null }: { release?: Release | null }) {
  const t = useT();
  return (
    <footer className="cn-rodape">
      <div className="cn-w">
        <div className="cn-rod-c">
          <div className="cn-rod-l"><a className="cn-marca" href="/"><Logo tamanho={24}/><b>Vinovim Windows</b></a>
            <p>{t("Feito para Windows")} 10 / 11</p>
          </div>
          <nav aria-label={t("Produto")}>
            <b>{t("Produto")}</b>
            <a href="/#funcionalidades">{t("Funcionalidades")}</a>
            <a href="/#como-funciona">{t("Como funciona")}</a>
            <a href="/#perguntas">{t("Perguntas")}</a>
          </nav>
          <nav aria-label={t("Ajuda")}>
            <b>{t("Ajuda")}</b>
            <a href="/ajuda">{t("Assistente")}</a>
            <a href="/ajuda#guias">{t("Guias passo a passo")}</a>
            <a href="/ajuda">{t("Perguntas")}</a>
          </nav>
          <nav aria-label={t("Feito por")}>
            <b>{t("Feito por")}</b>
            <span>{t("Um projeto Vinovim")}</span>
            <SeletorIdioma />
          </nav>
          <div className="cn-rod-b">
            <span>© 2026 Vinovim</span>
            <a
              href="#inicio"
              onClick={(e) => {
                e.preventDefault();
                const l = (window as unknown as { __lenis?: { scrollTo: (n: number, o: { immediate: boolean; force: boolean }) => void } }).__lenis;
                if (l) l.scrollTo(0, { immediate: true, force: true });
                else window.scrollTo(0, 0);
                history.replaceState(null, "", window.location.pathname);
                window.dispatchEvent(new Event("vinovim-topo"));
              }}
            >
              {t("Voltar ao topo")}
              
            </a>
          </div>
        </div>
        <div className="cn-notas">
          <div>
            
            <h3>{t("Permissões")}</h3>
            <p>{t("A app pede administrador porque mexe em partições e no arranque. Só o faz depois de si e nunca envia dados do seu PC.")}</p>
          </div>
          <div>
            
            <h3>{t("Marcas")}</h3>
            <p>{t("Windows é marca da Microsoft. Projeto independente.")}</p>
          </div>
          <div>
            
            <h3>{t("Gratuito")}</h3>
            <p>{t("Sem subscrição, sem anúncios e sem contas. A ISO é a oficial da Microsoft.")}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}

function Cascade(){
 return <div className="vw-rain" aria-hidden>{Array.from({length:90},(_,i)=>
  <div key={i} style={{"--i":i%18,"--j":Math.floor(i/18),"--lift":i<54?0:(i*37)%86,"--turn":i<54?0:(i*47)%110-55,"--delay":(i*73)%410+Math.floor(i/18)*110} as CSSProperties}>
    <span><Logo tamanho={88}/></span>
  </div>)}</div>
}

function Terrain(){
 return <svg viewBox="0 0 960 235" aria-hidden className="vw-terrain">
  {Array.from({length:40},(_,i)=><path key={i} fill="none" stroke="currentColor" strokeWidth=".95"
    d={`M0 ${225-i*.24} C150 220 130 ${220-i*5.2} 245 ${220-i*5} S400 ${210-i*3} 515 ${218-i*4} S715 ${220-i*5.8} 780 ${220-i*4.4} S860 220 960 224`}/>)}
  {[170,410,660,788].map((x,i)=><g key={x} transform={`translate(${x} ${[125,178,81,151][i]})`}><rect width="56" height="22" fill="#1e62eb"/><text x="28" y="15" fontSize="12" textAnchor="middle" fill="white">{["UEFI","x64","ISO","ARM64"][i]}</text></g>)}
 </svg>
}

export function Cinema({ release: inicial }: { release: Release | null }) {
 const release=useRelease(inicial);
 const {idioma}=useIdioma();
 const t=useT();
 const l=(pt:string,en:string,es:string)=>idioma==="en"?en:idioma==="es"?es:pt;
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const el=root.current!;
  const io=new IntersectionObserver(entries=>entries.forEach(e=>{
   if(e.isIntersecting){e.target.classList.add("entered");io.unobserve(e.target)}
  }),{threshold:0,rootMargin:"0px 0px -3%"});
  el.querySelectorAll(".vw-block,.vw-rain,.vw-grid>article,.vw-line").forEach(node=>{
   if(node.getBoundingClientRect().top>innerHeight*.95)node.classList.add("waiting");
   io.observe(node)
  });
  return ()=>io.disconnect()
 },[]);
 const modes=[
  [t("Reparar"),l("Corrija problemas no Windows atual.","Fix problems in your current Windows installation.","Corrige problemas de Windows."),t("Reparar"),"Windows"],
  [t("Reinstalar"),l("Volte a instalar o sistema e reveja o que pode manter.","Reinstall Windows and check what you can keep.","Reinstala Windows y revisa qué puedes conservar."),"Windows","Windows + ISO"],
  [t("Formatar"),l("Comece de novo. A formatação apaga os dados da partição escolhida.","Start fresh. Formatting erases data on the selected partition.","Empieza de cero. Formatear borra los datos de la partición seleccionada."),"C:","C: / Windows"]
 ];
 return <>
  <Topo release={release}/>
  <main className="cn edition-site"><Amanhecer/></main>
  <div ref={root} className="vw">
   <div className="vw-block vw-center vw-statement">
    <Logo tamanho={32}/>
    <h2>{l("Antes de formatar, veja o que vai mudar no seu PC.","See what will change on your PC before formatting.","Antes de formatear, revisa qué cambiará en tu PC.")}</h2>
    <a className="vw-link" href="#experimente">{t("Experimente a app")}</a>
   </div>
   <div className="vw-dark" id="funcionalidades">
    <div className="vw-block vw-row"><div><small>[ 01 / {t("Funcionalidades")} ]</small><h2>{l("Como o Vinovim prepara o seu PC","How Vinovim prepares your PC","Cómo prepara Vinovim tu PC")}</h2></div><a className="vw-link" href="#como-funciona">{t("Como funciona")}</a></div>
    <div className="vw-grid">
     {[0,2,3].map((k,i)=><article key={k}>
      <div className={"vw-figure fig"+i} aria-hidden>
       <div className="vw-core">{i===0?<Logo tamanho={60}/>:i===1?"ISO":"C:"}</div>
       {["UEFI","x64","ARM64","TPM"].map((x,j)=><i key={x}>{[x,["10","11","x64","ARM64"][j],["C:","NTFS","SSD","GPT"][j]][i]}</i>)}
      </div>
      <small>[ 0{i+1} ]</small><h3>{t(FLUXO[k].titulo)}</h3><p>{t(FLUXO[k].texto)}</p>
     </article>)}
    </div>
    <div className="vw-block vw-center"><h2>{l("O que pretende fazer?","What would you like to do?","¿Qué quieres hacer?")}</h2><p>{t(FLUXO[1].texto)}</p></div>
    <div className="vw-grid">{modes.map(([title,desc,a,b])=><article key={title}><h3>{title}</h3><p>{desc}</p><div className="vw-diff"><div>−　{a}</div><div>+　{b}</div></div></article>)}</div>
    <div className="cn"><Jogo/></div>
   </div>
   <div id="como-funciona" className="vw-block vw-center"><small>[ 02 / {t("Como funciona")} ]</small><h2>{l("Da imagem ISO ao primeiro arranque","From ISO to first boot","De la ISO al primer arranque")}</h2></div>
   <div className="vw-grid two">
    <article><div className="vw-sheet"><div><small>VINOVIM / ISO</small><strong>Windows 11</strong><code>Win11_x64.iso</code><b/></div></div><h3>{t("Imagem ISO")}</h3><p>{t(FLUXO[2].texto)}</p></article>
    <article><div className="vw-orbit"><div/><div/><div/><Logo tamanho={60}/></div><h3>{t("Confirmação")}</h3><p>{t(FLUXO[3].texto)}</p></article>
   </div>
   <div className="vw-block vw-row"><div><small>[ 03 / Windows ]</small><h2>{l("Antes de reiniciar","Before restarting","Antes de reiniciar")}</h2></div><a className="vw-link" href="/ajuda#guias">{t("Guias passo a passo")}</a></div>
   <div className="vw-grid four">{[
    ["01",t("Cópia de segurança"),l("Guarde os ficheiros importantes fora do disco a formatar.","Back up important files to a separate drive.","Guarda los archivos importantes fuera del disco que vas a formatear.")],
    ["02","BitLocker",l("Tenha a chave de recuperação à mão.","Keep the recovery key handy.","Ten a mano la clave de recuperación.")],
    ["03","Wi-Fi",t("Cópia de segurança de drivers e Wi-Fi")],
    ["04",t("Energia"),l("Ligue o portátil à corrente.","Connect the laptop to power.","Conecta el portátil a la corriente.")]
   ].map(([n,h,p])=><article key={n}><small>[ {n} ]</small><h3>{h}</h3><p>{p}</p></article>)}</div>
   <div id="versoes" className="vw-block vw-center vw-versions"><small>[ 04 / {t("Disponibilidade")} ]</small><h2>{t("Escolha a versão do seu PC.")}</h2>
    <div className="vw-pair"><span>Windows x64 · {t("Intel e AMD")}</span><span>Windows 11 ARM64 · Snapdragon</span></div>
    {EM_BREVE?<span className="vw-link">{t("Em breve")}</span>:<PilulaAcao release={release}/>}<Terrain/>
   </div>
   <div className="vw-block vw-row" id="ajuda"><div><small>[ 05 / {t("Ajuda")} ]</small><h2>{t("Pergunte. Receba a resposta.")}</h2></div><a className="vw-link" href="/ajuda">{t("Abrir a Ajuda")}</a></div>
   <div className="cn vw-help"><LazyHelp/></div>
   <div className="vw-block vw-faq" id="perguntas"><h2>FAQ</h2>{PERGUNTAS.map(([p,r])=><details key={p}><summary>{t(p)}</summary><p>{t(r)}</p></details>)}</div>
   <div className="vw-dark"><div className="vw-block vw-row vw-cta">
    <div><h2>{t("Formate o Windows")} {t("sem pen-drive.")}</h2><a className="vw-link" href="#experimente">{t("Experimente a app")}</a></div>
    <div className="vw-ticket"><Logo tamanho={40}/><strong>Vinovim Windows</strong><code>Windows 11 · x64</code><code>Win11_x64.iso</code><b>{t("Confirmação")}</b></div>
   </div></div>
   <footer className="vw-line">
    <div className="vw-foot">
     <a href="#inicio"><Logo tamanho={108}/>Vinovim</a>
     {[[t("Produto"),0,1,2],[t("Como funciona"),3,4],[t("Ajuda"),5,6]].map(([label,...indices])=><nav key={label}><small>{label}</small>{indices.map(i=><a key={i} href={i===6?"/ajuda":"#"+LIGACOES[Number(i)].id}>{t(LIGACOES[Number(i)].nome)}</a>)}</nav>)}
     <div><small>Vinovim Windows</small><p>© 2026 Vinovim</p><p>{t("Windows é marca da Microsoft. Projeto independente.")}</p><a href="#inicio">{t("Voltar ao topo")}</a></div>
    </div>
    <Cascade/>
   </footer>
  </div>
 </>
}
