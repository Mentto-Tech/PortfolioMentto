/* ============================================================
   Quiz de diagnóstico — dados, pontuação e textos
   Fonte única das perguntas, alternativas, diagnósticos e dicas.
   ============================================================ */

export type DiagnosisCode =
  | "planejamento"
  | "execucao"
  | "metas"
  | "governanca"
  | "tema_pontual"
  | "prototipo"
  | "inovacao";

export type TipKey = DiagnosisCode | "metas_mergulho";

export type QuestionCode = "P1" | "P2" | "P3" | "P4" | "P5" | "P6";

/** Respostas do quiz: código da pergunta -> letra da alternativa (ex.: { P1: "A" }) */
export type QuizAnswers = Partial<Record<QuestionCode, string>>;

export interface QuizOption {
  /** Letra usada na lógica (A, B, C...) */
  code: string;
  title: string;
  description: string;
}

export interface QuizQuestion {
  code: QuestionCode;
  /** Rótulo usado no e-mail de notificação da equipe */
  emailLabel: string;
  title: string;
  options: QuizOption[];
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    code: "P1",
    emailLabel: "Organização",
    title: "Qual opção descreve melhor a sua organização?",
    options: [
      {
        code: "A",
        title: "Empresa privada",
        description: "Indústria, comércio, serviços ou agronegócio.",
      },
      {
        code: "B",
        title: "Projeto de pesquisa, desenvolvimento e inovação",
        description:
          "Envolve universidades, centros de pesquisa, empresas parceiras ou um financiador.",
      },
      {
        code: "C",
        title: "Instituição pública, entidade ou associação",
        description: "Prefeitura, autarquia, sindicato ou associação setorial.",
      },
      {
        code: "D",
        title: "Startup ou empresa em fase inicial",
        description: "Ainda validando o modelo de negócio ou o produto.",
      },
    ],
  },
  {
    code: "P2",
    emailLabel: "Planejamento",
    title: "Como está o planejamento da sua organização hoje?",
    options: [
      {
        code: "A",
        title: "Não temos um planejamento formal",
        description: "Vamos decidindo conforme as demandas aparecem.",
      },
      {
        code: "B",
        title: "Temos um plano, mas ele ficou no papel",
        description: "Foi feito, mas pouca gente lembra dele ou segue.",
      },
      {
        code: "C",
        title: "Temos um plano, mas as prioridades mudam o tempo todo",
        description: "É difícil manter o foco no que foi definido.",
      },
      {
        code: "D",
        title: "O planejamento está claro e funciona",
        description: "Nosso desafio está em outro ponto.",
      },
    ],
  },
  {
    code: "P3",
    emailLabel: "Dor principal",
    title: "Qual destas situações mais pesa no seu dia a dia?",
    options: [
      {
        code: "A",
        title: "Decisões que não saem do lugar",
        description: "A reunião termina com combinados que morrem na rotina.",
      },
      {
        code: "B",
        title: "Muita gente envolvida e pouca clareza",
        description:
          "É difícil saber quem faz o quê, acompanhar as entregas e prestar contas.",
      },
      {
        code: "C",
        title: "A equipe está desalinhada em um tema específico",
        description: "Por exemplo: metas, liderança, gestão ágil ou uso de IA.",
      },
      {
        code: "D",
        title: "Uma ideia que não sai do papel",
        description:
          "Precisamos transformar a ideia em tecnologia ou protótipo para testar.",
      },
      {
        code: "E",
        title: "Vontade de inovar sem saber por onde começar",
        description: "Falta método ou estrutura para isso.",
      },
      {
        code: "F",
        title: "Falta uma direção clara",
        description: "Cada área puxa para um lado.",
      },
    ],
  },
  {
    code: "P4",
    emailLabel: "Acompanhamento de metas",
    title: "Como vocês acompanham metas e resultados hoje?",
    options: [
      {
        code: "A",
        title: "Não acompanhamos de forma estruturada",
        description: "Os resultados aparecem, mas ninguém olha com frequência.",
      },
      {
        code: "B",
        title: "Por planilhas e reuniões esporádicas",
        description: "A informação fica espalhada e não há rotina.",
      },
      {
        code: "C",
        title: "Temos indicadores, mas eles não geram decisão",
        description: "A gente olha os números, mas pouca coisa muda.",
      },
      {
        code: "D",
        title: "Temos metas, indicadores e reuniões de acompanhamento",
        description: "Queremos refinar o que já existe ou ir além.",
      },
    ],
  },
  {
    code: "P5",
    emailLabel: "Quem precisa estar envolvido",
    title: "Quem precisa estar envolvido para resolver isso?",
    options: [
      {
        code: "A",
        title: "A liderança e os sócios",
        description: "É uma questão de direção e de decisão.",
      },
      {
        code: "B",
        title: "A liderança e a equipe",
        description: "Todo mundo precisa estar na mesma página.",
      },
      {
        code: "C",
        title: "Várias instituições e parceiros externos",
        description: "Há outros atores com responsabilidades e prazos.",
      },
      {
        code: "D",
        title: "Um time pequeno de projeto",
        description: "Algumas pessoas dedicadas a desenvolver e testar algo.",
      },
    ],
  },
  {
    code: "P6",
    emailLabel: "Prazo esperado",
    title: "Em quanto tempo você espera ver resultado?",
    options: [
      {
        code: "A",
        title: "Em poucos dias",
        description: "Preciso resolver algo pontual e rápido.",
      },
      {
        code: "B",
        title: "Em alguns meses",
        description: "Um projeto com começo, meio e fim.",
      },
      {
        code: "C",
        title: "Ao longo do ano",
        description: "Quero alguém acompanhando de perto, de forma contínua.",
      },
      {
        code: "D",
        title: "Ainda não sei",
        description: "Quero entender melhor o que preciso primeiro.",
      },
    ],
  },
];

