# Brasa Burger — direção criativa

## Direção atual

A apresentação abre com somente o hambúrguer frontal, estático e recortado com transparência, diante do título HOJE PEDE BRASA. “HOJE PEDE” fica acima do produto e “BRASA.” aparece maior atrás dele, com sobreposição parcial. A frase “Seu próximo desejo começa na primeira mordida.” e o botão “Explore o cardápio” ficam abaixo. O fundo principal é `#E4E5DD`, aproximado do fundo do vídeo.

Na segunda seção, o título aparece em etapas antes do vídeo lento do combo. O vídeo tem bordas suavizadas, só recebe a fonte ao entrar nessa seção e pausa ao sair. Camadas apresenta “OFICINA BRASA — Sua fome. Sua criação.”, com controles de frango, bacon, alface, tomate, cebola e queijo em 3D. A caixa de edição também oferece batatas e nuggets em três tamanhos e refrigerante em copo, com montagem visual do combo sobre a tábua alongada. O cardápio fica imediatamente depois da oficina, em carrossel coverflow com entrada suave. Apresenta Frango Crocante, Bovino com Cheddar sem bacon e Onion Rings Burger; o botão de cada receita sobe à oficina e troca a receita por fade. A sequência anterior por scroll retoma em A Brasa e no encerramento, que mantém o fundo `#131815` e DEU FOME? atrás do hambúrguer remontado.

Consulte o [histórico das modificações](historico-modificacoes.md) para a evolução completa e o [guia de skills](skills-utilizadas.md) para reaproveitar o processo. A análise abaixo registra a base criativa da primeira versão.

## Direção inicial aprovada no chat

- Next.js com React, TypeScript, Tailwind CSS e Motion.
- Branco como cor predominante.
- Frango empanado com bacon como protagonista.
- Sequência de quadros controlada pela rolagem, reversível ao subir.
- Menu antigo de personalização adiado.
- Textos de apresentação redigidos nesta versão; dados comerciais reais ainda não fornecidos.

O `LEIA-ME.md` do ZIP descreve um editor, uma paleta escura e uma foto final. Essas instruções de referência não substituem os pedidos do usuário. A primeira implementação usou nossa animação 3D e fundo branco predominante; as revisões aprovadas estão descritas na direção atual acima.

## Análise das mídias

Foram extraídas e visualizadas todas as folhas de contato em 1 fps e 4 fps dos dois MP4 3D e da abertura WebM do kit. As nove folhas estão em `referencias/`. Os MP4 têm 10 s, 1280 × 720 e 24 fps. O WebM do kit tem 5,7 s, 736 × 466 e 30 fps.

O ZIP contém uma abertura, camadas PNG e o cronograma de um editor; não contém o filme completo desse editor. A abertura foi analisada como referência, e o editor não foi implementado.

**Ideia central:** a vontade de comer se revela camada por camada. O lanche permanece no eixo enquanto o movimento apresenta seus ingredientes e termina com o conjunto montado.

## Inventário visual

| Elemento observado | Desenvolvimento na página |
| --- | --- |
| Hambúrguer fechado | Abertura e encerramento; ponto de reconhecimento do produto |
| Frango empanado | Protagonista e fato central do Frango Crocante |
| Carne bovina | Segundo produto do cardápio, sem bacon |
| Bacon em fatias | Destaque de textura e identificação na cena aberta |
| Cheddar | Amarelo quente da comida e texto sobre sua posição no lanche |
| Anéis de cebola roxa | Contraste natural de cor e detalhe da composição |
| Tomate em rodelas | Cor vermelha e textura visível na separação |
| Alface em folhas | Verde e textura de bordas, identificados no texto |
| Pão com gergelim | Silhueta e aspecto dourado da montagem |
| Tábua de madeira | Base física preservada na animação 3D |
| Fundo escuro | Reservado ao encerramento; retirado das imagens por renderização com alfa |
| Movimento vertical de separação | Narrativa de rolagem com três paradas dedicadas ao clímax |

As mídias inicialmente analisadas não contêm palavras, logotipo ou tipografia para reproduzir. A marca tipográfica e os textos foram criados para a página. A tipografia usa Manrope, servida localmente com a licença OFL; títulos têm peso alto e espaçamento compacto. A interface atual usa fundo cinza claro esverdeado, texto quase preto e laranja queimado, enquanto as demais cores vêm da comida.

## Ritmo e informação

1. **Primeiro olhar:** hambúrguer frontal estático, marca atrás e convite para explorar o cardápio.
2. **Frango Crocante:** entrada gradual de texto e vídeo independente do combo, em loop lento.
3. **Oficina Brasa:** abertura da cena 3D, inclusão/retirada de uma segunda porção e prévia da montagem.
4. **Cardápio:** imediatamente após a oficina; três receitas em carrossel, fotografias com transparência, ingredientes expansíveis e seleção para a oficina.
5. **A Brasa:** apresentação da proposta do cardápio, com o produto montado.
6. **Deu fome?:** produto montado ao centro, fundo escuro e chamada atrás do hambúrguer.

As seções têm pontos de encaixe nativos de rolagem. A posição real de cada seção é medida para manter a correspondência entre texto e quadros mesmo com alterações de tamanho, fontes ou abertura de ingredientes.

## Integridade dos produtos e performance

Os ingredientes não são redimensionados de maneira independente. Os quadros vêm da cena 3D anterior, renderizada novamente apenas para obter transparência. A composição no canvas aplica uma escala uniforme à imagem inteira.

A sequência tem 240 posições e 105 arquivos WebP únicos, cerca de 8,5 MiB. Estados idênticos apontam para o mesmo arquivo. O navegador mantém até 16 bitmaps decodificados, faz descarte explícito e carrega os arquivos com concorrência limitada. Há pôster estático em caso de falha e apresentação sem animação para movimento reduzido.

## Conteúdo comercial

Não foram inventados endereço, telefone, horários, preços, avaliações, popularidade, origem de ingredientes ou histórico do restaurante. Esses campos permanecem em aberto em `lib/content.ts`. As chamadas direcionam para o cardápio; não há checkout ou contato fictício.

## Referências técnicas

- [Exportação estática do Next.js](https://nextjs.org/docs/app/guides/static-exports)
- [Animações de rolagem com Motion](https://motion.dev/docs/react-scroll-animations)
