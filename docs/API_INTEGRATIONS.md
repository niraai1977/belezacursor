# API e Integrações - NetBeleza

## Supabase API

### Visão Geral

NetBeleza utiliza o Supabase como backend principal, que expõe automaticamente uma API REST (PostgREST) baseada no schema do banco de dados.

**Base URL**: `https://jxfmdjajcqwinnffeuvs.supabase.co`

**Autenticação**: Bearer token (JWT) no header `Authorization`

---

## Autenticação

### Endpoints de Auth

#### 1. Sign Up (Cadastro)

```typescript
const { data, error } = await supabase.auth.signUp({
  email: 'usuario@exemplo.com',
  password: 'senha_segura',
  options: {
    data: {
      full_name: 'João Silva',
    },
  },
});
```

**Response**:
```json
{
  "user": {
    "id": "uuid",
    "email": "usuario@exemplo.com",
    "created_at": "2026-03-15T12:00:00Z"
  },
  "session": {
    "access_token": "jwt_token",
    "refresh_token": "refresh_token",
    "expires_in": 3600
  }
}
```

---

#### 2. Sign In (Login)

```typescript
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'usuario@exemplo.com',
  password: 'senha_segura',
});
```

**Response**: Mesmo formato do Sign Up

---

#### 3. Sign Out (Logout)

```typescript
const { error } = await supabase.auth.signOut();
```

---

#### 4. Get Session

```typescript
const { data: { session }, error } = await supabase.auth.getSession();
```

---

#### 5. Refresh Token

```typescript
const { data, error } = await supabase.auth.refreshSession();
```

**Nota**: Refresh automático está habilitado no cliente.

---

## Database API (PostgREST)

### Estrutura de Requisição

```
GET/POST/PATCH/DELETE https://jxfmdjajcqwinnffeuvs.supabase.co/rest/v1/{table}
Headers:
  - Authorization: Bearer {jwt_token}
  - apikey: {anon_key}
  - Content-Type: application/json
```

---

### Operações CRUD

#### SELECT (Listar/Buscar)

```typescript
// Listar todos os cursos
const { data, error } = await supabase
  .from('courses')
  .select('*');

// Com filtros
const { data, error } = await supabase
  .from('courses')
  .select('*')
  .eq('tenant_id', 'tenant-uuid')
  .eq('status', 'published')
  .order('created_at', { ascending: false })
  .limit(10);

// Com joins (relacionamentos)
const { data, error } = await supabase
  .from('courses')
  .select(`
    *,
    creator:profiles(full_name, avatar_url),
    modules:course_modules(
      id,
      title,
      lessons(id, title, duration_seconds)
    )
  `);

// Com contagem
const { data, count, error } = await supabase
  .from('courses')
  .select('*', { count: 'exact' })
  .eq('tenant_id', 'tenant-uuid');

// Busca full-text
const { data, error } = await supabase
  .from('courses')
  .select('*')
  .textSearch('title', 'coloração', {
    type: 'websearch',
    config: 'portuguese',
  });

// Filtros avançados
const { data, error } = await supabase
  .from('courses')
  .select('*')
  .gte('price', 50)              // Maior ou igual
  .lte('price', 200)             // Menor ou igual
  .in('category', ['coloracao', 'cortes'])
  .not('status', 'eq', 'draft')
  .ilike('title', '%cabelo%');   // Case-insensitive LIKE
```

---

#### INSERT (Criar)

```typescript
// Inserir um registro
const { data, error } = await supabase
  .from('courses')
  .insert({
    title: 'Técnicas Avançadas de Coloração',
    description: 'Aprenda técnicas modernas',
    category: 'coloracao',
    tenant_id: 'tenant-uuid',
    creator_id: 'user-uuid',
    status: 'draft',
  })
  .select()
  .single();

// Inserir múltiplos registros
const { data, error } = await supabase
  .from('lessons')
  .insert([
    { title: 'Aula 1', module_id: 'module-uuid' },
    { title: 'Aula 2', module_id: 'module-uuid' },
    { title: 'Aula 3', module_id: 'module-uuid' },
  ])
  .select();
```

