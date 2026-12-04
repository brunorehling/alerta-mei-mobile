/**
 * Termos de Uso e Política de Privacidade do AlertaMEI.
 *
 * Cópia de AlertaMei-frontend/src/content/legal.ts, que é a fonte dos textos.
 * Ao mudar algo, mude primeiro no web e copie o arquivo para cá.
 * Só texto puro (sem HTML nem Markdown), para qualquer cliente conseguir mostrar.
 * Ao mudar o conteúdo, suba a versão e a data.
 */

export interface SecaoLegal {
  titulo: string
  paragrafos: string[]
}

export interface DocumentoLegal {
  titulo: string
  versao: string
  data: string
  resumo: string
  secoes: SecaoLegal[]
}

export const EMAIL_CONTATO = 'alertamei.suporte@gmail.com'
export const VERSAO_TERMOS = 'v1'
export const DATA_TERMOS = '03/12/2026'

export const termosDeUso: DocumentoLegal = {
  titulo: 'Termos de Uso',
  versao: VERSAO_TERMOS,
  data: DATA_TERMOS,
  resumo:
    'Estes Termos de Uso regulam o acesso e a utilização da plataforma AlertaMEI. Ao criar uma conta, o Usuário declara que leu, compreendeu e aceitou integralmente as condições a seguir e a Política de Privacidade.',
  secoes: [
    {
      titulo: '1. Definições',
      paragrafos: [
        '1.1. Para os fins destes Termos, considera-se:',
        'a) AlertaMEI ou Plataforma: o sistema de gestão financeira para microempreendedores individuais, disponível na versão web e no aplicativo para dispositivos móveis, com todas as suas funcionalidades;',
        'b) Usuário: a pessoa física, maior de 18 anos ou emancipada, que realiza cadastro na Plataforma;',
        'c) Conta: o cadastro individual do Usuário, acessado por meio de e-mail e senha;',
        'd) Lançamentos: os registros de receitas e despesas inseridos pelo Usuário na Plataforma;',
        'e) Período de Teste: o período inicial de uso gratuito previsto na cláusula 7;',
        'f) Assinatura: a contratação mensal e recorrente das funcionalidades da Plataforma após o Período de Teste.',
      ],
    },
    {
      titulo: '2. Aceitação',
      paragrafos: [
        '2.1. O uso da Plataforma depende do aceite expresso destes Termos e da Política de Privacidade, manifestado pela marcação da caixa de seleção no momento do cadastro.',
        '2.2. A Política de Privacidade é parte integrante destes Termos.',
        '2.3. O Usuário que não concordar com qualquer disposição destes Termos não deverá utilizar a Plataforma.',
      ],
    },
    {
      titulo: '3. Objeto',
      paragrafos: [
        '3.1. O AlertaMEI disponibiliza ferramentas de organização financeira para o microempreendedor individual (MEI), incluindo: registro de Lançamentos; separação entre movimentações da empresa (PJ) e pessoais (PF); acompanhamento do limite anual de faturamento do MEI; Demonstração do Resultado do Exercício (DRE); controle e lembretes de vencimento do DAS; e alertas configuráveis.',
        '3.2. O AlertaMEI foi desenvolvido como Trabalho de Conclusão de Curso no Senac.',
      ],
    },
    {
      titulo: '4. Caráter estimativo das informações',
      paragrafos: [
        '4.1. Os valores de DAS, impostos, limite de faturamento e DRE exibidos na Plataforma são calculados exclusivamente a partir dos dados informados pelo Usuário e têm caráter estimativo e informativo.',
        '4.2. O AlertaMEI não presta serviços de contabilidade nem de consultoria tributária ou jurídica, e não substitui o acompanhamento de um contador nem os canais oficiais da Receita Federal, em especial o PGMEI e o Portal do Simples Nacional.',
        '4.3. A emissão e o pagamento da guia oficial do DAS são de responsabilidade exclusiva do Usuário e devem ser feitos pelo PGMEI.',
        '4.4. Recomenda-se ao Usuário consultar um contador antes de tomar decisões relevantes, como o desenquadramento do MEI.',
      ],
    },
    {
      titulo: '5. Cadastro e Conta',
      paragrafos: [
        '5.1. Para utilizar a Plataforma, o Usuário deve criar uma Conta informando nome, e-mail e senha que atenda aos critérios de segurança exigidos.',
        '5.2. O Usuário declara que as informações fornecidas são verdadeiras, exatas e atuais, e se compromete a mantê-las atualizadas, inclusive os dados da empresa, como CNPJ e atividade.',
        '5.3. A Conta é pessoal e intransferível. O Usuário é responsável pela guarda e pelo sigilo da sua senha e por todas as atividades realizadas na sua Conta.',
        `5.4. Em caso de suspeita de uso indevido da Conta, o Usuário deve alterar sua senha imediatamente e comunicar o fato pelo e-mail ${EMAIL_CONTATO}.`,
      ],
    },
    {
      titulo: '6. Obrigações do Usuário',
      paragrafos: [
        '6.1. É vedado ao Usuário:',
        'a) utilizar a Plataforma para qualquer finalidade ilícita ou contrária a estes Termos;',
        'b) tentar acessar dados de outros usuários ou áreas restritas da Plataforma;',
        'c) interferir no funcionamento da Plataforma, sobrecarregá-la, explorar falhas de segurança ou realizar engenharia reversa do seu código;',
        'd) cadastrar dados falsos ou dados de terceiros sem autorização.',
        '6.2. O Usuário é o único responsável pela exatidão dos Lançamentos que registra. Os cálculos da Plataforma refletem esses dados, de modo que informações incorretas produzirão resultados incorretos.',
      ],
    },
    {
      titulo: '7. Período de Teste, Assinatura e cancelamento',
      paragrafos: [
        '7.1. Toda nova Conta conta com Período de Teste de 32 (trinta e dois) dias corridos, a partir da data do cadastro, com acesso a todas as funcionalidades e sem necessidade de cadastrar meio de pagamento.',
        '7.2. Encerrado o Período de Teste, a continuidade do acesso completo depende da contratação da Assinatura. O valor mensal vigente é informado na tela de Assinatura antes da contratação.',
        '7.3. O pagamento é processado pelo Stripe. A Assinatura é renovada automaticamente a cada mês, com nova cobrança, até que seja cancelada pelo Usuário.',
        '7.4. O Usuário pode cancelar a Assinatura a qualquer momento, sem multa. O acesso completo é mantido até o fim do período já pago.',
        '7.5. Ao fim do Período de Teste sem contratação, ou em caso de falta de pagamento da Assinatura, a Conta passa ao modo somente leitura: o Usuário continua podendo consultar e exportar seus dados, mas não pode registrar novos Lançamentos até a regularização.',
      ],
    },
    {
      titulo: '8. Integração bancária (Open Finance)',
      paragrafos: [
        '8.1. A Plataforma oferece, de forma opcional, integração com contas bancárias por meio da Pluggy, para importação de movimentações.',
        '8.2. Nesta versão, a integração opera exclusivamente em ambiente de testes (sandbox), com instituições e dados de demonstração, e não acessa contas bancárias reais do Usuário.',
        '8.3. A conexão depende do consentimento expresso do Usuário, dado no ambiente da própria Pluggy, e pode ser revogada a qualquer momento pela desconexão do banco na Plataforma.',
      ],
    },
    {
      titulo: '9. Disponibilidade e limitação de responsabilidade',
      paragrafos: [
        '9.1. O AlertaMEI emprega esforços razoáveis para manter a Plataforma disponível e os cálculos corretos, mas não garante funcionamento ininterrupto ou livre de erros. A Plataforma pode ficar temporariamente indisponível para manutenção, atualização ou por falhas técnicas.',
        '9.2. O AlertaMEI não se responsabiliza por:',
        'a) multas, juros, encargos ou prejuízos decorrentes de decisões tomadas exclusivamente com base nas estimativas da Plataforma;',
        'b) resultados incorretos causados por dados informados de forma errada pelo Usuário;',
        'c) falhas, indisponibilidades ou atos de serviços de terceiros, como instituições financeiras, Stripe, Pluggy e provedores de infraestrutura.',
        '9.3. Nada nestes Termos limita os direitos garantidos ao Usuário pelo Código de Defesa do Consumidor.',
      ],
    },
    {
      titulo: '10. Propriedade intelectual',
      paragrafos: [
        '10.1. O software, a marca, o nome, o layout e os demais elementos da Plataforma pertencem aos seus autores. O uso da Plataforma não transfere ao Usuário nenhum direito sobre eles.',
        '10.2. Os dados e Lançamentos inseridos pelo Usuário continuam sendo de sua titularidade.',
      ],
    },
    {
      titulo: '11. Dados pessoais',
      paragrafos: [
        '11.1. O tratamento de dados pessoais segue a Política de Privacidade e a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).',
        '11.2. O Usuário pode excluir sua Conta a qualquer momento em Configurações → Conta. A exclusão elimina os seus dados da Plataforma e cancela a Assinatura, se houver.',
      ],
    },
    {
      titulo: '12. Suspensão e encerramento',
      paragrafos: [
        '12.1. O AlertaMEI pode suspender ou encerrar a Conta do Usuário que descumprir estes Termos, especialmente as vedações da cláusula 6, mediante comunicação ao e-mail cadastrado.',
      ],
    },
    {
      titulo: '13. Alterações destes Termos',
      paragrafos: [
        '13.1. Estes Termos podem ser alterados a qualquer momento. A versão e a data de atualização são indicadas no topo deste documento.',
        '13.2. Alterações relevantes serão comunicadas na Plataforma, e o AlertaMEI poderá solicitar um novo aceite para a continuidade do uso.',
      ],
    },
    {
      titulo: '14. Disposições gerais',
      paragrafos: [
        '14.1. A tolerância quanto ao descumprimento de qualquer disposição destes Termos não significa renúncia ao direito de exigi-la posteriormente.',
        '14.2. Se alguma disposição destes Termos for considerada inválida, as demais continuam em pleno vigor.',
        '14.3. Estes Termos são regidos pelas leis da República Federativa do Brasil. Fica eleito o foro do domicílio do Usuário para resolver qualquer controvérsia deles decorrente.',
        `14.4. Dúvidas, solicitações e reclamações podem ser enviadas para ${EMAIL_CONTATO}.`,
      ],
    },
  ],
}

