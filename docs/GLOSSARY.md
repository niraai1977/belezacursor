# Glossário - NetBeleza

## A

**Accessibility (Acessibilidade)**  
Prática de tornar aplicações web utilizáveis por pessoas com deficiências. Inclui suporte a leitores de tela, navegação por teclado, contraste de cores adequado, etc.

**API (Application Programming Interface)**  
Interface que permite comunicação entre sistemas. NetBeleza usa a API REST do Supabase (PostgREST).

**API Key**  
Chave de autenticação para acessar APIs. Usado para integração de sistemas externos com NetBeleza.

**ARIA (Accessible Rich Internet Applications)**  
Conjunto de atributos HTML que melhoram acessibilidade de aplicações web dinâmicas.

**Authentication (Autenticação)**  
Processo de verificar identidade de um usuário (ex: login com email/senha).

**Authorization (Autorização)**  
Processo de verificar se usuário autenticado tem permissão para realizar uma ação (ex: RBAC).

---

## B

**BaaS (Backend as a Service)**  
Serviço de backend gerenciado. NetBeleza usa Supabase como BaaS.

**Branding**  
Identidade visual de uma marca. No NetBeleza, cada tenant pode personalizar cores, logo, fontes, etc.

**Bundle**  
Arquivo JavaScript final gerado pelo build, contendo todo o código da aplicação.

**Bundle Size**  
Tamanho total dos arquivos JavaScript. Menor = carregamento mais rápido.

---

## C

**Cache**  
Armazenamento temporário de dados para acesso rápido. NetBeleza usa 3 níveis: TanStack Query, Service Worker e HTTP cache.

**CDN (Content Delivery Network)**  
Rede de servidores distribuídos geograficamente que servem conteúdo estático rapidamente.

**Certificate (Certificado)**  
Documento que comprova conclusão de um curso. NetBeleza gera certificados automaticamente ao completar 100% das aulas.

**Chunk**  
Pedaço de código JavaScript separado do bundle principal. Usado para code splitting.

**Code Splitting**  
Técnica de dividir código em múltiplos arquivos menores, carregados sob demanda.

**Collaborator (Colaborador)**  
Role de usuário que cria conteúdo (cursos, mentorias) no NetBeleza.

**Component (Componente)**  
Bloco reutilizável de UI em React. Ex: Button, Card, Dialog.

**CORS (Cross-Origin Resource Sharing)**  
Mecanismo que permite requisições entre domínios diferentes.

**Course (Curso)**  
Conteúdo educacional estruturado em módulos e aulas.

**CRUD**  
Create, Read, Update, Delete - Operações básicas de banco de dados.

**CSP (Content Security Policy)**  
Header HTTP que previne ataques XSS definindo fontes permitidas de conteúdo.

**CSR (Client-Side Rendering)**  
Renderização no navegador (client). NetBeleza é uma SPA com CSR.

**Custom Card**  
Card personalizado que tenant admin pode adicionar em qualquer seção da home.

---

## D

**Dashboard**  
Painel de controle com métricas e ações. NetBeleza tem dashboards diferentes para cada role.

**Database (Banco de Dados)**  
Sistema de armazenamento de dados. NetBeleza usa PostgreSQL via Supabase.

**Debounce**  
Técnica de atrasar execução de função até parar de receber eventos. Útil em buscas.

**Deploy**  
Processo de publicar aplicação em produção.

**DevOps**  
Práticas que combinam desenvolvimento e operações para deploy rápido e confiável.

**DDoS (Distributed Denial of Service)**  
Ataque que sobrecarrega servidor com requisições. Mitigado por rate limiting.

**Docker**  
Plataforma de containerização. Supabase CLI usa Docker para ambiente local.

---

## E

**Edge Function**  
Função serverless executada na borda da rede (próxima ao usuário). Supabase suporta Edge Functions com Deno.

