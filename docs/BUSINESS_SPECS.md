# Especificações de Negócio - NetBeleza

## Visão do Produto

**NetBeleza** é uma plataforma SaaS white-label que permite empresas do setor de beleza criarem sua própria academia digital, oferecendo cursos, mentorias e produtos para profissionais de beleza.

---

## Modelo de Negócio

### Arquitetura Multi-Tenant

Cada **tenant** (empresa cliente) possui:
- Identidade visual própria (logo, cores, fontes)
- Catálogo independente de cursos e produtos
- Base de usuários isolada
- Configurações personalizadas
- Domínio customizado (planos superiores)

### Planos de Assinatura

| Plano | Recursos | Público-Alvo |
|-------|----------|--------------|
| **Free** | Streaming básico | Teste e pequenos criadores |
| **Starter** | + Comunidade + Certificados | Criadores individuais |
| **Professional** | + Marketplace + Lives + Analytics + API | Escolas e academias |
| **Enterprise** | + White-label completo + Suporte dedicado | Grandes marcas |

### Recursos por Plano

| Recurso | Free | Starter | Professional | Enterprise |
|---------|------|---------|--------------|------------|
| Streaming de cursos | ✅ | ✅ | ✅ | ✅ |
| Comunidade | ❌ | ✅ | ✅ | ✅ |
| Marketplace | ❌ | ❌ | ✅ | ✅ |
| Eventos ao vivo | ❌ | ❌ | ✅ | ✅ |
| Certificados | ❌ | ✅ | ✅ | ✅ |
| Domínio customizado | ❌ | ❌ | ✅ | ✅ |
| White-label completo | ❌ | ❌ | ❌ | ✅ |
| Analytics avançado | ❌ | ❌ | ✅ | ✅ |
| Acesso à API | ❌ | ❌ | ✅ | ✅ |

---

## Personas e Perfis de Usuário

### 1. Super Admin (super_admin)

**Quem é**: Administrador da plataforma NetBeleza

**Acesso**:
- Todas as áreas da plataforma
- Gerenciamento de todos os tenants
- Configurações globais
- DevOps e monitoramento

**Casos de Uso**:
- Criar e configurar novos tenants
- Monitorar saúde da plataforma
- Gerenciar planos e faturamento global
- Suporte técnico avançado

---

### 2. Developer Admin (developer_admin)

**Quem é**: Desenvolvedor da equipe NetBeleza

**Acesso**:
- Área DevOps
- Logs e monitoramento
- Configurações técnicas

**Casos de Uso**:
- Debug de problemas técnicos
- Deploy e manutenção
- Análise de performance

---

### 3. Tenant Admin (tenant_admin)

**Quem é**: Administrador da empresa cliente (ex: dono de escola de beleza)

**Acesso**:
- Área administrativa completa do tenant
- Área de criador
- Área de marca
- Área do assinante

**Casos de Uso**:
- Gerenciar usuários e permissões
- Personalizar branding (cores, logos, seções)
- Aprovar conteúdo de criadores
- Visualizar analytics e relatórios
- Configurar faturamento
- Gerenciar empresas parceiras
- Criar e editar cursos próprios

---

### 4. Collaborator (collaborator)

**Quem é**: Criador de conteúdo contratado pelo tenant

**Acesso**:
- Área de criador
- Área do assinante

**Casos de Uso**:
- Criar e publicar cursos
- Gerenciar biblioteca de conteúdo
- Fazer lives
- Visualizar alunos e engajamento
- Ver analytics dos próprios cursos
- Acompanhar ganhos e comissões
- Oferecer mentorias
- Interagir com comunidade

---

### 5. Company (company)

**Quem é**: Empresa parceira que vende produtos no marketplace

**Acesso**:
- Área de marca (marketplace)
- Área do assinante

**Casos de Uso**:
- Cadastrar produtos no marketplace
- Gerenciar catálogo de produtos
- Visualizar vendas
- Acompanhar comissões

---