---

#### UPDATE (Atualizar)

```typescript
// Atualizar um registro
const { data, error } = await supabase
  .from('courses')
  .update({ 
    status: 'published',
    published_at: new Date().toISOString(),
  })
  .eq('id', 'course-uuid')
  .select()
  .single();

// Atualizar múltiplos registros
const { data, error } = await supabase
  .from('lessons')
  .update({ status: 'published' })
  .in('id', ['lesson-1', 'lesson-2', 'lesson-3']);

// Update com incremento
const { data, error } = await supabase
  .rpc('increment_view_count', { 
    course_id: 'course-uuid' 
  });
```

---

#### DELETE (Deletar)

```typescript
// Deletar um registro
const { error } = await supabase
  .from('courses')
  .delete()
  .eq('id', 'course-uuid');

// Deletar múltiplos registros
const { error } = await supabase
  .from('lessons')
  .delete()
  .in('id', ['lesson-1', 'lesson-2']);

// Soft delete (preferido)
const { error } = await supabase
  .from('courses')
  .update({ deleted_at: new Date().toISOString() })
  .eq('id', 'course-uuid');
```

---

## RPC (Remote Procedure Call)

### Chamar Funções do Banco

```typescript
// Função: get_user_roles
const { data, error } = await supabase
  .rpc('get_user_roles', {
    _user_id: 'user-uuid',
  });

// Função: calculate_course_progress
const { data, error } = await supabase
  .rpc('calculate_course_progress', {
    _user_id: 'user-uuid',
    _course_id: 'course-uuid',
  });
```

### Criar Nova RPC Function

```sql
-- No Supabase SQL Editor ou migration
CREATE OR REPLACE FUNCTION my_custom_function(
  param1 TEXT,
  param2 INTEGER
)
RETURNS TABLE(result_column TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT title FROM courses
  WHERE category = param1
  LIMIT param2;
END;
$$;
```

**Uso no frontend**:

```typescript
const { data, error } = await supabase
  .rpc('my_custom_function', {
    param1: 'coloracao',
    param2: 10,
  });
```

---

## Storage API

### Upload de Arquivos

#### Upload Simples

```typescript
const { data, error } = await supabase.storage
  .from('bucket-name')
  .upload('path/to/file.jpg', file, {
    cacheControl: '3600',
    upsert: false, // Falha se arquivo já existe
  });
```

---

#### Upload com Progresso (TUS)

```typescript
import * as tus from 'tus-js-client';

async function uploadWithProgress(
  file: File,
  bucketName: string,
  path: string,
  onProgress: (percent: number) => void
) {
  const session = await supabase.auth.getSession();
  const token = session.data.session?.access_token;

  return new Promise((resolve, reject) => {
    const upload = new tus.Upload(file, {
      endpoint: `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/upload/resumable`,
      retryDelays: [0, 3000, 5000, 10000, 20000],
      headers: {
        authorization: `Bearer ${token}`,
        'x-upsert': 'false',
      },
      uploadDataDuringCreation: true,
      removeFingerprintOnSuccess: true,
      metadata: {
        bucketName: bucketName,
        objectName: path,
        contentType: file.type,
        cacheControl: '3600',
      },
      chunkSize: 6 * 1024 * 1024, // 6MB
      onError: reject,
      onProgress: (bytesUploaded, bytesTotal) => {
        const percentage = (bytesUploaded / bytesTotal) * 100;
        onProgress(percentage);
      },
      onSuccess: () => resolve(upload.url),
    });

    upload.start();
  });
}
```

---

### Download de Arquivos

```typescript
// Obter URL pública
const { data } = supabase.storage
  .from('bucket-name')
  .getPublicUrl('path/to/file.jpg');

console.log(data.publicUrl);

// Download direto
const { data, error } = await supabase.storage
  .from('bucket-name')
  .download('path/to/file.jpg');

// Criar URL de download
const blob = new Blob([data]);
const url = URL.createObjectURL(blob);
```