**Enrollment (Matrícula)**  
Registro de que um usuário está inscrito em um curso.

**Environment Variable (Variável de Ambiente)**  
Configuração externa ao código. Ex: `VITE_SUPABASE_URL`.

**Event (Evento)**  
Acontecimento ao vivo (live, workshop, webinar) na plataforma.

---

## F

**Feature Flag**  
Técnica de habilitar/desabilitar features sem deploy. NetBeleza usa `tenant.features`.

**Foreign Key**  
Chave estrangeira que cria relacionamento entre tabelas.

**Form (Formulário)**  
Interface para capturar input do usuário. NetBeleza usa React Hook Form + Zod.

**Frontend**  
Parte da aplicação que roda no navegador (React).

---

## G

**Gamification (Gamificação)**  
Uso de elementos de jogos (pontos, badges, ranking) para engajar usuários.

**Git**  
Sistema de controle de versão. NetBeleza usa Git + GitHub.

**Guard (Route Guard)**  
Componente que protege rotas, verificando autenticação e permissões.

---

## H

**Hash**  
Função criptográfica unidirecional. Usado para senhas (bcrypt) e cache busting (nomes de arquivos).

**HMR (Hot Module Replacement)**  
Atualização de módulos sem reload completo da página. Vite suporta HMR.

**Hook (Custom Hook)**  
Função React que encapsula lógica reutilizável. Ex: `useCourses()`.

**HTTPS**  
HTTP seguro com criptografia TLS. Obrigatório em produção.

---

## I

**i18n (Internationalization)**  
Processo de preparar aplicação para múltiplos idiomas. NetBeleza usa i18next.

**Idempotent**  
Operação que pode ser executada múltiplas vezes com o mesmo resultado. Importante para retry logic.

**Index (Índice)**  
Estrutura de banco de dados que acelera queries. NetBeleza tem índices em colunas frequentemente consultadas.

**Integration (Integração)**  
Conexão com sistema externo. Ex: Stripe, SendGrid, Panda Video.

---

## J

**JWT (JSON Web Token)**  
Token de autenticação em formato JSON, assinado criptograficamente. Supabase usa JWT.

**JSON (JavaScript Object Notation)**  
Formato de dados estruturados. Usado em APIs e configurações.

**JSONB**  
Tipo de dado do PostgreSQL para armazenar JSON de forma eficiente. Usado em campos `branding`, `features`, `settings`.

---

## K

**Key (Chave)**  
Identificador único. Ex: Primary Key (PK), Foreign Key (FK), API Key.

---

## L

**Lazy Loading**  
Técnica de carregar recursos apenas quando necessário. Melhora performance inicial.

**Lesson (Aula)**  
Unidade de conteúdo dentro de um módulo de curso. Contém vídeo e materiais.

**LGPD (Lei Geral de Proteção de Dados)**  
Lei brasileira 13.709/2018 que regula tratamento de dados pessoais.

**LMS (Learning Management System)**  
Sistema de gestão de aprendizagem. NetBeleza é um LMS especializado em beleza.

---

## M

**Marketplace**  
Plataforma onde produtos e serviços são vendidos. NetBeleza tem marketplace de mentorias e produtos.

**Mentorship (Mentoria)**  
Sessão individual de orientação com mentor especializado.

**Migration (Migração)**  
Script SQL que modifica estrutura do banco de dados. Versionado e aplicado sequencialmente.

**Module (Módulo)**  
Agrupamento de aulas dentro de um curso. Ex: "Módulo 1: Fundamentos de Coloração".

**Multi-tenant**  
Arquitetura que suporta múltiplos clientes (tenants) isolados na mesma aplicação.

**Mutation**  
Operação de escrita (INSERT, UPDATE, DELETE). No TanStack Query, useMutation gerencia mutations.

---

## N

**Navigation (Navegação)**  
Sistema de rotas da aplicação. NetBeleza usa React Router.

