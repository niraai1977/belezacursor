# Guia de Desenvolvimento - NetBeleza

## Configuração do Ambiente

### Pré-requisitos

- **Node.js**: >= 18.x
- **npm**: >= 9.x
- **Git**: Qualquer versão recente
- **Editor**: VS Code (recomendado)

### Extensões VS Code Recomendadas

```json
{
  "recommendations": [
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode",
    "bradlc.vscode-tailwindcss",
    "dsznajder.es7-react-js-snippets",
    "formulahendry.auto-rename-tag",
    "christian-kohler.path-intellisense"
  ]
}
```

---

## Setup Inicial

### 1. Clonar Repositório

```bash
git clone <repository-url>
cd netbeleza
```

### 2. Instalar Dependências

```bash
npm install
```

### 3. Configurar Variáveis de Ambiente

Criar arquivo `.env` na raiz:

```env
VITE_SUPABASE_PROJECT_ID=jxfmdjajcqwinnffeuvs
VITE_SUPABASE_URL=https://jxfmdjajcqwinnffeuvs.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<sua_anon_key>
```

**Obter credenciais**:
1. Acessar [Supabase Dashboard](https://app.supabase.com)
2. Selecionar projeto
3. Settings → API
4. Copiar `Project URL` e `anon/public key`

### 4. Iniciar Servidor de Desenvolvimento

```bash
npm run dev
```

Acesse: http://localhost:8080

---

## Estrutura de Pastas Detalhada

```
src/
├── assets/                    # Assets estáticos
│   ├── images/
│   └── fonts/
│
├── components/                # Componentes React
│   ├── auth/                 # Autenticação
│   │   └── RouteGuards.tsx
│   ├── common/               # Compartilhados
│   │   ├── Logo.tsx
│   │   ├── ThemeToggle.tsx
│   │   ├── CourseRow.tsx
│   │   └── ...
│   ├── creator/              # Área de criadores
│   │   ├── CreateCourseModal.tsx
│   │   └── ...
│   ├── tenant/               # Área administrativa
│   │   ├── SectionSlidesEditor.tsx
│   │   └── ...
│   ├── layouts/              # Layouts
│   │   ├── MainLayout.tsx
│   │   ├── SubscriberLayout.tsx
│   │   └── ...
│   └── ui/                   # Componentes base (Shadcn)
│       ├── button.tsx
│       ├── card.tsx
│       └── ... (50+ componentes)
│
├── contexts/                  # React Contexts
│   ├── AuthContext.tsx
│   ├── TenantContext.tsx
│   ├── ThemeContext.tsx
│   └── index.ts
│
├── hooks/                     # Custom Hooks
│   ├── useCourses.ts
│   ├── useEnrollments.ts
│   ├── useTenantBranding.ts
│   └── ...
│
├── integrations/              # Integrações externas
│   ├── supabase/
│   │   ├── client.ts
│   │   └── types.ts
│   └── lovable/
│       └── index.ts
│
├── lib/                       # Utilitários
│   ├── utils.ts
│   ├── i18n.ts
│   └── ...
│
├── pages/                     # Páginas
│   ├── Landing.tsx
│   ├── Auth.tsx
│   ├── Pricing.tsx
│   └── app/
│       ├── Home.tsx
│       ├── CoursePlayer.tsx
│       ├── creator/
│       ├── tenant/
│       └── ...
│
├── test/                      # Testes
│   └── setup.ts
│
├── types/                     # Tipos TypeScript
│   ├── roles.ts
│   └── tenant.ts
│
├── App.tsx                    # Componente raiz
├── main.tsx                   # Entry point
└── index.css                  # Estilos globais
```

---

## Convenções de Código

### Nomenclatura

#### Arquivos

```typescript
// Componentes React
UserMenu.tsx              // PascalCase

// Hooks
useCourses.ts            // camelCase com prefixo 'use'

// Utilitários
formatDuration.ts        // camelCase

// Tipos
types/roles.ts           // camelCase (arquivo)
export type AppRole      // PascalCase (tipo)

// Constantes
const MAX_UPLOAD_SIZE    // UPPER_SNAKE_CASE
```

#### Variáveis e Funções

```typescript
// Variáveis
const userName = 'João';              // camelCase
const MAX_RETRIES = 3;                // UPPER_SNAKE_CASE (constantes)

// Funções
function calculateProgress() {}       // camelCase
const handleSubmit = () => {};        // camelCase

// Componentes
function CourseCard() {}              // PascalCase
const UserMenu = () => {};            // PascalCase

// Tipos e Interfaces
type Course = {};                     // PascalCase
interface UserProfile {}              // PascalCase
```

---

### Estrutura de Componentes

#### Componente Funcional Padrão

```typescript
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useCourses } from '@/hooks/useCourses';

interface CourseListProps {
  tenantId: string;
  onCourseSelect?: (courseId: string) => void;
}

export function CourseList({ tenantId, onCourseSelect }: CourseListProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { courses, loading } = useCourses(tenantId);

  const handleSelect = (id: string) => {
    setSelectedId(id);
    onCourseSelect?.(id);
  };

  if (loading) {
    return <div>Carregando...</div>;
  }

  return (
    <div className="grid grid-cols-3 gap-4">
      {courses.map((course) => (
        <div key={course.id} onClick={() => handleSelect(course.id)}>
          <h3>{course.title}</h3>
        </div>
      ))}
    </div>
  );
}
```

---

### Custom Hooks

#### Padrão de Hook

```typescript
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export function useCourses(tenantId: string) {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['courses', tenantId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('courses')
        .select('*')
        .eq('tenant_id', tenantId)
        .eq('status', 'published')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutos
  });

  return {
    courses: data || [],
    loading: isLoading,
    error,
    refetch,
  };
}
```

---

### Mutations (Escrita de Dados)

```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export function useCreateCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (courseData: CreateCourseInput) => {
      const { data, error } = await supabase
        .from('courses')
        .insert(courseData)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      // Invalidar cache de cursos
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      
      toast.success('Curso criado com sucesso!');
    },
    onError: (error) => {
      console.error('Erro ao criar curso:', error);
      toast.error('Erro ao criar curso');
    },
  });
}

// Uso no componente
function CreateCourseButton() {
  const createCourse = useCreateCourse();

  const handleCreate = () => {
    createCourse.mutate({
      title: 'Novo Curso',
      category: 'coloracao',
      tenant_id: 'xxx',
      creator_id: 'yyy',
    });
  };

  return (
    <Button onClick={handleCreate} disabled={createCourse.isPending}>
      {createCourse.isPending ? 'Criando...' : 'Criar Curso'}
    </Button>
  );
}
```

---

## Trabalhando com Supabase

### Queries Básicas

#### SELECT

```typescript
// Buscar todos os cursos
const { data, error } = await supabase
  .from('courses')
  .select('*');

// Com filtros
const { data, error } = await supabase
  .from('courses')
  .select('*')
  .eq('tenant_id', tenantId)
  .eq('status', 'published')
  .order('created_at', { ascending: false })
  .limit(10);

// Com joins
const { data, error } = await supabase
  .from('courses')
  .select(`
    *,
    creator:profiles(full_name, avatar_url),
    modules:course_modules(id, title)
  `);

// Com contagem
const { data, count, error } = await supabase
  .from('courses')
  .select('*', { count: 'exact' })
  .eq('tenant_id', tenantId);
```

#### INSERT

```typescript
// Inserir um registro
const { data, error } = await supabase
  .from('courses')
  .insert({
    title: 'Técnicas de Coloração',
    category: 'coloracao',
    tenant_id: tenantId,
    creator_id: userId,
  })
  .select()
  .single();

// Inserir múltiplos
const { data, error } = await supabase
  .from('lessons')
  .insert([
    { title: 'Aula 1', module_id: 'xxx' },
    { title: 'Aula 2', module_id: 'xxx' },
  ]);
```

#### UPDATE

```typescript
// Atualizar registro
const { data, error } = await supabase
  .from('courses')
  .update({ status: 'published' })
  .eq('id', courseId)
  .select()
  .single();

// Atualizar múltiplos
const { data, error } = await supabase
  .from('lessons')
  .update({ status: 'published' })
  .in('id', lessonIds);
```

#### DELETE

```typescript
// Deletar registro
const { error } = await supabase
  .from('courses')
  .delete()
  .eq('id', courseId);
```

---

### Realtime Subscriptions

```typescript
import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';

function useCourseUpdates(tenantId: string) {
  const queryClient = useQueryClient();

  useEffect(() => {
    const channel = supabase
      .channel(`tenant:${tenantId}:courses`)
      .on(
        'postgres_changes',
        {
          event: '*', // INSERT, UPDATE, DELETE
          schema: 'public',
          table: 'courses',
          filter: `tenant_id=eq.${tenantId}`,
        },
        (payload) => {
          console.log('Course changed:', payload);
          
          // Invalidar cache para refetch
          queryClient.invalidateQueries({ 
            queryKey: ['courses', tenantId] 
          });
        }
      )
      .subscribe();

    // Cleanup
    return () => {
      supabase.removeChannel(channel);
    };
  }, [tenantId, queryClient]);
}
```

---

### Storage (Upload de Arquivos)

#### Upload Simples

```typescript
import { supabase } from '@/integrations/supabase/client';

async function uploadAvatar(file: File, userId: string) {
  const fileExt = file.name.split('.').pop();
  const fileName = `${userId}.${fileExt}`;
  const filePath = `${userId}/${fileName}`;

  const { data, error } = await supabase.storage
    .from('user-avatars')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: true, // Sobrescrever se existir
    });

  if (error) throw error;

  // Obter URL pública
  const { data: urlData } = supabase.storage
    .from('user-avatars')
    .getPublicUrl(filePath);

  return urlData.publicUrl;
}
```

#### Upload Resumível (Arquivos Grandes)

```typescript
import * as tus from 'tus-js-client';
import { supabase } from '@/integrations/supabase/client';

async function uploadVideo(
  file: File,
  onProgress: (percentage: number) => void
) {
  const session = await supabase.auth.getSession();
  const token = session.data.session?.access_token;

  return new Promise((resolve, reject) => {
    const upload = new tus.Upload(file, {
      endpoint: `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/upload/resumable`,
      retryDelays: [0, 3000, 5000, 10000],
      headers: {
        authorization: `Bearer ${token}`,
        'x-upsert': 'true',
      },
      uploadDataDuringCreation: true,
      removeFingerprintOnSuccess: true,
      metadata: {
        bucketName: 'course-videos',
        objectName: `videos/${file.name}`,
        contentType: file.type,
        cacheControl: '3600',
      },
      chunkSize: 6 * 1024 * 1024, // 6MB chunks
      onError: (error) => {
        console.error('Upload failed:', error);
        reject(error);
      },
      onProgress: (bytesUploaded, bytesTotal) => {
        const percentage = (bytesUploaded / bytesTotal) * 100;
        onProgress(percentage);
      },
      onSuccess: () => {
        console.log('Upload completed!');
        resolve(upload.url);
      },
    });

    upload.start();
  });
}
```

---

## Padrões de Desenvolvimento

### 1. Criando um Novo Componente

```bash
# Estrutura de arquivo
src/components/common/MyComponent.tsx
```

```typescript
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface MyComponentProps {
  title: string;
  onAction?: () => void;
}

export function MyComponent({ title, onAction }: MyComponentProps) {
  const [isActive, setIsActive] = useState(false);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <Button onClick={() => setIsActive(!isActive)}>
          {isActive ? 'Ativo' : 'Inativo'}
        </Button>
      </CardContent>
    </Card>
  );
}
```

---

### 2. Criando um Custom Hook

```bash
# Estrutura de arquivo
src/hooks/useMyData.ts
```

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export function useMyData(tenantId: string) {
  const queryClient = useQueryClient();

  // Query (leitura)
  const { data, isLoading, error } = useQuery({
    queryKey: ['my-data', tenantId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('my_table')
        .select('*')
        .eq('tenant_id', tenantId);

      if (error) throw error;
      return data;
    },
  });

  // Mutation (escrita)
  const createItem = useMutation({
    mutationFn: async (newItem: any) => {
      const { data, error } = await supabase
        .from('my_table')
        .insert(newItem)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-data', tenantId] });
      toast.success('Item criado!');
    },
    onError: (error) => {
      console.error('Erro:', error);
      toast.error('Erro ao criar item');
    },
  });

  return {
    items: data || [],
    loading: isLoading,
    error,
    createItem: createItem.mutate,
    isCreating: createItem.isPending,
  };
}
```

---

### 3. Criando uma Nova Página

```bash
# Estrutura de arquivo
src/pages/app/MyPage.tsx
```

```typescript
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/contexts/AuthContext';
import { useTenant } from '@/contexts/TenantContext';
import { Button } from '@/components/ui/button';

export default function MyPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { currentTenant } = useTenant();

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">
        {t('myPage.title')}
      </h1>
      
      <div className="space-y-4">
        <p>Usuário: {user?.email}</p>
        <p>Tenant: {currentTenant?.name}</p>
        
        <Button>Ação Principal</Button>
      </div>
    </div>
  );
}
```

**Adicionar rota em `App.tsx`**:

```typescript
import MyPage from './pages/app/MyPage';

