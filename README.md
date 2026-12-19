![Vinovim Windows Format — Em breve](docs/hero.svg)

# Vinovim Windows Format

Aplicação para formatar, reinstalar ou reparar o Windows a partir do próprio PC, sem precisar de preparar uma pen-drive.

**Em breve** · A primeira versão pública está em desenvolvimento. Ainda não há instalador público nem data de lançamento anunciada.

[Ver o site](https://vinovimwindows.vercel.app/) · [Experimentar a demonstração](https://vinovimwindows.vercel.app/#experimente) · [Consultar os guias](https://vinovimwindows.vercel.app/ajuda#guias)

## O que pode experimentar agora

A demonstração simula o assistente no navegador. Pode percorrer as etapas e explorar as opções sem instalar software ou alterar o disco. Os dados apresentados são exemplos.

## Como vai funcionar

1. **Diagnóstico** — Verificar o espaço livre, a alimentação, a ativação do Windows e o estado do BitLocker.
2. **Escolha do modo** — Comparar as opções de formatação, reinstalação e reparação e perceber o que cada uma altera.
3. **Imagem do Windows** — Selecionar uma ISO existente ou obter uma imagem oficial da Microsoft e verificar a arquitetura.
4. **Confirmação** — Rever o resumo das alterações antes de autorizar a preparação do disco e o reinício.

Para arrancar o instalador sem uma pen-drive, o Vinovim prevê usar uma partição temporária no disco interno.

> [!IMPORTANT]
> A formatação pode apagar ficheiros e aplicações. Antes de uma instalação real, faça uma cópia dos dados importantes noutro dispositivo e guarde a chave de recuperação do BitLocker, se estiver ativo.

## Compatibilidade prevista

| Arquitetura | Versões do Windows | Processadores |
| --- | --- | --- |
| x64 | Windows 10 e 11 | Intel e AMD |
| ARM64 | Windows 11 | Snapdragon e outros ARM64 |

A compatibilidade final depende da configuração do PC e será confirmada no lançamento.

## Estrutura do repositório

| Diretório | Componente | Tecnologia |
| --- | --- | --- |
| [app/VinovimFormat](app/VinovimFormat/) | Aplicação para Windows | WPF e .NET 10 |
| [app/VinovimSetup](app/VinovimSetup/) | Instalador | .NET Framework 4.8 |
| [web](web/) | Site, demonstração e centro de ajuda | Next.js e TypeScript |

## Contribuir e obter ajuda

- Para dúvidas sobre o funcionamento, consulte o [Centro de Ajuda](https://vinovimwindows.vercel.app/ajuda).
- Para sugerir alterações ou comunicar um erro, leia o [guia de contribuição](CONTRIBUTING.md) e consulte os [problemas já registados](https://github.com/vitinv1t/vinovim-windows-format/issues).
- Para comunicar uma vulnerabilidade, siga a [política de segurança](SECURITY.md) e utilize o canal privado.

---

[Licença MIT](LICENSE) · © 2026 Vinovim

Projeto independente. Windows é uma marca da Microsoft.
