# Segurança e Conformidade - NetBeleza

## Visão Geral de Segurança

NetBeleza implementa múltiplas camadas de segurança para proteger dados de usuários e garantir isolamento entre tenants.

---

## Autenticação e Autorização

### Sistema de Autenticação

**Provider**: Supabase Auth (GoTrue)

**Métodos Suportados**:
- Email/Password (implementado)
- OAuth (Google, GitHub, etc.) - planejado
- Magic Link - planejado
- Phone/SMS - planejado

**Características**:
- Senhas hasheadas com bcrypt (cost factor: 10)
- Tokens JWT com expiração de 1 hora
- Refresh tokens com expiração de 30 dias
- Auto-refresh de tokens
- Session persistente no localStorage

---

### Tokens JWT

**Estrutura**:

```json
{
  "sub": "user-uuid",
  "email": "usuario@exemplo.com",
  "role": "authenticated",
  "iat": 1710504000,
  "exp": 1710507600
}
```

**Validação**:
- Assinatura verificada com secret key
- Expiração verificada automaticamente
- Refresh automático antes de expirar

---

### Sistema de Roles (RBAC)

**Hierarquia de Privilégios**:

```
super_admin (Nível 6 - Máximo)
    │
    ├─ Acesso: Tudo
    └─ Pode: Gerenciar plataforma inteira
    
developer_admin (Nível 5)
    │
    ├─ Acesso: DevOps
    └─ Pode: Monitorar e debugar
    
tenant_admin (Nível 4)
    │
    ├─ Acesso: Tenant completo
    └─ Pode: Gerenciar usuários, branding, conteúdo
    
collaborator (Nível 3)
    │
    ├─ Acesso: Área de criador
    └─ Pode: Criar cursos, ver analytics próprios
    
company (Nível 2)
    │
    ├─ Acesso: Área de marca
    └─ Pode: Gerenciar produtos
    
subscriber (Nível 1 - Mínimo)
    │
    ├─ Acesso: Área do assinante
    └─ Pode: Assistir cursos, comprar mentorias
```

**Verificação de Permissões**:

```typescript
// Frontend
if (hasRole('tenant_admin')) {
  // Permitir ação
}

// Backend (RLS)
CREATE POLICY "only_admins"
  ON courses FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid()
        AND role IN ('tenant_admin', 'super_admin')
    )
  );
```

---

## Row Level Security (RLS)

### Princípios

1. **Todas as tabelas multi-tenant têm RLS habilitado**
2. **Políticas aplicadas automaticamente em todas as queries**
3. **Impossível bypassar RLS via API pública**
4. **Apenas funções SECURITY DEFINER podem bypassar (com cuidado)**

---

### Políticas Padrão

#### Isolamento de Tenant

```sql
-- SELECT: Usuários veem apenas dados do seu tenant
CREATE POLICY "tenant_isolation_select"
  ON courses FOR SELECT
  USING (
    tenant_id IN (
      SELECT tenant_id 
      FROM user_roles 
      WHERE user_id = auth.uid()
    )
  );

-- INSERT: Usuários criam apenas no seu tenant
CREATE POLICY "tenant_isolation_insert"
  ON courses FOR INSERT
  WITH CHECK (
    tenant_id IN (
      SELECT tenant_id 
      FROM user_roles 
      WHERE user_id = auth.uid()
    )
  );

-- UPDATE: Usuários atualizam apenas no seu tenant
CREATE POLICY "tenant_isolation_update"
  ON courses FOR UPDATE
  USING (
    tenant_id IN (
      SELECT tenant_id 
      FROM user_roles 
      WHERE user_id = auth.uid()
    )
  );

-- DELETE: Apenas admins podem deletar
CREATE POLICY "only_admins_delete"
  ON courses FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid()
        AND role IN ('tenant_admin', 'super_admin')
        AND tenant_id = courses.tenant_id
    )
  );
```

---

#### Propriedade de Recursos

```sql
-- Usuários editam apenas seus próprios recursos
CREATE POLICY "users_own_profile"
  ON profiles FOR UPDATE
  USING (id = auth.uid());

-- Criadores editam apenas seus próprios cursos
CREATE POLICY "creators_own_courses"
  ON courses FOR UPDATE
  USING (creator_id = auth.uid());
```