// Dentro de <Routes>
<Route path="/app/my-page" element={<MyPage />} />
```

---

### 4. Adicionando Tradução (i18n)

**Arquivo**: `src/lib/i18n.ts` (ou arquivos separados por idioma)

```typescript
// Adicionar chaves de tradução
const resources = {
  'pt-BR': {
    translation: {
      myPage: {
        title: 'Minha Página',
        subtitle: 'Descrição da página',
        action: 'Clique aqui',
      },
    },
  },
  en: {
    translation: {
      myPage: {
        title: 'My Page',
        subtitle: 'Page description',
        action: 'Click here',
      },
    },
  },
};
```

**Uso no componente**:

```typescript
import { useTranslation } from 'react-i18next';

function MyComponent() {
  const { t } = useTranslation();

  return (
    <div>
      <h1>{t('myPage.title')}</h1>
      <p>{t('myPage.subtitle')}</p>
      <button>{t('myPage.action')}</button>
    </div>
  );
}
```

---

## Trabalhando com Forms

### React Hook Form + Zod

```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';

// Schema de validação
const formSchema = z.object({
  title: z.string().min(3, 'Título deve ter no mínimo 3 caracteres'),
  description: z.string().optional(),
  price: z.number().min(0, 'Preço não pode ser negativo'),
});

