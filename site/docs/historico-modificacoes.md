# Histórico de modificações

Registro por etapas aprovadas no chat. O estado atual está descrito primeiro; as etapas seguintes explicam como chegamos até ele. Os arquivos de mídia anteriores foram preservados.

## Estado atual

| Parte | Comportamento |
| --- | --- |
| Abertura | Somente hambúrguer frontal, estático e com transparência; título HOJE PEDE BRASA. com sobreposição parcial, frase de apoio e botão para o cardápio |
| Frango Crocante | Textos entram em sequência e o vídeo do combo aparece por último; reprodução lenta em loop, independente do scroll |
| Oficina Brasa (`#camadas`) | Porções independentes de frango, bacon, alface, tomate, cebola e queijo; abertura e remontagem 3D |
| Cardápio | Frango Crocante e Bovino com Cheddar sem bacon, com consulta aos ingredientes |
| A Brasa | Apresentação da proposta e retomada da montagem |
| Encerramento | Hambúrguer remontado ao centro, fundo escuro e DEU FOME? atrás do produto |

Fundo principal: `#E4E5DD`. Encerramento: `#131815`. Tipografia: Manrope local, com peso 800 nos títulos. Laranja de destaque: `#C94925`.

## 1. Reconstrução das mídias

Foram produzidas versões de frango empanado com bacon e bovino sem bacon, usando cenas 3D com separação e remontagem. O objetivo foi evitar o achatamento das camadas observado nas primeiras animações.

As cenas e vídeos estão em `../../output/video-3d/`. Os scripts de preparação, construção, renderização e codificação estão em `../../scripts/`. Essas mídias são uma reconstrução; não constituem uma reprodução exata de toda a geometria do vídeo de referência.

## 2. Primeira landing page

- Aplicação criada em `site/`, usando Next.js App Router, React, TypeScript, Tailwind CSS e Motion.
- Fundo inicialmente branco e protagonista definido como frango empanado com bacon.
- Análise das mídias em folhas de contato de 1 fps e 4 fps, preservadas em `referencias/`.
- Sequência com 240 posições e 105 imagens WebP únicas com transparência, cerca de 8,5 MiB.
- Pontos de encaixe nativos da rolagem, cardápio de consulta e encerramento com texto atrás do hambúrguer.
- Editor antigo do kit não implementado, conforme orientação do usuário.

## 3. Vídeo independente na abertura

O vídeo `gemini_generated_video_186b46d5.mp4` substituiu a imagem inicial. Foi preparado um MP4 H.264, 1280 × 720, 24 fps, sem áudio, com aproximadamente 19,875 segundos: metade da velocidade original e em loop.

Nesse estágio ele aparecia na primeira seção, separado da sequência por scroll. Posteriormente foi transferido para a segunda seção.

## 4. Cor de fundo e integração das bordas

O fundo principal e o cabeçalho passaram para `#E4E5DD`, tom aproximado medido na região superior central do vídeo. A mídia possui iluminação variável; portanto, não existe uma única cor exata em todo o fundo.

Uma máscara CSS combina gradientes horizontais e verticais para suavizar as quatro bordas do vídeo. O centro permanece opaco. Essa máscara continua no vídeo da segunda seção.

## 5. Marca atrás do produto

A composição da primeira seção foi centralizada, com BRASA BURGER em Manrope ExtraBold atrás da mídia. A frase aprovada foi “Seu próximo desejo começa na primeira mordida.”, acompanhada do botão “Explore o cardápio”. Foram feitos ajustes para desktop e celular.

## 6. Abertura estática e vídeo na segunda seção

O fundo opaco do vídeo encobria parte da marca. A solução aprovada foi dividir a apresentação:

- Primeira seção com recorte estático transparente do combo.
- Vídeo transferido para “Crocância que chama. Sabor que fica.”.
- Reconstrução 3D mantida nas seções seguintes.

Na segunda seção, Motion detecta quando 55% dela está visível. O rótulo entra primeiro; as linhas do título começam em 0,25 s, 0,65 s e 1,05 s. Descrição, lista de ingredientes e vídeo começam em 1,35 s, 1,6 s e 1,9 s, respectivamente. Cada entrada dura 0,85 s e usa opacidade e deslocamento vertical de 18 px. As entradas se sobrepõem suavemente.

