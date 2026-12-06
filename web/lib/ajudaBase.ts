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
    kw: "iso rejeitada rejeitado errada wrong arquitetura architecture arquitectura idioma language hash integridade integrity x64 arm64",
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


/** Base de conhecimento do assistente (além dos problemas acima). */
export const EXTRA: Item[] = [
  { kw: "pen drive pendrive usb stick memoria sem formatar instalar dispensa preciso need flash dongle bootavel bootable pen-drive sin", p: { "pt-PT": "Como formato o Windows sem pen-drive?", "en": "How do I format Windows without a USB stick?", "es": "¿Cómo formateo Windows sin memoria USB?", "pt-BR": "Como formato o Windows sem pendrive?" }, r: [{ "pt-PT": "Escolha o Modo 1 (Formatação limpa). A app cria uma pequena partição temporária VINOVIM_BOOT no próprio disco, copia para lá o instalador oficial da ISO e reinicia nele uma única vez. Não precisa de pen-drive, DVD nem de entrar na BIOS.", "en": "Choose Mode 1 (Clean format). The app creates a small temporary VINOVIM_BOOT partition on the same disk, copies the official installer from the ISO there and restarts into it once. You need no USB stick, DVD or BIOS changes.", "es": "Elija el Modo 1 (Formateo limpio). La app crea una pequeña partición temporal VINOVIM_BOOT en el propio disco, copia allí el instalador oficial de la ISO y reinicia en él una sola vez. No necesita memoria USB, DVD ni entrar en la BIOS.", "pt-BR": "Escolha o Modo 1 (Formatação limpa). O app cria uma pequena partição temporária VINOVIM_BOOT no próprio disco, copia para lá o instalador oficial da ISO e reinicia nele uma única vez. Você não precisa de pendrive, DVD nem de entrar na BIOS." }] },
  { kw: "o que e vinovim windows format serve what is about que es para que sirve funciona how works como funciona vinovim app", p: { "pt-PT": "O que é a Vinovim Windows Format?", "en": "What is Vinovim Windows Format?", "es": "¿Qué es Vinovim Windows Format?", "pt-BR": "O que é o Vinovim Windows Format?" }, r: [{ "pt-PT": "É uma app gratuita que formata e reinstala o Windows 10 e 11 sem pen-drive: prepara uma partição temporária, copia o instalador oficial da Microsoft e reinicia o PC diretamente nele. Também repara o \"Repor este PC\" avariado.", "en": "It's a free app that formats and reinstalls Windows 10 and 11 without a USB stick: it prepares a temporary partition, copies Microsoft's official installer and restarts the PC straight into it. It also repairs a broken \"Reset this PC\".", "es": "Es una app gratuita que formatea y reinstala Windows 10 y 11 sin pendrive: prepara una partición temporal, copia el instalador oficial de Microsoft y reinicia el PC directamente en él. También repara un \"Restablecer este PC\" averiado.", "pt-BR": "É um app gratuito que formata e reinstala o Windows 10 e 11 sem pen drive: prepara uma partição temporária, copia o instalador oficial da Microsoft e reinicia o PC direto nele. Também conserta o \"Redefinir este PC\" com defeito." }] },
  { kw: "passos assistente usar como usar utilizar steps use wizard guide guia comecar start begin tutorial primeiro passo etapas", p: { "pt-PT": "Como uso a app, passo a passo?", "en": "How do I use the app, step by step?", "es": "¿Cómo uso la app, paso a paso?", "pt-BR": "Como uso o app, passo a passo?" }, r: [{ "pt-PT": "São 4 passos: 1) Diagnóstico, que analisa o PC; 2) Modo, onde escolhe o que fazer; 3) Imagem ISO, onde larga o ficheiro da ISO; 4) Confirmação, onde escreve FORMATAR e reinicia.\nPode saltar entre passos com a barra lateral ou Ctrl+1 a Ctrl+4.", "en": "There are 4 steps: 1) Diagnostic, which analyses the PC; 2) Mode, where you choose what to do; 3) ISO image, where you drop the ISO file; 4) Confirmation, where you type FORMATAR and restart.\nYou can jump between steps with the sidebar or Ctrl+1 to Ctrl+4.", "es": "Son 4 pasos: 1) Diagnóstico, que analiza el PC; 2) Modo, donde eliges qué hacer; 3) Imagen ISO, donde sueltas el archivo ISO; 4) Confirmación, donde escribes FORMATAR y reinicias.\nPuedes saltar entre pasos con la barra lateral o Ctrl+1 a Ctrl+4.", "pt-BR": "São 4 passos: 1) Diagnóstico, que analisa o PC; 2) Modo, onde escolhe o que fazer; 3) Imagem ISO, onde solta o arquivo da ISO; 4) Confirmação, onde digita FORMATAR e reinicia.\nVocê pode pular entre passos pela barra lateral ou Ctrl+1 a Ctrl+4." }] },
  { kw: "instalar instalo instala iso obter ter onde descarregar descarrego baixar baixo baixa download ficheiro arquivo sei usar largar soltar arrastar escolher get install drop drag file where windows imagem", p: { "pt-PT": "Como obtenho e uso a ISO?", "en": "How do I get and use the ISO?", "es": "¿Cómo obtengo y uso la ISO?", "pt-BR": "Como obtenho e uso a ISO?" }, r: [{ "pt-PT": "Não precisa de instalar a ISO. Descarregue-a em microsoft.com/software-download (Windows 10 ou 11, a mesma arquitetura do PC) e, no passo 3, largue o ficheiro na zona indicada ou clique para o escolher. A app verifica o hash SHA-256, a arquitetura e o idioma sozinha.", "en": "You don't need to install the ISO. Download it from microsoft.com/software-download (Windows 10 or 11, same architecture as your PC) and, in step 3, drop the file on the marked area or click to pick it. The app checks the SHA-256 hash, architecture and language by itself.", "es": "No necesitas instalar la ISO. Descárgala en microsoft.com/software-download (Windows 10 u 11, la misma arquitectura que el PC) y, en el paso 3, suelta el archivo en la zona indicada o haz clic para elegirlo. La app comprueba sola el hash SHA-256, la arquitectura y el idioma.", "pt-BR": "Você não precisa instalar a ISO. Baixe em microsoft.com/software-download (Windows 10 ou 11, mesma arquitetura do PC) e, no passo 3, solte o arquivo na área indicada ou clique para escolhê-lo. O app verifica o hash SHA-256, a arquitetura e o idioma sozinho." }] },
  { kw: "modos modo mode modes diferenca difference qual escolher which choose modo1 modo2 modo3 formatar reinstalar reparar format reinstall repair", p: { "pt-PT": "Qual é a diferença entre os 3 modos?", "en": "What's the difference between the 3 modes?", "es": "¿Cuál es la diferencia entre los 3 modos?", "pt-BR": "Qual é a diferença entre os 3 modos?" }, r: [{ "pt-PT": "Modo 1 (partição temporária): arranca no instalador oficial e instala do zero, como formatar com pen-drive.\nModo 2 (reinstalação direta): corre o setup.exe a partir do próprio Windows.\nModo 3 (reparar o sistema): usa DISM, SFC e reagentc e não apaga nada.", "en": "Mode 1 (temporary partition): boots into the official installer and installs from scratch, like formatting with a USB stick.\nMode 2 (direct reinstall): runs setup.exe from inside Windows.\nMode 3 (repair the system): uses DISM, SFC and reagentc and erases nothing.", "es": "Modo 1 (partición temporal): arranca en el instalador oficial e instala desde cero, como formatear con pendrive.\nModo 2 (reinstalación directa): ejecuta setup.exe desde el propio Windows.\nModo 3 (reparar el sistema): usa DISM, SFC y reagentc y no borra nada.", "pt-BR": "Modo 1 (partição temporária): inicia no instalador oficial e instala do zero, como formatar com pen drive.\nModo 2 (reinstalação direta): roda o setup.exe de dentro do próprio Windows.\nModo 3 (reparar o sistema): usa DISM, SFC e reagentc e não apaga nada." }] },
  { kw: "reparar repair avariado repor este pc reset this pc nao arranca slow lento erros corrupto corrompido sfc dism reagentc modo 3 arreglar conserto", p: { "pt-PT": "O \"Repor este PC\" não funciona. Como reparo?", "en": "\"Reset this PC\" doesn't work. How do I repair it?", "es": "\"Restablecer este PC\" no funciona. ¿Cómo lo reparo?", "pt-BR": "O \"Redefinir este PC\" não funciona. Como conserto?" }, r: [{ "pt-PT": "Use o Modo 3 (Reparar o sistema): corre DISM, SFC e reagentc para reparar os ficheiros do Windows e o ambiente de recuperação, sem apagar nada. Se não chegar, use o Modo 1 para reinstalar.", "en": "Use Mode 3 (Repair the system): it runs DISM, SFC and reagentc to repair Windows files and the recovery environment, without erasing anything. If that isn't enough, use Mode 1 to reinstall.", "es": "Usa el Modo 3 (Reparar el sistema): ejecuta DISM, SFC y reagentc para reparar los archivos de Windows y el entorno de recuperación, sin borrar nada. Si no basta, usa el Modo 1 para reinstalar.", "pt-BR": "Use o Modo 3 (Reparar o sistema): roda DISM, SFC e reagentc para reparar os arquivos do Windows e o ambiente de recuperação, sem apagar nada. Se não bastar, use o Modo 1 para reinstalar." }] },
  { kw: "apaga dados ficheiros pessoais seguro safe delete data files backup copia seguranca respaldo perder lose perco apagar fotos documentos documents pictures", p: { "pt-PT": "Perco os meus ficheiros?", "en": "Will I lose my files?", "es": "¿Pierdo mis archivos?", "pt-BR": "Perco meus arquivos?" }, r: [{ "pt-PT": "Depende do modo. Nos modos de formatar, o disco do Windows é apagado: antes disso a app mostra quantos GB de Documentos, Imagens e Ambiente de trabalho só existem nesse disco e avisa se a cópia está no mesmo disco. Guarde sempre uma cópia noutro disco. O Modo 3 não apaga nada.", "en": "It depends on the mode. In the format modes the Windows drive is erased: before that, the app shows how many GB of Documents, Pictures and Desktop exist only on that drive and warns if the backup is on the same drive. Always keep a copy on another drive. Mode 3 erases nothing.", "es": "Depende del modo. En los modos de formateo se borra el disco de Windows: antes, la app muestra cuántos GB de Documentos, Imágenes y Escritorio existen solo en ese disco y avisa si la copia está en el mismo disco. Guarda siempre una copia en otro disco. El Modo 3 no borra nada.", "pt-BR": "Depende do modo. Nos modos de formatar, o disco do Windows é apagado: antes disso o app mostra quantos GB de Documentos, Imagens e Área de trabalho existem só nesse disco e avisa se o backup está no mesmo disco. Mantenha sempre uma cópia em outro disco. O Modo 3 não apaga nada." }] },
  { kw: "seguranca protecao confirmacao formatar escrever digitar confirmation type safety restore ponto restauro restauracao proteger protections protecciones", p: { "pt-PT": "Que proteções tem antes de formatar?", "en": "What safeguards are there before formatting?", "es": "¿Qué protecciones hay antes de formatear?", "pt-BR": "Que proteções existem antes de formatar?" }, r: [{ "pt-PT": "Cria um ponto de restauro, suspende o BitLocker, guarda uma cópia dos drivers, das redes Wi-Fi e da chave do BitLocker, e verifica o SHA-256 da ISO. Para avançar tem de escrever FORMATAR na confirmação.", "en": "It creates a restore point, suspends BitLocker, saves a copy of drivers, Wi-Fi networks and the BitLocker key, and checks the ISO's SHA-256. To proceed you must type FORMATAR in the confirmation.", "es": "Crea un punto de restauración, suspende BitLocker, guarda una copia de los controladores, las redes Wi-Fi y la clave de BitLocker, y verifica el SHA-256 de la ISO. Para continuar tienes que escribir FORMATAR en la confirmación.", "pt-BR": "Cria um ponto de restauração, suspende o BitLocker, guarda uma cópia dos drivers, das redes Wi-Fi e da chave do BitLocker, e verifica o SHA-256 da ISO. Para continuar é preciso digitar FORMATAR na confirmação." }] },
  { kw: "backup drivers wifi redes chave bitlocker guardar pasta copia onde fica saved copia seguranca respaldo", p: { "pt-PT": "Onde fica a cópia de segurança dos drivers e do Wi-Fi?", "en": "Where is the driver and Wi-Fi backup saved?", "es": "¿Dónde se guarda la copia de controladores y Wi-Fi?", "pt-BR": "Onde fica o backup dos drivers e do Wi-Fi?" }, r: [{ "pt-PT": "Na pasta de cópia que escolher no passo 4. Escolha uma pasta num disco diferente do Windows: se estiver no mesmo disco, a app avisa porque seria apagada com a formatação.", "en": "In the backup folder you pick in step 4. Choose a folder on a different drive from Windows: if it's on the same drive, the app warns you because it would be erased by the format.", "es": "En la carpeta de copia que elijas en el paso 4. Elige una carpeta en un disco distinto al de Windows: si está en el mismo disco, la app avisa porque se borraría con el formateo.", "pt-BR": "Na pasta de backup que você escolher no passo 4. Escolha uma pasta em um disco diferente do Windows: se estiver no mesmo disco, o app avisa porque seria apagada com a formatação." }] },
  { kw: "requisitos requirements windows 10 11 versao version suporta supported arm snapdragon pc compativel compatible suportados quais pcs windows 7 8 xp", p: { "pt-PT": "Que PCs e versões do Windows são suportados?", "en": "Which PCs and Windows versions are supported?", "es": "¿Qué PC y versiones de Windows son compatibles?", "pt-BR": "Quais PCs e versões do Windows são suportados?" }, r: [{ "pt-PT": "Windows 10 e 11, em PCs Intel/AMD (x64) e ARM (Snapdragon). Precisa de ser administrador, ter cerca de 8 GB livres e uma ISO oficial da mesma arquitetura. Windows 7/8, Linux e macOS não são suportados.", "en": "Windows 10 and 11, on Intel/AMD (x64) and ARM (Snapdragon) PCs. You need administrator rights, about 8 GB free and an official ISO of the same architecture. Windows 7/8, Linux and macOS aren't supported.", "es": "Windows 10 y 11, en PC Intel/AMD (x64) y ARM (Snapdragon). Necesitas ser administrador, unos 8 GB libres y una ISO oficial de la misma arquitectura. Windows 7/8, Linux y macOS no son compatibles.", "pt-BR": "Windows 10 e 11, em PCs Intel/AMD (x64) e ARM (Snapdragon). É preciso ser administrador, ter cerca de 8 GB livres e uma ISO oficial da mesma arquitetura. Windows 7/8, Linux e macOS não são suportados." }] },
  { kw: "x64 arm64 qual instalador which installer arquitetura architecture intel amd snapdragon descobrir saber tipo sistema system type", p: { "pt-PT": "Qual instalador descarrego, x64 ou arm64?", "en": "Which installer do I download, x64 or arm64?", "es": "¿Qué instalador descargo, x64 o arm64?", "pt-BR": "Qual instalador baixo, x64 ou arm64?" }, r: [{ "pt-PT": "x64 serve para quase todos os PCs (Intel e AMD). arm64 é só para PCs com processador ARM, como Snapdragon. Veja em Definições > Sistema > Acerca de, em \"Tipo de sistema\".", "en": "x64 is for almost all PCs (Intel and AMD). arm64 is only for PCs with an ARM processor, like Snapdragon. Check Settings > System > About, under \"System type\".", "es": "x64 sirve para casi todos los PC (Intel y AMD). arm64 es solo para PC con procesador ARM, como Snapdragon. Mira en Configuración > Sistema > Acerca de, en \"Tipo de sistema\".", "pt-BR": "x64 serve para quase todos os PCs (Intel e AMD). arm64 é só para PCs com processador ARM, como Snapdragon. Veja em Configurações > Sistema > Sobre, em \"Tipo de sistema\"." }] },
  { kw: "gratis gratuito free preco price custa cost anuncios ads pagar pay pagamento licenca licence dinheiro dinero", p: { "pt-PT": "A app é gratuita?", "en": "Is the app free?", "es": "¿La app es gratuita?", "pt-BR": "O app é gratuito?" }, r: [{ "pt-PT": "Sim, é gratuita e sem anúncios. O código é aberto no GitHub.", "en": "Yes, it's free and ad-free. The code is open on GitHub.", "es": "Sí, es gratuita y sin anuncios. El código es abierto en GitHub.", "pt-BR": "Sim, é gratuito e sem anúncios. O código é aberto no GitHub." }] },
  { kw: "seguro safe virus malware confiavel trust trustworthy codigo aberto open source fiavel fiable perigoso dangerous", p: { "pt-PT": "A app é segura? Tem vírus?", "en": "Is the app safe? Does it have viruses?", "es": "¿La app es segura? ¿Tiene virus?", "pt-BR": "O app é seguro? Tem vírus?" }, r: [{ "pt-PT": "O código é público no GitHub e o instalador oficial da Microsoft é o que faz a instalação. Cada versão traz um SHA256SUMS.txt para confirmar o ficheiro. Como ainda não tem assinatura digital paga, o SmartScreen pode avisar.", "en": "The code is public on GitHub and Microsoft's official installer is what does the installation. Each release ships a SHA256SUMS.txt so you can verify the file. As it doesn't have a paid digital signature yet, SmartScreen may warn you.", "es": "El código es público en GitHub y quien hace la instalación es el instalador oficial de Microsoft. Cada versión incluye un SHA256SUMS.txt para comprobar el archivo. Como aún no tiene firma digital de pago, SmartScreen puede avisar.", "pt-BR": "O código é público no GitHub e quem faz a instalação é o instalador oficial da Microsoft. Cada versão traz um SHA256SUMS.txt para conferir o arquivo. Como ainda não tem assinatura digital paga, o SmartScreen pode avisar." }] },
  { kw: "tempo demora quanto tempo how long time minutos horas duracao lento rapido", p: { "pt-PT": "Quanto tempo demora?", "en": "How long does it take?", "es": "¿Cuánto tarda?", "pt-BR": "Quanto tempo demora?" }, r: [{ "pt-PT": "Preparar o Modo 1 leva alguns minutos (reduzir o disco e copiar cerca de 6 GB do instalador). A instalação do Windows depois demora o mesmo que num PC normal, e depende do disco.", "en": "Preparing Mode 1 takes a few minutes (shrinking the drive and copying about 6 GB of installer). The Windows installation afterwards takes as long as on any PC and depends on your drive.", "es": "Preparar el Modo 1 lleva unos minutos (reducir el disco y copiar unos 6 GB del instalador). La instalación de Windows después tarda lo mismo que en cualquier PC y depende del disco.", "pt-BR": "Preparar o Modo 1 leva alguns minutos (reduzir o disco e copiar cerca de 6 GB do instalador). A instalação do Windows depois demora o mesmo que em qualquer PC e depende do disco." }] },
  { kw: "cancelar cancel parar interrompido interrompeu falhou failed ficou preso stuck particao sobrou leftover removoer remover desfazer undo abort erro a meio", p: { "pt-PT": "E se cancelar ou der erro a meio?", "en": "What if I cancel or it fails midway?", "es": "¿Y si cancelo o falla a mitad?", "pt-BR": "E se eu cancelar ou der erro no meio?" }, r: [{ "pt-PT": "Antes de reiniciar, qualquer erro desfaz a partição temporária. Se o instalador for cancelado, abra a app outra vez: ela deteta a partição VINOVIM_BOOT e deixa reiniciar no instalador ou removê-la.", "en": "Before restarting, any error undoes the temporary partition. If the installer is cancelled, open the app again: it detects the VINOVIM_BOOT partition and lets you restart into the installer or remove it.", "es": "Antes de reiniciar, cualquier error deshace la partición temporal. Si se cancela el instalador, abre la app otra vez: detecta la partición VINOVIM_BOOT y te deja reiniciar en el instalador o eliminarla.", "pt-BR": "Antes de reiniciar, qualquer erro desfaz a partição temporária. Se o instalador for cancelado, abra o app de novo: ele detecta a partição VINOVIM_BOOT e deixa reiniciar no instalador ou removê-la." }] },
  { kw: "chave licenca ativacao activation licence license product key serial ativar ativado digital", p: { "pt-PT": "Perco a licença do Windows?", "en": "Do I lose my Windows license?", "es": "¿Pierdo la licencia de Windows?", "pt-BR": "Perco a licença do Windows?" }, r: [{ "pt-PT": "Normalmente não: a licença digital do Windows 10/11 fica associada ao PC e ativa-se sozinha depois de ligar à internet. O passo Diagnóstico mostra o estado da ativação antes de começar.", "en": "Normally not: the Windows 10/11 digital license is tied to the PC and activates by itself once you're online. The Diagnostic step shows the activation status before you start.", "es": "Normalmente no: la licencia digital de Windows 10/11 queda asociada al PC y se activa sola al conectarte a internet. El paso Diagnóstico muestra el estado de activación antes de empezar.", "pt-BR": "Normalmente não: a licença digital do Windows 10/11 fica associada ao PC e ativa sozinha depois de conectar à internet. O passo Diagnóstico mostra o estado da ativação antes de começar." }] },
  { kw: "drivers controladores depois apos after format wifi internet rede sem net network placa grafica graphics", p: { "pt-PT": "O que faço aos drivers depois de formatar?", "en": "What do I do about drivers after formatting?", "es": "¿Qué hago con los controladores tras formatear?", "pt-BR": "O que faço com os drivers depois de formatar?" }, r: [{ "pt-PT": "A app guarda uma cópia dos drivers na pasta de cópia de segurança. Depois de instalar, o Windows Update costuma trazer a maioria; se faltar algum (Wi-Fi, por exemplo), instale a cópia guardada.", "en": "The app saves a copy of your drivers in the backup folder. After installing, Windows Update usually brings most of them; if one is missing (Wi-Fi, for example), install the saved copy.", "es": "La app guarda una copia de los controladores en la carpeta de copia. Tras instalar, Windows Update suele traer la mayoría; si falta alguno (Wi-Fi, por ejemplo), instala la copia guardada.", "pt-BR": "O app guarda uma cópia dos drivers na pasta de backup. Depois de instalar, o Windows Update costuma trazer a maioria; se faltar algum (Wi-Fi, por exemplo), instale a cópia guardada." }] },
  { kw: "atualizar atualizacao update updates nova versao new version versao atual current atualizacoes automatic automatica", p: { "pt-PT": "Como atualizo a app?", "en": "How do I update the app?", "es": "¿Cómo actualizo la app?", "pt-BR": "Como atualizo o app?" }, r: [{ "pt-PT": "A app avisa quando há uma versão nova e atualiza-se dentro dela. Pode ligar ou desligar isto em Definições > Atualizações, ou descarregar o instalador novo no site.", "en": "The app tells you when a new version is out and updates from inside. You can turn this on or off in Settings > Updates, or download the new installer from the site.", "es": "La app avisa cuando hay una versión nueva y se actualiza desde dentro. Puedes activarlo o desactivarlo en Ajustes > Actualizaciones, o descargar el instalador nuevo en el sitio.", "pt-BR": "O app avisa quando há uma versão nova e se atualiza por dentro. Você pode ligar ou desligar isso em Configurações > Atualizações, ou baixar o instalador novo no site." }] },
  { kw: "definicoes settings ajustes configuracoes configuracao tamanho interface escala zoom ecra inteiro fullscreen pasta isos registos logs repor reset", p: { "pt-PT": "O que posso mudar nas Definições?", "en": "What can I change in Settings?", "es": "¿Qué puedo cambiar en Ajustes?", "pt-BR": "O que posso mudar nas Configurações?" }, r: [{ "pt-PT": "Ecrã inteiro, tamanho da interface, idioma, tipos de notificações, atualizações, pasta das ISOs, registos, atalhos para o site e o GitHub, e repor tudo. Abre com Ctrl+, ou no botão no fundo da barra lateral.", "en": "Full screen, interface size, language, notification types, updates, the ISO folder, logs, shortcuts to the site and GitHub, and a reset. Open it with Ctrl+, or the button at the bottom of the sidebar.", "es": "Pantalla completa, tamaño de la interfaz, idioma, tipos de notificaciones, actualizaciones, carpeta de ISO, registros, accesos al sitio y GitHub, y restablecer todo. Se abre con Ctrl+, o el botón al final de la barra lateral.", "pt-BR": "Tela cheia, tamanho da interface, idioma, tipos de notificações, atualizações, pasta das ISOs, registros, atalhos para o site e o GitHub, e redefinir tudo. Abre com Ctrl+, ou no botão no fim da barra lateral." }] },
  { kw: "atalhos shortcuts teclado keyboard teclas keys ctrl f11 esc hotkeys atajos", p: { "pt-PT": "Que atalhos de teclado existem?", "en": "What keyboard shortcuts are there?", "es": "¿Qué atajos de teclado hay?", "pt-BR": "Quais atalhos de teclado existem?" }, r: [{ "pt-PT": "Ctrl+B mostra ou recolhe a barra lateral, Ctrl+N abre as notificações, Ctrl+, as definições, Ctrl+1 a Ctrl+4 mudam de passo, F11 ativa o ecrã inteiro e Esc fecha os painéis.", "en": "Ctrl+B shows or collapses the sidebar, Ctrl+N opens notifications, Ctrl+, opens settings, Ctrl+1 to Ctrl+4 switch step, F11 toggles full screen and Esc closes panels.", "es": "Ctrl+B muestra u oculta la barra lateral, Ctrl+N abre las notificaciones, Ctrl+, los ajustes, Ctrl+1 a Ctrl+4 cambian de paso, F11 activa la pantalla completa y Esc cierra los paneles.", "pt-BR": "Ctrl+B mostra ou recolhe a barra lateral, Ctrl+N abre as notificações, Ctrl+, as configurações, Ctrl+1 a Ctrl+4 mudam de passo, F11 ativa a tela cheia e Esc fecha os painéis." }] },
  { kw: "notificacoes notificacao notifications sino bell avisos alerts alertas desligar desativar turn off", p: { "pt-PT": "Como funcionam as notificações?", "en": "How do notifications work?", "es": "¿Cómo funcionan las notificaciones?", "pt-BR": "Como funcionam as notificações?" }, r: [{ "pt-PT": "O sino no topo abre o centro de notificações (Ctrl+N). Há avisos de nova versão, diagnóstico, ISO pronta e conclusão, e cada tipo pode ser ligado ou desligado em Definições.", "en": "The bell at the top opens the notification centre (Ctrl+N). There are alerts for new versions, diagnostics, ISO ready and completion, and each type can be switched on or off in Settings.", "es": "La campana de arriba abre el centro de notificaciones (Ctrl+N). Hay avisos de versión nueva, diagnóstico, ISO lista y finalización, y cada tipo se puede activar o desactivar en Ajustes.", "pt-BR": "O sino no topo abre a central de notificações (Ctrl+N). Há avisos de versão nova, diagnóstico, ISO pronta e conclusão, e cada tipo pode ser ligado ou desligado em Configurações." }] },
  { kw: "diagnostico diagnostic testes tests analise verificar check administrador admin energia corrente bateria disco saude health ativacao", p: { "pt-PT": "O que verifica o Diagnóstico?", "en": "What does the Diagnostic check?", "es": "¿Qué comprueba el Diagnóstico?", "pt-BR": "O que o Diagnóstico verifica?" }, r: [{ "pt-PT": "Permissão de administrador, espaço livre em disco, ligação à corrente, ativação do Windows e saúde do disco. Se algo falhar, a app diz o que corrigir antes de avançar.", "en": "Administrator permission, free disk space, being plugged in, Windows activation and disk health. If something fails, the app tells you what to fix before moving on.", "es": "Permiso de administrador, espacio libre en disco, conexión a la corriente, activación de Windows y salud del disco. Si algo falla, la app dice qué corregir antes de continuar.", "pt-BR": "Permissão de administrador, espaço livre em disco, ligação à tomada, ativação do Windows e saúde do disco. Se algo falhar, o app diz o que corrigir antes de avançar." }] },
  { kw: "apagar iso segurar hold delete remover ficheiro iso descarregada guardada pasta isos limpar espaco", p: { "pt-PT": "Como apago a ISO depois de usar?", "en": "How do I delete the ISO after using it?", "es": "¿Cómo borro la ISO después de usarla?", "pt-BR": "Como apago a ISO depois de usar?" }, r: [{ "pt-PT": "No passo 3 use o botão \"Segurar para apagar\": mantenha-o premido até o anel encher. É de propósito, para não apagar sem querer.", "en": "In step 3 use the \"Hold to delete\" button: keep it pressed until the ring fills. It's on purpose, so you don't delete by accident.", "es": "En el paso 3 usa el botón \"Mantener para eliminar\": mantenlo pulsado hasta que se llene el anillo. Es a propósito, para no borrar sin querer.", "pt-BR": "No passo 3 use o botão \"Segurar para apagar\": mantenha-o pressionado até o anel encher. É de propósito, para não apagar sem querer." }] },
  { kw: "registo registos log logs ficheiro log erro detalhes details depurar debug onde", p: { "pt-PT": "Onde vejo o registo detalhado?", "en": "Where can I see the detailed log?", "es": "¿Dónde veo el registro detallado?", "pt-BR": "Onde vejo o registro detalhado?" }, r: [{ "pt-PT": "No passo 4 vê o registo em tempo real, e em Definições abre a pasta dos registos. O botão Copiar relatório junta as últimas linhas, o diagnóstico e a ISO num só texto para colar num pedido de ajuda. O registo técnico fica em português.", "en": "In step 4 you see the live log, and in Settings you can open the logs folder. The Copy report button bundles the last lines, the diagnostic and the ISO into one text to paste in a help request. The technical log is kept in Portuguese.", "es": "En el paso 4 ves el registro en tiempo real, y en Ajustes abres la carpeta de registros. El botón Copiar informe junta las últimas líneas, el diagnóstico y la ISO en un solo texto para pegar en una petición de ayuda. El registro técnico está en portugués.", "pt-BR": "No passo 4 você vê o registro em tempo real, e em Configurações abre a pasta dos registros. O botão Copiar relatório junta as últimas linhas, o diagnóstico e a ISO num só texto para colar num pedido de ajuda. O registro técnico fica em português." }] },
  { kw: "desinstalar desinstalo desinstala uninstall remover removo remove desinstalacao apagar app tirar", p: { "pt-PT": "Como desinstalo a app?", "en": "How do I uninstall the app?", "es": "¿Cómo desinstalo la app?", "pt-BR": "Como desinstalo o app?" }, r: [{ "pt-PT": "Em Aplicações instaladas, no menu Iniciar, ou no botão Desinstalar no fundo da barra lateral da própria app.", "en": "From Installed apps, the Start menu, or the Uninstall button at the bottom of the app's sidebar.", "es": "Desde Aplicaciones instaladas, el menú Inicio, o el botón Desinstalar al final de la barra lateral de la propia app.", "pt-BR": "Em Aplicativos instalados, no menu Iniciar, ou no botão Desinstalar no fim da barra lateral do próprio app." }] },
  { kw: "idioma language idiomas lingua traducao translation ingles english espanhol spanish portugues brasil mudar change", p: { "pt-PT": "Posso mudar o idioma?", "en": "Can I change the language?", "es": "¿Puedo cambiar el idioma?", "pt-BR": "Posso mudar o idioma?" }, r: [{ "pt-PT": "Sim: português, inglês, espanhol e português do Brasil, na app (Definições), no site (seletor no topo) e no instalador.", "en": "Yes: Portuguese, English, Spanish and Brazilian Portuguese, in the app (Settings), on the site (selector at the top) and in the installer.", "es": "Sí: portugués, inglés, español y portugués de Brasil, en la app (Ajustes), en el sitio (selector arriba) y en el instalador.", "pt-BR": "Sim: português, inglês, espanhol e português do Brasil, no app (Configurações), no site (seletor no topo) e no instalador." }] },
  { kw: "relatorio report erro error bug problema issue github ajuda help suporte support copiar copy contacto contact falar autor author reportar", p: { "pt-PT": "Como peço ajuda com um erro?", "en": "How do I ask for help with an error?", "es": "¿Cómo pido ayuda con un error?", "pt-BR": "Como peço ajuda com um erro?" }, r: [{ "pt-PT": "Na app, clique em Copiar relatório (junta diagnóstico, ISO e registo, sem a chave do Windows) e cole-o num pedido no GitHub, em Reportar um problema. É a forma mais rápida de resolver.", "en": "In the app, click Copy report (it bundles diagnostic, ISO and log, without the Windows key) and paste it into a GitHub issue using Report a problem. It's the fastest way to get it solved.", "es": "En la app, pulsa Copiar informe (reúne diagnóstico, ISO y registro, sin la clave de Windows) y pégalo en una incidencia de GitHub con Informar de un problema. Es la forma más rápida de resolverlo.", "pt-BR": "No app, clique em Copiar relatório (junta diagnóstico, ISO e registro, sem a chave do Windows) e cole num pedido no GitHub, em Reportar um problema. É a forma mais rápida de resolver." }] },
  { kw: "privacidade privacy dados data telemetria telemetry envia sends recolhe collects pessoais personal internet", p: { "pt-PT": "A app envia os meus dados para algum lado?", "en": "Does the app send my data anywhere?", "es": "¿La app envía mis datos a algún sitio?", "pt-BR": "O app envia meus dados para algum lugar?" }, r: [{ "pt-PT": "Os seus ficheiros ficam no PC. A app só liga à internet para ver se há versão nova e, se escolher, descarregar a ISO. Quando pede ajuda, o relatório só sai se o colar você num pedido.", "en": "Your files stay on your PC. The app only goes online to check for a new version and, if you choose, to download the ISO. When you ask for help, the report only leaves if you paste it into a request yourself.", "es": "Tus archivos se quedan en el PC. La app solo se conecta a internet para ver si hay versión nueva y, si lo eliges, descargar la ISO. Al pedir ayuda, el informe solo sale si lo pegas tú en una petición.", "pt-BR": "Seus arquivos ficam no PC. O app só se conecta à internet para ver se há versão nova e, se você escolher, baixar a ISO. Ao pedir ajuda, o relatório só sai se você colar num pedido." }] },
  { kw: "dualboot dual boot linux macos mac outro sistema multiple discos varios discos two windows", p: { "pt-PT": "Funciona com dual boot ou Linux?", "en": "Does it work with dual boot or Linux?", "es": "¿Funciona con arranque dual o Linux?", "pt-BR": "Funciona com dual boot ou Linux?" }, r: [{ "pt-PT": "A app foi feita para PCs com Windows 10 ou 11 como sistema que se quer formatar ou reparar. Com dual boot ou Linux no mesmo disco, o Modo 1 mexe nas partições e pode afetar o outro sistema: faça cópia de segurança e use com cuidado.", "en": "The app is built for PCs where Windows 10 or 11 is the system you want to format or repair. With dual boot or Linux on the same drive, Mode 1 touches partitions and could affect the other system: back up first and use with care.", "es": "La app está hecha para PC con Windows 10 u 11 como sistema que quieres formatear o reparar. Con arranque dual o Linux en el mismo disco, el Modo 1 toca las particiones y puede afectar al otro sistema: haz copia de seguridad y úsalo con cuidado.", "pt-BR": "O app foi feito para PCs com Windows 10 ou 11 como sistema que se quer formatar ou reparar. Com dual boot ou Linux no mesmo disco, o Modo 1 mexe nas partições e pode afetar o outro sistema: faça backup e use com cuidado." }] },
  { kw: "edicao edition home pro versao escolher choose qual windows 10 ou 11 instalar which windows", p: { "pt-PT": "Posso escolher Windows 10 ou 11, Home ou Pro?", "en": "Can I choose Windows 10 or 11, Home or Pro?", "es": "¿Puedo elegir Windows 10 u 11, Home o Pro?", "pt-BR": "Posso escolher Windows 10 ou 11, Home ou Pro?" }, r: [{ "pt-PT": "A versão vem da ISO que usar: descarregue a do Windows 10 ou do 11. A edição (Home, Pro...) escolhe-se no instalador da Microsoft quando arrancar.", "en": "The version comes from the ISO you use: download the Windows 10 or 11 one. The edition (Home, Pro...) is picked in Microsoft's installer when it boots.", "es": "La versión viene de la ISO que uses: descarga la de Windows 10 o la de 11. La edición (Home, Pro...) se elige en el instalador de Microsoft al arrancar.", "pt-BR": "A versão vem da ISO que você usar: baixe a do Windows 10 ou a do 11. A edição (Home, Pro...) é escolhida no instalador da Microsoft quando iniciar." }] },
  { kw: "ola oi hello hi hey bom dia boa tarde boa noite buenas hola bom ola tudo bem", p: { "pt-PT": "Olá!", "en": "Hello!", "es": "¡Hola!", "pt-BR": "Olá!" }, r: [{ "pt-PT": "Olá! Sou o assistente da Vinovim Windows Format. Pergunte-me sobre a app: como usar, os modos, a ISO, o BitLocker, os erros mais comuns ou a segurança dos seus ficheiros.", "en": "Hi! I'm the Vinovim Windows Format assistant. Ask me about the app: how to use it, the modes, the ISO, BitLocker, common errors or the safety of your files.", "es": "¡Hola! Soy el asistente de Vinovim Windows Format. Pregúntame sobre la app: cómo usarla, los modos, la ISO, BitLocker, los errores más comunes o la seguridad de tus archivos.", "pt-BR": "Olá! Sou o assistente do Vinovim Windows Format. Pergunte sobre o app: como usar, os modos, a ISO, o BitLocker, os erros mais comuns ou a segurança dos seus arquivos." }] },
  { kw: "obrigado obrigada thanks thank gracias valeu brigado agradeco ok perfeito great top fixe", p: { "pt-PT": "Obrigado!", "en": "Thanks!", "es": "¡Gracias!", "pt-BR": "Obrigado!" }, r: [{ "pt-PT": "De nada! Se precisar de mais alguma coisa sobre a app, é só perguntar.", "en": "You're welcome! If you need anything else about the app, just ask.", "es": "¡De nada! Si necesitas algo más sobre la app, solo pregunta.", "pt-BR": "De nada! Se precisar de mais alguma coisa sobre o app, é só perguntar." }] },
];

