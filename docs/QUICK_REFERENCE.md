# Guia Rápido de Referência - NetBeleza

## Comandos Essenciais

### Desenvolvimento

```bash
npm install              # Instalar dependências
npm run dev              # Iniciar dev server (porta 8080)
npm run build            # Build de produção
npm run preview          # Preview do build
npm run lint             # Executar linter
npm run test             # Executar testes
npm run test:watch       # Testes em modo watch
```

---

## Estrutura de Pastas (Resumo)

```
netbeleza/
├── docs/                # 📚 Documentação completa
├── src/
│   ├── components/      # 🧩 Componentes React
│   ├── pages/           # 📄 Páginas da aplicação
│   ├── hooks/           # 🪝 Custom hooks
│   ├── contexts/        # 🌐 React contexts (Auth, Tenant, Theme)
│   ├── lib/             # 🛠️ Utilitários
│   └── integrations/    # 🔌 Supabase, Lovable
├── supabase/
│   └── migrations/      # 🗄️ Migrações do banco
└── public/              # 📦 Assets estáticos
```

---

## URLs Importantes

| Ambiente | URL |
|----------|-----|
| **Desenvolvimento** | http://localhost:8080 |
| **Produção** | https://netbeleza.lovable.app |
| **Supabase Dashboard** | https://app.supabase.com |
| **Lovable Dashboard** | https://lovable.dev |

---

## Roles e Acessos

| Role | Acesso | Rota Principal |
|------|--------|----------------|
| **super_admin** | Tudo | `/platform` |
| **developer_admin** | DevOps | `/dev-ops` |
| **tenant_admin** | Admin do tenant | `/tenant` |
| **collaborator** | Criador de conteúdo | `/creator` |
| **company** | Empresa parceira | `/brand` |
| **subscriber** | Assinante/aluno | `/app` |

---

## Snippets Úteis

### Criar Componente

```typescript
import { Button } from '@/components/ui/button';

interface MyComponentProps {
  title: string;
  onAction?: () => void;
}

export function MyComponent({ title, onAction }: MyComponentProps) {
  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold">{title}</h2>
      <Button onClick={onAction}>Ação</Button>
    </div>
  );
}
```

---

### Criar Custom Hook

```typescript
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export function useMyData(id: string) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['my-data', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('my_table')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    },
  });

  return { data, loading: isLoading, error };
}
```

---

### Query Supabase

```typescript
// SELECT
const { data, error } = await supabase
  .from('courses')
  .select('*')
  .eq('status', 'published')
  .order('created_at', { ascending: false });

// INSERT
const { data, error } = await supabase
  .from('courses')
  .insert({ title: 'Novo Curso', tenant_id: 'xxx' })
  .select()
  .single();

// UPDATE
const { data, error } = await supabase
  .from('courses')
  .update({ status: 'published' })
  .eq('id', courseId);

// DELETE
const { error } = await supabase
  .from('courses')
  .delete()
  .eq('id', courseId);
```

---

### Realtime Subscription

```typescript
import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

function useRealtimeUpdates(tenantId: string) {
  useEffect(() => {
    const channel = supabase
      .channel(`tenant:${tenantId}`)
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'courses' },
        (payload) => console.log('Change:', payload)
      )
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [tenantId]);
}
```

---

### Upload de Arquivo

```typescript
// Upload simples
const { data, error } = await supabase.storage
  .from('bucket-name')
  .upload('path/file.jpg', file);

// Obter URL pública
const { data } = supabase.storage
  .from('bucket-name')
  .getPublicUrl('path/file.jpg');
```

---

### Formulário com Validação

```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

const schema = z.object({
  title: z.string().min(3),
  price: z.number().min(0),
});

type FormData = z.infer<typeof schema>;

function MyForm() {
  const form = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = (data: FormData) => {
    console.log(data);
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      {/* campos do formulário */}
    </form>
  );
}
```

---

## Classes Tailwind Comuns

