# Fluxos de Trabalho - NetBeleza

## Fluxos de Usuário

### 1. Fluxo de Cadastro e Primeiro Acesso

```
┌─────────────────────────────────────────────────────────────┐
│ 1. LANDING PAGE (/)                                         │
│    - Usuário visualiza hero carousel                        │
│    - Vê cursos em destaque                                  │
│    - Clica em "Começar Agora" ou "Entrar"                  │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. PÁGINA DE AUTH (/auth)                                   │
│    - Escolhe entre Login ou Cadastro                        │
│    - Preenche email e senha                                 │
│    - [Cadastro] Recebe email de confirmação (opcional)      │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. AUTENTICAÇÃO                                             │
│    - AuthContext valida credenciais                         │
│    - Supabase Auth gera JWT token                           │
│    - Session armazenada no localStorage                     │
│    - Busca roles do usuário (padrão: subscriber)            │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 4. CARREGAMENTO DO TENANT                                   │
│    - TenantContext busca tenant do usuário                  │
│    - Carrega branding (cores, logo, seções)                 │
│    - Aplica tema customizado                                │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 5. REDIRECT BASEADO EM ROLE                                 │
│    - subscriber → /app (Home do assinante)                  │
│    - collaborator → /creator (Hub do criador)               │
│    - tenant_admin → /tenant (Dashboard admin)               │
│    - company → /brand (Marketplace da marca)                │
│    - super_admin → /platform (Controle da plataforma)       │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 6. DASHBOARD INICIAL                                        │
│    - Carrega dados personalizados                           │
│    - Exibe conteúdo relevante para a role                   │
│    - Usuário começa a navegar                               │
└─────────────────────────────────────────────────────────────┘
```

---

### 2. Fluxo de Consumo de Curso (Subscriber)

```
┌─────────────────────────────────────────────────────────────┐
│ 1. HOME DO ASSINANTE (/app)                                 │
│    - Vê seções: Em Alta, Novos, Top 10, etc.               │
│    - Navega pelo catálogo                                   │
│    - Clica em curso de interesse                            │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. MODAL DE PREVIEW                                         │
│    - Vê detalhes do curso (descrição, módulos, instrutor)  │
│    - Assiste preview (se disponível)                        │
│    - Vê avaliações de outros alunos                         │
│    - Clica em "Começar Curso"                               │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. VERIFICAÇÃO DE MATRÍCULA                                 │
│    - Sistema verifica se usuário já está matriculado        │
│    - Se não: Cria enrollment automaticamente                │
│    - Se sim: Carrega progresso existente                    │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 4. PLAYER DE CURSO (/app/course/:courseId)                 │
│    - Carrega primeiro módulo e primeira aula                │
│    - Ou retoma de onde parou (se já assistiu)               │
│    - Exibe sidebar com lista de módulos/aulas               │
│    - Player de vídeo com controles                          │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 5. ASSISTINDO AULA                                          │
│    - Vídeo reproduz                                         │
│    - Progresso salvo a cada 10 segundos                     │
│    - Ao completar 90% da aula: Marca como concluída         │
│    - Pode avaliar a aula (1-5 estrelas)                     │
│    - Pode fazer perguntas (Q&A)                             │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 6. NAVEGAÇÃO ENTRE AULAS                                    │
│    - Clica em "Próxima Aula" ou seleciona da sidebar       │
│    - Progresso do curso atualizado (%)                      │
│    - Repete processo para cada aula                         │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 7. CONCLUSÃO DO CURSO                                       │
│    - Ao completar 100% das aulas                            │
│    - Certificado gerado automaticamente                     │
│    - Notificação de conclusão                               │
│    - Opção de avaliar o curso completo                      │
│    - Certificado disponível para download                   │
└─────────────────────────────────────────────────────────────┘
```

---

### 3. Fluxo de Criação de Curso (Creator)