---

### Funções de Segurança

```sql
-- Obter tenant_id do usuário atual
CREATE FUNCTION get_current_tenant_id()
RETURNS UUID
SECURITY DEFINER
SET search_path = public
LANGUAGE sql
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
SET search_path = public
LANGUAGE sql
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM user_roles 
    WHERE user_id = auth.uid() 
      AND role = required_role
  );
$$;

-- Verificar se usuário pertence ao tenant
CREATE FUNCTION belongs_to_tenant(tenant_uuid UUID)
RETURNS BOOLEAN
SECURITY DEFINER
SET search_path = public
LANGUAGE sql
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM user_roles 
    WHERE user_id = auth.uid() 
      AND tenant_id = tenant_uuid
  );
$$;
```

---

## Segurança de Storage

### Políticas de Buckets

#### user-avatars

```sql
-- Usuários podem fazer upload do próprio avatar
CREATE POLICY "Users can upload own avatar"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'user-avatars' 
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Todos podem visualizar avatares
CREATE POLICY "Avatars are publicly accessible"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'user-avatars');

-- Usuários podem atualizar próprio avatar
CREATE POLICY "Users can update own avatar"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'user-avatars'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
```

---

#### course-videos

```sql
-- Apenas criadores podem fazer upload
CREATE POLICY "Creators can upload videos"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'course-videos'
    AND EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid()
        AND role IN ('collaborator', 'tenant_admin', 'super_admin')
    )
  );

-- Apenas usuários do tenant podem visualizar
CREATE POLICY "Tenant users can view videos"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'course-videos'
    AND (
      -- Verificar se vídeo pertence a curso do tenant do usuário
      EXISTS (
        SELECT 1 FROM lessons l
        JOIN course_modules cm ON cm.id = l.module_id
        JOIN courses c ON c.id = cm.course_id
        WHERE l.video_url LIKE '%' || name
          AND c.tenant_id IN (
            SELECT tenant_id FROM user_roles WHERE user_id = auth.uid()
          )
      )
    )
  );
```

---

### Limites de Upload

```typescript
// Configuração no Supabase Dashboard
{
  "fileSizeLimit": 5242880,  // 5MB (padrão)
  "allowedMimeTypes": [
    "video/mp4",
    "video/webm",
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf"
  ]
}
```

**Validação no Frontend**:

```typescript
function validateFile(file: File): { valid: boolean; error?: string } {
  const MAX_SIZE = 5 * 1024 * 1024 * 1024; // 5GB para vídeos
  const ALLOWED_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];

  if (file.size > MAX_SIZE) {
    return { valid: false, error: 'Arquivo muito grande (máx: 5GB)' };
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return { valid: false, error: 'Formato não suportado' };
  }

  return { valid: true };
}
```

---

## Proteção contra Ataques

### 1. SQL Injection

**Proteção**: Supabase usa prepared statements automaticamente

```typescript
// ✅ SEGURO - Parâmetros escapados automaticamente
const { data } = await supabase
  .from('courses')
  .select('*')
  .eq('title', userInput); // Escapado automaticamente

// ❌ NUNCA FAÇA ISSO
const query = `SELECT * FROM courses WHERE title = '${userInput}'`;
```

---

### 2. XSS (Cross-Site Scripting)

**Proteção**: React escapa automaticamente

```typescript
// ✅ SEGURO - React escapa HTML
<div>{userInput}</div>

// ⚠️ CUIDADO - Precisa sanitizar
import DOMPurify from 'dompurify';

<div dangerouslySetInnerHTML={{ 
  __html: DOMPurify.sanitize(userInput) 
}} />
```

**Sanitização**:

```typescript
import DOMPurify from 'dompurify';

function sanitizeHTML(dirty: string): string {
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br', 'ul', 'ol', 'li'],
    ALLOWED_ATTR: ['href', 'target', 'rel'],
    ALLOWED_URI_REGEXP: /^(?:(?:https?):)/i,
  });
}
```

---

### 3. CSRF (Cross-Site Request Forgery)

**Proteção**: JWT tokens em header (não em cookies)