### Layout

```css
container mx-auto          /* Container centralizado */
flex items-center          /* Flexbox centralizado verticalmente */
grid grid-cols-3 gap-4     /* Grid de 3 colunas */
space-y-4                  /* Espaço vertical entre filhos */
```

### Tipografia

```css
text-3xl font-bold         /* Título grande */
text-sm text-muted-foreground  /* Texto pequeno secundário */
```

### Cores

```css
bg-primary text-primary-foreground  /* Cor primária */
bg-surface-1                        /* Superfície nível 1 */
border border-border                /* Borda */
```

### Estados

```css
hover:bg-accent            /* Hover */
focus:ring-2               /* Focus */
disabled:opacity-50        /* Desabilitado */
```

### Responsividade

```css
hidden md:block            /* Oculto em mobile, visível em desktop */
grid-cols-1 md:grid-cols-3 /* 1 coluna mobile, 3 desktop */
```

---

## Variáveis de Ambiente

```env
VITE_SUPABASE_PROJECT_ID=jxfmdjajcqwinnffeuvs
VITE_SUPABASE_URL=https://jxfmdjajcqwinnffeuvs.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=eyJhbGc...
```

**Acessar no código**:
```typescript
const url = import.meta.env.VITE_SUPABASE_URL;
```

---

## Contexts Disponíveis

### AuthContext

```typescript
import { useAuth } from '@/contexts/AuthContext';

const { 
  user,              // Usuário atual
  session,           // Session do Supabase
  roles,             // Array de roles
  isAuthenticated,   // Boolean
  signIn,            // Função de login
  signOut,           // Função de logout
  hasRole,           // Verificar role específica
} = useAuth();
```

---

### TenantContext

```typescript
import { useTenant } from '@/contexts/TenantContext';

const { 
  currentTenant,     // Tenant atual
  tenants,           // Array de tenants do usuário
  isLoading,         // Boolean
  hasFeature,        // Verificar feature habilitada
  getSetting,        // Obter configuração
} = useTenant();
```

---

### ThemeContext

```typescript
import { useTheme } from '@/contexts/ThemeContext';

const { 
  theme,             // 'light' | 'dark' | 'system'
  setTheme,          // Mudar tema
} = useTheme();
```

---

## Hooks Customizados Principais

| Hook | Propósito |
|------|-----------|
| `useCourses()` | Listar cursos |
| `useEnrollments()` | Matrículas do usuário |
| `useTenantBranding()` | Branding do tenant |
| `useTopCourses()` | Cursos mais populares |
| `useEvents()` | Eventos e lives |
| `useMentorships()` | Mentorias disponíveis |
| `useProducts()` | Produtos do marketplace |
| `useResumableUpload()` | Upload resumível |

---

## Componentes UI Principais

### Shadcn UI

```typescript
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
```

### Componentes Comuns

```typescript
import { Logo } from '@/components/common/Logo';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { LanguageSelector } from '@/components/common/LanguageSelector';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { CourseRow } from '@/components/common/CourseRow';
import { EventCard } from '@/components/common/EventCard';
```

---

## Atalhos do Teclado (VS Code)

| Atalho | Ação |
|--------|------|
| `Ctrl+P` | Buscar arquivo |
| `Ctrl+Shift+P` | Command palette |
| `Ctrl+B` | Toggle sidebar |
| `Ctrl+`` | Toggle terminal |
| `Ctrl+/` | Comentar linha |
| `Alt+Shift+F` | Formatar documento |
| `F2` | Renomear símbolo |
| `Ctrl+Click` | Ir para definição |

---

## Git Workflow Rápido

```bash
# Criar feature
git checkout -b feature/minha-feature

# Fazer mudanças
# ... editar arquivos ...

# Commit
git add .
git commit -m "feat: adicionar funcionalidade X"

# Push
git push origin feature/minha-feature

