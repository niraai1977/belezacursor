# Guia de Deploy - NetBeleza

## Ambientes

### 1. Desenvolvimento (Local)

**URL**: http://localhost:8080

**Configuração**:
```bash
# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento
npm run dev
```

**Características**:
- Hot Module Replacement (HMR)
- Source maps completos
- React DevTools habilitado
- TanStack Query DevTools habilitado
- Logs detalhados no console
- Service Worker desabilitado

---

### 2. Preview (Local Build)

**URL**: http://localhost:4173 (porta padrão do Vite preview)

**Configuração**:
```bash
# Build de produção
npm run build

# Preview do build
npm run preview
```

**Características**:
- Build otimizado (minificado)
- Service Worker habilitado
- Simula ambiente de produção
- Útil para testar PWA localmente

---

### 3. Produção (Lovable)

**URL**: https://netbeleza.lovable.app

**Deploy Automático**:
- Push para branch `main` → Deploy automático
- Lovable detecta mudanças via webhook do GitHub
- Build e deploy em ~2-3 minutos

**Características**:
- CDN global
- HTTPS automático
- Compressão gzip/brotli
- Service Worker ativo
- Cache otimizado

---

## Processo de Deploy

### Deploy via Lovable (Recomendado)

#### Passo 1: Commit e Push

```bash
# Adicionar mudanças
git add .

# Commit com mensagem descritiva
git commit -m "feat: adicionar sistema de notificações"

# Push para main
git push origin main
```

#### Passo 2: Build Automático

Lovable detecta o push e inicia build:

1. Instala dependências (`npm ci`)
2. Executa linter (`npm run lint`)
3. Executa testes (`npm run test`)
4. Build de produção (`npm run build`)
5. Otimiza assets
6. Gera Service Worker

#### Passo 3: Deploy

1. Upload do `dist/` para CDN
2. Invalidação de cache antigo
3. Atualização de DNS (se necessário)
4. Health check automático

#### Passo 4: Verificação

1. Acessar https://netbeleza.lovable.app
2. Verificar se mudanças estão visíveis
3. Testar funcionalidades críticas
4. Verificar console para erros

---

### Deploy Manual (Alternativo)

#### Opção 1: Netlify

```bash
# Instalar Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Build
npm run build

# Deploy
netlify deploy --prod --dir=dist
```

**Configuração** (`netlify.toml`):

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

---

#### Opção 2: Vercel

```bash
# Instalar Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
vercel --prod
```

**Configuração** (`vercel.json`):

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

---

#### Opção 3: AWS S3 + CloudFront

```bash
# Build
npm run build

# Sync para S3
aws s3 sync dist/ s3://netbeleza-prod --delete

# Invalidar cache do CloudFront
aws cloudfront create-invalidation \
  --distribution-id EXXXXXXXXXXXXX \
  --paths "/*"
```

---

## Configuração de CI/CD

### GitHub Actions

**Arquivo**: `.github/workflows/deploy.yml`

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout code
        uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run linter
        run: npm run lint

      - name: Run tests
        run: npm run test

      - name: Build
        run: npm run build
        env:
          VITE_SUPABASE_URL: ${{ secrets.VITE_SUPABASE_URL }}
          VITE_SUPABASE_PUBLISHABLE_KEY: ${{ secrets.VITE_SUPABASE_PUBLISHABLE_KEY }}

      - name: Deploy to Netlify
        uses: netlify/actions/cli@master
        env:
          NETLIFY_AUTH_TOKEN: ${{ secrets.NETLIFY_AUTH_TOKEN }}
          NETLIFY_SITE_ID: ${{ secrets.NETLIFY_SITE_ID }}
        with:
          args: deploy --prod --dir=dist
```

---

### GitLab CI

**Arquivo**: `.gitlab-ci.yml`

```yaml
stages:
  - test
  - build
  - deploy

test:
  stage: test
  image: node:18
  script:
    - npm ci
    - npm run lint
    - npm run test

build:
  stage: build
  image: node:18
  script:
    - npm ci
    - npm run build
  artifacts:
    paths:
      - dist/
    expire_in: 1 hour

