# Roadmap do Projeto - NetBeleza

## Visão de Longo Prazo

Tornar o NetBeleza a **plataforma líder de educação para profissionais de beleza no Brasil e América Latina**, oferecendo uma solução completa, white-label e escalável para empresas do setor.

---

## Status Atual (v0.0.0)

### ✅ Implementado

#### Core Features
- [x] Sistema de autenticação (email/password)
- [x] Multi-tenant com isolamento completo (RLS)
- [x] RBAC (6 roles diferentes)
- [x] Plataforma de cursos (LMS)
  - [x] Player de vídeo
  - [x] Módulos e aulas
  - [x] Sistema de progresso
  - [x] Avaliações e ratings
- [x] Sistema de mentorias
  - [x] Marketplace de mentores
  - [x] Agendamento de sessões
  - [x] Gestão de disponibilidade
- [x] Marketplace de produtos
- [x] Eventos e lives
- [x] Sistema de branding white-label
  - [x] Cores customizáveis
  - [x] Logo customizável
  - [x] Hero carousel editável
  - [x] Seções personalizáveis
  - [x] Custom cards

#### UI/UX
- [x] Design system completo (Shadcn UI)
- [x] Dark/Light mode
- [x] Responsivo (mobile, tablet, desktop)
- [x] Animações (Framer Motion)
- [x] PWA (Progressive Web App)
- [x] Internacionalização (pt-BR, en, es)

#### Infraestrutura
- [x] Upload resumível de arquivos grandes (TUS)
- [x] Realtime updates (WebSockets)
- [x] Cache inteligente (TanStack Query + Service Worker)
- [x] Analytics básico
- [x] Sistema de notificações (toast)

---

## Q2 2026 (Abril - Junho)

### 🎯 Objetivos Principais

1. Estabilizar funcionalidades existentes
2. Melhorar performance e UX
3. Implementar integrações críticas

### Features Planejadas

#### Alta Prioridade

- [ ] **Sistema de Pagamentos**
  - [ ] Integração com Stripe
  - [ ] Integração com Mercado Pago
  - [ ] Checkout de cursos avulsos
  - [ ] Assinaturas recorrentes
  - [ ] Gestão de comissões

- [ ] **Notificações Push**
  - [ ] Web Push API
  - [ ] Notificações de novo conteúdo
  - [ ] Lembretes de mentorias
  - [ ] Notificações de progresso

- [ ] **Certificados Avançados**
  - [ ] Geração de PDF customizado
  - [ ] QR Code para validação
  - [ ] Assinatura digital
  - [ ] Compartilhamento social

- [ ] **Chat em Tempo Real**
  - [ ] Chat durante lives
  - [ ] Chat entre aluno e mentor
  - [ ] Suporte ao vivo

#### Média Prioridade

- [ ] **Melhorias no Player**
  - [ ] Legendas (upload de SRT)
  - [ ] Velocidade de reprodução (0.5x - 2x)
  - [ ] Picture-in-picture
  - [ ] Atalhos de teclado
  - [ ] Marcadores personalizados

- [ ] **Sistema de Busca Avançada**
  - [ ] Busca full-text em cursos
  - [ ] Filtros avançados
  - [ ] Busca por instrutor
  - [ ] Histórico de buscas

- [ ] **Gamificação Básica**
  - [ ] Sistema de pontos
  - [ ] Badges de conquistas
  - [ ] Ranking de alunos
  - [ ] Desafios semanais

#### Baixa Prioridade

- [ ] Fóruns de discussão
- [ ] Sistema de cupons de desconto
- [ ] Programa de afiliados (beta)
- [ ] Exportação de relatórios (PDF/Excel)

---

## Q3 2026 (Julho - Setembro)

### 🎯 Objetivos Principais

1. Expandir capacidades da plataforma
2. Melhorar analytics e insights
3. Implementar IA e automações

### Features Planejadas

#### Alta Prioridade

- [ ] **Analytics Avançado**
  - [ ] Dashboard customizável
  - [ ] Relatórios agendados
  - [ ] Exportação de dados
  - [ ] Funis de conversão
  - [ ] Cohort analysis

- [ ] **Sistema de Recomendação (IA)**
  - [ ] Recomendação de cursos baseada em histórico
  - [ ] Sugestões personalizadas
  - [ ] "Alunos que fizeram este curso também fizeram..."
  - [ ] Notificações inteligentes