# Merge para main (após PR aprovado)
git checkout main
git pull origin main
git merge feature/minha-feature
git push origin main
```

---

## Debugging Rápido

### Console

```typescript
console.log('Valor:', value);
console.error('Erro:', error);
console.table(arrayOfObjects);
console.time('operacao');
// ... código ...
console.timeEnd('operacao');
```

### React DevTools

1. Instalar extensão no navegador
2. F12 → Tab "Components"
3. Inspecionar props e state
4. Tab "Profiler" para performance

### Network Tab

1. F12 → Tab "Network"
2. Filtrar por "Fetch/XHR"
3. Ver requisições para Supabase
4. Verificar status codes e payloads

---

## Troubleshooting Rápido

| Problema | Solução Rápida |
|----------|----------------|
| **Página em branco** | Verificar console para erros |
| **Build falha** | `rm -rf node_modules && npm install` |
| **Tipos TypeScript errados** | Regenerar: `supabase gen types typescript` |
| **Cache desatualizado** | Ctrl+Shift+R (hard refresh) |
| **Service Worker travado** | DevTools → Application → Unregister SW |
| **Realtime não funciona** | Verificar se está em HTTPS |
| **Upload falha** | Verificar políticas RLS do bucket |
| **Query retorna vazio** | Verificar RLS e tenant_id |

---

## Checklist de Deploy

```
✅ Testes passando (npm run test)
✅ Linter sem erros (npm run lint)
✅ Build bem-sucedido (npm run build)
✅ Variáveis de ambiente configuradas
✅ Commit e push para main
✅ Aguardar deploy automático (~3 min)
✅ Verificar site em produção
✅ Testar funcionalidades críticas
```

---

## Recursos Rápidos

### Documentação

- [README Principal](./README.md)
- [Specs Técnicas](./TECHNICAL_SPECS.md)
- [Specs de Negócio](./BUSINESS_SPECS.md)
- [Arquitetura](./ARCHITECTURE.md)
- [Modelo de Dados](./DATA_MODEL.md)
- [Guia de Desenvolvimento](./DEVELOPMENT_GUIDE.md)
- [API e Integrações](./API_INTEGRATIONS.md)
- [Fluxos de Trabalho](./WORKFLOWS.md)
- [Deploy](./DEPLOYMENT.md)
- [FAQ](./FAQ.md)

### Links Externos

- [Supabase Docs](https://supabase.com/docs)
- [React Docs](https://react.dev)
- [TanStack Query](https://tanstack.com/query/latest)
- [Tailwind CSS](https://tailwindcss.com)
- [Shadcn UI](https://ui.shadcn.com)

---

## Contatos

- **Repositório**: [GitHub](https://github.com/seu-usuario/netbeleza)
- **Suporte**: suporte@netbeleza.com
- **Documentação**: [Docs](./README.md)

---

## Atalhos de Código (VS Code Snippets)

### Criar arquivo `.vscode/snippets.code-snippets`:

```json
{
  "React Component": {
    "prefix": "rfc",
    "body": [
      "interface ${1:ComponentName}Props {",
      "  ${2:prop}: ${3:string};",
      "}",
      "",
      "export function ${1:ComponentName}({ ${2:prop} }: ${1:ComponentName}Props) {",
      "  return (",
      "    <div>",
      "      ${4}",
      "    </div>",
      "  );",
      "}"
    ]
  },
  "Custom Hook": {
    "prefix": "hook",
    "body": [
      "import { useQuery } from '@tanstack/react-query';",
      "import { supabase } from '@/integrations/supabase/client';",
      "",
      "export function use${1:HookName}(${2:param}: ${3:string}) {",
      "  const { data, isLoading, error } = useQuery({",
      "    queryKey: ['${4:key}', ${2:param}],",
      "    queryFn: async () => {",
      "      const { data, error } = await supabase",
      "        .from('${5:table}')",
      "        .select('*');",
      "",
      "      if (error) throw error;",
      "      return data;",
      "    },",
      "  });",
      "",
      "  return { data, loading: isLoading, error };",
      "}"
    ]
  },
  "Supabase Query": {
    "prefix": "sbquery",
    "body": [
      "const { data, error } = await supabase",
      "  .from('${1:table}')",
      "  .select('${2:*}')",
      "  .eq('${3:column}', ${4:value});",
      "",
      "if (error) {",
      "  console.error('Error:', error);",
      "  return;",
      "}"
    ]
  }
}
```

---

## Cheat Sheet de SQL

### Queries Úteis

```sql
-- Ver todas as tabelas
SELECT tablename FROM pg_tables WHERE schemaname = 'public';

