# Reconstrução volumétrica dos hambúrgueres

Os ingredientes usam as mesmas imagens da versão anterior. As silhuetas e as texturas foram preservadas; a profundidade das superfícies foi reconstruída por aproximação, conforme autorizado no chat.

Cada ingrediente é uma malha fechada com frente, verso, bordas e volume. A tábua também tem geometria tridimensional. As superfícies recebem iluminação e sombras no Blender/Cycles. O mapa de textura frontal orienta a aparência das regiões ocultas reconstruídas.

## Correção do achatamento

- A altura projetada é calculada pela proporção original de cada recorte, sem redimensionar largura e altura de maneira independente.
- Os ingredientes não têm animação de escala, deformações ou shape keys. A abertura usa translação e uma pequena rotação rígida.
- O enquadramento da câmera se amplia durante a separação para acomodar a altura total da pilha. Essa mudança afeta toda a cena igualmente.
- `validacao-*.json` registra volume positivo, ausência de bordas abertas, escala constante e a conferência das coordenadas das malhas nos 240 quadros.

## Arquivos

- `hamburguer-frango-com-bacon-3d.mp4`: frango empanado com bacon.
- `hamburguer-bovino-sem-bacon-3d.mp4`: carne bovina sem bacon.
- `hamburguer-frango.blend` e `hamburguer-sem-bacon.blend`: cenas editáveis, com texturas incluídas.
- `conferencia-*.jpg`: quadros de inspeção dos vídeos finais.
- `metadados-*.json`: codec, resolução, duração e número de quadros verificados após a codificação.

Os MP4 têm 1280 × 720, 24 fps, 10 segundos, H.264/YUV 4:2:0, sem áudio e com faststart. As entregas anteriores permanecem em `output/video/`.

As oito camadas do frango e as sete do bovino passaram pela verificação dos 240 quadros: malhas fechadas, volume positivo e geometria/escala constantes. Os dois MP4 passaram pela decodificação completa sem erros. Os PNG intermediários foram removidos após a validação; os scripts permitem gerá-los novamente.

## Reproduzir

Requer Python 3 com Pillow, Blender 4.0 e FFmpeg. Os pacotes do Blender e do FFmpeg foram extraídos em `/tmp` durante esta execução, sem instalação no sistema.

Na raiz do projeto, substitua `frango` por `sem-bacon` para a outra versão:

```bash
python3 scripts/prepare_burger_3d.py
blender -b --python scripts/build_burger_3d.py -- --variant frango --preview
blender -b output/video-3d/hamburguer-frango.blend --python scripts/render_burger_3d.py -- --variant frango --samples 16
python3 scripts/encode_burger_3d.py --variant frango
```

Quadros com estado de cena idêntico são reutilizados. Não há interpolação de imagens ou redução da taxa de quadros. O MP4 recebe uma redução leve de ruído, sem filtros de escala ou deformação.
