import type { Idioma } from "./i18n";

export type L4 = Record<Idioma, string>;
export type Item = { p: L4; r: L4[]; kw?: string };

export const ITENS: Item[] = [
  {
    kw: "bitlocker cifrado cifrada encriptado encriptacao criptografado criptografia encrypted encryption cifrado chave recuperacao recovery key clave",
    p: {
      "pt-PT": "O disco está cifrado com BitLocker",
      en: "The disk is encrypted with BitLocker",
      es: "El disco está cifrado con BitLocker",
      "pt-BR": "O disco está criptografado com BitLocker",
    },
    r: [
      {
        "pt-PT": "A app avisa porque, com a unidade cifrada, não é possível reduzir a partição nem preparar o arranque.",
        en: "The app warns you because, with the drive encrypted, the partition can't be shrunk and boot can't be prepared.",
        es: "La app avisa porque, con la unidad cifrada, no se puede reducir la partición ni preparar el arranque.",
        "pt-BR": "O app avisa porque, com a unidade criptografada, não dá para reduzir a partição nem preparar a inicialização.",
      },
      {
        "pt-PT": "Guarde a chave de recuperação (conta Microsoft em account.microsoft.com/devices/recoverykey) antes de continuar.",
        en: "Save your recovery key (Microsoft account at account.microsoft.com/devices/recoverykey) before continuing.",
        es: "Guarda la clave de recuperación (cuenta Microsoft en account.microsoft.com/devices/recoverykey) antes de continuar.",
        "pt-BR": "Guarde a chave de recuperação (conta Microsoft em account.microsoft.com/devices/recoverykey) antes de continuar.",
      },
      {
        "pt-PT": "Em Definições > Privacidade e segurança > Encriptação do dispositivo (ou no Painel de Controlo > BitLocker), desative o BitLocker e aguarde que a desencriptação termine. Volte a abrir a app e execute o diagnóstico.",
        en: "In Settings > Privacy & security > Device encryption (or Control Panel > BitLocker), turn BitLocker off and wait for decryption to finish. Reopen the app and run the diagnostic again.",
        es: "En Configuración > Privacidad y seguridad > Cifrado del dispositivo (o Panel de control > BitLocker), desactiva BitLocker y espera a que termine el descifrado. Vuelve a abrir la app y ejecuta el diagnóstico.",
        "pt-BR": "Em Configurações > Privacidade e segurança > Criptografia do dispositivo (ou Painel de Controle > BitLocker), desative o BitLocker e aguarde a descriptografia terminar. Abra o app de novo e rode o diagnóstico.",
      },
    ],
  },
  {
    kw: "mbr 4 particoes partitions particiones gpt primarias primary vinovim_boot particao partition",
    p: {
      "pt-PT": "Disco MBR com 4 partições",
      en: "MBR disk with 4 partitions",
      es: "Disco MBR con 4 particiones",
      "pt-BR": "Disco MBR com 4 partições",
    },
    r: [
      {
        "pt-PT": "Um disco MBR só admite 4 partições primárias. Se já estão ocupadas, a app não consegue criar a partição temporária VINOVIM_BOOT.",
        en: "An MBR disk allows only 4 primary partitions. If they are all used, the app can't create the temporary VINOVIM_BOOT partition.",
        es: "Un disco MBR solo admite 4 particiones primarias. Si ya están ocupadas, la app no puede crear la partición temporal VINOVIM_BOOT.",
        "pt-BR": "Um disco MBR só aceita 4 partições primárias. Se todas já estão em uso, o app não consegue criar a partição temporária VINOVIM_BOOT.",
      },
      {
        "pt-PT": "Abra a Gestão de Discos (diskmgmt.msc) e elimine uma partição de recuperação do fabricante que já não precise, sem dados seus.",
        en: "Open Disk Management (diskmgmt.msc) and delete a manufacturer recovery partition you no longer need, with none of your data on it.",
        es: "Abre Administración de discos (diskmgmt.msc) y elimina una partición de recuperación del fabricante que ya no necesites y sin datos tuyos.",
        "pt-BR": "Abra o Gerenciamento de Disco (diskmgmt.msc) e exclua uma partição de recuperação do fabricante que você não precisa mais, sem dados seus.",
      },
      {
        "pt-PT": "Alternativa: converta o disco para GPT com a ferramenta oficial mbr2gpt (só em Windows 10 ou 11 já instalado e com BIOS em modo UEFI disponível). Faça cópia de segurança antes.",
        en: "Alternative: convert the disk to GPT with Microsoft's mbr2gpt tool (only on an installed Windows 10/11 with UEFI mode available). Back up first.",
        es: "Alternativa: convierte el disco a GPT con la herramienta oficial mbr2gpt (solo con Windows 10/11 instalado y modo UEFI disponible). Haz una copia de seguridad antes.",
        "pt-BR": "Alternativa: converta o disco para GPT com a ferramenta oficial mbr2gpt (só em Windows 10/11 instalado e com modo UEFI disponível). Faça backup antes.",
      },
    ],
  },
  {
    kw: "iso rejeitada rejeitado errada wrong arquitetura architecture arquitectura idioma language hash integridade integrity x64 arm64 descarregar baixar download",
    p: {
      "pt-PT": "A ISO é rejeitada (arquitetura, idioma ou hash)",
      en: "The ISO is rejected (architecture, language or hash)",
      es: "La ISO se rechaza (arquitectura, idioma o hash)",
      "pt-BR": "A ISO é rejeitada (arquitetura, idioma ou hash)",
    },
    r: [
      {
        "pt-PT": "A app confirma que a ISO tem a mesma arquitetura (x64 ou ARM64) do PC e verifica a integridade. Uma ISO incompleta ou de outra arquitetura é recusada.",
        en: "The app checks that the ISO matches your PC's architecture (x64 or ARM64) and verifies its integrity. An incomplete ISO or one for another architecture is refused.",
        es: "La app comprueba que la ISO tenga la misma arquitectura (x64 o ARM64) que el PC y verifica su integridad. Una ISO incompleta o de otra arquitectura se rechaza.",
        "pt-BR": "O app confirma que a ISO tem a mesma arquitetura (x64 ou ARM64) do PC e verifica a integridade. Uma ISO incompleta ou de outra arquitetura é recusada.",
      },
      {
        "pt-PT": "Volte a descarregar a ISO diretamente em microsoft.com/software-download e escolha a edição multilingue da versão que quer instalar.",
        en: "Download the ISO again directly from microsoft.com/software-download and pick the multi-edition image of the version you want.",
        es: "Vuelve a descargar la ISO directamente desde microsoft.com/software-download y elige la edición multiidioma de la versión que quieras instalar.",
        "pt-BR": "Baixe a ISO de novo direto em microsoft.com/software-download e escolha a edição multi-idioma da versão que quer instalar.",
      },
    ],
  },
  {
    kw: "espaco livre disco gb space espacio libre storage poucos pouco armazenamento",
    p: {
      "pt-PT": "Pouco espaço livre no disco",
      en: "Not enough free disk space",
      es: "Poco espacio libre en el disco",
      "pt-BR": "Pouco espaço livre no disco",
    },
    r: [
      {
        "pt-PT": "São precisos cerca de 8 GB livres na unidade do Windows para a partição temporária e os ficheiros de instalação.",
        en: "About 8 GB free on the Windows drive are needed for the temporary partition and the install files.",
        es: "Se necesitan unos 8 GB libres en la unidad de Windows para la partición temporal y los archivos de instalación.",
        "pt-BR": "São necessários cerca de 8 GB livres na unidade do Windows para a partição temporária e os arquivos de instalação.",
      },
      {
        "pt-PT": "Use a Limpeza do disco (cleanmgr) ou mova ficheiros grandes para outro disco. O contador de espaço na app mostra o que sobra.",
        en: "Use Disk Cleanup (cleanmgr) or move large files to another drive. The space meter in the app shows what's left.",
        es: "Usa el Liberador de espacio (cleanmgr) o mueve archivos grandes a otro disco. El medidor de espacio de la app muestra lo que queda.",
        "pt-BR": "Use a Limpeza de Disco (cleanmgr) ou mova arquivos grandes para outro disco. O medidor de espaço no app mostra o que sobra.",
      },
    ],
  },
  {
    kw: "arranque instalador reinicia reiniciar boot restart installer abre windows normal normalmente menu secure uefi inicializacao",
    p: {
      "pt-PT": "O Windows abre outra vez em vez do instalador",
      en: "Windows boots normally instead of the installer",
      es: "Windows arranca normal en vez del instalador",
      "pt-BR": "O Windows abre normalmente em vez do instalador",
    },
    r: [
      {
        "pt-PT": "Reinicie e, se aparecer o menu de arranque, escolha a entrada Vinovim. Se o PC entrar no Windows, abra a app e reinicie a partir do último passo.",
        en: "Restart and, if the boot menu appears, choose the Vinovim entry. If the PC goes into Windows, open the app and restart from the last step.",
        es: "Reinicia y, si aparece el menú de arranque, elige la entrada Vinovim. Si el PC entra en Windows, abre la app y reinicia desde el último paso.",
        "pt-BR": "Reinicie e, se aparecer o menu de inicialização, escolha a entrada Vinovim. Se o PC entrar no Windows, abra o app e reinicie pelo último passo.",
      },
      {
        "pt-PT": "Com o Secure Boot ativo continua a funcionar, mas alguns PCs antigos precisam de modo UEFI sem CSM.",
        en: "It also works with Secure Boot on, but some older PCs need UEFI mode with CSM off.",
        es: "Funciona también con Secure Boot activo, pero algunos PC antiguos necesitan modo UEFI sin CSM.",
        "pt-BR": "Também funciona com Secure Boot ativo, mas alguns PCs antigos precisam de modo UEFI sem CSM.",
      },
    ],
  },
  {
    kw: "smartscreen aviso warning assinatura signature digital desconfia sinatura advertencia firma",
    p: {
      "pt-PT": "O Windows mostra o aviso do SmartScreen",
      en: "Windows shows the SmartScreen warning",
      es: "Windows muestra la advertencia de SmartScreen",
      "pt-BR": "O Windows mostra o aviso do SmartScreen",
    },
    r: [
      {
        "pt-PT": "O instalador ainda não tem assinatura digital paga, por isso o Windows desconfia de ficheiros pouco descarregados. É normal.",
        en: "The installer doesn't have a paid digital signature yet, so Windows distrusts rarely downloaded files. This is normal.",
        es: "El instalador aún no tiene firma digital de pago, por eso Windows desconfía de archivos poco descargados. Es normal.",
        "pt-BR": "O instalador ainda não tem assinatura digital paga, por isso o Windows desconfia de arquivos pouco baixados. É normal.",
      },
      {
        "pt-PT": "Clique em Mais informações > Executar mesmo assim. Pode confirmar o ficheiro comparando o SHA-256 com o SHA256SUMS.txt da página de descarga.",
        en: "Click More info > Run anyway. You can verify the file by comparing its SHA-256 with SHA256SUMS.txt from the download page.",
        es: "Haz clic en Más información > Ejecutar de todas formas. Puedes verificar el archivo comparando su SHA-256 con SHA256SUMS.txt de la página de descarga.",
        "pt-BR": "Clique em Mais informações > Executar assim mesmo. Você pode verificar o arquivo comparando o SHA-256 com o SHA256SUMS.txt da página de download.",
      },
    ],
  },
];


