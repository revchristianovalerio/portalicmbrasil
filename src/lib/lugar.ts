// Conteúdo editorial padrão da página /voce-tem-um-lugar-aqui (texto do Rev. Christiano Valério, 16/12/2026).
// Não resumir nem reescrever. O painel pode sobrescrever textos, fotos, perguntas, botões e visibilidade.
import type { ArtKind } from "./espiritualidade";

export type LugarSection = {
  id: string;
  nav: string;
  title: string;
  paragraphs: string[];
  references?: string[];
  quote?: string;
  art: ArtKind;
  imageHint: string;
  layout: "split" | "split-flip" | "panorama" | "panorama-dark" | "essay";
  tone?: "cream" | "sand" | "sage";
};

export const LUGAR_HERO = {
  title: "Você tem um lugar aqui.",
  subtitle: "Não porque precisa mudar quem é, mas porque sua existência já é digna de amor e pertencimento.",
  text: "Sua história importa. Seu corpo importa. Seus afetos importam. Suas perguntas importam. Você não precisa deixar nenhuma parte de si do lado de fora para experimentar o amor de Deus.",
  button1: "Descubra como é pertencer",
  button2: "Encontre uma comunidade",
  art: "dawn" as ArtKind,
  imageHint: "Foto panorâmica autêntica: pessoas diversas em encontro, alegria, acolhimento e pertencimento, com luz natural.",
};