- [ ] **Processamento de Vídeo**
  - [ ] Transcodificação automática (múltiplas resoluções)
  - [ ] Geração de thumbnails
  - [ ] Detecção de cenas
  - [ ] Compressão otimizada

- [ ] **API Pública v1**
  - [ ] Documentação Swagger/OpenAPI
  - [ ] API keys para tenants
  - [ ] Rate limiting
  - [ ] Webhooks configuráveis

#### Média Prioridade

- [ ] **Comunidade**
  - [ ] Perfis públicos de alunos
  - [ ] Feed de atividades
  - [ ] Grupos de estudo
  - [ ] Mensagens diretas

- [ ] **Lives Interativas**
  - [ ] Integração com plataforma de streaming
  - [ ] Chat ao vivo
  - [ ] Enquetes durante live
  - [ ] Q&A ao vivo

- [ ] **Biblioteca de Recursos**
  - [ ] Templates de cursos
  - [ ] Banco de imagens
  - [ ] Banco de músicas (royalty-free)
  - [ ] Biblioteca de ícones

#### Baixa Prioridade

- [ ] Integração com CRM (HubSpot, RD Station)
- [ ] Integração com ferramentas de email marketing
- [ ] Sistema de tickets de suporte
- [ ] Modo de manutenção programada

---

## Q4 2026 (Outubro - Dezembro)

### 🎯 Objetivos Principais

1. Lançar app mobile
2. Expandir internacionalmente
3. Implementar features enterprise

### Features Planejadas

#### Alta Prioridade

- [ ] **App Mobile Nativo**
  - [ ] iOS (React Native)
  - [ ] Android (React Native)
  - [ ] Sincronização com web
  - [ ] Download de aulas para offline
  - [ ] Notificações push nativas

- [ ] **Internacionalização Completa**
  - [ ] Suporte a mais idiomas (francês, italiano)
  - [ ] Tradução automática de conteúdo (IA)
  - [ ] Legendas automáticas em vídeos
  - [ ] Detecção automática de idioma

- [ ] **Features Enterprise**
  - [ ] SSO (Single Sign-On)
  - [ ] SAML 2.0
  - [ ] LDAP integration
  - [ ] Audit logs avançados
  - [ ] SLA garantido
  - [ ] Suporte dedicado

#### Média Prioridade

- [ ] **Marketplace Avançado**
  - [ ] Carrinho de compras
  - [ ] Checkout unificado
  - [ ] Tracking de pedidos
  - [ ] Sistema de reviews de produtos
  - [ ] Wishlist

- [ ] **Certificações Profissionais**
  - [ ] Trilhas de certificação
  - [ ] Exames online
  - [ ] Certificados reconhecidos por entidades
  - [ ] Badge digital (blockchain)

- [ ] **Mentorias em Grupo**
  - [ ] Sessões com múltiplos alunos
  - [ ] Preços diferenciados
  - [ ] Breakout rooms
  - [ ] Gravação automática

#### Baixa Prioridade

- [ ] Integração com calendários (Google, Outlook)
- [ ] Integração com Zoom/Google Meet
- [ ] Sistema de webinars automatizados
- [ ] Marketplace de templates de branding

---

## 2027 e Além

### Visão de Futuro

#### IA e Machine Learning

- [ ] **Assistente Virtual**
  - [ ] Chatbot para suporte
  - [ ] Recomendações personalizadas
  - [ ] Geração de conteúdo (descrições, títulos)
  - [ ] Análise de sentimento em avaliações

- [ ] **Processamento de Vídeo com IA**
  - [ ] Transcrição automática
  - [ ] Geração de legendas
  - [ ] Detecção de capítulos
  - [ ] Resumo automático de aulas

- [ ] **Análise Preditiva**
  - [ ] Prever evasão de alunos
  - [ ] Recomendar intervenções
  - [ ] Otimizar preços dinamicamente
  - [ ] Identificar tendências de mercado

---

#### Expansão de Plataforma

- [ ] **Marketplace de Serviços**
  - [ ] Agendamento de serviços presenciais
  - [ ] Integração com salões parceiros
  - [ ] Sistema de avaliações de serviços

- [ ] **E-commerce Completo**
  - [ ] Loja virtual integrada
  - [ ] Gestão de estoque
  - [ ] Logística e envio
  - [ ] Programa de fidelidade