deploy:
  stage: deploy
  image: node:18
  script:
    - npm install -g netlify-cli
    - netlify deploy --prod --dir=dist --auth=$NETLIFY_AUTH_TOKEN --site=$NETLIFY_SITE_ID
  only:
    - main
```

---

## Variáveis de Ambiente

### Desenvolvimento

**Arquivo**: `.env`

```env
VITE_SUPABASE_PROJECT_ID=jxfmdjajcqwinnffeuvs
VITE_SUPABASE_URL=https://jxfmdjajcqwinnffeuvs.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=eyJhbGc...
```

---

### Produção

**Configurar no Lovable Dashboard**:

1. Acessar projeto no Lovable
2. Settings → Environment Variables
3. Adicionar variáveis:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
   - `VITE_SUPABASE_PROJECT_ID`

**Ou via CI/CD**:

```yaml
# GitHub Actions
env:
  VITE_SUPABASE_URL: ${{ secrets.VITE_SUPABASE_URL }}
  VITE_SUPABASE_PUBLISHABLE_KEY: ${{ secrets.VITE_SUPABASE_PUBLISHABLE_KEY }}
```

---

## Checklist de Deploy

### Antes do Deploy

- [ ] Executar testes: `npm run test`
- [ ] Executar linter: `npm run lint`
- [ ] Build local: `npm run build`
- [ ] Testar build localmente: `npm run preview`
- [ ] Verificar variáveis de ambiente
- [ ] Revisar mudanças no código
- [ ] Atualizar CHANGELOG.md (se aplicável)
- [ ] Criar tag de versão (se release)

### Durante o Deploy

- [ ] Monitorar logs de build
- [ ] Verificar se build completou sem erros
- [ ] Verificar se deploy foi bem-sucedido

### Após o Deploy

- [ ] Acessar URL de produção
- [ ] Verificar se página carrega
- [ ] Testar login/logout
- [ ] Testar funcionalidades críticas:
  - [ ] Navegação entre páginas
  - [ ] Player de curso
  - [ ] Upload de arquivos
  - [ ] Realtime updates
- [ ] Verificar console para erros
- [ ] Verificar Service Worker instalado
- [ ] Testar em diferentes navegadores
- [ ] Testar em mobile
- [ ] Monitorar erros (Sentry, se configurado)

---

## Rollback

### Rollback Rápido (Lovable)

1. Acessar Lovable Dashboard
2. Deployments → Ver histórico
3. Selecionar deploy anterior
4. Clicar em "Rollback to this version"

### Rollback via Git

```bash
# Identificar commit anterior
git log --oneline

# Reverter para commit específico
git revert <commit-hash>

# Ou resetar para commit anterior (cuidado!)
git reset --hard <commit-hash>

# Push forçado (apenas se necessário)
git push origin main --force
```

---

## Migrations do Banco de Dados

### Aplicar Migration em Produção

#### Via Supabase Dashboard

1. Acessar [Supabase Dashboard](https://app.supabase.com)
2. Selecionar projeto
3. SQL Editor
4. Copiar conteúdo da migration
5. Executar SQL
6. Verificar sucesso

#### Via Supabase CLI

```bash
# Aplicar todas as migrations pendentes
supabase db push

# Aplicar migration específica
supabase db push --include-all
```

### Rollback de Migration

```bash
# Criar migration de rollback
supabase migration new rollback_feature_x

# Escrever SQL reverso
# Exemplo: Se migration criou tabela, o rollback deve deletar
DROP TABLE IF EXISTS my_new_table;

