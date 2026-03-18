# 🧪 Guia de Testes de Responsividade - NetBeleza

## 🚀 Servidor Iniciado

**URL Local**: http://localhost:8080/  
**URL Rede**: http://192.168.0.100:8080/

---

## 📱 Como Testar em Diferentes Dispositivos

### Método 1: DevTools do Chrome/Edge (Recomendado)

1. Abra http://localhost:8080/ no navegador
2. Pressione `F12` ou `Ctrl+Shift+I` para abrir DevTools
3. Clique no ícone de dispositivo móvel (ou `Ctrl+Shift+M`)
4. Selecione os dispositivos para testar:

#### 📱 Mobile
- **iPhone SE** (375x667)
- **iPhone 12/13** (390x844)
- **iPhone 14 Pro Max** (430x932)
- **Samsung Galaxy S20** (360x800)
- **Pixel 5** (393x851)

#### 📱 Tablet
- **iPad Mini** (768x1024)
- **iPad Air** (820x1180)
- **iPad Pro 11"** (834x1194)
- **iPad Pro 12.9"** (1024x1366)
- **Surface Pro 7** (912x1368)

#### 💻 Desktop
- **Laptop** (1366x768)
- **Desktop HD** (1920x1080)
- **Desktop 2K** (2560x1440)
- **Desktop 4K** (3840x2160)

---

### Método 2: Testar em Dispositivo Real (iOS/Android)

#### Para iOS (iPhone/iPad):
1. Certifique-se de que o iPhone/iPad está na mesma rede Wi-Fi
2. No iPhone, abra Safari
3. Digite: `http://192.168.0.100:8080`
4. Teste a navegação, scroll, touch

**Instalar como PWA no iOS**:
1. Abra no Safari
2. Toque no ícone de compartilhar
3. Selecione "Adicionar à Tela de Início"
4. Abra o app instalado

#### Para Android:
1. Certifique-se de que o Android está na mesma rede Wi-Fi
2. No Android, abra Chrome
3. Digite: `http://192.168.0.100:8080`
4. Teste a navegação, scroll, touch

**Instalar como PWA no Android**:
1. Abra no Chrome
2. Toque nos 3 pontos (menu)
3. Selecione "Instalar app" ou "Adicionar à tela inicial"
4. Abra o app instalado

---

## ✅ Checklist de Testes por Tela

### 1. Landing Page (`/`)

#### Mobile (375px)
- [ ] Hero carousel visível e navegável por swipe
- [ ] Menu hamburguer funcional
- [ ] Botões "Começar Agora" clicáveis (mínimo 44x44px)
- [ ] Cards de cursos com scroll horizontal suave
- [ ] Seções empilhadas verticalmente
- [ ] Footer legível e organizado
- [ ] Imagens carregam corretamente
- [ ] Texto legível (mínimo 14px)

#### Tablet (768px)
- [ ] Navegação horizontal aparece
- [ ] Grid de features em 2 colunas
- [ ] Cards de cursos com tamanho intermediário
- [ ] Hero com altura adequada

#### Desktop (1920px)
- [ ] Layout completo visível
- [ ] Hover effects funcionam
- [ ] Setas de navegação aparecem nos carrosséis
- [ ] Grid de features em 4 colunas

---

### 2. Página de Login/Cadastro (`/auth`)

#### Mobile (375px)
- [ ] Formulário em coluna única
- [ ] Campos de input com altura adequada (48px+)
- [ ] Botões grandes e clicáveis
- [ ] Imagem lateral oculta
- [ ] Teclado não sobrepõe campos importantes
- [ ] Validação de erros visível
- [ ] Botões sociais (Google) funcionais

#### Tablet (768px)
- [ ] Formulário centralizado
- [ ] Largura máxima respeitada (max-w-md)
- [ ] Espaçamento adequado

#### Desktop (1024px+)
- [ ] Layout 2 colunas (formulário + imagem)
- [ ] Imagem lateral visível (`hidden lg:block`)
- [ ] Formulário alinhado à esquerda

---

### 3. Dashboard/Home (`/app`)

