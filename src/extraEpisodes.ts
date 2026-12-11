import type { Episode } from './types';

export type EpisodeSeed = Omit<Episode, 'trackId' | 'level'> & { level?: Episode['level'] };

export const extraEpisodes: Record<string, EpisodeSeed[]> = {
  compras: [
    {
      id: 'garantia-legal',
      title: 'Garantia legal existe mesmo sem pagar a mais',
      question: 'A loja disse que a garantia era só de 7 dias. Isso vale?',
      minutes: 8,
      simple:
        'Não vale contra a lei. A garantia legal é de 30 dias para produto não durável, como alimento, e de 90 dias para produto durável, como celular e geladeira. Garantia da loja ou do fabricante só pode somar, nunca apagar a legal.',
      base:
        'O direito de reclamar pelos vícios aparentes ou de fácil constatação caduca em 30 dias para produtos não duráveis e em 90 dias para produtos duráveis, contados da entrega efetiva.',
      law: 'Código de Defesa do Consumidor, art. 26',
      lunaAsks: 'Então garantia estendida é sempre golpe, Professor?',
      professorAnswers:
        'Não, Luna. Ela pode valer se cobrir o que a legal não cobre. O golpe é vender como favor aquilo que a lei já garante de graça.',
    },
    {
      id: 'propaganda-enganosa',
      title: 'Propaganda enganosa não é só exagero',
      question: 'Anunciaram uma coisa e entregaram outra. E agora?',
      minutes: 8,
      simple:
        'Propaganda que induz você ao erro sobre preço, qualidade ou característica do produto é proibida. Você pode exigir o cumprimento do anúncio, aceitar outro produto equivalente ou desfazer a compra com o dinheiro de volta.',
      base:
        'É proibida toda publicidade enganosa ou abusiva. Considera-se enganosa qualquer modalidade de informação ou comunicação publicitária inteira ou parcialmente falsa, ou capaz de induzir o consumidor em erro.',
      law: 'Código de Defesa do Consumidor, arts. 35 e 37',
      lunaAsks: 'Guardo print do anúncio?',
      professorAnswers: 'Guarde, com data e link. Em propaganda, a prova é a própria tela que te convenceu.',
    },
    {
      id: 'atraso-entrega',
      title: 'A entrega atrasou e ninguém responde',
      question: 'Comprei, paguei e o prazo passou. Quais são minhas opções?',
      minutes: 7,
      simple:
        'Descumprida a oferta, você escolhe: exigir a entrega, aceitar outro produto equivalente ou cancelar com devolução total do valor, corrigido. A escolha é sua, não da loja.',
      base:
        'Se o fornecedor recusar cumprimento à oferta, apresentação ou publicidade, o consumidor poderá, alternativamente e à sua livre escolha, exigir o cumprimento forçado, aceitar outro produto equivalente ou rescindir o contrato com restituição da quantia paga.',
      law: 'Código de Defesa do Consumidor, art. 35',
      lunaAsks: 'Vale para serviço também, tipo reforma atrasada?',
      professorAnswers: 'Vale. Oferta descumprida em produto ou serviço segue a mesma lógica de escolha do consumidor.',
    },
    {
      id: 'produto-essencial',
      title: 'Produto essencial não espera 30 dias',
      question: 'Minha geladeira quebrou. Tenho que esperar o conserto?',
      minutes: 8,
      simple:
        'Produto essencial, como geladeira, fogão e celular de trabalho, pode ter troca imediata ou devolução do valor, sem esperar os 30 dias de conserto, quando a espera compromete sua vida básica.',
      base:
        'Tratando-se de produto essencial, o consumidor poderá fazer uso imediato das alternativas de substituição, restituição ou abatimento, sem aguardar o prazo de saneamento do vício.',
      law: 'Código de Defesa do Consumidor, art. 18, § 3º',
      lunaAsks: 'Quem decide o que é essencial?',
      professorAnswers:
        'O bom senso do caso concreto. Geladeira cheia de comida da família é o exemplo clássico que os tribunais aceitam.',
    },
  ],
  trabalho: [
    {
      id: 'registro-carteira',
      title: 'Registro na carteira tem prazo curto',
      question: 'Comecei a trabalhar sem registro. Quanto tempo a empresa tem?',
      minutes: 7,
      simple:
        'A empresa tem 5 dias úteis para registrar você na carteira de trabalho, contados do início do trabalho. Trabalhar sem registro não apaga seus direitos, só dificulta a prova.',
      base:
        'O empregador terá o prazo de cinco dias úteis para anotar na Carteira de Trabalho e Previdência Social a data de admissão, a remuneração e as condições especiais do contrato.',
      law: 'CLT, art. 29',
      lunaAsks: 'Como provo que trabalhava lá?',
      professorAnswers:
        'Mensagens, escala, crachá, uniforme, comprovante de pagamento e testemunhas. Junte tudo desde o primeiro dia.',
    },
    {
      id: 'aviso-previo',
      title: 'Aviso prévio cresce com o tempo de casa',
      question: 'É sempre 30 dias de aviso prévio?',
      minutes: 8,
      simple:
        'O mínimo é 30 dias. A cada ano completo na empresa, somam 3 dias, até o teto de 90 dias. Quem trabalhou 10 anos pode ter aviso bem maior que quem acabou de entrar.',
      base:
        'O aviso prévio será concedido na proporção de 30 dias aos empregados com até um ano de serviço, acrescidos de três dias por ano de serviço prestado na mesma empresa, até o máximo de 90 dias.',
      law: 'Lei nº 12.506/2011, art. 1º',
      lunaAsks: 'Vale quando eu peço demissão também?',
      professorAnswers:
        'O acréscimo proporcional protege quem é demitido. No pedido de demissão, a regra geral continua sendo os 30 dias.',
    },
    {
      id: 'fgts',
      title: 'FGTS não é desconto, é depósito seu',
      question: 'Posso sacar o FGTS quando quiser?',
      minutes: 8,
      simple:
        'Não é saque livre. O FGTS sai em situações previstas em lei, como demissão sem justa causa, compra da casa própria, doença grave e aposentadoria. A empresa deposita 8% do seu salário todo mês, sem descontar de você.',
      base:
        'A conta vinculada do trabalhador no FGTS pode ser movimentada nas hipóteses legais, entre elas despedida sem justa causa, aquisição de moradia própria e aposentadoria.',
      law: 'Lei nº 8.036/1990, arts. 15 e 20',
      lunaAsks: 'Como sei se a empresa está depositando?',
      professorAnswers: 'Pelo aplicativo do FGTS. Confira todo mês, porque depósito atrasado é dívida da empresa com você.',
    },
    {
      id: 'assedio-moral',
      title: 'Assédio moral não é bronca comum',
      question: 'Meu chefe me humilha toda semana. Isso tem nome na lei?',
      minutes: 9,
      simple:
        'Humilhação repetida, exposição ao ridículo e pressão para você pedir demissão configuram assédio moral. Pode gerar indenização e até rescisão indireta, que é sair recebendo como se tivesse sido demitido.',
      base:
        'A dignidade da pessoa humana e os valores sociais do trabalho fundamentam a reparação por assédio moral. O empregado pode pleitear rescisão indireta quando o empregador descumpre obrigações do contrato ou pratica rigor excessivo.',
      law: 'Constituição Federal, art. 1º, III e IV, e CLT, art. 483',
      lunaAsks: 'Uma bronca dura já é assédio?',
      professorAnswers:
        'Não. Cobrança firme e respeitosa faz parte do trabalho. Assédio é repetição com humilhação. Registre datas, frases e testemunhas.',
    },
  ],
  casa: [
    {
      id: 'despejo',
      title: 'Despejo não acontece de um dia para o outro',
      question: 'Atrasei o aluguel. O dono pode me tirar amanhã?',
      minutes: 9,
      simple:
        'Não. Despejo exige ação judicial e ordem do juiz. Na falta de pagamento, você ainda pode purgar a mora, ou seja, pagar o atraso com os encargos dentro do prazo do processo e evitar a saída.',
      base:
        'Na ação de despejo por falta de pagamento, o locatário poderá evitar a rescisão pagando, no prazo de 15 dias da citação, o débito atualizado com encargos e honorários, na forma da lei.',
      law: 'Lei do Inquilinato, art. 62, II',
      lunaAsks: 'E trocar a fechadura com minhas coisas dentro?',
      professorAnswers:
        'Isso é ilegal. Nem proprietário nem imobiliária podem fazer justiça com as próprias mãos.',
    },
    {
      id: 'benfeitorias',
      title: 'Reforma no imóvel alugado: quem paga?',
      question: 'Consertei o telhado do imóvel alugado. Tenho reembolso?',
      minutes: 8,
      simple:
        'Benfeitoria necessária, que conserva o imóvel, é indenizável mesmo sem autorização. Benfeitoria útil, que melhora o uso, só é indenizável se o proprietário autorizou. Guarde notas e fotos do antes e depois.',
      base:
        'As benfeitorias necessárias introduzidas pelo locatário, ainda que não autorizadas pelo locador, bem como as úteis, desde que autorizadas, serão indenizáveis e permitem o exercício do direito de retenção.',
      law: 'Lei do Inquilinato, art. 35',
      lunaAsks: 'Pintar a parede de outra cor entra onde?',
      professorAnswers:
        'Isso é benfeitoria voluptuária, de gosto pessoal. Em regra não gera indenização e pode exigir devolver como estava.',
    },
    {
      id: 'atraso-obra',
      title: 'Imóvel na planta atrasou a entrega',
      question: 'A construtora pode atrasar quanto tempo?',
      minutes: 9,
      simple:
        'Existe uma tolerância de até 180 dias corridos prevista em contrato para a entrega da obra. Passou disso, você pode rescindir com devolução do valor ou cobrar indenização pelo atraso, conforme o caso.',
      base:
        'A entrega do imóvel pode ser prorrogada por até 180 dias corridos quando expressamente pactuada. Ultrapassado o prazo, o adquirente pode resolver o contrato com restituição dos valores pagos, na forma da lei do distrato.',
      law: 'Lei nº 13.786/2018, art. 43-A da Lei nº 4.591/1964',
      lunaAsks: 'Continuo pagando parcela durante o atraso?',
      professorAnswers:
        'Depende do contrato e da fase da obra. Não pare de pagar por conta própria sem orientação, para não virar o inadimplente da história.',
    },
    {
      id: 'usucapiao',
      title: 'Usucapião transforma posse longa em propriedade',
      question: 'Moro há anos num lugar sem escritura. Um dia é meu?',
      minutes: 9,
      simple:
        'Pode ser. Quem possui um imóvel como dono, sem interrupção e sem oposição, por 15 anos, pode pedir a propriedade por usucapião. Se mora no local e fez melhorias, o prazo pode cair para 10 anos.',
      base:
        'Aquele que, por quinze anos, sem interrupção nem oposição, possuir como seu um imóvel, adquire-lhe a propriedade. O prazo reduz para dez anos se o possuidor houver estabelecido moradia habitual ou realizado obras produtivas.',
      law: 'Código Civil, art. 1.238',
      lunaAsks: 'Vale para terreno invadido ontem?',
      professorAnswers:
        'Não. Usucapião premia posse longa, pacífica e de boa-fé aparente. Invasão recente é outra história, e bem diferente.',
    },
  ],
  familia: [
    {
      id: 'divorcio-cartorio',
      title: 'Divórcio no cartório é rápido quando há acordo',
      question: 'Preciso entrar na Justiça para me divorciar?',
      minutes: 8,
      simple:
        'Se é consensual, sem filhos menores ou incapazes, o divórcio pode ser feito em cartório, por escritura pública, com advogado assistindo. É o caminho mais rápido e barato.',
      base:
        'Não havendo nascituro ou filhos incapazes e observados os requisitos legais, a separação consensual, o divórcio consensual, o inventário e a partilha poderão ser realizados por escritura pública.',
      law: 'Código de Processo Civil, art. 733',
      lunaAsks: 'E se temos filho pequeno, mas estamos de acordo?',
      professorAnswers:
        'Aí o caminho é judicial, porque o juiz e o Ministério Público protegem o interesse da criança.',
    },
    {
      id: 'inventario-prazo',
      title: 'Inventário tem prazo para começar',
      question: 'Quanto tempo a família tem para abrir o inventário?',
      minutes: 8,
      simple:
        'O inventário deve ser aberto em até 2 meses do falecimento. Atrasar pode gerar multa no imposto de herança, conforme a lei do estado. Organizar documentos cedo economiza dinheiro e briga.',
      base:
        'O processo de inventário e de partilha deve ser instaurado dentro de dois meses, a contar da abertura da sucessão, ultimando-se nos doze meses subsequentes, com possibilidade de prorrogação pelo juiz.',
      law: 'Código de Processo Civil, art. 611',
      lunaAsks: 'E se a família não tiver dinheiro para o imposto?',
      professorAnswers:
        'Há parcelamento e, em alguns casos, venda de um bem do espólio com autorização. O pior é fingir que o prazo não existe.',
    },
    {
      id: 'testamento',
      title: 'Testamento organiza, mas não faz milagre',
      question: 'Quem pode fazer testamento e o que ele pode decidir?',
      minutes: 8,
      simple:
        'Quem tem 16 anos ou mais e está em pleno discernimento pode testar. O testamento dispõe da metade disponível dos bens e pode reconhecer filho, nomear tutor e deixar instruções que evitam disputa.',
      base:
        'Podem testar os maiores de dezesseis anos que estejam em pleno discernimento. O testador só pode dispor da metade disponível quando existirem herdeiros necessários.',
      law: 'Código Civil, arts. 1.789 e 1.860',
      lunaAsks: 'Testamento escrito em casa vale?',
      professorAnswers:
        'Pode valer nas formas previstas em lei, com testemunhas. Mas testamento em cartório é o que menos gera briga depois.',
    },
    {
      id: 'alienacao-parental',
      title: 'Alienação parental machuca a criança',
      question: 'Falar mal do outro genitor para o filho tem consequência?',
      minutes: 9,
      simple:
        'Tem. Interferir na formação psicológica da criança para afastá-la do outro genitor é alienação parental. O juiz pode advertir, multar, mudar a guarda e determinar acompanhamento psicológico.',
      base:
        'Considera-se ato de alienação parental a interferência na formação psicológica da criança ou do adolescente promovida por um dos genitores para que repudie o outro ou cause prejuízo ao vínculo.',
      law: 'Lei nº 12.318/2010, arts. 2º e 6º',
      lunaAsks: 'Proteger a criança de um genitor perigoso é alienação?',
      professorAnswers:
        'Não. Proteção com prova e comunicação ao juiz é cuidado. Alienação é campanha de afastamento sem fundamento.',
    },
  ],
  dinheiro: [
    {
      id: 'prescricao-divida',
      title: 'Dívida antiga prescreve, mas não some sozinha',
      question: 'Depois de 5 anos, a dívida deixa de existir?',
      minutes: 8,
      simple:
        'A pretensão de cobrar em juízo prescreve, em regra, em 5 anos para dívidas líquidas. A dívida não vira presente, mas a cobrança judicial e a negativação têm limite de tempo.',
      base:
        'Prescreve em cinco anos a pretensão de cobrança de dívidas líquidas constantes de instrumento público ou particular. O cadastro de inadimplentes também não pode manter informação negativa por mais de cinco anos.',
      law: 'Código Civil, art. 206, § 5º, I, e CDC, art. 43, § 1º',
      lunaAsks: 'Se eu pagar um pedacinho, o prazo recomeça?',
      professorAnswers:
        'Reconhecer a dívida pode interromper a prescrição. Antes de renegociar dívida velha, entenda o que você está assinando.',
    },
    {
      id: 'superendividamento',
      title: 'Superendividamento tem saída prevista em lei',
      question: 'Devo para todo mundo e não sobra para viver. E agora?',
      minutes: 9,
      simple:
        'Quem está superendividado de boa-fé pode pedir repactuação das dívidas em bloco, preservando o mínimo para viver com dignidade. É um plano de pagamento organizado, não um calote premiado.',
      base:
        'O consumidor superendividado pode requerer ao juiz a instauração de processo de repactuação de dívidas, com apresentação de proposta de plano de pagamento e preservação do mínimo existencial.',
      law: 'Código de Defesa do Consumidor, art. 104-A',
      lunaAsks: 'Vale para dívida de luxo também?',
      professorAnswers:
        'A lei protege o consumidor de boa-fé e exclui dívidas de má-fé e de luxo. O centro é recuperar a vida financeira sem perder o básico.',
    },
    {
      id: 'consignado-nao-contratado',
      title: 'Consignado que você não contratou',
      question: 'Apareceu desconto no benefício que eu nunca pedi. E agora?',
      minutes: 8,
      simple:
        'Desconto sem contrato é cobrança indevida. Peça a cópia do contrato, registre reclamação no banco e no INSS, e exija suspensão e devolução. Valor pago indevidamente pode voltar em dobro.',
      base:
        'O consumidor cobrado em quantia indevida tem direito à repetição do indébito em dobro, salvo engano justificável. O fornecedor responde pela segurança da contratação que apresenta.',
      law: 'Código de Defesa do Consumidor, art. 42, parágrafo único',
      lunaAsks: 'Aposentado precisa ir ao banco pessoalmente?',
      professorAnswers:
        'Não aceite empurrão. Reclamação registrada por telefone, aplicativo e Procon também gera protocolo, e protocolo é prova.',
    },
    {
      id: 'cobranca-abusiva',
      title: 'Cobrança tem limite de respeito',
      question: 'Cobrador pode ligar para meu trabalho e me expor?',
      minutes: 7,
      simple:
        'Não. Na cobrança, o consumidor não pode ser exposto a ridículo, constrangimento ou ameaça. Ligação insistente para parentes e colegas, para envergonhar, passa do limite.',
      base:
        'Na cobrança de débitos, o consumidor inadimplente não será exposto a ridículo, nem será submetido a qualquer tipo de constrangimento ou ameaça.',
      law: 'Código de Defesa do Consumidor, art. 42',
      lunaAsks: 'Então ninguém pode me cobrar?',
      professorAnswers:
        'Pode cobrar, com respeito e nos canais certos. Dívida não retira dignidade de ninguém.',
    },
  ],
  'rua-internet': [
    {
      id: 'abordagem-policial',
      title: 'Abordagem policial tem regra e limite',
      question: 'Fui abordado na rua. Quais são meus direitos?',
      minutes: 9,
      simple:
        'Mantenha a calma, mãos visíveis e não reaja fisicamente. Você tem direito a saber o motivo, a não ser agredido e a comunicar alguém se for detido. Anote nome, viatura, local e horário depois.',
      base:
        'A prisão só pode ocorrer em flagrante ou por ordem escrita e fundamentada da autoridade judiciária competente. O preso tem direito à identificação dos responsáveis por sua prisão e à comunicação imediata à família e ao advogado.',
      law: 'Constituição Federal, art. 5º, LXI, LXII e LXIV',
      lunaAsks: 'Posso filmar a abordagem?',
      professorAnswers:
        'Filmar ato público de agente público, sem atrapalhar a ação, é uma forma de registrar prova. Segurança primeiro, sempre.',
    },
    {
      id: 'legitima-defesa',
      title: 'Legítima defesa não é vingança',
      question: 'Posso reagir a uma agressão de qualquer jeito?',
      minutes: 8,
      simple:
        'Legítima defesa é repelir agressão injusta, atual ou iminente, usando os meios necessários com moderação. Passou do ponto ou continuou depois que o perigo acabou, vira excesso.',
      base:
        'Entende-se em legítima defesa quem, usando moderadamente dos meios necessários, repele injusta agressão, atual ou iminente, a direito seu ou de outrem.',
      law: 'Código Penal, art. 25',
      lunaAsks: 'Defender outra pessoa também conta?',
      professorAnswers: 'Conta. A lei protege defender direito seu ou de outra pessoa, dentro dos mesmos limites.',
    },
    {
      id: 'dados-pessoais',
      title: 'Seus dados pessoais têm dono: você',
      question: 'Posso pedir para uma empresa apagar meus dados?',
      minutes: 8,
      simple:
        'Pode. A LGPD garante acesso, correção, anonimização e eliminação de dados pessoais tratados com seu consentimento, com exceções legais. A empresa deve responder ao pedido.',
      base:
        'O titular dos dados pessoais tem direito a obter do controlador, a qualquer momento, acesso, correção, anonimização, bloqueio ou eliminação de dados desnecessários, excessivos ou tratados em desconformidade com a lei.',
      law: 'Lei Geral de Proteção de Dados, art. 18',
      lunaAsks: 'Vale para aquela loja que manda mensagem todo dia?',
      professorAnswers:
        'Vale. Peça descadastro e eliminação pelo canal oficial e guarde o protocolo. Spam também é tratamento de dado sem respeito.',
    },
    {
      id: 'fraude-eletronica',
      title: 'Golpe por celular é estelionato eletrônico',
      question: 'O golpista fingiu ser do banco. Qual crime é esse?',
      minutes: 9,
      simple:
        'Fraude cometida com uso de informação de rede social, contato telefônico ou e-mail falso é estelionato com pena aumentada. Registre boletim, avise o banco na hora e preserve as conversas.',
      base:
        'A pena do estelionato aumenta quando a fraude é cometida com a utilização de informações fornecidas pela vítima ou por terceiro induzido a erro por meio de redes sociais, contatos telefônicos ou envio de correio eletrônico fraudulento.',
      law: 'Código Penal, art. 171, § 2º-A',
      lunaAsks: 'Apagar a conversa ajuda a esquecer, né?',
      professorAnswers:
        'Ajuda o golpista. Print com número, data, hora e comprovante é o que sustenta a investigação e o pedido ao banco.',
    },
  ],
};
