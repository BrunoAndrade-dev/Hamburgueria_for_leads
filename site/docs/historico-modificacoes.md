# Histórico de modificações

Registro por etapas aprovadas no chat. O estado atual está descrito primeiro; as etapas seguintes explicam como chegamos até ele. Os arquivos de mídia anteriores foram preservados.

## Estado atual

| Parte | Comportamento |
| --- | --- |
| Abertura | Somente hambúrguer frontal, estático e com transparência; título BRASA BURGER atrás, frase de apoio e botão para o cardápio |
| Frango Crocante | Textos entram em sequência e o vídeo do combo aparece por último; reprodução lenta em loop, independente do scroll |
| Camadas e combinação | Reconstrução 3D do frango empanado com bacon controlada pelo scroll, reversível |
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

## Validação e pendências

Build e TypeScript aprovados após a última alteração de código. A abertura frontal foi conferida no navegador. A etapa anterior também verificou a entrada e pausa do vídeo, ausência de `src` na abertura, retorno ao quadro 73 na seção Camadas e composição móvel em 375 × 667. Consulte [o registro de verificações](verificacao.md) para distinguir os testes de cada versão.

Preços, endereço, horários e contato reais permanecem pendentes. Não há checkout, editor de ingredientes ou publicação externa. Não foram realizados testes em dispositivos físicos ou em vários navegadores.
