"use client";

import { ComoFunciona } from "./ComoFunciona";
import { Footer } from "./Footer";
import { EdHero } from "./EdHero";
import { EdTopo } from "./EdTopo";
import { Indice } from "./Indice";
import { AppPreview } from "./AppPreview";
import { rasgado } from "@/lib/rasgado";
import { Icon, LogoPilula, type NomeIcone } from "./Icon";
import { Reveal } from "./Reveal";
import { BotaoLuz } from "./BotaoLuz";
import { Intro } from "./Intro";
import { Gigante } from "./Gigante";
import { Titulo } from "./Titulo";
import { Inclinar } from "./Inclinar";
import { Cartoes } from "./Cartoes";
import { Linha } from "./Linha";
import { AjudaDemo, AJUDA_PONTOS } from "./AjudaDemo";
import { useIdioma, useT } from "./Idioma";
import type { Release } from "@/lib/release";

const MODOS = [
  {
    nome: "Formatação limpa",
    tag: "Modo 1 · partição temporária",
    oQue: "Cria a partição VINOVIM_BOOT, arranca no instalador oficial e instala do zero. O equivalente a formatar com pen-drive.",
    apaga: "Tudo",
    reinicia: "Sim, pelo instalador",
    iso: "Sim",
    icone: "hardDrive" as NomeIcone,
    ideal: "O PC está lento, cheio de lixo ou vai ser vendido.",
    nivel: [3, 2, 2],
  },
  {
    nome: "Reinstalação direta",
    tag: "Modo 2 · setup.exe",
    oQue: "Corre o instalador oficial a partir do próprio Windows. Escolhe entre limpa ou manter os ficheiros pessoais.",
    apaga: "Tudo, ou só programas",
    reinicia: "Sim, sozinho",
    iso: "Sim",
    icone: "rotate" as NomeIcone,
    ideal: "Quer renovar o Windows mas manter os seus ficheiros.",
    nivel: [2, 2, 2],
  },
  {
    nome: "Reparar o sistema",
    tag: "Modo 3 · DISM · SFC · WinRE",
    oQue: "Corrige a imagem do Windows e reativa a recuperação, para o \"Repor este PC\" voltar a funcionar.",
    apaga: "Nada",
    reinicia: "No fim",
    iso: "Opcional",
    icone: "wrench" as NomeIcone,
    ideal: "O \"Repor este PC\" falha ou o Windows dá erros estranhos.",
    nivel: [1, 1, 1],
  },
];

const VERIFICA: { icone: NomeIcone; titulo: string; texto: string }[] = [
  { icone: "hardDrive", titulo: "Espaço em disco", texto: "Pelo menos 15 GB livres para a partição temporária e para a instalação." },
  { icone: "battery", titulo: "Energia", texto: "Num portátil, só avança ligado ao carregador. Uma bateria vazia a meio deixaria o PC sem sistema." },
  { icone: "cpu", titulo: "Arquitetura", texto: "Distingue x64 de ARM64 e recusa uma ISO que não corresponda ao processador." },
  { icone: "key", titulo: "Chave de ativação", texto: "Mostra a chave gravada na placa-mãe e o estado da licença digital, para copiar ou guardar antes de formatar." },
  { icone: "activity", titulo: "Saúde do disco", texto: "Lê o estado do disco físico. Se estiver a falhar, avisa que formatar não o resolve." },
  { icone: "lock", titulo: "BitLocker", texto: "Deteta a criptografia, guarda a chave de recuperação e suspende-a durante os reinícios." },
];

const APP: [string, string][] = [
  ["4 passos guiados", "Diagnóstico, modo, imagem ISO e confirmação. Cada passo explica o que vai acontecer."],
  ["ISO dentro da app", "Descarrega a ISO oficial na própria app, ou arraste, escolha ou cole (Ctrl+V) uma que já tenha."],
  ["Copiar relatório", "Junta diagnóstico, ISO e registo num só texto para pedir ajuda, sem a chave do Windows."],
  ["Cópia de segurança", "Guarda drivers, Wi-Fi e a chave do BitLocker, e avisa quantos GB pessoais só existem no disco do Windows."],
  ["Notificações", "Centro de notificações e avisos; cada tipo pode ser ligado ou desligado."],
  ["4 idiomas", "Português, inglês, espanhol e português do Brasil, a mudar sem reiniciar."],
  ["Resumo no fim", "No fim mostra os passos concluídos e quanto tempo demorou."],
  ["Atualizações e atalhos", "Avisa quando há versão nova e tem atalhos de teclado para tudo."],
];

const RASGO = {
  a: rasgado(7),
  b: rasgado(19),
  c: rasgado(31),
  d: rasgado(43),
  e: rasgado(57),
  f: rasgado(71),
  g: rasgado(83),
};

