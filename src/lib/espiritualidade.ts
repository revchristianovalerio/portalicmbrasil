// Conteúdo editorial da página /espiritualidade (texto do Rev. Christiano Valério, 16/12/2026).
// Não resumir nem reescrever: os textos devem ser mantidos exatamente.

export type ArtKind =
  | "dawn" | "circle" | "portraits" | "book" | "prism" | "body" | "rest" | "dialogue" | "cosmos" | "justice" | "joy" | "community" | "bloom" | "path" | "table";

export type Section = {
  id: string;
  nav: string;
  title: string;
  paragraphs: string[];
  references?: string[];
  quote?: string;
  art: ArtKind;
  imageHint: string; // o que a foto desta seção deve mostrar (orientação para o painel)
};

export const HERO = {
  title: "Espiritualidade",
  subtitle: "Fé, diversidade e liberdade: uma espiritualidade que acolhe a vida.",
  text: "Você não precisa deixar de ser quem é para experimentar o sagrado. Sua história, seu corpo, seus afetos, suas perguntas e sua diversidade também são lugares de encontro com Deus.",
  button: "Descubra novos caminhos",
  art: "dawn" as ArtKind,
  imageHint: "Foto panorâmica: diversidade humana, conexão espiritual, liberdade e pertencimento, com luz natural.",
};

