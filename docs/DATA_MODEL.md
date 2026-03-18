# Modelo de Dados - NetBeleza

## Visão Geral

O banco de dados PostgreSQL é estruturado para suportar arquitetura multi-tenant com isolamento completo via Row Level Security (RLS).

---

## Diagrama Entidade-Relacionamento (Simplificado)

```
┌─────────────┐
│   tenants   │
└──────┬──────┘
       │
       ├─────────────────────────────────────────────────┐
       │                                                  │
       ▼                                                  ▼
┌─────────────┐                                   ┌─────────────┐
│    users    │◄──────────────────────────────────│ user_roles  │
│ (auth.users)│                                   └─────────────┘
└──────┬──────┘
       │
       ├──────────┬──────────┬──────────┬──────────┐
       │          │          │          │          │
       ▼          ▼          ▼          ▼          ▼
┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐
│ profiles │ │enrollments│ │ lesson_  │ │mentorship│ │ product_ │
│          │ │          │ │ progress │ │ purchases│ │ orders   │
└──────────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘
                  │            │            │            │
                  ▼            ▼            ▼            ▼
            ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐
            │ courses  │ │ lessons  │ │mentorships│ │ products │
            └────┬─────┘ └──────────┘ └──────────┘ └──────────┘
                 │
                 ▼
            ┌──────────┐
            │  course_ │
            │  modules │
            └────┬─────┘
                 │
                 ▼
            ┌──────────┐
            │ lessons  │
            └──────────┘
```

---

## Tabelas Principais

### 1. tenants

**Descrição**: Empresas clientes da plataforma

```sql
CREATE TABLE tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  logo_url TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  plan TEXT NOT NULL DEFAULT 'free',
  
  -- Branding
  primary_color TEXT,
  secondary_color TEXT,
  accent_color TEXT,
  branding JSONB DEFAULT '{}',
  
  -- Settings
  features JSONB DEFAULT '{}',
  settings JSONB DEFAULT '{}',
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  owner_id UUID REFERENCES auth.users(id)
);
```

**Campos JSONB**:

```typescript
// branding
{
  hero_slides: Array<{
    id: string;
    image_url: string;
    title: string;
    subtitle: string;
    cta_text: string;
    cta_link: string;
    visible: boolean;
  }>,
  sections: Array<{
    id: string;
    title: string;
    emoji: string;
    visible: boolean;
    custom_cards: Array<{
      id: string;
      title: string;
      description: string;
      image_url: string;
      link: string;
      visible: boolean;
    }>;
  }>,
  fonts: {
    heading: string;
    body: string;
  }
}

// features
{
  streaming: boolean;
  community: boolean;
  marketplace: boolean;
  live_events: boolean;
  certifications: boolean;
  custom_domain: boolean;
  white_label: boolean;
  analytics_advanced: boolean;
  api_access: boolean;
}

// settings
{
  default_language: string;
  timezone: string;
  currency: string;
  commission_rate: number;
  payout_threshold: number;
  auto_approve_content: boolean;
  require_email_verification: boolean;
}
```

**Índices**:
```sql
CREATE INDEX idx_tenants_slug ON tenants(slug);
CREATE INDEX idx_tenants_status ON tenants(status);
```

---

### 2. user_roles

**Descrição**: Roles dos usuários (RBAC)

```sql
CREATE TABLE user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(user_id, role, tenant_id)
);
```

**Roles Possíveis**:
- `super_admin` (global, tenant_id = NULL)
- `developer_admin` (global, tenant_id = NULL)
- `tenant_admin` (tenant_id específico)
- `collaborator` (tenant_id específico)
- `company` (tenant_id específico)
- `subscriber` (tenant_id específico)

**Índices**:
```sql
CREATE INDEX idx_user_roles_user_id ON user_roles(user_id);
CREATE INDEX idx_user_roles_tenant_id ON user_roles(tenant_id);
CREATE INDEX idx_user_roles_role ON user_roles(role);
```