-- Ver políticas RLS
SELECT * FROM pg_policies WHERE tablename = 'courses';

-- Ver índices
SELECT * FROM pg_indexes WHERE tablename = 'courses';

-- Ver tamanho das tabelas
SELECT 
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

-- Ver conexões ativas
SELECT * FROM pg_stat_activity;

-- Ver queries lentas
SELECT 
  query,
  mean_exec_time,
  calls
FROM pg_stat_statements
ORDER BY mean_exec_time DESC
LIMIT 10;
```

---

## Regex Úteis

### Buscar no Código

```bash
# Buscar todos os componentes
rg "export (function|const) \w+.*\(" --type tsx

# Buscar imports de Supabase
rg "from '@/integrations/supabase" --type ts

# Buscar TODOs
rg "TODO|FIXME|HACK" --type ts --type tsx

# Buscar console.logs (para remover em produção)
rg "console\.(log|warn|error)" --type ts --type tsx
```

---

## Performance Benchmarks

### Métricas Alvo

| Métrica | Alvo | Como Medir |
|---------|------|------------|
| **Bundle Size** | < 300KB | `npm run build` |
| **First Paint** | < 1.5s | Lighthouse |
| **Time to Interactive** | < 3s | Lighthouse |
| **Lighthouse Score** | > 90 | `npx lighthouse URL` |

---

## Limites e Quotas

### Supabase Free Tier

| Recurso | Limite |
|---------|--------|
| Database | 500MB |
| Storage | 1GB |
| Bandwidth | 2GB/mês |
| Requests | 100 req/s |
| Realtime | 100 conexões |
| File Upload | 50MB por arquivo |

### Recomendações

- **< 1000 usuários**: Free tier OK
- **1000-10000 usuários**: Upgrade para Pro ($25/mês)
- **> 10000 usuários**: Team ou Enterprise

---

## Ícones Lucide Mais Usados

```typescript
import {
  Play,           // Player
  Plus,           // Adicionar
  Edit,           // Editar
  Trash,          // Deletar
  Check,          // Confirmar
  X,              // Fechar
  ChevronRight,   // Seta direita
  ChevronDown,    // Seta baixo
  User,           // Usuário
  Settings,       // Configurações
  LogOut,         // Sair
  Menu,           // Menu hamburger
  Search,         // Buscar
  Filter,         // Filtrar
  Upload,         // Upload
  Download,       // Download
} from 'lucide-react';
```

---

## Formatação de Dados

### Datas

```typescript
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

// Formatar data
format(new Date(), 'dd/MM/yyyy', { locale: ptBR });
// → "15/03/2026"

// Data relativa
import { formatDistanceToNow } from 'date-fns';
formatDistanceToNow(new Date('2026-03-01'), { 
  addSuffix: true, 
  locale: ptBR 
});
// → "há 14 dias"
```

---

### Moeda

```typescript
// Formatar preço
const formatPrice = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

formatPrice(199.90);
// → "R$ 199,90"
```

---

### Duração

```typescript
// Formatar segundos em HH:MM:SS
function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

formatDuration(3661);
// → "1:01:01"
```

---

## Validações Comuns (Zod)

```typescript
import * as z from 'zod';

// Email
z.string().email('Email inválido')

// URL
z.string().url('URL inválida')