```typescript
// Supabase envia token no header Authorization
// Não usa cookies, então CSRF não é possível
const { data } = await supabase
  .from('courses')
  .select('*');
// Header: Authorization: Bearer <jwt_token>
```

---

### 4. Clickjacking

**Proteção**: Header X-Frame-Options

```typescript
// vite.config.ts
export default defineConfig({
  server: {
    headers: {
      'X-Frame-Options': 'DENY',
    },
  },
});
```

**Ou via CSP**:

```
Content-Security-Policy: frame-ancestors 'none'
```

---

### 5. DDoS e Rate Limiting

**Proteção Nativa do Supabase**:
- 100 requisições/segundo por IP (free tier)
- Aumenta em planos pagos

**Proteção Adicional** (Cloudflare):

```typescript
// Implementar rate limiting custom
const rateLimiter = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(userId: string, limit = 100, windowMs = 60000): boolean {
  const now = Date.now();
  const record = rateLimiter.get(userId);

  if (!record || now > record.resetAt) {
    rateLimiter.set(userId, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (record.count >= limit) {
    return false; // Limite excedido
  }

  record.count++;
  return true;
}
```

---

## Segurança de Dados

### Criptografia

#### Em Trânsito

- **HTTPS**: Todas as comunicações criptografadas (TLS 1.3)
- **WebSocket**: WSS (WebSocket Secure)
- **Certificado**: Let's Encrypt (renovação automática)

#### Em Repouso

- **Banco de Dados**: Criptografia AES-256 (AWS RDS)
- **Storage**: Criptografia AES-256 (AWS S3)
- **Backups**: Criptografados

---

### Dados Sensíveis

#### O que NUNCA armazenar

- ❌ Senhas em plain text
- ❌ Números de cartão de crédito
- ❌ CVV de cartões
- ❌ Tokens de API em código
- ❌ Chaves privadas

#### O que armazenar com segurança

- ✅ Senhas: Hasheadas (bcrypt via Supabase Auth)
- ✅ Tokens de pagamento: IDs de transação (não dados do cartão)
- ✅ API keys: Variáveis de ambiente + secrets management
- ✅ Dados pessoais: Com consentimento e conforme LGPD

---

### Anonimização e Pseudonimização

```sql
-- Anonimizar dados para analytics
CREATE VIEW analytics_anonymous AS
SELECT 
  md5(user_id::text) as user_hash,  -- Pseudonimizar user_id
  course_id,
  DATE_TRUNC('day', viewed_at) as view_date,  -- Remover timestamp exato
  duration_seconds
FROM course_views;

-- Deletar dados pessoais (LGPD - direito ao esquecimento)
CREATE FUNCTION anonymize_user(_user_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Anonimizar perfil
  UPDATE profiles
  SET 
    full_name = 'Usuário Anônimo',
    email = md5(_user_id::text) || '@anonimizado.com',
    phone = NULL,
    avatar_url = NULL,
    bio = NULL,
    deleted_at = NOW()
  WHERE id = _user_id;

  -- Manter dados de analytics (anonimizados)
  -- Não deletar enrollments, course_views, etc.
END;
$$;
```

---

## Conformidade com LGPD

### Princípios Implementados

1. **Consentimento**: Usuário aceita termos ao se cadastrar
2. **Finalidade**: Dados usados apenas para operação da plataforma
3. **Necessidade**: Coletamos apenas dados necessários
4. **Transparência**: Política de privacidade clara
5. **Segurança**: Múltiplas camadas de proteção
6. **Acesso**: Usuário pode visualizar seus dados
7. **Correção**: Usuário pode editar seus dados
8. **Exclusão**: Usuário pode solicitar exclusão (direito ao esquecimento)

---

### Direitos do Titular

#### 1. Direito de Acesso

```typescript
// Endpoint: GET /api/user/data
async function getUserData(userId: string) {
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  const { data: enrollments } = await supabase
    .from('enrollments')
    .select('*, course:courses(title)')
    .eq('user_id', userId);

  return {
    profile,
    enrollments,
    // ... outros dados
  };
}
```

---

#### 2. Direito de Correção