#### Mobile (375px)
- [ ] Menu hamburguer abre sidebar mobile
- [ ] Cards de cursos com scroll horizontal
- [ ] Largura dos cards: 200px
- [ ] Avatar do usuário visível
- [ ] Notificações acessíveis
- [ ] Seções de conteúdo empilhadas
- [ ] Botões de ação visíveis

#### Tablet (768px)
- [ ] Navegação horizontal no header
- [ ] Sidebar ainda oculta (melhor UX)
- [ ] Cards com tamanho intermediário (240px)
- [ ] Grid em 2 colunas onde aplicável

#### Desktop (1024px+)
- [ ] Sidebar lateral permanente
- [ ] Sidebar colapsável (16px ↔ 64px)
- [ ] Tooltips aparecem quando sidebar colapsada
- [ ] Hover effects nos cards
- [ ] Grid em 3-4 colunas
- [ ] Nome do usuário visível no header

---

### 4. Player de Curso (`/app/courses/:id/play`)

#### Mobile (375px)
- [ ] Player de vídeo fullwidth
- [ ] Controles de vídeo acessíveis
- [ ] Lista de aulas colapsável/expansível
- [ ] Botões de navegação (anterior/próximo) grandes
- [ ] Descrição da aula legível
- [ ] Scroll suave na lista de aulas

#### Tablet (768px)
- [ ] Player com aspect-ratio 16:9
- [ ] Lista de aulas ao lado (opcional)
- [ ] Controles com tamanho adequado

#### Desktop (1920px)
- [ ] Layout 2 colunas (player + lista)
- [ ] Player responsivo (max-width)
- [ ] Lista de aulas com scroll independente
- [ ] Informações adicionais visíveis

---

### 5. Dashboards Administrativos

#### Tenant Dashboard (`/app/tenant`)
- [ ] **Mobile**: Menu hamburguer, conteúdo empilhado
- [ ] **Tablet**: Sidebar oculta até 1024px
- [ ] **Desktop**: Sidebar lateral, grid de cards

#### Creator Dashboard (`/app/creator`)
- [ ] **Mobile**: Formulários em coluna única
- [ ] **Tablet**: Alguns campos em 2 colunas
- [ ] **Desktop**: Layout completo com sidebar

#### Platform Admin (`/app/platform`)
- [ ] **Mobile**: Tabelas com scroll horizontal
- [ ] **Tablet**: Tabelas com colunas reduzidas
- [ ] **Desktop**: Tabelas completas

---

## 🎨 Testes de Interação

### Touch Gestures (Mobile/Tablet)
- [ ] **Swipe horizontal**: Carrosséis de cursos
- [ ] **Tap**: Todos os botões e links
- [ ] **Long press**: Não necessário (boa UX)
- [ ] **Pull to refresh**: Funcional (se implementado)
- [ ] **Scroll vertical**: Suave e com inércia
- [ ] **Pinch zoom**: Desabilitado (correto para app)

### Mouse/Trackpad (Desktop)
- [ ] **Hover**: Cards, botões, links
- [ ] **Click**: Todos os elementos interativos
- [ ] **Scroll wheel**: Vertical e horizontal
- [ ] **Drag**: Não necessário

---

## 🔍 Testes de Viewport Extremos

### Mobile Pequeno (320px - iPhone SE 1ª geração)
```
Teste: http://localhost:8080/
Viewport: 320x568
```
- [ ] Conteúdo não quebra
- [ ] Texto legível
- [ ] Botões clicáveis
- [ ] Sem scroll horizontal indesejado

### Mobile Grande (430px - iPhone 14 Pro Max)
```
Teste: http://localhost:8080/
Viewport: 430x932
```
- [ ] Aproveita espaço extra
- [ ] Cards com tamanho adequado
- [ ] Não há espaços vazios excessivos

### Tablet Landscape (1024x768)
```
Teste: http://localhost:8080/
Viewport: 1024x768
```
- [ ] Sidebar aparece em 1024px
- [ ] Layout desktop ativado
- [ ] Conteúdo bem distribuído

### Desktop Ultra-wide (3440x1440)
```
Teste: http://localhost:8080/
Viewport: 3440x1440
```
- [ ] Container com max-width (evita linhas muito longas)
- [ ] Conteúdo centralizado
- [ ] Não há esticamento excessivo

---

## 🌐 Testes de Navegadores

