---
version: 1
slug: "app-tabs-index-tsx"
primary_target: "app/(tabs)/index.tsx"
related_targets: ["app/(tabs)/lancamentos.tsx","app/(tabs)/dre.tsx","app/(tabs)/alertas.tsx","app/(tabs)/configuracoes.tsx"]
---

# Surface: app AlertaMEI (todas as abas) — preview HTML do redesign

Scope: Início, Lançamentos (+ novo lançamento), DRE, Alertas, Ajustes. Mode: operate. Platform: adaptive (Android + iOS, uma identidade).
Audience/job: MEI no celular, com pressa, quer saber quanto sobrou no mês e quanto ainda pode faturar no ano; lançar rápido.
Constraints: funções atuais intactas; offline/pendentes; modo somente leitura da assinatura.
Unresolved: fonte final no app (Archivo via expo-font) a confirmar na implementação RN.

## Direction contract

THESIS: o ano do MEI é uma linha de metrô de 12 estações até o terminal R$ 81.000; o app mostra em que estação você está. Recusa o padrão de banco digital (cartão roxo com sombra, atalhos em círculo).
OWN-WORLD: placa esmaltada clara #F3F2EE, tinta #141414, faixa de topo Azul #0455A1, cores de linha com função fixa (Verde #00875A entrada, Vermelha #E3342F saída, Amarela #FFCE00 "você está aqui"/atenção, Azul PJ, Lilás #8E3A8F PF). Archivo condensada 800 em caixa alta para rótulos de placa; numerais tabulares.
STORY: em um olhar o MEI lê o que sobrou no mês e onde está na linha do ano; toca uma estação para ver o mês; lança com um botão.
FIRST VIEWPORT: faixa azul com mês e empresa; "Sobrou no mês" + valor em 76px condensado; entrou/saiu; Linha do Ano em faixa branca de borda a borda com marcador amarelo; lista densa de 56px com tags PJ/PF; botão escuro "+ Lançar" acima da tab bar.
FORM: Sinalização do Metrô de SP, posição 5 da lista; seed:67a2e515ded37635. Signature move: Linha do Ano (tocar estação foca o mês e apaga o resto).
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