```typescript
// Usuário pode editar próprio perfil
const { error } = await supabase
  .from('profiles')
  .update({
    full_name: 'Novo Nome',
    phone: '11999999999',
  })
  .eq('id', userId);
```

---

#### 3. Direito ao Esquecimento

```typescript
// Anonimizar dados do usuário
const { error } = await supabase
  .rpc('anonymize_user', { _user_id: userId });

// Ou deletar completamente (cuidado com referências)
const { error } = await supabase.auth.admin.deleteUser(userId);
```

---

### Política de Retenção de Dados

| Tipo de Dado | Retenção | Motivo |
|--------------|----------|--------|
| **Dados de cadastro** | Enquanto conta ativa | Operação da plataforma |
| **Progresso de cursos** | Enquanto conta ativa | Funcionalidade essencial |
| **Logs de acesso** | 90 dias | Segurança e auditoria |
| **Backups** | 7-30 dias | Disaster recovery |
| **Dados de pagamento** | 5 anos | Obrigação fiscal |
| **Dados anonimizados** | Indefinido | Analytics |

---

## Auditoria e Logging

### Logs de Auditoria

```sql
-- Tabela de audit logs
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  tenant_id UUID REFERENCES tenants(id),
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id UUID,
  old_values JSONB,
  new_values JSONB,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Trigger para logar mudanças sensíveis
CREATE FUNCTION log_audit()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO audit_logs (
    user_id,
    tenant_id,
    action,
    resource_type,
    resource_id,
    old_values,
    new_values
  ) VALUES (
    auth.uid(),
    NEW.tenant_id,
    TG_OP,
    TG_TABLE_NAME,
    NEW.id,
    to_jsonb(OLD),
    to_jsonb(NEW)
  );
  
  RETURN NEW;
END;
$$;

-- Aplicar em tabelas críticas
CREATE TRIGGER audit_courses
  AFTER INSERT OR UPDATE OR DELETE ON courses
  FOR EACH ROW EXECUTE FUNCTION log_audit();
```

---

### Logs de Acesso

```typescript
// Registrar acesso a recursos sensíveis
async function logAccess(action: string, resourceId: string) {
  await supabase.from('access_logs').insert({
    user_id: user.id,
    action,
    resource_id: resourceId,
    ip_address: await getClientIP(),
    user_agent: navigator.userAgent,
  });
}

// Uso
await logAccess('view_course', courseId);
await logAccess('download_certificate', certificateId);
```

---

## Segurança de API

### Headers de Segurança

```typescript
// Configurar em produção (CDN/Hosting)
const securityHeaders = {
  // Prevenir MIME sniffing
  'X-Content-Type-Options': 'nosniff',
  
  // Prevenir clickjacking
  'X-Frame-Options': 'DENY',
  
  // XSS protection (legacy, mas ainda útil)
  'X-XSS-Protection': '1; mode=block',
  
  // Controlar referrer
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  
  // Content Security Policy
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: https: blob:",
    "connect-src 'self' https://*.supabase.co wss://*.supabase.co",
    "frame-ancestors 'none'",
  ].join('; '),
  
  // Permissions Policy
  'Permissions-Policy': [
    'geolocation=()',
    'microphone=()',
    'camera=()',
    'payment=()',
  ].join(', '),
  
  // HSTS (HTTPS obrigatório)
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
};
```

---

### Validação de Input

**Sempre validar no backend (RLS) E frontend**:

```typescript
import * as z from 'zod';

// Schema de validação
const createCourseSchema = z.object({
  title: z.string()
    .min(3, 'Título muito curto')
    .max(100, 'Título muito longo')
    .regex(/^[a-zA-Z0-9\s\-]+$/, 'Caracteres inválidos'),
  
  description: z.string()
    .max(5000, 'Descrição muito longa')
    .optional(),
  
  category: z.enum([
    'coloracao', 'cortes', 'penteados', /* ... */
  ]),
  
  price: z.number()
    .min(0, 'Preço não pode ser negativo')
    .max(10000, 'Preço muito alto'),
  
  email: z.string().email('Email inválido'),
  
  url: z.string().url('URL inválida'),
});

// Validar antes de enviar
try {
  const validated = createCourseSchema.parse(userInput);
  // Enviar para API
} catch (error) {
  if (error instanceof z.ZodError) {
    console.error('Erros de validação:', error.errors);
  }
}
```