### Desktop
- [ ] **Chrome** (Windows/Mac)
- [ ] **Firefox** (Windows/Mac)
- [ ] **Edge** (Windows)
- [ ] **Safari** (Mac)

### Mobile
- [ ] **Safari** (iOS 15+)
- [ ] **Chrome** (Android)
- [ ] **Samsung Internet** (Android)
- [ ] **Firefox** (Android)

---

## 📊 Testes de Performance Mobile

### Lighthouse (Chrome DevTools)
```bash
# Abra DevTools > Lighthouse
# Selecione: Mobile, Performance, Accessibility, Best Practices, PWA
# Clique em "Analyze page load"
```

**Metas**:
- [ ] Performance: 90+
- [ ] Accessibility: 90+
- [ ] Best Practices: 90+
- [ ] PWA: 100

### Métricas Core Web Vitals
- [ ] **LCP** (Largest Contentful Paint): < 2.5s
- [ ] **FID** (First Input Delay): < 100ms
- [ ] **CLS** (Cumulative Layout Shift): < 0.1

---

## 🐛 Problemas Comuns a Verificar

### Mobile
- [ ] Zoom indesejado ao focar em inputs (font-size < 16px)
- [ ] Scroll horizontal aparecendo (overflow)
- [ ] Botões muito pequenos (< 44x44px)
- [ ] Texto muito pequeno (< 14px)
- [ ] Imagens não carregando
- [ ] Modais não fechando
- [ ] Teclado sobrepondo campos

### Tablet
- [ ] Layout "quebrado" entre 768-1024px
- [ ] Sidebar aparecendo parcialmente
- [ ] Grid com colunas vazias
- [ ] Espaçamento inconsistente

### Desktop
- [ ] Hover effects não funcionando
- [ ] Sidebar não colapsando
- [ ] Tooltips não aparecendo
- [ ] Scroll horizontal em carrosséis

---

## 🎯 Testes Específicos do NetBeleza

### 1. Sistema Multi-tenant
- [ ] **Mobile**: Branding personalizado visível (cores, logo)
- [ ] **Tablet**: Cards customizados renderizam corretamente
- [ ] **Desktop**: Editor visual de branding funcional

### 2. Player de Vídeo
- [ ] **Mobile**: Player fullscreen funcional
- [ ] **Tablet**: Controles adequados
- [ ] **Desktop**: Picture-in-picture disponível
- [ ] **Todos**: Controles touch-friendly

### 3. Formulários Complexos
- [ ] **Mobile**: Campos empilhados verticalmente
- [ ] **Tablet**: Alguns campos em 2 colunas
- [ ] **Desktop**: Layout otimizado em 2-3 colunas
- [ ] **Todos**: Validação visível e clara

### 4. Carrosséis de Conteúdo
- [ ] **Mobile**: Scroll horizontal suave (touch)
- [ ] **Tablet**: Scroll + setas opcionais
- [ ] **Desktop**: Setas de navegação no hover
- [ ] **Todos**: Cards com tamanho proporcional

---

## 🔧 Ferramentas de Teste

### Chrome DevTools - Device Toolbar
```
1. F12 > Toggle device toolbar (Ctrl+Shift+M)
2. Selecione dispositivo ou "Responsive"
3. Ajuste largura manualmente ou use presets
4. Teste orientação (portrait/landscape)
5. Simule touch events
```

### Firefox - Responsive Design Mode
```
1. F12 > Responsive Design Mode (Ctrl+Shift+M)
2. Selecione dispositivo
3. Teste diferentes DPR (Device Pixel Ratio)
```

### Safari - Responsive Design Mode (Mac)
```
1. Develop > Enter Responsive Design Mode
2. Teste dispositivos iOS
3. Verifique safe areas (notch)
```

### Ferramentas Online
- **BrowserStack**: Teste em dispositivos reais (pago)
- **LambdaTest**: Teste cross-browser (pago)
- **Responsively App**: App desktop para testar múltiplos viewports (grátis)

---

## 📸 Screenshots Recomendados

Capture screenshots das seguintes telas em cada viewport:

1. **Landing Page** (`/`)
   - Hero section
   - Carrossel de cursos
   - Features
   - Footer

2. **Auth** (`/auth`)
   - Login form
   - Signup form (cada step)

