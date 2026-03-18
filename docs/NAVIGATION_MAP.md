# Mapa de Navegação da Documentação

## 🗺️ Como Navegar na Documentação

Este guia visual ajuda você a encontrar rapidamente a informação que precisa.

---

## 📊 Fluxograma de Decisão

```
Você é novo no projeto?
    │
    ├─ SIM
    │   │
    │   ├─ Quer entender o negócio?
    │   │   └─→ BUSINESS_SPECS.md
    │   │
    │   ├─ Quer entender a técnica?
    │   │   └─→ TECHNICAL_SPECS.md
    │   │
    │   └─ Quer começar a codar?
    │       └─→ DEVELOPMENT_GUIDE.md
    │
    └─ NÃO
        │
        ├─ Precisa fazer algo específico?
        │   │
        │   ├─ Deploy
        │   │   └─→ DEPLOYMENT.md
        │   │
        │   ├─ Integrar API
        │   │   └─→ API_INTEGRATIONS.md
        │   │
        │   ├─ Entender fluxo
        │   │   └─→ WORKFLOWS.md
        │   │
        │   └─ Resolver problema
        │       └─→ FAQ.md
        │
        ├─ Tem dúvida sobre termo?
        │   └─→ GLOSSARY.md
        │
        ├─ Quer referência rápida?
        │   └─→ QUICK_REFERENCE.md
        │
        └─ Quer ver futuro?
            └─→ ROADMAP.md
```

---

## 🎯 Por Persona

### Desenvolvedor Frontend

**Ordem de leitura recomendada**:

1. **[README.md](./README.md)** - Visão geral (15 min)
2. **[DEVELOPMENT_GUIDE.md](./DEVELOPMENT_GUIDE.md)** - Setup e padrões (45 min)
3. **[QUICK_REFERENCE.md](./QUICK_REFERENCE.md)** - Snippets e atalhos (20 min)
4. **[TECHNICAL_SPECS.md](./TECHNICAL_SPECS.md)** - Stack detalhada (30 min)

**Documentos de referência**:
- [FAQ.md](./FAQ.md) - Quando tiver dúvidas
- [WORKFLOWS.md](./WORKFLOWS.md) - Para entender fluxos
- [GLOSSARY.md](./GLOSSARY.md) - Para termos desconhecidos

---

### Desenvolvedor Backend/Fullstack

**Ordem de leitura recomendada**:

1. **[ARCHITECTURE.md](./ARCHITECTURE.md)** - Entender arquitetura (60 min)
2. **[DATA_MODEL.md](./DATA_MODEL.md)** - Estrutura do banco (60 min)
3. **[API_INTEGRATIONS.md](./API_INTEGRATIONS.md)** - APIs e integrações (45 min)
4. **[SECURITY.md](./SECURITY.md)** - RLS e segurança (45 min)

**Documentos de referência**:
- [DEVELOPMENT_GUIDE.md](./DEVELOPMENT_GUIDE.md) - Padrões de código
- [WORKFLOWS.md](./WORKFLOWS.md) - Fluxos de dados

---

### DevOps/SRE

**Ordem de leitura recomendada**:

1. **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Deploy e CI/CD (60 min)
2. **[ARCHITECTURE.md](./ARCHITECTURE.md)** - Infraestrutura (45 min)
3. **[SECURITY.md](./SECURITY.md)** - Segurança e compliance (45 min)

**Documentos de referência**:
- [FAQ.md](./FAQ.md) - Troubleshooting
- [TECHNICAL_SPECS.md](./TECHNICAL_SPECS.md) - Configurações

---

### Product Manager

**Ordem de leitura recomendada**:

1. **[BUSINESS_SPECS.md](./BUSINESS_SPECS.md)** - Negócio completo (60 min)
2. **[ROADMAP.md](./ROADMAP.md)** - Planejamento futuro (30 min)
3. **[WORKFLOWS.md](./WORKFLOWS.md)** - Fluxos de usuário (45 min)

**Documentos de referência**:
- [FAQ.md](./FAQ.md) - Perguntas comuns
- [ARCHITECTURE.md](./ARCHITECTURE.md) - Limitações técnicas

---

### Designer/UX

**Ordem de leitura recomendada**:

