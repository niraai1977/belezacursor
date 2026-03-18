# Especificações Técnicas - NetBeleza

## Stack Tecnológica Completa

### Frontend Core

| Tecnologia | Versão | Propósito |
|------------|--------|-----------|
| React | 18.3.1 | Biblioteca UI principal |
| TypeScript | 5.8.3 | Tipagem estática e segurança de tipos |
| Vite | 5.4.19 | Build tool, bundler e dev server |
| React Router DOM | 6.30.1 | Roteamento client-side |

### UI/Design System

| Tecnologia | Versão | Propósito |
|------------|--------|-----------|
| Tailwind CSS | 3.4.17 | Framework CSS utility-first |
| Shadcn UI | - | Componentes reutilizáveis |
| Radix UI | 1.x | Primitivos de UI acessíveis |
| Framer Motion | 12.33.0 | Animações e transições |
| Lucide React | 0.462.0 | Biblioteca de ícones |
| next-themes | 0.3.0 | Gerenciamento de temas (dark/light) |

### Backend as a Service (Supabase)

| Serviço | Versão | Propósito |
|---------|--------|-----------|
| @supabase/supabase-js | 2.95.1 | Cliente JavaScript do Supabase |
| PostgreSQL | 14.1 | Banco de dados relacional |
| PostgREST | - | API REST automática |
| GoTrue | - | Sistema de autenticação |
| Realtime | - | WebSockets para atualizações em tempo real |
| Storage | - | Armazenamento de arquivos |

### Gerenciamento de Estado

| Tecnologia | Versão | Propósito |
|------------|--------|-----------|
| TanStack Query | 5.83.0 | Cache e sincronização de dados assíncronos |
| React Context API | - | Estado global (Auth, Tenant, Theme) |
| React Hook Form | 7.61.1 | Gerenciamento de formulários |
| Zod | 3.25.76 | Validação de schemas |

### Internacionalização

| Tecnologia | Versão | Propósito |
|------------|--------|-----------|
| i18next | 25.8.4 | Framework de i18n |
| react-i18next | 16.5.4 | Integração React |

**Idiomas Suportados**: Português (pt-BR), Inglês (en), Espanhol (es)

### Upload de Arquivos

| Tecnologia | Versão | Propósito |
|------------|--------|-----------|
| tus-js-client | 4.2.3 | Upload resumível de arquivos grandes |

### Visualização de Dados

| Tecnologia | Versão | Propósito |
|------------|--------|-----------|
| Recharts | 2.15.4 | Gráficos e dashboards |
| date-fns | 3.6.0 | Manipulação e formatação de datas |

### PWA (Progressive Web App)

| Tecnologia | Versão | Propósito |
|------------|--------|-----------|
| vite-plugin-pwa | 1.2.0 | Configuração PWA |
| Workbox | - | Service Workers e cache |

**Características PWA**:
- Instalável como app nativo
- Funciona offline
- Cache inteligente de assets
- Auto-update de versões

### Ferramentas de Desenvolvimento

| Tecnologia | Versão | Propósito |
|------------|--------|-----------|
| ESLint | 9.32.0 | Linting de código |
| Vitest | 3.2.4 | Framework de testes |
| Testing Library | 16.0.0 | Testes de componentes React |
| jsdom | 20.0.3 | Ambiente DOM para testes |

---

## Configuração do Ambiente

### Variáveis de Ambiente

Arquivo: `.env`

```env
VITE_SUPABASE_PROJECT_ID=<project_id>
VITE_SUPABASE_URL=https://<project_id>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<anon_key>
```

### Configuração do Vite

**Arquivo**: `vite.config.ts`

- **Porta de desenvolvimento**: 8080
- **Host**: `::` (IPv6, aceita todas as conexões)
- **HMR**: Hot Module Replacement habilitado
- **Plugins**:
  - `@vitejs/plugin-react-swc` - Compilação rápida com SWC
  - `lovable-tagger` - Tagging de componentes (dev only)
  - `vite-plugin-pwa` - Configuração PWA

**Alias de importação**:
```typescript
"@/*" → "./src/*"
```

### Configuração do TypeScript

**Arquivo**: `tsconfig.json`

```json
{
  "baseUrl": ".",
  "paths": {
    "@/*": ["./src/*"]
  },
  "noImplicitAny": false,
  "noUnusedParameters": false,
  "skipLibCheck": true,
  "allowJs": true,
  "noUnusedLocals": false,
  "strictNullChecks": false
}
```