---

### Sanitização de Output

```typescript
import DOMPurify from 'dompurify';

// Sanitizar HTML antes de renderizar
function SafeHTML({ html }: { html: string }) {
  const clean = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br', 'ul', 'ol', 'li'],
    ALLOWED_ATTR: ['href', 'target', 'rel'],
  });

  return <div dangerouslySetInnerHTML={{ __html: clean }} />;
}
```

---

## Segurança de Sessão

### Configuração

```typescript
// src/integrations/supabase/client.ts
export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    storage: localStorage,           // Armazenar session
    persistSession: true,            // Persistir entre reloads
    autoRefreshToken: true,          // Refresh automático
    detectSessionInUrl: true,        // Detectar token na URL (OAuth)
  },
});
```

---

### Timeout de Sessão

```typescript
// Implementar timeout de inatividade
let inactivityTimer: NodeJS.Timeout;

function resetInactivityTimer() {
  clearTimeout(inactivityTimer);
  
  // 30 minutos de inatividade
  inactivityTimer = setTimeout(() => {
    supabase.auth.signOut();
    toast.info('Sessão expirada por inatividade');
    navigate('/auth');
  }, 30 * 60 * 1000);
}

// Resetar timer em qualquer interação
useEffect(() => {
  const events = ['mousedown', 'keydown', 'scroll', 'touchstart'];
  
  events.forEach(event => {
    window.addEventListener(event, resetInactivityTimer);
  });

  resetInactivityTimer();

  return () => {
    events.forEach(event => {
      window.removeEventListener(event, resetInactivityTimer);
    });
    clearTimeout(inactivityTimer);
  };
}, []);
```

---

## Segurança de Senhas

### Requisitos Mínimos

```typescript
const passwordSchema = z.string()
  .min(8, 'Senha deve ter no mínimo 8 caracteres')
  .regex(/[A-Z]/, 'Deve conter letra maiúscula')
  .regex(/[a-z]/, 'Deve conter letra minúscula')
  .regex(/[0-9]/, 'Deve conter número')
  .regex(/[^A-Za-z0-9]/, 'Deve conter caractere especial');
```

---

### Verificação de Senha Comprometida

```typescript
import { sha1 } from 'crypto-hash';

async function isPasswordCompromised(password: string): Promise<boolean> {
  // Usar API Have I Been Pwned
  const hash = await sha1(password);
  const prefix = hash.substring(0, 5);
  const suffix = hash.substring(5).toUpperCase();

  const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`);
  const text = await response.text();

  return text.includes(suffix);
}

// Uso no cadastro
if (await isPasswordCompromised(password)) {
  toast.error('Esta senha foi comprometida em vazamentos. Escolha outra.');
  return;
}
```

---

## Proteção de Dados Pessoais

### Minimização de Dados

**Coletar apenas o necessário**:

```typescript
// ❌ Ruim: Coletar dados desnecessários
interface UserProfile {
  cpf: string;
  rg: string;
  mother_name: string;
  // ... muitos campos desnecessários
}

// ✅ Bom: Apenas o essencial
interface UserProfile {
  full_name: string;
  email: string;
  phone?: string;  // Opcional
}
```

---

### Consentimento

```typescript
// Termos de uso e política de privacidade
interface ConsentRecord {
  user_id: string;
  terms_accepted: boolean;
  terms_version: string;
  privacy_accepted: boolean;
  privacy_version: string;
  marketing_consent: boolean;
  accepted_at: string;
  ip_address: string;
}