1. **[BUSINESS_SPECS.md](./BUSINESS_SPECS.md)** - Personas e casos de uso (45 min)
2. **[WORKFLOWS.md](./WORKFLOWS.md)** - Fluxos de usuário (60 min)
3. **[TECHNICAL_SPECS.md](./TECHNICAL_SPECS.md)** - Design system (30 min)

**Documentos de referência**:
- [QUICK_REFERENCE.md](./QUICK_REFERENCE.md) - Classes Tailwind
- [DEVELOPMENT_GUIDE.md](./DEVELOPMENT_GUIDE.md) - Componentes UI

---

### QA/Tester

**Ordem de leitura recomendada**:

1. **[WORKFLOWS.md](./WORKFLOWS.md)** - Fluxos para testar (60 min)
2. **[BUSINESS_SPECS.md](./BUSINESS_SPECS.md)** - Regras de negócio (45 min)
3. **[FAQ.md](./FAQ.md)** - Problemas conhecidos (30 min)

**Documentos de referência**:
- [DEVELOPMENT_GUIDE.md](./DEVELOPMENT_GUIDE.md) - Como executar testes
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Checklist de deploy

---

### Founder/CEO

**Ordem de leitura recomendada**:

1. **[BUSINESS_SPECS.md](./BUSINESS_SPECS.md)** - Visão de negócio (45 min)
2. **[ROADMAP.md](./ROADMAP.md)** - Futuro do produto (30 min)
3. **[ARCHITECTURE.md](./ARCHITECTURE.md)** - Decisões técnicas (30 min)

**Documentos de referência**:
- [SECURITY.md](./SECURITY.md) - Compliance e segurança
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Escalabilidade

---

## 🔍 Por Tipo de Informação

### Conceitual (Entender)

```
O QUE é NetBeleza?
└─→ README.md + BUSINESS_SPECS.md

COMO funciona?
└─→ ARCHITECTURE.md + WORKFLOWS.md

POR QUE certas decisões?
└─→ ARCHITECTURE.md (ADRs)

QUEM usa?
└─→ BUSINESS_SPECS.md (Personas)
```

---

### Prático (Fazer)

```
SETUP inicial
└─→ DEVELOPMENT_GUIDE.md (Setup Inicial)

CRIAR componente
└─→ DEVELOPMENT_GUIDE.md (Padrões) + QUICK_REFERENCE.md (Snippets)

FAZER query
└─→ API_INTEGRATIONS.md + QUICK_REFERENCE.md

FAZER deploy
└─→ DEPLOYMENT.md

RESOLVER erro
└─→ FAQ.md + GLOSSARY.md
```

---

### Referência (Consultar)

```
COMANDOS
└─→ QUICK_REFERENCE.md

TABELAS do banco
└─→ DATA_MODEL.md

ENDPOINTS da API
└─→ API_INTEGRATIONS.md

TERMOS técnicos
└─→ GLOSSARY.md

CONFIGURAÇÕES
└─→ TECHNICAL_SPECS.md
```

---

## 📖 Por Tópico

### Autenticação e Autorização

