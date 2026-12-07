# Brasa Burger

Landing page em Next.js App Router, React, TypeScript, Tailwind CSS e Motion, com as revisões visuais aprovadas durante o desenvolvimento.

[Sacola, retirada, delivery e preparação do WhatsApp](docs/sacola-pedidos.md)

[Sobre o restaurante, imagem aprovada e localização](docs/sobre-restaurante.md)

## Documentação do projeto

- [Skills utilizadas e guia para projetos semelhantes](docs/skills-utilizadas.md)
- [Histórico de modificações e estado atual](docs/historico-modificacoes.md)
- [Direção criativa](docs/direcao-criativa.md)
- [Verificações e limites dos testes](docs/verificacao.md)
- [Recorte frontal utilizado na abertura](docs/recorte-burger-frontal.md)
- [Prova interativa da Oficina Brasa em 3D](docs/oficina-3d.md)
- [Recorte do combo usado em uma versão anterior](docs/recorte-combo.md)

## Executar localmente

Requer Node.js 20.9 ou superior. Na pasta `site/`:

```bash
npm ci
npm run dev
```

Acesse `http://127.0.0.1:3000`.

## Verificar e gerar a versão estática

```bash
npm run typecheck
npm run check:workshop
npm run check:combo
npm run check:order
npm run build
npm run preview
```

O build é gerado em `out/`, pronto para hospedagem estática. A prévia de produção também usa a porta 3000; encerre o servidor de desenvolvimento antes de iniciá-la.

O comando de build usa o Webpack incluído no Next.js, pois o Turbopack esbarrou na restrição de portas internas deste ambiente.
A verificação do Next usa a API do TypeScript 5.9; a captura de saída do subprocesso da CLI retornou vazia neste ambiente. O comando `typecheck` continua disponível separadamente.

## Conteúdo e animação

- `lib/content.ts`: textos, receitas e campos de contato/endereço ainda não fornecidos.
- `lib/timeline.ts`: relação entre as paradas da página e os tempos da animação.
- `components/burger-sequence.tsx`: canvas, carregamento da sequência e limite de memória.
- `components/landing-experience.tsx`: narrativa, navegação e cardápio de consulta.
- `components/frango-reveal.tsx`: entrada gradual da segunda seção.
- `components/hero-video.tsx`: carregamento e reprodução do vídeo da segunda seção.
- `components/burger-workshop.tsx` e `components/workshop-scene.tsx`: oficina com porções de frango, bacon, alface, tomate, cebola e queijo em 3D.
- `lib/workshop-ingredients.ts` e `lib/workshop-layout.ts`: limites de porções e reposicionamento das camadas.
- `public/media/frango-sequence.json`: 240 posições mapeadas para 105 imagens WebP com alfa.
- `docs/direcao-criativa.md`: análise do kit, inventário dos elementos e decisões desta versão.

A primeira seção usa a imagem estática com transparência `hero-burger-front-cutout.png`, com somente o hambúrguer de frente, à frente do título Brasa Burger. O recorte foi criado com a ferramenta integrada de edição de imagens a partir do primeiro quadro do vídeo `gemini_generated_video_2a144c21.mp4`.

A segunda seção usa `hero-combo-loop.mp4`, derivado do vídeo Gemini `gemini_generated_video_186b46d5.mp4`: metade da velocidade original, aproximadamente 20 segundos, sem áudio e em loop. O arquivo só recebe `src` ao entrar na seção Frango. Título, descrição e ingredientes entram em sequência; o vídeo aparece por último e pausa ao sair da seção. Com preferência de movimento reduzido, permanece o pôster e os textos aparecem sem deslocamento ou espera.

A seção Camadas contém a Oficina Brasa: frango empanado com uma ou duas porções; bacon, alface, tomate, cebola e queijo com zero a duas porções. O pão é fixo. O cardápio aparece imediatamente depois da oficina. A sequência por scroll da reconstrução anterior é retomada em A Brasa e no encerramento. O editor de ingredientes do kit não é usado. O segundo produto do cardápio usa a imagem da versão bovina sem bacon.

Os dados comerciais reais estão pendentes. A versão não contém preços, endereço, telefone ou avaliações fictícios. A personalização completa será definida depois da avaliação desta prova 3D.

## Regenerar a sequência

Na raiz do repositório, com Blender 4.0 e Pillow disponíveis:

```bash
blender -b output/video-3d/hamburguer-frango.blend --python scripts/render_burger_3d.py -- --variant frango --transparent --output-dir /tmp/brasa-landing-transparent
blender -b output/video-3d/hamburguer-sem-bacon.blend --python scripts/render_burger_3d.py -- --variant sem-bacon --start 1 --end 1 --transparent --output-dir /tmp/brasa-landing-transparent
python3 scripts/prepare_site_media.py
```

As fontes são locais. A licença da Manrope está em `public/fonts/OFL-Manrope.txt`.

## Crédito do carrossel

Adaptado de **Skiper UI — Skiper 49 / Carousel_003**, por **@gurvinder-singh02**. [Créditos e referências no guia de skills](docs/skills-utilizadas.md#crédito-do-carrossel-skiper-ui).