O vídeo nasce sem `src`; o arquivo é atribuído ao entrar na seção. Ele pausa ao sair ou quando a página fica oculta. Ao retornar, a entrada se repete e a reprodução retoma a posição anterior. Com movimento reduzido, os atrasos e deslocamentos são retirados e o pôster substitui a reprodução.

## 7. Somente o hambúrguer na abertura

O usuário forneceu `gemini_generated_video_2a144c21.mp4`. Seu primeiro quadro frontal serviu de base para `hero-burger-front-cutout.png`, que substituiu o combo na primeira seção. Batatas e refrigerante continuam apenas no vídeo da segunda seção.

Os recortes foram feitos com edição generativa de imagens e alfa real. Os prompts e suas limitações estão em [recorte frontal](recorte-burger-frontal.md) e [recorte anterior do combo](recorte-combo.md).

## 8. Nova chamada na abertura

O título passou a ser “HOJE PEDE BRASA.”. “HOJE PEDE” fica acima do produto; “BRASA.” ocupa uma linha maior atrás do hambúrguer. A imagem foi reduzida e reposicionada para preservar a leitura, com composição própria para celular. A marca permanece no cabeçalho.

## 9. Entrada gradual da primeira seção

Foi adicionada uma entrada mais rápida que a da segunda seção: HOJE PEDE (0 s), BRASA. (0,15 s), hambúrguer (0,3 s), frase de apoio (0,5 s), botão (0,65 s) e indicação de rolagem (0,8 s). Cada elemento faz fade com deslocamento vertical de 12 px durante 0,5 s. A composição inteira aparece em cerca de 1,3 s, com transições sobrepostas.

A entrada é acionada quando 55% da seção está visível e se repete ao retornar. A preferência de movimento reduzido retira deslocamento, duração e atrasos.

Em ajuste posterior, o início da entrada do hambúrguer passou de 0,3 s para 0,8 s, dando mais tempo à leitura da chamada. Os demais tempos foram mantidos; a imagem termina de aparecer em 1,3 s.

## 10. Prova da oficina 3D

Aprovados o texto “OFICINA BRASA — Sua fome. Sua criação.” e a prova de adicionar/retirar uma segunda porção de frango. React Three Fiber e Three.js foram escolhidos com aprovação do usuário.

A seção `#camadas` foi substituída pela oficina. A cena original foi exportada em GLB, com materiais adaptados ao navegador e malhas simplificadas, todas verificadas como fechadas e com volume positivo. A interação usa deslocamentos rígidos e reenquadramento uniforme da câmera; não achata nem anima a escala dos ingredientes.

O escopo está limitado ao Frango Crocante com uma ou duas porções. Os outros ingredientes, preços e fluxo de pedido permanecem para definição posterior. [Detalhes e reprodução](oficina-3d.md).

## 11. Caixa de ferramentas visual

O usuário definiu porção como unidade do contador e retirou o pão das ferramentas editáveis. O painel de receita foi substituído por uma grade visual, começando somente pelo frango empanado. A imagem transparente vem do recurso já usado na cena, sem incluir a mesa ou o ambiente da referência.

A imagem e o nome ficam acima do contador − / quantidade / +, com unidade no singular ou plural. A interação mantém o limite anterior de uma ou duas porções e as mesmas animações de inclusão, retirada e montagem. A grade adapta a quantidade de colunas à largura disponível.

## 12. Cinco ingredientes adicionais na caixa de ferramentas

Bacon, alface, tomate, cebola e queijo passaram a ter imagem transparente e contador independente, com intervalo de zero a duas porções aprovado pelo usuário. Cada receita começa com uma porção de cada item. O frango mantém o intervalo anterior de uma a duas porções; o pão permanece fixo.

A cena reaproveita as malhas existentes, sem alterar sua forma ou escala. A presença de cada instância é animada independentemente; as camadas superiores fecham o vão de ingredientes removidos ou abrem espaço para porções extras. A prévia acompanha os controles durante a rolagem, inclusive no desktop. A sequência 3D antiga só reaparece ao sair da oficina, evitando duas montagens sobrepostas.

Foram verificadas matematicamente as 486 combinações possíveis, abertas e montadas. No Chrome foram testadas retirada total dos cinco itens, reposição até o limite, montagem completa e uso dos controles no celular.

## 13. Caixa de ferramentas mais próxima do título

A frase “Escolha sua receita, ajuste os ingredientes e encontre sua combinação.” foi retirada da oficina. O painel e os ingredientes passaram a ocupar o espaço liberado, ficando mais acima, próximos de “Sua fome. Sua criação.”. As regras e as animações dos ingredientes não mudaram.