1. **[ARCHITECTURE.md](./ARCHITECTURE.md#autenticação-e-autorização)** - Fluxo de auth
2. **[SECURITY.md](./SECURITY.md#autenticação-e-autorização)** - Segurança de auth
3. **[API_INTEGRATIONS.md](./API_INTEGRATIONS.md#autenticação)** - Endpoints de auth
4. **[WORKFLOWS.md](./WORKFLOWS.md#fluxo-de-autenticação-e-autorização)** - Fluxo detalhado

---

### Cursos e LMS

1. **[BUSINESS_SPECS.md](./BUSINESS_SPECS.md#sistema-de-cursos-lms)** - Funcionalidades
2. **[DATA_MODEL.md](./DATA_MODEL.md#courses)** - Tabelas relacionadas
3. **[WORKFLOWS.md](./WORKFLOWS.md#fluxo-de-consumo-de-curso)** - Fluxo de usuário
4. **[DEVELOPMENT_GUIDE.md](./DEVELOPMENT_GUIDE.md#criando-um-custom-hook)** - Como usar hooks

---

### Branding e Personalização

1. **[BUSINESS_SPECS.md](./BUSINESS_SPECS.md#sistema-de-branding-white-label)** - O que é branding
2. **[DATA_MODEL.md](./DATA_MODEL.md#tenants)** - Campo branding (JSONB)
3. **[WORKFLOWS.md](./WORKFLOWS.md#fluxo-de-personalização-de-branding)** - Como personalizar
4. **[FAQ.md](./FAQ.md#como-personalizar-o-branding)** - Passo a passo

---

### Multi-Tenant

1. **[ARCHITECTURE.md](./ARCHITECTURE.md#arquitetura-multi-tenant)** - Estratégia
2. **[SECURITY.md](./SECURITY.md#row-level-security-rls)** - Isolamento via RLS
3. **[DATA_MODEL.md](./DATA_MODEL.md#tabelas-principais)** - Estrutura de dados
4. **[FAQ.md](./FAQ.md#como-funciona-o-isolamento-entre-tenants)** - Explicação simples

---

### Upload de Arquivos

1. **[API_INTEGRATIONS.md](./API_INTEGRATIONS.md#storage-api)** - API de storage
2. **[DEVELOPMENT_GUIDE.md](./DEVELOPMENT_GUIDE.md#upload-de-arquivo)** - Implementação
3. **[WORKFLOWS.md](./WORKFLOWS.md#fluxo-de-upload-de-vídeo)** - Fluxo completo
4. **[FAQ.md](./FAQ.md#como-fazer-upload-de-arquivos-grandes)** - Troubleshooting

---

### Realtime

1. **[ARCHITECTURE.md](./ARCHITECTURE.md#sistema-de-realtime)** - Como funciona
2. **[API_INTEGRATIONS.md](./API_INTEGRATIONS.md#realtime-api)** - API de realtime
3. **[WORKFLOWS.md](./WORKFLOWS.md#fluxo-de-realtime-update)** - Fluxo de update
4. **[FAQ.md](./FAQ.md#como-funciona-o-realtime)** - Casos de uso

---

### Performance

1. **[TECHNICAL_SPECS.md](./TECHNICAL_SPECS.md#performance)** - Otimizações
2. **[ARCHITECTURE.md](./ARCHITECTURE.md#performance-budget)** - Métricas alvo
3. **[DEVELOPMENT_GUIDE.md](./DEVELOPMENT_GUIDE.md#performance-tips)** - Dicas práticas
4. **[FAQ.md](./FAQ.md#como-melhorar-o-tempo-de-carregamento)** - Troubleshooting

---

### Deploy

1. **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Guia completo
2. **[TECHNICAL_SPECS.md](./TECHNICAL_SPECS.md#build-e-deploy)** - Processo de build
3. **[FAQ.md](./FAQ.md#troubleshooting-de-deploy)** - Problemas comuns
4. **[QUICK_REFERENCE.md](./QUICK_REFERENCE.md#checklist-de-deploy)** - Checklist

---

## 🎓 Trilhas de Aprendizado

### Trilha 1: Fundamentos (2-3 horas)

```
1. README.md (15 min)
   ↓
2. BUSINESS_SPECS.md (45 min)
   ↓
3. TECHNICAL_SPECS.md (30 min)
   ↓
4. DEVELOPMENT_GUIDE.md - Setup (30 min)
   ↓
5. QUICK_REFERENCE.md (20 min)
   ↓
✅ Pronto para começar!
```

---

### Trilha 2: Arquitetura (3-4 horas)

```
1. ARCHITECTURE.md (60 min)
   ↓
2. DATA_MODEL.md (60 min)
   ↓
3. SECURITY.md (45 min)
   ↓
4. WORKFLOWS.md (60 min)
   ↓
✅ Entende a arquitetura completa!
```

---

### Trilha 3: Desenvolvimento (4-5 horas)

```
1. DEVELOPMENT_GUIDE.md (90 min)
   ↓
2. API_INTEGRATIONS.md (45 min)
   ↓
3. WORKFLOWS.md (60 min)
   ↓
4. QUICK_REFERENCE.md (30 min)
   ↓
5. Prática: Criar feature simples (60 min)
   ↓
✅ Desenvolvedor produtivo!
```

---

### Trilha 4: Deploy e Ops (2-3 horas)

```
1. DEPLOYMENT.md (60 min)
   ↓
2. SECURITY.md (45 min)
   ↓
3. ARCHITECTURE.md - Infraestrutura (30 min)
   ↓
4. FAQ.md - Troubleshooting (30 min)
   ↓
✅ Pronto para fazer deploy!
```

---

## 🔗 Conexões Entre Documentos

### README.md (Hub Central)

```
README.md
    │
    ├─→ TECHNICAL_SPECS.md (Stack)
    ├─→ BUSINESS_SPECS.md (Negócio)
    ├─→ ARCHITECTURE.md (Arquitetura)
    ├─→ DATA_MODEL.md (Banco)
    ├─→ DEVELOPMENT_GUIDE.md (Dev)
    ├─→ API_INTEGRATIONS.md (APIs)
    ├─→ WORKFLOWS.md (Fluxos)
    ├─→ DEPLOYMENT.md (Deploy)
    ├─→ SECURITY.md (Segurança)
    ├─→ ROADMAP.md (Futuro)
    ├─→ FAQ.md (Dúvidas)
    ├─→ QUICK_REFERENCE.md (Referência)
    └─→ GLOSSARY.md (Termos)
```

---

### ARCHITECTURE.md (Arquitetura)

```
ARCHITECTURE.md
    │
    ├─→ DATA_MODEL.md (Detalhes do banco)
    ├─→ SECURITY.md (RLS e segurança)
    ├─→ WORKFLOWS.md (Fluxos de sistema)
    ├─→ API_INTEGRATIONS.md (Comunicação)
    └─→ TECHNICAL_SPECS.md (Tecnologias)
```

---

### DEVELOPMENT_GUIDE.md (Desenvolvimento)

```
DEVELOPMENT_GUIDE.md
    │
    ├─→ TECHNICAL_SPECS.md (Configurações)
    ├─→ API_INTEGRATIONS.md (Como usar APIs)
    ├─→ QUICK_REFERENCE.md (Snippets)
    ├─→ DATA_MODEL.md (Estrutura de dados)
    └─→ FAQ.md (Problemas comuns)
```

---

## 📑 Índice Temático

### Autenticação

- [ARCHITECTURE.md - Fluxo de Autenticação](./ARCHITECTURE.md#fluxo-de-autenticação)
- [SECURITY.md - Autenticação e Autorização](./SECURITY.md#autenticação-e-autorização)
- [API_INTEGRATIONS.md - Endpoints de Auth](./API_INTEGRATIONS.md#autenticação)
- [FAQ.md - Resolver "Session expired"](./FAQ.md#como-resolver-erro-session-expired)

---

### Banco de Dados

- [DATA_MODEL.md - Modelo Completo](./DATA_MODEL.md)
- [ARCHITECTURE.md - Camada de Persistência](./ARCHITECTURE.md#4-camada-de-persistência)
- [SECURITY.md - Row Level Security](./SECURITY.md#row-level-security-rls)
- [DEVELOPMENT_GUIDE.md - Queries](./DEVELOPMENT_GUIDE.md#trabalhando-com-supabase)

---

### Branding

- [BUSINESS_SPECS.md - Sistema de Branding](./BUSINESS_SPECS.md#5-sistema-de-branding-white-label)
- [WORKFLOWS.md - Fluxo de Personalização](./WORKFLOWS.md#5-fluxo-de-personalização-de-branding)
- [DATA_MODEL.md - Campo branding](./DATA_MODEL.md#1-tenants)
- [FAQ.md - Como personalizar](./FAQ.md#como-personalizar-o-branding)

---

### Cursos

- [BUSINESS_SPECS.md - Sistema de Cursos](./BUSINESS_SPECS.md#1-sistema-de-cursos-lms)
- [DATA_MODEL.md - Tabelas de Cursos](./DATA_MODEL.md#4-courses)
- [WORKFLOWS.md - Fluxo de Criação](./WORKFLOWS.md#3-fluxo-de-criação-de-curso)
- [WORKFLOWS.md - Fluxo de Consumo](./WORKFLOWS.md#2-fluxo-de-consumo-de-curso)

---

### Deploy

- [DEPLOYMENT.md - Guia Completo](./DEPLOYMENT.md)
- [TECHNICAL_SPECS.md - Build](./TECHNICAL_SPECS.md#build-e-deploy)
- [FAQ.md - Troubleshooting Deploy](./FAQ.md#troubleshooting-de-deploy)
- [QUICK_REFERENCE.md - Checklist](./QUICK_REFERENCE.md#checklist-de-deploy)

---

### Mentorias

- [BUSINESS_SPECS.md - Sistema de Mentorias](./BUSINESS_SPECS.md#2-sistema-de-mentorias)
- [DATA_MODEL.md - Tabelas de Mentorias](./DATA_MODEL.md#10-mentorships)
- [WORKFLOWS.md - Fluxo de Agendamento](./WORKFLOWS.md#4-fluxo-de-agendamento-de-mentoria)
- [FAQ.md - Como configurar](./FAQ.md#como-configurar-mentorias)

---

### Performance

- [TECHNICAL_SPECS.md - Otimizações](./TECHNICAL_SPECS.md#performance)
- [ARCHITECTURE.md - Performance Budget](./ARCHITECTURE.md#performance-budget)
- [DEVELOPMENT_GUIDE.md - Performance Tips](./DEVELOPMENT_GUIDE.md#performance-tips)
- [FAQ.md - Melhorar carregamento](./FAQ.md#como-melhorar-o-tempo-de-carregamento)

---

### Realtime

- [ARCHITECTURE.md - Sistema de Realtime](./ARCHITECTURE.md#sistema-de-realtime)
- [API_INTEGRATIONS.md - Realtime API](./API_INTEGRATIONS.md#realtime-api)
- [WORKFLOWS.md - Fluxo de Update](./WORKFLOWS.md#4-fluxo-de-realtime-update)
- [FAQ.md - Troubleshooting](./FAQ.md#por-que-o-realtime-não-está-funcionando)

---

### Segurança

- [SECURITY.md - Guia Completo](./SECURITY.md)
- [ARCHITECTURE.md - Segurança e Isolamento](./ARCHITECTURE.md#segurança-e-isolamento)
- [DATA_MODEL.md - RLS Policies](./DATA_MODEL.md#rls)
- [FAQ.md - Debugar RLS](./FAQ.md#como-debugar-problemas-de-rls)

---

## 🎨 Mapa Visual

```
                    📖 README.md (INÍCIO)
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
        ▼                  ▼                  ▼
   💼 BUSINESS        🔧 TECHNICAL      🏗️ ARCHITECTURE
      SPECS              SPECS
        │                  │                  │
        │                  │                  │
        ▼                  ▼                  ▼
   👥 Personas       ⚙️ Stack           🔄 Fluxos
   💰 Modelo         🛠️ Config         🔐 Segurança
   📊 Métricas       📦 Deps           📈 Escala
        │                  │                  │
        └──────────────────┼──────────────────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
        ▼                  ▼                  ▼
   🗄️ DATA_MODEL    👨‍💻 DEV_GUIDE      🔌 API_INTEGRATIONS
        │                  │                  │
        ▼                  ▼                  ▼
   📊 Tabelas        🎨 Padrões        🌐 Endpoints
   🔗 Relações       🧪 Testes         📡 Webhooks
   📈 Queries        🐛 Debug          🔗 Integrações
        │                  │                  │
        └──────────────────┼──────────────────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
        ▼                  ▼                  ▼
   🔄 WORKFLOWS      🚀 DEPLOYMENT     🔒 SECURITY
        │                  │                  │
        ▼                  ▼                  ▼
   👤 Fluxos User    📦 CI/CD          🛡️ RLS
   💻 Fluxos Sys     ☁️ Hosting        🔐 Auth
   📊 Fluxos Data    🔧 Config         📜 LGPD
        │                  │                  │
        └──────────────────┼──────────────────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
        ▼                  ▼                  ▼
   🗺️ ROADMAP        ❓ FAQ            ⚡ QUICK_REF
        │                  │                  │
        ▼                  ▼                  ▼
   📅 Planejamento   🔧 Troubleshoot   📝 Snippets
   🎯 Metas          💡 Soluções       🎨 Cheat Sheets
   📈 Visão          ❔ Dúvidas        ⌨️ Atalhos
        │                  │                  │
        └──────────────────┼──────────────────┘
                           │
                           ▼
                    📚 GLOSSARY
                           │
                           ▼
                    📖 Definições
                    🔤 Termos
                    🌐 Acrônimos
```

---

## 🔎 Busca por Palavra-Chave

### A-C

**Autenticação** → SECURITY.md, ARCHITECTURE.md, API_INTEGRATIONS.md  
**API** → API_INTEGRATIONS.md, QUICK_REFERENCE.md  
**Backup** → DEPLOYMENT.md, SECURITY.md  
**Branding** → BUSINESS_SPECS.md, WORKFLOWS.md, FAQ.md  
**Cache** → ARCHITECTURE.md, TECHNICAL_SPECS.md  
**Certificados** → BUSINESS_SPECS.md, FAQ.md  
**Cursos** → BUSINESS_SPECS.md, DATA_MODEL.md, WORKFLOWS.md

---

### D-M

**Deploy** → DEPLOYMENT.md, QUICK_REFERENCE.md  
**Erro** → FAQ.md, DEVELOPMENT_GUIDE.md  
**Forms** → DEVELOPMENT_GUIDE.md, QUICK_REFERENCE.md  
**Hooks** → DEVELOPMENT_GUIDE.md, QUICK_REFERENCE.md  
**Integração** → API_INTEGRATIONS.md  
**JWT** → SECURITY.md, GLOSSARY.md  
**LGPD** → SECURITY.md  
**Mentorias** → BUSINESS_SPECS.md, DATA_MODEL.md, WORKFLOWS.md  
**Migração** → DATA_MODEL.md, DEPLOYMENT.md

---

### N-Z

**Notificações** → ROADMAP.md, WORKFLOWS.md  
**Performance** → TECHNICAL_SPECS.md, ARCHITECTURE.md, FAQ.md  
**PWA** → TECHNICAL_SPECS.md, DEPLOYMENT.md  
**Query** → API_INTEGRATIONS.md, DEVELOPMENT_GUIDE.md  
**Realtime** → ARCHITECTURE.md, API_INTEGRATIONS.md, FAQ.md  
**RLS** → SECURITY.md, DATA_MODEL.md, FAQ.md  
**Roles** → BUSINESS_SPECS.md, SECURITY.md, GLOSSARY.md  
**Segurança** → SECURITY.md, ARCHITECTURE.md  
**Storage** → API_INTEGRATIONS.md, SECURITY.md  
**Tenant** → ARCHITECTURE.md, DATA_MODEL.md, BUSINESS_SPECS.md  
**Testes** → DEVELOPMENT_GUIDE.md, TECHNICAL_SPECS.md  
**Upload** → API_INTEGRATIONS.md, WORKFLOWS.md, FAQ.md

---

## 📱 Documentação por Plataforma

### Web (React)

**Documentos Principais**:
- DEVELOPMENT_GUIDE.md
- TECHNICAL_SPECS.md
- QUICK_REFERENCE.md

**Foco**: Componentes, hooks, routing, state management

---

### Mobile (Futuro - React Native)

**Documentos Planejados**:
- MOBILE_GUIDE.md
- MOBILE_ARCHITECTURE.md
- OFFLINE_SYNC.md

**Foco**: Navegação nativa, storage local, sincronização

---

### Backend (Supabase)

**Documentos Principais**:
- DATA_MODEL.md
- SECURITY.md
- API_INTEGRATIONS.md

**Foco**: Tabelas, RLS, functions, triggers

---

## 🎯 Casos de Uso Comuns

### "Quero adicionar uma nova feature"

```
1. Entender requisito
   └─→ BUSINESS_SPECS.md (ver features existentes)

2. Planejar arquitetura
   └─→ ARCHITECTURE.md (padrões)

3. Modelar dados (se necessário)
   └─→ DATA_MODEL.md (criar migration)

4. Implementar
   └─→ DEVELOPMENT_GUIDE.md (padrões de código)

5. Testar
   └─→ DEVELOPMENT_GUIDE.md (testes)

6. Deploy
   └─→ DEPLOYMENT.md (checklist)
```

---

### "Tenho um bug em produção"

```
1. Reproduzir localmente
   └─→ DEVELOPMENT_GUIDE.md (setup)

2. Debugar
   └─→ FAQ.md (problemas comuns)
   └─→ DEVELOPMENT_GUIDE.md (debugging)

3. Identificar causa
   └─→ ARCHITECTURE.md (entender fluxo)
   └─→ WORKFLOWS.md (ver fluxo completo)

4. Corrigir
   └─→ DEVELOPMENT_GUIDE.md (padrões)

5. Testar
   └─→ DEVELOPMENT_GUIDE.md (testes)

6. Deploy hotfix
   └─→ DEPLOYMENT.md (rollback/deploy)
```

---

### "Preciso integrar com sistema externo"

```
1. Ver integrações existentes
   └─→ API_INTEGRATIONS.md

2. Planejar integração
   └─→ ARCHITECTURE.md (padrões)

3. Implementar
   └─→ DEVELOPMENT_GUIDE.md (Edge Functions)

4. Testar
   └─→ API_INTEGRATIONS.md (exemplos)

5. Documentar
   └─→ Atualizar API_INTEGRATIONS.md
```

---

### "Quero otimizar performance"

```
1. Medir performance atual
   └─→ TECHNICAL_SPECS.md (métricas)

2. Identificar gargalos
   └─→ ARCHITECTURE.md (performance budget)

3. Aplicar otimizações
   └─→ DEVELOPMENT_GUIDE.md (performance tips)
   └─→ FAQ.md (melhorar carregamento)

4. Medir novamente
   └─→ DEPLOYMENT.md (monitoring)
```

---

## 📊 Matriz de Documentos

|  | Conceitual | Prático | Referência |
|--|------------|---------|------------|
| **Negócio** | BUSINESS_SPECS | WORKFLOWS | GLOSSARY |
| **Técnico** | ARCHITECTURE | DEVELOPMENT_GUIDE | TECHNICAL_SPECS |
| **Dados** | DATA_MODEL | API_INTEGRATIONS | QUICK_REFERENCE |
| **Ops** | DEPLOYMENT | SECURITY | FAQ |
| **Futuro** | ROADMAP | - | - |

---

## 🏆 Documentos Mais Importantes

### Top 5 para Iniciantes

1. **README.md** - Comece aqui
2. **BUSINESS_SPECS.md** - Entenda o negócio
3. **DEVELOPMENT_GUIDE.md** - Aprenda a desenvolver
4. **QUICK_REFERENCE.md** - Tenha à mão
5. **FAQ.md** - Resolva dúvidas

---

### Top 5 para Experientes

1. **ARCHITECTURE.md** - Decisões arquiteturais
2. **DATA_MODEL.md** - Estrutura completa do banco
3. **SECURITY.md** - Segurança avançada
4. **API_INTEGRATIONS.md** - Integrações complexas
5. **WORKFLOWS.md** - Fluxos de sistema

---

## 📝 Checklist de Leitura

### Desenvolvedor Novo

- [ ] README.md
- [ ] BUSINESS_SPECS.md
- [ ] DEVELOPMENT_GUIDE.md (Setup)
- [ ] QUICK_REFERENCE.md
- [ ] FAQ.md (skim)

**Tempo**: ~2 horas  
**Resultado**: Pronto para começar a desenvolver

---

### Desenvolvedor Experiente

- [ ] ARCHITECTURE.md
- [ ] DATA_MODEL.md
- [ ] SECURITY.md
- [ ] API_INTEGRATIONS.md
- [ ] WORKFLOWS.md

**Tempo**: ~4 horas  
**Resultado**: Entendimento profundo do sistema

---

### Tech Lead/Arquiteto

- [ ] Todos os documentos (ordem recomendada acima)
- [ ] Revisar código-fonte
- [ ] Explorar banco de dados
- [ ] Testar fluxos críticos

**Tempo**: ~8 horas  
**Resultado**: Domínio completo da plataforma

---

## 🔄 Manutenção da Documentação

### Quando Atualizar

- ✅ Nova feature implementada → Atualizar ROADMAP.md e docs relevantes
- ✅ Mudança de arquitetura → Atualizar ARCHITECTURE.md
- ✅ Nova integração → Atualizar API_INTEGRATIONS.md
- ✅ Novo padrão de código → Atualizar DEVELOPMENT_GUIDE.md
- ✅ Bug comum encontrado → Adicionar em FAQ.md
- ✅ Novo termo → Adicionar em GLOSSARY.md

### Responsabilidades

- **Desenvolvedores**: Atualizar docs técnicos ao fazer mudanças
- **Product Manager**: Manter BUSINESS_SPECS e ROADMAP atualizados
- **DevOps**: Manter DEPLOYMENT e SECURITY atualizados
- **Tech Lead**: Revisar e aprovar mudanças na documentação

---

## 📞 Feedback sobre Documentação

**Encontrou erro?** Abra issue no GitHub  
**Falta informação?** Sugira adição via PR  
**Não entendeu algo?** Pergunte no FAQ ou Discord

---

**Última Atualização**: 15 de Março de 2026

---

**Dica**: Salve este mapa nos favoritos para navegação rápida!