export const QUIZ_TOTAL = QUIZ_QUESTIONS.length;

/** Ordem inicial do placar (todas as chaves existem desde o começo) */
export const DIAGNOSIS_ORDER: DiagnosisCode[] = [
  "planejamento",
  "execucao",
  "metas",
  "governanca",
  "tema_pontual",
  "prototipo",
  "inovacao",
];

/** Ordem de desempate quando a P3 não resolve */
export const TIE_BREAK_ORDER: DiagnosisCode[] = [
  "governanca",
  "prototipo",
  "execucao",
  "planejamento",
  "metas",
  "tema_pontual",
  "inovacao",
];

/** Diagnóstico ligado à dor principal (P3) — primeiro critério de desempate */
export const P3_TO_DIAGNOSIS: Record<string, DiagnosisCode> = {
  A: "execucao",
  B: "governanca",
  C: "tema_pontual",
  D: "prototipo",
  E: "inovacao",
  F: "planejamento",
};

/**
 * Tabela de pontos: "P1-A" -> quanto essa resposta soma para cada diagnóstico.
 * Células omitidas valem 0.
 */
export const SCORING: Record<string, Partial<Record<DiagnosisCode, number>>> = {
  "P1-A": { planejamento: 1, execucao: 1, metas: 1 },
  "P1-B": { governanca: 3 },
  "P1-C": { planejamento: 1, metas: 1, governanca: 1 },
  "P1-D": { prototipo: 2, inovacao: 1 },
  "P2-A": { planejamento: 3 },
  "P2-B": { execucao: 3 },
  "P2-C": { planejamento: 1, execucao: 2 },
  "P2-D": { metas: 1, tema_pontual: 1, prototipo: 1, inovacao: 1 },
  "P3-A": { execucao: 4 },
  "P3-B": { governanca: 4 },
  "P3-C": { tema_pontual: 4 },
  "P3-D": { prototipo: 4 },
  "P3-E": { inovacao: 4 },
  "P3-F": { planejamento: 4 },
  "P4-A": { planejamento: 1, metas: 2 },
  "P4-B": { metas: 3 },
  "P4-C": { execucao: 2, metas: 1 },
  "P4-D": { tema_pontual: 1, inovacao: 1 },
  "P5-A": { planejamento: 2, metas: 1 },
  "P5-B": { execucao: 1, tema_pontual: 2 },
  "P5-C": { governanca: 3 },
  "P5-D": { prototipo: 2, inovacao: 1 },
  "P6-A": { tema_pontual: 3 },
  "P6-B": { governanca: 1, prototipo: 1, inovacao: 1 },
  "P6-C": { planejamento: 1, execucao: 1, metas: 1 },
  "P6-D": {},
};

export interface DiagnosisInfo {
  /** Nome por extenso (usado nos campos ocultos e no e-mail) */
  name: string;
  /** Título exibido na tela de resultado */
  title: string;
  /** Texto exibido na tela de resultado */
  text: string;
}

