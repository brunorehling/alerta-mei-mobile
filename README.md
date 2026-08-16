# AlertaMEI — Mobile

Aplicação móvel para gestão financeira de MEIs (Microempreendedores Individuais). Permite controle de entradas e saídas, separação de finanças pessoais e empresariais, DRE mensal automático e alertas de limite anual.

---

## 🚀 Stack

- **React Native** + **TypeScript** — interface e tipagem
- **Expo** + **Expo Router** — bundler, dev server e navegação por arquivos
- **NativeWind** — estilização com Tailwind CSS no React Native
- **React Hook Form** + **Zod** — formulários e validação
- **Axios** — comunicação com a API
- **AsyncStorage** — persistência local (token de autenticação)

---

## ⚙️ Como rodar

**Pré-requisitos:** Node.js 18+, Expo Go instalado no celular (ou emulador Android/iOS)

\`\`\`bash
# Clone o repositório
git clone git@gitlab.com:senac-projetos-de-desenvolvimento/2026-1-bruno-juan/alertamei-mobile.git
cd alertamei-mobile

# Instale as dependências
npm install

# Rode em desenvolvimento
npx expo start
\`\`\`

Escaneie o QR code exibido no terminal com o app **Expo Go** (Android) ou a câmera (iOS).

> Se o celular e o computador estiverem em redes isoladas (ex: roteador com AP isolation), use \`npx expo start --tunnel\`.

---

## 🌐 Conexão com a API

A URL base da API está configurada em \`services/api.ts\`. Em desenvolvimento local, aponte para o IP da sua máquina na rede (não \`localhost\`, pois o app roda em outro dispositivo):

\`\`\`ts
export const api = axios.create({
  baseURL: 'http://SEU_IP_LOCAL:3000',
  timeout: 20000,
})
\`\`\`
 
---

## 📁 Estrutura
 
\`\`\`
app/
  (tabs)/               # Telas com navegação por abas
    _layout.tsx          # Configuração das abas (ícones, rótulos)
    index.tsx             # Dashboard
    lancamentos.tsx      # Lançamentos
    dre.tsx                # DRE
    alertas.tsx           # Alertas
    configuracoes.tsx    # Configurações
  login.tsx              # Autenticação
  cadastro.tsx           # Cadastro de usuário
  cadastro-empresa.tsx   # Cadastro de empresa MEI
  _layout.tsx             # Layout raiz e proteção de rotas
components/              # Componentes reutilizáveis (modais, cards)
contexts/                # Contextos globais (Auth, Empresa)
services/                # Chamadas à API
\`\`\`
 
---
## 👨‍💻 Desenvolvido por

Bruno Rehling — Projeto de Desenvolvimento I/II
Análise e Desenvolvimento de Sistemas