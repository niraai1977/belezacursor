# FAQ - Perguntas Frequentes

## Geral

### O que é NetBeleza?

NetBeleza é uma plataforma SaaS white-label que permite empresas do setor de beleza criarem sua própria academia digital, oferecendo cursos online, mentorias e marketplace de produtos para profissionais de beleza.

---

### Qual a diferença entre NetBeleza e outras plataformas de cursos?

**Diferenciais**:
- **Multi-tenant**: Cada empresa tem sua própria instância isolada
- **White-label**: Personalização completa (cores, logo, domínio)
- **Especializado**: Focado no setor de beleza
- **All-in-one**: Cursos + Mentorias + Marketplace em uma plataforma
- **PWA**: Funciona offline como aplicativo

---

### Quem pode usar a plataforma?

**Empresas (Tenants)**:
- Escolas de beleza
- Academias de maquiagem
- Marcas de cosméticos
- Influencers/criadores de conteúdo

**Usuários Finais**:
- Cabeleireiros
- Maquiadores
- Manicures
- Esteticistas
- Barbeiros
- Outros profissionais de beleza

---

## Técnico

### Quais tecnologias são usadas?

**Frontend**:
- React 18 + TypeScript
- Vite (build tool)
- Tailwind CSS + Shadcn UI
- TanStack Query (state management)

**Backend**:
- Supabase (BaaS)
- PostgreSQL 14.1
- Row Level Security (RLS)
- Realtime WebSockets

Ver [Especificações Técnicas](./TECHNICAL_SPECS.md) para lista completa.

---

### Como funciona o isolamento entre tenants?

Cada tenant tem seus dados completamente isolados através de:

1. **Coluna `tenant_id`**: Presente em todas as tabelas multi-tenant
2. **Row Level Security (RLS)**: Políticas do PostgreSQL que filtram automaticamente os dados
3. **Validação no frontend**: Verificação adicional de permissões

**Exemplo**:
```sql
-- Usuário do Tenant A NUNCA verá dados do Tenant B
SELECT * FROM courses; -- RLS aplica: WHERE tenant_id = 'tenant-A-id'
```

---

### Como adicionar uma nova tabela ao banco?

1. Criar migration:
   ```bash
   supabase migration new add_my_table
   ```

2. Escrever SQL:
   ```sql
   CREATE TABLE my_table (
     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
     tenant_id UUID NOT NULL REFERENCES tenants(id),
     name TEXT NOT NULL,
     created_at TIMESTAMPTZ DEFAULT NOW()
   );

   -- Adicionar RLS
   ALTER TABLE my_table ENABLE ROW LEVEL SECURITY;

   CREATE POLICY "tenant_isolation"
     ON my_table FOR SELECT
     USING (tenant_id IN (
       SELECT tenant_id FROM user_roles WHERE user_id = auth.uid()
     ));
   ```

3. Aplicar migration:
   ```bash
   supabase db push
   ```

4. Gerar tipos TypeScript:
   ```bash
   supabase gen types typescript --local > src/integrations/supabase/types.ts
   ```

---

### Como adicionar um novo componente Shadcn UI?

```bash
# Exemplo: Adicionar componente Dialog
npx shadcn-ui@latest add dialog

# Componente será adicionado em:
# src/components/ui/dialog.tsx
```

**Uso**:
```typescript
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

<Dialog open={isOpen} onOpenChange={setIsOpen}>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Título do Dialog</DialogTitle>
    </DialogHeader>
    <p>Conteúdo aqui</p>
  </DialogContent>
</Dialog>
```

---

### Como fazer upload de arquivos grandes?

Use o protocolo TUS para upload resumível:

```typescript
import * as tus from 'tus-js-client';

const upload = new tus.Upload(file, {
  endpoint: `${SUPABASE_URL}/storage/v1/upload/resumable`,
  retryDelays: [0, 3000, 5000, 10000],
  chunkSize: 6 * 1024 * 1024, // 6MB chunks
  metadata: {
    bucketName: 'course-videos',
    objectName: `videos/${file.name}`,
  },
  onProgress: (uploaded, total) => {
    console.log(`${(uploaded/total*100).toFixed(2)}%`);
  },
  onSuccess: () => {
    console.log('Upload completo!');
  },
});

upload.start();
```

Ver [API e Integrações](./API_INTEGRATIONS.md) para detalhes.

---