export const SECTIONS: Section[] = [
  {
    id: "acolhe-a-vida",
    nav: "Acolher a vida",
    title: "Uma espiritualidade que acolhe a vida",
    paragraphs: [
      "A espiritualidade é uma dimensão profunda da experiência humana. Ela nasce de nossa busca por sentido, conexão, transcendência, pertencimento e transformação.",
      "Nas Igrejas da Comunidade Metropolitana, cultivamos uma espiritualidade cristã progressista, libertadora e aberta ao diálogo, reconhecendo que existem diferentes maneiras de experimentar, compreender e expressar o sagrado.",
      "Como fraternidade de comunidades pós-denominacionais, valorizamos a liberdade de consciência, a diversidade de perspectivas teológicas e a construção comunitária da experiência de fé.",
      "Não acreditamos que seja necessário abandonar nossa identidade, silenciar nossas perguntas ou negar nossa humanidade para viver uma experiência espiritual autêntica.",
      "A espiritualidade não se limita aos templos, às celebrações ou às práticas religiosas. Ela também acontece nas relações humanas, no cuidado com a vida, na contemplação da natureza, na arte, na justiça e nas experiências cotidianas de amor.",
    ],
    quote: "A diversidade não é um obstáculo à espiritualidade. É uma das expressões da riqueza da vida.",
    art: "circle",
    imageHint: "Pessoas diversas em uma experiência de conexão humana.",
  },
  {
    id: "quem-voce-e",
    nav: "Ser quem você é",
    title: "Uma fé que não exige que você deixe de ser quem é",
    paragraphs: [
      "Durante séculos, muitas pessoas aprenderam que, para se aproximarem de Deus, precisariam esconder partes fundamentais de si mesmas.",
      "Corpos foram condenados. Afetos foram silenciados. Identidades foram questionadas. Experiências humanas legítimas foram transformadas em motivos de culpa e vergonha.",
      "A espiritualidade que cultivamos nas Igrejas da Comunidade Metropolitana nasce de uma compreensão diferente: nenhuma pessoa deveria precisar negar sua humanidade para experimentar o amor divino.",
      "A inclusão radical não significa simplesmente permitir que pessoas historicamente excluídas entrem em uma igreja. Significa reconhecer sua dignidade, sua autonomia, seus dons, sua capacidade de produzir conhecimento teológico e sua participação plena na vida comunitária.",
      "Pessoas LGBTQIAPN+ não são apenas destinatárias de acolhimento. São protagonistas da experiência espiritual, da reflexão teológica e da construção da comunidade.",
    ],
    references: ["Gálatas 3:28"],
    quote: "O amor de Deus não começa onde sua identidade termina.",
    art: "portraits",
    imageHint: "Retratos de pessoas de diferentes identidades, gerações, expressões de gênero, raças e corporalidades.",
  },
  {
    id: "biblia",
    nav: "Bíblia e pensamento crítico",
    title: "Bíblia, fé e pensamento crítico",
    paragraphs: [
      "A Bíblia ocupa um lugar importante na tradição cristã. Entretanto, sua leitura exige responsabilidade, sensibilidade histórica e abertura à reflexão.",
      "Os textos bíblicos nasceram em diferentes culturas, épocas e contextos sociais. Compreender essas realidades nos ajuda a reconhecer a riqueza das Escrituras e a questionar interpretações utilizadas para legitimar estruturas de opressão.",
      "Uma leitura libertadora da Bíblia não ignora suas complexidades. Ela dialoga com elas.",
      "Nas Igrejas da Comunidade Metropolitana, valorizamos o estudo bíblico contextualizado, a liberdade de interpretação e o diálogo entre fé, ciência, história e experiência humana.",
      "A Bíblia não precisa ser utilizada como instrumento de condenação. Ela pode ser redescoberta como fonte de esperança, justiça, resistência e transformação.",
      "Questionar interpretações religiosas não significa necessariamente abandonar a fé. Muitas vezes, significa amadurecê-la.",
    ],
    references: ["Romanos 12:2"],
    quote: "A fé não precisa ter medo das perguntas.",
    art: "book",
    imageHint: "Fotografia artística de uma Bíblia aberta, com elementos de conhecimento, reflexão e descoberta.",
  },
  {
    id: "teologia-queer",
    nav: "Teologia queer",
    title: "Teologia queer e cristianismo progressista",
    paragraphs: [
      "A teologia não acontece apenas nas universidades, nos seminários ou nos espaços religiosos tradicionais. Ela também nasce das experiências concretas das pessoas e das comunidades.",
      "A teologia queer questiona sistemas religiosos que estabeleceram determinadas identidades, corpos, afetos e formas de relacionamento como superiores ou mais legítimos do que outros.",
      "Mais do que reivindicar a inclusão de pessoas LGBTQIAPN+ em estruturas religiosas existentes, ela nos convida a questionar as próprias estruturas que produziram a exclusão.",
      "O cristianismo progressista reconhece a importância do pensamento crítico, da liberdade de consciência, da diversidade teológica e do compromisso com a justiça social.",
      "Nesse horizonte, encontramos também as contribuições das teologias feministas, negras, indígenas, decoloniais e latino-americanas da libertação, entre outras perspectivas que nos ajudam a perceber como nossas experiências influenciam nossa compreensão do sagrado.",
      "Essas diferentes abordagens enriquecem o diálogo teológico, sem exigir uniformidade de pensamento entre nossas comunidades.",
    ],
    quote: "Não queremos apenas encontrar um lugar dentro da religião. Queremos transformar as estruturas religiosas que produziram a exclusão.",
    art: "prism",
    imageHint: "Imagens contemporâneas de diversidade, criatividade, liberdade e pensamento crítico.",
  },
  {
    id: "corpo",
    nav: "O corpo é sagrado",
    title: "O corpo também é sagrado",
    paragraphs: [
      "É no corpo que sentimos, amamos, desejamos, celebramos, sofremos e experimentamos a vida.",
      "Durante muito tempo, determinadas tradições religiosas construíram uma oposição entre corpo e espírito, como se a experiência espiritual exigisse a negação dos desejos, dos afetos e da própria corporalidade.",
      "Uma espiritualidade encarnada nos convida a superar essa separação.",
      "O corpo é lugar de memória, identidade, prazer, vulnerabilidade, resistência e encontro. É também um lugar de experiência teológica.",
      "A sexualidade, quando vivida com liberdade, responsabilidade, consentimento, reciprocidade e respeito, pode integrar uma existência espiritualmente significativa.",
      "Reconhecer a sacralidade do corpo significa também defender sua autonomia, combater as violências que o ameaçam e respeitar as diferentes maneiras de habitá-lo.",
      "A espiritualidade não nos convida a fugir de nossa humanidade, mas a habitá-la plenamente.",
    ],
    references: ["João 1:14", "Salmos 139:13-14"],
    quote: "O corpo também é igreja. A vida também é lugar de encontro com o sagrado.",
    art: "body",
    imageHint: "Fotografias artísticas e sensíveis de corpos diversos: mãos, pele, movimento, abraços. Sem sexualização.",
  },
  {
    id: "feridas",
    nav: "Além das feridas",
    title: "Para além das feridas religiosas",
    paragraphs: [
      "Nem todas as experiências religiosas produzem bem-estar, pertencimento e liberdade.",
      "Para muitas pessoas, a religião tornou-se um espaço de medo, culpa, rejeição, violência psicológica e sofrimento.",
      "Pessoas LGBTQIAPN+, especialmente, carregam histórias de exclusão familiar, condenação espiritual, tentativas de modificar suas identidades e experiências profundas de abandono.",
      "Essas feridas podem afetar a autoestima, os relacionamentos, a saúde mental e a própria capacidade de experimentar o sagrado.",
      "Reconstruir a espiritualidade é um processo singular. Algumas pessoas encontram novos caminhos dentro da tradição cristã. Outras descobrem diferentes experiências espirituais ou escolhem viver sem vinculação religiosa.",
      "Todas merecem respeito.",
      "A experiência de fé não deveria ser construída sobre o medo. O acolhimento pastoral pode contribuir para processos de reconciliação, escuta e reconstrução de sentidos, respeitando a autonomia e o tempo de cada pessoa.",
      "O acompanhamento pastoral não substitui o atendimento psicológico ou médico profissional quando necessário.",
    ],
    references: ["Mateus 11:28"],
    quote: "Existe vida espiritual para além daquilo que a religião fez você temer.",
    art: "rest",
    imageHint: "Imagens contemplativas de reconstrução, liberdade, esperança e acolhimento emocional.",
  },
  {
    id: "dialogo",
    nav: "Diálogo inter-religioso",
    title: "O sagrado não cabe em uma única linguagem",
    paragraphs: [
      "A humanidade desenvolveu inúmeras maneiras de experimentar, compreender e expressar o sagrado.",
      "Diferentes povos, culturas e tradições construíram narrativas, símbolos, práticas e conhecimentos que expressam sua relação com a existência, com a natureza, com a comunidade e com aquilo que transcende a experiência cotidiana.",
      "Reconhecer essa diversidade não significa abandonar nossa identidade cristã.",
      "Significa compreender que o diálogo não ameaça necessariamente a fé. Ele pode ampliar nossa capacidade de escuta, respeito e convivência.",
      "Valorizamos o ecumenismo, o diálogo inter-religioso, a liberdade religiosa e o direito de cada pessoa construir sua relação com a espiritualidade, inclusive o direito de não professar uma religião.",
      "Reconhecemos a importância dos saberes ancestrais dos povos indígenas, das tradições de matriz africana e das experiências espirituais historicamente marginalizadas pelo colonialismo e pela intolerância religiosa.",
      "Uma espiritualidade comprometida com a dignidade humana não busca impor uma única maneira de compreender o mistério da existência.",
    ],
    quote: "O diálogo não exige que sejamos iguais. Exige que reconheçamos a dignidade de nossas diferenças.",
    art: "dialogue",
    imageHint: "Foto panorâmica e respeitosa de diferentes tradições religiosas e culturas, sem misturar símbolos fora de contexto.",
  },
  {
    id: "fe-e-ciencia",
    nav: "Fé e ciência",
    title: "Fé, ciência e liberdade de consciência",
    paragraphs: [
      "A experiência espiritual não precisa estar em oposição ao conhecimento científico.",
      "A ciência amplia nossa compreensão da realidade, enquanto a espiritualidade pode contribuir para nossas reflexões sobre sentido, valores, pertencimento e responsabilidade diante da existência.",
      "O diálogo entre fé e ciência nos ajuda a superar fundamentalismos, preconceitos e interpretações religiosas que desconsideram o conhecimento produzido pela humanidade.",
      "Valorizamos a liberdade de consciência, o pensamento crítico e a possibilidade de rever nossas compreensões diante de novas experiências e descobertas.",
      "A dúvida pode ser uma dimensão legítima da caminhada espiritual.",
      "Não precisamos possuir todas as respostas para experimentar o mistério da vida.",
    ],
    quote: "Uma fé madura não teme o conhecimento.",
    art: "cosmos",
    imageHint: "Natureza, conhecimento, universo, livros e contemplação.",
  },
  {
    id: "justica",
    nav: "Justiça",
    title: "A justiça também é espiritualidade",
    paragraphs: [
      "A espiritualidade não acontece isolada das realidades sociais.",
      "Uma fé comprometida com a vida não pode permanecer indiferente diante do racismo, da LGBTfobia, do machismo, da pobreza, da violência, da intolerância religiosa e das diferentes estruturas que produzem sofrimento e exclusão.",
      "A tradição profética do cristianismo nos convida a reconhecer a relação profunda entre experiência espiritual e transformação social.",
      "Orar, celebrar, cuidar, denunciar injustiças e defender direitos são dimensões que podem integrar uma mesma caminhada espiritual.",
      "A defesa da dignidade humana, da liberdade religiosa, da democracia, da justiça ambiental e dos direitos das populações historicamente marginalizadas expressa nosso compromisso com uma espiritualidade libertadora.",
      "Não buscamos apenas construir comunidades religiosas acolhedoras. Buscamos contribuir para a construção de uma sociedade na qual todas as pessoas possam viver com dignidade.",
    ],
    references: ["Miqueias 6:8"],
    quote: "A justiça é uma das formas mais concretas pelas quais o amor se torna visível.",
    art: "justice",
    imageHint: "Fotos documentais de mobilizações e ações comunitárias. De preferência do acervo da ICM, com autorização.",
  },
  {
    id: "alegria",
    nav: "Alegria",
    title: "A alegria também é espiritualidade",
    paragraphs: [
      "A espiritualidade não precisa ser triste para ser profunda, nem rígida para ser comprometida.",
      "A alegria, o riso, a música, a dança, a criatividade, a arte, o prazer e a celebração também podem expressar nossa conexão com o sagrado.",
      "Para pessoas e comunidades historicamente submetidas à exclusão, celebrar a própria existência pode ser uma experiência de resistência e transformação.",
      "A alegria não significa ignorar as dores do mundo. Significa reconhecer que a vida continua produzindo possibilidades mesmo diante delas.",
      "Cultivamos uma espiritualidade que valoriza o encontro, a amizade, o cuidado mútuo e a beleza de existir em comunidade.",
      "Celebrar a vida é também afirmar que nenhuma estrutura de opressão possui a palavra definitiva sobre nossa existência.",
    ],
    references: ["João 10:10"],
    quote: "A alegria também é uma forma de resistência espiritual.",
    art: "joy",
    imageHint: "Celebrações, música, dança, abraços, encontros comunitários e alegria espontânea.",
  },
  {
    id: "comunidade",
    nav: "Comunidade",
    title: "Uma espiritualidade que se vive em comunidade",
    paragraphs: [
      "A experiência espiritual possui uma dimensão profundamente comunitária.",
      "É no encontro com outras pessoas que compartilhamos nossas histórias, descobrimos novos sentidos, aprendemos a cuidar e experimentamos diferentes maneiras de compreender a vida.",
      "Nas Igrejas da Comunidade Metropolitana, reconhecemos a importância dos dons, das experiências e da participação de todas as pessoas na construção da comunidade.",
      "A oração, a celebração, a partilha, a escuta pastoral, o estudo, a solidariedade e o compromisso com a justiça são expressões dessa caminhada coletiva.",
      "Nossas comunidades locais, organizadas atualmente por meio das duas redes da ICM Brasil, possuem autonomia e desenvolvem diferentes expressões litúrgicas, pastorais e espirituais.",
      "Essa diversidade nos permite reconhecer que a unidade não depende da uniformidade.",
    ],
    references: ["1 Coríntios 12:12-27"],
    quote: "Pertencer não significa tornar-se igual. Significa encontrar espaço para existir em comunidade.",
    art: "community",
    imageHint: "Fotos autênticas de celebrações e encontros das comunidades da ICM Brasil, com autorização.",
  },
];

