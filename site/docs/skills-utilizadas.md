# Skills utilizadas no Brasa Burger

Este guia registra as skills consultadas ao longo do trabalho e o papel de cada uma. Skill é um conjunto de instruções para o agente; não é uma biblioteca instalada no site. A aplicação funciona sem essas skills depois de construída.

## Catálogo utilizado

| Skill | Aplicação neste projeto | Quando reaproveitar |
| --- | --- | --- |
| `sites:sites` | Orientou a preparação da landing page, organização de mídias, composição visual e conferência da prévia local. A stack solicitada, Next.js, foi respeitada. | Construção de um site e organização da entrega visual |
| `vercel:react-best-practices` | Orientou a revisão dos componentes React: hooks, efeitos, listeners, limpeza de recursos, renderização e carregamento de mídias. | Implementação e revisão de componentes React/Next.js |
| `vercel:verification` | Orientou a conferência do comportamento completo no navegador: navegação, scroll, imagens, vídeo, cardápio e estados da página. Neste projeto não existe API ou banco para validar. | Verificar se a experiência implementada funciona além de compilar |
| `imagegen` | Utilizada para criação/edição de recursos raster e, nas revisões da abertura, para recortar o combo e o hambúrguer com transparência real. | Fotografias, imagens de produto e extração de fundo |
| `openai-docs` | Consultada no apoio às dúvidas iniciais sobre recursos do Codex e disponibilidade de ferramentas no chat. Não participa da execução do site. | Entender recursos e configurações do ambiente Codex/OpenAI |
| `cloud-environment:cloud-environment-runtime` | Consultada durante a prova 3D para orientações de pacotes e prévias. O Blender necessário à exportação foi executado a partir de dependências extraídas em uma pasta temporária. | Preparar ferramentas e investigar limitações do ambiente de execução |

Sites e Vercel aqui identificam as origens das skills consultadas. Não significam que o site foi publicado nessas plataformas. A entrega atual permanece no repositório local.

## Onde localizar as instruções

No ambiente desta sessão, as skills foram disponibilizadas pelo Codex e pelos plugins Sites e Vercel. Os caminhos abaixo são relativos à pasta de configuração do Codex; versões e diretórios podem mudar em outra máquina.

| Skill | Local consultado nesta sessão, relativo a `~/.codex/` |
| --- | --- |
| Sites | `plugins/cache/openai-curated-remote/sites/1.1.7/skills/sites/SKILL.md` |
| React Best Practices | `plugins/cache/openai-curated-remote/vercel/0.54.1/skills/react-best-practices/SKILL.md` |
| Verification | `plugins/cache/openai-curated-remote/vercel/0.54.1/skills/verification/SKILL.md` |
| Imagegen | `skills/.system/imagegen/SKILL.md` |
| OpenAI Docs | `skills/.system/openai-docs/SKILL.md` |
| Cloud Environment Runtime | `plugins/cache/openai-curated-remote/cloud-environment/0.2.6/skills/runtime/SKILL.md` |

Em outro ambiente, consulte o catálogo de skills disponíveis e procure pelos nomes, em vez de copiar esses caminhos literalmente. A mera menção de uma skill não disponibiliza suas ferramentas: o plugin ou recurso correspondente precisa estar disponível na sessão. Esta documentação descreve o uso; não redistribui os arquivos completos das skills.

## Skills, instruções e ferramentas são coisas diferentes

Além das skills, seguimos as instruções do usuário e de `AGENTS.md`: PT-BR, respeito à arquitetura existente, validação das decisões ambíguas e uso de Next.js, TypeScript, Tailwind CSS e Motion. Mudanças de direção visual foram aprovadas no chat; a preferência inicial por branco foi substituída pelo fundo `#E4E5DD`.

As ferramentas abaixo apoiaram a execução, mas não são skills:

