# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

One shared visual identity across Android and iOS (confirmed: "Android e iOS igual"); native affordances (back gesture, safe areas, keyboard, haptics) follow each OS.

## Users

Microempreendedores Individuais (MEIs) no Brasil, de serviço e de comércio em proporção parecida: do eletricista ou manicure que lança uma entrada entre um atendimento e outro, à lojinha que registra muitos valores pequenos e fecha o caixa à noite. Usam o celular, geralmente com pressa, e não são contadores.

## Product Purpose

Gestão financeira do MEI no celular: registrar entradas e saídas, separar o dinheiro do negócio (PJ) do pessoal (PF), ver o DRE mensal gerado automaticamente e ser avisado antes de estourar o limite anual de faturamento do MEI (R$ 81.000). Sucesso = o MEI sabe, em segundos, quanto sobrou no mês e quanto ainda pode faturar no ano.

## Positioning

Feito só para o MEI: o limite anual de R$ 81.000 e a separação PJ/PF são o centro do produto, não um relatório escondido. Alertas proativos e insights gerados por IA sobre os próprios lançamentos.

## Operating Context

- Uso rápido e frequente no celular, muitas vezes com uma mão, entre tarefas.
- Funciona offline: lançamentos ficam pendentes e são enviados depois (fila "aguardando envio").
- Assinatura com período de teste; fora do período o app entra em modo somente leitura.

## Capabilities and Constraints

- Abas: Início (resultado do mês, entradas/saídas, limite MEI, insights IA, últimos lançamentos), Lançamentos (busca, filtros Entradas/Saídas e PJ/PF, agrupado por dia, pendentes offline, novo lançamento), DRE (navegação por mês, receitas/despesas por categoria, % por categoria, comparação com mês anterior), Alertas (lidos/não lidos, marcar como lido), Ajustes (empresa, CNPJ, ramo, tributação, categorias, assinatura, notificações, sair).
- Telas fora das abas: login, cadastro, cadastro de empresa, esqueci/recuperar senha, lançamentos offline.
- Stack: React Native + Expo SDK 54 + Expo Router, StyleSheet com tokens em `constants/theme.ts` (NativeWind presente em telas antigas).
- Terminologia: "lançamento", "entrada"/"saída" (API: RECEITA/DESPESA), "PJ"/"PF" ("Meu negócio"/"Uso pessoal"), "DRE", "limite MEI".

## Brand Commitments

Nome AlertaMEI. Visual atual pode ser totalmente substituído (confirmado: liberdade total, mantendo as funções).

## Evidence on Hand

Ícone em `assets/images/icon.png`. Nenhum depoimento, número de usuários ou métrica pública; não inventar.

## Product Principles

1. O número que importa salta primeiro: resultado do mês e distância até o limite.
2. Lançar é mais rápido que anotar no caderno.
3. Negócio e pessoal nunca se confundem na tela.
4. Avisar antes do problema, em linguagem de gente, não de contador.
5. Confiança de produto financeiro sério, sem frieza de banco.