**Notification (Notificação)**  
Alerta para usuário sobre evento importante. Pode ser in-app, email, push, SMS.

---

## O

**OAuth**  
Protocolo de autenticação via terceiros (Google, Facebook, etc.). Planejado para NetBeleza.

**Onboarding**  
Processo de boas-vindas e orientação para novos usuários.

**Optimistic Update**  
Atualizar UI antes de confirmar com servidor. Melhora percepção de velocidade.

---

## P

**Pagination (Paginação)**  
Dividir resultados em páginas. Ex: 20 cursos por página.

**Permission (Permissão)**  
Autorização para realizar ação específica. Controlado por RBAC.

**Policy (Política)**  
Regra de Row Level Security que define quem pode acessar/modificar dados.

**PostgREST**  
API REST automática gerada a partir do schema PostgreSQL. Usado pelo Supabase.

**Primary Key (Chave Primária)**  
Identificador único de registro em tabela. Geralmente UUID no NetBeleza.

**Profile (Perfil)**  
Dados estendidos do usuário (nome, foto, bio, etc.).

**Progress (Progresso)**  
Porcentagem de conclusão de curso ou aula.

**PWA (Progressive Web App)**  
Aplicação web que funciona como app nativo (instalável, offline, etc.).

---

## Q

**Query**  
Consulta ao banco de dados (SELECT). No TanStack Query, useQuery gerencia queries.

**Query Client**  
Cliente do TanStack Query que gerencia cache e sincronização de dados.

---

## R

**Rating (Avaliação)**  
Nota de 1-5 estrelas dada por usuário a curso ou aula.

**RBAC (Role-Based Access Control)**  
Controle de acesso baseado em roles. NetBeleza tem 6 roles.

**React**  
Biblioteca JavaScript para construir interfaces. NetBeleza é construído com React 18.

**Realtime**  
Atualizações em tempo real via WebSockets. Supabase Realtime permite sincronização instantânea.

**Refetch**  
Buscar dados novamente do servidor. Usado para atualizar cache.

**Responsive (Responsivo)**  
Design que se adapta a diferentes tamanhos de tela (mobile, tablet, desktop).

**REST (Representational State Transfer)**  
Arquitetura de API usando HTTP. Supabase expõe API REST.

**RLS (Row Level Security)**  
Segurança em nível de linha do PostgreSQL. Garante isolamento entre tenants.

**Role**  
Papel de usuário no sistema. Ex: subscriber, collaborator, tenant_admin.

**Rollback**  
Reverter para versão anterior (código ou banco de dados).

**Route (Rota)**  
Caminho de URL na aplicação. Ex: `/app/courses`.

---

## S

**SaaS (Software as a Service)**  
Software acessado via internet, sem instalação. NetBeleza é SaaS.

**Schema**  
Estrutura do banco de dados (tabelas, colunas, tipos).

**Scope**  
Escopo de acesso. Ex: JWT scope define o que token pode acessar.

**SEO (Search Engine Optimization)**  
Otimização para mecanismos de busca. Importante para landing page.

**Service Worker**  
Script que roda em background no navegador, habilitando PWA.

**Session**  
Sessão autenticada de usuário. Armazenada no localStorage.

**Shadcn UI**  
Coleção de componentes React reutilizáveis. Base do design system do NetBeleza.

**SPA (Single Page Application)**  
Aplicação que carrega uma vez e navega sem reload. NetBeleza é SPA.

**SQL (Structured Query Language)**  
Linguagem para consultar bancos de dados relacionais.

**SSO (Single Sign-On)**  
Autenticação única para múltiplos sistemas. Planejado para plano Enterprise.

**Stale (Obsoleto)**  
Dado em cache que pode estar desatualizado. TanStack Query marca dados como stale após 5 minutos.

**Storage**  
Armazenamento de arquivos. Supabase Storage guarda vídeos, imagens, PDFs.

