# Contribuir

Obrigado por querer ajudar!

## Antes de começar
- Veja se já existe um [issue](../../issues) parecido.
- Para um problema, use o modelo "Reportar um problema" e cole o relatório de "Copiar relatório" na app.

## Estrutura
- `app/VinovimFormat` — aplicação WPF (.NET 10).
- `app/VinovimSetup` — instalador (.NET Framework 4.8).
- `web/` — site em Next.js.

## Textos e traduções
O texto em português de Portugal é a chave. Ao adicionar texto novo, acrescente a tradução para en, es e pt-BR em `app/VinovimFormat/Idiomas/`, `app/VinovimSetup/Idioma.cs` e `web/lib/traducoes.ts`.

## Pull requests
1. Crie um ramo a partir de `main`.
2. Mantenha as alterações pequenas e descreva o que mudou e porquê.
3. A CI (app, instalador e site) tem de passar antes de integrar.

Não é permitido código que apague dados sem confirmação explícita do utilizador.
