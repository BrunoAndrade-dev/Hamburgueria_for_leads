# Registro de verificações

Os registros abaixo correspondem a etapas diferentes. As seções históricas não descrevem a composição atual da abertura.

## Entrada sequencial da oficina

- Build e TypeScript aprovados.
- Chrome: primeira etapa com hambúrguer visível, título e caixa com opacidade zero, controles inertes.
- A cena confirma o fim da abertura antes de liberar o fade do título; o temporizador seguinte libera a caixa.
- Etapa final observada com cena aberta, título e caixa com opacidade 1 e controles liberados.
- Saída e retorno à seção reiniciam a etapa do hambúrguer, preservando a seleção de duas porções de bacon usada no teste.
- Nenhum erro de aplicação observado nessa conferência.

## Seis ferramentas e camadas independentes — 5 de dezembro de 2026

- Imagens transparentes dos seis ingredientes carregadas; pão ausente da caixa de ferramentas.
- TypeScript, build estático e `check:workshop` aprovados.
- 486 combinações conferidas em estados abertos e montados, preservando ordem das camadas e posições da receita inicial.
- Chrome: retirada dos cinco novos ingredientes até zero, reinclusão até duas porções, bloqueio dos limites e montagem com todas as porções em dobro.
- Em 375 × 667: duas colunas, sem transbordamento horizontal; queijo retirado de duas até zero por clique e recolocado. Controles também usados pelo teclado.
- Não foram observados erros de aplicação. Permanece o aviso conhecido de depreciação de `THREE.Clock` na biblioteca de renderização.
- A avaliação visual continua limitada à câmera frontal e às telas emuladas no navegador; não houve novo teste em aparelho físico.

## Caixa de ferramentas visual — 5 de dezembro de 2026

- Imagem transparente do frango carregada acima do nome e do contador; pão fora das ferramentas.
- Contagem de uma ou duas porções sincronizada com a cena 3D e com as unidades no singular/plural.
- Inclusão pelo teclado no desktop e inclusão/retirada por clique em 375 × 667 conferidas no Chrome.
- Sem transbordamento horizontal; após a navegação ao controle móvel, o botão começa em aproximadamente 520 px, abaixo da prévia fixa que termina em 416 px.
- Build e TypeScript aprovados. O código da animação 3D não foi alterado nesta revisão.

## Prova interativa da Oficina Brasa — 5 de dezembro de 2026

- `npm run typecheck` e build estático aprovados.
- Exportação Blender: oito ingredientes com malhas fechadas e volume positivo depois da simplificação; resultados em `public/media/workshop/validation.json`.
- GLB conferido: nove malhas (ingredientes e tábua), aproximadamente 4,07 MiB e 135.120 triângulos; espessura nos três eixos.
- Chrome: carregamento do GLB, abertura automática, adição da segunda porção, bloqueio do limite de duas, montagem com duas porções e retirada para uma porção conferidos.
- Inclusão e retirada também conferidas pelo teclado. Não há animação de escala dos ingredientes.
- Em 390 × 844, margem da oficina de aproximadamente 23 px, sem transbordamento horizontal; prévia fixa no topo durante o uso do controle de quantidade, que permanece acessível abaixo dela.
- Nenhum erro de aplicação observado na conferência final. Existe um aviso de depreciação de `THREE.Clock` no ciclo interno do React Three Fiber com Three.js r187. O aviso de sombras da primeira conferência foi resolvido selecionando PCF explicitamente.

Limites desta prova: câmera frontal, uma receita e apenas uma segunda porção de frango. Realismo em outros ângulos, desempenho em aparelhos físicos, testes de perda de contexto WebGL e preferência de movimento reduzido não foram validados nesta etapa. O estado para movimento reduzido está implementado.

## Última revisão: hambúrguer frontal isolado

- `hero-burger-front-cutout.png`: 1672 × 941, RGBA, canal alfa entre 0 e 255.
- Fonte da imagem e carregamento conferidos no navegador; somente o hambúrguer aparece diante da marca.
- Na abertura, vídeo da segunda seção permanece sem atributo `src`.
- Build de produção e verificação TypeScript aprovados após a substituição da imagem.
- A animação da segunda seção não foi alterada nessa revisão; sua conferência funcional está registrada abaixo.

## Abertura estática e entrada da segunda seção

