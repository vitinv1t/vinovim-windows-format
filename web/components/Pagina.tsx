"use client";

import { ComoFunciona } from "./ComoFunciona";
import { DownloadPainel } from "./DownloadPainel";
import { Footer } from "./Footer";
import { Hero } from "./Hero";
import { Icon, type NomeIcone } from "./Icon";
import { Nav } from "./Nav";
import { Reveal } from "./Reveal";
import { useT } from "./Idioma";
import { GITHUB_URL } from "@/lib/config";
import type { Release } from "@/lib/release";

const MODOS = [
  {
    nome: "Formatação limpa",
    tag: "Modo 1 · partição temporária",
    oQue: "Cria a partição VINOVIM_BOOT, arranca no instalador oficial e instala do zero. O equivalente a formatar com pen-drive.",
    apaga: "Tudo",
    reinicia: "Sim, pelo instalador",
    iso: "Sim",
  },
  {
    nome: "Reinstalação direta",
    tag: "Modo 2 · setup.exe",
    oQue: "Corre o instalador oficial a partir do próprio Windows. Escolhe entre limpa ou manter os ficheiros pessoais.",
    apaga: "Tudo, ou só programas",
    reinicia: "Sim, sozinho",
    iso: "Sim",
  },
  {
    nome: "Reparar o sistema",
    tag: "Modo 3 · DISM · SFC · WinRE",
    oQue: "Corrige a imagem do Windows e reativa a recuperação, para o \"Repor este PC\" voltar a funcionar.",
    apaga: "Nada",
    reinicia: "No fim",
    iso: "Opcional",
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
    "Funciona em PCs com BIOS antiga (Legacy)?",
    "Sim. A app deteta UEFI ou BIOS Legacy e configura o arranque de acordo. Em discos MBR com 4 partições primárias, o Modo 1 não consegue criar a partição: use o Modo 2.",
  ],
];

export function Pagina({ release }: { release: Release | null }) {
  const t = useT();

  return (
    <>
      <Nav />
      <main>
        <Hero release={release} />

        <div className="wrap">
          <Reveal className="numeros">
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

        <section id="como-funciona">
          <div className="wrap">
            <Reveal className="cab">
              <div>
                <div className="rot">
                  <i /> {t("Como funciona sem pen-drive")}
                </div>
                <h2>
                  {t("O pen-drive passa a ser")} <em>{t("uma partição.")}</em>
                </h2>
              </div>
              <p>
                {t("Em vez de copiar o instalador para um pen-drive, a app guarda-o numa pequena partição do próprio disco e diz ao Windows para arrancar por ela uma única vez.")}
              </p>
            </Reveal>
            <ComoFunciona />
          </div>
        </section>

        <section id="modos">
          <div className="wrap">
            <Reveal className="cab">
              <div>
                <div className="rot">
                  <i /> {t("Três modos")}
                </div>
                <h2>
                  {t("Escolha o que")} <em>{t("o PC precisa.")}</em>
                </h2>
              </div>
              <p>{t("Formatar do zero, reinstalar sem sair do Windows, ou só reparar. A app recomenda e explica cada um.")}</p>
            </Reveal>
            <Reveal className="modos">
              {MODOS.map((m, i) => (
                <article key={m.nome} className={`modo ${i === 0 ? "dest" : ""}`}>
                  {i === 0 && <span className="sel">{t("Recomendado")}</span>}
                  <div className="num">0{i + 1}</div>
                  <h3>{t(m.nome)}</h3>
                  <p>{t(m.oQue)}</p>
                  <dl>
                    <dt>{t("Apaga")}</dt>
                    <dd>{t(m.apaga)}</dd>
                    <dt>{t("Reinicia")}</dt>
                    <dd>{t(m.reinicia)}</dd>
                    <dt>{t("Precisa de ISO")}</dt>
                    <dd>{t(m.iso)}</dd>
                  </dl>
                </article>
              ))}
            </Reveal>
          </div>
        </section>

        <section id="seguranca">
          <div className="wrap">
            <Reveal className="cab">
              <div>
                <div className="rot">
                  <i /> {t("Antes de mexer em nada")}
                </div>
                <h2>
                  {t("Diagnóstico primeiro,")} <em>{t("confirmação depois.")}</em>
                </h2>
              </div>
              <p>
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

        <section id="download">
          <div className="wrap">
            <Reveal className="dl">
              <DownloadPainel release={release} />
            </Reveal>
            <div className="nota">
              <Icon nome="alert" tamanho={18} />
              <p>
                <b>{t("Ainda sem assinatura digital.")}</b>{" "}
                {t("O Windows pode mostrar o aviso do SmartScreen. Escolha \"Mais informações\" e \"Executar mesmo assim\", ou confirme o ficheiro com o SHA256SUMS.txt.")}
              </p>
            </div>
          </div>
        </section>

        <section id="perguntas">
          <div className="wrap">
            <Reveal className="cab">
              <div>
                <div className="rot">
                  <i /> {t("Perguntas")}
                </div>
                <h2>
                  {t("Antes de")} <em>{t("formatar.")}</em>
                </h2>
              </div>
              <p>
                {t("Não encontrou a resposta? Abra uma questão no")} <a href={`${GITHUB_URL}/issues`}>GitHub</a>.
              </p>
            </Reveal>
            <div className="faq">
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