## 14. Cardápio logo após a oficina

A seção “A combinação completa — O detalhe faz a mordida.” foi removida da página e dos pontos de rolagem. O cardápio agora vem imediatamente depois da oficina. A visibilidade da sequência antiga foi ajustada à nova quantidade de seções, para não sobrepor a edição nem o cardápio; ela é retomada em A Brasa e no encerramento.

## 15. Entrada da oficina em três etapas

A entrada foi organizada na ordem solicitada: fade do hambúrguer e abertura das camadas, textos e, por último, caixa de edição. O título só é revelado após a cena confirmar que a abertura terminou; a caixa começa a entrar 850 ms depois, quando o fade do texto já terminou. Os controles ficam inativos e fora da navegação por teclado até essa etapa.

Ao sair e voltar à seção, a apresentação reinicia com o hambúrguer montado, mantendo as porções escolhidas. O modo de movimento reduzido elimina os atrasos e os deslocamentos. Em caso de erro da cena, a imagem de reserva continua disponível e a página revela os textos e a caixa sem depender de uma abertura que não pode ser executada.

## 16. Entrada da oficina acelerada

A pedido do usuário, a pausa inicial caiu de 650 para 180 ms e a abertura de apresentação ficou duas vezes mais rápida. O fade do título passou de 700 para 350 ms, o intervalo até a caixa de 850 para 380 ms e os fades da cena e da caixa de 750 para 400 ms. A ordem foi preservada; as animações posteriores de edição continuam com o ritmo anterior.

## Validação e pendências

Build e TypeScript aprovados após a última alteração de código. A abertura frontal foi conferida no navegador. A etapa anterior também verificou a entrada e pausa do vídeo, ausência de `src` na abertura, retorno ao quadro 73 na seção Camadas e composição móvel em 375 × 667. Consulte [o registro de verificações](verificacao.md) para distinguir os testes de cada versão.

Preços, endereço, horários e contato reais permanecem pendentes. Não há checkout, configurador completo de ingredientes ou publicação externa. A prova foi conferida no navegador; testes em dispositivos físicos permanecem pendentes.

## 17. Cardápio em carrossel e seleção de receitas

- Carrossel coverflow adaptado do Skiper UI / Carousel_003, com crédito autorizado no README e guia de skills.
- Entrada do cardápio por fade-in, controles por toque, teclado e botões.
- Inclusão do Onion Rings Burger: pão, bovino, onion rings, cheddar e bacon.
- Modelos bovino sem bacon e Onion Rings preparados para abertura na oficina, com malhas volumétricas e sem animação de escala.
- Botão “Adicionar à caixa de edição” seleciona a receita, sobe à oficina e troca o conteúdo por fade.
- Pão fixo, proteína de 1 a 2 porções e demais ingredientes de 0 a 2; preços e combos seguem pendentes.
- [Funcionamento e reprodução](cardapio-oficina.md).

## 18. Troca e abertura contínuas na oficina

- Removidos o remonte do Canvas a cada seleção, a espera entre fades e a pausa fixa de 180 ms antes de abrir.
- Carregamento antecipado por foco, ponteiro e clique no botão do cardápio.
- Texturas e materiais preparados antes da exibição; confirmação de prontidão após o primeiro quadro fechado.
- Abertura inicial com aceleração e desaceleração suaves, junto do fade de entrada.
- Sincronização por seleção evita aplicar dados da receita anterior em um quadro de transição; troca de peças preserva o renderizador.
- Edição de porções e montagem manual mantidas.

## 19. Enquadramento inicial do carrossel

- Bovino com Cheddar como slide inicial central, com frango à esquerda e Onion Rings à direita.
- Largura dos cards ajustada a um terço da área disponível no desktop para evitar cortes nas laterais.

## 20. Centralização ao retornar ao cardápio

- Ao entrar novamente na seção, o carrossel recalcula as dimensões e retorna ao Bovino com Cheddar centralizado, sem deslocamento animado.
- A navegação continua livre enquanto o visitante permanece no cardápio.

## 21. Acompanhamentos e bebida na oficina

