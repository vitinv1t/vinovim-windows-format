"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useIdioma } from "./Idioma";
import { EXTRA, ITENS, SEM_RESPOSTA, procurar, type L4 } from "@/lib/ajudaBase";

const T: Record<string, L4> = {
  ph: { "pt-PT": "Pergunte sobre a Vinovim Windows Format", en: "Ask about Vinovim Windows Format", es: "Pregunta sobre Vinovim Windows Format", "pt-BR": "Pergunte sobre o Vinovim Windows Format" },
  think: { "pt-PT": "A pensar", en: "Thinking", es: "Pensando", "pt-BR": "Pensando" },
  send: { "pt-PT": "Enviar", en: "Send", es: "Enviar", "pt-BR": "Enviar" },
  stop: { "pt-PT": "Parar", en: "Stop", es: "Detener", "pt-BR": "Parar" },
  util: { "pt-PT": "Foi útil", en: "Helpful", es: "Útil", "pt-BR": "Foi útil" },
  nota: {
    "pt-PT": "As respostas vêm dos guias do site, sem IA externa; o texto escrito não sai do seu browser. No modo de voz, o reconhecimento de fala é feito pelo serviço do próprio browser (no Chrome e no Edge, em servidores da Google e da Microsoft).",
    en: "Answers come from the site's guides, with no external AI; typed text stays in your browser. In voice mode, speech recognition is done by your browser's own service (in Chrome and Edge, on Google and Microsoft servers).",
    es: "Las respuestas salen de las guías del sitio, sin IA externa; el texto escrito no sale de tu navegador. En el modo de voz, el reconocimiento de voz lo hace el servicio del propio navegador (en Chrome y Edge, en servidores de Google y Microsoft).",
    "pt-BR": "As respostas vêm dos guias do site, sem IA externa; o texto digitado não sai do seu navegador. No modo de voz, o reconhecimento de fala é feito pelo serviço do próprio navegador (no Chrome e no Edge, em servidores do Google e da Microsoft).",
  },
  ouvir: { "pt-PT": "A ouvir…", en: "Listening…", es: "Escuchando…", "pt-BR": "Ouvindo…" },
  falar: { "pt-PT": "Fale a sua pergunta", en: "Say your question", es: "Di tu pregunta", "pt-BR": "Fale sua pergunta" },
  cancelar: { "pt-PT": "Cancelar", en: "Cancel", es: "Cancelar", "pt-BR": "Cancelar" },
  mic: { "pt-PT": "Perguntar por voz", en: "Ask by voice", es: "Preguntar por voz", "pt-BR": "Perguntar por voz" },
  semMic: {
    "pt-PT": "Não consegui aceder ao microfone. Verifique a permissão do browser.",
    en: "Couldn't access the microphone. Check the browser permission.",
    es: "No pude acceder al micrófono. Revisa el permiso del navegador.",
    "pt-BR": "Não consegui acessar o microfone. Verifique a permissão do navegador.",
  },
};

type Reconhecimento = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};
type CtorReconhecimento = new () => Reconhecimento;
const LANG_VOZ: Record<string, string> = { "pt-PT": "pt-PT", en: "en-US", es: "es-ES", "pt-BR": "pt-BR" };
const BARRAS = 36;

function ctorVoz(): CtorReconhecimento | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: CtorReconhecimento; webkitSpeechRecognition?: CtorReconhecimento };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

type Msg = { id: number; q: string; palavras: string[]; estado: "pensa" | "escreve" | "fim"; parou?: boolean };

const SUGESTOES = [ITENS[0], ITENS[1], ITENS[2], EXTRA[1]];

function Gosto() {
  const [on, setOn] = useState(false);
  const [k, setK] = useState(0);
  const { idioma } = useIdioma();
  const cores = ["#ff4d6d", "#ff9f0a", "#ffd23f", "#34d17a", "#3ec9ff", "#c69bff", "#ff6ad5", "#ff4d6d"];
  return (
    <button
      className={`gosto ${on ? "on" : ""}`}
      aria-pressed={on}
      onClick={() => {
        setOn(!on);
        if (!on) setK((x) => x + 1);
      }}
    >
      <span className="hw">
        <AnimatePresence>
          {on &&
            cores.map((c, i) => {
              const a = (i / cores.length) * Math.PI * 2 + 0.2;
              const r = 22 + (i % 2) * 6;
              return (
                <motion.i
                  key={`${k}-${i}`}
                  className="ponto"
                  style={{ background: c }}
                  initial={{ x: Math.cos(a) * 8, y: Math.sin(a) * 8, opacity: 1, scale: 1 }}
                  animate={{ x: Math.cos(a) * r, y: Math.sin(a) * r, opacity: 0, scale: 0.3 }}
                  transition={{ duration: 0.55, ease: "easeOut" }}
                />
              );
            })}
        </AnimatePresence>
        <motion.svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          key={`h${k}${on}`}
          initial={{ scale: on ? 0.6 : 0.85 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 520, damping: 13 }}
        >
          <path
            d="M12 20.3s-7.6-4.6-9.2-9.4C1.7 7.6 3.9 4.5 7.1 4.5c2 0 3.6 1.1 4.9 3 1.3-1.9 2.9-3 4.9-3 3.2 0 5.4 3.1 4.3 6.4-1.6 4.8-9.2 9.4-9.2 9.4z"
            fill={on ? "#ff4d6d" : "transparent"}
            stroke={on ? "#ff4d6d" : "currentColor"}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
        </motion.svg>
      </span>
      {T.util[idioma]}
    </button>
  );
}