### Configuração do Tailwind

**Arquivo**: `tailwind.config.ts`

**Tema Customizado**:
- Sistema de cores baseado em variáveis CSS HSL
- Suporte a dark mode via classe
- Fontes: Netflix Sans Variable (principal)
- Animações customizadas: fade, slide, scale, shimmer
- Box shadows: netflix, card-hover

**Cores Principais**:
- `primary`, `secondary`, `accent`
- `success`, `warning`, `info`, `destructive`
- `surface-1`, `surface-2`, `surface-3`
- Sistema completo de cores para sidebar e charts

---

## Configuração do TanStack Query

**Arquivo**: `src/App.tsx`

```typescript
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,  // Não refaz fetch ao focar janela
      staleTime: 5 * 60 * 1000,     // 5 minutos
      gcTime: 10 * 60 * 1000,       // 10 minutos de cache
      retry: 1,                      // 1 tentativa em caso de erro
    },
  },
});
```

---

## Arquitetura de Componentes

### Estrutura de Pastas

```
src/components/
├── auth/              # Autenticação e guards de rota
├── common/            # Componentes compartilhados
│   ├── Logo.tsx
│   ├── ThemeToggle.tsx
│   ├── LanguageSelector.tsx
│   ├── HeroCarousel.tsx
│   ├── CourseRow.tsx
│   ├── EventCard.tsx
│   ├── MentorCard.tsx
│   ├── ProductCard.tsx
│   └── ...
├── creator/           # Área de criadores de conteúdo
│   ├── CreateCourseModal.tsx
│   ├── EditCourseModal.tsx
│   ├── CreateMentorshipModal.tsx
│   └── ...
├── tenant/            # Área administrativa do tenant
│   ├── SectionSlidesEditor.tsx
│   ├── HeroSlidesEditor.tsx
│   ├── CompanyFormModal.tsx
│   └── ...
├── layouts/           # Layouts de páginas
│   ├── MainLayout.tsx
│   ├── SubscriberLayout.tsx
│   ├── CreatorLayout.tsx
│   ├── TenantLayout.tsx
│   ├── BrandLayout.tsx
│   ├── PlatformLayout.tsx
│   └── DevOpsLayout.tsx
└── ui/                # Componentes base (Shadcn UI)
    ├── button.tsx
    ├── card.tsx
    ├── dialog.tsx
    ├── form.tsx
    └── ... (50+ componentes)
```

### Padrões de Design

1. **Composition Pattern**: Componentes compostos (ex: Card, CardHeader, CardContent)
2. **Render Props**: Para componentes flexíveis
3. **Custom Hooks**: Lógica reutilizável extraída em hooks
4. **Context API**: Estado global compartilhado
5. **Compound Components**: Componentes que trabalham juntos

---

## Sistema de Roteamento

### Estrutura de Rotas

```typescript
/                          # Landing page pública
/pricing                   # Página de preços
/auth                      # Login/Cadastro

/dashboard                 # Redirect baseado em role

/app/*                     # Área do assinante
  /app                     # Home do assinante
  /app/profile             # Perfil do usuário
  /app/settings            # Configurações
  /app/subscription        # Assinatura
  /app/my-courses          # Meus cursos
  /app/my-mentorships      # Minhas mentorias
  /app/marketplace         # Marketplace
  /app/course/:courseId    # Player de curso

/creator/*                 # Área do criador
  /creator                 # Hub do criador
  /creator/courses         # Gerenciar cursos
  /creator/content         # Biblioteca de conteúdo
  /creator/live            # Transmissões ao vivo
  /creator/students        # Alunos
  /creator/analytics       # Analytics
  /creator/community       # Comunidade
  /creator/earnings        # Ganhos
  /creator/mentoring       # Mentorias
  /creator/settings        # Configurações

/brand/*                   # Área da empresa
  /brand                   # Marketplace da marca

/tenant/*                  # Área administrativa
  /tenant                  # Dashboard admin
  /tenant/users            # Gerenciar usuários
  /tenant/collaborators    # Colaboradores
  /tenant/companies        # Empresas parceiras
  /tenant/permissions      # Permissões
  /tenant/mentors          # Mentores
  /tenant/analytics        # Analytics avançado
  /tenant/billing          # Faturamento
  /tenant/branding         # Personalização visual
  /tenant/design-system    # Sistema de design
  /tenant/reports          # Relatórios
  /tenant/notifications    # Notificações
  /tenant/settings         # Configurações do tenant
  /tenant/content-approval # Aprovação de conteúdo
  /tenant/courses          # Gerenciar cursos

/platform/*                # Área super admin
  /platform                # Controle da plataforma

/dev-ops/*                 # Área DevOps
  /dev-ops                 # Operações de desenvolvimento
```