- Build de produção e verificação TypeScript aprovados.
- Imagem estática RGBA na primeira seção; título visível ao redor do recorte.
- Na abertura, vídeo sem atributo `src`; na seção Frango, fonte atribuída, duração 19,875 s e reprodução ativa após a entrada gradual.
- Textos observados inicialmente transparentes e depois visíveis; vídeo e sequência 3D não se sobrepõem na segunda seção.
- Ao avançar para Camadas: quadro 73, sequência com opacidade 1 e vídeo pausado.
- Em 375 × 667: conteúdo da segunda seção termina em 337 px, vídeo começa em 358 px; sem transbordamento horizontal.
- Console sem erros ou avisos na conferência.

## Histórico: vídeo ainda na primeira seção

- Novo vídeo Gemini convertido para H.264, 1280 × 720, 24 fps, duração de 19,875 segundos (metade da velocidade original), sem áudio.
- TypeScript e build estático aprovados após a alteração.
- No navegador: vídeo em reprodução, `loop` e `muted` ativos; sequência por scroll invisível na abertura.
- Ao navegar para Frango: vídeo fora da tela e pausado; sequência no quadro 43 com opacidade 1.
- Em 390 × 844: texto termina em 419 px, área do vídeo começa em 504 px; sem transbordamento horizontal.

## Histórico: primeira versão com sequência 3D na abertura

Conferência concluída em 4 de dezembro de 2026, na exportação estática de produção.

- `npm run typecheck` e `npm run build`: aprovados.
- Sequência: 240 posições, 105 arquivos WebP únicos com transparência; arquivos e dimensões conferidos.
- Navegação por âncoras e encaixe das seções conferidos no navegador.
- Avanço e retorno por teclado: quadro 43 → 73 → 43, com as seções correspondentes alinhadas ao topo.
- Encerramento: quadro 239, hambúrguer montado no centro e título atrás do produto.
- Cardápio: dois produtos, detalhes de ingredientes acessíveis por clique e teclado, sem editor.
- Telas móveis de 390 × 844 e 375 × 667 conferidas. Na menor tela, os controles do cardápio terminam em 612 px, dentro dos 667 px disponíveis; sem transbordamento horizontal.
- Console da prévia de produção: nenhum erro ou aviso observado na conferência final.

## Limites da verificação

O comportamento com preferência de movimento reduzido está implementado, mas não foi emulado nesta conferência. Não houve teste em dispositivos físicos nem comparação entre vários navegadores.

Preços, endereço, horários e contato reais não foram fornecidos e permanecem ausentes. Os botões conduzem ao cardápio; esta versão não realiza pedidos. Publicação externa não foi realizada.

As adaptações do build para este ambiente estão documentadas no README. Os servidores temporários de teste foram encerrados após a conferência.

## Carrossel e receitas — 6 de dezembro de 2026

- `npm run check:workshop`: 702 combinações das três receitas verificadas em cinco posições da abertura; ordem das camadas e pão preservados, proteína sempre presente.
- Exportação Blender: bovino e Onion Rings com malhas fechadas e volume positivo após simplificação. Os relatórios estão em `public/media/workshop/validation-*.json`.
- Build estático e TypeScript aprovados.
- Pôster do Onion Rings inspecionado visualmente; usa as peças da cena 3D.
- Após a tentativa de abrir outra porta, foi identificada a prévia já em execução na porta 3000; o teste prosseguiu no navegador integrado, sem interromper o servidor do usuário.
- Navegação pelo carrossel e seleção de bovino, Onion Rings e retorno ao frango verificadas. A página subiu até a oficina, que carregou as camadas e ferramentas da receita correta.
- Bovino: inclusão da segunda porção e bloqueio do máximo verificados. Onion Rings: zero, uma e duas porções, bloqueio da retirada da única carne e montagem com duas porções de rings verificados; cena atingiu o estado estável esperado.
- Inspeção visual das novas cenas abertas e da montagem do Onion Rings realizada. Console sem erros de aplicação; aviso já conhecido de depreciação de THREE.Clock na dependência permanece.
- Em viewport 375 × 667, carrossel e grade de duas colunas sem overflow horizontal; navegação circular acionada por Enter no controle. Gestos de toque e dispositivos físicos não foram testados.
- Movimento reduzido segue implementado, sem emulação nesta sessão.

## Suavização da abertura — 6 de dezembro de 2026

- Frango, bovino e Onion Rings selecionados no cardápio e abertos até o estado preparado/estável na prévia local. Inspeção visual confirmou as peças visíveis após a troca.
- Seleção repetida do Onion Rings reiniciou a receita e abriu novamente; inclusão de segunda carne e montagem manual verificadas.
- Console sem novos erros durante a repetição final dos testes, após correção da sincronização entre receitas.
- Build e TypeScript aprovados. Não foi realizado benchmark de FPS em dispositivos físicos.