type FormValues = z.infer<typeof formSchema>;

export function CourseForm({ onSubmit }: { onSubmit: (data: FormValues) => void }) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      description: '',
      price: 0,
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Título</FormLabel>
              <FormControl>
                <Input placeholder="Digite o título" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="price"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Preço</FormLabel>
              <FormControl>
                <Input 
                  type="number" 
                  {...field} 
                  onChange={(e) => field.onChange(parseFloat(e.target.value))}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit">Salvar</Button>
      </form>
    </Form>
  );
}
```

---

## Estilização com Tailwind

### Classes Comuns

```typescript
// Layout
<div className="container mx-auto p-6">           // Container centralizado
<div className="grid grid-cols-3 gap-4">          // Grid de 3 colunas
<div className="flex items-center justify-between"> // Flexbox

// Espaçamento
<div className="space-y-4">                       // Espaço vertical entre filhos
<div className="gap-4">                           // Gap em flex/grid
<div className="p-6">                             // Padding
<div className="mb-4">                            // Margin bottom

// Tipografia
<h1 className="text-3xl font-bold">              // Título grande
<p className="text-sm text-muted-foreground">    // Texto pequeno secundário

// Cores
<div className="bg-primary text-primary-foreground"> // Cor primária
<div className="bg-surface-1">                      // Superfície nível 1
<div className="border border-border">              // Borda