- [ ] **Rede Social de Profissionais**
  - [ ] Feed de conteúdo
  - [ ] Stories
  - [ ] Compartilhamento de portfólio
  - [ ] Networking

---

#### Tecnologias Emergentes

- [ ] **Realidade Virtual/Aumentada**
  - [ ] Simulações de técnicas
  - [ ] Try-on virtual de maquiagem
  - [ ] Tours 3D de salões

- [ ] **Blockchain**
  - [ ] Certificados NFT
  - [ ] Tokens de recompensa
  - [ ] Marketplace descentralizado

- [ ] **IoT**
  - [ ] Integração com ferramentas inteligentes
  - [ ] Tracking de uso de produtos
  - [ ] Análise de técnicas via sensores

---

## Melhorias Contínuas

### Performance

- [ ] Otimizar bundle size (< 200KB)
- [ ] Implementar SSR para SEO
- [ ] Edge caching para API
- [ ] Image CDN com otimização automática
- [ ] Lazy loading agressivo
- [ ] Prefetching inteligente

### UX/UI

- [ ] Redesign de componentes críticos
- [ ] Micro-interações
- [ ] Animações de transição
- [ ] Skeleton screens
- [ ] Empty states ilustrados
- [ ] Onboarding interativo

### Acessibilidade

- [ ] WCAG 2.2 AAA compliance
- [ ] Modo de alto contraste
- [ ] Navegação por voz
- [ ] Leitores de tela otimizados
- [ ] Suporte a braille (futuro)

### Segurança

- [ ] Penetration testing regular
- [ ] Bug bounty program
- [ ] SOC 2 compliance
- [ ] ISO 27001 certification
- [ ] Criptografia end-to-end (mensagens)

---

## Roadmap Técnico

### Infraestrutura

#### Q2 2026
- [ ] Migrar para Supabase Pro
- [ ] Configurar read replicas
- [ ] Implementar Redis para cache
- [ ] CDN para vídeos (Cloudflare Stream)

#### Q3 2026
- [ ] Kubernetes para microserviços (se necessário)
- [ ] Message queue (RabbitMQ/SQS)
- [ ] Elasticsearch para busca
- [ ] DataDog para monitoramento

#### Q4 2026
- [ ] Multi-region deployment
- [ ] Auto-scaling
- [ ] Disaster recovery automatizado
- [ ] Chaos engineering

---

### Backend

#### Q2 2026
- [ ] Edge Functions para processamento pesado
- [ ] Webhooks configuráveis
- [ ] API rate limiting customizado
- [ ] Background jobs (cron)

#### Q3 2026
- [ ] GraphQL API (alternativa ao REST)
- [ ] gRPC para comunicação interna
- [ ] Event sourcing para auditoria
- [ ] CQRS pattern para queries complexas

#### Q4 2026
- [ ] Microserviços (se escala exigir)
- [ ] Service mesh (Istio)
- [ ] Distributed tracing (Jaeger)
- [ ] Circuit breakers

---

### Frontend

#### Q2 2026
- [ ] Migrar para React 19 (quando estável)
- [ ] Implementar Suspense boundaries
- [ ] Server Components (se migrar para Next.js)
- [ ] Streaming SSR

#### Q3 2026
- [ ] Micro-frontends (se necessário)
- [ ] Module federation
- [ ] Web Components para widgets embeddable
- [ ] Storybook para documentação de componentes

#### Q4 2026
- [ ] App mobile (React Native)
- [ ] Compartilhamento de código web/mobile
- [ ] Offline-first architecture
- [ ] Sync engine robusto

---

## Features por Categoria

### Educação

#### Curto Prazo (Q2 2026)
- [ ] Quiz e avaliações interativas
- [ ] Exercícios práticos
- [ ] Projetos finais
- [ ] Peer review

#### Médio Prazo (Q3-Q4 2026)
- [ ] Trilhas de aprendizado
- [ ] Pré-requisitos de cursos
- [ ] Certificações profissionais
- [ ] Parcerias com entidades de classe

#### Longo Prazo (2027+)
- [ ] Realidade virtual para simulações
- [ ] IA tutora personalizada
- [ ] Adaptive learning (conteúdo adaptativo)
- [ ] Reconhecimento internacional de certificados

---

### Comunidade

#### Curto Prazo (Q2 2026)
- [ ] Perfis públicos
- [ ] Feed de atividades
- [ ] Comentários em aulas

