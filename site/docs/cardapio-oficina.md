# Cardápio conectado à oficina

## Comportamento aprovado

O cardápio apresenta Frango Crocante, Bovino com Cheddar sem bacon e Onion Rings Burger em um carrossel coverflow. Ao carregar e ao retornar à seção depois de sair dela, o Bovino com Cheddar fica centralizado, com Frango Crocante à esquerda e Onion Rings à direita. No desktop, as larguras se ajustam para mostrar os três cards sem cortes laterais. A seção aparece com fade-in ao entrar na tela. Há navegação por toque, controles anterior/próximo, paginação e teclado. A troca de produtos fica sob controle do visitante.

“Adicionar à caixa de edição” escolhe a receita e sobe suavemente para `#camadas`. A oficina mantém o renderizador ativo, prepara a receita durante a subida e combina o fade-in com a abertura 3D antes dos textos e controles. O início espera um primeiro quadro preparado, sem pausa fixa. A seleção começa novamente com uma porção dos ingredientes da receita, inclusive ao escolher a mesma receita. As escolhas permanecem ao sair e voltar à seção sem selecionar outro produto.

O pão está sempre presente e não aparece nos controles. A proteína da receita aceita 1–2 porções; os demais ingredientes aceitam 0–2. Zero retira a camada completamente. A caixa mostra os ingredientes da receita selecionada. A montagem visual do combo foi adicionada à oficina; [regras dos acompanhamentos e bebida](acompanhamentos-3d.md). Preços e pedidos seguem fora desta entrega.

## Receitas

- **Frango Crocante:** pão, frango empanado, bacon, alface, tomate, cebola e cheddar.
- **Bovino com Cheddar:** pão, carne bovina, alface, tomate, cebola e cheddar. Sem bacon.
- **Onion Rings Burger:** pão, carne bovina, onion rings, cheddar e bacon.

## Recursos 3D

Os modelos `frango.glb`, `bovino.glb` e `onion-rings.glb` ficam em `../public/media/workshop/`. Cada camada é uma malha fechada com volume. As posições são definidas em `../lib/workshop-layers*.json`. A inclusão, retirada, abertura e montagem usam translação e rotação, sem animação de escala. O enquadramento da câmera afeta o conjunto uniformemente.

As malhas seguem a reconstrução existente: silhuetas e texturas fotográficas com profundidade inferida. Isso preserva o aspecto frontal; não equivale à digitalização física de cada alimento nem garante hiper-realismo em todos os ângulos. A câmera segue frontal.

Os onion rings usam o recorte gerado com transparência em `../../output/video-3d/assets/rings.png`. O pôster do Onion Rings é renderizado a partir das mesmas peças exportadas para a oficina, sem criar uma segunda receita visual independente.

### Reprodução

Com Blender 4.0 e NumPy disponíveis, na raiz:

```bash
blender -b output/video-3d/hamburguer-sem-bacon.blend --python scripts/export_workshop_3d.py -- --variant bovino
blender -b output/video-3d/hamburguer-frango.blend --python scripts/export_workshop_3d.py -- --variant onion-rings
cd site
npm run check:workshop
npm run build
```

O exportador não salva alterações nos `.blend` originais. Os relatórios `validation-bovino.json` e `validation-onion-rings.json` registram fechamento e volume das malhas simplificadas.

## Crédito e referências

Adaptado de **Skiper UI — Skiper 49 / Carousel_003**, por **@gurvinder-singh02**, a partir do código enviado pelo usuário. [Crédito no guia de skills](skills-utilizadas.md#crédito-do-carrossel-skiper-ui). A implementação usa [Swiper React](https://swiperjs.com/react) e o Motion já existente no projeto.

## Prompt do recurso novo

O recorte foi criado com a ferramenta integrada Imagegen, com fundo transparente, e copiado para `../../output/video-3d/assets/rings.png` e `../public/media/workshop/rings-tool.png`. As demais texturas foram reaproveitadas da reconstrução existente.

```text
Create a single isolated ingredient portion for an ultra photorealistic gourmet burger: three crispy golden deep fried onion rings resting horizontally, stacked loosely in a low compact mound, all rings entirely visible within the frame. Frontal food product photography with camera only 12 degrees above table level, matching a straight-on burger ingredient view. Realistic irregular panko and batter crust with crisp tiny crumbs, amber golden highlights and deep brown toasted flecks, visible open holes and thick rounded cylindrical bodies with real depth. Soft studio lighting from upper left and gentle right fill. Entire object tack sharp. Transparent background with genuine alpha, no surface, no plate, no shadows outside the onion rings, no garnish, no burger, no letters. Wide landscape crop, 3:1 silhouette aspect, leave 10 percent transparent padding on all sides. This is an ingredient texture reference for constructing a closed volumetric 3D mesh, not an assembled burger.
```