// Número positivo
z.number().positive('Deve ser positivo')

// String com tamanho mínimo
z.string().min(3, 'Mínimo 3 caracteres')

// Enum
z.enum(['draft', 'published', 'archived'])

// Opcional
z.string().optional()

// Array
z.array(z.string())

// Objeto
z.object({
  name: z.string(),
  age: z.number(),
})

// Data
z.date()

// UUID
z.string().uuid()
```

---

## Status Codes HTTP

| Code | Significado | Ação |
|------|-------------|------|
| **200** | OK | Sucesso |
| **201** | Created | Recurso criado |
| **400** | Bad Request | Validar input |
| **401** | Unauthorized | Fazer login |
| **403** | Forbidden | Sem permissão |
| **404** | Not Found | Recurso não existe |
| **500** | Server Error | Verificar logs |

---

## Convenções de Nomenclatura

### Arquivos

- Componentes: `PascalCase.tsx` (ex: `UserMenu.tsx`)
- Hooks: `camelCase.ts` (ex: `useCourses.ts`)
- Utilitários: `camelCase.ts` (ex: `formatDate.ts`)
- Tipos: `camelCase.ts` (ex: `roles.ts`)

### Código

- Componentes: `PascalCase`
- Funções: `camelCase`
- Constantes: `UPPER_SNAKE_CASE`
- Tipos/Interfaces: `PascalCase`
- Variáveis: `camelCase`

---

## Mensagens de Toast

```typescript
import { toast } from 'sonner';

// Sucesso
toast.success('Curso criado com sucesso!');

// Erro
toast.error('Erro ao criar curso');

// Info
toast.info('Processando vídeo...');

// Warning
toast.warning('Atenção: Limite de storage próximo');

// Loading
const toastId = toast.loading('Fazendo upload...');
// ... operação ...
toast.success('Upload completo!', { id: toastId });

// Com ação
toast.success('Curso publicado!', {
  action: {
    label: 'Ver',
    onClick: () => navigate(`/course/${courseId}`),
  },
});
```

---

## Queries SQL Úteis (Supabase Dashboard)

### Analytics

```sql
-- Total de usuários por tenant
SELECT 
  t.name as tenant,
  COUNT(DISTINCT ur.user_id) as total_users
FROM tenants t
LEFT JOIN user_roles ur ON ur.tenant_id = t.id
GROUP BY t.id, t.name
ORDER BY total_users DESC;

-- Cursos mais populares
SELECT 
  c.title,
  COUNT(e.id) as enrollments,
  AVG(cr.rating) as avg_rating
FROM courses c
LEFT JOIN enrollments e ON e.course_id = c.id
LEFT JOIN course_ratings cr ON cr.course_id = c.id
GROUP BY c.id, c.title
ORDER BY enrollments DESC
LIMIT 10;

-- Taxa de conclusão
SELECT 
  COUNT(*) FILTER (WHERE completed_at IS NOT NULL)::FLOAT / 
  NULLIF(COUNT(*), 0) * 100 as completion_rate
FROM enrollments;
```

---

## Variáveis CSS Customizadas

```css
/* Cores principais */
--primary: 280 100% 70%;
--secondary: 240 100% 60%;
--accent: 340 100% 50%;

/* Superfícies */
--surface-1: 0 0% 10%;
--surface-2: 0 0% 15%;
--surface-3: 0 0% 20%;

/* Texto */
--foreground: 0 0% 98%;
--muted-foreground: 0 0% 60%;

/* Bordas */
--border: 0 0% 20%;
--ring: 280 100% 70%;

/* Radius */
--radius: 0.5rem;
```

**Usar no código**:
```typescript
<div className="bg-primary text-primary-foreground">
  Usando variável CSS
</div>
```

---

## Estrutura de Teste

```typescript
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