// Estados
<button className="hover:bg-accent">             // Hover
<div className="focus:ring-2 focus:ring-primary"> // Focus

// Responsividade
<div className="hidden md:block">                // Oculto em mobile
<div className="grid-cols-1 md:grid-cols-3">    // 1 col mobile, 3 desktop
```

### Cores Customizadas do Tenant

```typescript
import { useTenant } from '@/contexts/TenantContext';

function MyComponent() {
  const { currentTenant } = useTenant();

  return (
    <div 
      style={{
        '--primary': currentTenant?.primary_color || 'hsl(0 0% 100%)',
        '--secondary': currentTenant?.secondary_color || 'hsl(0 0% 90%)',
      } as React.CSSProperties}
    >
      <div className="bg-primary text-primary-foreground">
        Usando cor primária do tenant
      </div>
    </div>
  );
}
```

---

## Debugging

### Console Logs Estruturados

```typescript
// Prefixar logs com contexto
console.log('[CoursePlayer] Loading course:', courseId);
console.error('[AuthContext] Login failed:', error);
console.warn('[TenantContext] No tenant found for user');
```

### React DevTools

1. Instalar extensão React DevTools no navegador
2. Inspecionar componentes e props
3. Ver hierarquia de componentes
4. Profiling de performance

### TanStack Query DevTools

```typescript
// Adicionar em App.tsx (apenas dev)
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

