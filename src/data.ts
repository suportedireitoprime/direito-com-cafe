import { extraEpisodes } from './extraEpisodes';
import type { Episode, GlossaryTerm, Track } from './types';

type EpisodeSeed = Omit<Episode, 'trackId' | 'level'> & { level?: Episode['level'] };

function episodes(trackId: string, seeds: EpisodeSeed[]): Episode[] {
  return seeds.map((seed, index) => ({
    ...seed,
    trackId,
    level: seed.level ?? (index < 2 ? 'Para começar' : 'Para aprofundar'),
  }));
}

const baseTracks: Omit<Track, 'description' | 'learn'>[] = [
  {
    id: 'compras',
    icon: '🛍',
    title: 'Comprei e deu problema',
    subtitle: 'Defeito, troca, reembolso e compra online',
    color: '#6F3B1F',
    soft: '#F3E2BC',
    episodes: episodes('compras', [
      {
        id: 'arrependimento',
        title: 'Comprei online e quero devolver',
        question: 'Posso desistir de uma compra feita pela internet?',
        minutes: 8,
        simple:
          'Sim. Na compra feita fora da loja física, como pela internet ou pelo telefone, você tem 7 dias corridos para desistir, contados do recebimento do produto. Não precisa explicar o motivo e o valor pago deve ser devolvido.',
        base:
          'É o direito de arrependimento. O prazo é de 7 dias corridos, a contar da assinatura do contrato ou do ato de recebimento do produto ou serviço. Exercido o direito, os valores pagos, a qualquer título, devem ser devolvidos de imediato, monetariamente atualizados.',
        law: 'Código de Defesa do Consumidor, art. 49',
        lunaAsks: 'E se eu já abri a caixa e usei uma vez, Professor?',
        professorAnswers:
          'Abrir para conferir é normal, Luna. O que a loja não pode é inventar uma taxa para punir a desistência dentro do prazo.',
      },
      {
        id: 'defeito',
        title: 'O produto veio com defeito',
        question: 'A loja tem quanto tempo para consertar?',
        minutes: 9,
        simple:
          'Você reclama e a loja tem até 30 dias para resolver. Se não resolver, você escolhe: outro produto, o dinheiro de volta ou um desconto proporcional.',
        base:
          'Não sendo o vício sanado no prazo máximo de 30 dias, pode o consumidor exigir, alternativamente e à sua escolha, a substituição do produto, a restituição imediata da quantia paga ou o abatimento proporcional do preço.',
        law: 'Código de Defesa do Consumidor, art. 18, § 1º',
        lunaAsks: 'Quem escolhe a solução sou eu ou a loja?',
        professorAnswers: 'Depois dos 30 dias sem solução, a escolha é sua. Guarde o protocolo da reclamação, ele prova a data.',
      },
      {
        id: 'cobranca',
        title: 'Cobraram o que eu não devo',
        question: 'Paguei uma cobrança indevida. E agora?',
        minutes: 7,
        simple:
          'Quem cobra indevidamente devolve em dobro o que você pagou a mais, com correção e juros, salvo se provar que foi um engano justificável.',
        base:
          'O consumidor cobrado em quantia indevida tem direito à repetição do indébito, por valor igual ao dobro do que pagou em excesso, acrescido de correção monetária e juros legais, salvo hipótese de engano justificável.',
        law: 'Código de Defesa do Consumidor, art. 42, parágrafo único',
        lunaAsks: 'Vale também para conta de telefone e banco?',
        professorAnswers: 'Vale. O ponto é ter pago valor que não era devido. Guarde a fatura e o comprovante.',
      },
      {
        id: 'preco',
        title: 'O preço da prateleira é outro no caixa',
        question: 'Qual preço vale, o da etiqueta ou o do caixa?',
        minutes: 6,
        simple:
          'Vale o menor preço, o que foi anunciado. A oferta obriga quem anuncia, e preço divergente se resolve a favor do consumidor.',
        base:
          'Toda informação ou publicidade suficientemente precisa obriga o fornecedor que a fizer veicular. Havendo divergência de preços para o mesmo produto, o consumidor paga o menor deles.',
        law: 'Código de Defesa do Consumidor, art. 30, e Lei nº 10.962/2004, art. 5º',
        lunaAsks: 'Tiro foto da etiqueta?',
        professorAnswers: 'Tire. Foto com data é a prova mais simples que existe.',
      },
    ]),
  },
  {
    id: 'trabalho',
    icon: '💼',
    title: 'Meu trabalho',
    subtitle: 'Demissão, férias, horas extras e contrato',
    color: '#1F6B4A',
    soft: '#DDF0E5',
    episodes: episodes('trabalho', [
      {
        id: 'demissao',
        title: 'Fui demitido. O que eu recebo?',
        question: 'Quais verbas entram na rescisão sem justa causa?',
        minutes: 10,
        simple:
          'Na demissão sem justa causa entram saldo de salário, aviso prévio, férias vencidas e proporcionais com o terço, décimo terceiro proporcional, saque do FGTS e multa de 40% sobre o FGTS.',
        base:
          'A dispensa sem justa causa gera as verbas rescisórias da CLT e a indenização compensatória de 40% dos depósitos do FGTS, além da liberação do saque e, cumpridos os requisitos, do seguro-desemprego.',
        law: 'CLT, arts. 477 e 487, e Lei nº 8.036/1990, art. 18, § 1º',
        lunaAsks: 'Em quantos dias a empresa tem que pagar?',
        professorAnswers: 'Até 10 dias corridos do fim do contrato. Atraso gera multa a seu favor.',
      },
      {
        id: 'ferias',
        title: 'Férias: quem escolhe a data?',
        question: 'Posso escolher quando tirar férias?',
        minutes: 7,
        simple:
          'Quem marca o período é o empregador, mas você deve ser avisado com 30 dias de antecedência. Você pode vender até um terço das férias, se pedir no prazo certo.',
        base:
          'A época da concessão das férias será a que melhor consulte os interesses do empregador, com comunicação escrita ao empregado com antecedência mínima de 30 dias. É facultado converter um terço do período em abono pecuniário.',
        law: 'CLT, arts. 134, 135 e 143',
        lunaAsks: 'E se a empresa atrasar minhas férias?',
        professorAnswers: 'Passado o período concessivo, as férias são pagas em dobro.',
      },
      {
        id: 'hora-extra',
        title: 'Hora extra vale quanto?',
        question: 'Trabalhei além do horário. Como calcula?',
        minutes: 8,
        simple:
          'Hora extra vale pelo menos 50% a mais que a hora normal. Em domingo e feriado sem folga compensatória, a regra geral é o dobro.',
        base:
          'A remuneração da hora extra será, pelo menos, 50% superior à da hora normal. O trabalho em domingos e feriados não compensado é pago em dobro, sem prejuízo do repouso semanal.',
        law: 'Constituição Federal, art. 7º, XVI, e Lei nº 605/1949, art. 9º',
        lunaAsks: 'Banco de horas apaga a hora extra?',
        professorAnswers: 'Não apaga. Ele troca pagamento por folga, dentro das regras e dos prazos do acordo.',
      },
      {
        id: 'experiencia',
        title: 'Contrato de experiência tem limite',
        question: 'Quanto tempo pode durar a experiência?',
        minutes: 6,
        simple:
          'No máximo 90 dias, somando prorrogações. Passou disso trabalhando, o contrato vira por prazo indeterminado.',
        base:
          'O contrato de experiência não poderá exceder 90 dias. Prorrogado mais de uma vez ou ultrapassado o limite, passa a vigorar por prazo indeterminado.',
        law: 'CLT, arts. 445, parágrafo único, e 451',
        lunaAsks: 'Posso ser demitido na experiência?',
        professorAnswers: 'Pode, e as verbas mudam conforme quem encerra e em que momento. Guarde o contrato assinado.',
      },
    ]),
  },
  {
    id: 'casa',
    icon: '🏠',
    title: 'Minha casa',
    subtitle: 'Aluguel, condomínio, vizinho e imóvel',
    color: '#8A5A12',
    soft: '#F7E8C8',
    episodes: episodes('casa', [
      {
        id: 'aluguel-reajuste',
        title: 'Reajuste de aluguel tem regra',
        question: 'O dono pode aumentar o aluguel quando quiser?',
        minutes: 8,
        simple:
          'Reajuste só uma vez por ano, pelo índice previsto no contrato. Aumento acima disso é negociação, não imposição no meio do contrato.',
        base:
          'Nos contratos de locação residencial, o reajuste segue a periodicidade mínima anual e o índice pactuado. A revisão judicial do valor cabe, em regra, após três anos de vigência.',
        law: 'Lei do Inquilinato, arts. 18 e 19, e Lei nº 9.069/1995, art. 28',
        lunaAsks: 'E se o índice disparar num ano?',
        professorAnswers: 'Aí entra negociação com prova de mercado. Contrato bom já prevê índice e teto.',
      },
      {
        id: 'condominio',
        title: 'Taxa de condomínio: o que entra?',
        question: 'Inquilino paga fundo de reserva?',
        minutes: 7,
        simple:
          'Despesa do dia a dia é do inquilino. Despesa extraordinária, como obra estrutural e fundo de reserva de reposição, é do proprietário.',
        base:
          'A Lei do Inquilinato separa despesas ordinárias, pagas pelo locatário, das extraordinárias, pagas pelo locador, incluindo fundo de reserva destinado a despesas extraordinárias.',
        law: 'Lei do Inquilinato, arts. 22, X, e 23, XII',
        lunaAsks: 'Como sei o que é extraordinário?',
        professorAnswers: 'Peça a ata e o boleto discriminado. A natureza da despesa decide, não o nome no boleto.',
      },
      {
        id: 'vizinho',
        title: 'Barulho do vizinho passa do limite',
        question: 'Existe horário em que pode tudo?',
        minutes: 7,
        simple:
          'Não existe horário livre para incomodar. O limite é o sossego, a saúde e a segurança de quem mora ao lado, a qualquer hora.',
        base:
          'O proprietário ou possuidor tem direito de fazer cessar interferências prejudiciais à segurança, ao sossego e à saúde provocadas pelo uso de propriedade vizinha.',
        law: 'Código Civil, art. 1.277',
        lunaAsks: 'Chamo a polícia ou o síndico primeiro?',
        professorAnswers: 'Registre, avise o síndico e, se persistir, o caminho é notificação e, por fim, ação judicial.',
      },
      {
        id: 'fiador',
        title: 'Ser fiador é assumir a dívida',
        question: 'Fiador responde com a própria casa?',
        minutes: 9,
        simple:
          'Sim, fiador responde pela dívida do aluguel e, na locação, até o bem de família pode responder. Fiança não é favorzinho, é compromisso sério.',
        base:
          'A fiança em contrato de locação é exceção à impenhorabilidade do bem de família, conforme a lei e a jurisprudência consolidada dos tribunais superiores.',
        law: 'Lei nº 8.009/1990, art. 3º, VII',
        lunaAsks: 'Posso sair da fiança?',
        professorAnswers: 'Em contrato por prazo indeterminado, há saída com notificação e prazo de responsabilidade. Leia antes de assinar.',
      },
    ]),
  },
  {
    id: 'familia',
    icon: '👨‍👩‍👧',
    title: 'Minha família',
    subtitle: 'Casamento, guarda, pensão e herança',
    color: '#B44A3C',
    soft: '#FBE3DD',
    episodes: episodes('familia', [
      {
        id: 'pensao',
        title: 'Pensão alimentícia não tem percentual fixo',
        question: 'É sempre 30% do salário?',
        minutes: 9,
        simple:
          'Não. O valor nasce do equilíbrio entre a necessidade de quem recebe e a possibilidade de quem paga. Os famosos 30% são costume, não lei.',
        base:
          'Os alimentos devem ser fixados na proporção das necessidades do reclamante e dos recursos da pessoa obrigada, podendo ser revistos se mudar a situação de quem paga ou de quem recebe.',
        law: 'Código Civil, arts. 1.694, § 1º, e 1.699',
        lunaAsks: 'Desemprego zera a pensão?',
        professorAnswers: 'Não zera sozinho. Quem paga pede revisão ao juiz e prova a mudança.',
      },
      {
        id: 'guarda',
        title: 'Guarda compartilhada é a regra',
        question: 'Compartilhada quer dizer metade do tempo?',
        minutes: 8,
        simple:
          'Não. Compartilhada é decidir junto sobre escola, saúde e rotina. A criança tem uma base de moradia, e o tempo com o outro genitor é organizado pelo juiz ou por acordo.',
        base:
          'A guarda compartilhada é a regra quando ambos os genitores estão aptos, com responsabilização conjunta e exercício de direitos e deveres relativos ao poder familiar.',
        law: 'Código Civil, arts. 1.583 e 1.584',
        lunaAsks: 'E se um dos dois não quiser?',
        professorAnswers: 'A vontade de um só não decide. O centro da decisão é o melhor interesse da criança.',
      },
      {
        id: 'heranca',
        title: 'Herança: metade tem dono certo',
        question: 'Posso deixar tudo para quem eu quiser?',
        minutes: 9,
        simple:
          'Só metade. A outra metade, a legítima, pertence aos herdeiros necessários, como filhos, cônjuge e pais. Testamento dispõe livremente da metade disponível.',
        base:
          'Pertence aos herdeiros necessários, de pleno direito, a metade dos bens da herança, constituindo a legítima. O testador só pode dispor da metade disponível.',
        law: 'Código Civil, arts. 1.789 e 1.846',
        lunaAsks: 'Dívida também entra na herança?',
        professorAnswers: 'Entra até o limite do patrimônio deixado. Herdeiro não paga dívida do falecido com o próprio bolso.',
      },
      {
        id: 'uniao',
        title: 'União estável também é família',
        question: 'Precisa morar junto por quanto tempo?',
        minutes: 7,
        simple:
          'Não há prazo mínimo na lei. O que conta é convivência pública, contínua e duradoura, com objetivo de constituir família.',
        base:
          'É reconhecida como entidade familiar a união estável entre duas pessoas, configurada na convivência pública, contínua e duradoura e estabelecida com o objetivo de constituição de família.',
        law: 'Código Civil, art. 1.723',
        lunaAsks: 'Namoro longo vira união estável?',
        professorAnswers: 'Só se houver vida de família de verdade. Contrato de namoro ajuda a deixar a intenção clara.',
      },
    ]),
  },
  {
    id: 'dinheiro',
    icon: '💳',
    title: 'Meu dinheiro',
    subtitle: 'Cartão, empréstimo, negativação e golpes',
    color: '#24506E',
    soft: '#DDEAF3',
    episodes: episodes('dinheiro', [
      {
        id: 'negativacao',
        title: 'Nome negativado tem prazo para sair',
        question: 'Pagou a dívida. Em quanto tempo limpa o nome?',
        minutes: 7,
        simple:
          'Pagou, o credor tem até 5 dias úteis para retirar a negativação. E nenhuma negativação pode ficar mais de 5 anos no cadastro.',
        base:
          'Os cadastros não podem conter informações negativas referentes a período superior a cinco anos. Pago integralmente o débito, cabe ao credor excluir o registro em até cinco dias úteis.',
        law: 'Código de Defesa do Consumidor, art. 43, § 1º, e Súmula 548 do STJ',
        lunaAsks: 'Negativaram sem me avisar. Pode?',
        professorAnswers: 'Não. A comunicação prévia ao consumidor é obrigatória.',
      },
      {
        id: 'pix-golpe',
        title: 'Caí em golpe do Pix. E agora?',
        question: 'O banco tem alguma responsabilidade?',
        minutes: 9,
        simple:
          'Avise o banco na hora e peça o bloqueio pelo mecanismo especial de devolução. Registre boletim e guarde tudo. A responsabilidade do banco depende das falhas de segurança do caso.',
        base:
          'Instituições financeiras respondem objetivamente por danos de fraudes e delitos praticados por terceiros no âmbito de operações bancárias, ressalvadas as excludentes provadas no caso concreto.',
        law: 'Súmula 479 do STJ e regras do Banco Central sobre o Pix',
        lunaAsks: 'A culpa é sempre de quem clicou?',
        professorAnswers: 'Nem sempre. Se o golpe usou falha que o banco devia barrar, a conversa muda.',
      },
      {
        id: 'juros',
        title: 'Juros do cartão: entenda o rotativo',
        question: 'Pagar o mínimo resolve?',
        minutes: 8,
        simple:
          'Pagar o mínimo empurra a dívida para o mês seguinte com juros altos. Desde 2024, o total cobrado no rotativo e no parcelamento da fatura tem teto ligado ao valor original da dívida.',
        base:
          'O limite para o total cobrado a título de juros e encargos no crédito rotativo e no parcelamento de fatura do cartão é de 100% do valor original da dívida.',
        law: 'Lei nº 14.690/2023, art. 28',
        lunaAsks: 'Então a dívida no máximo dobra?',
        professorAnswers: 'Nessas modalidades, o encargo tem esse teto. Mesmo assim, renegociar cedo sai muito mais barato.',
      },
      {
        id: 'emprestimo',
        title: 'Contrato de empréstimo se lê pelo CET',
        question: 'Qual número comparo entre bancos?',
        minutes: 7,
        simple:
          'Compare o Custo Efetivo Total, o CET. Ele junta juros, taxas, seguros e encargos. Taxa bonita com taxa escondida sai cara.',
        base:
          'A instituição deve informar previamente o custo efetivo total da operação, com todos os encargos e despesas incidentes, para permitir comparação pelo consumidor.',
        law: 'Resolução CMN nº 4.881/2020 e CDC, art. 52',
        lunaAsks: 'Posso quitar antes do prazo?',
        professorAnswers: 'Pode, com redução proporcional dos juros. É direito seu.',
      },
    ]),
  },
  {
    id: 'rua-internet',
    icon: '🌐',
    title: 'Na rua e na internet',
    subtitle: 'Trânsito, multa, rede social e notícia',
    color: '#5B4A8A',
    soft: '#E6E0F5',
    episodes: episodes('rua-internet', [
      {
        id: 'multa',
        title: 'Multa de trânsito pode ser contestada',
        question: 'Recebi a multa. Qual é o primeiro passo?',
        minutes: 8,
        simple:
          'Confira a notificação, o prazo e os dados do veículo. Primeiro cabe defesa prévia, depois recurso à junta. Prazo perdido é direito perdido.',
        base:
          'Apresentada a defesa da autuação, o órgão de trânsito decide pela consistência do auto. Da penalidade aplicada cabe recurso à JARI no prazo indicado na notificação.',
        law: 'Código de Trânsito Brasileiro, arts. 281 a 285',
        lunaAsks: 'Pagar com desconto impede recorrer?',
        professorAnswers: 'Não impede. Pagar com desconto e recorrer podem caminhar juntos, nas regras do órgão.',
      },
      {
        id: 'foto',
        title: 'Usaram minha foto sem permissão',
        question: 'Foto pública pode ser usada por qualquer um?',
        minutes: 8,
        simple:
          'Não. Imagem é direito da personalidade. Uso comercial ou que atinja honra e reputação sem autorização pode gerar indenização.',
        base:
          'A utilização da imagem de uma pessoa pode ser proibida, a seu requerimento, se lhe atingir a honra, a boa fama ou a respeitabilidade, ou se destinar a fins comerciais.',
        law: 'Código Civil, art. 20',
        lunaAsks: 'E foto em lugar público?',
        professorAnswers: 'Depende do uso. Aparecer ao fundo é uma coisa, virar propaganda é outra.',
      },
      {
        id: 'ofensa',
        title: 'Ofensa na internet também é crime',
        question: 'Xingar em comentário tem consequência?',
        minutes: 9,
        simple:
          'Tem. Calúnia, difamação e injúria valem também no ambiente digital, e a internet guarda prova: print, link, data e hora.',
        base:
          'Os crimes contra a honra previstos no Código Penal se aplicam às ofensas praticadas por meios digitais, com causas de aumento quando cometidos ou divulgados em redes sociais.',
        law: 'Código Penal, arts. 138 a 140 e 141, § 2º',
        lunaAsks: 'Apagar a postagem resolve?',
        professorAnswers: 'Ajuda, mas não apaga o que já foi registrado. Prova guardada continua valendo.',
      },
      {
        id: 'noticia',
        title: 'Preso não é o mesmo que condenado',
        question: 'Por que a notícia fala em suspeito?',
        minutes: 7,
        simple:
          'Porque ninguém é considerado culpado antes da condenação definitiva. Prisão durante a investigação é medida excepcional, não é a pena.',
        base:
          'Ninguém será considerado culpado até o trânsito em julgado de sentença penal condenatória. A prisão antes disso exige requisitos próprios e fundamentação concreta.',
        law: 'Constituição Federal, art. 5º, LVII e LXI',
        lunaAsks: 'Então soltar não é absolver?',
        professorAnswers: 'Isso. Soltar pode ser só reconhecer que a prisão antecipada não era necessária naquele momento.',
      },
    ]),
  },
];


