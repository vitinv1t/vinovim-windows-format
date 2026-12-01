"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useIdioma } from "./Idioma";
import { EXTRA, ITENS, SEM_RESPOSTA, procurar, type Item, type L4 } from "@/lib/ajudaBase";
import { Logo } from "./Icon";
import { VozBrilho } from "./VozBrilho";
import { GITHUB_URL } from "@/lib/config";

const T: Record<string, L4> = {
  ph: { "pt-PT": "Pergunte sobre a Vinovim Windows Format", en: "Ask about Vinovim Windows Format", es: "Pregunta sobre Vinovim Windows Format", "pt-BR": "Pergunte sobre o Vinovim Windows Format" },
  send: { "pt-PT": "Enviar", en: "Send", es: "Enviar", "pt-BR": "Enviar" },
  stop: { "pt-PT": "Parar", en: "Stop", es: "Detener", "pt-BR": "Parar" },
  util: { "pt-PT": "Útil", en: "Helpful", es: "Útil", "pt-BR": "Útil" },
  inutil: { "pt-PT": "Não útil", en: "Not helpful", es: "No útil", "pt-BR": "Não útil" },
  obrigado: { "pt-PT": "Obrigado!", en: "Thanks!", es: "¡Gracias!", "pt-BR": "Obrigado!" },
  pena: { "pt-PT": "Pena. Pode abrir um pedido no GitHub.", en: "Sorry about that. You can open an issue on GitHub.", es: "Lo sentimos. Puedes abrir una incidencia en GitHub.", "pt-BR": "Que pena. Você pode abrir um pedido no GitHub." },
  abrir: { "pt-PT": "Abrir pedido", en: "Open issue", es: "Abrir incidencia", "pt-BR": "Abrir pedido" },
  titulo: { "pt-PT": "Como posso ajudar?", en: "How can I help?", es: "¿En qué puedo ayudar?", "pt-BR": "Como posso ajudar?" },
  sub: { "pt-PT": "Pergunte qualquer coisa sobre a app, por escrito ou por voz. Ou comece por aqui:", en: "Ask anything about the app, by typing or by voice. Or start here:", es: "Pregunta lo que quieras sobre la app, escribiendo o por voz. O empieza por aquí:", "pt-BR": "Pergunte qualquer coisa sobre o app, por escrito ou por voz. Ou comece por aqui:" },
  nome: { "pt-PT": "Assistente Vinovim", en: "Vinovim Assistant", es: "Asistente Vinovim", "pt-BR": "Assistente Vinovim" },
  estado: { "pt-PT": "Sabe tudo sobre a app", en: "Knows the whole app", es: "Conoce toda la app", "pt-BR": "Sabe tudo sobre o app" },
  nova: { "pt-PT": "Nova conversa", en: "New chat", es: "Nueva conversación", "pt-BR": "Nova conversa" },
  relacionado: { "pt-PT": "Talvez queira saber", en: "You may also want to know", es: "Quizá quieras saber", "pt-BR": "Talvez queira saber" },
  tentar: { "pt-PT": "Quis dizer:", en: "Did you mean:", es: "¿Quisiste decir:", "pt-BR": "Quis dizer:" },
  limite: { "pt-PT": "Limite de letras", en: "Letter limit", es: "Límite de letras", "pt-BR": "Limite de letras" },
  nota: {
    "pt-PT": "Respostas dos guias do site, sem IA externa. Para melhorar a ajuda, guardamos de forma anónima as perguntas sem resposta e os votos \"Não útil\" (o texto da pergunta, sem dados pessoais). Na voz, o reconhecimento é feito pelo serviço do próprio browser (Chrome e Edge usam servidores da Google e da Microsoft).",
    en: "Answers come from the site's guides, with no external AI. To improve the help, we anonymously store unanswered questions and \"Not helpful\" votes (just the question text, no personal data). For voice, recognition is done by your browser's own service (Chrome and Edge use Google and Microsoft servers).",
    es: "Respuestas de las guías del sitio, sin IA externa. Para mejorar la ayuda, guardamos de forma anónima las preguntas sin respuesta y los votos \"No útil\" (solo el texto de la pregunta, sin datos personales). En voz, el reconocimiento lo hace el servicio del propio navegador (Chrome y Edge usan servidores de Google y Microsoft).",
    "pt-BR": "Respostas dos guias do site, sem IA externa. Para melhorar a ajuda, guardamos de forma anônima as perguntas sem resposta e os votos \"Não útil\" (só o texto da pergunta, sem dados pessoais). Na voz, o reconhecimento é feito pelo serviço do próprio navegador (Chrome e Edge usam servidores do Google e da Microsoft).",
  },
  ouvir: { "pt-PT": "Fale a sua pergunta", en: "Say your question", es: "Di tu pregunta", "pt-BR": "Fale sua pergunta" },
  cancelar: { "pt-PT": "Cancelar", en: "Cancel", es: "Cancelar", "pt-BR": "Cancelar" },
  mic: { "pt-PT": "Perguntar por voz", en: "Ask by voice", es: "Preguntar por voz", "pt-BR": "Perguntar por voz" },
  pedTit: { "pt-PT": "Permitir o microfone?", en: "Allow the microphone?", es: "¿Permitir el micrófono?", "pt-BR": "Permitir o microfone?" },
  pedTxt: {
    "pt-PT": "Para ouvir a sua pergunta, o browser vai pedir acesso ao microfone. A voz só é usada enquanto esta caixa estiver a gravar e é convertida em texto pelo serviço do browser.",
    en: "To hear your question, the browser will ask for microphone access. Your voice is only used while this box is recording and is turned into text by the browser's service.",
    es: "Para oír tu pregunta, el navegador pedirá acceso al micrófono. Tu voz solo se usa mientras esta caja graba y el servicio del navegador la convierte en texto.",
    "pt-BR": "Para ouvir sua pergunta, o navegador vai pedir acesso ao microfone. A voz só é usada enquanto esta caixa estiver gravando e é convertida em texto pelo serviço do navegador.",
  },
  permitir: { "pt-PT": "Permitir", en: "Allow", es: "Permitir", "pt-BR": "Permitir" },
  agoraNao: { "pt-PT": "Agora não", en: "Not now", es: "Ahora no", "pt-BR": "Agora não" },
  negado: {
    "pt-PT": "O microfone está bloqueado para este site e o browser não deixa voltar a perguntar. Abra as definições do site (normalmente o ícone junto ao endereço, à esquerda), mude o Microfone para Permitir e carregue no microfone outra vez. Se pedir, recarregue a página.",
    en: "The microphone is blocked for this site and the browser won't ask again. Open the site settings (usually the icon beside the address bar), set Microphone to Allow, then click the microphone again. Reload the page if asked.",
    es: "El micrófono está bloqueado para este sitio y el navegador no vuelve a preguntar. Abre los ajustes del sitio (normalmente el icono junto a la barra de direcciones), pon Micrófono en Permitir y pulsa el micrófono otra vez. Recarga la página si te lo pide.",
    "pt-BR": "O microfone está bloqueado para este site e o navegador não deixa perguntar de novo. Abra as configurações do site (normalmente o ícone ao lado do endereço), deixe Microfone em Permitir e clique no microfone de novo. Recarregue a página se pedir.",
  },
  semVoz: {
    "pt-PT": "Este browser não tem reconhecimento de voz (o Brave, por exemplo, desativa-o). Use o Chrome ou o Edge, ou escreva a pergunta.",
    en: "This browser has no speech recognition (Brave, for example, disables it). Use Chrome or Edge, or type your question.",
    es: "Este navegador no tiene reconocimiento de voz (Brave, por ejemplo, lo desactiva). Usa Chrome o Edge, o escribe tu pregunta.",
    "pt-BR": "Este navegador não tem reconhecimento de voz (o Brave, por exemplo, o desativa). Use o Chrome ou o Edge, ou escreva a pergunta.",
  },
  rede: {
    "pt-PT": "O serviço de voz do browser não respondeu. Verifique a ligação ou escreva a pergunta.",
    en: "The browser's speech service didn't respond. Check your connection or type your question.",
    es: "El servicio de voz del navegador no respondió. Revisa la conexión o escribe tu pregunta.",
    "pt-BR": "O serviço de voz do navegador não respondeu. Verifique a conexão ou escreva a pergunta.",
  },
  semMic: {
    "pt-PT": "Não encontrei nenhum microfone neste dispositivo.",
    en: "No microphone was found on this device.",
    es: "No se encontró ningún micrófono en este dispositivo.",
    "pt-BR": "Não encontrei nenhum microfone neste dispositivo.",
  },
};