# Aplicar
supabase db push
```

---

## Monitoramento Pós-Deploy

### Métricas a Monitorar

#### 1. Performance

- **Lighthouse Score**: Executar audit após deploy
  ```bash
  npx lighthouse https://netbeleza.lovable.app --view
  ```

- **Core Web Vitals**:
  - LCP (Largest Contentful Paint): < 2.5s
  - FID (First Input Delay): < 100ms
  - CLS (Cumulative Layout Shift): < 0.1

#### 2. Erros

- **Console Errors**: Verificar console do navegador
- **Network Errors**: Verificar tab Network do DevTools
- **Supabase Logs**: Verificar logs no dashboard

#### 3. Disponibilidade

- **Uptime**: Monitorar com serviço externo (UptimeRobot, Pingdom)
- **Response Time**: Média de tempo de resposta
- **Error Rate**: Porcentagem de requisições com erro

---

## Estratégias de Deploy

### 1. Blue-Green Deployment (Futuro)

```
┌─────────────┐
│   Users     │
└──────┬──────┘
       │
       ├─ 100% traffic
       │
       ▼
┌─────────────┐     ┌─────────────┐
│  Blue (v1)  │     │ Green (v2)  │
│   Active    │     │   Standby   │
└─────────────┘     └─────────────┘

[Deploy new version to Green]

┌─────────────┐
│   Users     │
└──────┬──────┘
       │
       ├─ Switch traffic
       │
       ▼
┌─────────────┐     ┌─────────────┐
│  Blue (v1)  │     │ Green (v2)  │
│   Standby   │     │   Active    │
└─────────────┘     └─────────────┘

[If issues: Switch back to Blue]
```

---

### 2. Canary Deployment (Futuro)

```
Deploy v2 to 10% of users
    │
    ▼
Monitor metrics for 1 hour
    │
    ├─ Error rate increased? → Rollback
    │
    └─ Metrics OK? → Increase to 50%
          │
          ▼
    Monitor for 1 hour
          │
          ├─ Issues? → Rollback
          │
          └─ OK? → Deploy to 100%
```

---

## Configuração de Domínio Customizado

### Configurar no Lovable

1. Acessar Lovable Dashboard
2. Project → Settings → Domains
3. Clicar em "Connect Domain"
4. Inserir domínio: `app.minhaempresa.com.br`
5. Seguir instruções de DNS

### Configurar DNS

**Registrar CNAME**:

```
Type: CNAME
Name: app
Value: netbeleza.lovable.app
TTL: 3600
```

**Ou A Record** (se não puder usar CNAME):

```
Type: A
Name: @
Value: <IP fornecido pelo Lovable>
TTL: 3600
```

### Verificar Configuração

```bash
# Verificar DNS propagado
nslookup app.minhaempresa.com.br

# Testar HTTPS
curl -I https://app.minhaempresa.com.br
```

---

## SSL/TLS

### Certificado Automático

Lovable provisiona certificado SSL automaticamente via Let's Encrypt:

- Emissão: ~5 minutos após configurar domínio
- Renovação: Automática a cada 90 dias
- Tipo: Let's Encrypt (DV - Domain Validated)

### Forçar HTTPS

Configurado automaticamente. Todas as requisições HTTP são redirecionadas para HTTPS.

---

## Performance Optimization

### 1. Compressão

**Gzip/Brotli**: Habilitado automaticamente pelo CDN

Verificar:
```bash
curl -H "Accept-Encoding: gzip" -I https://netbeleza.lovable.app
# Deve retornar: Content-Encoding: gzip ou br
```

---

### 2. Caching Headers

**Configurado no Vite**:

```typescript
// vite.config.ts
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'ui-vendor': ['@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu'],
          'supabase-vendor': ['@supabase/supabase-js'],
        },
      },
    },
  },
});
```

**Headers recomendados**:

```
# Assets estáticos (JS, CSS, images)
Cache-Control: public, max-age=31536000, immutable

# HTML
Cache-Control: no-cache, must-revalidate