### 6. Subscriber (subscriber)

**Quem é**: Profissional de beleza que consome conteúdo

**Acesso**:
- Área do assinante

**Casos de Uso**:
- Assistir cursos
- Acompanhar progresso de aprendizado
- Avaliar cursos e aulas
- Agendar mentorias
- Comprar produtos no marketplace
- Participar de eventos ao vivo
- Interagir com comunidade
- Baixar certificados

---

## Funcionalidades Detalhadas

### 1. Sistema de Cursos (LMS)

#### Estrutura de Conteúdo

```
Curso
├── Módulos (course_modules)
│   └── Aulas (lessons)
│       ├── Vídeo principal
│       ├── Materiais de apoio
│       ├── Perguntas e respostas
│       └── Avaliações
```

#### Recursos do LMS

- **Player de Vídeo**:
  - Controles customizados
  - Velocidade de reprodução
  - Legendas (se disponível)
  - Marcadores de progresso
  - Retomada automática

- **Progresso do Aluno**:
  - Tracking por aula
  - Porcentagem de conclusão
  - Tempo assistido
  - Histórico de visualizações

- **Avaliações**:
  - Rating de 1-5 estrelas
  - Comentários escritos
  - Média de avaliações exibida

- **Certificados**:
  - Gerados automaticamente ao completar 100%
  - Download em PDF
  - Validação por QR Code (futuro)

#### Categorias de Cursos

- Coloração
- Cortes
- Penteados
- Tratamentos
- Maquiagem
- Unhas
- Skincare
- Barbearia
- Extensões
- Química Capilar
- Visagismo
- Design de Sobrancelhas
- Cílios
- Depilação
- Estética Corporal
- Micropigmentação
- Tricologia
- Gestão de Salão
- Marketing para Profissionais
- Fotografia Beauty

---

### 2. Sistema de Mentorias

#### Tipos de Mentoria

- **Individual**: Sessões 1-on-1 com mentor
- **Grupo**: Sessões com múltiplos alunos (futuro)

#### Fluxo de Agendamento

1. Aluno navega no marketplace de mentorias
2. Visualiza perfil do mentor (especialidade, avaliações, preço)
3. Compra pacote de sessões
4. Agenda horário na disponibilidade do mentor
5. Recebe confirmação e lembrete
6. Participa da sessão (integração com plataforma de vídeo)
7. Avalia a sessão

#### Gestão pelo Mentor

- Definir disponibilidade (dias e horários)
- Definir preço por sessão
- Aceitar/recusar agendamentos
- Visualizar agenda
- Histórico de sessões
- Ganhos e comissões

---

### 3. Marketplace de Produtos

#### Tipos de Produtos

- Ferramentas profissionais
- Cosméticos e produtos de beleza
- Equipamentos
- Materiais didáticos
- Kits e combos

#### Funcionalidades

- Catálogo com filtros e busca
- Detalhes do produto (imagens, descrição, especificações)
- Sistema de avaliações
- Carrinho de compras (futuro)
- Checkout integrado (futuro)
- Tracking de pedidos (futuro)

#### Gestão pela Empresa

- Cadastro de produtos
- Upload de imagens
- Gerenciamento de estoque (futuro)
- Precificação
- Comissões configuráveis

---

### 4. Eventos e Lives

#### Tipos de Eventos

- **Lives**: Transmissões ao vivo
- **Workshops**: Eventos práticos
- **Webinars**: Palestras e apresentações
- **Meetups**: Encontros da comunidade

#### Funcionalidades

- Calendário de eventos
- Inscrições
- Lembretes automáticos
- Chat ao vivo durante transmissão
- Gravação disponível após o evento
- Certificado de participação

---

### 5. Sistema de Branding (White-Label)

#### Personalização Visual

**Cores**:
- Cor primária
- Cor secundária
- Cor de destaque (accent)
- Sistema de cores derivadas automaticamente

**Identidade**:
- Logo principal
- Favicon
- Imagens de login
- Fontes customizadas (Google Fonts)