type Reconhecimento = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  abort: () => void;
};
type CtorReconhecimento = new () => Reconhecimento;
const LANG_VOZ: Record<string, string> = { "pt-PT": "pt-PT", en: "en-US", es: "es-ES", "pt-BR": "pt-BR" };

function ctorVoz(): CtorReconhecimento | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: CtorReconhecimento; webkitSpeechRecognition?: CtorReconhecimento };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}
function eBrave() {
  return typeof navigator !== "undefined" && !!(navigator as unknown as { brave?: unknown }).brave;
}

type Sug = { chave: string; p: L4 };
type Msg = { id: number; q: string; palavras: string[]; estado: "pensa" | "escreve" | "fim"; parou?: boolean; voto?: "up" | "down"; sug: Sug[]; sem?: boolean; tema?: string };
const LIMITE = 200;

/** Envia o voto ou a pergunta sem resposta, de forma anónima e sem nunca atrapalhar a conversa. */
function registar(dados: { tipo: "voto" | "sem_resposta"; pergunta?: string; tema?: string; voto?: "up" | "down"; idioma: string }) {
  try {
    void fetch("/api/ajuda", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(dados), keepalive: true }).catch(() => {});
  } catch {
    /* ignorado */
  }
}
const PERTO = 30;
type Aviso = { tipo: "pedir" | "erro"; texto: string } | null;