```
┌─────────────────────────────────────────────────────────────┐
│ 1. HUB DO CRIADOR (/creator/courses)                       │
│    - Vê lista de cursos criados                             │
│    - Clica em "Criar Novo Curso"                            │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. MODAL DE CRIAÇÃO                                         │
│    - Preenche informações básicas:                          │
│      • Título                                               │
│      • Descrição                                            │
│      • Categoria                                            │
│      • Nível (iniciante/intermediário/avançado)             │
│      • Preço (se aplicável)                                 │
│    - Upload de capa                                         │
│    - Upload de vídeo preview (opcional)                     │
│    - Clica em "Criar"                                       │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. CURSO CRIADO (STATUS: DRAFT)                            │
│    - Curso salvo no banco                                   │
│    - Redirecionado para editor de curso                     │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 4. ADICIONAR MÓDULOS                                        │
│    - Clica em "Adicionar Módulo"                            │
│    - Preenche título e descrição do módulo                  │
│    - Define ordem dos módulos (drag-and-drop)               │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 5. ADICIONAR AULAS                                          │
│    - Seleciona módulo                                       │
│    - Clica em "Adicionar Aula"                              │
│    - Preenche:                                              │
│      • Título da aula                                       │
│      • Descrição                                            │
│    - Upload de vídeo (com barra de progresso)               │
│    - Adiciona materiais de apoio (PDFs, links)             │
│    - Define ordem das aulas                                 │
│    - Repete para cada aula                                  │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 6. REVISÃO E PUBLICAÇÃO                                     │
│    - Revisa estrutura completa do curso                     │
│    - Verifica se todos os vídeos foram processados          │
│    - Clica em "Enviar para Aprovação"                       │
│    - Status muda para: PENDING_APPROVAL                     │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 7. APROVAÇÃO (Tenant Admin)                                │
│    - Tenant admin acessa /tenant/content-approval           │
│    - Revisa curso pendente                                  │
│    - Aprova ou rejeita com feedback                         │
│    - Se aprovado: Status muda para PUBLISHED                │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 8. CURSO PUBLICADO                                          │
│    - Curso aparece no catálogo para assinantes              │
│    - Criador recebe notificação                             │
│    - Analytics começam a ser coletados                      │
└─────────────────────────────────────────────────────────────┘
```

---

### 4. Fluxo de Agendamento de Mentoria

```
┌─────────────────────────────────────────────────────────────┐
│ 1. MARKETPLACE (/app/marketplace)                          │
│    - Filtra por "Mentorias"                                 │
│    - Navega pelos mentores disponíveis                      │
│    - Clica em card do mentor                                │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. PERFIL DO MENTOR                                         │
│    - Vê informações:                                        │
│      • Especialidades                                       │
│      • Experiência                                          │
│      • Avaliações de outros alunos                          │
│      • Preço por sessão                                     │
│    - Clica em "Agendar Mentoria"                            │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. SELEÇÃO DE DATA E HORÁRIO                               │
│    - Calendário mostra disponibilidade do mentor            │
│    - Seleciona data                                         │
│    - Escolhe horário disponível                             │
│    - Confirma duração (padrão: 1 hora)                      │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 4. CONFIRMAÇÃO E PAGAMENTO                                  │
│    - Revisa detalhes:                                       │
│      • Mentor                                               │
│      • Data e horário                                       │
│      • Valor                                                │
│    - Escolhe método de pagamento                            │
│    - Confirma compra                                        │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 5. PROCESSAMENTO DO PAGAMENTO                              │
│    - Gateway processa pagamento                             │
│    - Se aprovado: Cria mentorship_purchase                  │
│    - Envia confirmação por email                            │
│    - Adiciona ao calendário do aluno                        │
│    - Notifica mentor                                        │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 6. LEMBRETES AUTOMÁTICOS                                    │
│    - 24h antes: Email e notificação                         │
│    - 1h antes: Email e notificação                          │
│    - 15min antes: Link de acesso à sala                     │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 7. SESSÃO DE MENTORIA                                       │
│    - Aluno clica no link de acesso                          │
│    - Entra na sala de vídeo                                 │
│    - Mentoria acontece (1 hora)                             │
│    - Sistema registra conclusão                             │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 8. PÓS-MENTORIA                                             │
│    - Aluno recebe solicitação de avaliação                  │
│    - Avalia mentor (1-5 estrelas + comentário)              │
│    - Pode agendar nova sessão                               │
│    - Mentor recebe feedback                                 │
└─────────────────────────────────────────────────────────────┘
```

---

### 5. Fluxo de Personalização de Branding (Tenant Admin)