export const SEM_RESPOSTA: L4 = {
  "pt-PT": "Não encontrei isso na minha base de conhecimento. Tente reformular, ou copie o relatório na app e abra um pedido no GitHub.",
  en: "I couldn't find that in my knowledge base. Try rephrasing, or copy the report from the app and open an issue on GitHub.",
  es: "No encontré eso en mi base de conocimiento. Prueba a reformular, o copia el informe desde la app y abre una incidencia en GitHub.",
  "pt-BR": "Não encontrei isso na minha base de conhecimento. Tente reformular, ou copie o relatório no app e abra um pedido no GitHub.",
};

const norm = (x: string) => x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

const PARADA = new Set(
  "que como para por com sem uma uns umas dos das nos nas the and for with how what can you are does not eu nao sei meu minha meus quero queria posso pode fazer faco faz tem tenho esta estou isso isto este esta mas tambem muito mais qual quais onde quando porque porquê the this that have has was del los las una por con sin mis como para que mas pero esto eso hay los uma um pra mim voce voces nem ele ela ser sou sao foi".split(" "),
);

function distancia1(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, erros = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++erros > 1) return false;
    if (a.length > b.length) i++;
    else if (a.length < b.length) j++;
    else { i++; j++; }
  }
  return erros + (a.length - i) + (b.length - j) <= 1;
}