---

### Listar Arquivos

```typescript
const { data, error } = await supabase.storage
  .from('bucket-name')
  .list('folder-path', {
    limit: 100,
    offset: 0,
    sortBy: { column: 'name', order: 'asc' },
  });
```

---

### Deletar Arquivos

```typescript
const { data, error } = await supabase.storage
  .from('bucket-name')
  .remove(['path/to/file1.jpg', 'path/to/file2.jpg']);
```

---

## Realtime API

### Subscriptions

#### 1. Database Changes

```typescript
import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

function useCourseRealtime(tenantId: string) {
  useEffect(() => {
    const channel = supabase
      .channel(`courses:${tenantId}`)
      .on(
        'postgres_changes',
        {
          event: '*',              // INSERT, UPDATE, DELETE
          schema: 'public',
          table: 'courses',
          filter: `tenant_id=eq.${tenantId}`,
        },
        (payload) => {
          console.log('Change detected:', payload);
          
          if (payload.eventType === 'INSERT') {
            console.log('New course:', payload.new);
          } else if (payload.eventType === 'UPDATE') {
            console.log('Updated course:', payload.new);
          } else if (payload.eventType === 'DELETE') {
            console.log('Deleted course:', payload.old);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [tenantId]);
}
```

---

#### 2. Broadcast (Mensagens Custom)

```typescript
// Enviar mensagem
const channel = supabase.channel('room-1');

channel.subscribe((status) => {
  if (status === 'SUBSCRIBED') {
    channel.send({
      type: 'broadcast',
      event: 'cursor-pos',
      payload: { x: 100, y: 200 },
    });
  }
});

// Receber mensagens
channel.on('broadcast', { event: 'cursor-pos' }, (payload) => {
  console.log('Cursor position:', payload);
});
```

---

#### 3. Presence (Usuários Online)

```typescript
const channel = supabase.channel('online-users');

// Enviar presença
channel.subscribe(async (status) => {
  if (status === 'SUBSCRIBED') {
    await channel.track({
      user_id: userId,
      online_at: new Date().toISOString(),
    });
  }
});

// Escutar mudanças de presença
channel.on('presence', { event: 'sync' }, () => {
  const state = channel.presenceState();
  console.log('Online users:', state);
});

channel.on('presence', { event: 'join' }, ({ key, newPresences }) => {
  console.log('User joined:', newPresences);
});

channel.on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
  console.log('User left:', leftPresences);
});
```

---

## Integrações Planejadas

### 1. Gateway de Pagamento

#### Stripe

```typescript
// Criar checkout session
const { data, error } = await supabase.functions.invoke('create-checkout', {
  body: {
    priceId: 'price_xxx',
    customerId: userId,
    successUrl: 'https://app.com/success',
    cancelUrl: 'https://app.com/cancel',
  },
});

// Webhook para confirmar pagamento
// Edge Function: supabase/functions/stripe-webhook/index.ts
```

#### Mercado Pago

```typescript
// Criar preferência de pagamento
const preference = {
  items: [
    {
      title: 'Curso de Coloração',
      quantity: 1,
      unit_price: 199.90,
    },
  ],
  back_urls: {
    success: 'https://app.com/success',
    failure: 'https://app.com/failure',
  },
};

const response = await fetch('https://api.mercadopago.com/checkout/preferences', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${MERCADO_PAGO_ACCESS_TOKEN}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(preference),
});
```

---

### 2. Email Service

#### SendGrid

```typescript
// Edge Function: supabase/functions/send-email/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

serve(async (req) => {
  const { to, subject, html } = await req.json();

  const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${Deno.env.get('SENDGRID_API_KEY')}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: to }] }],
      from: { email: 'noreply@netbeleza.com' },
      subject: subject,
      content: [{ type: 'text/html', value: html }],
    }),
  });

  return new Response(JSON.stringify({ success: true }), {
    headers: { 'Content-Type': 'application/json' },
  });
});
```

