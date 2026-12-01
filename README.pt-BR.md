<p align="center">
  <img src="web/public/favicon.svg" width="72" height="72" alt="">
</p>

<h1 align="center">Vinovim Windows Format</h1>

<p align="center">Formata e reinstala o Windows 10 e 11 <b>sem pen drive</b>, ou repara o "Redefinir este PC" com defeito.</p>

<p align="center">
  <a href="https://vinovimwindows.vercel.app/?lang=pt-BR">Site e download</a> ·
  <a href="../../releases/latest">Última versão</a> ·
  <a href="#como-funciona">Como funciona</a>
</p>

<p align="center"><a href="README.md">Português (Portugal)</a> · <a href="README.en.md">English</a> · <a href="README.es.md">Español</a> · <b>Português (Brasil)</b></p>

---

## O que faz

Um assistente em 4 etapas, executado com privilégios de administrador:

| Etapa | O que acontece |
| --- | --- |
| 1. Diagnóstico | Espaço livre (mín. 15 GB), energia, arquitetura x64/ARM64, chave e ativação do Windows, integridade do disco, BitLocker |
| 2. Modo | **Modo 1** partição temporária e inicialização no instalador · **Modo 2** setup.exe (limpa ou manter arquivos) · **Modo 3** reparar (DISM, SFC, reagentc) |
| 3. ISO | ISO oficial da Microsoft, verificação SHA-256, compatibilidade de arquitetura, idioma e edição |
| 4. Confirmação | Digitar FORMATAR, ponto de restauração, backup de drivers, Wi-Fi e chave do BitLocker, log em tempo real, modo de teste |

## Novidades da versão 4.0.0

- **Barra lateral nova**, recolhível (`Ctrl+B`), com destaque elástico, dicas com atalhos e só informações do app.
- **Central de notificações** (`Ctrl+N`): nova versão, avisos do diagnóstico, ISO pronta e operação concluída. Cada tipo é ligado ou desligado em Configurações.
- **Medidor de armazenamento** no diagnóstico, com atalho para a Limpeza de Disco.
- **Solte a ISO** na janela, com anel de progresso e visto verde. Nos downloads, os passos aparecem como em um assistente.
- **Segurar para apagar** a ISO escolhida, sem cliques acidentais.
- **Texto animado** enquanto o app prepara ou executa cada etapa.
- **4 idiomas** no app, no site e no instalador: português (Portugal), inglês, espanhol e português (Brasil). Muda-se em Configurações, sem reiniciar.
- **Tela cheia real** (`F11`), cobrindo a barra de tarefas, e botões planos sem contornos de foco.

## Como funciona

O Modo 1 troca o pen drive por uma partição no próprio disco:

1. Reduz o `C:` em cerca de 8 GB e cria a partição `VINOVIM_BOOT` (NTFS, sem letra).
2. Copia o conteúdo da ISO para lá.
3. Cria uma entrada no BCD que inicializa o `boot.wim` em ramdisk, só na próxima reinicialização (`bcdedit /bootsequence`).
4. No Windows novo, o `SetupComplete.cmd` apaga a partição, devolve o espaço ao `C:` e remove a entrada de inicialização.

Se algo falhar antes de reiniciar, o app desfaz a partição sozinho.

## Idiomas

O texto original é português de Portugal. Cada idioma é um dicionário (`app/VinovimFormat/Idiomas/` no app, `web/lib/traducoes.ts` no site). Um texto sem tradução aparece em português de Portugal, nunca em branco. O log técnico detalhado (comandos e saída do Windows) continua em português de Portugal para facilitar o suporte. No site, use o seletor do menu ou `?lang=en`, `?lang=es`, `?lang=pt-BR`.

## Estrutura

```
vinovim-windows-format/
├── app/                          Aplicativos Windows (C#)
│   ├── VinovimFormat/            App principal (.NET 10, WPF)
│   │   ├── Controls/             Barra lateral, notificações, medidor, soltar ISO, segurar para apagar
│   │   ├── Idiomas/              Traduções (en, es, pt-BR)
│   │   ├── Models/               Dados do diagnóstico, ISO, fases e notificações
│   │   ├── Services/             Diagnóstico, partição + BCD, setup, reparo, ISO, backup, idiomas
│   │   ├── MainWindow*.cs        Janela principal em partes (barra, diagnóstico, ISO, execução, notificações)
│   │   └── App.xaml              Tema (cores, botões, ícones Lucide)
│   └── VinovimSetup/             Instalador (.NET Framework 4.8, já vem no Windows)
├── web/                          Site oficial (Next.js, na Vercel)
│   ├── app/                      Páginas e rotas /api
│   ├── components/               Hero, pré-visualização do app, como funciona, seletor de idioma
│   ├── lib/                      GitHub Releases, Supabase (servidor), traduções
│   └── middleware.ts             Manutenção fail-closed
├── supabase/migrations/          Schema "winformat" (manutenção e contador de downloads)
└── .github/workflows/
    ├── ci.yml                    Compila o app e o site a cada push
    └── release.yml               Gera os instaladores e o SHA256SUMS.txt a cada tag vX.Y.Z
```

## Publicar uma versão

Atualize `<Version>` nos dois `.csproj` e execute o fluxo **Release** com a tag (por exemplo `v4.0.0`), ou envie a tag:

```bash
git tag v4.0.0
git push origin v4.0.0
```

O GitHub Actions compila os instaladores x64 e ARM64 (um arquivo, sem dependências), gera o `SHA256SUMS.txt` e cria a release. O site mostra a versão nova sozinho (consulta a API do GitHub Releases).

**Assinatura digital (opcional):** adicione os secrets `AZURE_TENANT_ID`, `AZURE_CLIENT_ID`, `AZURE_CLIENT_SECRET`, `AZURE_SIGNING_ENDPOINT`, `AZURE_SIGNING_ACCOUNT` e `AZURE_SIGNING_PROFILE` (Azure Trusted Signing). Sem eles, os .exe saem sem assinatura e o Windows mostra o aviso do SmartScreen.

## Desenvolvimento

**App** (Windows, .NET 10 SDK):

```powershell
dotnet run --project app/VinovimFormat
```

Teste sempre primeiro em uma máquina virtual (Hyper-V ou VirtualBox) e com o "Modo de teste" ligado na etapa 4.

**Site** (Node 20+):

```bash
cd web
npm install
npm run dev
```

Variáveis na Vercel: `ADMIN_PATH` (endereço secreto do login de admin, obrigatório para entrar). As demais têm valores padrão (veja `web/.env.example`).

## Dados (Supabase)

O site usa um schema próprio, `winformat`, separado de todo o resto:

| Objeto | Para quê |
| --- | --- |
| `winformat.definicoes` | Interruptor de manutenção deste site |
| `winformat.downloads` | Contador de downloads por arquitetura |
| `winformat_manutencao_ativa()` | Pública. Sem resposta = manutenção (fail-closed) |
| `winformat_contar(arquitetura)` | Pública. Soma um download |
| `winformat_definir_manutencao(ativa)` | Só o dono |
| `winformat_downloads()` | Só o dono |

## Licença

MIT. Usa ícones [Lucide](https://lucide.dev) (ISC).