// Registrar consentimento
async function recordConsent(userId: string, consents: ConsentRecord) {
  await supabase.from('user_consents').insert({
    user_id: userId,
    ...consents,
    ip_address: await getClientIP(),
  });
}
```

---

### Portabilidade de Dados

```typescript
// Exportar todos os dados do usuário (LGPD)
async function exportUserData(userId: string) {
  const profile = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  const enrollments = await supabase
    .from('enrollments')
    .select('*, course:courses(title, category)')
    .eq('user_id', userId);

  const progress = await supabase
    .from('lesson_progress')
    .select('*, lesson:lessons(title)')
    .eq('user_id', userId);

  const data = {
    profile: profile.data,
    enrollments: enrollments.data,
    progress: progress.data,
    exported_at: new Date().toISOString(),
  };

  // Gerar JSON para download
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json',
  });
  
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `meus-dados-${userId}.json`;
  a.click();
}
```

---

## Segurança de Infraestrutura

### Supabase Security

**Recursos Nativos**:
- Database em VPC isolada
- Backups automáticos criptografados
- Logs de auditoria
- IP allowlist (planos superiores)
- 2FA para acesso ao dashboard

**Configurações Recomendadas**:

1. **Habilitar 2FA** no Supabase Dashboard
2. **Configurar IP allowlist** (produção)
3. **Rotacionar API keys** periodicamente
4. **Monitorar logs** de acesso suspeito
5. **Configurar alertas** para atividades anormais

---

### Secrets Management

**NUNCA** commitar secrets no Git:

```bash
# .gitignore
.env
.env.local
.env.production
*.key
*.pem
secrets/
```

**Usar variáveis de ambiente**:

```typescript
// ✅ Bom
const apiKey = import.meta.env.VITE_API_KEY;

// ❌ Ruim
const apiKey = 'sk_live_abc123...';
```

**Rotacionar secrets regularmente**:
- API keys: A cada 90 dias
- JWT secrets: A cada 180 dias
- Database passwords: A cada 180 dias

---

## Testes de Segurança

### Checklist de Segurança

```
✅ RLS habilitado em todas as tabelas multi-tenant
✅ Políticas RLS testadas para cada role
✅ Inputs validados (frontend + backend)
✅ Outputs sanitizados (XSS prevention)
✅ HTTPS obrigatório em produção
✅ Secrets não commitados no Git
✅ Headers de segurança configurados
✅ Rate limiting implementado
✅ Logs de auditoria habilitados
✅ Backups automáticos configurados
✅ 2FA habilitado para admins
✅ Política de privacidade publicada
✅ Termos de uso publicados
✅ Consentimento de cookies implementado
```

---

### Testes de Penetração

**Ferramentas**:

1. **OWASP ZAP**: Scanner de vulnerabilidades
   ```bash
   docker run -t owasp/zap2docker-stable zap-baseline.py -t https://netbeleza.lovable.app
   ```

2. **SQLMap**: Testar SQL injection
   ```bash
   sqlmap -u "https://api.supabase.co/rest/v1/courses" --cookie="session=xxx"
   ```

3. **Burp Suite**: Proxy para testar requisições

**Frequência**: Trimestral ou após mudanças significativas

---

### Vulnerability Scanning

```bash
# Verificar vulnerabilidades em dependências
npm audit

# Corrigir automaticamente (quando possível)
npm audit fix

# Verificar vulnerabilidades críticas
npm audit --audit-level=high

# Gerar relatório
npm audit --json > audit-report.json
```

---

## Resposta a Incidentes

### Plano de Resposta

#### 1. Detecção

- Monitoramento automático detecta anomalia
- Alerta enviado para equipe de segurança
- Logs coletados automaticamente

#### 2. Contenção

```sql
-- Revogar acesso de usuário comprometido
UPDATE user_roles
SET is_active = false
WHERE user_id = 'compromised-user-id';

-- Invalidar todas as sessões do usuário
DELETE FROM auth.sessions
WHERE user_id = 'compromised-user-id';