### Guards de Rota

- **PublicRoute**: Apenas usuários não autenticados
- **ProtectedRoute**: Requer autenticação + roles específicas
- **RoleBasedRedirect**: Redireciona baseado na role do usuário

---

## Segurança

### Autenticação

- **Provider**: Supabase Auth
- **Método**: Email/Password
- **Storage**: localStorage
- **Session**: Persistente com auto-refresh de token

### Autorização (RBAC)

Sistema de roles hierárquico:

1. **super_admin** - Acesso total à plataforma
2. **developer_admin** - Acesso DevOps
3. **tenant_admin** - Administrador do tenant
4. **collaborator** - Criador de conteúdo
5. **company** - Empresa parceira
6. **subscriber** - Assinante/aluno

### Row Level Security (RLS)

Todas as tabelas do Supabase possuem políticas RLS que garantem:
- Usuários só acessam dados do seu tenant
- Permissões baseadas em roles
- Isolamento completo entre tenants

---

## Performance

### Otimizações Implementadas

1. **Code Splitting**: Rotas carregadas sob demanda
2. **Lazy Loading**: Componentes pesados carregados quando necessário
3. **Image Optimization**: Lazy loading de imagens
4. **Cache Strategy**:
   - TanStack Query: 5min stale time, 10min cache
   - Service Worker: Cache de assets estáticos por 30 dias
   - API Cache: NetworkFirst com timeout de 10s
5. **Bundle Optimization**: SWC para compilação rápida
6. **Dedupe**: React e React DOM deduplicados

### Métricas Alvo

- **First Contentful Paint**: < 1.5s
- **Time to Interactive**: < 3s
- **Lighthouse Score**: > 90

---

## Testes

### Framework de Testes

- **Vitest**: Framework de testes unitários
- **Testing Library**: Testes de componentes React
- **jsdom**: Ambiente DOM simulado

### Comandos

```bash
npm run test          # Executar testes uma vez
npm run test:watch    # Modo watch
```

### Estrutura de Testes

```
src/test/
└── ... (arquivos de teste)
```

---

## Build e Deploy

### Scripts Disponíveis

```bash
npm run dev           # Servidor de desenvolvimento (porta 8080)
npm run build         # Build de produção
npm run build:dev     # Build em modo desenvolvimento
npm run preview       # Preview do build local
npm run lint          # Executar linter
npm run test          # Executar testes
```

### Build de Produção

**Processo**:
1. TypeScript compilation
2. Tree shaking
3. Minificação
4. Code splitting
5. Asset optimization
6. PWA manifest generation
7. Service Worker generation

**Output**: `dist/` folder

### Deploy

**Plataforma**: Lovable.dev

**Processo**:
1. Push para repositório Git
2. Lovable detecta mudanças automaticamente
3. Build automático
4. Deploy para CDN global
5. URL: `https://netbeleza.lovable.app`

---

## Integrações Externas

### Supabase

**Configuração**: `src/integrations/supabase/client.ts`

```typescript
export const supabase = createClient<Database>(
  SUPABASE_URL, 
  SUPABASE_PUBLISHABLE_KEY,
  {
    auth: {
      storage: localStorage,
      persistSession: true,
      autoRefreshToken: true,
    }
  }
);
```

**Serviços Utilizados**:
- **Auth**: Autenticação de usuários
- **Database**: Queries via PostgREST
- **Storage**: Upload de vídeos, imagens, documentos
- **Realtime**: Subscriptions para atualizações ao vivo
- **Edge Functions**: Funções serverless (se necessário)

### Lovable Cloud Auth

**Pacote**: `@lovable.dev/cloud-auth-js` v0.0.3

Integração com sistema de autenticação do Lovable.

---

## Configuração de Cache

### Service Worker (PWA)

**Estratégias de Cache**:

1. **API Calls** (Supabase):
   - Handler: `NetworkFirst`
   - Timeout: 10s
   - Cache: 5 minutos
   - Max entries: 100