**Seções Personalizáveis**:
- Hero carousel (slides principais)
- Seções de conteúdo:
  - Meus Cursos
  - Continuar Assistindo
  - Eventos
  - Destaque
  - Top 10
  - Em Alta
  - Novos
  - Recomendados
  - Mentorias Marketplace
  - Produtos Marketplace

**Custom Cards**:
- Cards personalizados em qualquer seção
- Configuração individual:
  - Título, descrição, imagem
  - Link de destino
  - Visibilidade
  - Ordem de exibição

#### Editor Visual

Interface drag-and-drop para:
- Reordenar seções
- Adicionar/remover cards personalizados
- Configurar visibilidade
- Preview em tempo real

---

### 6. Sistema de Permissões

#### Matriz de Permissões

| Ação | Super Admin | Dev Admin | Tenant Admin | Collaborator | Company | Subscriber |
|------|-------------|-----------|--------------|--------------|---------|------------|
| Gerenciar tenants | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| DevOps | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Gerenciar usuários | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ |
| Aprovar conteúdo | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ |
| Configurar branding | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ |
| Criar cursos | ✅ | ❌ | ✅ | ✅ | ❌ | ❌ |
| Gerenciar produtos | ✅ | ❌ | ✅ | ❌ | ✅ | ❌ |
| Assistir cursos | ✅ | ❌ | ✅ | ✅ | ✅ | ✅ |
| Comprar mentorias | ✅ | ❌ | ✅ | ✅ | ✅ | ✅ |

---

## Fluxos de Usuário

### Fluxo de Cadastro e Onboarding

1. Usuário acessa `/auth`
2. Preenche email e senha
3. Recebe email de confirmação (se habilitado)
4. Faz login
5. Role padrão: `subscriber`
6. Redirecionado para `/app` (home do assinante)
7. Vê tour de boas-vindas (primeira vez)

### Fluxo de Consumo de Curso

1. Assinante navega na home (`/app`)
2. Visualiza seções: Em Alta, Novos, Top 10, etc.
3. Clica em curso de interesse
4. Vê modal com detalhes e preview
5. Clica em "Assistir"
6. Redirecionado para `/app/course/:courseId`
7. Player carrega primeiro módulo/aula
8. Progresso é salvo automaticamente
9. Pode avaliar aula e curso
10. Ao completar 100%, certificado fica disponível

### Fluxo de Criação de Curso

1. Criador acessa `/creator/courses`
2. Clica em "Criar Novo Curso"
3. Preenche informações básicas:
   - Título, descrição
   - Categoria
   - Nível (iniciante, intermediário, avançado)
   - Preço (se aplicável)
   - Imagem de capa
4. Cria módulos
5. Adiciona aulas em cada módulo:
   - Upload de vídeo (resumível)
   - Título e descrição da aula
   - Materiais de apoio (PDFs, links)
6. Define ordem dos módulos e aulas
7. Submete para aprovação (se auto_approve_content = false)
8. Tenant admin aprova
9. Curso publicado e visível para assinantes

### Fluxo de Agendamento de Mentoria

1. Assinante acessa `/app/marketplace`
2. Filtra por "Mentorias"
3. Visualiza perfis de mentores
4. Seleciona mentor de interesse
5. Vê disponibilidade (calendário)
6. Escolhe data e horário
7. Realiza pagamento
8. Recebe confirmação por email
9. Adiciona ao calendário pessoal
10. Recebe lembrete 24h e 1h antes
11. Participa da sessão
12. Avalia a mentoria

---

## Regras de Negócio

### Cursos

1. **Publicação**:
   - Cursos precisam ter pelo menos 1 módulo e 1 aula
   - Tenant admin pode exigir aprovação antes de publicar
   - Cursos inativos não aparecem no catálogo

2. **Acesso**:
   - Assinantes ativos têm acesso a todos os cursos do tenant
   - Progresso é individual por usuário
   - Certificado só é emitido com 100% de conclusão