### Como funciona o sistema de roles?

**Hierarquia** (do maior para o menor privilégio):

1. **super_admin** - Acesso total à plataforma
2. **developer_admin** - Acesso DevOps
3. **tenant_admin** - Administrador do tenant
4. **collaborator** - Criador de conteúdo
5. **company** - Empresa parceira
6. **subscriber** - Assinante/aluno

**Verificação**:
```typescript
import { useAuth } from '@/contexts/AuthContext';

function MyComponent() {
  const { hasRole, hasAnyRole } = useAuth();

  if (hasRole('tenant_admin')) {
    return <AdminPanel />;
  }

  if (hasAnyRole(['collaborator', 'tenant_admin'])) {
    return <CreatorTools />;
  }

  return <SubscriberView />;
}
```

Ver [Especificações de Negócio](./BUSINESS_SPECS.md) para matriz de permissões completa.

---

### Como adicionar uma nova rota?

1. Criar componente da página:
   ```typescript
   // src/pages/app/MyNewPage.tsx
   export default function MyNewPage() {
     return <div>Minha Nova Página</div>;
   }
   ```

2. Adicionar rota em `App.tsx`:
   ```typescript
   import MyNewPage from './pages/app/MyNewPage';

   // Dentro de <Routes>
   <Route path="/app/my-new-page" element={<MyNewPage />} />
   ```

3. Adicionar link de navegação:
   ```typescript
   import { Link } from 'react-router-dom';

   <Link to="/app/my-new-page">Ir para Nova Página</Link>
   ```

---

### Como funciona o cache?

**Três níveis de cache**:

1. **TanStack Query** (memória):
   - Stale time: 5 minutos
   - Cache time: 10 minutos
   - Invalidação manual via `invalidateQueries`

2. **Service Worker** (disco):
   - API responses: 5 minutos
   - Assets estáticos: 30 dias
   - Estratégia: NetworkFirst para API, StaleWhileRevalidate para assets

3. **Browser Cache** (HTTP headers):
   - JS/CSS: 1 ano (immutable)
   - HTML: no-cache
   - Images: 1 mês

---

### Como debugar problemas de RLS?

1. **Verificar políticas**:
   ```sql
   -- No Supabase SQL Editor
   SELECT * FROM pg_policies WHERE tablename = 'courses';
   ```

2. **Testar query com RLS desabilitado**:
   ```sql
   -- TEMPORARIAMENTE desabilitar RLS
   ALTER TABLE courses DISABLE ROW LEVEL SECURITY;

   -- Testar query
   SELECT * FROM courses;

   -- REABILITAR imediatamente
   ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
   ```

3. **Verificar roles do usuário**:
   ```typescript
   const { data } = await supabase
     .rpc('get_user_roles', { _user_id: userId });
   console.log('User roles:', data);
   ```

4. **Usar função SECURITY DEFINER**:
   ```sql
   -- Criar função que bypassa RLS (use com cuidado!)
   CREATE FUNCTION get_all_courses()
   RETURNS SETOF courses
   SECURITY DEFINER
   AS $$
     SELECT * FROM courses;
   $$;
   ```

---

## Funcionalidades

### Como personalizar o branding?

1. Login como `tenant_admin`
2. Acessar `/tenant/branding`
3. Editar:
   - **Cores**: Color picker para primária, secundária e destaque
   - **Logo**: Upload de imagem
   - **Hero Carousel**: Adicionar/editar slides
   - **Seções**: Renomear, reordenar, mostrar/ocultar
   - **Custom Cards**: Adicionar cards personalizados em qualquer seção
4. Preview em tempo real
5. Salvar (auto-save habilitado)

Mudanças refletem imediatamente para usuários online via Realtime.

---

### Como criar um curso?

1. Login como `collaborator` ou `tenant_admin`
2. Acessar `/creator/courses`
3. Clicar em "Criar Novo Curso"
4. Preencher informações básicas
5. Criar módulos
6. Adicionar aulas (upload de vídeo)
7. Enviar para aprovação (se `auto_approve_content = false`)
8. Aguardar aprovação do tenant admin
9. Curso publicado!

Ver [Fluxos de Trabalho](./WORKFLOWS.md) para fluxo completo.

---

### Como funciona o sistema de certificados?

**Geração Automática**:
- Quando usuário completa 100% das aulas
- Certificado gerado com:
  - Nome do aluno
  - Nome do curso
  - Data de conclusão
  - Assinatura digital (hash)