function tokens(t: string) {
  return norm(t).split(/[^a-z0-9_]+/).filter((w) => w.length > 2 && !PARADA.has(w));
}

const TODOS = () => [...ITENS, ...EXTRA];
let idfCache: Map<string, number> | null = null;
function idf() {
  if (idfCache) return idfCache;
  const df = new Map<string, number>();
  const todos = TODOS();
  for (const it of todos) for (const k of new Set((it.kw ?? "").split(" ").filter(Boolean))) df.set(k, (df.get(k) ?? 0) + 1);
  idfCache = new Map([...df].map(([k, n]) => [k, 1 + Math.log(todos.length / n)]));
  return idfCache;
}

function pontuar(it: Item, q: string[]) {
  const pesos = idf();
  const kws = (it.kw ?? "").split(" ").filter(Boolean);
  let s = 0;
  for (const w of q) {
    let melhor = 0;
    for (const k of kws) {
      const peso = pesos.get(k) ?? 1;
      if (k === w) melhor = Math.max(melhor, 2 * peso);
      else if (w.length >= 4 && k.length >= 4 && (k.startsWith(w) || w.startsWith(k))) melhor = Math.max(melhor, 1.4 * peso);
      else if (w.length >= 5 && k.length >= 5 && distancia1(w, k)) melhor = Math.max(melhor, 1.2 * peso);
    }
    s += melhor;
  }
  return s;
}