- Três abas na caixa de edição, com batatas e nuggets em três tamanhos e refrigerante em copo único.
- Escolhas opcionais de uma ou duas porções/unidades, remoção e caixas “Não quero”.
- Prévia completa liberada somente após definir acompanhamentos e bebida.
- Hambúrguer se monta, tábua se alonga e as peças entram com fade, pouso e sombra, sem animação de escala dos alimentos.
- Uma peça por produto, com indicação textual para duas porções/unidades; escolhas permanecem ao trocar de hambúrguer, conforme confirmação no chat.
- [Funcionamento, recursos e reprodução](acompanhamentos-3d.md).

## 22. Cestas metálicas em vista frontal

- Recriadas as seis imagens de batatas e nuggets a partir da referência de cesta metálica do usuário, nos tamanhos pequeno, médio e grande.
- Vista frontal centralizada, transparência e cabo completo; imagens e peças da oficina atualizadas em conjunto.
- A amostragem da reconstrução foi ampliada para preservar o contorno fino dos cabos; ingredientes anteriores mantêm a resolução padrão.
- Recursos antigos preservados; refrigerante e lógica de escolha mantidos.

## 23. Sacola e preparação do pedido

- Sacola em memória com combinações independentes, edição, remoção e quantidade; indicador no cabeçalho e aviso após salvar.
- A oficina inicia uma nova receita de frango empanado após adicionar. Edição restaura ingredientes e extras sem duplicar a combinação.
- Contatos para delivery e retirada; endereço para delivery; Pix, cartão e dinheiro, com pergunta e valor de troco.
- Revisão da mensagem de WhatsApp com modalidade e escolhas completas. Envio bloqueado até cadastrar contato real; sem preços, taxas ou pagamento online.
- Guia em `sacola-pedidos.md`, com links nos READMEs e teste `check:order`.

## 24. Cabeçalho com sacola compacta

- Texto e borda da sacola substituídos por ícone e contador, mantendo nome acessível para leitores de tela.
- Sacola e “Escolha o seu” agrupados à direita; navegação centralizada no desktop. Layout compacto preservado no celular.

## 25. Sobre o restaurante e localização

- “O encontro que dá vontade” substituído por “O sabor tem uma história”, com apresentação institucional e compromisso com os ingredientes e a montagem.
- Foto ilustrativa ultrarrealista de mãos finalizando o hambúrguer, gerada e aprovada antes da implementação; original preservado e WebP otimizado para o site.
- Pin e “Como chegar” abrem exatamente a localização enviada no Google Maps, sem inventar endereço, horários ou história factual.
- Composição editorial responsiva, marca discreta ao fundo e entrada suave em sequência; animação do encerramento preservada.

## 26. Logo Braza House Burger e localização na abertura

- A imagem fornecida foi aplicada temporariamente ao cabeçalho e depois retirada a pedido do usuário (ver etapa 27).
- Botão “Localização”, com pin e entrada suave, adicionado ao lado de “Explore o cardápio”, usando o mesmo destino exato do Google Maps da seção Sobre.
- Acessibilidade do link da marca e aviso de nova aba no acesso ao Maps; layout adaptado ao celular.

## 27. Restauração da logo original

- Marca tipográfica “brasa” com símbolo e “BURGER” restaurada no cabeçalho.
- Removidos o arquivo da logo descartada e todos os seletores CSS exclusivos dela, inclusive ajustes responsivos.
- Botão de localização, navegação centralizada e sacola compacta preservados.

## 28. Textos da segunda seção e limpeza antes da entrega

- Rótulo “Frango Crocante” substituído por “SEU PRÓXIMO FAVORITO”, acompanhado por linha laranja.
- Legendas atualizadas para “Crocância por fora”, “Sabor em cada camada” e “Vontade de repetir”.
- Removidos seletores de anotações e seções antigas, constante inicial de ingredientes sem uso e repetição do cálculo do contador da sacola.
- Seis imagens antigas de acompanhamentos retiradas da pasta pública depois de confirmar que suas cópias originais em `output/video-3d/assets/combo` eram idênticas. Modelo e validação antigos arquivados em `output/video-3d/legacy/combo`, sem integrar a publicação.

## 29. Menu completo e encerramento no celular

- “O sabor”, “Cardápio” e “A Brasa” passam a aparecer juntos no cabeçalho móvel, centralizados entre a marca e a sacola.
- Marca, fontes e espaçamentos se adaptam à largura disponível; removidas regras móveis antigas conflitantes e a ocultação de “A Brasa”.
- Frase “A gente entende. Sua próxima mordida tem tudo para ser Brasa.” ocultada apenas no celular, conforme o escopo solicitado. Título, hambúrguer e botão do encerramento preservados.
