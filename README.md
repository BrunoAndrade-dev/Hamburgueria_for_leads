# Brasa Burger

Landing page de hamburgueria com Next.js, React, TypeScript, Tailwind CSS e Motion. O projeto combina uma abertura estática com transparência, vídeo em loop, cardápio em carrossel e oficina 3D para personalizar o hambúrguer com acompanhamentos e bebida.

[Sacola, retirada, delivery e preparação do WhatsApp](site/docs/sacola-pedidos.md)

## Começar

```bash
cd site
npm ci
npm run dev
```

Requer Node.js 20.9 ou superior. Acesse `http://127.0.0.1:3000`.

[Sobre o restaurante, imagem aprovada e localização](site/docs/sobre-restaurante.md)

## Documentação

- [Executar, verificar e regenerar as mídias](site/README.md)
- [Skills utilizadas e como reaproveitar o processo](site/docs/skills-utilizadas.md)
- [Créditos do carrossel — Skiper UI / Carousel_003](site/docs/skills-utilizadas.md#crédito-do-carrossel-skiper-ui)
- [Histórico das modificações e estado atual](site/docs/historico-modificacoes.md)
- [Direção criativa](site/docs/direcao-criativa.md)
- [Verificações e limites dos testes](site/docs/verificacao.md)
- [Prova da oficina interativa 3D](site/docs/oficina-3d.md)
- [Cardápio, receitas 3D e seleção para a oficina](site/docs/cardapio-oficina.md)
- [Acompanhamentos e bebida na oficina](site/docs/acompanhamentos-3d.md)

## Estrutura

- `site/`: aplicação e documentação.
- `scripts/`: preparação, reconstrução 3D, renderização e codificação das mídias.
- `output/`: imagens, cenas e vídeos produzidos durante o desenvolvimento.

A versão atual permite montar uma sacola e revisar a mensagem do pedido. O envio pelo WhatsApp está desabilitado até cadastrar o número do restaurante. Preços, endereço, horários e contato reais ainda precisam ser informados.

## Créditos

Carrossel adaptado de **Skiper UI — Skiper 49 / Carousel_003**, por **@gurvinder-singh02**. Base React + Swiper fornecida pelo usuário, com atribuição mantida conforme o aviso de uso. Veja [Skiper UI](https://skiper-ui.com/) e [Swiper React](https://swiperjs.com/react).