export const politicaDePrivacidade: DocumentoLegal = {
  titulo: 'Política de Privacidade',
  versao: VERSAO_TERMOS,
  data: DATA_TERMOS,
  resumo:
    'Esta Política de Privacidade descreve como o AlertaMEI coleta, utiliza, armazena, compartilha e protege os dados pessoais dos Usuários, em conformidade com a Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018 – LGPD). Os termos com inicial maiúscula têm o significado definido nos Termos de Uso.',
  secoes: [
    {
      titulo: '1. Controlador e Encarregado',
      paragrafos: [
        '1.1. O controlador dos dados pessoais tratados na Plataforma é o AlertaMEI, projeto desenvolvido como Trabalho de Conclusão de Curso no Senac.',
        `1.2. O Encarregado pelo tratamento de dados pessoais pode ser contatado pelo e-mail ${EMAIL_CONTATO}, para qualquer assunto relacionado a esta Política ou à LGPD.`,
      ],
    },
    {
      titulo: '2. Dados coletados e finalidades',
      paragrafos: [
        '2.1. O AlertaMEI trata os seguintes dados pessoais, para as finalidades indicadas:',
        'a) dados de cadastro (nome, e-mail e senha): criação da Conta e autenticação. A senha é armazenada somente na forma de hash criptográfico (bcrypt), que não permite recuperar a senha original;',
        'b) dados da empresa (nome empresarial, atividade e regime de tributação): cálculo do limite de faturamento do MEI e do DAS; e o CNPJ, opcional, informado só para ser copiado na hora de gerar o DAS no portal da Receita;',
        'c) Lançamentos (valor, descrição, data, categoria e classificação como PJ ou PF): prestação da funcionalidade principal da Plataforma;',
        'd) registros de pagamento do DAS informados pelo Usuário: controle de guias pagas e em aberto;',
        'e) preferências de alerta e alertas gerados: envio de avisos sobre limite de faturamento e vencimentos;',
        'f) contas e movimentações bancárias importadas, quando o Usuário optar pela integração de Open Finance: importação de Lançamentos;',
        'g) identificadores de cliente e de assinatura no Stripe: gestão da cobrança da Assinatura. Os dados do cartão são informados diretamente ao Stripe e não são acessados nem armazenados pelo AlertaMEI;',
        'h) códigos de recuperação de senha, armazenados em hash e com prazo de validade: redefinição de senha;',
        'i) dados armazenados no dispositivo do Usuário (token de sessão e, no aplicativo móvel, cópia dos dados e fila de Lançamentos pendentes): manutenção da sessão e funcionamento sem conexão com a internet.',
        '2.2. O AlertaMEI não coleta dados pessoais sensíveis, como dados de saúde, convicção religiosa ou biometria, e não utiliza dados pessoais para fins de publicidade.',
      ],
    },
    {
      titulo: '3. Bases legais',
      paragrafos: [
        '3.1. O tratamento de dados pessoais pelo AlertaMEI se fundamenta nas seguintes bases legais previstas no art. 7º da LGPD:',
        'a) execução de contrato (inciso V): criação e manutenção da Conta, armazenamento dos Lançamentos, realização dos cálculos e cobrança da Assinatura;',
        'b) consentimento (inciso I): integração de Open Finance e geração de análises por inteligência artificial. O consentimento pode ser revogado a qualquer momento;',
        'c) legítimo interesse (inciso IX): segurança da Plataforma, incluindo registros de acesso e limitação de tentativas de login, para prevenção de fraudes e acessos indevidos.',
      ],
    },
    {
      titulo: '4. Compartilhamento de dados',
      paragrafos: [
        '4.1. O AlertaMEI não comercializa dados pessoais. Os dados são compartilhados apenas com os operadores abaixo, na medida necessária à prestação do serviço:',
        'a) Vercel: hospedagem da aplicação web e do servidor, incluindo registros técnicos de acesso;',
        'b) Neon: armazenamento do banco de dados que contém os dados descritos na cláusula 2;',
        'c) Stripe: processamento de pagamentos da Assinatura, com acesso ao e-mail e aos dados de pagamento do Usuário;',
        'd) Pluggy: conexão com instituições financeiras, apenas quando o Usuário optar pela integração, mediante consentimento dado no ambiente da própria Pluggy;',
        'e) Groq: geração de análises por inteligência artificial, com acesso apenas a totais mensais agregados e nomes de categorias, sem nome, e-mail, CNPJ ou descrições de Lançamentos;',
        'f) provedor de e-mail (SMTP): envio de mensagens de recuperação de senha ao e-mail do Usuário;',
        'g) Expo/EAS: distribuição do aplicativo móvel, sem acesso a dados pessoais do Usuário.',
        '4.2. Parte desses operadores está localizada fora do Brasil, em especial nos Estados Unidos, o que caracteriza transferência internacional de dados. Essa transferência ocorre nos termos do art. 33 da LGPD, quando necessária à execução do contrato com o Usuário, e com operadores que adotam padrões reconhecidos de segurança e proteção de dados.',
        '4.3. Os dados pessoais também poderão ser compartilhados com autoridades públicas, quando houver obrigação legal ou ordem judicial.',
      ],
    },
    {
      titulo: '5. Prazo de armazenamento',
      paragrafos: [
        '5.1. Os dados pessoais são mantidos enquanto a Conta do Usuário estiver ativa.',
        '5.2. Com a exclusão da Conta, os dados são eliminados imediatamente da base de dados do AlertaMEI, a Assinatura no Stripe é cancelada e a conexão bancária é removida. Registros técnicos mantidos pelos operadores, como registros de acesso, são eliminados conforme os prazos de cada operador.',
        '5.3. Os códigos de recuperação de senha expiram automaticamente e perdem a validade após o uso.',
      ],
    },
    {
      titulo: '6. Direitos do titular',
      paragrafos: [
        '6.1. Nos termos do art. 18 da LGPD, o Usuário tem direito, entre outros, a confirmação da existência de tratamento, acesso, correção, portabilidade, eliminação dos dados e revogação do consentimento.',
        '6.2. Esses direitos podem ser exercidos diretamente na Plataforma:',
        'a) acesso e portabilidade: em Configurações → Conta → "Baixar meus dados", que gera um arquivo com todos os dados do Usuário;',
        'b) correção: em Configurações, para nome e e-mail, e na tela de Lançamentos, para edição ou exclusão de registros;',
        'c) eliminação: em Configurações → Conta → "Excluir minha conta";',
        'd) revogação do consentimento para Open Finance: pela desconexão do banco na tela de Open Finance.',
        `6.3. Outras solicitações podem ser enviadas ao Encarregado pelo e-mail ${EMAIL_CONTATO}. O Usuário também pode apresentar reclamação à Autoridade Nacional de Proteção de Dados (ANPD).`,
      ],
    },
    {
      titulo: '7. Segurança da informação',
      paragrafos: [
        '7.1. O AlertaMEI adota medidas técnicas e administrativas para proteger os dados pessoais, incluindo:',
        'a) armazenamento de senhas com hash bcrypt;',
        'b) comunicação criptografada entre o aplicativo e o servidor (HTTPS);',
        'c) sessões com validade de 1 (uma) hora;',
        'd) controle de acesso que restringe cada Usuário aos próprios dados, verificado em todas as requisições;',
        'e) limitação de tentativas de login e cabeçalhos de segurança contra ataques comuns.',
        '7.2. Nenhum sistema é totalmente imune a incidentes. Na ocorrência de incidente de segurança que possa acarretar risco ou dano relevante, o AlertaMEI comunicará o Usuário e a ANPD, nos termos do art. 48 da LGPD.',
      ],
    },
    {
      titulo: '8. Cookies e armazenamento local',
      paragrafos: [
        '8.1. A versão web armazena no navegador apenas o token de sessão e a preferência de tema claro ou escuro. O aplicativo móvel armazena no dispositivo o token de sessão e os dados necessários ao uso sem conexão.',
        '8.2. O AlertaMEI não utiliza cookies de rastreamento, de publicidade ou ferramentas de análise de navegação.',
      ],
    },
    {
      titulo: '9. Alterações desta Política',
      paragrafos: [
        '9.1. Esta Política pode ser alterada a qualquer momento. A versão e a data de atualização são indicadas no topo deste documento.',
        '9.2. Alterações relevantes serão comunicadas na Plataforma.',
      ],
    },
  ],
}
