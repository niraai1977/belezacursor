# NetBeleza - Documentação Técnica

## Índice

### 📄 Documentação Principal

1. [Visão Geral](#visão-geral)
2. [Sumário Executivo](./EXECUTIVE_SUMMARY.md) ⭐ *Para stakeholders não-técnicos*
3. [Especificações Técnicas](./TECHNICAL_SPECS.md)
4. [Especificações de Negócio](./BUSINESS_SPECS.md)
5. [Arquitetura do Sistema](./ARCHITECTURE.md)
6. [Modelo de Dados](./DATA_MODEL.md)
7. [Guia de Desenvolvimento](./DEVELOPMENT_GUIDE.md)
8. [API e Integrações](./API_INTEGRATIONS.md)
9. [Fluxos de Trabalho](./WORKFLOWS.md)
10. [Deploy e Produção](./DEPLOYMENT.md)
11. [Segurança e Conformidade](./SECURITY.md)
12. [Responsividade e Mobile](./RESPONSIVENESS.md) 📱 *Novo!*
13. [Roadmap do Projeto](./ROADMAP.md)

### 📚 Recursos Auxiliares

14. [FAQ - Perguntas Frequentes](./FAQ.md)
15. [Guia Rápido de Referência](./QUICK_REFERENCE.md)
16. [Glossário de Termos](./GLOSSARY.md)
17. [Mapa de Navegação](./NAVIGATION_MAP.md)

---

## Visão Geral

**NetBeleza** é uma plataforma SaaS white-label de educação e marketplace para profissionais de beleza, construída com arquitetura multi-tenant.

### Propósito

Fornecer uma solução completa para empresas do setor de beleza oferecerem:
- Cursos online em vídeo (LMS)
- Mentorias individuais
- Marketplace de produtos
- Eventos e transmissões ao vivo
- Comunidade e networking

### Características Principais

- **Multi-tenant**: Cada empresa pode ter sua própria marca e identidade visual
- **White-label**: Personalização completa de cores, logos e design
- **PWA**: Funciona como aplicativo instalável com suporte offline
- **Realtime**: Atualizações em tempo real via Supabase
- **Multi-idioma**: Suporte a português, inglês e espanhol
- **Responsivo**: Interface adaptada para mobile, tablet e desktop

### Stack Tecnológica

#### Frontend
- **React 18.3.1** - Biblioteca UI
- **TypeScript 5.8.3** - Tipagem estática
- **Vite 5.4.19** - Build tool e dev server
- **React Router 6.30.1** - Roteamento

#### UI/UX
- **Shadcn UI** - Componentes reutilizáveis
- **Radix UI** - Componentes acessíveis
- **Tailwind CSS 3.4.17** - Estilização
- **Framer Motion 12.33.0** - Animações
- **Lucide React** - Ícones

#### Backend/Infraestrutura
- **Supabase** - BaaS (Backend as a Service)
  - PostgreSQL 14.1 - Banco de dados
  - Row Level Security (RLS) - Segurança
  - Supabase Auth - Autenticação
  - Supabase Storage - Armazenamento de arquivos
  - Supabase Realtime - WebSockets

#### Bibliotecas Auxiliares
- **TanStack Query 5.83.0** - Gerenciamento de estado assíncrono
- **React Hook Form 7.61.1** - Formulários
- **Zod 3.25.76** - Validação de schemas
- **i18next 25.8.4** - Internacionalização
- **date-fns 3.6.0** - Manipulação de datas
- **Recharts 2.15.4** - Gráficos e visualizações
- **TUS Client 4.2.3** - Upload resumível de arquivos grandes

### Estrutura do Projeto

```
netbeleza/
├── docs/                    # Documentação (você está aqui)
├── src/
│   ├── assets/             # Imagens, fontes, etc.
│   ├── components/         # Componentes React
│   │   ├── auth/          # Componentes de autenticação
│   │   ├── common/        # Componentes compartilhados
│   │   ├── creator/       # Componentes da área de criadores
│   │   ├── layouts/       # Layouts das páginas
│   │   ├── tenant/        # Componentes da área admin
│   │   └── ui/            # Componentes UI base (Shadcn)
│   ├── contexts/          # React Contexts (Auth, Tenant, Theme)
│   ├── hooks/             # Custom React Hooks
│   ├── integrations/      # Integrações externas (Supabase, Lovable)
│   ├── lib/               # Utilitários e configurações
│   ├── pages/             # Páginas da aplicação
│   ├── test/              # Testes
│   ├── types/             # Definições TypeScript
│   ├── App.tsx            # Componente raiz
│   └── main.tsx           # Entry point
├── supabase/
│   └── migrations/        # Migrações do banco de dados
├── public/                # Arquivos públicos estáticos
├── .env                   # Variáveis de ambiente
├── package.json           # Dependências do projeto
├── vite.config.ts         # Configuração do Vite
├── tailwind.config.ts     # Configuração do Tailwind
└── tsconfig.json          # Configuração do TypeScript
```

### Ambientes

- **Desenvolvimento**: `npm run dev` - http://localhost:8080
- **Preview**: `npm run preview` - Build local
- **Produção**: Hospedado via Lovable.dev

### Links Úteis

#### Documentação Completa

- **[Sumário Executivo](./EXECUTIVE_SUMMARY.md)** ⭐ - Visão de negócio para stakeholders
- **[Especificações Técnicas](./TECHNICAL_SPECS.md)** - Stack completa, configurações e ferramentas
- **[Especificações de Negócio](./BUSINESS_SPECS.md)** - Modelo de negócio, personas e funcionalidades
- **[Arquitetura do Sistema](./ARCHITECTURE.md)** - Diagramas, padrões e decisões arquiteturais
- **[Modelo de Dados](./DATA_MODEL.md)** - Estrutura do banco, tabelas e relacionamentos
- **[Guia de Desenvolvimento](./DEVELOPMENT_GUIDE.md)** - Como desenvolver, padrões e boas práticas
- **[API e Integrações](./API_INTEGRATIONS.md)** - Endpoints, webhooks e integrações externas
- **[Fluxos de Trabalho](./WORKFLOWS.md)** - Fluxos de usuário e sistema
- **[Deploy e Produção](./DEPLOYMENT.md)** - Como fazer deploy e configurar produção
- **[Segurança e Conformidade](./SECURITY.md)** - Segurança, LGPD e boas práticas
- **[Roadmap do Projeto](./ROADMAP.md)** - Planejamento e próximas features
- **[FAQ](./FAQ.md)** - Perguntas frequentes e troubleshooting
- **[Guia Rápido](./QUICK_REFERENCE.md)** - Referência rápida e cheat sheets
- **[Glossário](./GLOSSARY.md)** - Definições de termos técnicos e de negócio
- **[Mapa de Navegação](./NAVIGATION_MAP.md)** - Guia visual para navegar na documentação

#### Para Começar

**Stakeholder/Investidor?** Comece pelo **[Sumário Executivo](./EXECUTIVE_SUMMARY.md)** ⭐

**Novo desenvolvedor?** Comece por aqui:
1. Leia a [Visão Geral](#visão-geral) abaixo
2. Configure o ambiente: [Guia de Desenvolvimento](./DEVELOPMENT_GUIDE.md)
3. Entenda a arquitetura: [Arquitetura do Sistema](./ARCHITECTURE.md)
4. Consulte o [Guia Rápido](./QUICK_REFERENCE.md) durante o desenvolvimento

**Perdido?** Use o **[Mapa de Navegação](./NAVIGATION_MAP.md)** 🗺️

**Dúvidas?** Consulte o [FAQ](./FAQ.md) ou [Glossário](./GLOSSARY.md)

---

---

## Documentação Completa

Esta pasta contém **17 documentos** cobrindo todos os aspectos do projeto:

### 📋 Documentos Criados

| Documento | Descrição | Páginas |
|-----------|-----------|---------|
| **[README.md](./README.md)** | Índice principal e visão geral | Este arquivo |
| **[TECHNICAL_SPECS.md](./TECHNICAL_SPECS.md)** | Stack completa, configurações e ferramentas | ~16KB |
| **[BUSINESS_SPECS.md](./BUSINESS_SPECS.md)** | Modelo de negócio, personas e funcionalidades | ~18KB |
| **[ARCHITECTURE.md](./ARCHITECTURE.md)** | Diagramas, padrões e decisões arquiteturais | ~30KB |
| **[DATA_MODEL.md](./DATA_MODEL.md)** | Estrutura do banco, tabelas e relacionamentos | ~33KB |
| **[DEVELOPMENT_GUIDE.md](./DEVELOPMENT_GUIDE.md)** | Como desenvolver, padrões e boas práticas | ~32KB |
| **[API_INTEGRATIONS.md](./API_INTEGRATIONS.md)** | Endpoints, webhooks e integrações externas | ~31KB |
| **[WORKFLOWS.md](./WORKFLOWS.md)** | Fluxos de usuário e sistema | ~58KB |
| **[DEPLOYMENT.md](./DEPLOYMENT.md)** | Como fazer deploy e configurar produção | ~25KB |
| **[SECURITY.md](./SECURITY.md)** | Segurança, LGPD e boas práticas | ~30KB |
| **[RESPONSIVENESS.md](./RESPONSIVENESS.md)** | 📱 Responsividade mobile-first e PWA | ~14KB |
| **[ROADMAP.md](./ROADMAP.md)** | Planejamento e próximas features | ~23KB |
| **[FAQ.md](./FAQ.md)** | Perguntas frequentes e troubleshooting | ~29KB |
| **[QUICK_REFERENCE.md](./QUICK_REFERENCE.md)** | Referência rápida e cheat sheets | ~24KB |
| **[GLOSSARY.md](./GLOSSARY.md)** | Definições de termos técnicos e de negócio | ~19KB |
| **[NAVIGATION_MAP.md](./NAVIGATION_MAP.md)** | Mapa visual para navegar na documentação | ~15KB |

**Total**: ~415KB de documentação técnica completa

---

## Como Usar Esta Documentação

### 🚀 Início Rápido (5 minutos)

1. Leia a [Visão Geral](#visão-geral) abaixo
2. Configure o ambiente: [Setup Inicial](./DEVELOPMENT_GUIDE.md#setup-inicial)
3. Execute: `npm install && npm run dev`
4. Acesse: http://localhost:8080

### 📚 Estudo Completo (2-3 horas)

**Ordem recomendada**:

1. **[README.md](./README.md)** - Visão geral (você está aqui)
2. **[BUSINESS_SPECS.md](./BUSINESS_SPECS.md)** - Entender o negócio
3. **[ARCHITECTURE.md](./ARCHITECTURE.md)** - Entender a arquitetura
4. **[DATA_MODEL.md](./DATA_MODEL.md)** - Entender o banco de dados
5. **[DEVELOPMENT_GUIDE.md](./DEVELOPMENT_GUIDE.md)** - Começar a desenvolver
6. **[QUICK_REFERENCE.md](./QUICK_REFERENCE.md)** - Ter à mão durante desenvolvimento

### 🔍 Consulta Específica

Use o documento apropriado:

- **Precisa fazer deploy?** → [DEPLOYMENT.md](./DEPLOYMENT.md)
- **Dúvida sobre API?** → [API_INTEGRATIONS.md](./API_INTEGRATIONS.md)
- **Entender um fluxo?** → [WORKFLOWS.md](./WORKFLOWS.md)
- **Questão de segurança?** → [SECURITY.md](./SECURITY.md)
- **Ver o que vem por aí?** → [ROADMAP.md](./ROADMAP.md)
- **Problema ou dúvida?** → [FAQ.md](./FAQ.md)

---

## Estrutura da Documentação

```
docs/
├── README.md                    # 📖 Índice principal (você está aqui)
├── EXECUTIVE_SUMMARY.md         # ⭐ Sumário executivo (stakeholders)
├── NAVIGATION_MAP.md            # 🗺️ Mapa de navegação da documentação
│
├── TECHNICAL_SPECS.md           # 🔧 Stack e configurações técnicas
├── BUSINESS_SPECS.md            # 💼 Modelo de negócio e funcionalidades
├── ARCHITECTURE.md              # 🏗️ Arquitetura e padrões de design
├── DATA_MODEL.md                # 🗄️ Estrutura do banco de dados
│
├── DEVELOPMENT_GUIDE.md         # 👨‍💻 Guia completo de desenvolvimento
├── API_INTEGRATIONS.md          # 🔌 APIs, webhooks e integrações
├── WORKFLOWS.md                 # 🔄 Fluxos de usuário e sistema
├── DEPLOYMENT.md                # 🚀 Deploy e configuração de produção
├── SECURITY.md                  # 🔒 Segurança, RLS e conformidade LGPD
├── RESPONSIVENESS.md            # 📱 Responsividade mobile-first e PWA
│
├── ROADMAP.md                   # 🗺️ Planejamento e próximas features
├── FAQ.md                       # ❓ Perguntas frequentes e troubleshooting
├── QUICK_REFERENCE.md           # ⚡ Referência rápida e cheat sheets
└── GLOSSARY.md                  # 📚 Glossário de termos técnicos
```

---

**Versão**: 0.0.0  
**Última Atualização**: 15 de Março de 2026  
**Documentação Completa**: 16 arquivos, ~428KB de conteúdo

---

## 📊 Estatísticas da Documentação

- **Total de Documentos**: 16
- **Tamanho Total**: ~428KB
- **Páginas Equivalentes**: ~215 páginas A4
- **Tempo de Leitura**: ~7-9 horas (completo)
- **Diagramas e Fluxogramas**: 25+
- **Exemplos de Código**: 150+
- **Tabelas de Referência**: 65+
- **Snippets Reutilizáveis**: 50+
- **Casos de Uso Documentados**: 30+

---

## 🎯 Navegação Rápida por Objetivo

**Quero entender o projeto**  
→ [Visão Geral](#visão-geral) + [BUSINESS_SPECS.md](./BUSINESS_SPECS.md)

**Quero começar a desenvolver**  
→ [DEVELOPMENT_GUIDE.md](./DEVELOPMENT_GUIDE.md) + [QUICK_REFERENCE.md](./QUICK_REFERENCE.md)

**Quero entender a arquitetura**  
→ [ARCHITECTURE.md](./ARCHITECTURE.md) + [DATA_MODEL.md](./DATA_MODEL.md)

**Quero fazer deploy**  
→ [DEPLOYMENT.md](./DEPLOYMENT.md)

**Tenho uma dúvida**  
→ [FAQ.md](./FAQ.md) + [GLOSSARY.md](./GLOSSARY.md)

**Quero integrar com API**  
→ [API_INTEGRATIONS.md](./API_INTEGRATIONS.md)

**Preocupado com segurança**  
→ [SECURITY.md](./SECURITY.md)

**Quero ver o futuro do projeto**  
→ [ROADMAP.md](./ROADMAP.md)

---

## 📞 Suporte

**Documentação**: Você está aqui!  
**Issues**: [GitHub Issues](https://github.com/seu-usuario/netbeleza/issues)  
**Email**: suporte@netbeleza.com  
**Comunidade**: [Discord](https://discord.gg/netbeleza) (futuro)

---

**Desenvolvido com ❤️ para profissionais de beleza**