```
┌─────────────────────────────────────────────────────────────┐
│ 1. DASHBOARD ADMIN (/tenant/branding)                      │
│    - Acessa página de branding                              │
│    - Vê preview atual da landing page                       │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. EDITAR CORES                                             │
│    - Seleciona cor primária (color picker)                  │
│    - Seleciona cor secundária                               │
│    - Seleciona cor de destaque                              │
│    - Preview atualiza em tempo real                         │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. EDITAR LOGO                                              │
│    - Upload de logo (PNG/SVG)                               │
│    - Crop e ajuste de tamanho                               │
│    - Preview atualiza                                       │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 4. EDITAR HERO CAROUSEL                                     │
│    - Adiciona/remove slides                                 │
│    - Para cada slide:                                       │
│      • Upload de imagem de fundo                            │
│      • Define título e subtítulo                            │
│      • Define CTA (texto e link)                            │
│      • Define ordem                                         │
│    - Preview do carousel                                    │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 5. CONFIGURAR SEÇÕES                                        │
│    - Lista de seções (Em Alta, Novos, Top 10, etc.)        │
│    - Para cada seção:                                       │
│      • Renomear título                                      │
│      • Adicionar emoji                                      │
│      • Mostrar/ocultar                                      │
│      • Reordenar                                            │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 6. ADICIONAR CUSTOM CARDS                                   │
│    - Seleciona seção                                        │
│    - Clica em "Adicionar Card Personalizado"                │
│    - Preenche:                                              │
│      • Título                                               │
│      • Descrição                                            │
│      • Upload de imagem                                     │
│      • Link de destino                                      │
│    - Define ordem do card na seção                          │
│    - Preview atualiza                                       │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 7. SALVAR MUDANÇAS                                          │
│    - Clica em "Salvar" ou auto-save (debounced)            │
│    - Dados enviados para Supabase                           │
│    - Campo branding (JSONB) atualizado                      │
│    - Realtime broadcast para usuários online                │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 8. APLICAÇÃO IMEDIATA                                       │
│    - Usuários online recebem update via Realtime            │
│    - usePublicTenantBranding refaz fetch                    │
│    - Landing page re-renderiza com novo branding            │
│    - Cores CSS customizadas aplicadas                       │
└─────────────────────────────────────────────────────────────┘
```

---

## Fluxos de Sistema

### 1. Fluxo de Autenticação e Autorização

```
Request → Frontend
    │
    ├─ Check localStorage for session
    │     │
    │     ├─ Valid session? → Use cached
    │     └─ No session? → Redirect to /auth
    │
    ├─ User logs in
    │     │
    │     ▼
    │ Supabase Auth validates credentials
    │     │
    │     ├─ Valid? → Generate JWT token
    │     └─ Invalid? → Return error
    │
    ├─ Store session in localStorage
    │
    ├─ Fetch user roles
    │     │
    │     ▼
    │ Query user_roles table
    │     │
    │     └─ Return roles array
    │
    ├─ Fetch tenant data
    │     │
    │     ▼
    │ Query tenants table
    │     │
    │     └─ Return tenant + branding
    │
    └─ Redirect to appropriate dashboard
          │
          └─ Route guard checks role → Allow/Deny access
```

---

### 2. Fluxo de Upload de Vídeo

```
Creator selects video file
    │
    ▼
Frontend validates file
    │
    ├─ Check size (< 5GB)
    ├─ Check format (mp4, webm, mov)
    └─ Check duration (< 2 hours)
    │
    ▼
Initialize TUS upload
    │
    ├─ Split file into 6MB chunks
    ├─ Get upload URL from Supabase
    └─ Start uploading chunks
    │
    ▼
Upload progress
    │
    ├─ Each chunk uploaded → Update progress bar
    ├─ Network error? → Retry chunk
    └─ Pause/Resume supported
    │
    ▼
Upload complete
    │
    ├─ File saved in Supabase Storage
    ├─ Get public URL
    └─ Save URL in lessons table
    │
    ▼
[FUTURE] Video processing
    │
    ├─ Trigger Edge Function
    ├─ Transcode to multiple resolutions
    ├─ Generate thumbnails
    ├─ Extract audio (for transcription)
    └─ Update lesson with processed URLs
```

---

### 3. Fluxo de Cálculo de Progresso