**RLS**:
```sql
-- Usuários podem ver apenas suas próprias roles
CREATE POLICY "Users can view own roles"
  ON user_roles FOR SELECT
  USING (user_id = auth.uid());

-- Apenas admins podem gerenciar roles
CREATE POLICY "Admins can manage roles"
  ON user_roles FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM user_roles ur
      WHERE ur.user_id = auth.uid()
        AND ur.role IN ('super_admin', 'tenant_admin')
    )
  );
```

---

### 3. profiles

**Descrição**: Perfis estendidos dos usuários

```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  phone TEXT,
  birth_date DATE,
  
  -- Endereço
  address_street TEXT,
  address_number TEXT,
  address_complement TEXT,
  address_neighborhood TEXT,
  address_city TEXT,
  address_state TEXT,
  address_zip TEXT,
  
  -- Profissional
  professional_category TEXT,
  years_experience INTEGER,
  specialties TEXT[],
  
  -- Social
  instagram_url TEXT,
  facebook_url TEXT,
  youtube_url TEXT,
  website_url TEXT,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

**RLS**:
```sql
-- Todos podem ver perfis públicos
CREATE POLICY "Public profiles are viewable"
  ON profiles FOR SELECT
  USING (true);

-- Usuários podem editar apenas seu próprio perfil
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (id = auth.uid());
```

---

### 4. courses

**Descrição**: Cursos da plataforma

```sql
CREATE TABLE courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  creator_id UUID NOT NULL REFERENCES auth.users(id),
  
  -- Conteúdo
  title TEXT NOT NULL,
  description TEXT,
  cover_url TEXT,
  preview_url TEXT,
  category TEXT NOT NULL,
  level TEXT DEFAULT 'beginner',
  
  -- Metadata
  status TEXT DEFAULT 'draft',
  is_featured BOOLEAN DEFAULT false,
  price DECIMAL(10,2),
  total_duration_seconds INTEGER DEFAULT 0,
  module_count INTEGER DEFAULT 0,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  published_at TIMESTAMPTZ
);
```

**Status Possíveis**:
- `draft` - Rascunho
- `pending_approval` - Aguardando aprovação
- `published` - Publicado
- `archived` - Arquivado

**Categorias**: Ver lista completa em BUSINESS_SPECS.md

**Índices**:
```sql
CREATE INDEX idx_courses_tenant_id ON courses(tenant_id);
CREATE INDEX idx_courses_creator_id ON courses(creator_id);
CREATE INDEX idx_courses_status ON courses(status);
CREATE INDEX idx_courses_category ON courses(category);
CREATE INDEX idx_courses_featured ON courses(is_featured) WHERE is_featured = true;
```

**RLS**:
```sql
-- Usuários veem apenas cursos do seu tenant
CREATE POLICY "tenant_isolation"
  ON courses FOR SELECT
  USING (
    tenant_id IN (
      SELECT tenant_id FROM user_roles WHERE user_id = auth.uid()
    )
  );

-- Criadores podem criar cursos
CREATE POLICY "creators_can_insert"
  ON courses FOR INSERT
  WITH CHECK (
    creator_id = auth.uid()
    AND tenant_id IN (
      SELECT tenant_id FROM user_roles 
      WHERE user_id = auth.uid() 
        AND role IN ('tenant_admin', 'collaborator')
    )
  );
```

---

### 5. course_modules

**Descrição**: Módulos de um curso

```sql
CREATE TABLE course_modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  cover_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Índices**:
```sql
CREATE INDEX idx_course_modules_course_id ON course_modules(course_id);
CREATE INDEX idx_course_modules_sort_order ON course_modules(sort_order);
```

---

### 6. lessons

**Descrição**: Aulas de um módulo