function PontosGoo() {
  return (
    <span className="goo-pontos" aria-hidden="true">
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id="goo-p" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="3.2" result="b" />
          <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8" />
        </filter>
      </svg>
      <span className="goo-c">
        {[0, 1, 2].map((i) => (
          <motion.i
            key={i}
            animate={{ y: [0, -9, 0] }}
            transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.16, ease: "easeInOut" }}
          />
        ))}
      </span>
    </span>
  );
}

export function AssistenteAjuda() {
  const { idioma } = useIdioma();
  const [texto, setTexto] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [ocupado, setOcupado] = useState(false);
  const campo = useRef<HTMLTextAreaElement>(null);
  const fim = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const idRef = useRef(0);
  const [voz, setVoz] = useState(false);
  const [vozOk, setVozOk] = useState(false);
  const [ouvido, setOuvido] = useState("");
  const [erroMic, setErroMic] = useState(false);
  const [seg, setSeg] = useState(0);
  const barras = useRef<(HTMLSpanElement | null)[]>([]);
  const rec = useRef<Reconhecimento | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const ctx = useRef<AudioContext | null>(null);
  const raf = useRef(0);
  const ouvidoRef = useRef("");
  useEffect(() => setVozOk(!!ctorVoz() && !!navigator.mediaDevices?.getUserMedia), []);

  const fecharVoz = () => {
    cancelAnimationFrame(raf.current);
    const r = rec.current;
    rec.current = null;
    if (r) {
      r.onend = null;
      r.onresult = null;
      r.onerror = null;
      try { r.abort(); } catch {}
    }
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    ctx.current?.close().catch(() => {});
    ctx.current = null;
    setVoz(false);
  };
  useEffect(() => fecharVoz, []);

  useEffect(() => {
    if (!voz) return;
    setSeg(0);
    const id = setInterval(() => setSeg((x) => x + 1), 1000);
    return () => clearInterval(id);
  }, [voz]);

  const iniciarVoz = async () => {
    const Ctor = ctorVoz();
    if (!Ctor || ocupado) return;
    setErroMic(false);
    try {
      const st = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.current = st;
      const ac = new AudioContext();
      ctx.current = ac;
      const an = ac.createAnalyser();
      an.fftSize = 256;
      ac.createMediaStreamSource(st).connect(an);
      const dados = new Uint8Array(an.frequencyBinCount);
      const hist = new Array(BARRAS).fill(0.12);
      let ult = 0;
      const tick = (t: number) => {
        if (t - ult > 70) {
          ult = t;
          an.getByteTimeDomainData(dados);
          let max = 0;
          for (const v of dados) max = Math.max(max, Math.abs(v - 128) / 128);
          hist.shift();
          hist.push(Math.max(0.12, Math.min(1, max * 2.2)));
          barras.current.forEach((b, i) => {
            if (b) b.style.transform = `scaleY(${hist[i].toFixed(3)})`;
          });
        }
        raf.current = requestAnimationFrame(tick);
      };
      raf.current = requestAnimationFrame(tick);

      const r = new Ctor();
      r.lang = LANG_VOZ[idioma] ?? "pt-PT";
      r.continuous = true;
      r.interimResults = true;
      ouvidoRef.current = "";
      setOuvido("");
      r.onresult = (e) => {
        let txt = "";
        for (let i = 0; i < e.results.length; i++) txt += e.results[i][0].transcript + " ";
        ouvidoRef.current = txt.trim();
        setOuvido(txt.trim());
      };
      r.onerror = () => {};
      r.onend = () => {
        try { r.start(); } catch {}
      };
      rec.current = r;
      r.start();
      setVoz(true);
    } catch {
      fecharVoz();
      setErroMic(true);
    }
  };

  const enviarVoz = () => {
    const q = ouvidoRef.current;
    fecharVoz();
    if (q) enviar(q);
  };

  const limpar = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => limpar, []);

  useEffect(() => {
    const el = campo.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 88) + "px";
  }, [texto]);

  const atualizar = (id: number, p: Partial<Msg>) => setMsgs((m) => m.map((x) => (x.id === id ? { ...x, ...p } : x)));

  const enviar = (pergunta: string) => {
    const q = pergunta.trim();
    if (!q || ocupado) return;
    const id = ++idRef.current;
    const achado = procurar(q);
    const resposta = achado ? achado.r.map((r) => r[idioma]).join(" ") : SEM_RESPOSTA[idioma];
    const palavras = resposta.split(" ");
    setMsgs((m) => [...m.slice(-3), { id, q, palavras: [], estado: "pensa" }]);
    setTexto("");
    setOcupado(true);
    timers.current.push(
      setTimeout(() => {
        atualizar(id, { estado: "escreve" });
        palavras.forEach((_, i) =>
          timers.current.push(
            setTimeout(() => {
              atualizar(id, { palavras: palavras.slice(0, i + 1) });
              if (i === palavras.length - 1) {
                atualizar(id, { estado: "fim" });
                setOcupado(false);
              }
            }, i * 55),
          ),
        );
      }, 1100),
    );
  };

  const parar = () => {
    limpar();
    setMsgs((m) => m.map((x) => (x.estado !== "fim" ? { ...x, estado: "fim", parou: true } : x)));
    setOcupado(false);
  };

  useEffect(() => {
    fim.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [msgs]);

  const pronto = ocupado || !!texto.trim();

  return (
    <section className="assist" aria-label="Assistente">
      <div className="assist-msgs" aria-live="polite">
        {msgs.map((m) => (
          <div key={m.id} className="assist-par">
            <motion.div className="eu" initial={{ opacity: 0, y: 12, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }}>
              {m.q}
            </motion.div>
            <motion.div layout className="ia" transition={{ type: "spring", stiffness: 300, damping: 26 }}>
              {m.estado === "pensa" ? (
                <PontosGoo />
              ) : (
                <p>
                  {m.palavras.map((w, i) => (
                    <motion.span
                      key={i}
                      className="wd"
                      initial={{ opacity: 0, y: 6, filter: "blur(4px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      transition={{ type: "spring", stiffness: 340, damping: 26 }}
                    >
                      {w}{" "}
                    </motion.span>
                  ))}
                </p>
              )}
              {m.estado === "fim" && !m.parou && <Gosto />}
            </motion.div>
          </div>
        ))}
        <div ref={fim} />
      </div>

      {!msgs.length && (
        <div className="assist-sug">
          {SUGESTOES.map((s, i) => (
            <button key={i} onClick={() => enviar(s.p[idioma])}>
              {s.p[idioma]}
            </button>
          ))}
        </div>
      )}

      {voz ? (
        <div className="pb voz">
          <div className="voz-topo">
            <span className="rec" aria-hidden="true" />
            <span className="tempo">{String(Math.floor(seg / 60)).padStart(2, "0")}:{String(seg % 60).padStart(2, "0")}</span>
            <span className="legenda">{ouvido || T.falar[idioma]}</span>
          </div>
          <div className="onda" aria-hidden="true">
            {Array.from({ length: BARRAS }).map((_, i) => (
              <span key={i} ref={(el) => { barras.current[i] = el; }} />
            ))}
          </div>
          <div className="voz-acoes">
            <button className="vcancel" onClick={fecharVoz}>{T.cancelar[idioma]}</button>
            <button className="vsend" onClick={enviarVoz} disabled={!ouvido}>{T.send[idioma]}</button>
          </div>
        </div>
      ) : (
        <div className="pb">
          <textarea
            ref={campo}
            rows={1}
            value={texto}
            placeholder={T.ph[idioma]}
            aria-label={T.ph[idioma]}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                enviar(texto);
              }
            }}
          />
          {vozOk && (
            <button className="mic" aria-label={T.mic[idioma]} title={T.mic[idioma]} onClick={iniciarVoz} disabled={ocupado}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="9" y="3" width="6" height="12" rx="3" />
                <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
              </svg>
            </button>
          )}
          <button
            className={`send ${pronto ? "ready" : ""}`}
            aria-label={ocupado ? T.stop[idioma] : T.send[idioma]}
            onClick={() => (ocupado ? parar() : enviar(texto))}
          >
            <motion.i animate={{ scale: ocupado ? 0 : 1, rotate: ocupado ? 90 : 0 }} className="seta">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
                <path d="M12 19V5M6 11l6-6 6 6" />
              </svg>
            </motion.i>
            <motion.i animate={{ scale: ocupado ? 1 : 0 }} className="quad" />
          </button>
        </div>
      )}
      {erroMic && <p className="assist-nota" role="alert">{T.semMic[idioma]}</p>}
      <p className="assist-nota">{T.nota[idioma]}</p>
    </section>
  );
}
