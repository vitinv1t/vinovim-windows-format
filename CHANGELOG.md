# Alterações

## 4.2.6-preview.1
Versão de teste da interface Vinovim Windows. Para PCs Intel e AMD, escolha o instalador x64. Para Windows em ARM, escolha ARM64.

- Pesquisa de comandos com Ctrl + K e navegação pelas setas.
- Barra de passos com realce animado e seleção por arrasto.
- Modo Foco para adiar avisos de versão sem ocultar alertas da instalação.
- Temas claro e escuro.

Esta versão permite operações reais no disco. Para explorar a interface, fique nos passos iniciais.

## 4.2.5
- A última verificação já não pede para escrever FORMATAR: carrega em **Deseja formatar?**, o botão gira e passa a **Formatar**; um segundo toque confirma. Ao lado, **Deseja cancelar?** volta ao passo da ISO sem alterar nada. Disponível em português, português do Brasil, inglês e espanhol.
- Novo ícone da app (hexágono com um V).

## 4.2.4
- Arrastar a ISO do Explorador para a app passa a usar o método antigo do Windows (WM_DROPFILES), que funciona com a app a correr como administrador. O Ctrl+V e o clique continuam a funcionar.

## 4.2.3
- Passo 3: pode copiar a ISO no Explorador e carregar em **Ctrl+V** na app. O Windows não deixa arrastar ficheiros de um Explorador normal para uma app de administrador, mas a área de transferência funciona sempre. Arrastar continua disponível quando o Windows o permite.

## 4.2.2
- Arrastar a ISO para a zona do passo 3 passa a funcionar também com a app a correr como administrador (o Windows bloqueava o arrastar a partir do Explorador). Se o seu Windows ainda o bloquear, clicar na zona abre o seletor de ficheiros.

## 4.2.1
- A zona "Largue aqui a ISO do Windows" tem agora uma pasta animada: um ficheiro paira, cai lá dentro e a pasta abre-se com um clarão de luz. Ao arrastar uma ISO por cima, a pasta abre-se à espera.

## 4.2.0
- No fim de cada operação, a app mostra um resumo: quantos passos foram concluídos (e quantos tiveram erro) e quanto tempo demorou.
- Site: o assistente de ajuda guarda, de forma anónima, os votos e as perguntas sem resposta para melhorar as respostas. Contador de transferências (uma por browser e por versão).
- GitHub: Dependabot, análise CodeQL e opção de pré-lançamento ao publicar uma versão.

## 4.1.0
- Novo botão **Copiar relatório**: junta diagnóstico, ISO e registo num só texto para colar num pedido de ajuda (sem a chave do Windows).
- Antes de formatar, a app mostra quantos GB de Documentos, Imagens e Ambiente de trabalho existem só no disco do Windows e avisa se a pasta da cópia de segurança está nesse disco.
- Traduções completas em português (Portugal), inglês, espanhol e português (Brasil).
- Site: pré-visualização atualizada para a versão 4, página de ajuda com problemas comuns e assistente (escrita ou voz), imagem de partilha, sitemap e robots.
- GitHub: modelos de pedido, CONTRIBUTING, SECURITY e notas de versão a partir deste ficheiro.

## 4.0.2
- Barra de navegação inferior com fundo translúcido em vez de preto.

## 4.0.1
- Corrigido o ecrã preto e os botões cortados ao mudar a escala da interface ou recolher a barra lateral.
- Corrigido o texto cortado na caixa de confirmação "FORMATAR".

## 4.0.0
- Nova barra lateral recolhível, notificações, novos controlos e animações.
- Definições de escala e idioma (pt-PT, en, es, pt-BR) na app, no site e no instalador.