const trackInfo: Record<string, { description: string; learn: string[] }> = {
  compras: {
    description:
      'Do arrependimento da compra online à propaganda enganosa, esta trilha ensina você a comprar sem medo e a reclamar com a lei do seu lado, na ordem em que os problemas aparecem na vida real.',
    learn: ['Desistir de compra online no prazo certo', 'Exigir conserto, troca ou reembolso', 'Reconhecer cobrança indevida e propaganda enganosa', 'Guardar a prova que decide a reclamação'],
  },
  trabalho: {
    description:
      'Registro, férias, hora extra, FGTS, aviso prévio e demissão explicados como conversa, para você saber exatamente o que a empresa deve e o que você deve, sem depender de boato de corredor.',
    learn: ['Calcular o que entra na rescisão', 'Entender férias, aviso prévio e hora extra', 'Conferir registro e depósitos do FGTS', 'Reconhecer assédio moral e se proteger'],
  },
  casa: {
    description:
      'Aluguel, condomínio, vizinho, fiador, despejo e imóvel na planta. A trilha da casa organiza o que é obrigação de quem, antes que o problema vire processo.',
    learn: ['Negociar reajuste e taxa de condomínio', 'Lidar com barulho e vizinhança', 'Entender fiança, despejo e benfeitorias', 'Proteger a compra do imóvel próprio'],
  },
  familia: {
    description:
      'Pensão, guarda, herança, união estável, divórcio e inventário com linguagem humana e base legal, porque família merece clareza justamente nos momentos mais difíceis.',
    learn: ['Entender pensão sem mito de percentual fixo', 'Diferenciar guarda compartilhada de divisão de tempo', 'Organizar herança, testamento e inventário', 'Proteger a criança em qualquer cenário'],
  },
  dinheiro: {
    description:
      'Cartão, empréstimo, negativação, golpe do Pix e superendividamento. Aqui você aprende a ler o custo real do dinheiro e a sair de armadilha financeira com método.',
    learn: ['Limpar o nome e contestar cobrança', 'Entender juros do cartão e custo efetivo total', 'Reagir rápido a golpe e desconto indevido', 'Renegociar dívida preservando o mínimo para viver'],
  },
  'rua-internet': {
    description:
      'Trânsito, foto na internet, ofensa em rede social, abordagem policial, dados pessoais e golpe eletrônico. O Direito da rua e da tela, explicado para o dia a dia.',
    learn: ['Contestar multa dentro do prazo', 'Proteger imagem, honra e dados pessoais', 'Entender prisão, notícia e legítima defesa', 'Preservar prova de golpe e ofensa digital'],
  },
};