export type Resultado = { item: Item | null; sugestoes: Item[] };

/** Procura a melhor entrada (palavras-chave com peso, erros de escrita e contexto da pergunta anterior). Tudo local. */
export function procurar(pergunta: string, anterior?: Item | null): Resultado {
  let q = tokens(pergunta);
  if (!q.length) return { item: null, sugestoes: [] };
  let pts = TODOS().map((it) => ({ it, s: pontuar(it, q) })).sort((a, b) => b.s - a.s);
  // Pergunta curta de seguimento ("e como instalo?"): junta o tema da pergunta anterior.
  const seguimento = /\b(la|lo|isso|isto|ele|ela|mesmo|mas|it|that|this|eso|esto|and)\b/.test(norm(pergunta));
  if (pts[0].s < 2.5 && anterior && seguimento && q.length <= 4) {
    const comCtx = tokens(anterior.p["pt-PT"]).concat(q);
    const p2 = TODOS().map((it) => ({ it, s: pontuar(it, comCtx) })).sort((a, b) => b.s - a.s);
    if (p2[0].s > pts[0].s + 1) { pts = p2; q = comCtx; }
  }
  const limiar = q.length === 1 ? 2.5 : 3.8;
  const sugestoes = pts.filter((x) => x.s > 0.8 && x.it !== pts[0].it).slice(0, 3).map((x) => x.it);
  if (pts[0].s >= limiar) return { item: pts[0].it, sugestoes };
  return { item: null, sugestoes: pts.filter((x) => x.s > 0.8).slice(0, 3).map((x) => x.it) };
}