```
User watches lesson
    │
    ▼
Player emits progress event (every 10s)
    │
    ├─ Current position (seconds)
    ├─ Total duration (seconds)
    └─ Lesson ID
    │
    ▼
Frontend updates lesson_progress
    │
    ├─ UPSERT lesson_progress
    │     • watched_seconds
    │     • last_position_seconds
    │     • last_watched_at
    │
    └─ If watched > 90% of duration
          │
          ├─ Mark lesson as completed
          └─ completed = true, completed_at = NOW()
    │
    ▼
Trigger recalculates course progress
    │
    ├─ Count total lessons in course
    ├─ Count completed lessons by user
    └─ Calculate percentage
    │
    ▼
Update enrollments table
    │
    └─ progress_percentage = (completed / total * 100)
    │
    ▼
If progress_percentage = 100%
    │
    ├─ Mark enrollment as completed
    ├─ completed_at = NOW()
    ├─ Generate certificate
    └─ Send notification to user
```

---

### 4. Fluxo de Realtime Update

```
Admin edits branding
    │
    ▼
Frontend sends UPDATE mutation
    │
    ▼
Supabase receives UPDATE
    │
    ├─ Validate RLS policies
    ├─ Execute UPDATE on tenants table
    └─ Trigger Realtime broadcast
    │
    ▼
Realtime server broadcasts to subscribers
    │
    ├─ Find all connections subscribed to channel
    └─ Send WebSocket message to each
    │
    ▼
Frontend receives Realtime event
    │
    ├─ usePublicTenantBranding hook detects change
    ├─ Invalidates TanStack Query cache
    └─ Refetches branding data
    │
    ▼
Components re-render
    │
    ├─ New colors applied via CSS variables
    ├─ New logo displayed
    ├─ New sections/cards rendered
    └─ User sees updated branding (no page reload)
```

---

## Fluxos de Dados

### 1. Query Flow (Leitura)

```
Component renders
    │
    ▼
useQuery hook executes
    │
    ├─ Check TanStack Query cache
    │     │
    │     ├─ Fresh data? → Return from cache
    │     └─ Stale/missing? → Fetch from API
    │
    ▼
Supabase client sends request
    │
    ├─ Add auth token to header
    ├─ Add apikey to header
    └─ Build query with filters
    │
    ▼
PostgREST API receives request
    │
    ├─ Validate JWT token
    ├─ Extract user_id from token
    └─ Build SQL query
    │
    ▼
PostgreSQL executes query
    │
    ├─ Apply RLS policies
    ├─ Filter by tenant_id
    ├─ Execute SELECT
    └─ Return rows
    │
    ▼
PostgREST formats response
    │
    └─ JSON with requested fields
    │
    ▼
Supabase client receives response
    │
    ├─ Parse JSON
    └─ Return { data, error }
    │
    ▼
TanStack Query updates cache
    │
    └─ Store data with timestamp
    │
    ▼
Component re-renders with data
```

---

### 2. Mutation Flow (Escrita)

```
User triggers action (e.g., clicks "Save")
    │
    ▼
useMutation hook executes
    │
    ├─ [Optional] Optimistic update
    │     │
    │     └─ Update cache immediately (before API call)
    │
    ▼
Supabase client sends request
    │
    ├─ Method: POST/PATCH/DELETE
    ├─ Auth token in header
    └─ Data in body
    │
    ▼
PostgREST API receives request
    │
    ├─ Validate JWT token
    ├─ Validate RLS policies (INSERT/UPDATE/DELETE)
    └─ Build SQL query
    │
    ▼
PostgreSQL executes mutation
    │
    ├─ Validate constraints
    ├─ Execute INSERT/UPDATE/DELETE
    ├─ Fire triggers (if any)
    └─ Return affected rows
    │
    ▼
Realtime broadcasts change
    │
    └─ Notify all subscribed clients
    │
    ▼
Supabase client receives response
    │
    └─ Return { data, error }
    │
    ▼
TanStack Query processes result
    │
    ├─ onSuccess callback
    │     │
    │     ├─ Invalidate related queries
    │     ├─ Show success toast
    │     └─ Execute side effects
    │
    └─ onError callback
          │
          ├─ Rollback optimistic update
          ├─ Show error toast
          └─ Log error
    │
    ▼
Component re-renders with new data
```

---

## Fluxos de Integração