2. **Assets Estáticos** (imagens, fontes):
   - Handler: `StaleWhileRevalidate`
   - Cache: 30 dias
   - Max entries: 200

3. **Navegação**:
   - Fallback: `/index.html`
   - Cleanup: Automático de caches antigos

### TanStack Query

- **Stale Time**: 5 minutos
- **Garbage Collection**: 10 minutos
- **Retry**: 1 tentativa
- **Refetch on Window Focus**: Desabilitado

---

## Estrutura de Dados TypeScript

### Tipos Principais

**Localização**: `src/integrations/supabase/types.ts`

Tipos gerados automaticamente a partir do schema do Supabase:

- `Database` - Schema completo do banco
- `Tables` - Definições de todas as tabelas
- `Enums` - Enumerações do banco
- `Functions` - RPC functions

**Tipos Customizados**:

- `src/types/roles.ts` - Sistema de roles
- `src/types/tenant.ts` - Definições de tenant

---

## Monitoramento e Logging

### Console Logging

Logs estruturados em desenvolvimento:
- `[AuthContext]` - Logs de autenticação
- `[TenantContext]` - Logs de tenant
- `[Hook]` - Logs de hooks customizados

### Error Handling

- Try/catch em operações assíncronas
- Toast notifications para feedback ao usuário
- Fallbacks para estados de erro

---

## Acessibilidade

### Padrões Implementados

- **ARIA**: Labels e roles corretos
- **Keyboard Navigation**: Suporte completo a teclado
- **Focus Management**: Gerenciamento de foco em modais e dialogs
- **Screen Reader**: Compatibilidade com leitores de tela
- **Color Contrast**: Ratios WCAG AA/AAA

### Componentes Acessíveis

Todos os componentes Radix UI são acessíveis por padrão:
- Dialog, AlertDialog
- DropdownMenu, ContextMenu
- Select, RadioGroup, Checkbox
- Tabs, Accordion
- Tooltip, HoverCard

---

## Responsividade

### Breakpoints Tailwind

```typescript
sm: '640px'   // Mobile landscape
md: '768px'   // Tablet
lg: '1024px'  // Desktop
xl: '1280px'  // Large desktop
2xl: '1400px' // Extra large (container max-width)
```

### Estratégia Mobile-First

- Design responsivo em todos os componentes
- Touch-friendly (botões com tamanho adequado)
- Gestos de swipe em carrosséis
- Menus adaptados para mobile

---

## Convenções de Código

### Nomenclatura

- **Componentes**: PascalCase (ex: `UserMenu.tsx`)
- **Hooks**: camelCase com prefixo `use` (ex: `useCourses.ts`)
- **Utilitários**: camelCase (ex: `formatDuration.ts`)
- **Constantes**: UPPER_SNAKE_CASE (ex: `ROLE_DASHBOARD_ACCESS`)
- **Tipos**: PascalCase (ex: `AppRole`, `TenantFeatures`)

### Estrutura de Arquivos

- Um componente por arquivo
- Exportação nomeada ou default conforme contexto
- Imports organizados: externos → internos → tipos
- Barrel exports em `index.ts` quando apropriado

### Estilo de Código

- **Indentação**: 2 espaços
- **Quotes**: Single quotes para strings
- **Semicolons**: Obrigatórios
- **Trailing commas**: Sim
- **Arrow functions**: Preferidas sobre function declarations

---

## Limitações Conhecidas

1. **PWA Update Prompt**: Só funciona em produção (não no preview)
2. **Realtime**: Limitado a 100 conexões simultâneas no plano gratuito do Supabase
3. **Upload**: Arquivos limitados a 5MB por padrão (configurável)
4. **Browser Support**: Navegadores modernos (ES2020+)

---

## Requisitos do Sistema

### Desenvolvimento

- **Node.js**: >= 18.x
- **npm**: >= 9.x
- **Sistema Operacional**: Windows, macOS, Linux
- **Memória RAM**: >= 4GB recomendado
- **Espaço em Disco**: >= 500MB

### Produção (Usuário Final)

- **Navegadores Suportados**:
  - Chrome/Edge >= 90
  - Firefox >= 88
  - Safari >= 14
  - Opera >= 76
- **Conexão**: Funciona offline após primeira visita (PWA)
- **Resolução**: Mínimo 320px de largura

---

**Última Atualização**: 15 de Março de 2026
