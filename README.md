# AlertaMEI — Mobile

Aplicativo de gestão financeira para MEIs (Microempreendedores Individuais). Em poucos toques o MEI registra entradas e saídas, separa o dinheiro do negócio (PJ) do pessoal (PF), acompanha o DRE do mês e é avisado antes de estourar o limite anual de faturamento (R$ 81.000).

Funciona também **sem internet**: os lançamentos ficam salvos no aparelho e são enviados quando a conexão volta.

---

## Funcionalidades

- **Início:** quanto entrou, quanto saiu e quanto sobrou no mês, o uso do limite MEI, a projeção do ano e insights gerados por IA.
- **Lançamentos:** entradas e saídas com categoria e origem (PJ/PF), filtros por tipo e origem.
- **Modo offline:** sem conexão, o app abre uma tela própria para lançar. Os lançamentos ficam na fila "aguardando envio" (SQLite) e você completa a categoria quando a internet voltar.
- **DRE:** demonstrativo mensal gerado automaticamente.
- **Alertas:** limite do MEI, projeção do ano, vencimento do DAS, despesa alta e saldo negativo.
- **Ajustes**, separados em abas:
  - **Empresa:** dados do titular e da empresa, ramo de atividade editável, tributação, contas bancárias (Open Finance).
  - **Categorias:** lista filtrável por tipo, com criação e remoção.
  - **Alertas:** liga/desliga cada alerta e ajusta o percentual do limite, os dias de antecedência do DAS e o valor considerado "despesa alta".
  - **Conta:** assinatura, troca de senha dentro do app e saída da conta.
- **Assinatura:** período de teste; fora dele o app fica em modo somente leitura.
- **Open Finance:** conexão de contas bancárias via Pluggy.
- **Tema claro e escuro**, acompanhando o sistema.

---

## Stack

| | |
|---|---|
| Base | Expo SDK 58 · React Native 0.88 · React 19 · TypeScript |
| Navegação | Expo Router (rotas por arquivo, abas) |
| Formulários | React Hook Form + Zod |
| API | Axios |
| Dados locais | AsyncStorage (sessão e cache) · expo-sqlite (lançamentos offline) |
| Conexão | @react-native-community/netinfo |
| Estilo | StyleSheet com tokens próprios (`constants/theme.ts`) · NativeWind disponível |
| Fontes | Archivo e Archivo Narrow (Google Fonts) |

---

## Como rodar

**Pré-requisitos:** Node.js 20+ e o app **Expo Go** (compatível com o SDK 58) no celular.

```bash
npm install
```

Crie o `.env` a partir do modelo e preencha `EXPO_PUBLIC_API_URL` com a URL da API:

```bash
cp .env.example .env
```

> Para usar um backend local, use o IP da sua máquina na rede (ex.: `http://192.168.0.10:3000`), nunca `localhost`: o app roda em outro aparelho.

Inicie o servidor de desenvolvimento:

```bash
npm run mobile      # npx expo start --tunnel (recomendado)
# ou
npm start           # npx expo start, só na rede local
```

Escaneie o QR code com o Expo Go (Android) ou com a câmera (iOS).

**Erro `Failed to download remote update` / `java.io.IOException`:** o celular não conseguiu acessar o computador (firewall do Windows, redes diferentes ou IP que mudou). Use `npm run mobile` (túnel) e escaneie o QR code **novo**, sem abrir pelos "recentes" do Expo Go.

---

## Gerar o APK

O build é feito na nuvem pelo [EAS](https://docs.expo.dev/build/introduction/). Não precisa de Android Studio nem de Java na máquina.

```bash
npx eas-cli build --profile preview --platform android
```

| Perfil | Gera | Uso |
|---|---|---|
| `preview` | APK | instalar direto no celular para testes |
| `production` | AAB | publicação na Play Store |
| `development` | dev client | desenvolvimento com módulos nativos (requer `expo-dev-client`) |

A URL da API não fica no repositório: cada perfil lê `EXPO_PUBLIC_API_URL` das variáveis de ambiente do EAS (`npx eas-cli env:list preview`). Ao trocar a versão do Expo SDK, **gere um APK novo**: um APK antigo não tem os módulos nativos da versão nova (por exemplo, o erro `Cannot find native module 'ExpoSQLite'`).

---

## Estrutura

```
app/
  _layout.tsx              # Layout raiz: fontes, tema, proteção de rotas, desvio para o modo offline
  (tabs)/
    _layout.tsx            # Barra de abas
    index.tsx              # Início (dashboard)
    lancamentos.tsx        # Lançamentos e pendentes
    dre.tsx                # DRE mensal
    alertas.tsx            # Lista de alertas
    configuracoes.tsx      # Ajustes (abas Empresa, Categorias, Alertas, Conta)
  login.tsx · cadastro.tsx · cadastro-empresa.tsx
  esqueci-senha.tsx · recuperar-senha.tsx · trocar-senha.tsx
  lancamentos-offline.tsx  # Lançar sem internet
  open-finance.tsx         # Contas bancárias (Pluggy)
components/
  am.tsx                   # Componentes base do design (Band, botões, campos, chips…)
  lancamentoForm.tsx · lancamentoModal.tsx · categoriaModal.tsx · …
contexts/                  # Auth, Empresa e Assinatura
services/                  # Chamadas à API, banco local e sincronização
hooks/                     # Tema, pendentes offline, altura do teclado
constants/theme.ts         # Cores (claro/escuro), fontes, espaçamentos
utils/format.ts            # Formatação de moeda e datas
```

---

## Convenções

- **Cores com função fixa:** verde = entrada, vermelho = saída, azul = negócio (PJ) e marca, lilás = pessoal (PF), amarelo = atenção.
- **Estilos** são criados com `createThemedStyles` (`hooks/use-app-theme.ts`), que monta uma versão para o tema claro e outra para o escuro.
- **Não use `style={({ pressed }) => …}` em `Pressable`.** O NativeWind descarta estilos em forma de função, e o componente fica sem estilo (o botão "some"). Use um array de estilos e controle o estado pressionado com `onPressIn`/`onPressOut`, como em `PrimaryButton`.
- **Teclado no Android:** o app é edge-to-edge e a janela não encolhe quando o teclado abre. Telas e modais com botão embaixo usam `useAlturaTeclado()` (`hooks/use-teclado.ts`) para o botão continuar visível.

---

## Scripts

| Comando | O que faz |
|---|---|
| `npm start` | Servidor de desenvolvimento (rede local) |
| `npm run mobile` | Servidor de desenvolvimento com túnel |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | Checagem de tipos |

---

## Backend

A API fica no repositório `alertamei-backend` (Node, Express, Prisma e PostgreSQL). Ela cuida de autenticação, lançamentos, DRE, alertas e preferências de alerta, assinatura (Stripe) e Open Finance (Pluggy).

---

## Desenvolvido por

Bruno Rehling — Projeto de Desenvolvimento I/II
Análise e Desenvolvimento de Sistemas