### 1. Fluxo de Webhook (Pagamento)

```
Payment Gateway (Stripe/Mercado Pago)
    │
    │ Payment completed
    │
    ▼
POST https://netbeleza.com/webhooks/payment
    │
    ├─ Headers: x-webhook-signature
    └─ Body: { event, data }
    │
    ▼
Edge Function: webhook-handler
    │
    ├─ Validate signature (HMAC)
    │     │
    │     ├─ Valid? → Continue
    │     └─ Invalid? → Return 401
    │
    ├─ Parse event type
    │
    ├─ Switch on event:
    │     │
    │     ├─ payment.succeeded
    │     │     │
    │     │     ├─ Update subscription status
    │     │     ├─ Grant access to content
    │     │     └─ Send confirmation email
    │     │
    │     ├─ payment.failed
    │     │     │
    │     │     ├─ Log failure
    │     │     └─ Send retry email
    │     │
    │     └─ subscription.cancelled
    │           │
    │           ├─ Revoke access
    │           └─ Send cancellation email
    │
    └─ Return 200 OK
```

---

### 2. Fluxo de Sincronização com CRM

```
New user signs up
    │
    ▼
Database trigger fires
    │
    └─ ON INSERT to profiles
    │
    ▼
Trigger calls Edge Function
    │
    └─ sync-to-crm
    │
    ▼
Edge Function
    │
    ├─ Get user data from profiles
    ├─ Format for CRM API
    └─ POST to CRM endpoint
    │
    ▼
CRM (HubSpot/RD Station)
    │
    ├─ Create/update contact
    ├─ Add to workflow
    └─ Return contact ID
    │
    ▼
Edge Function
    │
    └─ Store CRM contact ID in profiles
    │
    ▼
Return success
```

---

## Fluxos de Manutenção

### 1. Fluxo de Deploy

```
Developer commits code
    │
    ▼
Git push to repository
    │
    ▼
Lovable detects changes
    │
    ├─ Webhook from GitHub
    └─ Trigger build pipeline
    │
    ▼
Build process
    │
    ├─ Install dependencies (npm ci)
    ├─ Run linter (npm run lint)
    ├─ Run tests (npm run test)
    ├─ Build production (npm run build)
    └─ Generate PWA assets
    │
    ▼
Deploy to CDN
    │
    ├─ Upload dist/ to CDN
    ├─ Invalidate old cache
    └─ Update DNS (if needed)
    │
    ▼
Service Worker detects new version
    │
    └─ Show update prompt to users
    │
    ▼
User clicks "Update"
    │
    └─ Page reloads with new version
```

---

### 2. Fluxo de Migration

```
Developer creates migration
    │
    └─ supabase migration new add_new_feature
    │
    ▼
Write SQL in migration file
    │
    ├─ CREATE TABLE
    ├─ ALTER TABLE
    ├─ CREATE POLICY (RLS)
    └─ CREATE INDEX
    │
    ▼
Test locally
    │
    ├─ supabase db reset (clean slate)
    ├─ supabase start
    └─ Verify migration applied
    │
    ▼
Push to production
    │
    └─ supabase db push
    │
    ▼
Supabase applies migration
    │
    ├─ Executes SQL sequentially
    ├─ Validates constraints
    └─ Updates schema version
    │
    ▼
Generate new TypeScript types
    │
    └─ supabase gen types typescript
    │
    ▼
Update frontend code
    │
    └─ Use new types in queries
    │
    ▼
Deploy frontend
```

---

### 3. Fluxo de Backup e Restore

```
Scheduled job (daily at 3 AM)
    │
    ▼
Supabase automatic backup
    │
    ├─ Full database dump
    ├─ Compress with gzip
    └─ Store in S3
    │
    ▼
Verify backup integrity
    │
    └─ Check file size and checksum
    │
    ▼
Rotate old backups
    │
    └─ Keep last 7 days (free tier)
    │
    ▼
Send notification
    │
    └─ Email to admin: "Backup completed"

─────────────────────────────────────────────

[DISASTER SCENARIO]

Data loss detected
    │
    ▼
Identify last good backup
    │
    └─ Check backup logs
    │
    ▼
Download backup from S3
    │
    └─ supabase db dump
    │
    ▼
Stop application
    │
    └─ Maintenance mode
    │
    ▼
Restore database
    │
    ├─ Drop affected tables
    ├─ Restore from backup
    └─ Verify data integrity
    │
    ▼
Run migrations (if needed)
    │
    └─ Apply any missing migrations
    │
    ▼
Restart application
    │
    └─ Exit maintenance mode
    │
    ▼
Verify functionality
    │
    ├─ Test critical flows
    └─ Check data consistency
    │
    ▼
Notify users
    │
    └─ Email: "Service restored"
```