3. **Avaliações**:
   - Apenas usuários que assistiram podem avaliar
   - Avaliação de 1-5 estrelas
   - Comentários opcionais
   - Média calculada automaticamente

### Mentorias

1. **Disponibilidade**:
   - Mentor define janelas de disponibilidade
   - Sistema previne double-booking
   - Cancelamento até 24h antes (reembolso total)

2. **Precificação**:
   - Mentor define preço por sessão
   - Tenant recebe comissão (configurável, padrão 15%)
   - Pagamento processado antes do agendamento

3. **Sessões**:
   - Duração padrão: 1 hora
   - Link de acesso enviado 15min antes
   - Gravação opcional (com consentimento)

### Marketplace

1. **Produtos**:
   - Empresa define preço e estoque
   - Tenant recebe comissão sobre vendas
   - Produtos inativos não aparecem no catálogo

2. **Comissões**:
   - Taxa padrão: 15% (configurável por tenant)
   - Threshold de pagamento: R$ 100 (configurável)
   - Pagamentos processados mensalmente

### Branding

1. **Personalização**:
   - Tenant admin tem controle total
   - Mudanças refletem em tempo real para usuários online
   - Preview antes de publicar

2. **Custom Cards**:
   - Máximo de 10 cards por seção (recomendado)
   - Podem linkar para cursos, produtos, páginas externas
   - Suportam imagens e vídeos

3. **Hero Carousel**:
   - Máximo de 5 slides (recomendado)
   - Auto-play configurável
   - Transição suave entre slides

---

## Métricas e Analytics

### KPIs para Tenant Admin

**Usuários**:
- Total de assinantes ativos
- Novos cadastros (mensal)
- Taxa de retenção
- Churn rate

**Engajamento**:
- Cursos mais assistidos
- Taxa de conclusão de cursos
- Tempo médio de sessão
- Usuários ativos diários/mensais

**Receita**:
- Receita total
- Receita por categoria (cursos, mentorias, produtos)
- Comissões a pagar
- Ticket médio

**Conteúdo**:
- Total de cursos publicados
- Total de aulas
- Horas de conteúdo disponível
- Cursos mais bem avaliados

### KPIs para Creator

**Desempenho**:
- Total de alunos
- Cursos publicados
- Avaliação média
- Taxa de conclusão

**Engajamento**:
- Visualizações totais
- Tempo assistido
- Comentários e perguntas
- Participação em lives

**Financeiro**:
- Ganhos totais
- Ganhos por curso
- Ganhos com mentorias
- Próximo pagamento

---

## Integrações e Extensibilidade

### APIs Disponíveis (Plano Professional+)

**Endpoints**:
- `/api/courses` - Listar e gerenciar cursos
- `/api/users` - Gerenciar usuários
- `/api/enrollments` - Matrículas
- `/api/analytics` - Dados de analytics

**Autenticação**: Bearer token (JWT)

**Rate Limiting**: 1000 requests/hora

### Webhooks (Futuro)

Eventos notificáveis:
- `user.created` - Novo usuário cadastrado
- `course.published` - Curso publicado
- `enrollment.completed` - Curso concluído
- `payment.received` - Pagamento recebido

### Integrações Planejadas

- **Pagamentos**: Stripe, Mercado Pago, PagSeguro
- **Email**: SendGrid, AWS SES
- **SMS**: Twilio
- **CRM**: HubSpot, RD Station
- **Analytics**: Google Analytics, Mixpanel
- **Vídeo**: Panda Video, Vimeo, Wistia

---

## Modelo de Receita

### Para NetBeleza (Plataforma)

1. **Assinatura de Tenants**:
   - Free: R$ 0/mês
   - Starter: R$ 297/mês
   - Professional: R$ 997/mês
   - Enterprise: Sob consulta

2. **Comissão sobre Transações** (opcional):
   - 5% sobre vendas de cursos
   - 3% sobre mentorias
   - 2% sobre produtos