# Service Worker
Cache-Control: no-cache
```

---

### 3. Code Splitting

Implementado automaticamente pelo Vite:

- Cada rota é um chunk separado
- Componentes pesados com `lazy()`
- Vendors separados por categoria

**Resultado**:
```
dist/
├── index.html (5 KB)
├── assets/
│   ├── index-abc123.js (150 KB) - Main bundle
│   ├── react-vendor-def456.js (120 KB) - React
│   ├── ui-vendor-ghi789.js (80 KB) - UI components
│   ├── CoursePlayer-jkl012.js (50 KB) - Lazy loaded
│   └── ... (outros chunks)
```

---

## Configuração de CDN

### Cache Strategy

**HTML** (index.html):
- Cache: No-cache
- Sempre busca versão mais recente

**JavaScript/CSS**:
- Cache: 1 ano (immutable)
- Versionado via hash no nome do arquivo

**Images/Fonts**:
- Cache: 1 mês
- Stale-while-revalidate

**API Calls** (Supabase):
- Cache: 5 minutos (via Service Worker)
- Network-first strategy

---

## Monitoramento de Produção

### 1. Uptime Monitoring

**Ferramentas Recomendadas**:
- UptimeRobot (gratuito)
- Pingdom
- StatusCake

**Configuração**:
- URL: https://netbeleza.lovable.app
- Intervalo: 5 minutos
- Alertas: Email + SMS

---

### 2. Error Tracking

#### Sentry (Recomendado)

**Instalação**:
```bash
npm install @sentry/react
```

**Configuração**:

```typescript
// src/main.tsx
import * as Sentry from '@sentry/react';

Sentry.init({
  dsn: 'https://xxx@sentry.io/xxx',
  environment: import.meta.env.MODE,
  tracesSampleRate: 1.0,
  integrations: [
    new Sentry.BrowserTracing({
      routingInstrumentation: Sentry.reactRouterV6Instrumentation(
        React.useEffect,
        useLocation,
        useNavigationType,
        createRoutesFromChildren,
        matchRoutes
      ),
    }),
  ],
});
```

**Capturar erros**:

```typescript
try {
  await riskyOperation();
} catch (error) {
  Sentry.captureException(error);
  throw error;
}
```

---

### 3. Analytics

#### Google Analytics 4

**Instalação**:

```html
<!-- public/index.html -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>
```

**Tracking de eventos**:

```typescript
// lib/analytics.ts
export function trackEvent(eventName: string, params?: Record<string, any>) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', eventName, params);
  }
}

// Uso
trackEvent('course_started', {
  course_id: 'xxx',
  course_title: 'Coloração Avançada',
});
```

---

## Segurança em Produção

### 1. Environment Variables

**NUNCA** commitar `.env` no Git!

```bash
# .gitignore
.env
.env.local
.env.production
```

**Configurar no CI/CD**:
- GitHub: Settings → Secrets and variables → Actions
- GitLab: Settings → CI/CD → Variables
- Lovable: Project → Settings → Environment Variables

---

### 2. Security Headers

**Configurar no CDN/Hosting**:

```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: geolocation=(), microphone=(), camera=()
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline';
```

---

### 3. Rate Limiting

**Supabase** (nativo):
- 100 req/s por IP (free tier)
- Aumenta em planos pagos

**Cloudflare** (adicional):
- Rate limiting configurável
- DDoS protection
- Bot mitigation

---

## Troubleshooting de Deploy

### Problema: Build Falha

**Sintoma**: `npm run build` retorna erro

**Soluções**:

1. Verificar erros de TypeScript:
   ```bash
   npx tsc --noEmit
   ```

2. Verificar erros de linter:
   ```bash
   npm run lint
   ```

3. Limpar cache e reinstalar:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   npm run build
   ```

---

### Problema: Deploy Bem-Sucedido mas Site Não Carrega

**Sintoma**: Página em branco ou erro 404

**Soluções**:

1. Verificar configuração de SPA routing:
   - Netlify: `_redirects` ou `netlify.toml`
   - Vercel: `vercel.json`
   - Nginx: `try_files $uri $uri/ /index.html;`

2. Verificar variáveis de ambiente:
   - Todas as `VITE_*` estão configuradas?
   - Valores estão corretos?

3. Verificar console do navegador:
   - Erros de CORS?
   - Erros de API?

---

### Problema: Service Worker Não Atualiza

**Sintoma**: Usuários veem versão antiga após deploy

**Soluções**:

1. Forçar atualização:
   ```typescript
   // Adicionar em App.tsx
   if ('serviceWorker' in navigator) {
     navigator.serviceWorker.getRegistrations().then(registrations => {
       registrations.forEach(registration => registration.update());
     });
   }
   ```