---

## Fluxos de Analytics

### 1. Tracking de Eventos

```
User performs action
    │
    ▼
Frontend tracks event
    │
    ├─ trackEvent('course_started', { course_id, user_id })
    └─ Send to analytics service
    │
    ▼
Analytics service receives event
    │
    ├─ Google Analytics
    ├─ Mixpanel
    └─ Internal tracking table
    │
    ▼
Store in database
    │
    └─ INSERT INTO analytics_events
    │
    ▼
Aggregate in background job
    │
    ├─ Run every hour
    ├─ Calculate metrics
    └─ Update dashboard tables
    │
    ▼
Dashboard displays metrics
    │
    └─ Real-time charts and graphs
```

---

### 2. Geração de Relatórios

```
Admin requests report
    │
    └─ /tenant/reports → Select date range
    │
    ▼
Frontend calls RPC function
    │
    └─ generate_tenant_report(start_date, end_date)
    │
    ▼
Database function executes
    │
    ├─ Aggregate enrollments
    ├─ Calculate completion rates
    ├─ Sum revenue
    ├─ Count active users
    └─ Identify top courses
    │
    ▼
Return aggregated data
    │
    └─ JSON with metrics
    │
    ▼
Frontend renders report
    │
    ├─ Charts (Recharts)
    ├─ Tables
    └─ Export to PDF/CSV (optional)
    │
    ▼
Admin downloads report
```

---

## Fluxos de Notificação

### 1. Notificação de Novo Conteúdo

```
Creator publishes new course
    │
    ▼
Database trigger fires
    │
    └─ ON UPDATE courses SET status = 'published'
    │
    ▼
Trigger calls Edge Function
    │
    └─ notify-new-content
    │
    ▼
Edge Function
    │
    ├─ Get all subscribers of tenant
    ├─ Filter by notification preferences
    └─ For each subscriber:
          │
          ├─ Send email notification
          ├─ Create in-app notification
          └─ [Optional] Send push notification
    │
    ▼
User receives notification
    │
    ├─ Email: "Novo curso disponível!"
    ├─ In-app: Badge no ícone de notificações
    └─ Push: Notificação no dispositivo
    │
    ▼
User clicks notification
    │
    └─ Redirects to course page
```

---

### 2. Lembretes de Mentoria

```
Scheduled job runs (every 15 minutes)
    │
    ▼
Query upcoming mentorships
    │
    └─ WHERE scheduled_at BETWEEN NOW() AND NOW() + 1 hour
    │
    ▼
For each mentorship
    │
    ├─ Check if reminder already sent
    │     │
    │     └─ Skip if yes
    │
    ├─ Get user and mentor details
    │
    ├─ Generate meeting link (if not exists)
    │
    └─ Send reminders
          │
          ├─ Email to user
          ├─ Email to mentor
          ├─ In-app notification
          └─ SMS (optional)
    │
    ▼
Mark reminder as sent
    │
    └─ UPDATE mentorship_purchases SET reminder_sent = true
```

---

## Fluxos de Erro e Recovery

### 1. Tratamento de Erro de Upload

```
Upload fails (network error, timeout, etc.)
    │
    ▼
TUS client detects failure
    │
    ├─ Log error
    └─ Check retry count
          │
          ├─ < 5 retries? → Wait and retry
          │     │
          │     └─ Exponential backoff: 3s, 5s, 10s, 20s
          │
          └─ >= 5 retries? → Give up
                │
                ▼
          Show error to user
                │
                ├─ Toast: "Upload falhou. Tente novamente."
                └─ Option to retry manually
                │
                ▼
          User clicks "Retry"
                │
                └─ Restart upload from last successful chunk
```

---

### 2. Tratamento de Erro de Autenticação