**Uso no frontend**:

```typescript
const { data, error } = await supabase.functions.invoke('send-email', {
  body: {
    to: 'usuario@exemplo.com',
    subject: 'Bem-vindo ao NetBeleza',
    html: '<h1>Olá!</h1><p>Bem-vindo à plataforma.</p>',
  },
});
```

---

### 3. SMS Service (Twilio)

```typescript
// Edge Function
const response = await fetch(
  `https://api.twilio.com/2010-04-01/Accounts/${ACCOUNT_SID}/Messages.json`,
  {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${btoa(`${ACCOUNT_SID}:${AUTH_TOKEN}`)}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      To: '+5511999999999',
      From: '+1234567890',
      Body: 'Sua mentoria começa em 1 hora!',
    }),
  }
);
```

---

### 4. Processamento de Vídeo

#### Panda Video Integration

```typescript
// Upload para Panda Video
async function uploadToPanda(file: File) {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch('https://api.pandavideo.com/videos', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${PANDA_API_KEY}`,
    },
    body: formData,
  });

  const data = await response.json();
  return data.video_id;
}

// Salvar video_id no banco
const { error } = await supabase
  .from('lessons')
  .update({ video_url: `panda://${videoId}` })
  .eq('id', lessonId);
```

---

### 5. Analytics

#### Google Analytics 4

```typescript
// lib/analytics.ts
export function trackPageView(path: string) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('config', 'GA_MEASUREMENT_ID', {
      page_path: path,
    });
  }
}

export function trackEvent(
  eventName: string,
  parameters?: Record<string, any>
) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', eventName, parameters);
  }
}

// Uso
trackEvent('course_started', {
  course_id: 'xxx',
  course_title: 'Coloração Avançada',
  user_id: 'yyy',
});
```

---

## Webhooks

### Estrutura de Webhook

```typescript
// Edge Function: supabase/functions/webhook-handler/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

serve(async (req) => {
  const signature = req.headers.get('x-webhook-signature');
  
  // Validar assinatura
  if (!isValidSignature(signature, await req.text())) {
    return new Response('Invalid signature', { status: 401 });
  }

  const payload = await req.json();
  const { event, data } = payload;

  // Processar evento
  switch (event) {
    case 'user.created':
      await handleUserCreated(data);
      break;
    case 'course.published':
      await handleCoursePublished(data);
      break;
    case 'payment.received':
      await handlePaymentReceived(data);
      break;
    default:
      console.log('Unknown event:', event);
  }

  return new Response(JSON.stringify({ received: true }), {
    headers: { 'Content-Type': 'application/json' },
  });
});
```

---

## Rate Limiting

### Limites Atuais (Supabase Free Tier)

- **Requisições**: 100 req/s por IP
- **Realtime**: 100 conexões simultâneas
- **Storage**: 1GB total, 50MB por arquivo
- **Database**: 500MB

### Implementar Rate Limiting Custom

```typescript
// Edge Function com rate limiting
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(ip);

  if (!record || now > record.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (record.count >= limit) {
    return false;
  }

  record.count++;
  return true;
}

serve(async (req) => {
  const ip = req.headers.get('x-forwarded-for') || 'unknown';
  
  // 100 requisições por minuto
  if (!checkRateLimit(ip, 100, 60000)) {
    return new Response('Rate limit exceeded', { status: 429 });
  }

  // Processar requisição
  // ...
});
```

---

## Segurança

### Headers de Segurança

```typescript
// vite.config.ts - Adicionar headers
export default defineConfig({
  server: {
    headers: {
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'X-XSS-Protection': '1; mode=block',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    },
  },
});
```

---

### Validação de Input

```typescript
import * as z from 'zod';

// Schema de validação
const createCourseSchema = z.object({
  title: z.string().min(3).max(100),
  description: z.string().max(5000).optional(),
  category: z.enum(['coloracao', 'cortes', 'penteados', /* ... */]),
  price: z.number().min(0).max(10000),
});

