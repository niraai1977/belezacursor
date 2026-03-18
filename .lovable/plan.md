

## Auditoria Completa - Causas Raiz Identificadas

Após inspeção profunda de todo o código (frontend, backend, banco de dados, políticas RLS, e mecanismo PWA), identifiquei **4 causas raiz** distintas que explicam porque as solicitações não foram implementadas corretamente:

---

### Causa Raiz 1: Landing Page NÃO renderiza custom_cards

O arquivo `Landing.tsx` (página pública `/`) **não contém nenhuma lógica para exibir cards personalizados**. Ele apenas lê `title`, `visible` e `emoji` das seções do branding (linha 56-62), mas ignora completamente o campo `custom_cards`. O componente `CustomCardItem` (que existe em `Home.tsx`) nunca é importado ou usado na Landing.

**Evidência**: `Landing.tsx` linhas 56-62 - `sectionsMap` só mapeia `title`, `visible`, `emoji`.

### Causa Raiz 2: Banco de dados tem 0 custom_cards em TODAS as seções

Consulta direta ao banco confirmou que nenhuma seção possui `custom_cards`:
```text
meus-cursos:           0 cards
continuar-assistindo:  0 cards
eventos:               0 cards
destaque:              0 cards
top10:                 0 cards
em-alta:               0 cards
novos:                 0 cards
recomendados:          0 cards
mentorias-marketplace: 0 cards
produtos-marketplace:  0 cards
```

O fluxo de persistência (`SectionSlidesEditor` > `onAutoPersist` > `persistBranding`) foi corrigido nas últimas iterações, mas possivelmente as correções de race condition e stale closure impediram o salvamento durante testes anteriores. O código atual parece correto, mas precisa de validação ponta-a-ponta.

### Causa Raiz 3: Botão de atualização PWA funciona APENAS na versão publicada

O `PWAUpdatePrompt` depende de Service Workers que **não são registrados no ambiente de preview**. O componente está correto e funcional, mas **nunca aparecerá no preview** - apenas em `netbeleza.lovable.app` após publicação.

### Causa Raiz 4: Não existe notificação de atualização de conteúdo em tempo real

O hook `usePublicTenantBranding` escuta mudanças via Supabase Realtime e refaz o fetch silenciosamente. **Não existe nenhum componente visual** que informe o usuário "Novo conteúdo disponível" quando o tenant admin publica mudanças de branding/cards. O mesmo ocorre no `useTenantBranding` usado em `Home.tsx`.

---

## Plano de Correção

### 1. Adicionar custom_cards na Landing Page
- Importar `CustomCardItem` (ou criar versão equivalente) em `Landing.tsx`
- Para cada seção renderizada (em-alta, novos, top10, eventos, mentorias, produtos), ler `custom_cards` do branding e renderizar junto com o conteúdo real
- Seguir o mesmo padrão de `Home.tsx`: `const customCards = (sec?.custom_cards || []).filter(c => c.visible)`

### 2. Criar componente `ContentUpdateBanner`
- Novo componente que escuta Supabase Realtime na tabela `tenants` (evento UPDATE)
- Quando detectar mudança, exibir banner fixo "Conteúdo atualizado - Clique para recarregar" em todas as telas
- Banner com botão para recarregar os dados (não a página inteira - apenas refetch dos hooks)
- Suporta dismiss por sessão (sessionStorage)
- Renderizado em `App.tsx` ao lado do `PWAUpdatePrompt` para cobertura em todas as telas

### 3. Garantir persistência dos custom_cards com teste
- Adicionar log de diagnóstico temporário no `persistBranding` para confirmar que `cleanedSections` contém `custom_cards` antes de salvar
- Simplificar o fluxo: após `autoPersist` no `SectionSlidesEditor`, exibir toast com contagem de cards salvos ("3 cards salvos na seção Em Alta")
- Adicionar validação: se `persistBranding` retorna `true`, verificar imediatamente via query se os cards foram persistidos

### 4. Manter PWA prompt + documentar comportamento
- O `PWAUpdatePrompt` está funcionando corretamente para produção
- Adicionar tooltip ou nota na tela de admin explicando que o botão de atualização PWA aparece apenas na versão publicada

---

### Detalhes Técnicos

**Arquivos a modificar:**
- `src/pages/Landing.tsx` - Adicionar renderização de custom_cards em todas as seções
- `src/components/common/ContentUpdateBanner.tsx` - Novo componente de notificação em tempo real
- `src/App.tsx` - Montar o `ContentUpdateBanner`
- `src/pages/app/tenant/TenantBranding.tsx` - Adicionar validação de persistência
- `src/components/tenant/SectionSlidesEditor.tsx` - Melhorar feedback de salvamento

**Nenhuma mudança de banco de dados necessária.** As políticas RLS e a estrutura de dados estão corretas. O problema é exclusivamente frontend.