```
API request fails with 401 Unauthorized
    │
    ▼
Supabase client detects auth error
    │
    ├─ Check if refresh token is valid
    │     │
    │     ├─ Valid? → Refresh access token
    │     │     │
    │     │     └─ Retry original request
    │     │
    │     └─ Invalid? → Session expired
    │           │
    │           ▼
    │     Clear session
    │           │
    │           ├─ Remove from localStorage
    │           ├─ Reset AuthContext state
    │           └─ Redirect to /auth
    │
    └─ Show message: "Sessão expirada. Faça login novamente."
```

---

## Fluxos de Otimização

### 1. Cache Strategy

```
User requests data
    │
    ▼
Check TanStack Query cache
    │
    ├─ Data exists and fresh (< 5 min)?
    │     │
    │     └─ Return from cache (instant)
    │
    ├─ Data exists but stale (> 5 min)?
    │     │
    │     ├─ Return stale data (instant)
    │     └─ Refetch in background
    │
    └─ No data in cache?
          │
          └─ Fetch from API
                │
                ▼
          Check Service Worker cache
                │
                ├─ API response cached?
                │     │
                │     ├─ Return cached (fast)
                │     └─ Revalidate in background
                │
                └─ Not cached?
                      │
                      └─ Fetch from Supabase
                            │
                            ├─ Cache response (5 min)
                            └─ Return data
```

---

### 2. Prefetching

```
User hovers over course card
    │
    ▼
onMouseEnter event
    │
    └─ Prefetch course details
          │
          ├─ queryClient.prefetchQuery(['course', courseId])
          └─ Fetch modules and lessons
          │
          ▼
    Data cached in TanStack Query
          │
          └─ When user clicks, data is instant
```

---

## Fluxos de Segurança

### 1. Validação de Permissões

```
User attempts action
    │
    ▼
Frontend checks role
    │
    ├─ hasRole('tenant_admin')?
    │     │
    │     ├─ Yes → Allow action
    │     └─ No → Show error "Sem permissão"
    │
    ▼
API request sent
    │
    ▼
Supabase validates RLS
    │
    ├─ Check user_id from JWT
    ├─ Check tenant_id
    └─ Evaluate policy
          │
          ├─ Policy allows? → Execute query
          └─ Policy denies? → Return 403
```

---

### 2. Isolamento de Tenant

```
User from Tenant A requests data
    │
    ▼
Query: SELECT * FROM courses
    │
    ▼
RLS policy applied automatically
    │
    └─ WHERE tenant_id IN (
          SELECT tenant_id FROM user_roles 
          WHERE user_id = auth.uid()
        )
    │
    ▼
PostgreSQL executes filtered query
    │
    └─ Returns ONLY courses from Tenant A
    │
    ▼
User NEVER sees data from Tenant B
    │
    └─ Complete isolation guaranteed
```

---

## Diagramas de Sequência

### Sequência: Login

```
User          Frontend        Supabase Auth      Database
  │               │                 │               │
  ├─ Enter email/password           │               │
  │               │                 │               │
  ├──────────────>│                 │               │
  │               │                 │               │
  │               ├─ signInWithPassword             │
  │               ├────────────────>│               │
  │               │                 │               │
  │               │                 ├─ Validate     │
  │               │                 │               │
  │               │                 ├──────────────>│
  │               │                 │               │
  │               │                 │<──────────────┤
  │               │                 │  User record  │
  │               │                 │               │
  │               │<────────────────┤               │
  │               │   JWT token     │               │
  │               │                 │               │
  │               ├─ Fetch roles    │               │
  │               ├─────────────────┼──────────────>│
  │               │                 │               │
  │               │<────────────────┼───────────────┤
  │               │                 │   Roles array │
  │               │                 │               │
  │<──────────────┤                 │               │
  │  Redirect to dashboard          │               │
```

---

### Sequência: Assistir Aula

