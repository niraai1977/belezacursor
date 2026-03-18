# Changelog

Todas as mudanças notáveis deste projeto serão documentadas aqui.

O formato segue [Semantic Versioning](https://semver.org/lang/pt-BR/).

---

## [v1.8.1] - 2026-03-01

### Auditoria
- **Auditoria concluída de persistência**: validado que os usuários não foram apagados do banco (`auth.users` com 6 contas ativas) e que o `developer_admin` permanece apenas oculto nas listagens administrativas.
- **Validação de vínculo multi-tenant**: confirmado que os usuários operacionais estão vinculados em `tenant_members` (4 membros ativos) com isolamento por `tenant_id`.
- **Verificação de erro em tempo real**: sem erros recentes capturados em console/rede no preview no momento da auditoria.

### Governança
- **Rastreabilidade reforçada**: versão incrementada para registrar formalmente esta auditoria e garantir histórico das solicitações.

## [v1.7.0] - 2026-02-26

### Adicionado
- **Hero Carousel Editor profissional**: Editor completo para gerenciar slides do Hero com edição de títulos, descrições, badges e botões CTA por slide, preview visual em tempo real, busca de cursos publicados e reordenação
- **Separação de acessos por papel**: `tenant_admin` não tem mais acesso a `/dev-ops` nem `/platform`; `developer_admin` não acessa `/tenant` — somente `super_admin` tem acesso global
- **Reset total do sistema**: Limpeza completa de todos os dados (usuários, cursos, mentorias, eventos, produtos, perfis, roles, tenants, storage) para início de testes reais

### Corrigido
- **Query de cursos no Hero Editor**: Simplificada para evitar falhas silenciosas no join com lessons
- **Mensagens de estado vazio**: Mensagens claras diferenciando "nenhum curso publicado" de "todos já no carrossel"
- **UX do editor de slides**: Ao adicionar curso, abre direto a tela de edição; cards na lista mostram CTAs e ícone de edição

---

## [v1.6.0] - 2026-02-25

### Adicionado
- **Branding persistido no banco de dados**: Cores (primária, secundária, destaque), textos (nome, slogan, descrição, mensagem de boas-vindas) e logo agora são salvos na tabela `tenants` via Supabase
- **Upload de logo real**: Upload de imagens para o bucket `course-assets/tenant-logos/` com URL pública salva em `logo_url`
- **TenantContext real**: Substituído stub vazio por queries reais que buscam tenants via `tenant_members` → `tenants`
- **Design System completo** (`/tenant/design-system`): Dashboard robusto com 5 abas (Tipografia, Cores Avançadas, Componentes, Hero & Layout, Assets), integração com Google Fonts API (35+ fontes), preview ao vivo com toggle de dispositivo e tema
- **CRUD real de Usuários** (`/tenant/users`): Edição de permissões via checkboxes (subscriber, collaborator, company, tenant_admin), desativação com confirmação, link de convite copiável
- **CRUD real de Colaboradores** (`/tenant/collaborators`): Aprovação/rejeição de criadores pendentes, remoção de colaboradores ativos, visualização completa de perfil (especialidades, certificações, redes sociais), convite com fluxo explicado
- **RLS policy para tenant_admin**: Adicionada política de UPDATE na tabela `tenants` permitindo que `tenant_admin` edite seu próprio tenant

### Corrigido
- **TenantContext retornava array vazio**: `fetchTenants` agora consulta `tenant_members` e `tenants` reais
- **Branding não persistia**: Formulário agora usa `supabase.from('tenants').update()` com feedback via toast

---

## [v1.5.0] - 2026-02-25

### Adicionado
- **Tenant Control Center completo**: 11 sub-páginas totalmente funcionais e integradas ao banco de dados
  - **Usuários** (`/tenant/users`): Listagem real com dados do banco, busca, filtros por role, estatísticas
  - **Colaboradores** (`/tenant/collaborators`): Gestão de criadores com perfis reais, aprovação/rejeição
  - **Empresas** (`/tenant/companies`): Marketplace de empresas parceiras com contagem de produtos
  - **Permissões** (`/tenant/permissions`): Configuração de permissões por role com toggles
  - **Mentores** (`/tenant/mentors`): Gestão de mentorias com preços e categorias
  - **Analytics** (`/tenant/analytics`): Dashboards com gráficos Recharts e métricas reais
  - **Faturamento** (`/tenant/billing`): Planos, faturas, uso do plano com progress bars
  - **Personalização** (`/tenant/branding`): Cores, logo, domínio customizado
  - **Relatórios** (`/tenant/reports`): Agendamento e exportação de relatórios
  - **Notificações** (`/tenant/notifications`): Sistema de comunicados e broadcasts
  - **Configurações** (`/tenant/settings`): Configurações gerais do tenant

### Corrigido
- **Roles dos usuários de teste**: Corrigido conflito com trigger `handle_new_user` que sobrescrevia roles
- **Edge Function create-test-users**: Alterado para usar delete+insert ao invés de upsert

---

## [v1.4.0] - 2026-02-24

### Adicionado
- **Tabela `platform_docs`**: Registro permanente no banco de dados de todas as solicitações, mudanças e regras do sistema
- **Histórico completo**: Todas as mudanças de v1.1.0 a v1.4.0 documentadas no banco
- **Regra de governança**: Versão incrementada obrigatoriamente a cada 5 solicitações

---

## [v1.3.1] - 2026-02-24

### Corrigido
- **Avatar no header**: Todos os dashboards agora exibem a foto de perfil do usuário (avatar_url) em vez da inicial do e-mail
- **Nome do usuário no header**: O display_name aparece ao lado do avatar em telas desktop
- **Creator Hub**: Dashboard já filtrava apenas cursos do criador logado (confirmado)

---

## [v1.3.0] - 2026-02-24

### Corrigido
- **Redirecionamento pós-login corrigido**: Agora prioriza o papel mais alto do usuário. Criadores vão para `/creator`, empresas para `/brand`, admins para `/platform`, etc. Apenas quem é **exclusivamente** assinante vai para `/app`.
- **Criador não vê planos de assinatura**: O dashboard do criador é focado em gestão de cursos, sem opção de planos.

### Mapeamento de redirecionamento por papel
| Papel | Destino pós-login |
|-------|-------------------|
| `super_admin` | `/platform` |
| `developer_admin` | `/dev-ops` |
| `tenant_admin` | `/tenant` |
| `collaborator` (criador) | `/creator` |
| `company` (empresa) | `/brand` |
| `subscriber` (apenas) | `/app` |

---

## [v1.2.0] - 2026-02-24

### Corrigido
- **Hero "Assistir"**: botão agora abre modal de prévia do curso (sem redirecionar para login)
- **Carrossel auto-play**: pausado automaticamente quando modais estão abertos
- **preview_url**: campo adicionado à interface PublishedCourse para suportar prévias de vídeo

---

## [v1.1.0] - 2026-02-24

### Corrigido
- **Sidebar restaurada em todas as páginas do assinante**: Profile, Settings, Help e Subscription agora usam `SubscriberLayout` com a barra lateral colapsável e navegação consistente.
- **Consistência de layout**: Todas as 6 áreas da plataforma (Subscriber, Creator, Brand, Tenant, Platform, DevOps) agora mantêm sidebar visível e funcional.

### Estrutura de Dashboards (confirmada)
| Dashboard | Rota | Layout | Status |
|-----------|------|--------|--------|
| BeautyStream (Assinante) | `/app` | `SubscriberLayout` | ✅ |
| Creator Hub | `/creator` | `CreatorLayout` | ✅ |
| Brand Market | `/brand` | `BrandLayout` | ✅ |
| Tenant Control | `/tenant` | `TenantLayout` | ✅ |
| Platform Core | `/platform` | `PlatformLayout` | ✅ |
| Dev Operations | `/dev-ops` | `DevOpsLayout` | ✅ |

---

## [v1.0.0] - Estado base

### Incluído
- Sistema de autenticação com RBAC (6 roles)
- 6 dashboards especializados com layouts dedicados
- Landing page pública com seção de pricing
- Sistema de cursos, mentorias e eventos
- Integração com PandaVideo
- Multi-tenancy
- Internacionalização (PT-BR, EN, ES)
- Tema claro/escuro