**Subscriber (Assinante)**  
Role de usuário que consome conteúdo (assiste cursos, compra mentorias).

**Subscription (Inscrição)**  
1. Assinatura de plano (recorrente)  
2. Inscrição em evento  
3. Subscription do Realtime (WebSocket)

**Supabase**  
Backend as a Service usado pelo NetBeleza. Inclui PostgreSQL, Auth, Storage, Realtime.

---

## T

**Tailwind CSS**  
Framework CSS utility-first. NetBeleza usa Tailwind para estilização.

**TanStack Query**  
Biblioteca para gerenciar estado assíncrono (cache, sincronização). Anteriormente React Query.

**Tenant**  
Empresa cliente que usa a plataforma. Cada tenant é isolado dos demais.

**Theme (Tema)**  
Esquema de cores da aplicação (light/dark). NetBeleza suporta temas customizados por tenant.

**Throttle**  
Limitar frequência de execução de função. Diferente de debounce (que atrasa).

**Toast**  
Notificação temporária na tela. NetBeleza usa Sonner para toasts.

**Token**  
Credencial de autenticação. JWT token usado em requisições à API.

**Tree Shaking**  
Remoção de código não usado do bundle final. Vite faz tree shaking automaticamente.

**Trigger**  
Função do banco que executa automaticamente em eventos (INSERT, UPDATE, DELETE).

**TUS (Tus Resumable Upload Protocol)**  
Protocolo para upload resumível de arquivos grandes. Suporta pause/resume.

**TypeScript**  
Superset de JavaScript com tipagem estática. NetBeleza é 100% TypeScript.

---

## U

**UI (User Interface)**  
Interface de usuário. Parte visual da aplicação.

**Upload**  
Envio de arquivo do cliente para servidor. NetBeleza suporta upload resumível.

**URL (Uniform Resource Locator)**  
Endereço web. Ex: `https://netbeleza.lovable.app/app/courses`.

**User (Usuário)**  
Pessoa que usa a plataforma. Pode ter diferentes roles.

**UUID (Universally Unique Identifier)**  
Identificador único universal. Formato: `550e8400-e29b-41d4-a716-446655440000`.

**UX (User Experience)**  
Experiência do usuário ao interagir com aplicação.

---

## V

**Validation (Validação)**  
Verificação de dados de entrada. NetBeleza usa Zod para validação.

**View (Visão)**  
1. Componente React que renderiza UI  
2. View do banco de dados (query pré-definida)

**Vite**  
Build tool moderno e rápido. NetBeleza usa Vite.

**VPC (Virtual Private Cloud)**  
Rede isolada na nuvem. Banco Supabase roda em VPC.

---

## W

**Webhook**  
Notificação HTTP automática quando evento ocorre. Ex: pagamento confirmado → webhook dispara.

**WebSocket**  
Protocolo de comunicação bidirecional em tempo real. Usado pelo Supabase Realtime.

**White-label**  
Produto sem marca, totalmente personalizável pelo cliente. NetBeleza oferece white-label no plano Enterprise.

**Workbox**  
Biblioteca para gerenciar Service Workers. Usado pelo vite-plugin-pwa.

---

## X

**XSS (Cross-Site Scripting)**  
Ataque que injeta scripts maliciosos. Prevenido por sanitização de HTML e CSP.

---

## Z

**Zod**  
Biblioteca TypeScript para validação de schemas. Usado em formulários e APIs.

---

## Termos Específicos do Domínio

### Beleza e Educação

**Categoria**  
Área de especialização. Ex: Coloração, Cortes, Maquiagem, Unhas, etc.

**Creator (Criador)**  
Profissional que cria conteúdo educacional (cursos, mentorias).

**Instructor (Instrutor)**  
Sinônimo de creator. Pessoa que ensina no curso.

**Level (Nível)**  
Dificuldade do curso: Iniciante, Intermediário, Avançado.