// Validar antes de enviar
function createCourse(input: unknown) {
  const validated = createCourseSchema.parse(input);
  
  // validated é type-safe
  return supabase.from('courses').insert(validated);
}
```

---

### Sanitização de HTML

```typescript
import DOMPurify from 'dompurify';

function sanitizeHTML(dirty: string): string {
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br'],
    ALLOWED_ATTR: ['href', 'target'],
  });
}

// Uso
<div dangerouslySetInnerHTML={{ __html: sanitizeHTML(userInput) }} />
```

---

## Monitoramento

### Logging Estruturado

```typescript
// lib/logger.ts
type LogLevel = 'info' | 'warn' | 'error' | 'debug';

interface LogEntry {
  level: LogLevel;
  message: string;
  context?: string;
  data?: any;
  timestamp: string;
}

export function log(
  level: LogLevel,
  message: string,
  context?: string,
  data?: any
) {
  const entry: LogEntry = {
    level,
    message,
    context,
    data,
    timestamp: new Date().toISOString(),
  };

  if (process.env.NODE_ENV === 'development') {
    console[level === 'debug' ? 'log' : level](
      `[${entry.timestamp}] [${context || 'App'}] ${message}`,
      data || ''
    );
  }

  // Em produção, enviar para serviço de logging
  if (process.env.NODE_ENV === 'production' && level === 'error') {
    // Enviar para Sentry, LogRocket, etc.
  }
}

// Uso
log('info', 'User logged in', 'AuthContext', { userId: 'xxx' });
log('error', 'Failed to load courses', 'useCourses', error);
```

---

### Error Tracking (Sentry - Planejado)

```typescript
import * as Sentry from '@sentry/react';

Sentry.init({
  dsn: 'https://xxx@sentry.io/xxx',
  environment: import.meta.env.MODE,
  tracesSampleRate: 1.0,
});

// Capturar erro manualmente
try {
  await riskyOperation();
} catch (error) {
  Sentry.captureException(error);
  throw error;
}

// Error Boundary
function App() {
  return (
    <Sentry.ErrorBoundary fallback={<ErrorFallback />}>
      <MyApp />
    </Sentry.ErrorBoundary>
  );
}
```

---

## API Pública (Futuro)

### Autenticação via API Key

```typescript
// Gerar API key para tenant
const { data, error } = await supabase
  .from('api_keys')
  .insert({
    tenant_id: 'tenant-uuid',
    name: 'Production API Key',
    key: generateSecureKey(),
    permissions: ['read:courses', 'write:enrollments'],
  });
```

### Endpoints Planejados

#### GET /api/v1/courses

**Descrição**: Listar cursos do tenant

**Headers**:
```
Authorization: Bearer {api_key}
```

**Query Params**:
- `status` - Filtrar por status
- `category` - Filtrar por categoria
- `limit` - Limite de resultados (padrão: 20)
- `offset` - Offset para paginação

**Response**:
```json
{
  "data": [
    {
      "id": "uuid",
      "title": "Técnicas de Coloração",
      "category": "coloracao",
      "status": "published",
      "creator": {
        "id": "uuid",
        "name": "Maria Silva"
      },
      "modules_count": 5,
      "total_duration": 7200
    }
  ],
  "pagination": {
    "total": 50,
    "limit": 20,
    "offset": 0
  }
}
```

---

#### POST /api/v1/enrollments

**Descrição**: Matricular usuário em curso

**Headers**:
```
Authorization: Bearer {api_key}
Content-Type: application/json
```

**Body**:
```json
{
  "user_id": "uuid",
  "course_id": "uuid"
}
```

**Response**:
```json
{
  "id": "uuid",
  "user_id": "uuid",
  "course_id": "uuid",
  "enrolled_at": "2026-03-15T12:00:00Z",
  "progress_percentage": 0
}
```

---

#### GET /api/v1/analytics/overview

**Descrição**: Obter visão geral de analytics

**Headers**:
```
Authorization: Bearer {api_key}
```

**Query Params**:
- `start_date` - Data inicial (ISO 8601)
- `end_date` - Data final (ISO 8601)

**Response**:
```json
{
  "period": {
    "start": "2026-03-01T00:00:00Z",
    "end": "2026-03-15T23:59:59Z"
  },
  "metrics": {
    "active_users": 1250,
    "new_enrollments": 340,
    "courses_completed": 89,
    "total_watch_time_hours": 4567,
    "revenue": 45890.50
  },
  "top_courses": [
    {
      "id": "uuid",
      "title": "Coloração Avançada",
      "enrollments": 234,
      "completion_rate": 67.5
    }
  ]
}
```

---

## Integrações de Vídeo

### Panda Video

**Configuração**: Armazenar credenciais no tenant settings

```typescript
// Hook para buscar configurações do Panda Video
export function usePandaVideoSettings() {
  const { currentTenant } = useTenant();
  
  return {
    apiKey: currentTenant?.settings?.panda_api_key,
    folderId: currentTenant?.settings?.panda_folder_id,
  };
}

