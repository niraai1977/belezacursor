# NetBeleza

**Plataforma SaaS White-Label de Educação para Profissionais de Beleza**

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-18.3.1-61dafb.svg)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8.3-3178c6.svg)](https://www.typescriptlang.org)
[![Supabase](https://img.shields.io/badge/Supabase-2.95.1-3ecf8e.svg)](https://supabase.com)

---

## 🎯 O que é NetBeleza?

NetBeleza é uma **plataforma completa de educação e marketplace** para profissionais de beleza, oferecendo:

- 🎓 **LMS (Learning Management System)** - Cursos em vídeo com módulos, aulas e certificados
- 👥 **Sistema de Mentorias** - Agendamento de sessões individuais com mentores
- 🛍️ **Marketplace** - Venda de produtos exclusivos para profissionais
- 📅 **Eventos e Lives** - Transmissões ao vivo e webinars
- 🎨 **White-Label** - Personalização completa de marca (cores, logo, domínio)
- 🏢 **Multi-Tenant** - Arquitetura que suporta múltiplas empresas isoladas

---

## 🚀 Início Rápido

### Pré-requisitos

- Node.js >= 18.x
- npm >= 9.x

### Instalação

```bash
# 1. Clonar repositório
git clone <repository-url>
cd netbeleza

# 2. Instalar dependências
npm install

# 3. Configurar variáveis de ambiente
cp .env.example .env
# Editar .env com suas credenciais do Supabase

# 4. Iniciar servidor de desenvolvimento
npm run dev
```

Acesse: **http://localhost:8080**

---

## 📚 Documentação Completa

**Documentação técnica completa disponível em [`/docs`](./docs/)**

### Documentos Principais

| Documento | Descrição |
|-----------|-----------|
| **[📖 README](./docs/README.md)** | Índice principal da documentação |
| **[🔧 Especificações Técnicas](./docs/TECHNICAL_SPECS.md)** | Stack, configurações e ferramentas |
| **[💼 Especificações de Negócio](./docs/BUSINESS_SPECS.md)** | Modelo de negócio e funcionalidades |
| **[🏗️ Arquitetura](./docs/ARCHITECTURE.md)** | Diagramas e padrões arquiteturais |
| **[🗄️ Modelo de Dados](./docs/DATA_MODEL.md)** | Estrutura do banco de dados |
| **[👨‍💻 Guia de Desenvolvimento](./docs/DEVELOPMENT_GUIDE.md)** | Como desenvolver e contribuir |
| **[🔌 API e Integrações](./docs/API_INTEGRATIONS.md)** | Endpoints e integrações |
| **[🔄 Fluxos de Trabalho](./docs/WORKFLOWS.md)** | Fluxos de usuário e sistema |
| **[🚀 Deploy](./docs/DEPLOYMENT.md)** | Como fazer deploy |
| **[🔒 Segurança](./docs/SECURITY.md)** | Segurança e conformidade LGPD |
| **[🗺️ Roadmap](./docs/ROADMAP.md)** | Planejamento futuro |
| **[❓ FAQ](./docs/FAQ.md)** | Perguntas frequentes |
| **[⚡ Referência Rápida](./docs/QUICK_REFERENCE.md)** | Cheat sheets e snippets |
| **[📚 Glossário](./docs/GLOSSARY.md)** | Definições de termos |

**Total**: 14 documentos, ~380KB de documentação técnica completa

---

## 🛠️ Tecnologias

### Frontend
- **React 18.3.1** - Biblioteca UI
- **TypeScript 5.8.3** - Tipagem estática
- **Vite 5.4.19** - Build tool
- **Tailwind CSS 3.4.17** - Framework CSS
- **Shadcn UI** - Componentes reutilizáveis
- **TanStack Query 5.83.0** - State management

### Backend (Supabase)
- **PostgreSQL 14.1** - Banco de dados
- **Row Level Security** - Isolamento multi-tenant
- **Supabase Auth** - Autenticação
- **Supabase Storage** - Armazenamento de arquivos
- **Supabase Realtime** - WebSockets

Ver [especificações técnicas completas](./docs/TECHNICAL_SPECS.md).

---

## 📦 Scripts Disponíveis

```bash
npm run dev          # Servidor de desenvolvimento (porta 8080)
npm run build        # Build de produção
npm run preview      # Preview do build local
npm run lint         # Executar linter
npm run test         # Executar testes
npm run test:watch   # Testes em modo watch
```

---

## 🏗️ Estrutura do Projeto

```
netbeleza/
├── docs/                    # 📚 Documentação completa
├── src/
│   ├── components/         # 🧩 Componentes React
│   │   ├── auth/          # Autenticação e guards
│   │   ├── common/        # Componentes compartilhados
│   │   ├── creator/       # Área de criadores
│   │   ├── tenant/        # Área administrativa
│   │   ├── layouts/       # Layouts das páginas
│   │   └── ui/            # Componentes base (Shadcn)
│   ├── contexts/          # React Contexts
│   ├── hooks/             # Custom hooks
│   ├── pages/             # Páginas da aplicação
│   ├── integrations/      # Supabase e outras integrações
│   ├── lib/               # Utilitários
│   └── types/             # Tipos TypeScript
├── supabase/
│   └── migrations/        # Migrações do banco
└── public/                # Assets estáticos
```

---

## 👥 Perfis de Usuário

| Role | Descrição | Acesso |
|------|-----------|--------|
| **Super Admin** | Administrador da plataforma | Tudo |
| **Tenant Admin** | Administrador da empresa | Gestão completa do tenant |
| **Collaborator** | Criador de conteúdo | Criar cursos e mentorias |
| **Company** | Empresa parceira | Vender produtos |
| **Subscriber** | Aluno/assinante | Consumir conteúdo |

Ver [matriz de permissões completa](./docs/BUSINESS_SPECS.md#sistema-de-permissões).

---

## 🔐 Segurança

- ✅ Row Level Security (RLS) em todas as tabelas
- ✅ Autenticação JWT via Supabase
- ✅ HTTPS obrigatório em produção
- ✅ Isolamento completo entre tenants
- ✅ Conformidade com LGPD
- ✅ Criptografia AES-256 em repouso
- ✅ Headers de segurança (CSP, HSTS, etc.)

Ver [documentação de segurança completa](./docs/SECURITY.md).

---

## 🌍 Ambientes

| Ambiente | URL | Status |
|----------|-----|--------|
| **Desenvolvimento** | http://localhost:8080 | Local |
| **Produção** | https://netbeleza.lovable.app | ✅ Ativo |

---

## 🤝 Contribuindo

Contribuições são bem-vindas! Por favor:

1. Fork o repositório
2. Crie uma branch: `git checkout -b feature/minha-feature`
3. Commit suas mudanças: `git commit -m "feat: adicionar funcionalidade X"`
4. Push para a branch: `git push origin feature/minha-feature`
5. Abra um Pull Request

Ver [guia de contribuição detalhado](./docs/DEVELOPMENT_GUIDE.md).

---

## 📄 Licença

Este projeto está sob a licença MIT. Ver arquivo [LICENSE](LICENSE) para mais detalhes.

---

## 📞 Contato

- **Website**: https://netbeleza.lovable.app
- **Email**: contato@netbeleza.com
- **Documentação**: [/docs](./docs/)

---

## Project Info (Lovable)

**URL**: https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
