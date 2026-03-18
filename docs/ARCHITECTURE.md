# Arquitetura do Sistema - NetBeleza

## Visão Geral da Arquitetura

NetBeleza utiliza uma arquitetura **client-side rendering (CSR)** com **Backend as a Service (BaaS)** através do Supabase.

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (React SPA)                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Landing    │  │     Auth     │  │  Dashboard   │      │
│  │    Page      │  │    Pages     │  │    Areas     │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │            React Router (Client-side)                 │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │   State Management (Context + TanStack Query)        │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ HTTPS / WebSocket
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                   SUPABASE (BaaS)                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │  PostgreSQL  │  │   Storage    │  │   Realtime   │      │
│  │   Database   │  │   (Files)    │  │ (WebSockets) │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│                                                               │
│  ┌──────────────┐  ┌──────────────┐                         │
│  │     Auth     │  │  Edge Funcs  │                         │
│  │   (GoTrue)   │  │   (Deno)     │                         │
│  └──────────────┘  └──────────────┘                         │
└─────────────────────────────────────────────────────────────┘
```

---

## Camadas da Aplicação

### 1. Camada de Apresentação (UI Layer)

**Responsabilidade**: Renderizar interface e capturar interações do usuário

**Componentes**:
- Páginas (`src/pages/`)
- Componentes de UI (`src/components/`)
- Layouts (`src/components/layouts/`)

**Tecnologias**: React, Tailwind CSS, Shadcn UI, Framer Motion

---

### 2. Camada de Lógica de Negócio (Business Logic Layer)

**Responsabilidade**: Implementar regras de negócio e fluxos da aplicação

**Componentes**:
- Custom Hooks (`src/hooks/`)
- Contexts (`src/contexts/`)
- Utilitários (`src/lib/`)

**Padrões**:
- Hooks para encapsular lógica reutilizável
- Contexts para estado global
- Validação com Zod

---

### 3. Camada de Dados (Data Layer)

**Responsabilidade**: Comunicação com backend e gerenciamento de cache

**Componentes**:
- Cliente Supabase (`src/integrations/supabase/`)
- TanStack Query (cache e sincronização)
- Tipos TypeScript gerados (`src/integrations/supabase/types.ts`)

**Estratégias**:
- Cache otimista
- Revalidação automática
- Retry em caso de erro

---

### 4. Camada de Persistência (Backend - Supabase)

**Responsabilidade**: Armazenar e gerenciar dados

**Componentes**:
- PostgreSQL Database
- Row Level Security (RLS)
- Storage Buckets
- Realtime Subscriptions

---

## Arquitetura Multi-Tenant

### Estratégia: Shared Database, Isolated Data

Todos os tenants compartilham o mesmo banco de dados, mas os dados são completamente isolados através de:

1. **Coluna `tenant_id`**: Presente em todas as tabelas multi-tenant
2. **RLS Policies**: Filtram automaticamente por tenant_id
3. **Foreign Keys**: Garantem integridade referencial

### Tabelas Multi-Tenant

```sql
-- Exemplo: Tabela de cursos
CREATE TABLE courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  title TEXT NOT NULL,
  -- ... outros campos
);

-- RLS Policy
CREATE POLICY "Users can only see courses from their tenant"
  ON courses FOR SELECT
  USING (tenant_id = get_current_tenant_id());
```

### Tabelas Globais

Algumas tabelas são globais (sem tenant_id):
- `auth.users` - Usuários (Supabase Auth)
- `tenants` - Informações dos tenants
- `user_roles` - Roles dos usuários

---

## Fluxo de Autenticação

```
┌─────────────┐
│   Usuário   │
└──────┬──────┘
       │ 1. Login (email/password)
       ▼
┌─────────────────────────────────┐
│  AuthContext (Frontend)         │
│  - Valida credenciais           │
│  - Armazena session             │
└──────┬──────────────────────────┘
       │ 2. Busca roles
       ▼
┌─────────────────────────────────┐
│  Supabase Auth                  │
│  - Verifica credenciais         │
│  - Gera JWT token               │
└──────┬──────────────────────────┘
       │ 3. Token válido
       ▼
