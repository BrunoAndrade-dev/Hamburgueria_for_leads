# Sacola e preparação do pedido

## Fluxo aprovado

A sacola guarda combinações completas durante a sessão da página, sem persistência em disco. Recarregar a página limpa a sacola. Não há backend, pagamento online ou envio de mensagem automático.

1. Personalize os ingredientes e defina acompanhamentos e bebida, adicionando produtos ou marcando “Não quero”.
2. “Adicionar à sacola” funciona nas três abas. Cada entrada contém uma cópia independente da receita, porções, tamanhos e quantidades de extras.
3. Após adicionar ou salvar uma edição, começa uma montagem de Frango Crocante com a receita padrão, sem acompanhamentos ou bebida definidos. A sacola mantém os itens anteriores.
4. A sacola no cabeçalho permite editar, remover e ajustar a quantidade de combinações completas. Editar restaura as escolhas na oficina; “Salvar alterações” atualiza o mesmo item e preserva sua quantidade.
5. Escolha delivery ou retirada. Ambas exigem nome e telefone com DDD. Delivery também exige CEP, rua, número (ou S/N), bairro, cidade e UF; complemento é opcional.
6. Escolha Pix, cartão ou dinheiro. Dinheiro exige resposta sobre troco; “Sim” exige um valor positivo com até duas casas decimais.
7. Revise o pedido e a mensagem preparada para WhatsApp.

“Ver minha combinação” aparece somente na aba Hambúrguer, como ação secundária para montar e visualizar a combinação. A mudança comum de receita pelo cardápio continua preservando os extras; iniciar uma nova montagem depois de adicionar à sacola os zera.

## WhatsApp e limites comerciais

O contato continua `null` em `site/lib/content.ts` (`restaurant.phone`). Enquanto não for cadastrado, “Continuar no WhatsApp” permanece desabilitado, com explicação visível. Para ativar futuramente, cadastrar o telefone do estabelecimento em formato internacional com DDI e DDD. O link é criado com a mensagem codificada e só fica disponível após revisão válida.

A mensagem inclui todas as porções, ingredientes removidos, acompanhamentos, bebida, quantidade de combinações, modalidade, contato, endereço apenas no delivery, pagamento e troco apenas em dinheiro. Na retirada, identifica explicitamente a retirada no estabelecimento.

Abrir o WhatsApp apenas preenche a mensagem: o visitante confirma o envio por lá. Não há confirmação automática do restaurante, cobrança ou reserva. Preços, taxas, combos e totais não foram inventados. O valor para troco é validado pelo formato e positividade; a comparação com o total depende de preços futuros.

## Implementação e manutenção

- `site/lib/order.ts`: cópia das escolhas, edição e formatação/validação do pedido, criação do link.
- `site/components/order-bag.tsx`: painel modal nativo, formulário e revisão. Escape fecha; o navegador mantém o foco dentro do painel e bloqueia interação com o fundo.
- `site/components/landing-experience.tsx`: sacola em memória e coordenação entre edição e nova montagem.
- `site/components/burger-workshop.tsx`: salvar, restaurar e reiniciar o rascunho sem recriar o Canvas.
- `site/scripts/check-order.cjs`: testes de snapshots, edição, contatos, modalidades, troco e mensagem. Executar `npm run check:order` dentro de `site/`.

Sem bibliotecas adicionais. O formulário não consulta CEP nem transmite dados durante a edição. Os dados ficam apenas na memória da página até o usuário abrir o WhatsApp, quando o número estiver configurado.