**Live**  
Transmissão ao vivo. Evento em tempo real.

**Mentor**  
Profissional experiente que oferece mentorias individuais.

**Preview**  
Trecho de vídeo para demonstração antes de matricular no curso.

**Specialty (Especialidade)**  
Área específica de expertise. Ex: "Coloração de cabelos cacheados".

---

### Plataforma

**Admin**  
Administrador. Pode ser tenant_admin, super_admin ou developer_admin.

**Approval (Aprovação)**  
Processo de revisar e aprovar conteúdo antes de publicar.

**Company (Empresa)**  
Empresa parceira que vende produtos no marketplace.

**Content (Conteúdo)**  
Qualquer material educacional: cursos, aulas, materiais de apoio.

**Dashboard**  
Painel principal de cada área (subscriber, creator, tenant, etc.).

**Hub**  
Centro de controle. Ex: Creator Hub = área principal do criador.

**Landing Page**  
Página inicial pública (não autenticada).

**Marketplace**  
Área onde mentorias e produtos são vendidos.

**Player**  
Interface de reprodução de vídeo.

**Session**  
1. Sessão autenticada de usuário  
2. Sessão de mentoria

**Slide**  
Item do hero carousel na landing page.

**Tenant**  
Empresa cliente que usa a plataforma.

---

## Acrônimos Técnicos

| Acrônimo | Significado | Contexto |
|----------|-------------|----------|
| **API** | Application Programming Interface | Comunicação entre sistemas |
| **CDN** | Content Delivery Network | Distribuição de conteúdo |
| **CORS** | Cross-Origin Resource Sharing | Segurança de requisições |
| **CRUD** | Create, Read, Update, Delete | Operações básicas |
| **CSP** | Content Security Policy | Segurança contra XSS |
| **CSS** | Cascading Style Sheets | Estilização |
| **DDoS** | Distributed Denial of Service | Ataque de negação de serviço |
| **DNS** | Domain Name System | Resolução de domínios |
| **FK** | Foreign Key | Chave estrangeira |
| **HTML** | HyperText Markup Language | Estrutura de páginas |
| **HTTP** | HyperText Transfer Protocol | Protocolo web |
| **HTTPS** | HTTP Secure | HTTP com criptografia |
| **JWT** | JSON Web Token | Token de autenticação |
| **LGPD** | Lei Geral de Proteção de Dados | Lei brasileira de privacidade |
| **LMS** | Learning Management System | Sistema de gestão de aprendizagem |
| **MFA** | Multi-Factor Authentication | Autenticação de múltiplos fatores |
| **ORM** | Object-Relational Mapping | Mapeamento objeto-relacional |
| **PK** | Primary Key | Chave primária |
| **PWA** | Progressive Web App | App web progressivo |
| **RBAC** | Role-Based Access Control | Controle de acesso por roles |
| **REST** | Representational State Transfer | Arquitetura de API |
| **RLS** | Row Level Security | Segurança em nível de linha |
| **RPC** | Remote Procedure Call | Chamada de função remota |
| **SaaS** | Software as a Service | Software como serviço |
| **SEO** | Search Engine Optimization | Otimização para buscadores |
| **SPA** | Single Page Application | Aplicação de página única |
| **SQL** | Structured Query Language | Linguagem de consulta |
| **SSO** | Single Sign-On | Autenticação única |
| **SSR** | Server-Side Rendering | Renderização no servidor |
| **TLS** | Transport Layer Security | Segurança de transporte |
| **TTL** | Time To Live | Tempo de vida (cache) |
| **UI** | User Interface | Interface de usuário |
| **URL** | Uniform Resource Locator | Endereço web |
| **UUID** | Universally Unique Identifier | Identificador único universal |
| **UX** | User Experience | Experiência do usuário |
| **WCAG** | Web Content Accessibility Guidelines | Diretrizes de acessibilidade |
| **XSS** | Cross-Site Scripting | Ataque de injeção de script |