export const LUGAR_SECTIONS: LugarSection[] = [
  {
    id: "venha-como-voce-e",
    nav: "Venha como você é",
    title: "Venha como você é",
    paragraphs: [
      "Talvez você tenha passado boa parte da vida tentando encontrar um lugar onde pudesse existir por inteiro.",
      "Talvez tenha aprendido que, para ser amado por Deus, precisaria esconder seus afetos, silenciar seus desejos, negar sua identidade ou abandonar partes importantes da sua história.",
      "Talvez tenha ouvido que havia algo de errado em sua maneira de amar, de existir ou de compreender o mundo.",
      "Queremos lhe dizer algo diferente.",
      "Você não precisa se tornar outra pessoa para ser digno de amor.",
      "Nas Igrejas da Comunidade Metropolitana, acreditamos que a experiência espiritual pode ser um caminho de liberdade, reconciliação, descoberta e afirmação da vida.",
      "Não esperamos que você chegue com todas as respostas. Não exigimos que esconda suas dúvidas. Não queremos que abandone sua identidade para fazer parte de uma comunidade.",
      "Queremos construir, junto com você, uma experiência de pertencimento na qual sua humanidade possa ser plenamente reconhecida.",
    ],
    references: ["Romanos 8:38-39"],
    quote: "Você não precisa negociar sua identidade para experimentar o amor de Deus.",
    art: "portraits",
    imageHint: "Retratos humanizados de pessoas de diferentes gerações, identidades de gênero, orientações sexuais, raças e corporalidades.",
    layout: "split",
    tone: "cream",
  },
  {
    id: "pertencer",
    nav: "Pertencer",
    title: "Pertencer é mais do que ser aceito",
    paragraphs: [
      "Existe uma diferença profunda entre ser tolerado, ser aceito e verdadeiramente pertencer.",
      "Ser tolerado significa que alguém permite sua presença.",
      "Ser aceito pode significar que alguém reconhece sua existência, ainda que estabeleça condições para sua participação.",
      "Pertencer significa encontrar espaço para existir, contribuir, amar, questionar, participar, liderar e transformar a comunidade da qual você faz parte.",
      "É essa experiência que desejamos construir.",
      "A inclusão radical não consiste apenas em abrir as portas de uma igreja para pessoas historicamente excluídas. Ela nos convida a transformar as estruturas, as linguagens, as práticas e as relações que produziram a exclusão.",
      "Pessoas LGBTQIAPN+ não são simplesmente destinatárias de nossa missão pastoral. São protagonistas da nossa história, da nossa reflexão teológica, da nossa espiritualidade e da construção das nossas comunidades.",
      "A diversidade não é uma concessão que fazemos. É parte fundamental da nossa identidade.",
    ],
    quote: "Pertencer é poder existir por inteiro, sem precisar pedir desculpas por ser quem você é.",
    art: "circle",
    imageHint: "Pessoas diversas participando ativamente da vida comunitária: liderando, celebrando, compartilhando.",
    layout: "essay",
  },
  {
    id: "mesa-aberta",
    nav: "Mesa Aberta",
    title: "Uma mesa onde ninguém é excluído",
    paragraphs: [
      "Uma das expressões mais significativas da espiritualidade das Igrejas da Comunidade Metropolitana é a prática da Mesa Aberta.",
      "A mesa da comunhão não pertence a uma instituição, a uma liderança religiosa ou a um grupo considerado espiritualmente superior.",
      "É a mesa de Cristo.",
      "Nela encontramos um símbolo da graça, da partilha, da reconciliação e do amor que ultrapassa as fronteiras construídas pelas sociedades e pelas religiões.",
      "Em nossas celebrações, todas as pessoas são convidadas a participar da comunhão, independentemente de sua orientação sexual, identidade de gênero, estado civil, origem religiosa ou filiação denominacional.",
      "Não exigimos que alguém seja membro da ICM para participar da Mesa Aberta.",
      "A participação é um convite, nunca uma obrigação.",
      "Acreditamos que a graça divina não precisa ser administrada como privilégio de algumas pessoas.",
      "Ao redor da mesa, reconhecemos nossa humanidade compartilhada e celebramos a possibilidade de uma comunidade construída sobre o amor, e não sobre a exclusão.",
    ],
    references: ["Lucas 14:15-24", "Lucas 22:19-20"],
    quote: "A mesa é de Cristo. O convite é para todas as pessoas.",
    art: "table",
    imageHint: "Foto panorâmica autorizada de uma Santa Ceia na ICM: pão, cálice, mãos e a diversidade das pessoas ao redor da mesa.",
    layout: "panorama",
  },
  {
    id: "mais-que-inclusiva",
    nav: "Nossa história",
    title: "Mais do que uma igreja inclusiva",
    paragraphs: [
      "As Igrejas da Comunidade Metropolitana não nasceram de uma decisão institucional de incluir pessoas LGBTQIAPN+ em estruturas religiosas já estabelecidas.",
      "Nossa história nasceu da resistência à exclusão.",
      "Em 1968, em um contexto marcado pela discriminação e pela violência contra pessoas LGBTQIA+, o Reverendo Troy Perry iniciou, nos Estados Unidos, uma comunidade cristã que afirmava algo profundamente transformador: a diversidade sexual não impedia ninguém de experimentar o amor de Deus.",
      "Essa experiência tornou-se um movimento internacional de comunidades comprometidas com a inclusão radical, a liberdade espiritual e a dignidade humana.",
      "Hoje, em um cenário no qual diferentes tradições religiosas desenvolvem suas próprias formas de acolher pessoas LGBTQIAPN+, a ICM preserva um diferencial importante.",
      "Nossa proposta não consiste simplesmente em permitir que pessoas LGBTQIAPN+ participem de uma comunidade religiosa, mas em reconhecer sua capacidade de produzir teologia, exercer liderança, celebrar seus afetos e construir experiências espirituais a partir de suas próprias histórias.",
      "Não queremos apenas ampliar as fronteiras da inclusão.",
      "Queremos questionar as fronteiras que fizeram da exclusão uma prática religiosa.",
    ],
    quote: "Nossa história não começou quando decidiram nos incluir. Começou quando decidimos que não aceitaríamos mais ser excluídos.",
    art: "justice",
    imageHint: "Fotos históricas e atuais da ICM: celebrações, manifestações, casamentos, lideranças LGBTQIAPN+.",
    layout: "panorama-dark",
  },
  {
    id: "feridas",
    nav: "Feridas da religião",
    title: "Para quem já foi ferido pela religião",
    paragraphs: [
      "Se a religião já lhe causou sofrimento, queremos que saiba que sua experiência merece ser ouvida e respeitada.",
      "Muitas pessoas carregam feridas produzidas por discursos religiosos de condenação, medo, culpa, rejeição e violência.",
      "Algumas foram afastadas de suas famílias. Outras perderam comunidades, amizades e referências espirituais. Muitas aprenderam a desconfiar de si mesmas, de seus corpos e até da possibilidade de serem amadas por Deus.",
      "Essas experiências podem deixar marcas profundas.",
      "Reconstruir a espiritualidade não é uma obrigação, nem um processo que acontece da mesma maneira para todas as pessoas.",
      "Você tem o direito de estabelecer limites, fazer perguntas, afastar-se de ambientes que lhe fazem mal e decidir livremente como deseja construir sua caminhada espiritual.",
      "Não queremos substituir um sistema de controle por outro.",
      "Queremos oferecer espaços de escuta, acolhimento e liberdade, respeitando sua autonomia, sua história e seu próprio tempo.",
      "Se desejar conhecer uma de nossas comunidades, você poderá fazê-lo sem assumir compromissos imediatos.",
      "Você não precisa provar sua fé, justificar suas escolhas ou contar sua história antes de se sentir confortável para isso.",
      "O acolhimento pastoral pode contribuir para processos de reconstrução espiritual, mas não substitui acompanhamento psicológico ou médico profissional quando necessário.",
    ],
    references: ["Mateus 11:28"],
    quote: "Você tem o direito de reconstruir sua espiritualidade sem reconstruir as prisões das quais conseguiu sair.",
    art: "rest",
    imageHint: "Imagens contemplativas e delicadas de esperança, liberdade e reconstrução, sem explorar o sofrimento.",
    layout: "split-flip",
    tone: "sage",
  },
  {
    id: "afetos",
    nav: "Afetos",
    title: "Seus afetos também são sagrados",
    paragraphs: [
      "Durante muito tempo, pessoas LGBTQIAPN+ foram ensinadas a acreditar que seus afetos representavam um impedimento para a vida espiritual.",
      "Muitas precisaram escolher entre viver seus relacionamentos com autenticidade ou permanecer em comunidades religiosas que condicionavam seu pertencimento à negação de seus desejos e identidades.",
      "A espiritualidade que cultivamos reconhece que a capacidade de amar, estabelecer vínculos, compartilhar a vida e cuidar de outras pessoas pode expressar dimensões profundas da experiência humana e espiritual.",
      "Seus afetos não precisam ser escondidos.",
      "Seus relacionamentos não precisam ser tratados como experiências inferiores.",
      "Sua sexualidade não precisa ser compreendida como inimiga da sua espiritualidade.",
      "Valorizamos relações construídas com liberdade, consentimento, responsabilidade, reciprocidade, respeito e cuidado.",
      "Reconhecemos a dignidade das diferentes configurações familiares e a importância de celebrar os vínculos que sustentam a vida.",
    ],
    references: ["1 João 4:7-12"],
    quote: "Você não precisa escolher entre amar alguém e experimentar o amor de Deus.",
    art: "body",
    imageHint: "Casais diversos, famílias LGBTQIAPN+, amizades, abraços e expressões de cuidado, com autorização.",
    layout: "panorama",
  },
  {
    id: "diversidade",
    nav: "Diversidade",
    title: "Diversidade que se transforma em comunidade",
    paragraphs: [
      "A experiência de pertencimento não pode ser construída a partir de uma única dimensão da identidade humana.",
      "Somos atravessados por nossas histórias, culturas, origens, raças, gerações, condições sociais, corporalidades, identidades de gênero e diferentes maneiras de compreender o mundo.",
      "Por isso, nosso compromisso com a inclusão radical exige uma atenção permanente às diversas formas de exclusão.",
      "Uma comunidade afirmativa precisa também enfrentar o racismo, a transfobia, a lesbofobia, a bifobia, o capacitismo, o machismo, o etarismo e outras estruturas que comprometem a dignidade humana.",
      "Reconhecemos que construir comunidades verdadeiramente acolhedoras é um processo contínuo de aprendizagem, escuta, transformação e responsabilidade coletiva.",
      "Não afirmamos que nossas comunidades sejam espaços perfeitos.",
      "Assumimos o compromisso de continuar aprendendo e trabalhando para que sejam cada vez mais acolhedoras, responsáveis e comprometidas com a justiça.",
    ],
    quote: "A diversidade não é apenas algo que celebramos. É algo com que aprendemos.",
    art: "community",
    imageHint: "Pessoas de diferentes raças, gerações, identidades e com deficiência, de forma natural, não publicitária.",
    layout: "split",
    tone: "sand",
  },
  {
    id: "participar",
    nav: "Como é participar",
    title: "Como é participar de uma ICM?",
    paragraphs: [
      "Cada Igreja da Comunidade Metropolitana possui sua própria história, identidade comunitária e maneira de celebrar.",
      "Como fraternidade de comunidades cristãs progressistas e pós-denominacionais, valorizamos a diversidade de experiências litúrgicas, espirituais e teológicas.",
      "Em nossas comunidades, você poderá encontrar celebrações com música, oração, reflexão bíblica, comunhão, testemunhos, silêncio contemplativo e diferentes expressões de espiritualidade.",
      "Também poderá encontrar oportunidades de formação, convivência, acolhimento pastoral, participação comunitária e atuação em defesa dos direitos humanos.",
      "Reconhecemos o sacerdócio de todas as pessoas crentes, valorizando os dons, as experiências e a participação de cada pessoa na construção da comunidade.",
      "Você não precisa conhecer previamente nossas liturgias, saber cantar nossas músicas ou compreender todas as nossas práticas.",
      "Pode chegar, observar, participar da maneira que desejar e conhecer a comunidade no seu próprio ritmo.",
    ],
    quote: "Você não precisa saber como pertencer antes de chegar.",
    art: "joy",
    imageHint: "Fotos reais de celebrações, estudos bíblicos, encontros, atividades pastorais e ações de solidariedade.",
    layout: "panorama",
  },
];