```sql
CREATE TABLE lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id UUID NOT NULL REFERENCES course_modules(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  video_url TEXT,
  duration_seconds INTEGER,
  sort_order INTEGER NOT NULL DEFAULT 0,
  
  -- Materiais
  materials JSONB DEFAULT '[]',
  
  -- Metadata
  status TEXT DEFAULT 'draft',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Campos JSONB**:

```typescript
// materials
[
  {
    id: string;
    title: string;
    type: 'pdf' | 'link' | 'document';
    url: string;
  }
]
```

**Índices**:
```sql
CREATE INDEX idx_lessons_module_id ON lessons(module_id);
CREATE INDEX idx_lessons_sort_order ON lessons(sort_order);
```

---

### 7. enrollments

**Descrição**: Matrículas de usuários em cursos

```sql
CREATE TABLE enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  
  -- Progresso
  progress_percentage DECIMAL(5,2) DEFAULT 0,
  completed_at TIMESTAMPTZ,
  last_accessed_at TIMESTAMPTZ,
  
  -- Metadata
  enrolled_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(user_id, course_id)
);
```

**Índices**:
```sql
CREATE INDEX idx_enrollments_user_id ON enrollments(user_id);
CREATE INDEX idx_enrollments_course_id ON enrollments(course_id);
CREATE INDEX idx_enrollments_tenant_id ON enrollments(tenant_id);
```

**RLS**:
```sql
-- Usuários veem apenas suas próprias matrículas
CREATE POLICY "users_own_enrollments"
  ON enrollments FOR SELECT
  USING (user_id = auth.uid());
```

---

### 8. lesson_progress

**Descrição**: Progresso do usuário em cada aula

```sql
CREATE TABLE lesson_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  
  -- Progresso
  watched_seconds INTEGER DEFAULT 0,
  completed BOOLEAN DEFAULT false,
  last_position_seconds INTEGER DEFAULT 0,
  
  -- Timestamps
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  last_watched_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(user_id, lesson_id)
);
```

**Índices**:
```sql
CREATE INDEX idx_lesson_progress_user_id ON lesson_progress(user_id);
CREATE INDEX idx_lesson_progress_lesson_id ON lesson_progress(lesson_id);
```

---

### 9. course_ratings

**Descrição**: Avaliações de cursos

```sql
CREATE TABLE course_ratings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  
  -- Avaliação
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(user_id, course_id)
);
```

**Índices**:
```sql
CREATE INDEX idx_course_ratings_course_id ON course_ratings(course_id);
CREATE INDEX idx_course_ratings_rating ON course_ratings(rating);
```

---

### 10. mentorships

**Descrição**: Mentorias oferecidas

```sql
CREATE TABLE mentorships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  mentor_id UUID NOT NULL REFERENCES auth.users(id),
  
  -- Conteúdo
  title TEXT NOT NULL,
  description TEXT,
  category TEXT,
  
  -- Precificação
  price_per_session DECIMAL(10,2) NOT NULL,
  duration_minutes INTEGER DEFAULT 60,
  
  -- Disponibilidade
  availability JSONB DEFAULT '{}',
  
  -- Metadata
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Campos JSONB**:

```typescript
// availability
{
  monday: Array<{ start: string; end: string }>,
  tuesday: Array<{ start: string; end: string }>,
  // ... outros dias da semana
}
```

---

### 11. mentorship_purchases

**Descrição**: Compras de sessões de mentoria

```sql
CREATE TABLE mentorship_purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  mentorship_id UUID NOT NULL REFERENCES mentorships(id) ON DELETE CASCADE,
  
  -- Sessão
  scheduled_at TIMESTAMPTZ NOT NULL,
  duration_minutes INTEGER NOT NULL,
  meeting_url TEXT,
  
  -- Pagamento
  amount_paid DECIMAL(10,2) NOT NULL,
  payment_status TEXT DEFAULT 'pending',
  
  -- Status
  status TEXT DEFAULT 'scheduled',
  completed_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Status Possíveis**:
- `scheduled` - Agendada
- `completed` - Concluída
- `cancelled` - Cancelada
- `no_show` - Aluno não compareceu

---

### 12. products

**Descrição**: Produtos do marketplace

```sql
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  company_id UUID REFERENCES company_profiles(id),
  
  -- Conteúdo
  name TEXT NOT NULL,
  description TEXT,
  images JSONB DEFAULT '[]',
  category TEXT,
  
  -- Precificação
  price DECIMAL(10,2) NOT NULL,
  stock_quantity INTEGER,
  
  -- Metadata
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Campos JSONB**:

```typescript
// images
[
  {
    url: string;
    alt: string;
    order: number;
  }
]
```

---

### 13. events

**Descrição**: Eventos e lives

```sql
CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  creator_id UUID NOT NULL REFERENCES auth.users(id),
  
  -- Conteúdo
  title TEXT NOT NULL,
  description TEXT,
  banner_url TEXT,
  category TEXT,
  
  -- Agendamento
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ,
  timezone TEXT DEFAULT 'America/Sao_Paulo',
  
  -- Transmissão
  stream_url TEXT,
  recording_url TEXT,
  
  -- Configurações
  max_participants INTEGER,
  is_free BOOLEAN DEFAULT true,
  price DECIMAL(10,2),
  
  -- Metadata
  status TEXT DEFAULT 'scheduled',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Status Possíveis**:
- `scheduled` - Agendado
- `live` - Ao vivo
- `ended` - Finalizado
- `cancelled` - Cancelado

---

### 14. company_profiles

**Descrição**: Perfis de empresas parceiras

```sql
CREATE TABLE company_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  
  -- Dados da empresa
  company_name TEXT NOT NULL,
  trade_name TEXT,
  cnpj TEXT,
  logo_url TEXT,
  
  -- Responsável
  responsible_name TEXT NOT NULL,
  responsible_phone TEXT,
  commercial_phone TEXT,
  
  -- Endereço
  address_street TEXT,
  address_number TEXT,
  address_complement TEXT,
  address_neighborhood TEXT,
  address_city TEXT,
  address_state TEXT,
  address_zip TEXT,
  
  -- Metadata
  segment TEXT,
  website_url TEXT,
  is_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

### 15. course_views

**Descrição**: Tracking de visualizações de cursos

```sql
CREATE TABLE course_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  duration_seconds INTEGER,
  viewed_at TIMESTAMPTZ DEFAULT NOW()
);
```

**Uso**: Analytics e métricas de engajamento

---

## Views Materializadas

### course_avg_ratings

**Descrição**: Média de avaliações por curso (pré-calculada)

```sql
CREATE MATERIALIZED VIEW course_avg_ratings AS
SELECT 
  course_id,
  AVG(rating) as avg_rating,
  COUNT(*) as total_ratings
FROM course_ratings
GROUP BY course_id;

-- Refresh periódico (via cron job)
REFRESH MATERIALIZED VIEW course_avg_ratings;
```

---

### top_courses

**Descrição**: Cursos mais populares (pré-calculada)

```sql
CREATE MATERIALIZED VIEW top_courses AS
SELECT 
  c.*,
  COUNT(DISTINCT e.user_id) as enrollment_count,
  AVG(cr.rating) as avg_rating
FROM courses c
LEFT JOIN enrollments e ON e.course_id = c.id
LEFT JOIN course_ratings cr ON cr.course_id = c.id
WHERE c.status = 'published'
GROUP BY c.id
ORDER BY enrollment_count DESC, avg_rating DESC
LIMIT 100;
```

---

## Funções (RPC)

### get_user_roles

**Descrição**: Obter roles de um usuário (SECURITY DEFINER)

```sql
CREATE FUNCTION get_user_roles(_user_id UUID)
RETURNS TABLE(role TEXT, tenant_id UUID)
SECURITY DEFINER
SET search_path = public
LANGUAGE sql
AS $$
  SELECT role, tenant_id
  FROM user_roles
  WHERE user_id = _user_id;
$$;
```

**Uso**: Fallback quando query direta falha (race conditions)

---

### calculate_course_progress

**Descrição**: Calcular progresso de um usuário em um curso

```sql
CREATE FUNCTION calculate_course_progress(
  _user_id UUID,
  _course_id UUID
)
RETURNS DECIMAL(5,2)
LANGUAGE plpgsql
AS $$
DECLARE
  total_lessons INTEGER;
  completed_lessons INTEGER;
BEGIN
  -- Contar total de aulas
  SELECT COUNT(*) INTO total_lessons
  FROM lessons l
  JOIN course_modules cm ON cm.id = l.module_id
  WHERE cm.course_id = _course_id;
  
  -- Contar aulas completadas
  SELECT COUNT(*) INTO completed_lessons
  FROM lesson_progress lp
  JOIN lessons l ON l.id = lp.lesson_id
  JOIN course_modules cm ON cm.id = l.module_id
  WHERE cm.course_id = _course_id
    AND lp.user_id = _user_id
    AND lp.completed = true;
  
  -- Calcular porcentagem
  IF total_lessons = 0 THEN
    RETURN 0;
  END IF;
  
  RETURN (completed_lessons::DECIMAL / total_lessons * 100);
END;
$$;
```