/** Perguntas rápidas e respostas curtas do assistente (além dos problemas acima). */
export const EXTRA: Item[] = [
  {
    kw: "o que e vinovim windows format serve para what is about que es para que sirve funciona how works como",
    p: { "pt-PT": "O que é a Vinovim Windows Format?", en: "What is Vinovim Windows Format?", es: "¿Qué es Vinovim Windows Format?", "pt-BR": "O que é o Vinovim Windows Format?" },
    r: [
      { "pt-PT": "É uma app gratuita que formata e reinstala o Windows 10 e 11 sem pen-drive: prepara uma partição temporária, copia o instalador oficial da Microsoft e reinicia o PC diretamente nele.", en: "It's a free app that formats and reinstalls Windows 10 and 11 without a USB stick: it prepares a temporary partition, copies Microsoft's official installer and restarts the PC straight into it.", es: "Es una app gratuita que formatea y reinstala Windows 10 y 11 sin pendrive: prepara una partición temporal, copia el instalador oficial de Microsoft y reinicia el PC directamente en él.", "pt-BR": "É um app gratuito que formata e reinstala o Windows 10 e 11 sem pen drive: prepara uma partição temporária, copia o instalador oficial da Microsoft e reinicia o PC direto nele." },
    ],
  },
  {
    kw: "apaga dados ficheiros pessoais seguro safe delete data files backup copia seguranca respaldo copia de seguridad perder lose perco apagar",
    p: { "pt-PT": "Perco os meus ficheiros?", en: "Will I lose my files?", es: "¿Pierdo mis archivos?", "pt-BR": "Perco meus arquivos?" },
    r: [
      { "pt-PT": "Depende do modo. Nos modos de formatar, o disco do Windows é apagado: antes disso a app mostra quantos GB de Documentos, Imagens e Ambiente de trabalho só existem nesse disco e avisa se a cópia de segurança está no mesmo disco. Guarde sempre uma cópia noutro disco. A confirmação exige escrever FORMATAR.", en: "It depends on the mode. In the format modes the Windows drive is erased: before that, the app shows how many GB of Documents, Pictures and Desktop exist only on that drive and warns if the backup is on the same drive. Always keep a copy on another drive. Confirmation requires typing FORMATAR.", es: "Depende del modo. En los modos de formateo se borra el disco de Windows: antes, la app muestra cuántos GB de Documentos, Imágenes y Escritorio existen solo en ese disco y avisa si la copia está en el mismo disco. Guarda siempre una copia en otro disco. La confirmación exige escribir FORMATAR.", "pt-BR": "Depende do modo. Nos modos de formatar, o disco do Windows é apagado: antes disso o app mostra quantos GB de Documentos, Imagens e Área de trabalho existem só nesse disco e avisa se o backup está no mesmo disco. Mantenha sempre uma cópia em outro disco. A confirmação exige digitar FORMATAR." },
    ],
  },
  {
    kw: "requisitos requirements windows 10 11 versao version suporta supported arm snapdragon pc compativel compatible",
    p: { "pt-PT": "Que PCs são suportados?", en: "Which PCs are supported?", es: "¿Qué PC son compatibles?", "pt-BR": "Quais PCs são suportados?" },
    r: [
      { "pt-PT": "Windows 10 e 11, em PCs Intel/AMD (x64) e ARM (Snapdragon). Precisa de ser administrador, ter cerca de 8 GB livres e uma ISO oficial da mesma arquitetura.", en: "Windows 10 and 11, on Intel/AMD (x64) and ARM (Snapdragon) PCs. You need administrator rights, about 8 GB free and an official ISO of the same architecture.", es: "Windows 10 y 11, en PC Intel/AMD (x64) y ARM (Snapdragon). Necesitas ser administrador, unos 8 GB libres y una ISO oficial de la misma arquitectura.", "pt-BR": "Windows 10 e 11, em PCs Intel/AMD (x64) e ARM (Snapdragon). É preciso ser administrador, ter cerca de 8 GB livres e uma ISO oficial da mesma arquitetura." },
    ],
  },
  {
    kw: "desinstalar uninstall remover remove desinstalacao apagar app",
    p: { "pt-PT": "Como desinstalo a app?", en: "How do I uninstall the app?", es: "¿Cómo desinstalo la app?", "pt-BR": "Como desinstalo o app?" },
    r: [
      { "pt-PT": "Em Aplicações instaladas, no menu Iniciar, ou no botão Desinstalar no fundo da barra lateral da própria app.", en: "From Installed apps, the Start menu, or the Uninstall button at the bottom of the app's sidebar.", es: "Desde Aplicaciones instaladas, el menú Inicio, o el botón Desinstalar al final de la barra lateral de la propia app.", "pt-BR": "Em Aplicativos instalados, no menu Iniciar, ou no botão Desinstalar no fim da barra lateral do próprio app." },
    ],
  },
  {
    kw: "idioma language idiomas lingua traducao translation ingles english espanhol spanish portugues mudar change",
    p: { "pt-PT": "Posso mudar o idioma?", en: "Can I change the language?", es: "¿Puedo cambiar el idioma?", "pt-BR": "Posso mudar o idioma?" },
    r: [
      { "pt-PT": "Sim: português (Portugal), inglês, espanhol e português (Brasil), na app (Definições), no site (seletor no topo) e no instalador.", en: "Yes: Portuguese (Portugal), English, Spanish and Portuguese (Brazil), in the app (Settings), on the site (selector at the top) and in the installer.", es: "Sí: portugués (Portugal), inglés, español y portugués (Brasil), en la app (Ajustes), en el sitio (selector arriba) y en el instalador.", "pt-BR": "Sim: português (Portugal), inglês, espanhol e português (Brasil), no app (Configurações), no site (seletor no topo) e no instalador." },
    ],
  },
  {
    kw: "relatorio report erro error bug problema issue github ajuda help suporte support copiar copy",
    p: { "pt-PT": "Como peço ajuda com um erro?", en: "How do I ask for help with an error?", es: "¿Cómo pido ayuda con un error?", "pt-BR": "Como peço ajuda com um erro?" },
    r: [
      { "pt-PT": "Na app, clique em Copiar relatório (junta diagnóstico, ISO e registo, sem a chave do Windows) e cole-o num pedido no GitHub, em Reportar um problema.", en: "In the app, click Copy report (it bundles diagnostic, ISO and log, without the Windows key) and paste it into a GitHub issue using Report a problem.", es: "En la app, pulsa Copiar informe (reúne diagnóstico, ISO y registro, sin la clave de Windows) y pégalo en una incidencia de GitHub con Informar de un problema.", "pt-BR": "No app, clique em Copiar relatório (junta diagnóstico, ISO e registro, sem a chave do Windows) e cole num pedido no GitHub, em Reportar um problema." },
    ],
  },
];

