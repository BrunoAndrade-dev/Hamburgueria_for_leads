# Recorte do combo da abertura

Ferramenta: edição integrada de imagens (`image_gen`), modo de fundo transparente.

Entrada: `public/media/hero-combo-poster.webp`, extraída do vídeo Gemini fornecido.

Saída usada na página: `public/media/hero-combo-cutout.png`, 1672 × 941, RGBA. Canal alfa verificado com valores entre 0 e 255. Como é uma edição generativa, pode apresentar pequenas diferenças de textura em relação ao quadro original.

Prompt enviado:

> Use case: background-extraction. Edit target: the supplied original video still. Remove ONLY the light gray studio background and ground plane; output a genuinely transparent PNG with alpha. Keep the original chicken burger, fries in red carton, cola glass with ice and straw exactly as photographed: identical arrangement, proportions, colors, ingredients, lettering on glass, photorealistic food texture and camera angle. Do not redraw, restyle, add or remove any product. Preserve fine straw edges and natural glass translucency. Remove gray spill around edges. Keep entire combo within the same 16:9 canvas and original placement. Only a very subtle contact shadow, no opaque floor, no backdrop, no new text.