describe('MyComponent', () => {
  beforeEach(() => {
    // Setup antes de cada teste
  });

  afterEach(() => {
    // Cleanup após cada teste
  });

  it('deve renderizar corretamente', () => {
    render(<MyComponent />);
    expect(screen.getByText('Texto')).toBeInTheDocument();
  });

  it('deve chamar callback ao clicar', async () => {
    const handleClick = vi.fn();
    render(<MyComponent onClick={handleClick} />);
    
    fireEvent.click(screen.getByRole('button'));
    
    await waitFor(() => {
      expect(handleClick).toHaveBeenCalledTimes(1);
    });
  });
});
```

---

## Padrões de Commit

```bash
# Features
git commit -m "feat(courses): adicionar filtro por categoria"
git commit -m "feat(auth): implementar login social"

# Fixes
git commit -m "fix(player): corrigir bug de progresso"
git commit -m "fix(upload): resolver timeout em arquivos grandes"

# Refactor
git commit -m "refactor(hooks): extrair lógica de useCourses"

# Docs
git commit -m "docs: atualizar README com instruções"

# Style
git commit -m "style: formatar código com prettier"

# Test
git commit -m "test: adicionar testes para CourseCard"

# Chore
git commit -m "chore: atualizar dependências"
```

---

## Mapa Mental da Aplicação

```
NetBeleza
├── Público
│   ├── Landing (/)
│   ├── Pricing (/pricing)
│   └── Auth (/auth)
│
├── Assinante (/app)
│   ├── Home
│   ├── Meus Cursos
│   ├── Minhas Mentorias
│   ├── Marketplace
│   ├── Player de Curso
│   ├── Perfil
│   └── Configurações
│
├── Criador (/creator)
│   ├── Hub
│   ├── Meus Cursos
│   ├── Biblioteca de Conteúdo
│   ├── Lives
│   ├── Alunos
│   ├── Analytics
│   ├── Comunidade
│   ├── Ganhos
│   └── Mentorias
│
├── Empresa (/brand)
│   └── Marketplace da Marca
│
├── Tenant Admin (/tenant)
│   ├── Dashboard
│   ├── Usuários
│   ├── Colaboradores
│   ├── Empresas
│   ├── Permissões
│   ├── Mentores
│   ├── Analytics
│   ├── Faturamento
│   ├── Branding ⭐
│   ├── Design System
│   ├── Relatórios
│   ├── Notificações
│   ├── Aprovação de Conteúdo
│   └── Cursos
│
├── Platform (/platform)
│   └── Controle da Plataforma
│
└── DevOps (/dev-ops)
    └── Operações de Desenvolvimento
```

---

## Prioridades de Desenvolvimento

### P0 (Crítico)

- Autenticação e autorização
- CRUD de cursos
- Player de vídeo
- Sistema de progresso
- RLS e segurança

### P1 (Alto)

- Mentorias
- Marketplace de produtos
- Branding customizável
- Analytics básico
- PWA

### P2 (Médio)

- Eventos e lives
- Certificados
- Notificações
- Chat em tempo real
- Sistema de avaliações

### P3 (Baixo)

- Gamificação
- Afiliados
- IA para recomendações
- App mobile nativo
- Integração com CRM

---

## Contato e Suporte

### Reportar Bug

1. Verificar se já existe issue no GitHub
2. Criar nova issue com template:
   - Descrição clara
   - Passos para reproduzir
   - Comportamento esperado vs atual
   - Screenshots/logs
   - Ambiente (browser, OS)

### Solicitar Feature

1. Criar issue no GitHub com label "enhancement"
2. Descrever caso de uso
3. Explicar benefício para usuários
4. Sugerir implementação (opcional)

### Contribuir

1. Fork do repositório
2. Criar branch: `feature/minha-contribuicao`
3. Fazer mudanças
4. Criar Pull Request
5. Aguardar review

---

**Última Atualização**: 15 de Março de 2026

---

**Dica**: Mantenha este guia aberto durante o desenvolvimento para consultas rápidas!