## Enquadramento inicial do cardápio — 6 de dezembro de 2026

- A versão estática abriu com Bovino com Cheddar ativo e centralizado, frango à esquerda e Onion Rings à direita.
- Na largura de 1280 px, os três cards ficaram inteiros dentro da área horizontal do carrossel; centro do card ativo alinhado ao centro do contêiner.
- Build e TypeScript aprovados. Navegação e comportamento mobile mantidos.

## Retorno ao cardápio — 6 de dezembro de 2026

- Selecionado Onion Rings no carrossel, navegado até A Brasa e retornado ao cardápio pela navegação que aciona a rolagem suave.
- Ao reentrar na seção, Bovino com Cheddar voltou a ser o slide ativo, com diferença inferior a 0,1 px entre seu centro e o centro do carrossel.
- Build e TypeScript aprovados.

## Acompanhamentos e bebida — 6 de dezembro de 2026

- Sete imagens com alfa geradas e sete malhas com volume positivo, fechamento e profundidade verificadas no exportador Blender.
- `npm run check:combo`: fluxo de escolhas/recusas, limites e 243 composições sem sobreposição horizontal e dentro da tábua aprovados.
- `npm run check:workshop`: 702 combinações dos ingredientes continuam aprovadas.
- Build estático e TypeScript aprovados.
- No navegador: batata e nuggets simultâneos, tamanhos pequena/média/grande, duas porções de batata e duas unidades de refrigerante, bloqueio no máximo, montagem, tábua ampliada e preservação das escolhas ao trocar frango por bovino verificados. Uma única embalagem/copo aparece por produto.
- Recusa de bebida liberou a prévia quando acompanhamentos já estavam escolhidos; recusa de ambas as etapas também liberou. Adicionar refrigerante desmarcou a recusa.
- Corrigida a interceptação dos cliques do cardápio pelo plano do wrapper 3D; seleção pelo mouse verificada na versão final.
- Em 375 × 667: navegação de abas por clique e teclado, recusa nas duas etapas e botão liberado verificados; sem overflow horizontal. O painel se alinha abaixo da prévia fixa e os campos recebem margem de rolagem, evitando sobreposição da prévia sobre os controles.
- Console sem erros de aplicação nos testes finais. Sem teste em dispositivos físicos ou benchmark de FPS; movimento reduzido implementado, sem emulação nesta etapa.

## Cestas metálicas frontais — 7 de dezembro de 2026

- Seis novas imagens PNG com canal alfa verificadas, com frente centralizada e cabos inteiros.
- Sete peças exportadas em `extras-front.glb`: cestas atualizadas e refrigerante anterior, com dimensões nos três eixos, volume positivo e malhas fechadas.
- `npm run check:combo`: regras e 243 composições aprovadas com as novas dimensões.
- Build estático e TypeScript aprovados.
- No navegador, batatas e nuggets dos três tamanhos foram selecionados e inspecionados lado a lado sobre a tábua. Cabos e visão frontal presentes nas miniaturas e na cena. Console sem erros de aplicação.
- Os recursos e modelos anteriores foram preservados; não houve alteração das regras de porções. Dispositivos físicos e ângulos livres não foram testados nesta etapa.

## 07/12/2026 — Sacola e revisão do pedido

- `npm run check:order`: snapshots independentes, edição sem duplicação, preservação da quantidade do item, restauração independente do combo, contatos para retirada, endereço para delivery, troco condicional, omissão de dados de entrega na retirada e link codificado verificados.
- `npm run check:workshop`: 702 combinações em cinco posições aprovadas. `npm run check:combo`: escolhas, limites, sete volumes e 243 composições aprovados.
- Build estático final aprovado com verificação TypeScript; `git diff --check` sem problemas.
- Navegador: adicionar receita sem bacon com batata média e refrigerante; editar e reinserir bacon sem duplicação; alterar quantidade e remover; adicionar sem extras por recusa explícita; reinício com frango empanado e etapas de extras ainda não definidas.
- Retirada com nome e telefone, dinheiro e troco de R$ 100; delivery com validação dos campos vazios e endereço preenchido; troca para Pix e cartão, sem levar informações de troco à mensagem. Botão de WhatsApp desabilitado por falta de número real.
- Sacola testada em 375 × 667, sem transbordamento horizontal. Fechamento e restauração da página, foco de revisão e formulário móvel conferidos; cabeçalho ajustado para a nova ação. Navegação completa para recarregar confirmou sacola vazia.
- Console sem erros de aplicação nas verificações. Não houve envio de mensagens, uso de WhatsApp real, pagamento, teste em dispositivo físico ou teste com número de estabelecimento configurado.