<QueryClientProvider client={queryClient}>
  <App />
  {process.env.NODE_ENV === 'development' && (
    <ReactQueryDevtools initialIsOpen={false} />
  )}
</QueryClientProvider>
```

### Supabase Logs

Acessar logs no dashboard:
1. Ir para [Supabase Dashboard](https://app.supabase.com)
2. Selecionar projeto
3. Logs → Database, Auth, Storage, etc.

---

## Testes

### Testes Unitários (Vitest)

```typescript
// src/test/utils.test.ts
import { describe, it, expect } from 'vitest';
import { formatDuration } from '@/lib/utils';

describe('formatDuration', () => {
  it('formata segundos em minutos', () => {
    expect(formatDuration(120)).toBe('2:00');
  });

  it('formata segundos em horas', () => {
    expect(formatDuration(3661)).toBe('1:01:01');
  });
});
```

### Testes de Componentes

```typescript
// src/components/common/Button.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Button } from './Button';

describe('Button', () => {
  it('renderiza com texto correto', () => {
    render(<Button>Clique aqui</Button>);
    expect(screen.getByText('Clique aqui')).toBeInTheDocument();
  });

  it('chama onClick quando clicado', () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Clique</Button>);
    
    fireEvent.click(screen.getByText('Clique'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
```

### Executar Testes

```bash
# Executar todos os testes
npm run test

# Modo watch (re-executa ao salvar)
npm run test:watch

# Com coverage
npm run test -- --coverage
```

---

## Git Workflow

### Branches

```bash
# Criar nova feature
git checkout -b feature/nome-da-feature

# Criar hotfix
git checkout -b hotfix/correcao-urgente
```

### Commits

**Padrão de mensagem**:

```
tipo(escopo): descrição curta

Descrição detalhada (opcional)

Refs: #123
```

**Tipos**:
- `feat`: Nova funcionalidade
- `fix`: Correção de bug
- `docs`: Documentação
- `style`: Formatação (não afeta código)
- `refactor`: Refatoração
- `test`: Adicionar testes
- `chore`: Tarefas de manutenção

**Exemplos**:

```bash
git commit -m "feat(courses): adicionar filtro por categoria"
git commit -m "fix(auth): corrigir redirect após login"
git commit -m "docs: atualizar README com instruções de setup"
```

### Pull Requests

1. Criar branch
2. Fazer commits
3. Push para remote
4. Abrir PR no GitHub
5. Aguardar review
6. Merge após aprovação

---

## Troubleshooting

### Problemas Comuns

#### 1. Erro de CORS com Supabase

**Sintoma**: `CORS policy blocked`

**Solução**:
- Verificar se URL do Supabase está correta no `.env`
- Verificar se domínio está autorizado no Supabase Dashboard
- Limpar cache do navegador

---

#### 2. RLS Bloqueando Queries

**Sintoma**: Query retorna vazio mesmo com dados no banco

**Solução**:
- Verificar se usuário tem role correta
- Verificar políticas RLS no Supabase Dashboard
- Testar query com RLS desabilitado (temporariamente):
  ```sql
  ALTER TABLE my_table DISABLE ROW LEVEL SECURITY;
  ```

---

#### 3. Upload de Arquivo Falha

**Sintoma**: `Storage error: Unauthorized`

**Solução**:
- Verificar políticas de storage no Supabase
- Verificar se usuário está autenticado
- Verificar tamanho do arquivo (limite padrão: 5MB)

---

#### 4. Hot Reload Não Funciona

**Sintoma**: Mudanças no código não refletem no navegador

**Solução**:
```bash
# Limpar cache e reiniciar
rm -rf node_modules/.vite
npm run dev
```

---

#### 5. TypeScript Errors após Update

**Sintoma**: Erros de tipo após atualizar Supabase

**Solução**:
```bash
# Regenerar tipos
supabase gen types typescript --project-id <project-id> > src/integrations/supabase/types.ts

# Ou se tiver CLI local
supabase gen types typescript --local > src/integrations/supabase/types.ts
```

---

## Performance Tips

### 1. Otimizar Queries

```typescript
// ❌ Ruim: Buscar tudo e filtrar no frontend
const { data } = await supabase.from('courses').select('*');
const filtered = data.filter(c => c.status === 'published');

// ✅ Bom: Filtrar no banco
const { data } = await supabase
  .from('courses')
  .select('*')
  .eq('status', 'published');
```

---

### 2. Usar Memoization

```typescript
import { useMemo } from 'react';

function CourseList({ courses }) {
  // ❌ Ruim: Recalcula a cada render
  const sortedCourses = courses.sort((a, b) => 
    a.title.localeCompare(b.title)
  );

  // ✅ Bom: Só recalcula quando courses muda
  const sortedCourses = useMemo(() => 
    [...courses].sort((a, b) => a.title.localeCompare(b.title)),
    [courses]
  );

  return <div>{/* render */}</div>;
}
```

---

### 3. Lazy Loading de Componentes

```typescript
import { lazy, Suspense } from 'react';

// Carregar componente pesado sob demanda
const HeavyComponent = lazy(() => import('./HeavyComponent'));

function MyPage() {
  return (
    <Suspense fallback={<div>Carregando...</div>}>
      <HeavyComponent />
    </Suspense>
  );
}
```

---

### 4. Debounce em Buscas

```typescript
import { useState, useEffect } from 'react';
import { useDebounce } from '@/hooks/useDebounce';

function SearchBar() {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500); // 500ms delay

  useEffect(() => {
    if (debouncedSearch) {
      // Fazer busca apenas após usuário parar de digitar
      performSearch(debouncedSearch);
    }
  }, [debouncedSearch]);

  return (
    <input 
      value={search} 
      onChange={(e) => setSearch(e.target.value)} 
    />
  );
}
```

---

## Boas Práticas

### 1. Sempre Tipar Props

```typescript
// ❌ Ruim
function MyComponent({ title, count }) {
  // ...
}

// ✅ Bom
interface MyComponentProps {
  title: string;
  count: number;
  onAction?: () => void;
}

function MyComponent({ title, count, onAction }: MyComponentProps) {
  // ...
}
```

---

### 2. Extrair Lógica Complexa para Hooks

```typescript
// ❌ Ruim: Lógica no componente
function CourseList() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCourses() {
      const { data } = await supabase.from('courses').select('*');
      setCourses(data);
      setLoading(false);
    }
    fetchCourses();
  }, []);

  // ...
}