export const FIND_TITLE = "O que você poderá encontrar";
export const FIND_ITEMS = [
  "Celebrações acolhedoras",
  "Mesa Aberta",
  "Liberdade de consciência",
  "Reflexão bíblica contextualizada",
  "Acolhimento pastoral",
  "Formação espiritual e teológica",
  "Participação comunitária",
  "Compromisso com os direitos humanos",
  "Diversidade de expressões litúrgicas",
  "Celebração da vida e dos afetos",
];

export type Faq = { q: string; a: string };
export const FAQ_TITLE = "Perguntas que você talvez tenha medo de fazer";
export const FAQ_DEFAULT: Faq[] = [
  { q: "Preciso ser LGBTQIAPN+ para participar da ICM?", a: "Não. As Igrejas da Comunidade Metropolitana acolhem pessoas de diferentes orientações sexuais, identidades de gênero, histórias e experiências de vida. Todas as pessoas são convidadas a conhecer nossas comunidades." },
  { q: "Preciso esconder minha orientação sexual ou identidade de gênero?", a: "Não. A afirmação da diversidade sexual e de gênero faz parte da identidade histórica das Igrejas da Comunidade Metropolitana. Você não precisa negar sua identidade para participar da vida comunitária." },
  { q: "Posso participar com meu namorado, minha namorada, meu companheiro ou minha companheira?", a: "Sim. Seus afetos e relacionamentos não constituem impedimentos para sua participação em nossas comunidades." },
  { q: "Pessoas trans e não binárias podem participar e exercer liderança?", a: "Sim. Pessoas trans e não binárias são reconhecidas como participantes plenas da vida comunitária. O exercício de funções específicas de liderança e ministério segue os processos de formação e reconhecimento aplicáveis a cada função, sem exclusão por identidade de gênero." },
  { q: "Preciso ser batizado para visitar uma ICM?", a: "Não. Você pode conhecer nossas comunidades independentemente de ter sido batizado ou de possuir uma experiência religiosa anterior." },
  { q: "Posso participar da Santa Ceia?", a: "Sim. A prática da Mesa Aberta expressa nosso compromisso com uma comunhão que não estabelece a filiação denominacional como condição para participação." },
  { q: "A ICM celebra casamentos entre pessoas do mesmo gênero?", a: "Sim. A celebração e afirmação dos relacionamentos LGBTQIAPN+ fazem parte da história das Igrejas da Comunidade Metropolitana. Consulte a comunidade local sobre acompanhamento, preparação e procedimentos para celebrações." },
  { q: "Preciso concordar com todas as interpretações teológicas da comunidade?", a: "Não. Valorizamos a liberdade de consciência, o pensamento crítico e a diversidade de perspectivas teológicas. A participação comunitária envolve também respeito mútuo e responsabilidade nas relações." },
  { q: "Posso participar mesmo tendo dúvidas sobre Deus?", a: "Sim. A dúvida pode fazer parte da experiência espiritual. Você não precisa possuir todas as respostas para conhecer uma comunidade ou participar de uma celebração." },
  { q: "Posso conhecer uma ICM mesmo pertencendo a outra religião?", a: "Sim. Valorizamos o diálogo ecumênico e inter-religioso e respeitamos diferentes experiências espirituais. Você pode nos visitar sem precisar abandonar sua tradição religiosa." },
  { q: "Preciso me tornar membro da igreja imediatamente?", a: "Não. Você pode conhecer a comunidade, participar de atividades e construir vínculos no seu próprio ritmo. Caso deseje tornar-se membro, a comunidade local poderá orientar você sobre esse processo." },
  { q: "Preciso contribuir financeiramente para participar?", a: "Não. A contribuição financeira é uma forma voluntária de apoiar a sustentabilidade das atividades comunitárias. Sua condição econômica não determina sua dignidade nem seu direito de participar de uma celebração." },
  { q: "Posso buscar acolhimento pastoral?", a: "Sim. Consulte a comunidade mais próxima para conhecer suas possibilidades de atendimento, horários e formas de contato. O acompanhamento pastoral respeita a autonomia das pessoas e não substitui atendimento especializado de saúde." },
  { q: "E se não houver uma ICM na minha cidade?", a: "Consulte o diretório de comunidades para identificar a igreja mais próxima e verificar a existência de atividades online ou outras possibilidades de conexão." },
];