#### Médio Prazo (Q3-Q4 2026)
- [ ] Grupos de estudo
- [ ] Eventos da comunidade
- [ ] Ranking e leaderboards
- [ ] Badges e conquistas

#### Longo Prazo (2027+)
- [ ] Rede social completa
- [ ] Matchmaking de profissionais
- [ ] Job board (vagas de emprego)
- [ ] Marketplace de freelancers

---

### Monetização

#### Curto Prazo (Q2 2026)
- [ ] Pagamentos recorrentes
- [ ] Venda de cursos avulsos
- [ ] Comissões automatizadas

#### Médio Prazo (Q3-Q4 2026)
- [ ] Programa de afiliados
- [ ] Cupons de desconto
- [ ] Bundles de cursos
- [ ] Upsell/cross-sell inteligente

#### Longo Prazo (2027+)
- [ ] Marketplace de criadores (qualquer um pode vender)
- [ ] Revenue sharing automatizado
- [ ] Criptomoedas como pagamento
- [ ] Tokenização de cursos (NFTs)

---

### Analytics e BI

#### Curto Prazo (Q2 2026)
- [ ] Dashboard de métricas em tempo real
- [ ] Relatórios agendados
- [ ] Exportação de dados

#### Médio Prazo (Q3-Q4 2026)
- [ ] Data warehouse (BigQuery/Snowflake)
- [ ] BI tools (Metabase/Looker)
- [ ] Análise de cohort
- [ ] Funis de conversão

#### Longo Prazo (2027+)
- [ ] Machine learning para insights
- [ ] Previsão de churn
- [ ] Otimização de preços
- [ ] Análise de sentimento

---

## Integrações Planejadas

### Q2 2026

- [x] Supabase (implementado)
- [ ] Stripe
- [ ] Mercado Pago
- [ ] SendGrid (email)
- [ ] Twilio (SMS)

### Q3 2026

- [ ] Google Analytics 4
- [ ] Mixpanel
- [ ] Sentry (error tracking)
- [ ] LogRocket (session replay)
- [ ] Panda Video (processamento)

### Q4 2026

- [ ] HubSpot (CRM)
- [ ] RD Station (marketing)
- [ ] Zoom (videoconferência)
- [ ] Google Calendar
- [ ] Slack (notificações)

### 2027+

- [ ] Salesforce
- [ ] Zapier (automações)
- [ ] Shopify (e-commerce)
- [ ] WhatsApp Business API
- [ ] Instagram API

---

## Roadmap de Plataforma

### Planos de Assinatura

#### Atual

- Free (R$ 0/mês)
- Starter (R$ 297/mês)
- Professional (R$ 997/mês)
- Enterprise (sob consulta)

#### Futuro (Q3 2026)

- **Creator Plan** (R$ 149/mês)
  - Para criadores individuais
  - Sem necessidade de tenant
  - Marketplace global de cursos

- **Agency Plan** (R$ 1.997/mês)
  - Para agências com múltiplos clientes
  - Multi-tenant gerenciado
  - White-label para cada cliente

---

### Expansão Geográfica

#### Q2 2026
- [x] Brasil (implementado)
- [ ] Portugal

#### Q3 2026
- [ ] América Latina (espanhol)
  - Argentina
  - Chile
  - Colômbia
  - México

#### Q4 2026
- [ ] Estados Unidos (inglês)
- [ ] Europa (inglês)

#### 2027+
- [ ] Ásia
- [ ] África
- [ ] Oceania

---

## Roadmap de Produto

### Versões Planejadas

#### v1.0.0 (Junho 2026)
**Tema**: Estabilidade e Pagamentos

- Sistema de pagamentos completo
- Notificações push
- Certificados avançados
- Performance otimizada
- Bugs críticos resolvidos

#### v1.5.0 (Setembro 2026)
**Tema**: Analytics e IA

- Analytics avançado
- Recomendações com IA
- API pública v1
- Processamento de vídeo

#### v2.0.0 (Dezembro 2026)
**Tema**: Mobile e Comunidade

- App mobile (iOS + Android)
- Comunidade completa
- Lives interativas
- Gamificação

#### v3.0.0 (Q2 2027)
**Tema**: Enterprise e Escala

- Features enterprise
- Multi-region
- Microserviços
- Certificações profissionais

---

## Melhorias de Código

### Refactorings Planejados

#### Q2 2026

