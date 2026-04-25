# PRD — NeonStream IPTV (Site de Venda de IPTV)

## Original problem statement
> "crie um site para venda de iptv"

## User choices
- Tipo de site: Landing + site completo com painel admin + estilo e-commerce (sem pagamento online)
- Pagamento: redirect para WhatsApp (sem gateway)
- Planos: Mensal, Bimestral, Semestral, Anual
- Identidade visual: Dark moderno (preto + neon/dourado)
- Idiomas: PT-BR (padrão) + ES + EN

## Architecture
- Frontend: React 19 + Tailwind + Shadcn UI; rotas `/` (landing) e `/admin`
- Backend: FastAPI + Motor (MongoDB); rotas sob `/api`
- i18n: Context próprio com dicionário (PT-BR/ES/EN), persistido em localStorage
- Auth admin: token bearer simples (env `ADMIN_TOKEN`), login `admin/admin123`

## Personas
1. **Visitante (cliente final)** — pesquisa planos, escolhe um e finaliza pelo WhatsApp
2. **Admin** — gerencia pedidos, planos (preço/ativo) e configurações (WhatsApp, email)

## Core requirements (static)
- Landing page premium com hero, features bento, content showcase, planos, FAQ, depoimentos, footer
- Plano em destaque (Semestral) com badge "Mais Vendido"
- Botão flutuante WhatsApp
- Checkout sem pagamento online: cria order + abre wa.me com mensagem formatada
- Painel `/admin` com tabs Pedidos, Planos, Configurações
- Multi-idioma PT/ES/EN

## Implemented (Feb 2026)
- [x] Modelos & seed automático de 4 planos no MongoDB
- [x] Endpoints: /api/plans (CRUD), /api/orders (POST público + GET admin), /api/settings (GET + PUT admin), /api/admin/login
- [x] Landing page completa (Navbar, Hero, Marquee, Features, ContentShowcase, Pricing, Testimonials, FAQ, Footer)
- [x] Checkout dialog → WhatsApp redirect com Unicode escapes para emojis
- [x] i18n PT-BR/ES/EN com switcher
- [x] Admin: login, listagem/exclusão de pedidos, edição rápida de preço de planos, ativar/desativar plano, ajuste de configurações
- [x] Floating WhatsApp button
- [x] Tested: backend 14/14 passing; frontend ~90%

## Backlog (P1/P2)
- P1: Editor completo de planos (criar novos planos, editar features e badges multi-idioma) na UI admin
- P1: Página de status do pedido (`/sucesso`)
- P2: SEO/Meta tags + sitemap multi-idioma (hreflang)
- P2: Métricas de conversão (Google Analytics / Pixel)
- P2: Captura de lead com cupom de desconto
- P2: Integração de e-mail transacional (Resend/SendGrid) avisando admin de novo pedido
- P2: Modo "teste grátis" — fluxo dedicado com timer

## Next tasks
1. Aguardar feedback do usuário e iterar conforme prioridades
2. Considerar adicionar pixel/analytics e e-mail de notificação ao admin