| Ferramenta ou recurso | Função |
| --- | --- |
| FFmpeg / FFprobe | Inspecionar vídeos, extrair quadros e folhas de contato, desacelerar e codificar o loop |
| Blender | Construir/renderizar a reconstrução 3D e gerar quadros transparentes |
| Pillow | Preparar a sequência WebP, deduplicar arquivos e conferir dimensões/alfa |
| `image_gen` integrado | Executar a edição generativa orientada pela skill Imagegen |
| `cua_repl` | Conferir a interface no navegador e testar navegação e tamanhos de tela |
| Next.js / TypeScript | Gerar o build estático e verificar tipos |
| Documentação instalada do Next.js | Conferir as APIs e convenções da versão efetivamente utilizada |
| React Three Fiber / Three.js | Renderizar e animar a cena 3D da oficina no navegador; são bibliotecas do projeto, não skills |

O Gemini foi a origem dos vídeos enviados pelo usuário. Não houve integração da aplicação com uma API do Gemini. Higgsfield foi mencionado na conversa, mas não foi utilizado na implementação entregue. Skills de Figma, Canva ou geração de pets não foram utilizadas para esta landing page.

## Processo reaproveitável

1. **Defina a direção com o cliente.** Confirme produto principal, conteúdo disponível, paleta, papel das mídias e o que será acionado pelo scroll. Registre decisões em um documento como [direção criativa](direcao-criativa.md).
2. **Inspecione as mídias.** Use FFprobe para formato/duração e FFmpeg para folhas de contato. Veja os quadros antes de definir a composição. Os scripts deste projeto estão em `../../scripts/`.
3. **Separe as funções de cada mídia.** Neste caso: imagem recortada para apresentar a marca, vídeo em loop para apresentar o combo e sequência de quadros para a separação reversível. Essa divisão foi uma escolha específica deste projeto, não uma regra obrigatória das skills.
4. **Prepare os recursos.** Para transparência, use Imagegen com uma imagem de referência e instruções explícitas de preservação do produto. Confira visualmente o resultado e o canal alfa. Edição generativa pode alterar detalhes; não prometa reprodução pixel a pixel. Os prompts utilizados estão nos documentos dos recortes.
5. **Implemente com os padrões React.** Limpe timers e listeners, pause vídeo fora de cena e limite a memória da sequência. Use os componentes em `../components/` como referência, adaptando a arquitetura ao novo projeto.
6. **Verifique a experiência real.** Confira entrada gradual, reprodução e pausa, scroll nos dois sentidos, encaixe das seções, leitura do texto, controles por teclado e telas pequenas. Compile e verifique tipos; uma coisa não substitui a outra.
7. **Documente os limites.** Diferencie o que foi testado de recursos apenas implementados. Informe dados comerciais ausentes e combine publicação separadamente.

## Referências dentro do repositório

- [Como executar e gerar a versão estática](../README.md)
- [Histórico e comportamento atual](historico-modificacoes.md)
- [Testes realizados e limitações](verificacao.md)
- [Prompt do recorte frontal atual](recorte-burger-frontal.md)
- [Prompt do recorte anterior do combo](recorte-combo.md)

Os arquivos originais em `/downloads_2/` pertencem ao ambiente de trabalho e não são distribuídos automaticamente com o repositório. Para repetir todo o processo em outra máquina, forneça suas próprias mídias e ajuste os caminhos dos comandos. Os recursos finais consumidos pelo site estão em `../public/media/`.

## Crédito do carrossel Skiper UI

O cardápio adapta **Skiper UI — Skiper 49 / Carousel_003**, por **@gurvinder-singh02**, a partir do código fornecido pelo usuário. O aviso incluído no código permite adaptação e uso comercial na versão gratuita mediante atribuição; o usuário aprovou manter esse crédito no README e neste guia. A atribuição também permanece no componente.

- [Skiper UI](https://skiper-ui.com/)
- [Autor](https://gxuri.me/)
- [Documentação oficial do Swiper React](https://swiperjs.com/react)

Skiper UI é a origem do componente de referência, e Swiper é a biblioteca do carrossel; nenhum dos dois é uma skill. A adaptação conserva a apresentação coverflow e usa o Motion já instalado. As ilustrações do exemplo não são distribuídas: foram substituídas pelos hambúrgueres do Brasa.

## Recursos do combo

Imagegen integrado também foi utilizado para recriar batatas, nuggets e refrigerante com transparência. Os prompts e arquivos de origem estão em `../../output/video-3d/assets/combo/`, e a conversão para volumes segue o [guia dos acompanhamentos](acompanhamentos-3d.md). Nenhuma biblioteca nova foi adicionada para essa etapa.