2. Limpar cache manualmente:
   - DevTools → Application → Clear storage

3. Verificar configuração PWA:
   ```typescript
   // vite.config.ts
   VitePWA({
     registerType: 'autoUpdate',
     workbox: {
       skipWaiting: true,
       clientsClaim: true,
     },
   })
   ```

---

### Problema: Realtime Não Funciona

**Sintoma**: Updates não aparecem em tempo real

**Soluções**:

1. Verificar subscription:
   ```typescript
   const channel = supabase.channel('test');
   channel.subscribe((status) => {
     console.log('Status:', status); // Deve ser 'SUBSCRIBED'
   });
   ```

2. Verificar Realtime habilitado no Supabase:
   - Dashboard → Settings → API → Realtime

3. Verificar firewall/proxy:
   - WebSocket (wss://) deve estar permitido

---

## Otimização de Assets

### Imagens

```bash
# Comprimir imagens antes de commitar
npm install -g imagemin-cli

imagemin src/assets/*.{jpg,png} --out-dir=src/assets/optimized
```

**Formato recomendado**:
- WebP para fotos
- SVG para ícones e logos
- PNG para imagens com transparência

---

### Fontes

**Usar Google Fonts**:

```typescript
// lib/fonts.ts
export function loadGoogleFont(fontFamily: string) {
  const link = document.createElement('link');
  link.href = `https://fonts.googleapis.com/css2?family=${fontFamily}:wght@400;600;700&display=swap`;
  link.rel = 'stylesheet';
  document.head.appendChild(link);
}
```

**Ou self-host** (melhor performance):

1. Download fontes do Google Fonts
2. Adicionar em `src/assets/fonts/`
3. Declarar em CSS:

```css
@font-face {
  font-family: 'Netflix Sans';
  src: url('/assets/fonts/NetflixSans-Regular.woff2') format('woff2');
  font-weight: 400;
  font-display: swap;
}
```

---

## Configuração de PWA

### Manifest

**Arquivo**: `vite.config.ts` (gerado automaticamente)

```typescript
manifest: {
  name: "NetBeleza",
  short_name: "NetBeleza",
  description: "Plataforma educacional de beleza profissional",
  theme_color: "#0f0f0f",
  background_color: "#0f0f0f",
  display: "standalone",
  orientation: "portrait-primary",
  start_url: "/",
  scope: "/",
  icons: [
    {
      src: "/pwa-192x192.png",
      sizes: "192x192",
      type: "image/png",
    },
    {
      src: "/pwa-512x512.png",
      sizes: "512x512",
      type: "image/png",
    },
  ],
}
```

### Ícones PWA

**Gerar ícones**:

1. Criar ícone base (1024x1024 PNG)
2. Usar ferramenta online: [PWA Asset Generator](https://www.pwabuilder.com/imageGenerator)
3. Baixar ícones gerados
4. Adicionar em `public/`:
   - `pwa-192x192.png`
   - `pwa-512x512.png`
   - `favicon.ico`

---

## Logs e Debugging

### Logs de Produção

#### Supabase Logs

1. Acessar Supabase Dashboard
2. Logs → Selecionar tipo:
   - Database
   - Auth
   - Storage
   - Realtime
   - Edge Functions

#### Browser Console

Usuários podem enviar logs:

```typescript
// Adicionar botão "Reportar Problema"
function ReportIssue() {
  const handleReport = () => {
    const logs = console.history; // Capturar logs
    const report = {
      url: window.location.href,
      userAgent: navigator.userAgent,
      timestamp: new Date().toISOString(),
      logs: logs,
    };

    // Enviar para backend
    supabase.from('error_reports').insert(report);
    
    toast.success('Problema reportado. Obrigado!');
  };

  return <Button onClick={handleReport}>Reportar Problema</Button>;
}
```

---

## Manutenção

### Atualizações de Dependências

```bash
# Verificar dependências desatualizadas
npm outdated

# Atualizar dependências minor/patch
npm update