// Upload de vídeo
async function uploadToPanda(file: File, settings: PandaSettings) {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('folder_id', settings.folderId);

  const response = await fetch('https://api.pandavideo.com.br/videos', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${settings.apiKey}`,
    },
    body: formData,
  });

  const data = await response.json();
  return {
    videoId: data.id,
    embedUrl: data.embed_url,
    thumbnailUrl: data.thumbnail_url,
  };
}
```

---

### Vimeo

```typescript
async function uploadToVimeo(file: File, accessToken: string) {
  // 1. Criar vídeo
  const createResponse = await fetch('https://api.vimeo.com/me/videos', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      upload: {
        approach: 'tus',
        size: file.size,
      },
      name: file.name,
    }),
  });

  const { upload, uri } = await createResponse.json();

  // 2. Upload via TUS
  const tusUpload = new tus.Upload(file, {
    endpoint: upload.upload_link,
    uploadUrl: upload.upload_link,
    onSuccess: () => {
      console.log('Upload completo! Video URI:', uri);
    },
  });

  tusUpload.start();
}
```

---

## Webhooks Recebidos

### Configurar Webhook Endpoint

```typescript
// Edge Function: supabase/functions/webhook-receiver/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

serve(async (req) => {
  // Validar assinatura
  const signature = req.headers.get('x-webhook-signature');
  const body = await req.text();
  
  if (!verifySignature(signature, body, WEBHOOK_SECRET)) {
    return new Response('Unauthorized', { status: 401 });
  }

  const payload = JSON.parse(body);

  // Processar webhook
  switch (payload.type) {
    case 'payment.succeeded':
      await handlePaymentSuccess(payload.data);
      break;
    case 'subscription.cancelled':
      await handleSubscriptionCancelled(payload.data);
      break;
  }

  return new Response(JSON.stringify({ received: true }), {
    headers: { 'Content-Type': 'application/json' },
  });
});

async function handlePaymentSuccess(data: any) {
  // Ativar assinatura do usuário
  await supabase
    .from('subscriptions')
    .update({ status: 'active' })
    .eq('user_id', data.user_id);

  // Enviar email de confirmação
  await supabase.functions.invoke('send-email', {
    body: {
      to: data.user_email,
      subject: 'Pagamento Confirmado',
      template: 'payment-success',
    },
  });
}
```

---

## Integrações com CRM

### HubSpot

```typescript
// Sincronizar novo usuário com HubSpot
async function syncUserToHubSpot(user: any) {
  const response = await fetch('https://api.hubapi.com/crm/v3/objects/contacts', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${HUBSPOT_ACCESS_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: {
        email: user.email,
        firstname: user.full_name?.split(' ')[0],
        lastname: user.full_name?.split(' ').slice(1).join(' '),
        lifecyclestage: 'subscriber',
      },
    }),
  });

  return response.json();
}

// Trigger via Database Webhook
// Quando novo usuário é criado, chamar Edge Function que sincroniza
```

---

## Documentação da API (Swagger - Futuro)

### Estrutura OpenAPI

```yaml
openapi: 3.0.0
info:
  title: NetBeleza API
  version: 1.0.0
  description: API pública da plataforma NetBeleza

servers:
  - url: https://api.netbeleza.com/v1

security:
  - ApiKeyAuth: []

paths:
  /courses:
    get:
      summary: Listar cursos
      parameters:
        - name: status
          in: query
          schema:
            type: string
            enum: [draft, published, archived]
        - name: limit
          in: query
          schema:
            type: integer
            default: 20
      responses:
        '200':
          description: Lista de cursos
          content:
            application/json:
              schema:
                type: object
                properties:
                  data:
                    type: array
                    items:
                      $ref: '#/components/schemas/Course'

components:
  securitySchemes:
    ApiKeyAuth:
      type: apiKey
      in: header
      name: Authorization

  schemas:
    Course:
      type: object
      properties:
        id:
          type: string
          format: uuid
        title:
          type: string
        category:
          type: string
        status:
          type: string
```

---

## Testes de Integração

### Testar API do Supabase

```typescript
// test/integration/courses.test.ts
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.VITE_SUPABASE_URL!,
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY!
);

describe('Courses API', () => {
  let testCourseId: string;

  beforeAll(async () => {
    // Setup: Criar curso de teste
    const { data } = await supabase
      .from('courses')
      .insert({
        title: 'Test Course',
        category: 'coloracao',
        tenant_id: 'test-tenant',
        creator_id: 'test-user',
      })
      .select()
      .single();

    testCourseId = data.id;
  });

  afterAll(async () => {
    // Cleanup: Deletar curso de teste
    await supabase
      .from('courses')
      .delete()
      .eq('id', testCourseId);
  });

  it('deve listar cursos publicados', async () => {
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .eq('status', 'published');

    expect(error).toBeNull();
    expect(data).toBeInstanceOf(Array);
  });

  it('deve atualizar curso', async () => {
    const { data, error } = await supabase
      .from('courses')
      .update({ title: 'Updated Title' })
      .eq('id', testCourseId)
      .select()
      .single();

    expect(error).toBeNull();
    expect(data.title).toBe('Updated Title');
  });
});
```

---

## Ferramentas de Desenvolvimento

### Supabase CLI

```bash
# Instalar
npm install -g supabase

# Login
supabase login

# Iniciar projeto local
supabase init

# Iniciar containers Docker
supabase start

# Criar migration
supabase migration new add_new_table

# Aplicar migrations
supabase db push

# Reset banco local
supabase db reset

# Gerar tipos
supabase gen types typescript --local > src/integrations/supabase/types.ts

# Parar containers
supabase stop
```

---

### Postman/Insomnia

Coleção de requisições para testar API:

```json
{
  "name": "NetBeleza API",
  "requests": [
    {
      "name": "List Courses",
      "method": "GET",
      "url": "{{supabase_url}}/rest/v1/courses",
      "headers": {
        "apikey": "{{anon_key}}",
        "Authorization": "Bearer {{access_token}}"
      }
    },
    {
      "name": "Create Course",
      "method": "POST",
      "url": "{{supabase_url}}/rest/v1/courses",
      "headers": {
        "apikey": "{{anon_key}}",
        "Authorization": "Bearer {{access_token}}",
        "Content-Type": "application/json"
      },
      "body": {
        "title": "Novo Curso",
        "category": "coloracao",
        "tenant_id": "{{tenant_id}}",
        "creator_id": "{{user_id}}"
      }
    }
  ]
}
```

---

## Referências

### Documentação Oficial

- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript)
- [PostgREST API](https://postgrest.org/en/stable/api.html)
- [TUS Protocol](https://tus.io/protocols/resumable-upload.html)

### Exemplos de Código

Ver pasta `src/hooks/` para exemplos reais de integração com Supabase.

---

**Última Atualização**: 15 de Março de 2026