## 07/12/2026 — Sacola compacta no cabeçalho

- Build e TypeScript aprovados; ícone SVG com contador e nome acessível conferidos no navegador.
- Navegação centralizada na área visível do desktop, com sacola imediatamente ao lado de “Escolha o seu”. Abertura e fechamento da sacola verificados.
- Em 375 × 667, cabeçalho sem transbordamento horizontal, com ícone e contador compactos. Comportamento de navegação móvel existente preservado.

## 07/12/2026 — Sobre a Brasa

- Build estático e TypeScript aprovados, sem dependências novas. `git diff --check` aprovado.
- Imagem aprovada convertida para WebP de 272 KB, mantendo 1536 × 1024; original preservado fora da pasta pública.
- Navegador desktop: foto carregada com resolução completa, título e dois parágrafos legíveis, composição em duas colunas e pin visível. Destino do link conferido no DOM contra a URL fornecida, incluindo o identificador do estabelecimento; abertura do Maps externo não testada nesta etapa.
- Em 375 × 667: texto mantido visível, foto empilhada e localização acessível por teclado, sem overflow horizontal. Foto e texto conferidos em posições distintas da rolagem.
- Encerramento “DEU FOME?” continua mostrando o hambúrguer montado sobre o fundo escuro. Console sem erros de aplicação.
- Movimento reduzido respeitado na implementação, sem emulação nesta etapa. História factual e endereço por extenso aguardam informações do restaurante; texto atual institucional e imagem identificada como ilustrativa.

## 07/12/2026 — Nova logo e localização na abertura

- Build estático e TypeScript aprovados; `git diff --check` sem problemas.
- Logo fornecida carregada no cabeçalho com arquivo original de 150 × 150 e enquadramento CSS, sem recriar ou alterar a arte.
- Desktop: navegação centralizada, logo à esquerda e localização ao lado de “Explore o cardápio”. Em 375 × 667, os dois botões permanecem lado a lado e a página não apresenta overflow horizontal.
- Destino do novo botão comparado com o link da seção Sobre: URLs idênticas. Não houve abertura do Maps externo nesta etapa.
- Console sem erros de aplicação. A geração demorou mais com pouca memória disponível no computador; compilação e verificação de tipos concluíram com sucesso.

## 07/12/2026 — Restauração da logo original

- Marca original restaurada; imagem descartada e seletores CSS exclusivos removidos.
- Busca em componentes, estilos, biblioteca e recursos públicos sem referências à logo retirada. Botão de localização preservado.
- Sintaxe TSX validada com TypeScript e `git diff --check` aprovado. Build completo e nova conferência visual não repetidos nesta alteração localizada.

## 07/12/2026 — Textos finais e limpeza para versionamento

- Novas legendas e rótulo “SEU PRÓXIMO FAVORITO” conferidos no desktop e em 375 × 667; sem overflow horizontal.
- Build estático com TypeScript aprovado. `check:workshop` (702 combinações), `check:combo` (243 composições) e `check:order` aprovados; `git diff --check` sem problemas.
- Removidos 33 seletores sem uso e a constante inicial de ingredientes não consumida. Contador da sacola calculado uma única vez por render.
- Recursos públicos reduzidos de aproximadamente 71 MB para 54 MB: seis imagens antigas retiradas após confirmar igualdade com os originais preservados; modelo e validação antigos arquivados fora da aplicação.
- Na versão estática final, modelo atual de batata média carregou, atingiu o estado de animação concluída e permaneceu na combinação. Recusa de bebida e inclusão na sacola verificadas. Console sem erros de aplicação.
- Publicação na Vercel permanece a cargo do usuário. Não houve deploy nesta etapa.

## 07/12/2026 — Correções do cabeçalho móvel

- Build e TypeScript aprovados; `git diff --check` sem problemas.
- Conferência em 320, 375 e 430 pixels: três links visíveis, centro da navegação alinhado ao centro da área útil, sem overflow horizontal ou colisão com a sacola e a marca.
- Navegação para “A Brasa” e abertura/fechamento da sacola verificadas no celular. Console sem erros de aplicação.
- Frase final com `display: none` nos três tamanhos móveis; título e chamada para o cardápio mantidos. Regras do desktop preservadas.