---

## Termos do Supabase

**Auth**  
Serviço de autenticação do Supabase (GoTrue).

**Bucket**  
Container de arquivos no Supabase Storage.

**Edge Function**  
Função serverless do Supabase (Deno runtime).

**GoTrue**  
Motor de autenticação do Supabase.

**Postgres**  
Banco de dados PostgreSQL usado pelo Supabase.

**PostgREST**  
API REST automática gerada do schema PostgreSQL.

**Realtime**  
Serviço de WebSocket do Supabase para updates em tempo real.

**Storage**  
Serviço de armazenamento de arquivos do Supabase (S3-compatible).

---

## Termos do React

**Component**  
Bloco reutilizável de UI.

**Context**  
Mecanismo para compartilhar estado entre componentes sem prop drilling.

**Effect**  
Side effect gerenciado por `useEffect`. Ex: fetch de dados, subscriptions.

**Hook**  
Função especial do React que permite usar features como state e lifecycle em componentes funcionais.

**JSX**  
Sintaxe que mistura JavaScript e HTML.

**Props**  
Propriedades passadas de componente pai para filho.

**Ref**  
Referência a elemento DOM ou valor que persiste entre renders.

**Render**  
Processo de gerar UI a partir de componentes.

**State**  
Dados que mudam ao longo do tempo e causam re-render.

---

## Termos de Negócio

**Churn**  
Taxa de cancelamento de assinantes.

**Cohort**  
Grupo de usuários que compartilham característica comum. Ex: "Usuários que se cadastraram em março".

**Commission (Comissão)**  
Porcentagem sobre venda paga ao tenant ou plataforma.

**Conversion Rate**  
Taxa de conversão. Ex: visitantes que se tornam assinantes.

**Engagement**  
Nível de interação e envolvimento dos usuários.

**Freemium**  
Modelo de negócio com plano gratuito e planos pagos.

**KPI (Key Performance Indicator)**  
Indicador-chave de performance. Ex: taxa de conclusão de cursos.

**LTV (Lifetime Value)**  
Valor total que cliente gera durante relacionamento com empresa.

**MRR (Monthly Recurring Revenue)**  
Receita recorrente mensal.

**NPS (Net Promoter Score)**  
Métrica de satisfação do cliente (-100 a +100).

**Retention**  
Taxa de retenção de usuários ao longo do tempo.

**Revenue**  
Receita gerada pela plataforma.

---

## Termos de DevOps

**CI/CD**  
Continuous Integration / Continuous Deployment - Automação de testes e deploy.

**Container**  
Ambiente isolado para executar aplicação. Docker usa containers.

**Environment**  
Ambiente de execução. Ex: development, staging, production.

**Health Check**  
Verificação automática se sistema está funcionando.

**Monitoring**  
Monitoramento de métricas e logs em produção.

**Pipeline**  
Sequência automatizada de etapas (build, test, deploy).

**Rollback**  
Reverter para versão anterior após deploy problemático.

**Staging**  
Ambiente de pré-produção para testes finais.

---

## Padrões de Design

**Composition**  
Padrão de compor componentes complexos a partir de componentes simples.

**Container/Presentational**  
Separar lógica (container) de apresentação (presentational).

**Factory**  
Padrão para criar objetos sem especificar classe exata.

**Observer**  
Padrão onde objetos observam mudanças em outros. Usado em Realtime.

**Repository**  
Padrão para abstrair acesso a dados.

**Singleton**  
Padrão que garante apenas uma instância de classe. Ex: Supabase client.

**Strategy**  
Padrão para encapsular algoritmos intercambiáveis.

---

## Métricas de Performance

**CLS (Cumulative Layout Shift)**  
Mudança cumulativa de layout. Quanto menor, melhor. Alvo: < 0.1

**FCP (First Contentful Paint)**  
Tempo até primeiro conteúdo aparecer. Alvo: < 1.5s