export const DIAGNOSES: Record<DiagnosisCode, DiagnosisInfo> = {
  planejamento: {
    name: "Planejamento estratégico",
    title: "Sua organização precisa de um planejamento estratégico",
    text: "Pelas suas respostas, falta uma direção comum. As decisões são tomadas conforme as demandas aparecem, e cada área acaba seguindo as próprias prioridades. O primeiro passo é definir com a liderança aonde a organização quer chegar, o que vem primeiro e como medir o avanço.",
  },
  execucao: {
    name: "Execução e rituais de gestão",
    title: "Seu plano precisa virar rotina",
    text: "Você já sabe para onde quer ir, mas o que é combinado se perde no dia a dia. Isso costuma acontecer quando faltam ritos de acompanhamento: reuniões com pauta, responsáveis claros e acompanhamento dos prazos. Criar essa cadência é o que tira o plano do papel.",
  },
  metas: {
    name: "Metas e indicadores",
    title:
      "Sua organização precisa de metas e indicadores que orientem as decisões",
    text: "Hoje é difícil saber se a organização está indo bem. Ou os resultados não são acompanhados, ou os números existem e não mudam nada. Ter poucas metas claras e indicadores ligados a uma rotina de decisão resolve isso.",
  },
  governanca: {
    name: "Governança de projeto de PD&I",
    title: "Seu projeto precisa de uma governança clara",
    text: "Projetos com várias instituições, parceiros e financiador exigem papéis definidos, ritos de acompanhamento e transparência sobre o andamento. Sem isso, as entregas atrasam e a prestação de contas vira um esforço de última hora.",
  },
  tema_pontual: {
    name: "Tema específico com a equipe",
    title: "Sua equipe precisa de um alinhamento focado",
    text: "O desafio é específico, e a equipe precisa estar na mesma página sobre ele. Nesses casos, um momento intensivo e prático costuma render mais do que meses de reuniões soltas.",
  },
  prototipo: {
    name: "Ideia que precisa virar protótipo",
    title: "Sua ideia precisa virar um protótipo para ser testada",
    text: "Você tem uma ideia, mas ela ainda não saiu do papel. Antes de investir alto, o caminho mais seguro é construir uma versão simples e testá-la com usuários reais.",
  },
  inovacao: {
    name: "Inovação sem estrutura",
    title: "Sua organização precisa de uma estrutura para inovar",
    text: "Existe vontade de inovar, mas falta método: quem cuida disso, como as ideias são escolhidas e como são testadas. Um processo de inovação com papéis e etapas claras evita esforços isolados que não vão adiante.",
  },
};

export interface QuizTip {
  /** Nome da solução indicada (campo oculto solucao_indicada e e-mail) */
  solution: string;
  /** Página da solução */
  href: string;
  /** Texto da dica em três partes: antes do nome da solução, nome em destaque, depois */
  before: string;
  highlight: string;
  after: string;
}

export const TIPS: Record<TipKey, QuizTip> = {
  planejamento: {
    solution: "ROTA",
    href: "/rota",
    before:
      "Um bom planejamento costuma nascer de uma conversa estruturada com a liderança, e não de um documento pronto. É isso que fazemos no ",
    highlight: "ROTA",
    after: ".",
  },
  execucao: {
    solution: "ROTA",
    href: "/rota",
    before:
      "Uma reunião mensal com pauta fixa e responsáveis claros já muda muita coisa. Se quiser apoio para criar esse ritmo, o ",
    highlight: "ROTA",
    after: " pode ajudar.",
  },
  metas: {
    solution: "ROTA",
    href: "/rota",
    before:
      "Comece com poucas metas, de 3 a 5, e revise todo mês. Se quiser alguém acompanhando de perto, conheça o ",
    highlight: "ROTA",
    after: ".",
  },
  metas_mergulho: {
    solution: "MERGULHO",
    href: "/mergulho",
    before:
      "Comece com poucas metas, de 3 a 5, e revise todo mês. Para definir isso com a equipe em 1 ou 2 dias, existe o ",
    highlight: "MERGULHO",
    after: ".",
  },
  governanca: {
    solution: "PONTE",
    href: "/ponte",
    before:
      "Definir logo no início quem decide o quê, e com que frequência, poupa muito retrabalho na prestação de contas. O ",
    highlight: "PONTE",
    after: " foi pensado para projetos assim.",
  },
  tema_pontual: {
    solution: "MERGULHO",
    href: "/mergulho",
    before:
      "Temas pontuais costumam render mais em um ou dois dias focados do que em várias reuniões soltas. É o formato do ",
    highlight: "MERGULHO",
    after: ".",
  },
  prototipo: {
    solution: "Mentto Tech Lab",
    href: "/tech-lab",
    before:
      "Antes de investir alto, teste a versão mais simples possível da sua ideia. A ",
    highlight: "Mentto Tech Lab",
    after: " ajuda a tirar esse primeiro teste do papel.",
  },
  inovacao: {
    solution: "Projetos sob medida",
    href: "/#contato",
    before:
      "Inovar começa por definir quem cuida do tema e como as ideias são escolhidas. Se o seu caso fugir do padrão, montamos ",
    highlight: "projetos sob medida",
    after: ".",
  },
};

/** Chamada final e formulário (mesma para todos os resultados) */
export const QUIZ_FORM_COPY = {
  title: "Quer um diagnóstico completo?",
  text: "Este resultado é um ponto de partida. Em uma conversa com um especialista da Mentto, olhamos a sua situação em detalhe e indicamos o melhor caminho. Sem custo.",
  button: "Quero meu diagnóstico completo",
  disclaimer: "Usamos seus dados só para entrar em contato sobre o diagnóstico.",
} as const;