-- Bloquear IP suspeito (via Supabase Dashboard)
-- Settings → API → IP Restrictions
```

#### 3. Investigação

- Analisar logs de auditoria
- Identificar escopo do incidente
- Determinar dados afetados
- Documentar timeline

#### 4. Erradicação

- Corrigir vulnerabilidade
- Aplicar patches de segurança
- Atualizar dependências
- Reforçar políticas RLS

#### 5. Recuperação

- Restaurar dados de backup (se necessário)
- Reativar serviços
- Monitorar comportamento

#### 6. Comunicação

- Notificar usuários afetados (LGPD)
- Reportar para autoridades (se necessário)
- Publicar post-mortem (interno)

---

## Boas Práticas de Segurança

### Para Desenvolvedores

1. **Nunca desabilitar RLS** (exceto para debug temporário)
2. **Sempre validar input** (frontend + backend)
3. **Usar prepared statements** (Supabase faz automaticamente)
4. **Não logar dados sensíveis** (senhas, tokens, CPF)
5. **Usar HTTPS** sempre (produção e desenvolvimento)
6. **Manter dependências atualizadas**
7. **Revisar código** antes de merge (pull requests)
8. **Escrever testes** de segurança
9. **Documentar decisões** de segurança (ADRs)
10. **Seguir princípio do menor privilégio**

---

### Para Administradores

1. **Habilitar 2FA** em todas as contas admin
2. **Usar senhas fortes** (gerenciador de senhas)
3. **Rotacionar API keys** regularmente
4. **Monitorar logs** de acesso
5. **Fazer backups** regulares
6. **Testar restore** de backups
7. **Revisar permissões** de usuários periodicamente
8. **Manter Supabase atualizado**
9. **Configurar alertas** de segurança
10. **Treinar equipe** em segurança

---

## Compliance Checklist

### LGPD (Lei Geral de Proteção de Dados)

```
✅ Política de privacidade publicada
✅ Termos de uso publicados
✅ Consentimento explícito no cadastro
✅ Direito de acesso implementado
✅ Direito de correção implementado
✅ Direito ao esquecimento implementado
✅ Portabilidade de dados implementada
✅ Notificação de incidentes (processo definido)
✅ DPO nomeado (se aplicável)
✅ Registro de tratamento de dados
✅ Avaliação de impacto (DPIA) realizada
```

---

### WCAG 2.1 (Acessibilidade)

```
✅ Contraste de cores adequado (AA)
✅ Navegação por teclado
✅ ARIA labels em elementos interativos
✅ Alt text em imagens
✅ Foco visível
✅ Tamanho de toque adequado (mobile)
✅ Textos redimensionáveis
✅ Sem dependência de cor apenas
✅ Compatibilidade com screen readers
```

---

### OWASP Top 10

| Vulnerabilidade | Status | Mitigação |
|-----------------|--------|-----------|
| **A01: Broken Access Control** | ✅ Protegido | RLS + Role-based access |
| **A02: Cryptographic Failures** | ✅ Protegido | HTTPS + AES-256 |
| **A03: Injection** | ✅ Protegido | Prepared statements |
| **A04: Insecure Design** | ✅ Protegido | Security by design |
| **A05: Security Misconfiguration** | ✅ Protegido | Security headers |
| **A06: Vulnerable Components** | ⚠️ Monitorado | npm audit regular |
| **A07: Auth Failures** | ✅ Protegido | Supabase Auth + JWT |
| **A08: Data Integrity** | ✅ Protegido | Validação + constraints |
| **A09: Logging Failures** | ✅ Protegido | Audit logs |
| **A10: SSRF** | ✅ Protegido | Não aplicável (BaaS) |

---

## Recursos de Segurança

### Documentação

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Supabase Security](https://supabase.com/docs/guides/platform/security)
- [LGPD - Lei 13.709/2018](http://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm)
- [WCAG 2.1](https://www.w3.org/WAI/WCAG21/quickref/)

### Ferramentas

- [OWASP ZAP](https://www.zaproxy.org/) - Security scanner
- [Snyk](https://snyk.io/) - Vulnerability scanner
- [Have I Been Pwned](https://haveibeenpwned.com/) - Check compromised passwords
- [SSL Labs](https://www.ssllabs.com/ssltest/) - Test SSL configuration

---

## Contato de Segurança

**Reportar vulnerabilidade**:
- Email: security@netbeleza.com
- PGP Key: [Disponível em keybase.io]

**Responsible Disclosure**:
- Reporte vulnerabilidades de forma privada
- Aguarde 90 dias antes de divulgação pública
- Reconhecimento em hall of fame (se desejar)

---

**Última Atualização**: 15 de Março de 2026

---

**IMPORTANTE**: Segurança é responsabilidade de todos. Sempre questione e reporte comportamentos suspeitos.