// ✅ Bom: Lógica em hook reutilizável
function CourseList() {
  const { courses, loading } = useCourses();
  // ...
}
```

---

### 3. Usar Componentes Shadcn UI

```typescript
// ❌ Ruim: Criar componente do zero
function MyButton({ children, onClick }) {
  return (
    <button 
      className="px-4 py-2 bg-blue-500 text-white rounded"
      onClick={onClick}
    >
      {children}
    </button>
  );
}

// ✅ Bom: Usar componente existente
import { Button } from '@/components/ui/button';

<Button onClick={handleClick}>Clique aqui</Button>
```

---

### 4. Tratamento de Erros

```typescript
// ❌ Ruim: Ignorar erros
const { data } = await supabase.from('courses').select('*');

// ✅ Bom: Tratar erros apropriadamente
const { data, error } = await supabase.from('courses').select('*');

if (error) {
  console.error('[useCourses] Error fetching courses:', error);
  toast.error('Erro ao carregar cursos');
  return [];
}

return data;
```

---

### 5. Evitar Re-renders Desnecessários

```typescript
import { memo, useCallback } from 'react';

// Memoizar componente
export const CourseCard = memo(function CourseCard({ course, onSelect }) {
  return <div onClick={() => onSelect(course.id)}>{course.title}</div>;
});