┌─────────────────────────────────┐
│  Database (user_roles)          │
│  - Consulta roles do usuário    │
│  - Retorna tenant_id            │
└──────┬──────────────────────────┘
       │ 4. Roles carregadas
       ▼
┌─────────────────────────────────┐
│  TenantContext                  │
│  - Carrega dados do tenant      │
│  - Aplica branding              │
└──────┬──────────────────────────┘
       │ 5. Redirect baseado em role
       ▼
┌─────────────────────────────────┐
│  Dashboard Apropriado           │
│  - /app (subscriber)            │
│  - /creator (collaborator)      │
│  - /tenant (tenant_admin)       │
└─────────────────────────────────┘
```

---

## Fluxo de Dados (Data Flow)

### Leitura de Dados (Read)

```
Component
    │
    ├─ useQuery (TanStack Query)
    │     │
    │     ├─ Cache Hit? → Return cached data
    │     │
    │     └─ Cache Miss
    │           │
    │           ▼
    │     Supabase Client
    │           │
    │           ▼
    │     PostgREST API
    │           │
    │           ▼
    │     PostgreSQL + RLS
    │           │
    │           ▼
    │     Return filtered data
    │           │
    │           ▼
    │     Update cache
    │           │
    │           ▼
    └─ Re-render component
```

### Escrita de Dados (Write)

```
Component
    │
    ├─ useMutation (TanStack Query)
    │     │
    │     ├─ Optimistic Update (opcional)
    │     │
    │     ▼
    │ Supabase Client
    │     │
    │     ▼
    │ PostgREST API
    │     │
    │     ▼
    │ PostgreSQL + RLS
    │     │
    │     ├─ Validate permissions
    │     ├─ Execute INSERT/UPDATE/DELETE
    │     └─ Trigger Realtime event
    │           │
    │           ▼
    │     Return result
    │           │
    │           ▼
    │     Invalidate related queries
    │           │
    │           ▼
    └─ Re-fetch affected data
```

### Realtime Updates

```
Component A (Editor)
    │
    ├─ Mutation → Update database
    │                   │
    │                   ▼
    │           Supabase Realtime
    │                   │
    │                   ├─ Broadcast to subscribers
    │                   │
    │                   ▼
Component B (Viewer)
    │
    ├─ Subscription listener
    │     │
    │     ▼
    └─ Auto re-fetch data → Re-render