export const SEM_RESPOSTA: L4 = {
  "pt-PT": "Não encontrei isso na minha base de conhecimento. Tente reformular, ou copie o relatório na app e abra um pedido no GitHub.",
  en: "I couldn't find that in my knowledge base. Try rephrasing, or copy the report from the app and open an issue on GitHub.",
  es: "No encontré eso en mi base de conocimiento. Prueba a reformular, o copia el informe desde la app y abre una incidencia en GitHub.",
  "pt-BR": "Não encontrei isso na minha base de conhecimento. Tente reformular, ou copie o relatório no app e abra um pedido no GitHub.",
};

const norm = (x: string) => x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

/** Procura a entrada com mais palavras-chave em comum com a pergunta (sem IA externa, tudo local). */
export function procurar(pergunta: string): Item | null {
  const q = norm(pergunta).split(/[^a-z0-9_]+/).filter((w) => w.length > 2);
  if (!q.length) return null;
  let melhor: Item | null = null;
  let pontos = 0;
  for (const it of [...ITENS, ...EXTRA]) {
    const kws = new Set((it.kw ?? "").split(" "));
    let s = 0;
    for (const w of q) {
      if (kws.has(w)) s += 2;
      else for (const k of kws) if (k.length > 3 && (k.startsWith(w) || w.startsWith(k))) { s += 1; break; }
    }
    if (s > pontos) { pontos = s; melhor = it; }
  }
  return pontos >= 2 ? melhor : null;
}