export const PHRASES_DEFAULT = [
  "A espiritualidade não pede que você deixe de ser quem é. Ela convida você a florescer por inteiro.",
  "O amor de Deus não começa onde sua identidade termina.",
  "A fé não precisa ter medo das perguntas.",
  "A alegria também é sagrada.",
  "O corpo também é lugar de encontro com Deus.",
  "Nenhuma pessoa deveria precisar escolher entre sua identidade e sua espiritualidade.",
  "A diversidade é uma das expressões da riqueza da vida.",
  "Uma espiritualidade libertadora não diminui nossa humanidade. Ela nos ajuda a habitá-la plenamente.",
];

export const PHRASES_SECTION = { id: "palavras", nav: "Palavras para florescer", title: "Palavras para florescer", art: "bloom" as ArtKind, imageHint: "Fundo orgânico: flores, folhas, luz suave." };

export const INVITE = {
  id: "convite",
  nav: "Um convite",
  eyebrow: "Um convite para sua caminhada",
  title: "Existe espaço para você.",
  paragraphs: [
    "Talvez você esteja reconstruindo sua relação com a espiritualidade.",
    "Talvez tenha se afastado da religião, carregue perguntas que nunca puderam ser feitas ou esteja procurando uma comunidade onde possa existir com liberdade.",
    "Talvez esteja simplesmente descobrindo novas maneiras de experimentar o sagrado.",
    "Você não precisa ter todas as respostas.",
    "Sua história, seus afetos, suas perguntas, suas descobertas e sua maneira de existir merecem respeito.",
    "Nas Igrejas da Comunidade Metropolitana, queremos construir espaços onde a espiritualidade seja uma experiência de liberdade, pertencimento, cuidado e transformação.",
  ],
  closing: ["Uma fé que não aprisiona.", "Uma espiritualidade que não exclui.", "Um amor que não exige que você deixe de ser quem é."],
  signature: "ICM Brasil",
  motto: "Fé que acolhe. Amor que transforma.",
  button: "Encontre uma comunidade ICM",
  art: "path" as ArtKind,
  imageHint: "Caminho em meio à natureza, vegetação e luz natural, com atmosfera de esperança.",
};