---

## Triggers

### update_updated_at

**Descrição**: Atualizar campo `updated_at` automaticamente

```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Aplicar em todas as tabelas relevantes
CREATE TRIGGER update_courses_updated_at
  BEFORE UPDATE ON courses
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tenants_updated_at
  BEFORE UPDATE ON tenants
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ... etc
```

---

### update_course_stats

**Descrição**: Atualizar estatísticas do curso quando módulos/aulas mudam

```sql
CREATE OR REPLACE FUNCTION update_course_stats()
RETURNS TRIGGER AS $$
BEGIN
  -- Atualizar total_duration_seconds e module_count
  UPDATE courses
  SET 
    total_duration_seconds = (
      SELECT COALESCE(SUM(l.duration_seconds), 0)
      FROM lessons l
      JOIN course_modules cm ON cm.id = l.module_id
      WHERE cm.course_id = NEW.course_id
    ),
    module_count = (
      SELECT COUNT(*)
      FROM course_modules
      WHERE course_id = NEW.course_id
    )
  WHERE id = NEW.course_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_course_stats_on_lesson_change
  AFTER INSERT OR UPDATE OR DELETE ON lessons
  FOR EACH ROW
  EXECUTE FUNCTION update_course_stats();
```

---

## Estratégias de Indexação

### Índices Compostos

```sql
-- Busca de cursos por tenant e status
CREATE INDEX idx_courses_tenant_status 
  ON courses(tenant_id, status);

-- Busca de progresso por usuário e curso
CREATE INDEX idx_lesson_progress_user_lesson 
  ON lesson_progress(user_id, lesson_id);

-- Busca de roles por usuário e tenant
CREATE INDEX idx_user_roles_user_tenant 
  ON user_roles(user_id, tenant_id);
```

### Índices Parciais

```sql
-- Apenas cursos publicados (queries mais rápidas)
CREATE INDEX idx_courses_published 
  ON courses(tenant_id, created_at) 
  WHERE status = 'published';

-- Apenas usuários ativos
CREATE INDEX idx_active_users 
  ON profiles(created_at) 
  WHERE deleted_at IS NULL;
```

### Índices de Texto Completo

```sql
-- Busca full-text em cursos
CREATE INDEX idx_courses_search 
  ON courses 
  USING gin(to_tsvector('portuguese', title || ' ' || COALESCE(description, '')));

-- Query de busca
SELECT * FROM courses
WHERE to_tsvector('portuguese', title || ' ' || description) 
      @@ plainto_tsquery('portuguese', 'coloração cabelo');
```

---

## Constraints e Validações

### Check Constraints

```sql
-- Rating entre 1 e 5
ALTER TABLE course_ratings
  ADD CONSTRAINT rating_range 
  CHECK (rating >= 1 AND rating <= 5);

-- Progresso entre 0 e 100
ALTER TABLE enrollments
  ADD CONSTRAINT progress_range 
  CHECK (progress_percentage >= 0 AND progress_percentage <= 100);

-- Preço não negativo
ALTER TABLE courses
  ADD CONSTRAINT price_non_negative 
  CHECK (price IS NULL OR price >= 0);

-- Duração positiva
ALTER TABLE lessons
  ADD CONSTRAINT duration_positive 
  CHECK (duration_seconds > 0);
```

### Foreign Key Cascades

```sql
-- Deletar curso deleta módulos e aulas em cascata
courses ─[ON DELETE CASCADE]→ course_modules ─[ON DELETE CASCADE]→ lessons

-- Deletar tenant deleta todos os dados relacionados
tenants ─[ON DELETE CASCADE]→ courses, mentorships, products, events

-- Deletar usuário deleta perfil e progresso
auth.users ─[ON DELETE CASCADE]→ profiles, enrollments, lesson_progress
```