export const tracks: Track[] = baseTracks.map((track) => ({
  ...track,
  ...trackInfo[track.id],
  episodes: [...track.episodes, ...episodes(track.id, extraEpisodes[track.id] ?? [])],
}));

export const cafeDoDia: Episode = tracks[0].episodes[0];

export const allEpisodes: Episode[] = tracks.flatMap((track) => track.episodes);

export const glossary: GlossaryTerm[] = [
  { term: 'intime-se', meaning: 'avise oficialmente a pessoa para ela tomar ciência e agir no prazo' },
  { term: 'prazo', meaning: 'tempo limite para fazer algo. Perder prazo costuma significar perder o direito naquele passo' },
  { term: 'revelia', meaning: 'quando a pessoa citada não apresenta defesa. Os fatos alegados podem ser tidos como verdadeiros' },
  { term: 'ônus', meaning: 'encargo, obrigação de provar ou de pagar algo' },
  { term: 'exequente', meaning: 'quem cobra uma dívida reconhecida em processo de execução' },
  { term: 'executado', meaning: 'quem está sendo cobrado no processo de execução' },
  { term: 'liminar', meaning: 'decisão urgente e provisória do juiz, antes do fim do processo' },
  { term: 'trânsito em julgado', meaning: 'momento em que a decisão não pode mais ser mudada por recurso' },
  { term: 'prescrição', meaning: 'perda do direito de cobrar ou punir pelo passar do tempo previsto em lei' },
  { term: 'vício', meaning: 'defeito que torna o produto ou serviço impróprio ou diminui seu valor' },
  { term: 'indébito', meaning: 'valor cobrado ou pago sem ser devido' },
  { term: 'rescisão', meaning: 'encerramento do contrato, com apuração do que cada lado deve' },
  { term: 'custas', meaning: 'valores pagos para o processo andar, como taxas judiciais' },
  { term: 'honorários', meaning: 'valor devido ao advogado pelo trabalho no caso' },
  { term: 'procedente', meaning: 'pedido aceito pelo juiz' },
  { term: 'improcedente', meaning: 'pedido negado pelo juiz' },
];

export const sampleText =
  'Intime-se o executado para, no prazo de 15 dias, pagar o débito de R$ 4.280,00, sob pena de penhora, acrescido de custas e honorários. Em caso de revelia, presumir-se-ão verdadeiros os fatos alegados.';

export const quiz = {
  question: 'Você comprou um celular pela internet, ele chegou hoje e você mudou de ideia. Qual é o seu direito?',
  options: [
    'Desistir em até 7 dias corridos, sem precisar explicar o motivo',
    'Trocar só se o aparelho estiver com defeito',
    'Desistir em 30 dias, pagando uma taxa para a loja',
  ],
  correctIndex: 0,
  explanation:
    'Compra fora da loja física tem direito de arrependimento em 7 dias corridos do recebimento, com devolução do valor pago. É o art. 49 do Código de Defesa do Consumidor.',
};

export const checklist = [
  { id: 'online', label: 'A compra foi pela internet, telefone ou fora da loja física?' },
  { id: 'prazo', label: 'O produto chegou há 7 dias corridos ou menos?' },
  { id: 'comprovante', label: 'Você tem nota, pedido ou comprovante da compra?' },
  { id: 'contato', label: 'Você já avisou a loja por um canal que gera registro?' },
];
