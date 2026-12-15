import sanitizeHtml from "sanitize-html";

/** Limpa o HTML do editor antes de salvar e antes de exibir (evita scripts maliciosos). */
export function cleanHtml(html: string) {
  return sanitizeHtml(html ?? "", {
    allowedTags: [
      "p", "br", "strong", "b", "em", "i", "u", "s", "a", "ul", "ol", "li", "blockquote",
      "h2", "h3", "h4", "hr", "img", "figure", "figcaption", "code", "pre", "iframe", "div",
    ],
    allowedAttributes: {
      a: ["href", "target", "rel"],
      img: ["src", "alt", "title", "width", "height", "loading"],
      iframe: ["src", "width", "height", "allowfullscreen", "frameborder", "allow", "title"],
      div: ["data-youtube-video", "data-timeline", "data-timeline-item"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedIframeHostnames: ["www.youtube.com", "www.youtube-nocookie.com", "player.vimeo.com"],
    transformTags: {
      a: (tagName, attribs) => ({
        tagName,
        attribs: { ...attribs, rel: "noopener noreferrer", ...(attribs.href?.startsWith("http") ? { target: "_blank" } : {}) },
      }),
      img: (tagName, attribs) => ({ tagName, attribs: { ...attribs, loading: "lazy" } }),
    },
  });
}