---

## Queries Comuns Otimizadas

### 1. Listar Cursos com Criador e Avaliação

```sql
SELECT 
  c.*,
  p.full_name as creator_name,
  p.avatar_url as creator_avatar,
  COALESCE(cr.avg_rating, 0) as avg_rating,
  COALESCE(cr.total_ratings, 0) as total_ratings
FROM courses c
JOIN profiles p ON p.id = c.creator_id
LEFT JOIN course_avg_ratings cr ON cr.course_id = c.id
WHERE c.tenant_id = $1
  AND c.status = 'published'
ORDER BY c.created_at DESC;
```

---

### 2. Obter Progresso do Usuário em um Curso

```sql
SELECT 
  l.id,
  l.title,
  l.duration_seconds,
  COALESCE(lp.completed, false) as completed,
  COALESCE(lp.watched_seconds, 0) as watched_seconds,
  COALESCE(lp.last_position_seconds, 0) as last_position
FROM lessons l
JOIN course_modules cm ON cm.id = l.module_id
LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id 
  AND lp.user_id = $1
WHERE cm.course_id = $2
ORDER BY cm.sort_order, l.sort_order;
```

---

### 3. Dashboard de Analytics (Tenant Admin)

```sql
-- Total de usuários ativos
SELECT COUNT(DISTINCT ur.user_id) as active_users
FROM user_roles ur
WHERE ur.tenant_id = $1
  AND ur.role = 'subscriber';

-- Cursos mais assistidos (último mês)
SELECT 
  c.id,
  c.title,
  COUNT(DISTINCT cv.user_id) as unique_viewers,
  SUM(cv.duration_seconds) as total_watch_time
FROM courses c
JOIN course_views cv ON cv.course_id = c.id
WHERE c.tenant_id = $1
  AND cv.viewed_at >= NOW() - INTERVAL '30 days'
GROUP BY c.id, c.title
ORDER BY unique_viewers DESC
LIMIT 10;

-- Taxa de conclusão
SELECT 
  COUNT(*) FILTER (WHERE completed_at IS NOT NULL)::DECIMAL / 
  NULLIF(COUNT(*), 0) * 100 as completion_rate
FROM enrollments
WHERE tenant_id = $1;
```

---

## Migrações

### Estrutura de Migrations

**Localização**: `supabase/migrations/`

**Nomenclatura**: `YYYYMMDDHHMMSS_description.sql`

**Exemplo**:
```
20260215032435_create_courses_table.sql
20260215032542_add_rls_policies_courses.sql
20260301173344_add_custom_cards_to_branding.sql
```

### Processo de Migração

1. Criar arquivo SQL em `supabase/migrations/`
2. Aplicar via Supabase CLI:
   ```bash
   supabase db push
   ```
3. Verificar aplicação no dashboard
4. Gerar tipos TypeScript:
   ```bash
   supabase gen types typescript --local > src/integrations/supabase/types.ts
   ```

### Exemplo de Migration

```sql
-- 20260315000000_add_lesson_questions.sql

-- Criar tabela de perguntas
CREATE TABLE lesson_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lesson_id UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  answer TEXT,
  answered_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Adicionar índices
CREATE INDEX idx_lesson_questions_lesson_id 
  ON lesson_questions(lesson_id);

CREATE INDEX idx_lesson_questions_user_id 
  ON lesson_questions(user_id);

-- Adicionar RLS
ALTER TABLE lesson_questions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view questions from their tenant courses"
  ON lesson_questions FOR SELECT
  USING (
    lesson_id IN (
      SELECT l.id FROM lessons l
      JOIN course_modules cm ON cm.id = l.module_id
      JOIN courses c ON c.id = cm.course_id
      WHERE c.tenant_id IN (
        SELECT tenant_id FROM user_roles WHERE user_id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can create questions"
  ON lesson_questions FOR INSERT
  WITH CHECK (user_id = auth.uid());
```