export const STORIES = {
  id: "historias",
  nav: "Histórias",
  title: "Histórias que florescem.",
  paragraphs: [
    "Cada pessoa que encontra espaço para existir por inteiro carrega uma história singular.",
    "São histórias de coragem, reconstrução, amizade, liberdade, descoberta e esperança.",
    "Ao compartilharmos nossas experiências, reconhecemos que não caminhamos sozinhos e que novas possibilidades podem nascer mesmo depois de experiências profundas de exclusão.",
  ],
};

export const INVITATION: LugarSection = {
  id: "convite",
  nav: "Um convite",
  title: "Um convite, nunca uma exigência",
  paragraphs: [
    "Talvez este seja apenas o começo de uma descoberta.",
    "Talvez você ainda não saiba se deseja fazer parte de uma comunidade religiosa.",
    "Talvez esteja procurando respostas, ou simplesmente um lugar onde suas perguntas possam existir.",
    "Não há necessidade de pressa.",
    "A espiritualidade não precisa ser construída sobre o medo, a obrigação ou a necessidade de corresponder às expectativas de outras pessoas.",
    "Você pode conhecer nossas comunidades, conversar com nossas lideranças, participar de uma celebração ou simplesmente continuar explorando este portal.",
    "Respeitamos sua liberdade de escolher os caminhos que fazem sentido para sua vida.",
    "O nosso convite nasce da esperança de que todas as pessoas possam encontrar espaços onde sejam reconhecidas em sua dignidade e possam florescer com liberdade.",
  ],
  quote: "Nosso convite não é para que você se torne alguém diferente. É para que descubra a beleza de existir por inteiro.",
  art: "bloom",
  imageHint: "Natureza, caminhos abertos, florescimento e luz natural.",
  layout: "split-flip",
  tone: "cream",
};