/** Lugares de imagem que o painel pode trocar por fotos. */
export const IMAGE_SLOTS: { id: string; label: string; hint: string }[] = [
  { id: "hero", label: "1. Banner principal", hint: HERO.imageHint },
  ...SECTIONS.map((s, i) => ({ id: s.id, label: `${i + 2}. ${s.title}`, hint: s.imageHint })),
  { id: PHRASES_SECTION.id, label: `13. ${PHRASES_SECTION.title}`, hint: PHRASES_SECTION.imageHint },
  { id: INVITE.id, label: `14. ${INVITE.eyebrow}`, hint: INVITE.imageHint },
];

export type SpiritualityContent = { phrases: string[]; images: Record<string, { url: string; alt: string }> };

/** Lê frases e imagens salvas no painel; sem tabela ou sem dados, usa o padrão. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function loadSpirituality(supabase: any): Promise<SpiritualityContent> {
  try {
    const { data } = await supabase.from("site_content").select("value").eq("key", "espiritualidade").maybeSingle();
    const v = (data?.value ?? {}) as Partial<SpiritualityContent>;
    const phrases = Array.isArray(v.phrases) ? v.phrases.filter((p) => typeof p === "string" && p.trim()) : [];
    return { phrases: phrases.length ? phrases : PHRASES_DEFAULT, images: v.images && typeof v.images === "object" ? v.images : {} };
  } catch {
    return { phrases: PHRASES_DEFAULT, images: {} };
  }
}