const NA = (n: string) => EXTRA.find((e) => e.p["pt-PT"].startsWith(n)) as Item;
const SUGESTOES = [NA("Como uso a app"), NA("Como obtenho"), NA("Qual é a diferença"), ITENS[0], NA("Perco os meus"), NA("O \"Repor")];

function Seta({ cima }: { cima: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {cima ? (
        <path d="M7 11v9H4v-9h3zm0 0 4-8a2 2 0 0 1 2 2v4h6a2 2 0 0 1 2 2.3l-1 6A2 2 0 0 1 18 20H7" />
      ) : (
        <path d="M17 13V4h3v9h-3zm0 0-4 8a2 2 0 0 1-2-2v-4H5a2 2 0 0 1-2-2.3l1-6A2 2 0 0 1 6 4h11" />
      )}
    </svg>
  );
}

function Explosao({ k, cores }: { k: number; cores: string[] }) {
  return (
    <>
      {cores.map((c, i) => {
        const a = (i / cores.length) * Math.PI * 2 + 0.2;
        const r = 20 + (i % 2) * 6;
        return (
          <motion.i
            key={`${k}-${i}`}
            className="ponto"
            style={{ background: c }}
            initial={{ x: Math.cos(a) * 7, y: Math.sin(a) * 7, opacity: 1, scale: 1 }}
            animate={{ x: Math.cos(a) * r, y: Math.sin(a) * r, opacity: 0, scale: 0.3 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
          />
        );
      })}
    </>
  );
}

const CORES_UP = ["#34d17a", "#ffd23f", "#3ec9ff", "#c69bff", "#ff6ad5", "#ff9f0a", "#34d17a", "#3ec9ff"];
const CORES_DOWN = ["#8b93a7", "#6b7280", "#a1a8b8", "#6b7280", "#8b93a7", "#a1a8b8"];

function Voto({ voto, onVotar }: { voto?: "up" | "down"; onVotar: (v: "up" | "down") => void }) {
  const { idioma } = useIdioma();
  const [k, setK] = useState(0);
  const botao = (v: "up" | "down", txt: string) => (
    <button
      className={`voto ${v} ${voto === v ? "on" : ""}`}
      aria-pressed={voto === v}
      onClick={() => {
        setK((x) => x + 1);
        onVotar(v);
      }}
    >
      <span className="hw">
        <AnimatePresence>{voto === v && <Explosao k={k} cores={v === "up" ? CORES_UP : CORES_DOWN} />}</AnimatePresence>
        <motion.span
          key={`${v}${k}`}
          style={{ display: "grid" }}
          initial={{ scale: voto === v ? 0.6 : 1 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 520, damping: 13 }}
        >
          <Seta cima={v === "up"} />
        </motion.span>
      </span>
      {txt}
    </button>
  );
  return (
    <div className="votos">
      {botao("up", T.util[idioma])}
      {botao("down", T.inutil[idioma])}
      <AnimatePresence mode="wait">
        {voto && (
          <motion.span key={voto} className="agradece" initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
            {voto === "up" ? (
              T.obrigado[idioma]
            ) : (
              <>
                {T.pena[idioma]}{" "}
                <a href={`${GITHUB_URL}/issues/new/choose`} target="_blank" rel="noreferrer">
                  {T.abrir[idioma]}
                </a>
              </>
            )}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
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
          <motion.i key={i} animate={{ y: [0, -9, 0] }} transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.16, ease: "easeInOut" }} />
        ))}
      </span>
    </span>
  );
}

