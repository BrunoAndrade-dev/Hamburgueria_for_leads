# Oficina Brasa interativa

A oficina permite ajustar porções de frango, bacon, alface, tomate, cebola e queijo. Não realiza pedidos nem calcula preços.

## Experiência

A seção `#camadas`, anteriormente “Olhe de perto”, apresenta “OFICINA BRASA — Sua fome. Sua criação.”. A cena começa montada e abre ao entrar na seção. Os controles ajustam porções e permitem ver o resultado montado ou aberto.

A apresentação tem três etapas: o hambúrguer abre durante o fade de 400 ms; o fim da abertura libera o fade de 350 ms do título; 380 ms depois dessa confirmação, a caixa de edição entra por fade de 400 ms. A abertura inicial usa uma curva suave de aceleração e desaceleração de aproximadamente 950 ms. Não há pausa fixa antes de abrir. O início espera a preparação das texturas, compilação dos materiais e um primeiro quadro fechado desenhado. Até a última etapa, a caixa é inerte e os botões ficam desabilitados. Sair e retornar reinicia a apresentação, preservando as escolhas.

O Canvas e o renderizador WebGL permanecem montados ao trocar a receita. Apenas as peças da receita são substituídas; escolher novamente a mesma receita reinicia sua apresentação sem recriar as peças. O botão do cardápio antecipa o carregamento por foco, passagem do ponteiro e clique, durante a subida até a oficina. A renderização sob demanda também permite preparar a receita fora da tela, sem manter um loop contínuo em repouso.

Cada porção usa uma instância da malha volumétrica do seu ingrediente. A inclusão ocorre pela lateral, enquanto as camadas superiores sobem para acomodá-la. A retirada inverte o movimento e fecha o vão. Não há animação de escala dos ingredientes; a câmera ajusta o enquadramento do conjunto uniformemente.

## Caixa de ferramentas

O painel textual de receita foi substituído por uma área de ingredientes visuais. Os seis itens usam recortes transparentes das mesmas imagens usadas na cena, em `public/media/workshop/*-tool.png`. Cada ingrediente fica acima de seu contador de menos, quantidade e mais.

Cada número representa uma porção. O pão não participa da caixa. A receita começa com uma porção de cada ingrediente. O frango mantém o limite anterior de uma ou duas porções. Para bacon, alface, tomate, cebola e queijo, o usuário aprovou de zero a duas porções: zero remove completamente aquela camada.

O texto alterna entre “porção” e “porções”. A segunda porção recebe um destaque discreto na ferramenta, e ingredientes zerados ficam atenuados no menu. A grade usa três colunas em telas largas e duas em telas menores. A prévia acompanha a rolagem enquanto os controles são usados.

A abertura estática e o vídeo do combo continuam nas primeiras seções. O cardápio de consulta fica imediatamente abaixo da oficina. A sequência antiga só aparece em A Brasa e no encerramento. A seleção feita na oficina não altera as outras seções.

## Implementação

- React Three Fiber 9 e Three.js, aprovados no chat, integrados à aplicação React 19.
- `components/burger-workshop.tsx`: seção, controles, detecção de visibilidade e imagem de reserva em caso de erro.
- `components/workshop-scene.tsx`: cena WebGL, materiais, iluminação, câmera e transições.
- `lib/workshop-layers.json`: posições montadas, posições abertas e alturas obtidas da cena Blender.
- `lib/workshop-ingredients.ts`: itens disponíveis, imagens, limites e quantidades iniciais.
- `lib/workshop-layout.ts`: cálculo de deslocamento das camadas com retirada e duplicação independentes.
- `public/media/workshop/frango.glb`: oito ingredientes e tábua, com texturas incorporadas; aproximadamente 4,07 MiB e 135.120 triângulos.
- `public/media/workshop/validation.json`: volume positivo e malha fechada de cada ingrediente depois da simplificação.
- `../../scripts/export_workshop_3d.py`: exportação reproduzível, sem salvar alterações no `.blend` original.

O código 3D é carregado por importação dinâmica perto da seção. O desenho funciona sob demanda e pausa fora de cena. O DPR é limitado a 1,5. A preferência de movimento reduzido aplica os estados imediatamente. No celular, a prévia permanece fixa durante parte da rolagem pelos controles.

## Reprodução dos arquivos

Com Blender 4.0 e NumPy disponíveis, execute na raiz do repositório:

```bash
blender -b output/video-3d/hamburguer-frango.blend --python scripts/export_workshop_3d.py
cd site
npm ci
npm run check:workshop
npm run build
npm run preview
```

Nesta sessão, Blender e suas dependências Ubuntu foram extraídos em uma pasta temporária, sem instalação no sistema. Essa pasta não é uma dependência de execução do site: os arquivos GLB/JSON finais estão no repositório.

## Fidelidade e próximos passos

As malhas são as da reconstrução anterior: volume inferido da silhueta e das fotografias frontais. Para a exportação, foram simplificadas e os materiais do Cycles foram adaptados para PBR. Portanto, o navegador não reproduz exatamente a iluminação do vídeo renderizado.

Hiper-realismo em todos os ângulos não foi validado, e a câmera permanece frontal. A troca de receitas foi integrada ao [cardápio em carrossel](cardapio-oficina.md). Preços, combos e envio do pedido dependem de definição posterior. O desenho dos materiais e das geometrias pode ser refinado a partir da avaliação do usuário.

## Verificação das combinações

`npm run check:workshop` verifica as 702 combinações permitidas nas três receitas, abertas e montadas: ordem vertical das camadas, quantidades visíveis, posições finitas e pão inferior fixo. Também confere que a receita inicial preserva as posições do Blender e que a segunda porção de frango desloca somente as camadas acima dela. Não substitui a inspeção visual no navegador.

## Referências técnicas consultadas

- [Instalação e compatibilidade do React Three Fiber](https://r3f.docs.pmnd.rs/getting-started/installation)
- [GLTFLoader do Three.js](https://threejs.org/docs/pages/GLTFLoader.html)
- [Importação dinâmica do Next.js](https://nextjs.org/docs/app/guides/lazy-loading)

## Receitas do cardápio

A oficina agora recebe também o Bovino com Cheddar sem bacon e o Onion Rings Burger. A descrição acima registra a base do Frango Crocante; os detalhes das novas receitas, limites e troca com fade estão no [guia do cardápio](cardapio-oficina.md).

## Acompanhamentos e bebida

O botão de montagem passa a contemplar o combo completo e só é liberado quando acompanhamentos e bebida estiverem definidos, inclusive por recusa explícita. A abertura das camadas continua acessível pela aba Hambúrguer. [Regras e animação do combo](acompanhamentos-3d.md).