**FID (First Input Delay)**  
Tempo até primeira interação responder. Alvo: < 100ms

**LCP (Largest Contentful Paint)**  
Tempo até maior elemento aparecer. Alvo: < 2.5s

**TTFB (Time To First Byte)**  
Tempo até primeiro byte do servidor. Alvo: < 200ms

**TTI (Time To Interactive)**  
Tempo até página estar totalmente interativa. Alvo: < 3s

---

## Formatos de Arquivo

**CSV**  
Comma-Separated Values - Formato de dados tabulares.

**JSON**  
JavaScript Object Notation - Formato de dados estruturados.

**MP4**  
Formato de vídeo. Principal formato aceito para aulas.

**PDF**  
Portable Document Format - Usado para certificados e materiais de apoio.

**PNG**  
Portable Network Graphics - Formato de imagem com transparência.

**SVG**  
Scalable Vector Graphics - Formato vetorial para ícones e logos.

**WebM**  
Formato de vídeo aberto. Alternativa ao MP4.

**WebP**  
Formato de imagem moderno com melhor compressão que PNG/JPG.

---

## Protocolos

**HTTP/HTTPS**  
Protocolo de transferência de hipertexto (com/sem criptografia).

**OAuth 2.0**  
Protocolo de autorização para login via terceiros.

**SMTP**  
Simple Mail Transfer Protocol - Envio de emails.

**TLS**  
Transport Layer Security - Criptografia de comunicação.

**WebSocket**  
Protocolo de comunicação bidirecional em tempo real.

---

## Status e Estados

### Status de Curso

- **draft** - Rascunho (não publicado)
- **pending_approval** - Aguardando aprovação
- **published** - Publicado (visível para alunos)
- **archived** - Arquivado (não visível)

### Status de Tenant

- **active** - Ativo
- **inactive** - Inativo (temporário)
- **suspended** - Suspenso (violação de termos)
- **pending** - Pendente (aguardando setup)

### Status de Pagamento

- **pending** - Pendente
- **processing** - Processando
- **succeeded** - Sucesso
- **failed** - Falhou
- **refunded** - Reembolsado

### Status de Mentoria

- **scheduled** - Agendada
- **completed** - Concluída
- **cancelled** - Cancelada
- **no_show** - Aluno não compareceu

---

## Convenções de Nomenclatura

### Arquivos

```
PascalCase.tsx     # Componentes React
camelCase.ts       # Hooks, utilitários
kebab-case.css     # Arquivos CSS
UPPER_CASE.md      # Documentação importante
```

### Código

```typescript
const CONSTANT_VALUE = 100;           // Constantes
let variableName = 'value';           // Variáveis
function functionName() {}            // Funções
class ClassName {}                    // Classes
type TypeName = {};                   // Tipos
interface InterfaceName {}            // Interfaces
enum EnumName {}                      // Enums
```

### Banco de Dados

```sql
table_name              -- Tabelas (snake_case)
column_name             -- Colunas (snake_case)
idx_table_column        -- Índices (prefixo idx_)
fk_table_column         -- Foreign keys (prefixo fk_)
trigger_name            -- Triggers
function_name()         -- Funções
```

---

## Referências Cruzadas

Para mais detalhes sobre cada termo, consulte:

- **Termos técnicos**: [TECHNICAL_SPECS.md](./TECHNICAL_SPECS.md)
- **Termos de negócio**: [BUSINESS_SPECS.md](./BUSINESS_SPECS.md)
- **Termos de arquitetura**: [ARCHITECTURE.md](./ARCHITECTURE.md)
- **Termos de banco**: [DATA_MODEL.md](./DATA_MODEL.md)
- **Termos de segurança**: [SECURITY.md](./SECURITY.md)

---

**Última Atualização**: 15 de Março de 2026

---

**Dica**: Use Ctrl+F para buscar termos específicos neste glossário.