# Atualizar dependências major (cuidado!)
npm install react@latest react-dom@latest

# Verificar vulnerabilidades
npm audit

# Corrigir vulnerabilidades
npm audit fix
```

**Frequência recomendada**: Mensal

---

### Limpeza de Cache

```bash
# Limpar cache do npm
npm cache clean --force

# Limpar node_modules e reinstalar
rm -rf node_modules package-lock.json
npm install

# Limpar cache do Vite
rm -rf node_modules/.vite
```

---

## Disaster Recovery

### Cenário 1: Banco de Dados Corrompido

```bash
# 1. Identificar último backup válido
# Acessar Supabase Dashboard → Database → Backups

# 2. Restaurar backup
# Dashboard → Restore from backup → Selecionar data

# 3. Verificar integridade
# Executar queries de validação

# 4. Reativar aplicação
```

---

### Cenário 2: Deploy com Bug Crítico

```bash
# 1. Rollback imediato
# Lovable Dashboard → Rollback to previous version

# 2. Investigar bug
# Verificar logs, reproduzir localmente

# 3. Corrigir bug
# Criar hotfix branch

# 4. Testar correção
npm run test
npm run build
npm run preview

# 5. Deploy da correção
git push origin main
```

---

### Cenário 3: Supabase Indisponível

**Mitigação via Service Worker**:

1. Service Worker detecta falha de rede
2. Retorna dados do cache (se disponível)
3. Exibe banner: "Modo offline - Dados podem estar desatualizados"
4. Quando Supabase volta: Sincroniza automaticamente

**Failover** (futuro):

- Configurar réplica read-only em outra região
- Redirecionar queries de leitura para réplica
- Manter escritas na região primária

---

## Checklist de Lançamento (Go-Live)

### Pré-Lançamento

- [ ] Todos os testes passando
- [ ] Linter sem erros
- [ ] Build de produção bem-sucedido
- [ ] Variáveis de ambiente configuradas
- [ ] Domínio customizado configurado (se aplicável)
- [ ] SSL ativo
- [ ] Backup do banco configurado
- [ ] Monitoramento configurado (uptime, errors)
- [ ] Analytics configurado
- [ ] Email de boas-vindas testado
- [ ] Fluxo de pagamento testado (se aplicável)

### Lançamento

- [ ] Deploy para produção
- [ ] Verificar site carregando
- [ ] Testar cadastro de novo usuário
- [ ] Testar login
- [ ] Testar funcionalidades principais
- [ ] Verificar PWA instalável
- [ ] Testar em mobile

### Pós-Lançamento

- [ ] Monitorar logs por 24h
- [ ] Verificar métricas de performance
- [ ] Coletar feedback inicial
- [ ] Documentar issues encontrados
- [ ] Planejar hotfixes se necessário

---

## Comandos Úteis

### Build

```bash
# Build de desenvolvimento (com source maps)
npm run build:dev

# Build de produção (otimizado)
npm run build

# Analisar bundle size
npm run build -- --mode analyze
```

### Deploy

```bash
# Deploy via Lovable (automático)
git push origin main

# Deploy via Netlify
netlify deploy --prod

# Deploy via Vercel
vercel --prod
```

### Verificação

```bash
# Verificar build localmente
npm run preview

# Verificar tipos TypeScript
npx tsc --noEmit

# Verificar linter
npm run lint

# Verificar testes
npm run test
```

---

## Recursos Adicionais

### Documentação

- [Vite Deploy Guide](https://vitejs.dev/guide/static-deploy.html)
- [Supabase Production Checklist](https://supabase.com/docs/guides/platform/going-into-prod)
- [PWA Best Practices](https://web.dev/pwa-checklist/)

### Ferramentas

- [Lighthouse CI](https://github.com/GoogleChrome/lighthouse-ci) - Automated audits
- [Bundle Analyzer](https://www.npmjs.com/package/rollup-plugin-visualizer) - Visualizar bundle
- [Web Vitals](https://www.npmjs.com/package/web-vitals) - Medir Core Web Vitals

---

**Última Atualização**: 15 de Março de 2026