const PERGUNTAS = [
  [
    "Preciso mesmo de não ter pen-drive?",
    "Não. A app serve para quem não tem pen-drive, mas também é útil para quem tem e não quer mexer na BIOS ou na ordem de arranque.",
  ],
  [
    "De onde vem o Windows instalado?",
    "Da ISO oficial que descarrega nos servidores da Microsoft. A app não modifica a imagem do Windows: só a copia para o disco e abre o instalador oficial.",
  ],
  [
    "O Windows fica ativado depois de formatar?",
    "Se o Windows estava ativado com licença digital ou chave gravada na placa-mãe, volta a ativar sozinho ao ligar à internet. A app mostra a chave antes de começar, para a guardar.",
  ],
  [
    "E se algo correr mal a meio?",
    "Antes de reiniciar, qualquer erro desfaz a partição temporária. Se o instalador for cancelado, abra a app outra vez: ela deteta a partição VINOVIM_BOOT e deixa reiniciar no instalador ou removê-la.",
  ],
  [
    "O Windows mostra um aviso do SmartScreen. É normal?",
    "Sim, enquanto o executável não tiver assinatura digital. Pode confirmar que o ficheiro é original comparando o hash com o SHA256SUMS.txt publicado em cada versão.",
  ],
  [
    "Funciona em telemóvel, Mac ou Linux?",
    "Não. O Vinovim Windows Format é só para computadores com Windows 10 ou 11 (x64 e ARM64). O site pode ser consultado no telemóvel, mas a app não corre lá.",
  ],
  [
    "Funciona em PCs com BIOS antiga (Legacy)?",
    "Sim. A app deteta UEFI ou BIOS Legacy e configura o arranque de acordo. Em discos MBR com 4 partições primárias, o Modo 1 não consegue criar a partição: use o Modo 2.",
  ],
];