```

---

## Arquitetura de Componentes

### Hierarquia de Layouts

```
App.tsx
  │
  ├─ Providers (Theme, Auth, Tenant, Query)
  │
  ├─ Global Components (Toaster, PWAPrompt)
  │
  └─ BrowserRouter
       │
       └─ Routes
            │
            ├─ PublicRoute (Landing, Auth, Pricing)
            │
            └─ ProtectedRoute
                 │
                 ├─ SubscriberLayoutOutlet
                 │    └─ SubscriberLayout
                 │         ├─ Header
                 │         ├─ Sidebar
                 │         └─ Outlet (páginas /app/*)
                 │
                 ├─ CreatorLayoutOutlet
                 │    └─ CreatorLayout
                 │         └─ Outlet (páginas /creator/*)
                 │
                 ├─ TenantLayoutOutlet
                 │    └─ TenantLayout
                 │         └─ Outlet (páginas /tenant/*)
                 │
                 └─ ... outros layouts
```

### Padrão de Composição

```typescript
// Componente Container (Smart Component)
function CoursePage() {
  const { courses, loading } = useCourses();
  
  return (
    <CourseList 
      courses={courses} 
      loading={loading} 
    />
  );
}

// Componente Apresentacional (Dumb Component)
function CourseList({ courses, loading }) {
  if (loading) return <LoadingSpinner />;
  
  return (
    <div>
      {courses.map(course => (
        <CourseCard key={course.id} course={course} />
      ))}
    </div>
  );
}
```

---

## Sistema de Contexts

### AuthContext

**Responsabilidade**: Gerenciar autenticação e roles do usuário

**Estado**:
```typescript
{
  user: User | null,
  session: Session | null,
  roles: AppRole[],
  isLoading: boolean,
  isAuthenticated: boolean,
}
```

**Métodos**:
- `signIn(email, password)`
- `signUp(email, password)`
- `signOut()`
- `hasRole(role)`
- `hasAnyRole(roles[])`
- `refreshRoles()`

---

### TenantContext

**Responsabilidade**: Gerenciar tenant atual e suas configurações

**Estado**:
```typescript
{
  currentTenant: Tenant | null,
  tenants: Tenant[],
  isLoading: boolean,
}
```

**Métodos**:
- `setCurrentTenant(tenant)`
- `hasFeature(feature)`
- `getSetting(key)`
- `refreshTenants()`

---

### ThemeContext

**Responsabilidade**: Gerenciar tema (dark/light) e cores customizadas

**Estado**:
```typescript
{
  theme: 'light' | 'dark' | 'system',
  customColors: {
    primary: string,
    secondary: string,
    accent: string,
  }
}
```

**Métodos**:
- `setTheme(theme)`
- `toggleTheme()`

---

## Modelo de Dados Simplificado

### Entidades Principais

```
tenants (Empresas)
  ├─ users (Usuários)
  │   ├─ user_roles (Roles)
  │   ├─ profiles (Perfis)
  │   └─ enrollments (Matrículas)
  │
  ├─ courses (Cursos)
  │   ├─ course_modules (Módulos)
  │   │   └─ lessons (Aulas)
  │   ├─ course_ratings (Avaliações)
  │   └─ course_views (Visualizações)
  │
  ├─ mentorships (Mentorias)
  │   ├─ mentorship_purchases (Compras)
  │   └─ mentorship_sessions (Sessões)
  │
  ├─ products (Produtos)
  │   └─ product_orders (Pedidos)
  │
  └─ events (Eventos)
      └─ event_registrations (Inscrições)
```

### Relacionamentos Chave

```sql
-- Usuário pertence a um ou mais tenants
user_roles.user_id → auth.users.id
user_roles.tenant_id → tenants.id

-- Curso pertence a um tenant
courses.tenant_id → tenants.id
courses.creator_id → auth.users.id

-- Matrícula relaciona usuário e curso
enrollments.user_id → auth.users.id
enrollments.course_id → courses.id
enrollments.tenant_id → tenants.id

-- Progresso de aula
lesson_progress.user_id → auth.users.id
lesson_progress.lesson_id → lessons.id
```

---

## Segurança e Isolamento

### Row Level Security (RLS)

Todas as tabelas multi-tenant possuem políticas RLS:

```sql
-- Exemplo: Policy de SELECT em courses
CREATE POLICY "tenant_isolation_select"
  ON courses
  FOR SELECT
  USING (
    tenant_id IN (
      SELECT tenant_id 
      FROM user_roles 
      WHERE user_id = auth.uid()
    )
  );

-- Exemplo: Policy de INSERT em courses
CREATE POLICY "creator_can_insert"
  ON courses
  FOR INSERT
  WITH CHECK (
    tenant_id IN (
      SELECT tenant_id 
      FROM user_roles 
      WHERE user_id = auth.uid()
        AND role IN ('tenant_admin', 'collaborator')
    )
  );
```

### Funções de Segurança

```sql
-- Obter tenant_id do usuário atual
CREATE FUNCTION get_current_tenant_id()
RETURNS UUID
SECURITY DEFINER
AS $$
  SELECT tenant_id 
  FROM user_roles 
  WHERE user_id = auth.uid() 
  LIMIT 1;
$$;

-- Verificar se usuário tem role específica
CREATE FUNCTION has_role(required_role TEXT)
RETURNS BOOLEAN
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM user_roles 
    WHERE user_id = auth.uid() 
      AND role = required_role
  );
$$;
```

---

## Sistema de Storage

### Buckets do Supabase Storage

```
storage/
├── course-covers/          # Capas de cursos
├── course-videos/          # Vídeos de aulas
├── course-materials/       # Materiais de apoio (PDFs, etc)
├── user-avatars/           # Fotos de perfil
├── tenant-logos/           # Logos dos tenants
├── product-images/         # Imagens de produtos
├── event-banners/          # Banners de eventos
└── branding-assets/        # Assets de branding customizado
```

### Políticas de Storage

```sql
-- Exemplo: Usuários podem fazer upload de avatares
CREATE POLICY "Users can upload own avatar"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'user-avatars' 
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Exemplo: Criadores podem fazer upload de vídeos
CREATE POLICY "Creators can upload course videos"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'course-videos'
    AND has_role('collaborator')
  );
```

### Upload Resumível (TUS Protocol)

Para arquivos grandes (vídeos):

```typescript
import * as tus from 'tus-js-client';

const upload = new tus.Upload(file, {
  endpoint: `${SUPABASE_URL}/storage/v1/upload/resumable`,
  headers: {
    authorization: `Bearer ${session.access_token}`,
  },
  uploadDataDuringCreation: true,
  onProgress: (bytesUploaded, bytesTotal) => {
    const percentage = (bytesUploaded / bytesTotal * 100).toFixed(2);
    console.log(`Upload: ${percentage}%`);
  },
  onSuccess: () => {
    console.log('Upload completo!');
  },
});

upload.start();
```

---

## Sistema de Realtime

### Subscriptions Implementadas

#### 1. Branding Updates

```typescript
// Hook: usePublicTenantBranding
supabase
  .channel('public:tenants')
  .on('postgres_changes', 
    { 
      event: 'UPDATE', 
      schema: 'public', 
      table: 'tenants' 
    },
    (payload) => {
      // Refetch branding data
      queryClient.invalidateQueries(['tenant-branding']);
    }
  )
  .subscribe();
```

#### 2. Course Progress (Futuro)

```typescript
// Sincronizar progresso entre dispositivos
supabase
  .channel(`user:${userId}:progress`)
  .on('postgres_changes',
    {
      event: '*',
      schema: 'public',
      table: 'lesson_progress',
      filter: `user_id=eq.${userId}`
    },
    (payload) => {
      // Update local progress state
    }
  )
  .subscribe();
```

---

## PWA Architecture

### Service Worker Lifecycle

```
1. Install
   ├─ Cache static assets
   └─ Cache app shell

2. Activate
   ├─ Clean old caches
   └─ Claim clients

3. Fetch
   ├─ Network First (API calls)
   ├─ Stale While Revalidate (images)
   └─ Cache First (static assets)

4. Update
   ├─ Detect new version
   ├─ Show update prompt
   └─ Reload on user consent
```

### Offline Strategy

**Cached Resources**:
- App shell (HTML, CSS, JS)
- Static assets (images, fonts, icons)
- API responses (5 min TTL)

**Offline Behavior**:
- Navegação funciona (SPA routing)
- Conteúdo em cache é exibido
- Novas requisições falham gracefully
- Banner "Você está offline" exibido

---

## Padrões de Comunicação

### Frontend ↔ Supabase

**Protocolo**: HTTPS (REST) + WebSocket (Realtime)

**Autenticação**: Bearer token no header

```typescript
// Exemplo de query
const { data, error } = await supabase
  .from('courses')
  .select('*, creator:profiles(name, avatar_url)')
  .eq('status', 'published')
  .order('created_at', { ascending: false });
```

**Vantagens**:
- Type-safe (TypeScript gerado automaticamente)
- RLS aplicado automaticamente
- Queries otimizadas (joins, filters)
- Realtime out-of-the-box

---

## Escalabilidade

### Estratégias de Escala

#### Frontend

- **CDN**: Assets servidos via CDN global (Lovable)
- **Code Splitting**: Reduz bundle inicial
- **Lazy Loading**: Componentes carregados sob demanda
- **Memoization**: React.memo, useMemo, useCallback

#### Backend (Supabase)

- **Connection Pooling**: Gerenciamento eficiente de conexões
- **Read Replicas**: Distribuir leitura entre réplicas (planos superiores)
- **Indexes**: Otimização de queries frequentes
- **Partitioning**: Particionar tabelas grandes por tenant_id (futuro)

### Limites Atuais

| Recurso | Limite | Plano |
|---------|--------|-------|
| Requisições/segundo | 100 | Free |
| Storage | 1GB | Free |
| Bandwidth | 2GB | Free |
| Realtime connections | 100 | Free |
| Database size | 500MB | Free |

**Nota**: Limites aumentam significativamente nos planos pagos do Supabase.

---

## Monitoramento e Observabilidade

### Logs

**Frontend**:
- Console logs estruturados (development)
- Error boundaries para capturar crashes
- Sentry (planejado) para tracking de erros

**Backend (Supabase)**:
- Logs de queries (Dashboard Supabase)
- Logs de autenticação
- Logs de Storage
- Logs de Edge Functions

### Métricas

**Disponíveis no Supabase Dashboard**:
- Número de requisições
- Latência de queries
- Taxa de erro
- Uso de storage
- Conexões ativas

---

## Disaster Recovery

### Backup

**Banco de Dados**:
- Backups automáticos diários (Supabase)
- Point-in-time recovery (planos superiores)
- Retenção: 7 dias (free), 30 dias (pro)

**Storage**:
- Replicação automática
- Versionamento de arquivos (opcional)

### Estratégia de Recuperação

1. **Perda de dados**: Restore do último backup
2. **Corrupção de dados**: Rollback via migrations
3. **Falha do Supabase**: Failover automático (infraestrutura AWS)

---

## Diagramas de Arquitetura

### Diagrama de Contexto (C4 Model - Level 1)

```
┌──────────────┐
│   Usuário    │
│  (Browser)   │
└──────┬───────┘
       │
       │ HTTPS
       ▼
┌─────────────────────────────┐
│    NetBeleza Frontend       │
│    (React SPA - PWA)        │
└──────┬──────────────────────┘
       │
       │ REST/WebSocket
       ▼
┌─────────────────────────────┐
│    Supabase Platform        │
│  (BaaS - PostgreSQL)        │
└─────────────────────────────┘
```

### Diagrama de Containers (C4 Model - Level 2)

```
┌────────────────────────────────────────────────────────┐
│                  NetBeleza Frontend                     │
│                                                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐             │
│  │  React   │  │  Router  │  │  State   │             │
│  │   App    │→ │  (SPA)   │→ │  (Query) │             │
│  └──────────┘  └──────────┘  └──────────┘             │
│                                                          │
│  ┌──────────────────────────────────────────────────┐  │
│  │           Service Worker (PWA)                    │  │
│  └──────────────────────────────────────────────────┘  │
└────────────────────────┬───────────────────────────────┘
                         │
                         │ HTTPS (Port 443)
                         ▼
┌────────────────────────────────────────────────────────┐
│                  Supabase Platform                      │
│                                                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐             │
│  │   Auth   │  │ PostgREST│  │ Realtime │             │
│  │ (GoTrue) │  │   API    │  │   (WS)   │             │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘             │
│       │             │              │                    │
│       └─────────────┼──────────────┘                    │
│                     ▼                                    │
│  ┌─────────────────────────────────────────────────┐   │
│  │         PostgreSQL Database (14.1)              │   │
│  │              + Row Level Security               │   │
│  └─────────────────────────────────────────────────┘   │
│                                                          │
│  ┌─────────────────────────────────────────────────┐   │
│  │         Storage (S3-compatible)                 │   │
│  └─────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────┘
```

---

## Decisões Arquiteturais (ADRs)

### ADR-001: Escolha do Supabase como BaaS

**Decisão**: Usar Supabase em vez de backend customizado

**Razões**:
- Reduz tempo de desenvolvimento
- RLS nativo para multi-tenancy
- Realtime out-of-the-box
- Storage integrado
- Autenticação pronta
- Custo-benefício

**Trade-offs**:
- Vendor lock-in
- Menos controle sobre infraestrutura
- Limitações do plano free

---

### ADR-002: Client-Side Rendering (CSR)

**Decisão**: SPA com React em vez de SSR (Next.js)

**Razões**:
- Interatividade rica (dashboard, player)
- Menor complexidade de deploy
- PWA funciona melhor com CSR
- Não há necessidade crítica de SEO (app é privado)

**Trade-offs**:
- SEO limitado (apenas landing page)
- First load mais lento
- Requer JavaScript habilitado

---

### ADR-003: Multi-Tenant Shared Database

**Decisão**: Shared database com RLS em vez de database por tenant

**Razões**:
- Custo muito menor
- Manutenção simplificada (uma migration para todos)
- Backup centralizado
- RLS garante isolamento

**Trade-offs**:
- Risco de vazamento de dados (mitigado por RLS)
- Queries podem ser mais lentas (filtro por tenant_id)
- Migração para database separado é complexa

---

### ADR-004: TanStack Query para State Management

**Decisão**: TanStack Query em vez de Redux/Zustand

**Razões**:
- Especializado em dados assíncronos
- Cache inteligente
- Sincronização automática
- Menos boilerplate

**Trade-offs**:
- Curva de aprendizado
- Não ideal para estado UI complexo (mas Context API resolve)

---

### ADR-005: Shadcn UI em vez de Material-UI

**Decisão**: Shadcn UI + Radix UI + Tailwind

**Razões**:
- Componentes copiados para o projeto (ownership total)
- Customização ilimitada
- Bundle menor (tree-shaking)
- Design moderno e flexível

**Trade-offs**:
- Menos componentes prontos
- Precisa implementar variantes customizadas
- Documentação menos extensa

---

## Performance Budget

### Métricas Alvo

| Métrica | Alvo | Atual |
|---------|------|-------|
| Bundle Size (gzipped) | < 300KB | ~250KB |
| First Contentful Paint | < 1.5s | ~1.2s |
| Time to Interactive | < 3s | ~2.5s |
| Lighthouse Performance | > 90 | 92 |
| Lighthouse Accessibility | > 95 | 98 |

### Otimizações Aplicadas

1. **Code Splitting**: Cada rota é um chunk separado
2. **Tree Shaking**: Imports otimizados
3. **Image Optimization**: Lazy loading + WebP
4. **Font Loading**: Font-display: swap
5. **Critical CSS**: Inlined no HTML
6. **Preconnect**: DNS prefetch para Supabase

---

## Estratégia de Versionamento

### Semantic Versioning

```
MAJOR.MINOR.PATCH

1.0.0 → 1.0.1 (bug fix)
1.0.1 → 1.1.0 (new feature)
1.1.0 → 2.0.0 (breaking change)
```

### Branches

- `main` - Produção (protegida)
- `develop` - Desenvolvimento
- `feature/*` - Features individuais
- `hotfix/*` - Correções urgentes

### Migrations

**Banco de Dados**:
- Migrations versionadas em `supabase/migrations/`
- Nomenclatura: `YYYYMMDDHHMMSS_description.sql`
- Aplicadas sequencialmente
- Rollback manual quando necessário

---

## Dependências Críticas

### Frontend

```json
{
  "react": "^18.3.1",
  "react-router-dom": "^6.30.1",
  "@supabase/supabase-js": "^2.95.1",
  "@tanstack/react-query": "^5.83.0",
  "tailwindcss": "^3.4.17"
}
```

### Backend (Supabase)

- PostgreSQL 14.1
- PostgREST
- GoTrue (Auth)
- Realtime Server

**Nota**: Supabase gerencia todas as dependências backend.

---

## Roadmap Técnico

### Q2 2026

- [ ] Implementar sistema de notificações push
- [ ] Adicionar testes E2E (Playwright)
- [ ] Melhorar performance de queries (indexes)
- [ ] Implementar cache de CDN para vídeos

### Q3 2026

- [ ] Migrar para Supabase plano Pro
- [ ] Implementar Edge Functions para processamento de vídeo
- [ ] Adicionar suporte a legendas automáticas (IA)
- [ ] Implementar sistema de recomendação

### Q4 2026

- [ ] App mobile nativo (React Native)
- [ ] Integração com gateways de pagamento
- [ ] Sistema de afiliados
- [ ] API pública documentada (Swagger)

---

**Última Atualização**: 15 de Março de 2026
