export type NavLink = { href: string; label: string };
export type NavGroup = { title: string; label: string; href: string; links: NavLink[] };

/** Grupos de navegação usados no topo (menus suspensos) e no rodapé. */
export const NAV_GROUPS: NavGroup[] = [
  {
    title: "Institucional",
    label: "Quem somos",
    href: "/sobre",
    links: [
      { href: "/sobre", label: "Quem somos" },
      { href: "/missao-visao-valores", label: "Missão, visão e valores" },
      { href: "/nossa-historia", label: "Nossa história" },
      { href: "/memoria-em-imagens", label: "Memória em imagens" },
      { href: "/comunicados", label: "Comunicados oficiais" },
      { href: "/contato", label: "Contato" },
    ],
  },
  {
    title: "Comunidades",
    label: "Igrejas",
    href: "/igrejas",
    links: [
      { href: "/igrejas", label: "Nossas igrejas" },
      { href: "/agenda", label: "Agenda nacional" },
      { href: "/noticias", label: "Notícias" },
      { href: "/painel", label: "Área das igrejas" },
    ],
  },
  {
    title: "Espiritualidade",
    label: "Espiritualidade",
    href: "/espiritualidade",
    links: [
      { href: "/espiritualidade", label: "Fé, Diversidade e Espiritualidade" },
      { href: "/biblioteca", label: "Biblioteca de estudos" },
      { href: "/voce-tem-um-lugar-aqui", label: "Você tem um lugar aqui" },
      { href: "/acolhimento", label: "Textos de acolhimento" },
      { href: "/videos", label: "Vídeos e transmissões" },
      { href: "/busca", label: "Pesquisar" },
    ],
  },
];

/** Links diretos que continuam no topo, além dos menus. */
export const NAV_DIRECT: NavLink[] = [
  { href: "/noticias", label: "Notícias" },
  { href: "/agenda", label: "Agenda" },
  { href: "/voce-tem-um-lugar-aqui", label: "Você tem um lugar aqui" },
];