export function Pagina({ release }: { release: Release | null }) {
  const t = useT();
  const { idioma } = useIdioma();

  return (
    <>
      <Intro />
      <EdTopo />
      <Indice />
      <main className="ed">
        <EdHero release={release} />

        {/* Intro, em papel */}
        <section className="ed-s ed-pap ed-rasga" style={{ clipPath: RASGO.a }}>
          <div className="wrap">
            <Reveal>
              <p className="ed-frase">
                <span className="cap">{t("O pen-drive passa a ser")}</span> <em>{t("uma partição.")}</em>
              </p>
              <p className="ed-sub">
                {t("Em vez de copiar o instalador para um pen-drive, a app guarda-o numa pequena partição do próprio disco e diz ao Windows para arrancar por ela uma única vez.")}
              </p>
            </Reveal>
            <Reveal className="ed-nums">
              <div>
                <b>0</b>
                <span>{t("pen-drives necessários")}</span>
              </div>
              <div>
                <b>3</b>
                <span>{t("modos: formatar, reinstalar, reparar")}</span>
              </div>
              <div>
                <b>
                  15<i>+</i>
                </b>
                <span>{t("verificações antes de tocar no disco")}</span>
              </div>
              <div>
                <b>
                  8<i>GB</i>
                </b>
                <span>{t("de partição temporária, removida no fim")}</span>
              </div>
            </Reveal>
          </div>
        </section>

        {/* II · Como funciona, em escuro */}
        <section id="como-funciona" className="ed-s ed-esc ed-rasga" style={{ clipPath: RASGO.b }}>
          <Gigante>{t("Partição")}</Gigante>
          <div className="wrap">
            <Reveal className="ed-cab">
              <span className="ed-n">II</span>
              <Titulo className="ed-h" texto={t("Como funciona sem pen-drive")} />
            </Reveal>
            <Cartoes />
            <ComoFunciona />
          </div>
        </section>

        {/* III · Modos, em papel */}
        <section id="modos" className="ed-s ed-pap ed-rasga" style={{ clipPath: RASGO.c }}>
          <div className="wrap">
            <Reveal className="ed-cab">
              <span className="ed-n">III</span>
              <Titulo className="ed-h" texto={t("Escolha o que")} em={t("o PC precisa.")} />
              <p className="ed-sub">{t("Formatar do zero, reinstalar sem sair do Windows, ou só reparar. A app recomenda e explica cada um.")}</p>
            </Reveal>
            <div className="mc">
              {MODOS.map((m, i) => (
                <Reveal key={m.nome} className={`mc-c${i === 0 ? " rec" : ""}`} atraso={i * 0.1}>
                  <div className="mc-topo">
                    <span className="mc-ic">
                      <Icon nome={m.icone} tamanho={22} />
                    </span>
                    {i === 0 ? <span className="mc-tag">{t("Recomendado")}</span> : <span className="mc-num">{["I", "II", "III"][i]}</span>}
                  </div>
                  <h3>{t(m.nome)}</h3>
                  <small>{t(m.tag)}</small>
                  <p>{t(m.oQue)}</p>
                  <div className="mc-ideal">
                    <b>{t("Ideal quando")}</b>
                    <span>{t(m.ideal)}</span>
                  </div>
                  <dl>
                    {[
                      [t("Apaga"), t(m.apaga), m.nivel[0]],
                      [t("Reinicia"), t(m.reinicia), m.nivel[1]],
                      [t("Precisa de ISO"), t(m.iso), m.nivel[2]],
                    ].map(([k, v, n]) => (
                      <div key={String(k)} className="mc-l">
                        <dt>{k}</dt>
                        <dd>
                          <i className={`mc-p n${n}`} aria-hidden="true" />
                          {v}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </Reveal>
              ))}
            </div>
            <p className="mc-nota">{t("Não sabe qual escolher? A app faz o diagnóstico e recomenda o modo certo para o seu PC.")}</p>
          </div>
        </section>

        {/* IV · Segurança, em escuro */}
        <section id="seguranca" className="ed-s ed-esc ed-rasga" style={{ clipPath: RASGO.d }}>
          <Gigante>{t("Segurança")}</Gigante>
          <div className="wrap">
            <Reveal className="ed-cab">
              <span className="ed-n">IV</span>
              <Titulo className="ed-h" texto={t("Diagnóstico primeiro,")} em={t("confirmação depois.")} />
              <p className="ed-sub">
                {t("Cria um ponto de restauro, mostra um registo em tempo real e só altera o disco depois de escrever FORMATAR. Há também um modo de teste que não altera nada.")}
              </p>
            </Reveal>
            <div className="diag">
              {VERIFICA.map((v) => (
                <Reveal key={v.titulo}>
                  <span className="i">
                    <Icon nome={v.icone} tamanho={20} />
                  </span>
                  <h3>{t(v.titulo)}</h3>
                  <p>{t(v.texto)}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* V · A aplicação, em escuro pintado */}
        <section id="aplicacao" className="ed-s ed-pint ed-rasga" style={{ clipPath: RASGO.e }}>
          <div className="wrap">
            <Reveal className="ed-cab">
              <span className="ed-n">V</span>
              <Titulo className="ed-h" texto={t("Tudo o que a app faz")} />
            </Reveal>
            <Inclinar className="ed-janela-g">
              <AppPreview />
            </Inclinar>
            <div className="ed-app">
              {APP.map(([titulo, texto], i) => (
                <Reveal key={titulo} className="ed-app-i" atraso={(i % 4) * 0.08}>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <h3>{t(titulo)}</h3>
                  <p>{t(texto)}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* VI · Ajuda, em papel, com o assistente completo */}
        <section id="ajuda" className="ed-s ed-pap ed-rasga" style={{ clipPath: RASGO.f }}>
          <div className="wrap">
            <Reveal className="ed-cab">
              <span className="ed-n">VI</span>
              <Titulo className="ed-h" texto={t("Dúvidas?")} em={t("Pergunte ao assistente.")} />
              <p className="ed-sub">
                {t("Escreva ou fale. Responde com base nos guias da app, sem IA externa, e diz-lhe o que fazer em cada problema.")}
              </p>
            </Reveal>
            <Reveal className="ajd">
              <div className="ajd-l">
                <span className="ajd-k">{t("Assistente da app")}</span>
                <h3>{t("Tudo num só sítio.")}</h3>
                <p>{t("Assistente por texto e voz, e guias passo a passo.")}</p>
                <ul>
                  {AJUDA_PONTOS.map((p) => (
                    <li key={p.titulo}>
                      <span><Icon nome={p.icone} tamanho={18} /></span>
                      <div>
                        <b>{t(p.titulo)}</b>
                        <small>{t(p.texto)}</small>
                      </div>
                    </li>
                  ))}
                </ul>
                <BotaoLuz onClick={() => { window.location.href = "/ajuda"; }}>{t("Abrir a Ajuda")}</BotaoLuz>
              </div>
              <div className="ajd-r">
                <AjudaDemo />
              </div>
            </Reveal>
          </div>
        </section>

        {/* VII · Descarregar, em escuro */}
        <section id="download" className="ed-s ed-esc ed-rasga" style={{ clipPath: RASGO.g }}>
          <Gigante>Windows</Gigante>
          <div className="wrap">
            <Reveal className="ed-cab">
              <span className="ed-n">VII</span>
            </Reveal>
            <Linha />
            <Reveal className="ed-embreve">
              <LogoPilula />
              <h3>{t("Em breve.")}</h3>
              <p>{t("Estamos a acabar os últimos detalhes. A primeira versão pública chega muito em breve.")}</p>
            </Reveal>
          </div>
        </section>

        {/* VIII · Perguntas, em papel */}
        <section id="perguntas" className="ed-s ed-pap ed-rasga" style={{ clipPath: rasgado(97) }}>
          <div className="wrap">
            <Reveal className="ed-cab">
              <span className="ed-n">VIII</span>
              <Titulo className="ed-h" texto={t("Antes de")} em={t("formatar.")} />
              <p className="ed-sub">
                {t("Não encontrou a resposta? Pergunte ao assistente, em Ajuda.")}
              </p>
            </Reveal>
            <div className="ed-faq">
              {PERGUNTAS.map(([p, r]) => (
                <details key={p}>
                  <summary>
                    {t(p)}
                    <Icon nome="plus" tamanho={18} />
                  </summary>
                  <p>{t(r)}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