---

## Otimizações de Performance

### 1. Particionamento (Futuro)

Para tabelas muito grandes, particionar por tenant_id:

```sql
-- Particionar course_views por tenant_id
CREATE TABLE course_views_partitioned (
  LIKE course_views INCLUDING ALL
) PARTITION BY HASH (tenant_id);

-- Criar partições
CREATE TABLE course_views_p0 PARTITION OF course_views_partitioned
  FOR VALUES WITH (MODULUS 4, REMAINDER 0);

CREATE TABLE course_views_p1 PARTITION OF course_views_partitioned
  FOR VALUES WITH (MODULUS 4, REMAINDER 1);
-- ... etc
```

---

### 2. Caching com Redis (Futuro)

Para queries frequentes e pesadas:

```typescript
// Cache de cursos populares
const cacheKey = `tenant:${tenantId}:top-courses`;
let topCourses = await redis.get(cacheKey);

if (!topCourses) {
  topCourses = await supabase
    .from('top_courses')
    .select('*')
    .eq('tenant_id', tenantId);
  
  await redis.set(cacheKey, topCourses, 'EX', 300); // 5 min
}
```

---

### 3. Connection Pooling

Supabase usa PgBouncer automaticamente:

- **Pool Mode**: Transaction
- **Max Connections**: 15 (free), 200+ (pro)
- **Timeout**: 30s

---

## Backup e Recovery

### Estratégia de Backup

**Automático (Supabase)**:
- Backup diário completo
- Retenção: 7 dias (free), 30 dias (pro)
- Point-in-time recovery (planos superiores)

**Manual**:
```bash
# Dump do banco
pg_dump -h db.xxx.supabase.co -U postgres -d postgres > backup.sql

# Restore
psql -h db.xxx.supabase.co -U postgres -d postgres < backup.sql
```

### Disaster Recovery Plan

1. **Detecção**: Monitoramento detecta problema
2. **Avaliação**: Identificar escopo do problema
3. **Isolamento**: Isolar tenant afetado (se aplicável)
4. **Restore**: Restaurar do último backup válido
5. **Validação**: Verificar integridade dos dados
6. **Comunicação**: Notificar usuários afetados

**RTO** (Recovery Time Objective): < 4 horas  
**RPO** (Recovery Point Objective): < 24 horas

---

## Diagrama de Dados Completo (ERD)

```
┌──────────────┐
│   tenants    │
└───────┬──────┘
        │
        ├─────────────────────────────────────────┐
        │                                         │
        ▼                                         ▼
┌──────────────┐                         ┌──────────────┐
│  user_roles  │◄────────────────────────│ auth.users   │
└───────┬──────┘                         └───────┬──────┘
        │                                        │
        │                                        ├──────────┐
        │                                        │          │
        ▼                                        ▼          ▼
┌──────────────┐                         ┌──────────┐ ┌──────────┐
│   courses    │                         │ profiles │ │company_  │
└───────┬──────┘                         └──────────┘ │ profiles │
        │                                              └──────────┘
        ├──────────┬──────────┬──────────┐
        │          │          │          │
        ▼          ▼          ▼          ▼
┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐
│  course_ │ │enrollment│ │ course_  │ │ course_  │
│  modules │ │    s     │ │  ratings │ │  views   │
└────┬─────┘ └──────────┘ └──────────┘ └──────────┘
     │
     ▼
┌──────────┐
│ lessons  │
└────┬─────┘
     │
     ▼
┌──────────┐
│ lesson_  │
│ progress │
└──────────┘

┌──────────────┐
│ mentorships  │
└───────┬──────┘
        │
        ▼
┌──────────────┐
│ mentorship_  │
│  purchases   │
└──────────────┘

┌──────────────┐
│   products   │
└───────┬──────┘
        │
        ▼
┌──────────────┐
│  product_    │
│   orders     │
└──────────────┘

┌──────────────┐
│    events    │
└───────┬──────┘
        │
        ▼
┌──────────────┐
│    event_    │
│registrations │
└──────────────┘
```

---

**Última Atualização**: 15 de Março de 2026