**Download**:
- Disponível em `/app/my-courses`
- Formato: PDF
- Validação via QR Code (futuro)

---

### Como configurar mentorias?

**Para Mentores**:

1. Acessar `/creator/mentoring`
2. Clicar em "Criar Nova Mentoria"
3. Preencher:
   - Título e descrição
   - Especialidade
   - Preço por sessão
   - Duração (padrão: 1h)
4. Definir disponibilidade:
   - Selecionar dias da semana
   - Definir horários disponíveis
5. Publicar

**Para Alunos**:

1. Acessar `/app/marketplace`
2. Filtrar por "Mentorias"
3. Selecionar mentor
4. Escolher data e horário
5. Realizar pagamento
6. Receber confirmação

---

### Como funciona o Realtime?

**Tecnologia**: WebSockets via Supabase Realtime

**Casos de Uso**:

1. **Branding Updates**: Admin edita cores → Usuários veem mudança instantaneamente
2. **Novo Conteúdo**: Curso publicado → Notificação para assinantes
3. **Chat ao Vivo**: Mensagens em tempo real durante eventos
4. **Presença**: Ver quem está online

**Implementação**:

```typescript
// Subscribe to changes
const channel = supabase
  .channel('my-channel')
  .on('postgres_changes', 
    { event: 'UPDATE', schema: 'public', table: 'tenants' },
    (payload) => {
      console.log('Tenant updated:', payload.new);
      // Refetch data
    }
  )
  .subscribe();

// Cleanup
return () => supabase.removeChannel(channel);
```

---

## Troubleshooting

### Por que meu curso não aparece no catálogo?

**Possíveis causas**:

1. **Status não é "published"**:
   ```sql
   SELECT status FROM courses WHERE id = 'course-id';
   ```

2. **Aguardando aprovação**:
   - Verificar se `auto_approve_content = false`
   - Tenant admin precisa aprovar em `/tenant/content-approval`

3. **Tenant diferente**:
   - Verificar se `tenant_id` do curso corresponde ao tenant do usuário

4. **RLS bloqueando**:
   - Verificar políticas RLS da tabela `courses`

---

### Por que o upload de vídeo está falhando?

**Possíveis causas**:

1. **Arquivo muito grande**:
   - Limite padrão: 5GB
   - Verificar configuração do bucket no Supabase

2. **Formato não suportado**:
   - Formatos aceitos: mp4, webm, mov
   - Converter vídeo se necessário

3. **Permissões de storage**:
   - Verificar políticas RLS do bucket
   - Usuário precisa ter role `collaborator` ou superior

4. **Timeout de rede**:
   - Usar upload resumível (TUS)
   - Verificar conexão de internet

---

### Por que o Realtime não está funcionando?

**Possíveis causas**:

1. **Realtime não habilitado no Supabase**:
   - Dashboard → Settings → API → Realtime → Enable

2. **Limite de conexões atingido**:
   - Free tier: 100 conexões simultâneas
   - Upgrade para plano superior

3. **Subscription não configurada corretamente**:
   ```typescript
   // Verificar status da subscription
   channel.subscribe((status) => {
     console.log('Status:', status); // Deve ser 'SUBSCRIBED'
   });
   ```