```
User        Frontend      TanStack Query    Supabase       Database
  │             │               │              │               │
  ├─ Click play │               │              │               │
  ├────────────>│               │              │               │
  │             │               │              │               │
  │             ├─ Fetch lesson │              │               │
  │             ├──────────────>│              │               │
  │             │               │              │               │
  │             │               ├─ Check cache │               │
  │             │               │  (miss)      │               │
  │             │               │              │               │
  │             │               ├─ Query DB    │               │
  │             │               ├─────────────>│               │
  │             │               │              │               │
  │             │               │              ├─ SELECT       │
  │             │               │              ├──────────────>│
  │             │               │              │               │
  │             │               │              │<──────────────┤
  │             │               │              │  Lesson data  │
  │             │               │              │               │
  │             │               │<─────────────┤               │
  │             │               │  Response    │               │
  │             │               │              │               │
  │             │<──────────────┤              │               │
  │             │  Lesson data  │              │               │
  │             │               │              │               │
  │<────────────┤               │              │               │
  │  Video plays│               │              │               │
  │             │               │              │               │
  ├─ Progress   │               │              │               │
  │  (every 10s)│               │              │               │
  ├────────────>│               │              │               │
  │             │               │              │               │
  │             ├─ Update progress              │               │
  │             ├──────────────────────────────>│               │
  │             │               │              │               │
  │             │               │              ├─ UPSERT       │
  │             │               │              ├──────────────>│
  │             │               │              │               │
  │             │               │              │<──────────────┤
  │             │               │              │   Updated     │
```

---

## Fluxos de Teste

### 1. Teste de Componente

```
Developer writes test
    │
    └─ MyComponent.test.tsx
    │
    ▼
Run: npm run test
    │
    ▼
Vitest executes
    │
    ├─ Setup test environment (jsdom)
    ├─ Import component
    ├─ Render component
    │     │
    │     └─ <MyComponent prop="value" />
    │
    ├─ Simulate user interaction
    │     │
    │     └─ fireEvent.click(button)
    │
    ├─ Assert expected behavior
    │     │
    │     └─ expect(output).toBe('expected')
    │
    └─ Cleanup
          │
          └─ Unmount component
```

---

### 2. Teste E2E (Futuro - Playwright)

```
Test runner starts
    │
    ▼
Launch browser
    │
    └─ Headless Chrome
    │
    ▼
Navigate to /auth
    │
    ├─ Fill email input
    ├─ Fill password input
    └─ Click "Entrar"
    │
    ▼
Wait for redirect
    │
    └─ Expect URL to be /app
    │
    ▼
Verify home page loaded
    │
    ├─ Check for course cards
    └─ Check for user menu
    │
    ▼
Click on course
    │
    └─ Wait for modal
    │
    ▼
Click "Assistir"
    │
    └─ Wait for redirect to /app/course/:id
    │
    ▼
Verify player loaded
    │
    ├─ Check for video element
    └─ Check for play button
    │
    ▼
Take screenshot
    │
    └─ Save for visual regression
    │
    ▼
Close browser
```

---

## Fluxos de Monitoramento

### 1. Health Check

```
Monitoring service (every 5 minutes)
    │
    ▼
Ping endpoints
    │
    ├─ GET https://netbeleza.lovable.app/
    ├─ GET https://jxfmdjajcqwinnffeuvs.supabase.co/rest/v1/
    └─ GET https://jxfmdjajcqwinnffeuvs.supabase.co/auth/v1/health
    │
    ▼
Check response times
    │
    ├─ < 200ms → Healthy
    ├─ 200-500ms → Warning
    └─ > 500ms → Critical
    │
    ▼
Check status codes
    │
    ├─ 200 → OK
    ├─ 4xx → Client error
    └─ 5xx → Server error
    │
    ▼
Log metrics
    │
    └─ Store in monitoring database
    │
    ▼
Alert if threshold exceeded
    │
    ├─ Send email to dev team
    ├─ Send Slack message
    └─ Create incident ticket
```

---

## Fluxos de Cache

### 1. Cache Invalidation

```
Admin updates branding
    │
    ▼
Mutation executes
    │
    └─ UPDATE tenants SET branding = {...}
    │
    ▼
Mutation onSuccess callback
    │
    └─ queryClient.invalidateQueries(['tenant-branding'])
    │
    ▼
TanStack Query marks cache as stale
    │
    └─ All components using this query will refetch
    │
    ▼
Components refetch data
    │
    ├─ GET /rest/v1/tenants?id=eq.xxx
    └─ Receive updated branding
    │
    ▼
Components re-render
    │
    └─ New branding applied
    │
    ▼
Service Worker cache updated
    │
    └─ Next offline access will have new data
```

---

**Última Atualização**: 15 de Março de 2026