### Para Tenants

1. **Assinatura de Alunos**:
   - Modelo definido pelo tenant
   - Sugestão: R$ 49-199/mês

2. **Venda de Cursos Avulsos**:
   - Preço definido por curso
   - Pagamento único

3. **Comissões**:
   - Sobre mentorias de creators
   - Sobre produtos de empresas parceiras

---

## Configurações do Tenant

### Configurações Gerais

```typescript
{
  default_language: 'pt-BR',           // Idioma padrão
  timezone: 'America/Sao_Paulo',       // Fuso horário
  currency: 'BRL',                     // Moeda
  commission_rate: 15,                 // Taxa de comissão (%)
  payout_threshold: 100,               // Limite mínimo para pagamento
  auto_approve_content: false,         // Aprovar conteúdo automaticamente
  require_email_verification: true,    // Exigir verificação de email
}
```

### Features Habilitadas

```typescript
{
  streaming: true,              // Streaming de cursos
  community: true,              // Comunidade e interações
  marketplace: true,            // Marketplace de produtos
  live_events: true,            // Eventos ao vivo
  certifications: true,         // Emissão de certificados
  custom_domain: true,          // Domínio customizado
  white_label: true,            // Remoção de marca NetBeleza
  analytics_advanced: true,     // Analytics avançado
  api_access: true,             // Acesso à API
}
```

---

## Roadmap de Funcionalidades

### Em Desenvolvimento

- [ ] Sistema de notificações push
- [ ] Chat em tempo real
- [ ] Gamificação (badges, pontos, ranking)
- [ ] Certificados com QR Code
- [ ] Integração com gateways de pagamento

### Planejado

- [ ] App mobile nativo (iOS/Android)
- [ ] Mentorias em grupo
- [ ] Fóruns de discussão
- [ ] Sistema de afiliados
- [ ] Marketplace de templates de curso
- [ ] IA para recomendação de conteúdo
- [ ] Tradução automática de legendas
- [ ] Análise de sentimento em avaliações

---

## Casos de Uso Reais

### Caso 1: Escola de Beleza Online

**Cliente**: Academia de Beleza Profissional

**Necessidades**:
- Oferecer cursos online para alunos em todo Brasil
- Certificados reconhecidos
- Mentorias com instrutores especializados
- Venda de kits de produtos

**Solução NetBeleza**:
- Plano Professional
- 50+ cursos em catálogo
- 10 mentores ativos
- Marketplace com 200+ produtos
- 5.000 assinantes ativos

### Caso 2: Marca de Cosméticos

**Cliente**: Marca de produtos capilares

**Necessidades**:
- Educar profissionais sobre seus produtos
- Fortalecer relacionamento com cabeleireiros
- Vender produtos diretamente

**Solução NetBeleza**:
- Plano Enterprise (white-label)
- Cursos focados em técnicas com seus produtos
- Marketplace exclusivo da marca
- Domínio customizado: academia.marca.com.br

### Caso 3: Criador Individual

**Cliente**: Maquiadora profissional influencer

**Necessidades**:
- Monetizar conhecimento
- Oferecer mentorias
- Construir comunidade

**Solução NetBeleza**:
- Perfil de Collaborator em tenant parceiro
- 5 cursos publicados
- Mentorias individuais
- Comissão de 70% sobre vendas

---

## Glossário de Termos

- **Tenant**: Empresa cliente que usa a plataforma
- **Subscriber**: Aluno/assinante que consome conteúdo
- **Creator/Collaborator**: Criador de conteúdo
- **LMS**: Learning Management System (Sistema de Gestão de Aprendizagem)
- **RLS**: Row Level Security (Segurança em nível de linha)
- **PWA**: Progressive Web App
- **White-label**: Produto sem marca, totalmente personalizável
- **Multi-tenant**: Arquitetura que suporta múltiplos clientes isolados
- **SaaS**: Software as a Service

---

**Última Atualização**: 15 de Março de 2026