export const FIND_COMMUNITY: LugarSection = {
  id: "encontre",
  nav: "Encontre sua comunidade",
  title: "Talvez exista uma comunidade esperando para conhecer você.",
  paragraphs: [
    "As Igrejas da Comunidade Metropolitana estão presentes em diferentes localidades do Brasil, organizadas por meio de duas redes que reúnem comunidades locais autônomas.",
    "Cada comunidade possui sua própria história, suas características e suas formas de celebrar e desenvolver a missão.",
    "Conheça nossas igrejas, descubra suas atividades e encontre novas possibilidades de conexão, espiritualidade e pertencimento.",
  ],
  art: "circle",
  imageHint: "Fotos autênticas de encontros das Igrejas da Comunidade Metropolitana do Brasil.",
  layout: "split",
};

export type ActionButton = { label: string; href: string };
export const BUTTONS_DEFAULT: ActionButton[] = [
  { label: "Encontre uma ICM", href: "/igrejas" },
  { label: "Conheça nossas celebrações", href: "/agenda" },
  { label: "Busque acolhimento pastoral", href: "#conversar" },
];

export const CLOSING = {
  id: "encerramento",
  lines: [
    "Você não precisa pedir licença para existir.",
    "Não precisa esconder seus afetos.",
    "Não precisa silenciar suas perguntas.",
    "Não precisa diminuir sua humanidade para caber em uma comunidade de fé.",
    "Você merece experimentar uma espiritualidade que reconheça a beleza da sua existência.",
    "Existe espaço para sua história.",
    "Existe espaço para sua diversidade.",
    "Existe espaço para você.",
  ],
  signature: "ICM Brasil.",
  motto: "Fé que acolhe. Amor que transforma.",
  art: "path" as ArtKind,
  imageHint: "Pessoas diversas caminhando juntas em direção à luz natural.",
};