// Memoizar callbacks
function CourseList() {
  const handleSelect = useCallback((courseId: string) => {
    console.log('Selected:', courseId);
  }, []); // Dependências vazias = função nunca muda

  return (
    <div>
      {courses.map(course => (
        <CourseCard 
          key={course.id} 
          course={course} 
          onSelect={handleSelect} 
        />
      ))}
    </div>
  );
}
```

---

## Comandos Úteis

### Desenvolvimento

```bash
# Iniciar dev server
npm run dev

# Build de produção
npm run build

# Preview do build
npm run preview

# Linter
npm run lint

# Testes
npm run test
npm run test:watch
```

### Supabase CLI (se instalado)

```bash
# Iniciar Supabase local
supabase start

# Criar migration
supabase migration new my_migration_name

# Aplicar migrations
supabase db push

# Gerar tipos TypeScript
supabase gen types typescript --local > src/integrations/supabase/types.ts

# Reset banco local
supabase db reset
```

### Git

```bash
# Status
git status

# Adicionar arquivos
git add .

# Commit
git commit -m "feat: adicionar nova funcionalidade"

# Push
git push origin feature/minha-feature

# Pull
git pull origin main
```

---

## Checklist para Nova Feature

- [ ] Criar branch: `git checkout -b feature/nome`
- [ ] Implementar funcionalidade
- [ ] Adicionar tipos TypeScript
- [ ] Criar/atualizar componentes
- [ ] Adicionar traduções (pt-BR, en, es)
- [ ] Testar em diferentes roles
- [ ] Testar responsividade (mobile, tablet, desktop)
- [ ] Verificar acessibilidade
- [ ] Adicionar testes (se aplicável)
- [ ] Executar linter: `npm run lint`
- [ ] Build de produção: `npm run build`
- [ ] Commit com mensagem descritiva
- [ ] Push e criar PR
- [ ] Aguardar review e merge

---

## Recursos Adicionais

### Documentação Externa

- [React Docs](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Supabase Docs](https://supabase.com/docs)
- [TanStack Query Docs](https://tanstack.com/query/latest)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [Shadcn UI Docs](https://ui.shadcn.com)
- [Radix UI Docs](https://www.radix-ui.com)

### Comunidades

- [Supabase Discord](https://discord.supabase.com)
- [React Brasil (Telegram)](https://t.me/reactbrasil)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/react)

---

**Última Atualização**: 15 de Março de 2026