type Letra = { el: HTMLSpanElement; x: number; y: number; vx: number; vy: number; r: number; vr: number; rest: number; hits: number };

export function AssistenteAjuda() {
  const { idioma } = useIdioma();
  const [texto, setTexto] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [ocupado, setOcupado] = useState(false);
  const [abanao, setAbanao] = useState(0);
  const campo = useRef<HTMLTextAreaElement>(null);
  const espelho = useRef<HTMLDivElement>(null);
  const raiz = useRef<HTMLElement>(null);
  const cartao = useRef<HTMLDivElement>(null);
  const pilha = useRef<HTMLDivElement>(null);
  const rolo = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const idRef = useRef(0);
  const ultimo = useRef<Item | null>(null);
  const letras = useRef<Letra[]>([]);
  const rafLetras = useRef(0);
  const [voz, setVoz] = useState(false);
  const [vozOk, setVozOk] = useState(false);
  const [ouvido, setOuvido] = useState("");
  const [aviso, setAviso] = useState<Aviso>(null);
  const [seg, setSeg] = useState(0);
  const nivel = useRef(0);
  const rec = useRef<Reconhecimento | null>(null);
  const stream = useRef<MediaStream | null>(null);
  const ctx = useRef<AudioContext | null>(null);
  const raf = useRef(0);
  const ouvidoRef = useRef("");
  const fatal = useRef(false);
  useEffect(() => setVozOk(typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia), []);

  const fecharVoz = () => {
    cancelAnimationFrame(raf.current);
    nivel.current = 0;
    const r = rec.current;
    rec.current = null;
    if (r) {
      r.onend = null;
      r.onresult = null;
      r.onerror = null;
      try {
        r.abort();
      } catch {
        /* já parado */
      }
    }
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    ctx.current?.close().catch(() => {});
    ctx.current = null;
    setVoz(false);
  };
  useEffect(
    () => () => {
      fecharVoz();
      cancelAnimationFrame(rafLetras.current);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    if (!voz) return;
    setSeg(0);
    const id = setInterval(() => setSeg((x) => x + 1), 1000);
    return () => clearInterval(id);
  }, [voz]);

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

  useEffect(() => {
    const el = rolo.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs]);

  // As letras que não cabem caem da caixa e ficam no chão, por baixo do cartão.
  const animarLetras = () => {
    if (rafLetras.current) return;
    let ult = performance.now();
    const passo = (agora: number) => {
      const dt = Math.min((agora - ult) / 1000, 1 / 30);
      ult = agora;
      const r = raiz.current;
      const c = cartao.current;
      if (!r || !c) return;
      const chao = c.getBoundingClientRect().bottom - r.getBoundingClientRect().top + 30;
      const larg = r.clientWidth;
      letras.current = letras.current.filter((l) => {
        if (l.rest > 0) {
          l.rest += dt;
          l.el.style.opacity = String(Math.max(0, 1 - Math.max(0, l.rest - 2.2) / 0.6));
          if (l.rest > 2.8) {
            l.el.remove();
            return false;
          }
        } else {
          l.vy += 1900 * dt;
          l.x += l.vx * dt;
          l.y += l.vy * dt;
          l.r += l.vr * dt;
          if (l.x < 10) { l.x = 10; l.vx = Math.abs(l.vx) * 0.5; }
          else if (l.x > larg - 10) { l.x = larg - 10; l.vx = -Math.abs(l.vx) * 0.5; }
          if (l.y >= chao && l.vy > 0) {
            l.y = chao;
            if (l.hits++ < 1 && l.vy > 260) {
              l.vy *= -0.3;
              l.vx *= 0.6;
              l.vr *= 0.5;
            } else {
              l.rest = 0.001;
              l.r = Math.round(l.r / 90) * 90 + (Math.random() - 0.5) * 34;
              l.el.classList.add("deitada");
            }
          }
        }
        l.el.style.transform = `translate(${l.x.toFixed(1)}px,${l.y.toFixed(1)}px) rotate(${l.r.toFixed(1)}deg)`;
        return true;
      });
      if (letras.current.length) rafLetras.current = requestAnimationFrame(passo);
      else rafLetras.current = 0;
    };
    rafLetras.current = requestAnimationFrame(passo);
  };

  const largar = (extra: string, ate: string) => {
    const r = raiz.current;
    const esp = espelho.current;
    const pil = pilha.current;
    if (!r || !esp || !pil) return;
    setAbanao((x) => x + 1);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    esp.textContent = ate;
    const marca = document.createElement("span");
    marca.textContent = "​";
    esp.appendChild(marca);
    const rr = r.getBoundingClientRect();
    const m = marca.getBoundingClientRect();
    const x0 = m.left - rr.left;
    const y0 = m.top - rr.top + 10;
    [...extra].slice(0, 24).forEach((ch, i) => {
      if (!ch.trim()) return;
      const el = document.createElement("span");
      el.textContent = ch;
      pil.appendChild(el);
      letras.current.push({
        el,
        x: x0 + 4 + i * 9,
        y: y0,
        vx: -40 + Math.random() * 150,
        vy: -150 - Math.random() * 110,
        r: 0,
        vr: (Math.random() - 0.5) * 720,
        rest: 0,
        hits: 0,
      });
    });
    animarLetras();
  };

  const mudou = (v: string) => {
    if (v.length > LIMITE) {
      const dentro = v.slice(0, LIMITE);
      setTexto(dentro);
      largar(v.slice(LIMITE), dentro);
    } else setTexto(v);
  };

  const atualizar = (id: number, p: Partial<Msg>) => setMsgs((m) => m.map((x) => (x.id === id ? { ...x, ...p } : x)));

  const enviar = (pergunta: string) => {
    const q = pergunta.trim().slice(0, LIMITE);
    if (!q || ocupado) return;
    const id = ++idRef.current;
    const res = procurar(q, ultimo.current);
    if (res.item) ultimo.current = res.item;
    const resposta = res.item ? res.item.r.map((r) => r[idioma]).join("\n") : SEM_RESPOSTA[idioma];
    const palavras = resposta.split(/( |\n)/).filter((x) => x !== " " && x !== "");
    const sug = res.sugestoes.map((i) => ({ chave: i.p["pt-PT"], p: i.p }));
    setMsgs((m) => [...m.slice(-5), { id, q, palavras: [], estado: "pensa", sug, sem: !res.item, tema: res.item?.p["pt-PT"] }]);
    if (!res.item) registar({ tipo: "sem_resposta", pergunta: q, idioma });
    setTexto("");
    setAviso(null);
    setOcupado(true);
    timers.current.push(
      setTimeout(() => {
        atualizar(id, { estado: "escreve" });
        palavras.forEach((_, i) =>
          timers.current.push(
            setTimeout(() => {
              const fim = i === palavras.length - 1;
              atualizar(id, { palavras: palavras.slice(0, i + 1), ...(fim ? { estado: "fim" as const } : {}) });
              if (fim) setOcupado(false);
            }, i * 34),
          ),
        );
      }, 850),
    );
  };

  const parar = () => {
    limpar();
    setMsgs((m) => m.map((x) => (x.estado !== "fim" ? { ...x, estado: "fim", parou: true } : x)));
    setOcupado(false);
  };

  const novaConversa = () => {
    limpar();
    setMsgs([]);
    setOcupado(false);
    ultimo.current = null;
  };

  const comecarGravar = async () => {
    const Ctor = ctorVoz();
    if (!Ctor) return;
    setAviso(null);
    fatal.current = false;
    try {
      const st = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.current = st;
      const ac = new AudioContext();
      ctx.current = ac;
      const an = ac.createAnalyser();
      an.fftSize = 256;
      ac.createMediaStreamSource(st).connect(an);
      const dados = new Uint8Array(an.frequencyBinCount);
      const tick = () => {
        an.getByteTimeDomainData(dados);
        let max = 0;
        for (let i = 0; i < dados.length; i++) max = Math.max(max, Math.abs(dados[i] - 128) / 128);
        nivel.current = Math.min(1, max * 2.4);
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
      r.onerror = (e) => {
        const code = e.error;
        if (code === "no-speech" || code === "aborted") return;
        fatal.current = true;
        const t = code === "not-allowed" || code === "service-not-allowed" ? (eBrave() ? T.semVoz : T.negado) : code === "audio-capture" ? T.semMic : eBrave() ? T.semVoz : T.rede;
        fecharVoz();
        setAviso({ tipo: "erro", texto: t[idioma] });
      };
      r.onend = () => {
        if (fatal.current || !rec.current) return;
        try {
          r.start();
        } catch {
          /* já a correr */
        }
      };
      rec.current = r;
      r.start();
      setVoz(true);
    } catch (e) {
      fecharVoz();
      const nome = (e as { name?: string }).name;
      setAviso({ tipo: "erro", texto: (nome === "NotFoundError" ? T.semMic : T.negado)[idioma] });
    }
  };

  const tocarMic = async () => {
    if (ocupado) return;
    if (!ctorVoz() || eBrave()) {
      setAviso({ tipo: "erro", texto: T.semVoz[idioma] });
      return;
    }
    let estado: string = "prompt";
    try {
      const p = await navigator.permissions.query({ name: "microphone" as PermissionName });
      estado = p.state;
    } catch {
      /* alguns browsers não expõem a permissão */
    }
    // mesmo "bloqueado" tenta pedir: alguns browsers voltam a mostrar o aviso deles; se não, aparece a explicação
    if (estado === "denied" || estado === "granted") comecarGravar();
    else setAviso({ tipo: "pedir", texto: "" });
  };

  const enviarVoz = () => {
    const q = ouvidoRef.current;
    fecharVoz();
    if (q) enviar(q);
  };

  const pronto = ocupado || !!texto.trim();
  const restam = LIMITE - texto.length;
  const perto = restam <= PERTO && restam > 0;
  const cheio = restam <= 0;

  return (
    <section className="assist" aria-label="Assistente" ref={raiz}>
      <div className="assist-card" ref={cartao}>
        <header className="assist-topo">
          <span className="assist-av">
            <Logo tamanho={20} />
          </span>
          <span className="assist-tit">
            <b>{T.nome[idioma]}</b>
            <small>
              <i /> {T.estado[idioma]}
            </small>
          </span>
          {msgs.length > 0 && (
            <button className="assist-nova" onClick={novaConversa}>
              {T.nova[idioma]}
            </button>
          )}
        </header>

        <div className="assist-msgs" ref={rolo} aria-live="polite">
          {!msgs.length ? (
            <div className="assist-vazio">
              <h2>{T.titulo[idioma]}</h2>
              <p>{T.sub[idioma]}</p>
              <div className="assist-grelha">
                {SUGESTOES.map((s, i) => (
                  <button key={i} onClick={() => enviar(s.p[idioma])}>
                    {s.p[idioma]}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            msgs.map((m) => (
              <div key={m.id} className="assist-par">
                <motion.div className="eu" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
                  {m.q}
                </motion.div>
                <div className="linha-ia">
                  <span className="mini-av">
                    <Logo tamanho={14} />
                  </span>
                  <div className="ia">
                    {m.estado === "pensa" ? (
                      <PontosGoo />
                    ) : (
                      <p>
                        {m.palavras.map((w, i) =>
                          w === "\n" ? (
                            <br key={i} />
                          ) : (
                            <motion.span key={i} className="wd" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
                              {w}{" "}
                            </motion.span>
                          ),
                        )}
                      </p>
                    )}
                    {m.estado === "fim" && !m.parou && (
                      <>
                        {m.sug.length > 0 && (
                          <div className="rel">
                            <span>{m.sem ? T.tentar[idioma] : T.relacionado[idioma]}</span>
                            <div>
                              {m.sug.map((s) => (
                                <button key={s.chave} onClick={() => enviar(s.p[idioma])}>
                                  {s.p[idioma]}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                        {!m.sem && <Voto
                            voto={m.voto}
                            onVotar={(v) => {
                              const novo = m.voto === v ? undefined : v;
                              atualizar(m.id, { voto: novo });
                              if (novo) registar({ tipo: "voto", voto: novo, tema: m.tema, pergunta: novo === "down" ? m.q : undefined, idioma });
                            }}
                          />}
                        {m.sem && (
                          <a className="rel-gh" href={`${GITHUB_URL}/issues/new/choose`} target="_blank" rel="noreferrer">
                            {T.abrir[idioma]} ↗
                          </a>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <AnimatePresence>
          {aviso && !voz && (
            <motion.div className={`assist-aviso ${aviso.tipo}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="alert">
              {aviso.tipo === "pedir" ? (
                <>
                  <b>{T.pedTit[idioma]}</b>
                  <span>{T.pedTxt[idioma]}</span>
                  <div className="acoes">
                    <button className="vcancel" onClick={() => setAviso(null)}>
                      {T.agoraNao[idioma]}
                    </button>
                    <button className="vsend" onClick={comecarGravar}>
                      {T.permitir[idioma]}
                    </button>
                  </div>
                </>
              ) : (
                <span>{aviso.texto}</span>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <VozBrilho nivel={nivel} ativo={voz} processando={ocupado}>
        {voz ? (
          <div className="pb voz">
            <div className="voz-topo">
              <span className="rec" aria-hidden="true" />
              <span className="tempo">
                {String(Math.floor(seg / 60)).padStart(2, "0")}:{String(seg % 60).padStart(2, "0")}
              </span>
              <span className="legenda">{ouvido || T.ouvir[idioma]}</span>
            </div>
            <div className="voz-acoes">
              <button className="vcancel" onClick={fecharVoz}>
                {T.cancelar[idioma]}
              </button>
              <button className="vsend" onClick={enviarVoz} disabled={!ouvido}>
                {T.send[idioma]}
              </button>
            </div>
          </div>
        ) : (
          <div className={`pb ${perto ? "perto" : ""} ${cheio ? "cheio" : ""}`}>
            <div className="campo">
              <div className="espelho" ref={espelho} aria-hidden="true" />
              <textarea
                ref={campo}
                rows={1}
                value={texto}
                placeholder={T.ph[idioma]}
                aria-label={T.ph[idioma]}
                onChange={(e) => mudou(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    enviar(texto);
                  }
                }}
              />
            </div>
            <motion.span
              className="medidor"
              title={T.limite[idioma]}
              animate={{ opacity: texto ? 1 : 0, x: abanao ? [0, -3, 3, -2, 2, 0] : 0 }}
              key={`m${abanao}`}
              transition={{ duration: 0.35 }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle className="trilho" cx="12" cy="12" r="9" />
                <circle className="enche" cx="12" cy="12" r="9" pathLength="1" style={{ strokeDasharray: "1 1", strokeDashoffset: 1 - texto.length / LIMITE }} />
              </svg>
              {(perto || cheio) && <b>{restam}</b>}
            </motion.span>
            {vozOk && (
              <button className="mic" aria-label={T.mic[idioma]} title={T.mic[idioma]} onClick={tocarMic} disabled={ocupado}>
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="9" y="3" width="6" height="12" rx="3" />
                  <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
                </svg>
              </button>
            )}
            <button className={`send ${pronto ? "ready" : ""}`} aria-label={ocupado ? T.stop[idioma] : T.send[idioma]} onClick={() => (ocupado ? parar() : enviar(texto))}>
              <motion.i animate={{ scale: ocupado ? 0 : 1, rotate: ocupado ? 90 : 0 }} className="seta">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
                  <path d="M12 19V5M6 11l6-6 6 6" />
                </svg>
              </motion.i>
              <motion.i animate={{ scale: ocupado ? 1 : 0 }} className="quad" />
            </button>
          </div>
        )}
        </VozBrilho>
      </div>
      <p className="assist-nota">{T.nota[idioma]}</p>
      <div className="assist-pilha" ref={pilha} aria-hidden="true" />
    </section>
  );
}