3. **Home/Dashboard** (`/app`)
   - Header com menu
   - Carrosséis de conteúdo
   - Cards de progresso

4. **Course Player** (`/app/courses/:id/play`)
   - Player de vídeo
   - Lista de aulas
   - Controles

5. **Admin Dashboards**
   - Tenant branding editor
   - Creator course editor
   - Platform analytics

---

## 🎯 Critérios de Aprovação

### ✅ Obrigatórios
- [ ] Nenhum scroll horizontal indesejado
- [ ] Todos os botões clicáveis (mínimo 44x44px)
- [ ] Texto legível (mínimo 14px em mobile)
- [ ] Imagens não distorcidas (aspect-ratio correto)
- [ ] Menu mobile funcional
- [ ] Formulários utilizáveis
- [ ] Modais/dialogs não cortados

### ✅ Recomendados
- [ ] Animações suaves (60fps)
- [ ] Transições entre breakpoints sem "pulos"
- [ ] Hover effects apenas em desktop
- [ ] Touch feedback em mobile
- [ ] Loading states visíveis
- [ ] Erros de validação claros

---

## 🚨 Ações Corretivas (Se necessário)

### Se encontrar problemas:

#### Scroll horizontal indesejado
```tsx
// Adicione ao elemento pai:
className="overflow-x-hidden"
```

#### Botões muito pequenos
```tsx
// Aumente o tamanho mínimo:
className="min-h-[44px] min-w-[44px]"
```

#### Texto muito pequeno
```tsx
// Use tamanhos progressivos:
className="text-sm sm:text-base md:text-lg"
```

#### Layout quebrado em breakpoint específico
```tsx
// Adicione breakpoint intermediário:
className="flex-col md:flex-row lg:flex-col xl:flex-row"
```

---

## 📈 Relatório de Testes

Após testar, preencha:

### Dispositivos Testados
- [ ] iPhone SE (375x667)
- [ ] iPhone 14 Pro (393x852)
- [ ] iPad (768x1024)
- [ ] Android Phone (360x800)
- [ ] Android Tablet (800x1280)
- [ ] Desktop HD (1920x1080)
- [ ] Desktop 2K (2560x1440)

### Navegadores Testados
- [ ] Chrome (Desktop)
- [ ] Firefox (Desktop)
- [ ] Safari (Mac/iOS)
- [ ] Edge (Windows)
- [ ] Chrome (Android)

### Funcionalidades Testadas
- [ ] Login/Cadastro
- [ ] Navegação entre páginas
- [ ] Carrosséis de conteúdo
- [ ] Player de vídeo
- [ ] Formulários complexos
- [ ] Upload de arquivos
- [ ] Modais e dialogs
- [ ] Menu mobile
- [ ] Sidebar colapsável
- [ ] Busca
- [ ] Notificações
- [ ] Perfil do usuário

### Problemas Encontrados
```
Liste aqui qualquer problema encontrado:

1. [Descrição do problema]
   - Dispositivo: [iPhone 12]
   - Viewport: [390x844]
   - Navegador: [Safari]
   - Severidade: [Baixa/Média/Alta]
   - Screenshot: [link ou arquivo]

2. ...
```

---

## 🎉 Conclusão Esperada

Após os testes, você deve observar:

✅ **Mobile (375px - 767px)**
- Menu hamburguer funcional
- Scroll horizontal suave em carrosséis
- Formulários utilizáveis
- Todos os elementos acessíveis

✅ **Tablet (768px - 1023px)**
- Navegação horizontal aparece
- Layout intermediário entre mobile e desktop
- Sidebar ainda oculta (melhor UX)

✅ **Desktop (1024px+)**
- Sidebar lateral permanente e colapsável
- Hover effects funcionais
- Layout completo com todos os elementos
- Setas de navegação em carrosséis

✅ **PWA**
- Instalável em iOS e Android
- Ícones adaptativos
- Funciona offline (cache básico)

---

## 📞 Suporte

Se encontrar problemas de responsividade, documente:
1. Dispositivo/Viewport
2. Navegador e versão
3. Screenshot ou vídeo
4. Passos para reproduzir
5. Comportamento esperado vs atual

---

**Última atualização**: 16/03/2026  
**Servidor rodando em**: http://localhost:8080/
