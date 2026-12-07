# Seção Sobre a Brasa

A seção `a-brasa` agora apresenta a marca, seu compromisso com o produto e um acesso à localização indicada pelo responsável pelo projeto.

## Conteúdo

Título aprovado: “O sabor tem uma história.” O texto é institucional, descrevendo a proposta de reunir pessoas em torno do sabor e o cuidado com montagem, ingredientes e texturas. Datas, fundadores, trajetória, endereço por extenso e horários não foram inventados. A história factual poderá substituir o texto quando for fornecida.

O link `restaurant.mapsUrl`, em `site/lib/content.ts`, preserva o estabelecimento, identificador e coordenadas do Google Maps enviados pelo usuário: latitude -2.4929149, longitude -44.2643119. O pin e “Como chegar” abrem o link em outra aba. O nome do cadastro no link é Braza House Burger; a identidade Brasa Burger usada no site foi preservada. Não foram adicionados novos dados ao checkout nem ao contato de WhatsApp.

## Imagem aprovada

Imagem ilustrativa ultrarrealista criada pela ferramenta integrada de geração de imagens e aprovada pelo usuário antes da implementação. Mostra apenas mãos finalizando um hambúrguer de frango empanado, bacon, queijo e vegetais, sem rosto. Não é um registro da equipe ou cozinha reais.

- Original aprovado: `output/imagegen/about/burger-finalizacao-aprovado.png` (1536 × 1024).
- Recurso otimizado do site: `site/public/media/about/burger-finalizacao.webp`.
- Arquivo original da ferramenta: `/home/andrade/.codex/generated_images/01a2398a-9dae-7112-b5c6-8ed28cc326f8/exec-460a18c1-c721-47dc-a03e-386bbb3a823f.png`.

Descrição do prompt utilizado: fotografia editorial ultrarrealista para o Sobre de uma hamburgueria brasileira, close de duas mãos posicionando a tampa de brioche com gergelim sobre um hambúrguer de frango empanado, cheddar, bacon, cebola roxa, tomate e alface em uma tábua de madeira. Fundo neutro desfocado com avental escuro, iluminação quente suave, texturas naturais e profundidade de campo rasa; composição horizontal 3:2, sem rosto, texto, logo ou aparência de CGI.

## Composição e movimento

O componente `site/components/about-brasa.tsx` organiza texto à esquerda e foto à direita no desktop. No celular, os blocos se empilham e todo o texto permanece visível, sem a regra antiga que ocultava parágrafos genéricos.

A marca ampliada ao fundo, o detalhe laranja da moldura e o pin usam a identidade existente. Foto, título/texto e localização entram em sequência com Motion e respeitam movimento reduzido. A seção tem fundo opaco acima da antiga camada cinematográfica; a montagem do encerramento continua existente na seção seguinte.
