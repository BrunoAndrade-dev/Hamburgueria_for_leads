# Animações dos hambúrgueres

Recriações em camadas da animação de referência `gemini_generated_video_9678764b.mp4`, conforme autorização no chat. Os movimentos são calculados em Python e os quadros são codificados com FFmpeg; não foi usado um serviço de geração de vídeo.

## Entregas

- `hamburguer-frango-com-bacon.mp4`: filé de frango empanado com bacon.
- `hamburguer-bovino-sem-bacon.mp4`: carne bovina sem a camada de bacon.
- Ambos: 1280 × 720, 24 fps, 10 segundos, H.264, pixels YUV 4:2:0, sem áudio e com `faststart`.

## Movimento

O hambúrguer começa sobre a tábua. A elevação começa em 0,75 s e a separação em 0,85 s, chegando ao máximo em 3,05 s. A remontagem ocorre entre 6,05 s e 7,15 s; o pouso termina em 8,05 s. A tábua permanece fixa. Há fumaça, partículas e pequena flutuação durante a separação. O pão superior sai parcialmente do enquadramento no clímax, como na referência.

A referência foi examinada integralmente com folhas de contato em 1 fps e 4 fps. Esta é uma recriação em sprites fotográficos: texturas, deformações, fumaça e partículas não são idênticas quadro a quadro ao vídeo original.

## Reprodução

Requer Python 3, Pillow e FFmpeg com encoder `libx264`. O ambiente já tinha Pillow; nenhuma dependência foi adicionada ao projeto. Para esta entrega, o executável do FFmpeg foi extraído de um pacote Ubuntu em `/tmp`, sem instalação no sistema.

Na raiz do projeto:

```bash
python3 scripts/render_burgers.py --ffmpeg /caminho/para/ffmpeg
```

Para conferir os quadros sem codificar os vídeos:

```bash
python3 scripts/render_burgers.py --preview-only
```

As imagens dos ingredientes e o recorte da tábua foram criados com a ferramenta integrada `image_gen`. Estão em `assets/`; os prompts completos estão em `assets/prompts.txt`. As prévias JPG ajudam a revisar as fases da animação.