- [ ] Extrair lógica de negócio para services
- [ ] Padronizar error handling
- [ ] Melhorar tipagem TypeScript (strict mode)
- [ ] Adicionar testes unitários (coverage > 70%)

#### Q3 2026

- [ ] Implementar design patterns (Factory, Strategy)
- [ ] Modularizar componentes grandes
- [ ] Criar biblioteca de componentes interna
- [ ] Documentar com Storybook

#### Q4 2026

- [ ] Migrar para arquitetura hexagonal (se necessário)
- [ ] Implementar DDD (Domain-Driven Design)
- [ ] Separar frontend em packages (monorepo)
- [ ] Criar SDK para integrações

---

## Dívida Técnica

### Prioridade Alta

- [ ] Adicionar testes E2E (Playwright)
- [ ] Melhorar tratamento de erros
- [ ] Implementar retry logic robusto
- [ ] Adicionar loading states consistentes
- [ ] Corrigir warnings do React

### Prioridade Média

- [ ] Refatorar componentes grandes (> 500 linhas)
- [ ] Remover código duplicado
- [ ] Melhorar acessibilidade (WCAG AAA)
- [ ] Otimizar re-renders desnecessários
- [ ] Adicionar PropTypes/TypeScript strict

### Prioridade Baixa

- [ ] Migrar de CSS-in-JS para Tailwind (se aplicável)
- [ ] Atualizar para React 19
- [ ] Migrar de Vite para Turbopack (quando estável)
- [ ] Explorar Rust para processamento pesado

---

## Métricas de Sucesso

### KPIs Técnicos

| Métrica | Atual | Q2 2026 | Q4 2026 | 2027 |
|---------|-------|---------|---------|------|
| **Lighthouse Score** | 92 | 95 | 98 | 100 |
| **Bundle Size** | 250KB | 200KB | 150KB | 100KB |
| **Test Coverage** | 30% | 70% | 85% | 95% |
| **Uptime** | 99.5% | 99.9% | 99.95% | 99.99% |
| **API Response Time** | 200ms | 150ms | 100ms | 50ms |

### KPIs de Negócio

| Métrica | Q2 2026 | Q4 2026 | 2027 |
|---------|---------|---------|------|
| **Tenants Ativos** | 10 | 50 | 200 |
| **Usuários Totais** | 5K | 50K | 500K |
| **Cursos Publicados** | 100 | 1K | 10K |
| **Horas de Conteúdo** | 500h | 5Kh | 50Kh |
| **NPS** | 50 | 70 | 80 |

---

## Riscos e Mitigações

### Riscos Técnicos

| Risco | Probabilidade | Impacto | Mitigação |
|-------|---------------|---------|-----------|
| **Supabase downtime** | Baixa | Alto | Implementar fallback, cache robusto |
| **Escalabilidade** | Média | Alto | Planejar migração para infraestrutura própria |
| **Vendor lock-in** | Alta | Médio | Abstrair integrações, documentar migração |
| **Vulnerabilidades** | Média | Alto | Auditorias regulares, bug bounty |

### Riscos de Negócio

| Risco | Probabilidade | Impacto | Mitigação |
|-------|---------------|---------|-----------|
| **Concorrência** | Alta | Alto | Inovar constantemente, focar em UX |
| **Mudança regulatória** | Média | Médio | Monitorar legislação, adaptar rapidamente |
| **Churn de clientes** | Média | Alto | Melhorar onboarding, suporte proativo |
| **Custos de infraestrutura** | Alta | Médio | Otimizar queries, cache agressivo |

---

## Contribuições da Comunidade

### Como Contribuir

Aceitamos contribuições em:

1. **Código**
   - Correção de bugs
   - Novas features
   - Melhorias de performance
   - Testes

2. **Documentação**
   - Correções
   - Traduções
   - Tutoriais
   - Exemplos

3. **Design**
   - Mockups de novas features
   - Melhorias de UX
   - Ícones e ilustrações

4. **Feedback**
   - Reportar bugs
   - Sugerir features
   - Compartilhar casos de uso

---

### Features Sugeridas pela Comunidade

Vote nas features mais desejadas:

- [ ] Modo de estudo em grupo (5 votos)
- [ ] Integração com Instagram (3 votos)
- [ ] Modo podcast (apenas áudio) (2 votos)
- [ ] Transcrição de aulas (4 votos)
- [ ] Anotações durante aulas (6 votos)

