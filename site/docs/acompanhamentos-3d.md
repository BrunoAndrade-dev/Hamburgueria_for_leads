# Acompanhamentos e bebida na oficina

## Escolhas aprovadas

A caixa de edição tem três abas: Hambúrguer, Acompanhamentos e Bebida. Batata frita e nuggets podem ser escolhidos juntos. Cada acompanhamento aceita um único tamanho, pequena, média ou grande, e uma ou duas porções. Remover a última porção retira o produto. O refrigerante tem um tamanho, em copo com gelo e canudos, e aceita uma ou duas unidades. Suco foi excluído do escopo.

As abas de acompanhamentos e bebida têm uma caixa “Não quero”. Marcar a opção remove os produtos daquela etapa; adicionar um produto desfaz a recusa. O botão “Ver minha combinação” exige uma escolha efetiva nas duas etapas: adicionar produtos ou recusar. Apenas visitar as abas não libera o botão. A prévia também espera os modelos dos produtos escolhidos estarem preparados.

O usuário confirmou que as escolhas do combo devem permanecer ao trocar o hambúrguer no cardápio. A troca reinicia apenas os ingredientes do hambúrguer e sua apresentação; os acompanhamentos e o refrigerante permanecem escolhidos.

## Animação

Ao entrar em Acompanhamentos ou Bebida, o hambúrguer se monta suavemente. Em seguida, a tábua cresce apenas no eixo horizontal e a câmera reenquadra o conjunto. Os alimentos mantêm suas proporções. As embalagens aparecem com fade e descem suavemente até a tábua, recebendo a iluminação e projetando sombras na cena. Retirar um produto inverte o movimento. Voltar à aba Hambúrguer reabre as camadas e recolhe a apresentação dos extras, sem perder as escolhas.

Batata e nuggets ocupam a esquerda e o refrigerante a direita. A disposição reserva espaço para ambos os acompanhamentos simultaneamente. Há uma embalagem/copo por produto: duas porções ou unidades aparecem como indicação textual, sem duplicar a peça. Os tamanhos têm imagens e malhas próprias; não são obtidos esticando um objeto durante a animação.

## Recursos e reprodução

Os sete recortes foram recriados com Imagegen integrado a partir das referências enviadas no chat. O conjunto contém três batatas, três nuggets e um refrigerante. Os arquivos finais com alfa estão em `../public/media/workshop/combo/`; cópias de origem e os prompts completos estão em `../../output/video-3d/assets/combo/`.

O exportador Blender cria malhas fechadas a partir das silhuetas e texturas, com profundidade inferida e câmera frontal, seguindo a técnica já utilizada nos hambúrgueres. Não se trata de digitalização física, e o vidro usa aparência fotográfica sobre volume, sem simulação óptica completa de refração. Hiper-realismo em todos os ângulos não foi validado.

- `extras.glb`: sete peças, texturas incorporadas, cerca de 3,5 MiB.
- `validation.json`: dimensões, volume positivo e fechamento de cada peça.
- `lib/workshop-combo.ts`: escolhas, limites, liberação e posições.
- `components/combo-controls.tsx`: tamanhos, contadores e recusa.
- `components/combo-scene.tsx`: entrada, retirada e sombras das peças.

Com Blender 4.0 e NumPy disponíveis, na raiz do repositório:

```bash
blender -b --python scripts/export_combo_3d.py
cd site
npm run check:combo
npm run check:workshop
npm run build
```

O teste do combo verifica o fluxo de decisão, limites, sete volumes e 243 composições, incluindo separação horizontal dos produtos e permanência dentro da tábua. Preços, volume comercial do copo, pesos das porções e envio de pedidos não foram definidos.
