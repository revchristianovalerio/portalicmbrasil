import { siteUrl } from "@/lib/env";

export const SITE = {
  name: "ICM do Brasil",
  fullName: "Igrejas da Comunidade Metropolitana do Brasil",
  motto: "Uma só comunidade, muitas histórias, um amor que não exclui ninguém.",
  get url() {
    return siteUrl();
  },
};

export const NEWS_CATEGORIES: Record<string, string> = {
  noticia: "Notícia",
  comunicado: "Comunicado",
  artigo: "Artigo",
  reflexao: "Reflexão",
  testemunho: "Testemunho",
  projeto: "Projeto comunitário",
};

export const LIBRARY_CATEGORIES: Record<string, string> = {
  "biblia-e-diversidade": "Bíblia e diversidade",
  "teologia-queer": "Teologia queer",
  "espiritualidade-lgbtqiapn": "Espiritualidade LGBTQIAPN+",
  "justica-social-e-direitos-humanos": "Justiça social e direitos humanos",
  "fe-e-ciencia": "Fé e ciência",
  "feminismo-e-cristianismo": "Feminismo e cristianismo",
  "antirracismo-e-espiritualidade": "Antirracismo e espiritualidade",
  "corpo-desejo-e-sexualidade": "Corpo, desejo e sexualidade",
  "ecumenismo-e-dialogo-inter-religioso": "Ecumenismo e diálogo inter-religioso",
  "historia-da-icm": "História da ICM",
  "formacao-pastoral-e-lideranca": "Formação pastoral e liderança",
  "acolhimento-e-saude-emocional": "Acolhimento e saúde emocional",
  "mensagem-pastoral": "Mensagens pastorais",
  devocional: "Devocionais",
};

export const WELCOME_CATEGORIES: Record<string, string> = {
  "cristianismo-e-diversidade": "Cristianismo e diversidade sexual",
  "fe-apos-exclusao": "Fé depois da exclusão religiosa",
  "pessoas-trans-e-nao-binarias": "Pessoas trans e não binárias",
  familias: "Famílias LGBTQIAPN+",
  "saude-emocional": "Espiritualidade e saúde emocional",
  testemunho: "Histórias de vida e testemunhos",
};

export const SECTION_CATEGORIES: Record<string, Record<string, string>> = {
  noticias: NEWS_CATEGORIES,
  biblioteca: LIBRARY_CATEGORIES,
  acolhimento: WELCOME_CATEGORIES,
};

export const SECTION_LABELS: Record<string, string> = {
  noticias: "Notícias e artigos",
  biblioteca: "Fé, Diversidade e Espiritualidade",
  acolhimento: "Você tem lugar aqui",
};

export const SECTION_PATHS: Record<string, string> = {
  noticias: "/noticias",
  biblioteca: "/espiritualidade",
  acolhimento: "/voce-tem-lugar-aqui",
};

export const FORMATS: Record<string, string> = {
  texto: "Texto",
  estudo: "Estudo",
  video: "Vídeo",
  entrevista: "Entrevista",
  podcast: "Podcast",
  download: "Material para download",
};

export const EVENT_CATEGORIES: Record<string, string> = {
  culto: "Culto e celebração",
  encontro_nacional: "Encontro nacional",
  congresso: "Congresso e conferência",
  formacao: "Formação",
  lgbtqiapn: "Evento LGBTQIAPN+",
  roda_conversa: "Roda de conversa",
  online: "Transmissão online",
  encontro: "Encontro comunitário",
};

export const COMMUNIQUE_KINDS: Record<string, string> = {
  comunicado: "Comunicado",
  carta_pastoral: "Carta pastoral",
  assembleia: "Assembleias e encontros",
  administrativo: "Administrativo",
  posicionamento: "Posicionamento institucional",
  documento: "Documento oficial",
};

export const STATUS_LABELS: Record<string, string> = {
  draft: "Rascunho",
  pending: "Aguardando aprovação",
  published: "Publicado",
  archived: "Arquivado",
  cancelled: "Cancelado",
};

export const CHURCH_STATUS: Record<string, string> = {
  ativa: "Ativa",
  em_implantacao: "Em implantação",
  inativa: "Inativa",
};

export const ROLE_LABELS: Record<string, string> = {
  church_admin: "Administração da igreja",
  editor: "Editor(a) / colaborador(a)",
};

export const UFS = [
  "AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO",
];
