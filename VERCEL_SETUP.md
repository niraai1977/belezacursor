# 🚀 Guia de Deploy na Vercel - NetBeleza

## ❌ Problema Atual: Tela em Branco

A aplicação está com tela em branco porque as **variáveis de ambiente não foram configuradas na Vercel**.

## ✅ Solução: Configurar Variáveis de Ambiente

### Passo 1: Acessar Configurações do Projeto na Vercel

1. Acesse: https://vercel.com/dashboard
2. Clique no projeto **belezacursor**
3. Vá em **Settings** (Configurações)
4. Clique em **Environment Variables** (Variáveis de Ambiente)

### Passo 2: Adicionar as Variáveis

Adicione as seguintes variáveis de ambiente (copie os valores do seu arquivo `.env` local):

| Nome da Variável | Valor | Ambiente |
|------------------|-------|----------|
| `VITE_SUPABASE_PROJECT_ID` | `afxvmlncsnnhkhektmed` | Production, Preview, Development |
| `VITE_SUPABASE_URL` | `https://afxvmlncsnnhkhektmed.supabase.co` | Production, Preview, Development |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` | Production, Preview, Development |
| `VITE_SUPABASE_ANON_KEY` | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` | Production, Preview, Development |

**⚠️ IMPORTANTE**: Use as chaves do seu arquivo `.env` local (não as mostradas aqui como exemplo).

### Passo 3: Fazer Redeploy

Após adicionar as variáveis:

1. Vá em **Deployments** (Implantações)
2. Clique nos três pontos (...) no último deployment
3. Clique em **Redeploy**
4. Aguarde o build completar

## 🔍 Como Verificar se Funcionou

Após o redeploy:

1. Abra o console do navegador (F12)
2. Acesse a URL da Vercel
3. Se ainda houver erro, verifique:
   - Se as variáveis foram salvas corretamente
   - Se o redeploy foi feito após adicionar as variáveis
   - Logs de build na Vercel

## 📋 Checklist de Verificação

- [ ] Variáveis de ambiente adicionadas na Vercel
- [ ] Redeploy executado após adicionar variáveis
- [ ] Console do navegador sem erros de Supabase
- [ ] Aplicação carregando normalmente

## 🆘 Problemas Comuns

### Erro: "Invalid API key"
- Verifique se copiou as chaves corretas do `.env`
- Certifique-se de que as variáveis começam com `VITE_`

### Erro: "Failed to fetch"
- Verifique se a URL do Supabase está correta
- Confirme que o projeto Supabase está ativo

### Ainda com tela em branco
- Abra o console (F12) e verifique erros
- Verifique os logs de build na Vercel
- Confirme que o redeploy foi feito APÓS adicionar as variáveis
