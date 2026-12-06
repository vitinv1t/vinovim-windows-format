import type { NomeIcone } from "@/components/Icon";

export const MODOS = [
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

export const VERIFICA: { icone: NomeIcone; titulo: string; texto: string }[] = [
  { icone: "hardDrive", titulo: "Espaço em disco", texto: "Pelo menos 15 GB livres para a partição temporária e para a instalação." },
  { icone: "battery", titulo: "Energia", texto: "Num portátil, só avança ligado ao carregador. Uma bateria vazia a meio deixaria o PC sem sistema." },
  { icone: "cpu", titulo: "Arquitetura", texto: "Distingue x64 de ARM64 e recusa uma ISO que não corresponda ao processador." },
  { icone: "key", titulo: "Chave de ativação", texto: "Mostra a chave gravada na placa-mãe e o estado da licença digital, para copiar ou guardar antes de formatar." },
  { icone: "activity", titulo: "Saúde do disco", texto: "Lê o estado do disco físico. Se estiver a falhar, avisa que formatar não o resolve." },
  { icone: "lock", titulo: "BitLocker", texto: "Deteta a criptografia, guarda a chave de recuperação e suspende-a durante os reinícios." },
];

export const APP: [string, string][] = [
  ["4 passos guiados", "Diagnóstico, modo, imagem ISO e confirmação. Cada passo explica o que vai acontecer."],
  ["ISO dentro da app", "Descarrega a ISO oficial na própria app, ou arraste, escolha ou cole (Ctrl+V) uma que já tenha."],
  ["Copiar relatório", "Junta diagnóstico, ISO e registo num só texto para pedir ajuda, sem a chave do Windows."],
  ["Cópia de segurança", "Guarda drivers, Wi-Fi e a chave do BitLocker, e avisa quantos GB pessoais só existem no disco do Windows."],
  ["Notificações", "Centro de notificações e avisos; cada tipo pode ser ligado ou desligado."],
  ["4 idiomas", "Português, inglês, espanhol e português do Brasil, a mudar sem reiniciar."],
  ["Resumo no fim", "No fim mostra os passos concluídos e quanto tempo demorou."],
  ["Atualizações e atalhos", "Avisa quando há versão nova e tem atalhos de teclado para tudo."],
];

export const PERGUNTAS = [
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