/** Seções cujo texto o painel pode editar (título, parágrafos, citação, visibilidade). */
export const EDITABLE_SECTIONS: LugarSection[] = [...LUGAR_SECTIONS, INVITATION, FIND_COMMUNITY];

export const LUGAR_IMAGE_SLOTS: { id: string; label: string; hint: string }[] = [
  { id: "hero", label: "Banner principal", hint: LUGAR_HERO.imageHint },
  ...EDITABLE_SECTIONS.map((s) => ({ id: s.id, label: s.title, hint: s.imageHint })),
  { id: CLOSING.id, label: "Encerramento", hint: CLOSING.imageHint },
];

export type Testimonial = {
  name: string;          // nome ou pseudônimo autorizado
  community?: string;    // só quando consentido
  text?: string;
  photo?: { url: string; alt: string };
  video?: string;        // link do YouTube ou Vimeo
  consent: boolean;      // autorização registrada
  visible: boolean;
};

export type SectionOverride = { title?: string; paragraphs?: string[]; quote?: string; hidden?: boolean };

export type LugarContent = {
  sections: Record<string, SectionOverride>;
  images: Record<string, { url: string; alt: string }>;
  faq: Faq[];
  testimonials: Testimonial[];
  buttons: ActionButton[];
  highlight: { text: string; visible: boolean };
  hidden: { faq?: boolean; find?: boolean; closing?: boolean };
};

export const LUGAR_DEFAULT: LugarContent = {
  sections: {},
  images: {},
  faq: FAQ_DEFAULT,
  testimonials: [],
  buttons: BUTTONS_DEFAULT,
  highlight: { text: "", visible: false },
  hidden: {},
};

/** Lê o conteúdo salvo no painel e completa com o padrão. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function loadLugar(supabase: any): Promise<LugarContent> {
  try {
    const { data } = await supabase.from("site_content").select("value").eq("key", "voce-tem-um-lugar-aqui").maybeSingle();
    const v = (data?.value ?? {}) as Partial<LugarContent>;
    return {
      sections: v.sections && typeof v.sections === "object" ? v.sections : {},
      images: v.images && typeof v.images === "object" ? v.images : {},
      faq: Array.isArray(v.faq) && v.faq.length ? v.faq : FAQ_DEFAULT,
      testimonials: Array.isArray(v.testimonials) ? v.testimonials : [],
      buttons: Array.isArray(v.buttons) && v.buttons.length ? v.buttons : BUTTONS_DEFAULT,
      highlight: v.highlight ?? { text: "", visible: false },
      hidden: v.hidden ?? {},
    };
  } catch {
    return LUGAR_DEFAULT;
  }
}

/** Aplica o que foi editado no painel por cima do texto padrão. */
export function merged(s: LugarSection, o?: SectionOverride): LugarSection & { hidden: boolean } {
  return {
    ...s,
    title: o?.title?.trim() || s.title,
    paragraphs: o?.paragraphs?.length ? o.paragraphs : s.paragraphs,
    quote: o?.quote === undefined ? s.quote : o.quote.trim() || undefined,
    hidden: !!o?.hidden,
  };
}
