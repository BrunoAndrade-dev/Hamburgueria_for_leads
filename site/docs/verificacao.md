# Registro de verificações

Os registros abaixo correspondem a etapas diferentes. As seções históricas não descrevem a composição atual da abertura.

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