**Sugerir nova feature**: Abrir issue no GitHub com label "feature-request"

---

## Cronograma Visual

```
2026
│
├─ Q2 (Abr-Jun)
│  ├─ Pagamentos ████████████░░░░ 80%
│  ├─ Notificações Push ██████░░░░░░░░░░ 40%
│  └─ Certificados ████░░░░░░░░░░░░ 30%
│
├─ Q3 (Jul-Set)
│  ├─ Analytics ░░░░░░░░░░░░░░░░ 0%
│  ├─ IA Recomendação ░░░░░░░░░░░░░░░░ 0%
│  └─ API Pública ░░░░░░░░░░░░░░░░ 0%
│
└─ Q4 (Out-Dez)
   ├─ App Mobile ░░░░░░░░░░░░░░░░ 0%
   ├─ Comunidade ░░░░░░░░░░░░░░░░ 0%
   └─ Enterprise ░░░░░░░░░░░░░░░░ 0%

2027
│
├─ Q1-Q2
│  └─ IA Avançada, Blockchain, VR/AR
│
└─ Q3-Q4
   └─ Expansão Global, Marketplace Descentralizado
```

---

## Priorização

### Framework: RICE Score

**RICE** = (Reach × Impact × Confidence) / Effort

| Feature | Reach | Impact | Confidence | Effort | RICE | Prioridade |
|---------|-------|--------|------------|--------|------|------------|
| Pagamentos | 1000 | 3 | 100% | 8 | 375 | 🔴 Alta |
| Notificações | 1000 | 2 | 80% | 4 | 400 | 🔴 Alta |
| App Mobile | 800 | 3 | 70% | 13 | 129 | 🟡 Média |
| VR/AR | 200 | 3 | 30% | 20 | 9 | 🟢 Baixa |

---

## Dependências e Bloqueadores

### Dependências Externas

- **Stripe/Mercado Pago**: Aprovação de conta comercial
- **App Stores**: Aprovação para publicação (iOS/Android)
- **Certificações**: Parcerias com entidades de classe
- **Multi-region**: Upgrade de plano Supabase

### Bloqueadores Conhecidos

- **Performance**: Queries lentas em tabelas grandes (> 1M rows)
  - **Solução**: Implementar particionamento
  
- **Realtime**: Limite de 100 conexões (free tier)
  - **Solução**: Upgrade para Pro

- **Storage**: Limite de 1GB (free tier)
  - **Solução**: Upgrade ou usar CDN externo

---

## Experimentação

### Features em Beta

- [ ] Sistema de recomendação (IA)
- [ ] Transcrição automática
- [ ] Mentorias em grupo
- [ ] Marketplace global de criadores

### A/B Tests Planejados

- [ ] Variações de landing page
- [ ] Diferentes CTAs
- [ ] Preços de cursos
- [ ] Layouts de dashboard

---

## Sunset (Descontinuação)

### Features a Remover

- [ ] Suporte a IE11 (já removido)
- [ ] Login via Facebook (baixo uso)
- [ ] Editor de vídeo embutido (complexidade alta, baixo uso)

### Deprecation Timeline

```
Q2 2026: Anunciar deprecation
Q3 2026: Avisar usuários ativos
Q4 2026: Remover código
```

---

## Feedback e Iteração

### Como Influenciar o Roadmap

1. **Votar em features**: GitHub Discussions
2. **Sugerir ideias**: Issues com label "feature-request"
3. **Participar de beta**: Inscrever-se em features experimentais
4. **Compartilhar casos de uso**: Ajudar a priorizar

### Ciclo de Feedback

```
Usuários sugerem → Equipe avalia → Prioriza no roadmap
                                          │
                                          ▼
                                    Implementa
                                          │
                                          ▼
                                    Release beta
                                          │
                                          ▼
                                  Coleta feedback
                                          │
                                          ▼
                                    Itera/Melhora
                                          │
                                          ▼
                                  Release estável
```

---

## Changelog

Ver arquivo [CHANGELOG.md](../CHANGELOG.md) para histórico detalhado de versões.

---

## Contato

**Sugestões de features**: features@netbeleza.com  
**Parcerias**: parcerias@netbeleza.com  
**Investidores**: investidores@netbeleza.com

---

**Última Atualização**: 15 de Março de 2026

---

**Nota**: Este roadmap é um documento vivo e pode ser ajustado conforme necessidades do mercado e feedback dos usuários.