4. **Firewall bloqueando WebSocket**:
   - Verificar se porta 443 (wss://) está aberta
   - Testar em rede diferente

---

### Por que as cores customizadas não estão aplicando?

**Possíveis causas**:

1. **Branding não salvo**:
   - Verificar se `persistBranding` foi chamado
   - Verificar logs no console

2. **Cache desatualizado**:
   - Limpar cache do navegador
   - Forçar refresh: Ctrl+Shift+R (Windows) ou Cmd+Shift+R (Mac)

3. **CSS variables não aplicadas**:
   ```typescript
   // Verificar se ThemeContext está aplicando cores
   console.log(getComputedStyle(document.documentElement).getPropertyValue('--primary'));
   ```

4. **Formato de cor inválido**:
   - Cores devem estar em formato HSL: `hsl(0 0% 100%)`

---

### Por que o PWA não está instalável?

**Possíveis causas**:

1. **Ambiente de desenvolvimento**:
   - PWA só funciona em produção (HTTPS)
   - Testar em https://netbeleza.lovable.app

2. **Service Worker não registrado**:
   - Verificar em DevTools → Application → Service Workers

3. **Manifest inválido**:
   - Verificar em DevTools → Application → Manifest
   - Verificar ícones (192x192 e 512x512)

4. **Critérios PWA não atendidos**:
   - Precisa HTTPS
   - Precisa manifest.json
   - Precisa Service Worker
   - Precisa ícones adequados

---

### Como resolver erro "Session expired"?

**Causa**: Token JWT expirou (após 1 hora de inatividade)

**Solução Automática**:
- Supabase tenta refresh automático
- Se falhar, redireciona para `/auth`

**Solução Manual**:
```typescript
// Forçar refresh de session
const { data, error } = await supabase.auth.refreshSession();

if (error) {
  // Redirect to login
  navigate('/auth');
}
```

---

### Como corrigir erro de CORS?

**Sintoma**: `Access to fetch blocked by CORS policy`

**Soluções**:

1. **Verificar URL do Supabase**:
   - Deve ser exatamente a URL do projeto
   - Verificar `.env`

2. **Adicionar domínio no Supabase**:
   - Dashboard → Authentication → URL Configuration
   - Adicionar `http://localhost:8080` (dev)
   - Adicionar `https://netbeleza.lovable.app` (prod)

3. **Verificar headers**:
   ```typescript
   // Supabase client deve incluir apikey
   const { data } = await supabase
     .from('courses')
     .select('*'); // apikey adicionado automaticamente
   ```

---

## Performance

### Como melhorar o tempo de carregamento?

**Otimizações**:

1. **Code Splitting**:
   ```typescript
   const HeavyComponent = lazy(() => import('./HeavyComponent'));
   ```

2. **Image Optimization**:
   - Usar WebP em vez de PNG/JPG
   - Lazy loading: `<img loading="lazy" />`
   - Comprimir imagens antes de upload

3. **Prefetching**:
   ```typescript
   // Prefetch ao hover
   <Link 
     to="/course/123"
     onMouseEnter={() => queryClient.prefetchQuery(['course', '123'])}
   >
     Ver Curso
   </Link>
   ```

4. **Memoization**:
   ```typescript
   const sortedCourses = useMemo(() => 
     [...courses].sort((a, b) => a.title.localeCompare(b.title)),
     [courses]
   );
   ```

5. **Debounce em buscas**:
   ```typescript
   const debouncedSearch = useDebounce(searchTerm, 500);
   ```

---

### Como reduzir o tamanho do bundle?

1. **Analisar bundle**:
   ```bash
   npm run build -- --mode analyze
   ```

2. **Tree shaking**:
   ```typescript
   // ❌ Ruim: Importa tudo
   import * as lodash from 'lodash';

   // ✅ Bom: Importa apenas o necessário
   import { debounce } from 'lodash-es';
   ```

3. **Dynamic imports**:
   ```typescript
   // Carregar biblioteca apenas quando necessário
   const loadChartLibrary = async () => {
     const { Chart } = await import('chart.js');
     return Chart;
   };
   ```

4. **Remover dependências não usadas**:
   ```bash
   npm uninstall unused-package
   ```

---

## Segurança

### Como proteger rotas?

Use os guards de rota:

```typescript
import { ProtectedRoute } from '@/components/auth/RouteGuards';

<Route 
  path="/tenant/*" 
  element={
    <ProtectedRoute requiredRoles={['tenant_admin']}>
      <TenantLayout />
    </ProtectedRoute>
  } 
/>
```

---

### Como prevenir SQL Injection?

**Resposta**: Você não precisa se preocupar!

Supabase usa **prepared statements** automaticamente. Todos os parâmetros são escapados:

```typescript
// Seguro - Supabase escapa automaticamente
const { data } = await supabase
  .from('courses')
  .select('*')
  .eq('title', userInput); // userInput é escapado
```

**NUNCA** construa queries SQL manualmente com concatenação de strings.

---

### Como armazenar dados sensíveis?

**Senhas**:
- Nunca armazene senhas em plain text
- Supabase Auth usa bcrypt automaticamente

**Tokens/API Keys**:
- Armazene em variáveis de ambiente (`.env`)
- NUNCA commite `.env` no Git
- Use secrets do CI/CD

**Dados de Pagamento**:
- NUNCA armazene números de cartão
- Use gateway de pagamento (Stripe, Mercado Pago)
- Armazene apenas tokens/IDs de transação

---

## Integração

### Como integrar com gateway de pagamento?

**Exemplo com Stripe**:

1. Instalar SDK:
   ```bash
   npm install @stripe/stripe-js
   ```

2. Criar Edge Function:
   ```typescript
   // supabase/functions/create-checkout/index.ts
   import Stripe from 'stripe';

   const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY')!);

   serve(async (req) => {
     const { priceId, userId } = await req.json();

     const session = await stripe.checkout.sessions.create({
       customer: userId,
       line_items: [{ price: priceId, quantity: 1 }],
       mode: 'subscription',
       success_url: 'https://app.com/success',
       cancel_url: 'https://app.com/cancel',
     });

     return new Response(JSON.stringify({ url: session.url }));
   });
   ```

3. Chamar do frontend:
   ```typescript
   const { data } = await supabase.functions.invoke('create-checkout', {
     body: { priceId: 'price_xxx', userId: user.id },
   });

   window.location.href = data.url; // Redirecionar para Stripe
   ```

4. Configurar webhook para confirmar pagamento

Ver [API e Integrações](./API_INTEGRATIONS.md) para mais detalhes.

---

### Como integrar com serviço de email?

**Exemplo com SendGrid**:

1. Criar Edge Function:
   ```typescript
   // supabase/functions/send-email/index.ts
   serve(async (req) => {
     const { to, subject, html } = await req.json();

     await fetch('https://api.sendgrid.com/v3/mail/send', {
       method: 'POST',
       headers: {
         'Authorization': `Bearer ${Deno.env.get('SENDGRID_API_KEY')}`,
         'Content-Type': 'application/json',
       },
       body: JSON.stringify({
         personalizations: [{ to: [{ email: to }] }],
         from: { email: 'noreply@netbeleza.com' },
         subject,
         content: [{ type: 'text/html', value: html }],
       }),
     });

     return new Response(JSON.stringify({ sent: true }));
   });
   ```

2. Chamar do frontend:
   ```typescript
   await supabase.functions.invoke('send-email', {
     body: {
       to: user.email,
       subject: 'Bem-vindo ao NetBeleza',
       html: '<h1>Olá!</h1><p>Bem-vindo à plataforma.</p>',
     },
   });
   ```

---

## Customização

### Como adicionar um novo idioma?

1. Adicionar traduções em `src/lib/i18n.ts`:
   ```typescript
   const resources = {
     'pt-BR': { translation: { /* ... */ } },
     'en': { translation: { /* ... */ } },
     'es': { translation: { /* ... */ } },
     'fr': { // Novo idioma
       translation: {
         welcome: 'Bienvenue',
         courses: 'Cours',
         // ...
       },
     },
   };
   ```

2. Adicionar opção no `LanguageSelector`:
   ```typescript
   const languages = [
     { code: 'pt-BR', label: 'Português' },
     { code: 'en', label: 'English' },
     { code: 'es', label: 'Español' },
     { code: 'fr', label: 'Français' }, // Novo
   ];
   ```

3. Testar:
   ```typescript
   i18n.changeLanguage('fr');
   ```

---

### Como adicionar uma nova categoria de curso?

1. Adicionar em `categoryLabels`:
   ```typescript
   // src/pages/Landing.tsx e Home.tsx
   const categoryLabels: Record<string, string> = {
     // ... existentes
     'podologia': 'Podologia', // Nova categoria
   };
   ```

2. Adicionar no enum do banco (se necessário):
   ```sql
   -- Migration
   ALTER TABLE courses
   DROP CONSTRAINT IF EXISTS courses_category_check;

   ALTER TABLE courses
   ADD CONSTRAINT courses_category_check
   CHECK (category IN (
     'coloracao', 'cortes', 'penteados', 'podologia' -- Nova
   ));
   ```

3. Adicionar tradução:
   ```typescript
   // i18n
   categories: {
     podologia: 'Podologia',
   }
   ```

---

### Como customizar o tema (cores)?

**Via Tenant Branding** (recomendado):
- Tenant admin acessa `/tenant/branding`
- Seleciona cores via color picker
- Salva e aplica automaticamente

**Via CSS** (global):

```css
/* src/index.css */
:root {
  --primary: 280 100% 70%;        /* HSL format */
  --secondary: 240 100% 60%;
  --accent: 340 100% 50%;
}

.dark {
  --primary: 280 100% 60%;
  --secondary: 240 100% 50%;
  --accent: 340 100% 40%;
}
```

---

## Migração e Upgrade

### Como migrar de outro LMS?

**Passos**:

1. **Exportar dados do LMS antigo**:
   - Usuários (CSV)
   - Cursos (JSON/CSV)
   - Progresso dos alunos

2. **Criar scripts de importação**:
   ```typescript
   // scripts/import-users.ts
   async function importUsers(csvFile: string) {
     const users = parseCSV(csvFile);
     
     for (const user of users) {
       await supabase.auth.admin.createUser({
         email: user.email,
         password: generateRandomPassword(),
         email_confirm: true,
       });
     }
   }
   ```

3. **Importar para Supabase**:
   ```bash
   node scripts/import-users.ts users.csv
   node scripts/import-courses.ts courses.json
   ```

4. **Validar dados**:
   - Verificar contagens
   - Testar login de usuários
   - Verificar cursos visíveis

---

### Como atualizar versão do Supabase?

**Supabase gerencia atualizações automaticamente**:
- Updates de segurança: Automáticos
- Updates de features: Notificação no dashboard
- Breaking changes: Comunicado com antecedência

**Atualizar cliente JavaScript**:

```bash
npm update @supabase/supabase-js

# Verificar versão
npm list @supabase/supabase-js

# Regenerar tipos
supabase gen types typescript --local > src/integrations/supabase/types.ts
```

---

## Escalabilidade

### Quando fazer upgrade do plano Supabase?

**Sinais de que precisa upgrade**:

1. **Atingindo limites**:
   - Database size > 500MB (free)
   - Bandwidth > 2GB/mês (free)
   - Realtime connections > 100 (free)

2. **Performance degradada**:
   - Queries lentas
   - Timeout frequente
   - Conexões rejeitadas

3. **Necessidades avançadas**:
   - Point-in-time recovery
   - Read replicas
   - Suporte prioritário

**Planos Supabase**:
- **Free**: $0/mês - Para testes
- **Pro**: $25/mês - Produção pequena/média
- **Team**: $599/mês - Produção grande
- **Enterprise**: Custom - Grandes corporações

---

### Como escalar para milhares de usuários?

**Otimizações**:

1. **Database**:
   - Adicionar índices em queries frequentes
   - Usar materialized views para agregações
   - Configurar connection pooling

2. **Frontend**:
   - Habilitar CDN global
   - Otimizar bundle size
   - Implementar lazy loading agressivo

3. **Cache**:
   - Aumentar stale time do TanStack Query
   - Implementar Redis para cache de API
   - Usar CDN para assets estáticos

4. **Infraestrutura**:
   - Upgrade para plano Pro/Team do Supabase
   - Configurar read replicas
   - Implementar load balancer (se necessário)

---

## Manutenção

### Com que frequência atualizar dependências?

**Recomendação**:
- **Patches** (bug fixes): Semanalmente
- **Minors** (novas features): Mensalmente
- **Majors** (breaking changes): A cada 3-6 meses

**Processo**:

```bash
# Verificar updates disponíveis
npm outdated

# Atualizar patches e minors
npm update

# Atualizar majors (com cuidado)
npm install react@latest react-dom@latest

# Testar após atualização
npm run test
npm run build
```

---

### Como fazer backup do banco?

**Automático** (Supabase):
- Backups diários automáticos
- Retenção: 7 dias (free), 30 dias (pro)

**Manual**:

```bash
# Via Supabase Dashboard
# Database → Backups → Download

# Via CLI
supabase db dump -f backup.sql

# Restore
supabase db reset
psql -h db.xxx.supabase.co -U postgres -d postgres < backup.sql
```

---

## Suporte

### Onde obter ajuda?

**Documentação**:
- [NetBeleza Docs](./README.md) (este repositório)
- [Supabase Docs](https://supabase.com/docs)
- [React Docs](https://react.dev)

**Comunidades**:
- [Supabase Discord](https://discord.supabase.com)
- [React Brasil (Telegram)](https://t.me/reactbrasil)
- Stack Overflow

**Suporte Direto**:
- Email: suporte@netbeleza.com (se configurado)
- Chat: Dentro da plataforma (/app/help)

---

### Como reportar um bug?

1. **Verificar se já foi reportado**:
   - Buscar em Issues do GitHub

2. **Coletar informações**:
   - Descrição do problema
   - Passos para reproduzir
   - Comportamento esperado vs atual
   - Screenshots/vídeos
   - Console logs
   - Navegador e versão
   - Sistema operacional

3. **Criar issue no GitHub**:
   ```markdown
   **Descrição**
   Ao tentar fazer upload de vídeo, recebo erro "Upload failed"

   **Passos para reproduzir**
   1. Login como creator
   2. Criar novo curso
   3. Adicionar aula
   4. Selecionar vídeo (100MB, mp4)
   5. Clicar em "Upload"

   **Comportamento esperado**
   Vídeo deve fazer upload com barra de progresso

   **Comportamento atual**
   Erro após 30 segundos: "Upload failed"

   **Ambiente**
   - Navegador: Chrome 120
   - OS: Windows 11
   - Versão: 1.2.3

   **Console logs**
   ```
   Error: Network timeout
   ```
   ```

---

### Como contribuir com o projeto?

1. **Fork o repositório**
2. **Criar branch**: `git checkout -b feature/minha-feature`
3. **Fazer mudanças**
4. **Testar**: `npm run test && npm run lint`
5. **Commit**: `git commit -m "feat: adicionar funcionalidade X"`
6. **Push**: `git push origin feature/minha-feature`
7. **Abrir Pull Request** no GitHub
8. **Aguardar review**

**Diretrizes**:
- Seguir convenções de código
- Adicionar testes para novas features
- Atualizar documentação se necessário
- Manter commits pequenos e focados

---

## Glossário Técnico

| Termo | Significado |
|-------|-------------|
| **SPA** | Single Page Application - App que carrega uma vez e navega sem reload |
| **SSR** | Server-Side Rendering - Renderização no servidor |
| **CSR** | Client-Side Rendering - Renderização no navegador |
| **PWA** | Progressive Web App - App web que funciona como nativo |
| **RLS** | Row Level Security - Segurança em nível de linha no PostgreSQL |
| **JWT** | JSON Web Token - Token de autenticação |
| **BaaS** | Backend as a Service - Backend gerenciado (ex: Supabase) |
| **CDN** | Content Delivery Network - Rede de distribuição de conteúdo |
| **HMR** | Hot Module Replacement - Atualização sem reload |
| **Tree Shaking** | Remoção de código não usado no bundle |
| **Code Splitting** | Dividir código em chunks menores |
| **Lazy Loading** | Carregar recursos sob demanda |
| **Debounce** | Atrasar execução até parar de receber eventos |
| **Throttle** | Limitar frequência de execução |
| **Memoization** | Cache de resultados de funções |
| **Optimistic Update** | Atualizar UI antes de confirmar com servidor |
| **Stale-While-Revalidate** | Retornar cache e atualizar em background |

---

## Recursos Úteis

### Ferramentas Online

- [Supabase Dashboard](https://app.supabase.com) - Gerenciar banco e serviços
- [Lovable Dashboard](https://lovable.dev) - Gerenciar deploys
- [Can I Use](https://caniuse.com) - Verificar compatibilidade de features
- [Lighthouse](https://pagespeed.web.dev) - Testar performance
- [PWA Builder](https://www.pwabuilder.com) - Gerar assets PWA

### Bibliotecas Úteis

```bash
# Validação de formulários
npm install react-hook-form zod @hookform/resolvers

# Manipulação de datas
npm install date-fns

# Formatação de moeda
npm install currency.js

# Geração de PDFs
npm install jspdf

# QR Code
npm install qrcode.react

# Drag and drop
npm install @dnd-kit/core @dnd-kit/sortable
```

---

## Próximos Passos

Após ler esta documentação:

1. [ ] Configurar ambiente de desenvolvimento
2. [ ] Explorar código-fonte
3. [ ] Criar tenant de teste
4. [ ] Criar curso de exemplo
5. [ ] Testar fluxo completo de usuário
6. [ ] Personalizar branding
7. [ ] Fazer primeiro deploy

**Dúvidas?** Consulte os outros documentos:
- [Especificações Técnicas](./TECHNICAL_SPECS.md)
- [Especificações de Negócio](./BUSINESS_SPECS.md)
- [Arquitetura](./ARCHITECTURE.md)
- [Modelo de Dados](./DATA_MODEL.md)
- [Fluxos de Trabalho](./WORKFLOWS.md)

---

**Última Atualização**: 15 de Março de 2026
